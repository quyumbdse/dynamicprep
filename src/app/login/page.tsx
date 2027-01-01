'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/context/LanguageContext'
import {
  RegisterRestaurantForm,
  PinLoginForm,
  EmailLoginForm,
} from '@/components/auth'
import { UI } from '@/lib/core/uiClasses'

export default function LoginPage() {
  const { lang } = useLanguage()

  const [tab, setTab] = useState<'pin' | 'email' | 'register'>('pin')
  const [error, setError] = useState('')

  return (
    <main className="max-w-md mx-auto px-4 pt-8 sm:pt-14 pb-10 space-y-6">
      <div className={`${UI.cardRound} p-6 sm:p-8 shadow-2xl space-y-6`}>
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

        {error && <p className={`${UI.bannerError} text-center`}>{error}</p>}

        {tab === 'pin' && <PinLoginForm onError={setError} />}
        {tab === 'email' && <EmailLoginForm onError={setError} />}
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
