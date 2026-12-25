'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/AuthContext'
import { useLanguage } from '@/lib/LanguageContext'

export default function LoginPage() {
  const router = useRouter()
  const { loginWithPin, loginWithEmail } = useAuth()
  const { lang } = useLanguage()

  const [tab, setTab] = useState<'pin' | 'email'>('pin')
  const [pin, setPin] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (loginWithPin(pin)) {
      router.push('/dashboard')
    } else {
      setError(lang === 'da' ? 'Forkert PIN-kode (Standard: 1234)' : 'Invalid PIN code (Default: 1234)')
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
    <main className="max-w-md mx-auto px-4 pt-10 sm:pt-16 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold uppercase">
            🔒 {lang === 'da' ? 'Ejer & Køkkenchef Adgang' : 'Owner & Head Chef Access'}
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            {lang === 'da' ? 'Lås Økonomi & Marginer Op' : 'Unlock Financial Dashboard'}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'da'
              ? 'Køkkenpersonale kan bruge Madspild, Radar & Opskrifter uden login.'
              : 'Kitchen staff can use Waste Log, Expiry Radar & Recipes without logging in.'}
          </p>
        </div>

        {/* Switcher: Quick iPad PIN vs Supabase Email */}
        <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('pin')
              setError('')
            }}
            className={`py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'pin' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            🔢 {lang === 'da' ? 'Hurtig iPad PIN' : 'Quick iPad PIN'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('email')
              setError('')
            }}
            className={`py-2 rounded-lg text-xs font-extrabold transition ${
              tab === 'email' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            ✉️ Email Login
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold text-center">
            {error}
          </p>
        )}

        {tab === 'pin' ? (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5 text-center">
                {lang === 'da' ? 'Indtast 4-cifret Ejer PIN' : 'Enter 4-Digit Owner PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full p-3.5 rounded-2xl bg-slate-800 border-2 border-slate-700 focus:border-amber-400 text-white text-center text-2xl font-extrabold tracking-[0.5em] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition"
            >
              🔓 {lang === 'da' ? 'Åbn Ejer Overblik' : 'Unlock Owner View'}
            </button>
          </form>
        ) : (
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

        <div className="pt-3 border-t border-slate-800 text-center">
          <Link
            href="/kitchen/waste"
            className="text-xs font-bold text-emerald-400 hover:underline"
          >
            👨‍🍳 {lang === 'da' ? 'Fortsæt uden login (Køkken Tilstand) →' : 'Continue without login (Kitchen Mode) →'}
          </Link>
        </div>
      </div>
    </main>
  )
}
