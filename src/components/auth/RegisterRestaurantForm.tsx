'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/context/AuthContext'

export function RegisterRestaurantForm({
  lang = 'en',
  onError,
}: {
  lang?: 'en' | 'da'
  onError: (msg: string) => void
}) {
  const { registerOwner } = useAuth()
  const [restaurantName, setRestaurantName] = useState('')
  const [city, setCity] = useState('København')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onError('')
    setSubmitting(true)

    const err = await registerOwner({ restaurantName, city, email, password })
    setSubmitting(false)

    if (err) {
      onError(err)
    } else {
      window.location.href = '/dashboard'
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <span className="block text-xs text-slate-400 mb-1">
          {lang === 'da' ? 'Restaurant Navn *' : 'Restaurant Name *'}
        </span>
        <input
          type="text"
          required
          placeholder="e.g., Brønshøj Bistro & Bakery"
          value={restaurantName}
          onChange={(e) => setRestaurantName(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
        />
      </div>

      <div>
        <span className="block text-xs text-slate-400 mb-1">
          {lang === 'da' ? 'By / Område' : 'City / Neighborhood'}
        </span>
        <input
          type="text"
          placeholder="e.g., København / Brønshøj"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
        />
      </div>

      <div>
        <span className="block text-xs text-slate-400 mb-1">
          {lang === 'da' ? 'Ejer Email *' : 'Owner Email *'}
        </span>
        <input
          type="email"
          required
          placeholder="owner@restaurant.dk"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
        />
      </div>

      <div>
        <span className="block text-xs text-slate-400 mb-1">
          {lang === 'da' ? 'Adgangskode (min. 6 tegn) *' : 'Password (min 6 chars) *'}
        </span>
        <input
          type="password"
          minLength={6}
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-2xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-sm transition disabled:opacity-40"
      >
        {submitting
          ? 'Creating Restaurant...'
          : lang === 'da'
          ? '🚀 Opret Restaurant & Åbn Overblik'
          : '🚀 Create Restaurant & Open Dashboard'}
      </button>
    </form>
  )
}
