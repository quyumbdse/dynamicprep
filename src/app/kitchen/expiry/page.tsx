'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { ExpiryRadarLogo } from '@/components/expiry/ExpiryRadarLogo'
import { ExpirySpotlight } from '@/components/expiry/ExpirySpotlight'
import { type BatchItem } from '@/components/expiry/ExpiryBatchCard'
import { ExpiryAddForm } from '@/components/expiry/ExpiryAddForm'
import { ExpiryActiveBatchesSection } from '@/components/expiry/ExpiryActiveBatchesSection'
import { useLanguage } from '@/lib/LanguageContext'
import { usePageNavAction } from '@/lib/NavActionContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { STORAGE_ZONES, mergeUniqueOptions } from '@/lib/kitchenConfig'
import { UI } from '@/lib/uiClasses'
import {
  fetchExpiryRadarData,
  getDaysRemaining,
  updateBatchAndNotify,
} from '@/lib/expiryService'

export default function CreativeExpiryRadarPage() {
  const { lang } = useLanguage()
  const { activeRestaurant, loading: restaurantLoading } = useRestaurant()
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
    if (restaurantLoading) return

    setLoading(true)
    const data = await fetchExpiryRadarData(RESTAURANT_ID)
    setBatches(data.batches)
    setSavedDkkTotal(data.savedDkkTotal)
    setSavedCount(data.savedCount)
    setLoading(false)
  }, [RESTAURANT_ID, restaurantLoading])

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
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <ExpiryRadarLogo lang={lang} />
        <span className={UI.pillBadge}>
          📍 {restaurantLoading ? '...' : activeRestaurant.name}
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

      <ExpiryActiveBatchesSection
        batches={filteredBatches}
        locations={locations}
        activeLocation={locationFilter}
        loading={loading || restaurantLoading}
        onSelectLocation={setLocationFilter}
        onAddLocation={handleAddLocation}
        onMarkStatus={handleMarkStatus}
      />
    </main>
  )
}
