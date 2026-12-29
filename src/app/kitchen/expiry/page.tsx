'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { ExpirySpotlight } from '@/components/ExpirySpotlight'
import { ExpiryBatchCard, type BatchItem } from '@/components/ExpiryBatchCard'
import { ExpiryAddForm } from '@/components/ExpiryAddForm'
import { ExpiryZoneFilterBar } from '@/components/ExpiryZoneFilterBar'
import { useLanguage } from '@/lib/LanguageContext'
import { usePageNavAction } from '@/lib/NavActionContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { STORAGE_ZONES, mergeUniqueOptions } from '@/lib/kitchenConfig'
import {
  fetchExpiryRadarData,
  getDaysRemaining,
  updateBatchAndNotify,
} from '@/lib/expiryService'

export default function CreativeExpiryRadarPage() {
  const { t, lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [batches, setBatches] = useState<BatchItem[]>([])
  const [savedDkkTotal, setSavedDkkTotal] = useState<number>(0)
  const [savedCount, setSavedCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [locationFilter, setLocationFilter] = useState<string>('All')
  const [customLocations, setCustomLocations] = useState<string[]>([])

  usePageNavAction(
    <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold whitespace-nowrap">
      ✨ +{savedDkkTotal.toLocaleString('da-DK')} DKK ({savedCount})
    </span>,
    [savedDkkTotal, savedCount]
  )

  const loadRadar = useCallback(async () => {
    setLoading(true)
    const data = await fetchExpiryRadarData(RESTAURANT_ID)
    setBatches(data.batches)
    setSavedDkkTotal(data.savedDkkTotal)
    setSavedCount(data.savedCount)
    setLoading(false)
  }, [RESTAURANT_ID])

  useEffect(() => {
    loadRadar()
  }, [loadRadar])

  const locations = useMemo(() => {
    return [
      'All',
      ...mergeUniqueOptions(STORAGE_ZONES, [
        ...batches.map((b) => b.storage_location),
        ...customLocations,
      ]),
    ]
  }, [batches, customLocations])

  function handleAddLocation(newZone: string) {
    setCustomLocations((prev) => mergeUniqueOptions(prev, [newZone]))
    setLocationFilter(newZone)
  }

  async function handleMarkStatus(batch: BatchItem, newStatus: 'used' | 'expired') {
    await updateBatchAndNotify({
      restaurantId: RESTAURANT_ID,
      restaurantName: activeRestaurant.name,
      batch,
      newStatus,
    })
    loadRadar()
  }

  const filteredBatches = useMemo(() => {
    if (locationFilter === 'All') return batches
    return batches.filter((b) => b.storage_location === locationFilter)
  }, [batches, locationFilter])

  const spotlightBatch = batches[0] || null

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ExpiryRadarLogo lang={lang} />
        <span className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
          📍 {activeRestaurant.name}
        </span>
      </div>

      {spotlightBatch && (
        <ExpirySpotlight
          batch={spotlightBatch}
          daysLeft={getDaysRemaining(spotlightBatch.expiry_date)}
          onMarkUsed={(b) => handleMarkStatus(b, 'used')}
        />
      )}

      <ExpiryAddForm onAdded={loadRadar} />

      <section className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-lg font-bold text-white">
            {t.activeBatches} ({filteredBatches.length})
          </h2>

          <ExpiryZoneFilterBar
            locations={locations}
            activeLocation={locationFilter}
            onSelectLocation={setLocationFilter}
            onAddLocation={handleAddLocation}
          />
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
    </main>
  )
}
