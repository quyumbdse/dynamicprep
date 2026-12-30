'use client'

import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { WasteItemLoggerForm } from '@/components/WasteItemLoggerForm'
import { WasteLogsHistorySection } from '@/components/WasteLogsHistorySection'
import {
  fetchWastePageData,
  type WastePrepItem,
  type WasteLogEntry,
} from '@/lib/wasteLogService'

export default function KitchenWastePage() {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [activeTab, setActiveTab] = useState<'log' | 'history'>('log')
  const [items, setItems] = useState<WastePrepItem[]>([])
  const [recentLogs, setRecentLogs] = useState<WasteLogEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    const res = await fetchWastePageData(activeRestaurant.id)
    setItems(res.items)
    setRecentLogs(res.logs)
    setLoading(false)
  }, [activeRestaurant.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <main className="max-w-5xl mx-auto px-3.5 pt-5 sm:pt-6 sm:px-6 md:px-8 space-y-5 sm:space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <WasteLogLogo lang={lang} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-900 p-1 rounded-2xl border border-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('log')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                activeTab === 'log'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚖️ {lang === 'da' ? 'Registrer Vare' : 'Log Waste Item'}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>📋 {lang === 'da' ? 'Madspildslogs' : 'Waste Logs'}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'history'
                    ? 'bg-slate-950/20 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {recentLogs.length}
              </span>
            </button>
          </div>

          <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            📍 {activeRestaurant.name}
          </span>
        </div>
      </div>

      {/* TAB 1: Waste Item Logger */}
      {activeTab === 'log' && (
        <WasteItemLoggerForm items={items} loading={loading} onLogged={loadData} />
      )}

      {/* TAB 2: Filterable Waste Logs History */}
      {activeTab === 'history' && (
        <WasteLogsHistorySection
          logs={recentLogs}
          onSwitchToLog={() => setActiveTab('log')}
          onUpdated={(updated) =>
            setRecentLogs((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            )
          }
          onDeleted={(deletedId) =>
            setRecentLogs((prev) => prev.filter((item) => item.id !== deletedId))
          }
        />
      )}
    </main>
  )
}
