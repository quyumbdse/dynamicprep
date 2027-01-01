'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { getStorageIcon } from '@/lib/config/iconRegistry'

export function ExpiryZoneFilterBar({
  locations,
  activeLocation,
  onSelectLocation,
  onAddLocation,
}: {
  locations: string[]
  activeLocation: string
  onSelectLocation: (loc: string) => void
  onAddLocation: (newZone: string) => void
}) {
  const { lang } = useLanguage()
  const [addingZone, setAddingZone] = useState(false)
  const [draft, setDraft] = useState('')

  function handleSave() {
    const clean = draft.trim()
    if (!clean) return
    onAddLocation(clean)
    setDraft('')
    setAddingZone(false)
  }

  return (
    <div className="inline-flex flex-wrap items-center bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1">
      {locations.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => onSelectLocation(loc)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
            activeLocation === loc
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {loc === 'All' ? `📋 ${loc}` : `${getStorageIcon(loc)} ${loc}`}
        </button>
      ))}

      {addingZone ? (
        <div className="inline-flex items-center gap-1 pl-1">
          <input
            type="text"
            autoFocus
            placeholder={lang === 'da' ? 'Ny zone...' : 'New zone...'}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleSave()
              }
            }}
            className="w-28 px-2 py-1 rounded-lg bg-slate-800 border border-emerald-400 text-xs text-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSave}
            className="px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold"
          >
            ✓
          </button>
          <button
            type="button"
            onClick={() => {
              setAddingZone(false)
              setDraft('')
            }}
            className="px-1.5 py-1 text-xs text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddingZone(true)}
          className="px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition"
        >
          + Zone
        </button>
      )}
    </div>
  )
}
