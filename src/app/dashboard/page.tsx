'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { DashboardLogo } from '@/components/DashboardLogo'
import { DashboardAnalytics } from '@/components/DashboardAnalytics'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { DishMarginLogo } from '@/components/DishMarginLogo'
import { ItemsLogo } from '@/components/ItemsLogo'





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

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function OwnerDashboardPage() {
  const supabase = createClient()
  const { t, lang } = useLanguage()

  const [logs, setLogs] = useState<WasteLog[]>([])
  const [allItems, setAllItems] = useState<PrepItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [seeding, setSeeding] = useState<boolean>(false)
  const [dateFilter, setDateFilter] = useState<DateFilter>('7d')

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    const [logsRes, itemsRes] = await Promise.all([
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
    ])

    if (logsRes.data) setLogs(logsRes.data as unknown as WasteLog[])
    if (itemsRes.data) setAllItems(itemsRes.data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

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

  async function handleLoadDemoData() {
    if (allItems.length === 0) {
      alert('Please add at least 1 kitchen item first!')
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
  }

  async function handleDeleteLog(id: string) {
    await supabase.from('waste_logs').delete().eq('id', id)
    setLogs((prev) => prev.filter((l) => l.id !== id))
  }

  function handleExportCSV() {
    const headers = ['Date', 'Item', 'Quantity', 'Unit', 'Reason', 'Logged By', 'Loss (DKK)']
    const rows = filteredLogs.map((l) => [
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
    link.setAttribute('download', `dynamicprep-waste-${dateFilter}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header with AppLogo, DashboardLogo & Module Links */}
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-5">
            <AppLogo size="sm" />
            <div className="hidden sm:block h-8 w-px bg-slate-800" />
            <DashboardLogo lang={lang} restaurantName="Copenhagen Bistro" />
          </div>
          <nav className="flex flex-wrap items-center gap-2 no-print">
            <LanguageToggle />

            <button
              type="button"
              onClick={handleLoadDemoData}
              disabled={seeding}
              className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold text-xs transition"
            >
              {seeding ? '...' : '✨ + Demo'}
            </button>

            <Link
              href="/kitchen/recipes"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-bold text-xs transition"
            >
              <RecipeCardLogo lang={lang} compact />
            </Link>

            <Link
              href="/kitchen/expiry"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-300 font-bold text-xs transition"
            >
              <ExpiryRadarLogo lang={lang} compact />
            </Link>

            <Link
              href="/dashboard/products"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300 font-bold text-xs transition"
            >
              <DishMarginLogo lang={lang} compact />
            </Link>


            <Link
              href="/dashboard/items"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs transition"
            >
              <ItemsLogo lang={lang} compact />
            </Link>

            <Link
              href="/kitchen/waste"
              className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs transition"
            >
              <WasteLogLogo lang={lang} compact />
            </Link>
          </nav>

        </header>

        {/* Last Item Stock Alerts */}


        {/* Date Filter & Print / Export Controls */}
        <div className="flex flex-wrap justify-between items-center gap-4 no-print">
          <div className="inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800">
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
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${dateFilter === tab.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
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


        {/* Detailed Waste Logs Table */}
        <section className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden print-card">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center">
            <h2 className="text-lg font-bold">{t.wasteLog}</h2>
            <span className="text-xs text-slate-400">{filteredLogs.length}</span>
          </div>

          {loading ? (
            <p className="p-6 text-slate-400">Loading...</p>
          ) : filteredLogs.length === 0 ? (
            <p className="p-6 text-slate-400">No waste logs recorded for this period.</p>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="grid grid-cols-2 md:grid-cols-12 items-center gap-2 p-4 text-sm hover:bg-slate-800/30"
                >
                  <div className="md:col-span-2 text-slate-400 text-xs">
                    {new Date(log.logged_at).toLocaleDateString('da-DK', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="md:col-span-3 font-semibold text-white">
                    {log.prep_items?.name || log.custom_item_name || 'Unknown Item'}
                  </div>
                  <div className="md:col-span-2 text-slate-300">
                    {log.quantity} {log.prep_items?.unit}
                  </div>
                  <div className="md:col-span-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-amber-300">
                      {log.reason.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="md:col-span-1 text-slate-400 text-xs">{log.logged_by}</div>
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
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
