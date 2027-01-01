'use client'

import { ExpiryBatchCard, type BatchItem } from '@/components/expiry/ExpiryBatchCard'
import { ExpiryZoneFilterBar } from '@/components/expiry/ExpiryZoneFilterBar'
import { getDaysRemaining } from '@/lib/services/expiryService'
import { useLanguage } from '@/lib/context/LanguageContext'
import { UI } from '@/lib/core/uiClasses'

export function ExpiryActiveBatchesSection({
  batches,
  locations,
  activeLocation,
  loading,
  onSelectLocation,
  onAddLocation,
  onMarkStatus,
}: {
  batches: BatchItem[]
  locations: string[]
  activeLocation: string
  loading: boolean
  onSelectLocation: (loc: string) => void
  onAddLocation: (newZone: string) => void
  onMarkStatus: (batch: BatchItem, newStatus: 'used' | 'expired') => void
}) {
  const { t, lang } = useLanguage()

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <span>{t.activeBatches}</span>
          <span className={UI.pillBadge}>{batches.length}</span>
        </h2>

        <ExpiryZoneFilterBar
          locations={locations}
          activeLocation={activeLocation}
          onSelectLocation={onSelectLocation}
          onAddLocation={onAddLocation}
        />
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">
          {lang === 'da' ? 'Indlæser partier...' : 'Loading batches...'}
        </p>
      ) : batches.length === 0 ? (
        <div className={`${UI.card} p-8 text-center text-xs text-slate-400`}>
          {lang === 'da'
            ? 'Ingen aktive partier i dette opbevaringsområde.'
            : 'No active batches in this storage area.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {batches.map((batch) => (
            <ExpiryBatchCard
              key={batch.id}
              batch={batch}
              daysLeft={getDaysRemaining(batch.expiry_date)}
              onMarkStatus={onMarkStatus}
            />
          ))}
        </div>
      )}
    </section>
  )
}
