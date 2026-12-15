'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { DashboardAnalytics } from '@/components/DashboardAnalytics'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'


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
  const { t } = useLanguage()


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
      const name = log.prep_items?.name || 'Unknown'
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
      `"${l.prep_items?.name || 'Unknown'}"`,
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
    link.setAttribute('download', `prepsense-waste-${dateFilter}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <AppLogo size="sm" />
            <p className="text-slate-400 text-sm mt-2">
              <span className="text-emerald-400 font-semibold">Copenhagen Bistro</span> • Executive Kitchen Intelligence
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <LanguageToggle />
            <button
              onClick={handleLoadDemoData}
              disabled={seeding}
              className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold text-xs transition"
            >
              {seeding ? 'Adding...' : '✨ + Demo Data'}
            </button>
            <Link
              href="/dashboard/items"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold text-sm transition"
            >
              💰 {t.dishMargins}
            </Link>
            <Link
              href="/kitchen/waste"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/15"
            >
              + {t.wasteLog}
            </Link>
          </div>
        </div>

        {/* Filter Bar & Actions */}
        <div className="flex flex-wrap justify-between items-center gap-4 no-print">
          <div className="inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            {[
              { id: 'today', label: 'Last 24h' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setDateFilter(tab.id as DateFilter)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  dateFilter === tab.id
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
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition"
            >
               🖨️ {t.printPrepList}
            </button>
            <button
              onClick={handleExportCSV}
              disabled={filteredLogs.length === 0}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition disabled:opacity-40"
            >
             📥 {t.exportCsv}
            </button>
          </div>
        </div>

        {/* Modular Visual KPIs, Bar Charts & Smart Prep Sheet */}
        <DashboardAnalytics
  totalLossDKK={totalLossDKK}
  overPrepLossDKK={overPrepLoss}
  expiredLossDKK={expiredLoss}
  logCount={filteredLogs.length}
  topItems={topWastedItems}
  prepPlan={fullSmartPrepPlan}
/>

</div>
</div>)}
