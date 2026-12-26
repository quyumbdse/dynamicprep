'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { DashboardAnalytics } from '@/components/DashboardAnalytics'
import { useLanguage } from '@/lib/LanguageContext'
import { usePageNavAction } from '@/lib/NavActionContext'
import { useRestaurant } from '@/lib/RestaurantContext'

type PrepItem = {
  id: string
  name: string
  category: string
  unit: string
  cost_per_unit: number
  default_par_level: number
}

type WasteLog = {
  id: string
  item_id: string
  custom_item_name?: string | null
  quantity: number
  total_cost: number
  reason: 'over_prep' | 'expired' | 'dropped_mistake'
  logged_by: string
  logged_at: string
  prep_items: {
    name: string
    unit: string
    default_par_level: number
  } | null
}

type DateFilter = 'today' | '7d' | '30d' | 'all'

export default function OwnerDashboardPage() {
  const supabase = createClient()
  const { t, lang } = useLanguage()
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [logs, setLogs] = useState<WasteLog[]>([])
  const [allItems, setAllItems] = useState<PrepItem[]>([])
  const [hqTotals, setHqTotals] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState<boolean>(true)
  const [seeding, setSeeding] = useState<boolean>(false)
  const [dateFilter, setDateFilter] = useState<DateFilter>('7d')

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const [logsRes, itemsRes, hqRes] = await Promise.all([
      supabase
        .from('waste_logs')
        .select(`
          id,
          item_id,
          custom_item_name,
          quantity,
          total_cost,
          reason,
          logged_by,
          logged_at,
          prep_items (
            name,
            unit,
            default_par_level
          )
        `)
        .eq('restaurant_id', RESTAURANT_ID)
        .order('logged_at', { ascending: false }),
      supabase
        .from('prep_items')
        .select('*')
        .eq('restaurant_id', RESTAURANT_ID)
        .order('name', { ascending: true }),
      restaurants.length > 1
        ? supabase
            .from('waste_logs')
            .select('restaurant_id, total_cost')
            .in(
              'restaurant_id',
              restaurants.map((r) => r.id)
            )
            .gte('logged_at', sevenDaysAgo.toISOString())
        : Promise.resolve({ data: null }),
    ])

    if (logsRes.data) setLogs(logsRes.data as unknown as WasteLog[])
    if (itemsRes.data) setAllItems(itemsRes.data)

    if (hqRes.data) {
      const grouped: Record<string, number> = {}
      hqRes.data.forEach((row: { restaurant_id: string; total_cost: number }) => {
        grouped[row.restaurant_id] = (grouped[row.restaurant_id] || 0) + Number(row.total_cost || 0)
      })
      setHqTotals(grouped)
    }

    setLoading(false)
  }, [supabase, RESTAURANT_ID, restaurants])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleLoadDemoData = useCallback(async () => {
    if (allItems.length === 0) {
      alert(
        lang === 'da'
          ? 'Tilføj mindst 1 råvare under Varer & Priser først!'
          : 'Please add at least 1 kitchen item in Costs & Par first!'
      )
      return
    }
    setSeeding(true)
    const sampleEntries = allItems.slice(0, 4).map((item, idx) => {
      const reasons: ('over_prep' | 'expired' | 'dropped_mistake')[] = [
        'over_prep',
        'over_prep',
        'expired',
        'dropped_mistake',
      ]
      const chefs = ['Head Chef', 'Chef 1', 'Chef 2', 'Head Chef']
      const qty = item.unit === 'pcs' ? 6 : 1.5
      return {
        restaurant_id: RESTAURANT_ID,
        item_id: item.id,
        quantity: qty,
        total_cost: qty * Number(item.cost_per_unit),
        reason: reasons[idx % reasons.length],
        logged_by: chefs[idx % chefs.length],
      }
    })

    await supabase.from('waste_logs').insert(sampleEntries)
    await fetchDashboardData()
    setSeeding(false)
  }, [allItems, supabase, RESTAURANT_ID, fetchDashboardData, lang])

  usePageNavAction(
    <button
      type="button"
      onClick={handleLoadDemoData}
      disabled={seeding}
      className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs transition whitespace-nowrap"
    >
      {seeding ? '...' : '✨ + Demo'}
    </button>,
    [seeding, handleLoadDemoData]
  )

  const filteredLogs = useMemo(() => {
    const now = new Date()
    return logs.filter((log) => {
      if (dateFilter === 'all') return true
      const logDate = new Date(log.logged_at)
      const diffHours = (now.getTime() - logDate.getTime()) / (1000 * 60 * 60)
      if (dateFilter === 'today') return diffHours <= 24
      if (dateFilter === '7d') return diffHours <= 24 * 7
      if (dateFilter === '30d') return diffHours <= 24 * 30
      return true
    })
  }, [logs, dateFilter])

  const totalLossDKK = filteredLogs.reduce((sum, l) => sum + Number(l.total_cost), 0)
  const overPrepLoss = filteredLogs
    .filter((l) => l.reason === 'over_prep')
    .reduce((sum, l) => sum + Number(l.total_cost), 0)
  const expiredLoss = filteredLogs
    .filter((l) => l.reason === 'expired')
    .reduce((sum, l) => sum + Number(l.total_cost), 0)

  const topWastedItems = useMemo(() => {
    const map: Record<string, { name: string; cost: number; qty: number; unit: string }> = {}
    filteredLogs.forEach((log) => {
      const name = log.prep_items?.name || log.custom_item_name || 'Unknown'
      const unit = log.prep_items?.unit || ''
      if (!map[name]) map[name] = { name, cost: 0, qty: 0, unit }
      map[name].cost += Number(log.total_cost)
      map[name].qty += Number(log.quantity)
    })
    return Object.values(map).sort((a, b) => b.cost - a.cost).slice(0, 5)
  }, [filteredLogs])

  const fullSmartPrepPlan = useMemo(() => {
    return allItems.map((item) => {
      const overPreppedLogs = filteredLogs.filter(
        (log) => log.prep_items?.name === item.name && log.reason === 'over_prep'
      )
      const normalPar = Number(item.default_par_level || 0)

      if (overPreppedLogs.length > 0 && normalPar > 0) {
        const totalWasted = overPreppedLogs.reduce((sum, l) => sum + Number(l.quantity), 0)
        const avgWaste = totalWasted / overPreppedLogs.length
        const reduction = Number((avgWaste * 0.8).toFixed(1))
        const suggestedPrep = Math.max(0.5, Number((normalPar - reduction).toFixed(1)))
        const savedDKK = Math.round(reduction * Number(item.cost_per_unit || 0))

        return {
          id: item.id,
          name: item.name,
          unit: item.unit,
          normalPar,
          suggestedPrep,
          reduction,
          savedDKK,
          isAdjusted: reduction > 0,
        }
      }

      return {
        id: item.id,
        name: item.name,
        unit: item.unit,
        normalPar,
        suggestedPrep: normalPar,
        reduction: 0,
        savedDKK: 0,
        isAdjusted: false,
      }
    })
  }, [allItems, filteredLogs])

  async function handleDeleteLog(id: string) {
    await supabase.from('waste_logs').delete().eq('id', id)
    setLogs((prev) => prev.filter((l) => l.id !== id))
  }

  function handleExportCSV() {
    const headers = ['Location', 'Date', 'Item', 'Quantity', 'Unit', 'Reason', 'Logged By', 'Loss (DKK)']
    const rows = filteredLogs.map((l) => [
      `"${activeRestaurant.name}"`,
      new Date(l.logged_at).toLocaleDateString('da-DK'),
      `"${l.prep_items?.name || l.custom_item_name || 'Unknown'}"`,
      l.quantity,
      l.prep_items?.unit || '',
      l.reason,
      `"${l.logged_by}"`,
      Number(l.total_cost).toFixed(2),
    ])
    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const link = document.createElement('a')
    link.setAttribute('href', encodeURI(csvContent))
    link.setAttribute(
      'download',
      `dynamicprep-${activeRestaurant.name.toLowerCase().replace(/\s+/g, '-')}-${dateFilter}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const combinedHq7dLoss = Object.values(hqTotals).reduce((sum, val) => sum + val, 0)

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      {/* Multi-Restaurant HQ Combined Summary (Visible when Owner has 2+ Restaurants) */}
      {restaurants.length > 1 && (
        <section className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/30 p-4 sm:p-5 rounded-2xl border border-emerald-500/30 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold uppercase">
                🏢{' '}
                {lang === 'da'
                  ? `HQ Overblik (${restaurants.length} Restauranter)`
                  : `HQ Group Pulse (${restaurants.length} Locations)`}
              </span>
              <span className="text-xs text-slate-400">
                {lang === 'da' ? 'Samlet 7-dages spild:' : 'Combined 7-day waste:'}{' '}
                <strong className="text-rose-400">
                  -{Math.round(combinedHq7dLoss).toLocaleString('da-DK')} DKK
                </strong>
              </span>
            </div>
          </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {restaurants.map((rest) => {
              const isSelected = rest.id === activeRestaurant.id
              const restLoss = Math.round(hqTotals[rest.id] || 0)

              return (
                <button
                  key={rest.id}
                  type="button"
                  onClick={() => setActiveRestaurantId(rest.id)}
                  className={`p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-emerald-500/15 border-emerald-400 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-white text-xs sm:text-sm truncate">
                      📍 {rest.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {rest.city || 'København'}
                    </p>
                  </div>
                  <span className="font-extrabold text-rose-400 text-xs sm:text-sm shrink-0">
                    -{restLoss.toLocaleString('da-DK')} DKK
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Active Restaurant Location Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            📍 {activeRestaurant.name}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'da' ? 'Økonomi & Smart Prep Overblik' : 'Financial & Smart Prep Overview'}
          </p>
        </div>
      </div>

    
      {/* Date Filter & Print / Export Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="grid grid-cols-4 sm:inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'today', label: '24h' },
            { id: '7d', label: '7d' },
            { id: '30d', label: '30d' },
            { id: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDateFilter(tab.id as DateFilter)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                dateFilter === tab.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
          >
            🖨️ {t.printPrepList}
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition disabled:opacity-40"
          >
            📥 {t.exportCsv}
          </button>
        </div>
      </div>

      {/* KPI Cards, Top Costly Items & Tomorrow's Smart Prep Board */}
      <DashboardAnalytics
        totalLossDKK={totalLossDKK}
        overPrepLossDKK={overPrepLoss}
        expiredLossDKK={expiredLoss}
        logCount={filteredLogs.length}
        topItems={topWastedItems}
        prepPlan={fullSmartPrepPlan}
      />

      {/* Responsive Waste Logs */}
      <section className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden print-card">
        <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 className="text-base sm:text-lg font-bold">
            {t.wasteLog} — {activeRestaurant.name}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-xs text-slate-300 font-bold">
            {filteredLogs.length}
          </span>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400 text-sm">Loading...</p>
        ) : filteredLogs.length === 0 ? (
          <p className="p-6 text-slate-400 text-sm">No waste logs recorded for this period.</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredLogs.map((log) => {
              const itemName = log.prep_items?.name || log.custom_item_name || 'Unknown Item'
              const formattedDate = new Date(log.logged_at).toLocaleDateString('da-DK', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })

              return (
                <div key={log.id} className="p-4 hover:bg-slate-800/30 transition">
                  {/* Mobile Card View (< 768px) */}
                  <div className="md:hidden space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-white text-sm truncate">{itemName}</p>
                        <p className="text-[11px] text-slate-400">
                          {formattedDate} • {log.logged_by}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-extrabold text-rose-400 text-sm">
                          -{Number(log.total_cost).toFixed(0)} DKK
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(log.id)}
                          className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 no-print"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-semibold">
                        {log.quantity} {log.prep_items?.unit}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-amber-300">
                        {log.reason.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Tablet & Desktop 12-Col Row View (>= 768px) */}
                  <div className="hidden md:grid md:grid-cols-12 items-center gap-2 text-sm">
                    <div className="md:col-span-2 text-slate-400 text-xs">{formattedDate}</div>
                    <div className="md:col-span-3 font-semibold text-white truncate">{itemName}</div>
                    <div className="md:col-span-2 text-slate-300">
                      {log.quantity} {log.prep_items?.unit}
                    </div>
                    <div className="md:col-span-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-amber-300">
                        {log.reason.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="md:col-span-1 text-slate-400 text-xs truncate">{log.logged_by}</div>
                    <div className="md:col-span-1 text-right font-bold text-rose-400">
                      -{Number(log.total_cost).toFixed(0)} DKK
                    </div>
                    <div className="md:col-span-1 text-right no-print">
                      <button
                        type="button"
                        onClick={() => handleDeleteLog(log.id)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
