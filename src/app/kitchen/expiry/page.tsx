'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { DashboardLogo } from '@/components/DashboardLogo'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { ExpirySpotlight } from '@/components/ExpirySpotlight'
import { ExpiryBatchCard, type BatchItem } from '@/components/ExpiryBatchCard'
import { ExpiryAddForm } from '@/components/ExpiryAddForm'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function CreativeExpiryRadarPage() {
  const supabase = createClient()
  const { t, lang } = useLanguage()

  const [batches, setBatches] = useState<BatchItem[]>([])
  const [savedDkkTotal, setSavedDkkTotal] = useState<number>(0)
  const [savedCount, setSavedCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [locationFilter, setLocationFilter] = useState<string>('All')
  const [locations, setLocations] = useState<string[]>([
    'All',
    'Walk-in Fridge',
    'Fish / Meat Cooler',
    'Freezer',
    'Dry Store',
  ])

  const fetchBatches = useCallback(async () => {
    setLoading(true)
    const [activeRes, savedRes] = await Promise.all([
      supabase
        .from('inventory_batches')
        .select('*')
        .eq('restaurant_id', RESTAURANT_ID)
        .eq('status', 'active')
        .order('expiry_date', { ascending: true }),
      supabase
        .from('inventory_batches')
        .select('total_value_dkk')
        .eq('restaurant_id', RESTAURANT_ID)
        .eq('status', 'used'),
    ])

    if (activeRes.data) setBatches(activeRes.data)
    if (savedRes.data) {
      setSavedCount(savedRes.data.length)
      const total = savedRes.data.reduce((sum, row) => sum + Number(row.total_value_dkk || 0), 0)
      setSavedDkkTotal(total)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchBatches()
  }, [fetchBatches])

  function handleAddLocation() {
    const name = window.prompt('Enter new storage location (e.g., Prep Fridge, Seafood Drawer):')
    if (name && name.trim()) {
      const cleanName = name.trim()
      if (!locations.includes(cleanName)) {
        const updated = [...locations]
        updated.splice(2, 0, cleanName)
        setLocations(updated)
      }
      setLocationFilter(cleanName)
    }
  }

  async function handleMarkStatus(batch: BatchItem, newStatus: 'used' | 'expired') {
    await supabase.from('inventory_batches').update({ status: newStatus }).eq('id', batch.id)

    if (newStatus === 'expired') {
      await supabase.from('waste_logs').insert({
        restaurant_id: RESTAURANT_ID,
        custom_item_name: `${batch.item_name} (Batch Expired)`,
        quantity: batch.quantity,
        total_cost: batch.total_value_dkk,
        reason: 'expired',
        logged_by: 'Expiry Radar',
      })
    }

    const { data: remaining } = await supabase
      .from('inventory_batches')
      .select('id, quantity, unit, storage_location')
      .eq('restaurant_id', RESTAURANT_ID)
      .eq('status', 'active')
      .ilike('item_name', batch.item_name)

    if (remaining && remaining.length === 1) {
      const lastBatch = remaining[0]
      const alertMsg = `⚠️ LAST ONE LEFT: Only 1 batch of ${batch.item_name} (${lastBatch.quantity} ${lastBatch.unit} in ${lastBatch.storage_location}) left in stock!`

      await supabase.from('boss_notifications').insert({
        restaurant_id: RESTAURANT_ID,
        item_name: batch.item_name,
        message: alertMsg,
      })

      await fetch('/api/notify-boss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName: batch.item_name,
          quantity: lastBatch.quantity,
          unit: lastBatch.unit,
          location: lastBatch.storage_location,
          bossEmail: 'boss@restaurant.dk',
        }),
      })
    }

    fetchBatches()
  }

  function getDaysRemaining(dateStr: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const exp = new Date(dateStr)
    exp.setHours(0, 0, 0, 0)
    return Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  }

  const filteredBatches = useMemo(() => {
    if (locationFilter === 'All') return batches
    return batches.filter((b) => b.storage_location === locationFilter)
  }, [batches, locationFilter])

  const spotlightBatch = batches[0] || null

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-5">
            <AppLogo size="sm" />
            <div className="hidden sm:block h-8 w-px bg-slate-800" />
            <ExpiryRadarLogo lang={lang} />
          </div>

          <nav className="flex flex-wrap items-center gap-2.5 no-print">
            <span className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-xs sm:text-sm font-extrabold">
              ✨ {t.rescued}: +{savedDkkTotal.toLocaleString('da-DK')} DKK ({savedCount})
            </span>

            <LanguageToggle />

            <Link
              href="/kitchen/recipes"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 transition"
            >
              <RecipeCardLogo lang={lang} compact />
            </Link>

            <Link
              href="/dashboard"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>

            <Link
              href="/kitchen/waste"
              className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold transition"
            >
              <WasteLogLogo lang={lang} compact />
            </Link>
          </nav>
        </header>

        {spotlightBatch && (
          <ExpirySpotlight
            batch={spotlightBatch}
            daysLeft={getDaysRemaining(spotlightBatch.expiry_date)}
            onMarkUsed={(b) => handleMarkStatus(b, 'used')}
          />
        )}

        <ExpiryAddForm onAdded={fetchBatches} />

        <section className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-lg font-bold text-white">
              {t.activeBatches} ({filteredBatches.length})
            </h2>

            <div className="inline-flex flex-wrap items-center bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1">
              {locations.map((loc) => (
                <div key={loc} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLocationFilter(loc)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      locationFilter === loc
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {loc}
                  </button>
                  {loc === 'Walk-in Fridge' && (
                    <button
                      type="button"
                      onClick={handleAddLocation}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition"
                    >
                      + Zone
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : filteredBatches.length === 0 ? (
            <p className="text-slate-500 bg-slate-900 p-6 rounded-2xl border border-slate-800">
              No active batches in this storage area.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBatches.map((batch) => (
                <ExpiryBatchCard
                  key={batch.id}
                  batch={batch}
                  daysLeft={getDaysRemaining(batch.expiry_date)}
                  onMarkStatus={handleMarkStatus}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
