'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useAuth } from '@/lib/context/AuthContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { getPermissions } from '@/lib/core/permissions'

export function BranchSelector({ mobile = false }: { mobile?: boolean }) {
  const { lang } = useLanguage()
  const { role } = useAuth()
  const { restaurants, activeRestaurant, setActiveRestaurantId, addRestaurant } = useRestaurant()

  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')

  const perms = getPermissions(role)
  if (!perms.canAccessDashboard) return null

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    await addRestaurant(name.trim(), 'København')
    setName('')
    setAdding(false)
  }

  if (adding) {
    return (
      <form onSubmit={handleCreate} className="flex items-center gap-1.5">
        <input
          type="text"
          required
          autoFocus
          placeholder={lang === 'da' ? 'Ny afdeling...' : 'New branch...'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-slate-800 border border-emerald-500/50 text-xs text-white focus:outline-none w-32 sm:w-40"
        />
        <button
          type="submit"
          className="h-8 px-2.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-xs"
        >
          ✓
        </button>
        <button
          type="button"
          onClick={() => setAdding(false)}
          className="h-8 px-2 text-slate-400 text-xs"
        >
          ✕
        </button>
      </form>
    )
  }

  return (
    <div
      className={
        mobile
          ? 'flex items-center justify-between gap-2 w-full'
          : 'hidden md:flex items-center gap-1 h-9 bg-slate-900 px-2.5 rounded-xl border border-slate-800'
      }
    >
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <span className="text-xs shrink-0">📍</span>
        <select
          aria-label="Branch Location"
          value={activeRestaurant.id}
          onChange={(e) => setActiveRestaurantId(e.target.value)}
          disabled={restaurants.length <= 1}
          className="bg-transparent text-xs font-extrabold text-slate-200 focus:outline-none truncate max-w-[130px] lg:max-w-[165px] cursor-pointer disabled:cursor-default"
        >
          {restaurants.map((r) => (
            <option key={r.id} value={r.id} className="bg-slate-900 text-white">
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {perms.canCreateBranch && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          title={lang === 'da' ? 'Tilføj afdeling' : 'Add branch'}
          className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-extrabold shrink-0 transition"
        >
          + {mobile ? (lang === 'da' ? 'Afdeling' : 'Branch') : ''}
        </button>
      )}
    </div>
  )
}
