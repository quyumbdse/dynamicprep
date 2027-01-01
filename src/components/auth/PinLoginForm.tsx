'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/context/AuthContext'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { UI } from '@/lib/core/uiClasses'

export function PinLoginForm({ onError }: { onError: (msg: string) => void }) {
  const router = useRouter()
  const { loginWithPin } = useAuth()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [pin, setPin] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault()
    onError('')
    setSubmitting(true)
    const ok = await loginWithPin(pin, activeRestaurant.id)
    setSubmitting(false)

    if (ok) {
      router.push('/dashboard')
    } else {
      onError(
        lang === 'da'
          ? `Forkert PIN-kode for ${activeRestaurant.name}`
          : `Invalid PIN code for ${activeRestaurant.name}`
      )
      setPin('')
    }
  }

  return (
    <form onSubmit={handlePinSubmit} className="space-y-4">
      <div>
        <label className="block text-xs text-slate-400 mb-1.5 text-center">
          {lang === 'da'
            ? `Indtast 4-cifret Ejer PIN (${activeRestaurant.name})`
            : `Enter 4-Digit Owner PIN (${activeRestaurant.name})`}
        </label>
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          required
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          className="w-full p-3.5 rounded-2xl bg-slate-800 border-2 border-slate-700 focus:border-amber-400 text-white text-center text-2xl font-extrabold tracking-[0.5em] focus:outline-none transition"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || pin.length !== 4}
        className={`w-full ${UI.btnAmber}`}
      >
        {submitting
          ? 'Checking PIN...'
          : lang === 'da'
          ? '🔓 Åbn Ejer Overblik'
          : '🔓 Unlock Owner View'}
      </button>
    </form>
  )
}
