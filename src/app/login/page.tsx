'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/AuthContext'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { RegisterRestaurantForm } from '@/components/auth/RegisterRestaurantForm'

export default function LoginPage() {
  const router = useRouter()
  const { loginWithPin, loginWithEmail } = useAuth()
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()

  const [tab, setTab] = useState<'pin' | 'email' | 'register'>('pin')
  const [pin, setPin] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const ok = await loginWithPin(pin, activeRestaurant.id)
    setSubmitting(false)

    if (ok) {
      router.push('/dashboard')
    } else {
      setError(
        lang === 'da'
          ? `Forkert PIN-kode for ${activeRestaurant.name}`
          : `Invalid PIN code for ${activeRestaurant.name}`
      )
      setPin('')
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const err = await loginWithEmail(email, password)
    setSubmitting(false)

    if (err) {
      setError(err)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <main className="max-w-md mx-auto px-4 pt-8 sm:pt-14 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold uppercase">
            🔒 {lang === 'da' ? 'Ejer & Restaurant Konto' : 'Owner & Restaurant Account'}
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            {tab === 'register'
              ? lang === 'da'
                ? 'Opret Din Restaurant'
                : 'Register Your Restaurant'
              : lang === 'da'
              ? 'Lås Økonomi & Marginer Op'
              : 'Unlock Financial Dashboard'}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'da'
              ? 'Køkkenpersonale kan bruge Madspild, Radar & Opskrifter uden login.'
              : 'Kitchen staff can use Waste Log, Expiry Radar & Recipes without logging in.'}
          </p>
        </div>

        {/* 3-Tab Switcher: iPad PIN | Email Login | Register Restaurant */}
        <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
          <button
            type="button"
            onClick={() => {
              setTab('pin')
              setError('')
            }}
            className={`py-2 rounded-lg text-[11px] font-extrabold transition ${
              tab === 'pin' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            🔢 iPad PIN
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email')
              setError('')
            }}
            className={`py-2 rounded-lg text-[11px] font-extrabold transition ${
              tab === 'email' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            ✉️ Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register')
              setError('')
            }}
            className={`py-2 rounded-lg text-[11px] font-extrabold transition ${
              tab === 'register' ? 'bg-sky-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            🏢 {lang === 'da' ? 'Opret' : 'Register'}
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold text-center">
            {error}
          </p>
        )}

        {tab === 'pin' && (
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
                className="w-full p-3.5 rounded-2xl bg-slate-800 border-2 border-slate-700 focus:border-amber-400 text-white text-center text-2xl font-extrabold tracking-[0.5em] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || pin.length !== 4}
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition disabled:opacity-40"
            >
              {submitting
                ? 'Checking PIN...'
                : lang === 'da'
                ? '🔓 Åbn Ejer Overblik'
                : '🔓 Unlock Owner View'}
            </button>
          </form>
        )}

        {tab === 'email' && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <span className="block text-xs text-slate-400 mb-1">Email</span>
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
              <span className="block text-xs text-slate-400 mb-1">Password</span>
              <input
                type="password"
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
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition disabled:opacity-40"
            >
              {submitting ? 'Signing in...' : '✓ Sign In'}
            </button>
          </form>
        )}

        {tab === 'register' && <RegisterRestaurantForm lang={lang} onError={setError} />}

        <div className="pt-3 border-t border-slate-800 text-center">
          <Link
            href="/kitchen/waste"
            className="text-xs font-bold text-emerald-400 hover:underline"
          >
            👨‍🍳{' '}
            {lang === 'da'
              ? 'Fortsæt uden login (Køkken Tilstand) →'
              : 'Continue without login (Kitchen Mode) →'}
          </Link>
        </div>
      </div>
    </main>
  )
}
