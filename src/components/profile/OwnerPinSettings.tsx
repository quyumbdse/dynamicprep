'use client'

import { useState } from 'react'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { useLanguage } from '@/lib/context/LanguageContext'
import { updateRestaurantPin } from '@/lib/services/restaurantAuthService'

export function OwnerPinSettings() {
  const { activeRestaurant } = useRestaurant()
  const { lang } = useLanguage()

  const [newPin, setNewPin] = useState('')
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function handleSavePin(e: React.FormEvent) {
    e.preventDefault()
    setStatusMsg(null)
    setSaving(true)

    const err = await updateRestaurantPin(activeRestaurant.id, newPin)
    setSaving(false)

    if (err) {
      setStatusMsg({ ok: false, text: err })
    } else {
      setStatusMsg({
        ok: true,
        text:
          lang === 'da'
            ? `✅ Ny 4-cifret PIN gemt for ${activeRestaurant.name}`
            : `✅ New 4-digit PIN saved for ${activeRestaurant.name}`,
      })
      setNewPin('')
    }
  }

  return (
    <form
      onSubmit={handleSavePin}
      className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print"
    >
      <div>
        <span className="text-xs font-extrabold text-amber-300 block">
          🔢 {lang === 'da' ? 'Skift Ejer iPad PIN' : 'Change Owner iPad PIN'} — {activeRestaurant.name}
        </span>
        <span className="text-[11px] text-slate-400">
          {lang === 'da'
            ? 'Unik 4-cifret kode til hurtig oplåsning på køkkenets iPad'
            : 'Unique 4-digit code for fast unlocking on your kitchen iPad'}
        </span>
        {statusMsg && (
          <p className={`text-xs font-bold mt-1 ${statusMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
            {statusMsg.text}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          pattern="\d{4}"
          required
          placeholder="4 digits"
          value={newPin}
          onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          className="w-24 p-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-center text-sm font-extrabold tracking-widest focus:outline-none focus:border-amber-400"
        />
        <button
          type="submit"
          disabled={saving || newPin.length !== 4}
          className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition disabled:opacity-40"
        >
          {saving ? '...' : lang === 'da' ? 'Gem PIN' : 'Save PIN'}
        </button>
      </div>
    </form>
  )
}
