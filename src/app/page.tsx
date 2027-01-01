'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/core/supabase'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useAuth } from '@/lib/context/AuthContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { getPermissions } from '@/lib/core/permissions'
import { APP_SECTIONS } from '@/lib/config/appLabels'
import { WasteLogLogo } from '@/components/waste/WasteLogLogo'
import { ExpiryRadarLogo } from '@/components/expiry/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/recipes/RecipeCardLogo'
import { DashboardLogo } from '@/components/dashboard/DashboardLogo'
import { DishMarginLogo } from '@/components/products/DishMarginLogo'
import { ItemsLogo } from '@/components/items'

export default function DynamicHomePage() {
  const supabase = createClient()
  const { lang } = useLanguage()
  const { role } = useAuth()
  const { activeRestaurant } = useRestaurant()

  const perms = getPermissions(role)
  const canManage = perms.canAccessDashboard
  const RESTAURANT_ID = activeRestaurant.id

  const [expiringSoonCount, setExpiringSoonCount] = useState<number>(0)
  const [recipeCount, setRecipeCount] = useState<number>(0)
  const [todayLogsCount, setTodayLogsCount] = useState<number>(0)

  const loadLivePulse = useCallback(async () => {
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const inTwoDays = new Date()
    inTwoDays.setDate(inTwoDays.getDate() + 2)
    const twoDaysStr = inTwoDays.toISOString().split('T')[0]

    const [expiryRes, recipeRes, wasteRes] = await Promise.all([
      supabase
        .from('inventory_batches')
        .select('id', { count: 'exact', head: true })
        .eq('restaurant_id', RESTAURANT_ID)
        .eq('status', 'active')
        .lte('expiry_date', twoDaysStr),
      supabase
        .from('recipes')
        .select('id', { count: 'exact', head: true })
        .eq('restaurant_id', RESTAURANT_ID),
      supabase
        .from('waste_logs')
        .select('id', { count: 'exact', head: true })
        .eq('restaurant_id', RESTAURANT_ID)
        .gte('logged_at', todayStart.toISOString()),
    ])

    setExpiringSoonCount(expiryRes.count || 0)
    setRecipeCount(recipeRes.count || 0)
    setTodayLogsCount(wasteRes.count || 0)
  }, [supabase, RESTAURANT_ID])

  useEffect(() => {
    loadLivePulse()
  }, [loadLivePulse])

  const wasteSection = APP_SECTIONS.kitchen.waste
  const expirySection = APP_SECTIONS.kitchen.expiry
  const prepSection = APP_SECTIONS.kitchen.prepAndDishes

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:pt-10 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      {/* Live Kitchen Station Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 rounded-3xl border border-slate-800 p-5 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                📍 {activeRestaurant.name}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-[11px] font-bold">
                {canManage
                  ? lang === 'da'
                    ? '🔓 Leder / Ejer Tilstand Aktiv'
                    : '🔓 Manager / Owner Mode Active'
                  : lang === 'da'
                  ? '👨‍🍳 Køkken Linje Tilstand (Ingen login krævet)'
                  : '👨‍🍳 Kitchen Line Mode (No Login Required)'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {lang === 'da'
                ? 'Nul madspild. Fuld kontrol på køkkenlinjen.'
                : 'Zero food waste. Instant speed on the kitchen line.'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              {lang === 'da'
                ? 'Registrer madspild på 5 sekunder, tjek udløbsdatoer og skaler opskrifter uden adgangskode.'
                : 'Log kitchen waste in 5 seconds, track expiring batches, and scale house recipes without passwords.'}
            </p>
          </div>

          {/* Live Operational Counters */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <div className="bg-slate-950/80 border border-slate-800 p-3 sm:p-4 rounded-2xl text-center">
              <span className="block text-xl sm:text-2xl font-extrabold text-emerald-400">
                {todayLogsCount}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-bold">
                {lang === 'da' ? 'Logs i dag' : 'Logs Today'}
              </span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 p-3 sm:p-4 rounded-2xl text-center">
              <span
                className={`block text-xl sm:text-2xl font-extrabold ${
                  expiringSoonCount > 0 ? 'text-rose-400' : 'text-white'
                }`}
              >
                {expiringSoonCount}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-bold">
                {lang === 'da' ? 'Udløber snart' : 'Expiring ≤48h'}
              </span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 p-3 sm:p-4 rounded-2xl text-center">
              <span className="block text-xl sm:text-2xl font-extrabold text-sky-400">
                {recipeCount}
              </span>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-bold">
                {lang === 'da' ? 'Opskriftsbog' : 'Cookbook'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Open Kitchen Line Stations */}
      <section className="space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
          👨‍🍳 {lang === 'da' ? 'Køkken Stationer (Åben Adgang)' : 'Kitchen Stations (Instant Access)'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* 1. Waste Log */}
          <Link
            href={wasteSection.href}
            className="group bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-slate-800 hover:border-emerald-500/50 p-5 sm:p-6 transition flex flex-col justify-between gap-4 shadow-xl"
          >
            <div className="space-y-3">
              <WasteLogLogo lang={lang} />
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {wasteSection[lang].desc}
              </p>
            </div>
            <span className="text-xs font-extrabold text-emerald-400 group-hover:translate-x-1 transition-transform">
              {lang === 'da'
                ? `Åbn ${wasteSection.da.label} →`
                : `Open ${wasteSection.en.label} →`}
            </span>
          </Link>

          {/* 2. Expiry Radar */}
          <Link
            href={expirySection.href}
            className="group bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-slate-800 hover:border-rose-500/50 p-5 sm:p-6 transition flex flex-col justify-between gap-4 shadow-xl"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <ExpiryRadarLogo lang={lang} />
                {expiringSoonCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[11px] font-extrabold">
                    ⚠️ {expiringSoonCount}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {expirySection[lang].desc}
              </p>
            </div>
            <span className="text-xs font-extrabold text-rose-400 group-hover:translate-x-1 transition-transform">
              {lang === 'da'
                ? `Tjek ${expirySection.da.label} →`
                : `Check ${expirySection.en.label} →`}
            </span>
          </Link>

          {/* 3. Cookbook (variant="nav") */}
          <Link
            href={prepSection.href}
            className="group bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-slate-800 hover:border-sky-500/50 p-5 sm:p-6 transition flex flex-col justify-between gap-4 shadow-xl"
          >
            <div className="space-y-3">
              <RecipeCardLogo lang={lang} variant="nav" />
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {prepSection[lang].desc}
              </p>
            </div>
            <span className="text-xs font-extrabold text-sky-400 group-hover:translate-x-1 transition-transform">
              {lang === 'da' ? 'Åbn Opskriftsbog →' : 'Open Cookbook →'}
            </span>
          </Link>
        </div>
      </section>

      {/* Dynamic Bottom Section: Unlocked Owner/Manager Modules OR New Restaurant Onboarding */}
      {canManage ? (
        <section className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 px-1">
            🔓{' '}
            {lang === 'da'
              ? `Ejer & Økonomi Moduler — ${activeRestaurant.name}`
              : `Owner & Financial Modules — ${activeRestaurant.name}`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            <Link
                            href={APP_SECTIONS.owner.dashboard.href}
              className="bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-emerald-500/30 p-5 sm:p-6 transition space-y-2"
            >
              <DashboardLogo lang={lang} />
              <p className="text-xs text-slate-400">
                {lang === 'da'
                  ? 'DKK tab, HQ-overblik og morgendagens Smart Prep-plan.'
                  : 'DKK waste analytics, multi-location HQ pulse & Smart Prep plan.'}
              </p>
            </Link>

            <Link
              href={APP_SECTIONS.owner.margins.href}
              className="bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-amber-500/30 p-5 sm:p-6 transition space-y-2"
            >
              <DishMarginLogo lang={lang} />
              <p className="text-xs text-slate-400">
                {lang === 'da'
                  ? 'Nettomarginer efter 25% moms og reelt råvarespild.'
                  : 'Net dish margins after 25% Danish Moms and real waste loss.'}
              </p>
            </Link>

            <Link
              href={APP_SECTIONS.owner.costs.href}
              className="bg-slate-900 hover:bg-slate-800/80 rounded-3xl border border-teal-500/30 p-5 sm:p-6 transition space-y-2"
            >
              <ItemsLogo lang={lang} />
              <p className="text-xs text-slate-400">
                {lang === 'da'
                  ? 'Indkøbspriser i DKK og daglige par-niveauer.'
                  : 'DKK ingredient unit costs and daily kitchen par levels.'}
              </p>
            </Link>
          </div>
        </section>
      ) : (
        <section className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[11px] font-extrabold uppercase">
              🏢 {lang === 'da' ? 'For Restaurantejere & Køkkenchefer' : 'For Restaurant Owners & Head Chefs'}
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {lang === 'da'
                ? 'Opret din egen restaurant eller lås økonomi & marginer op'
                : 'Register your own restaurant or unlock financial margins'}
            </h2>
            <p className="text-xs text-slate-400 max-w-xl">
              {lang === 'da'
                ? 'Få dit eget isolerede køkken-setup med DKK-marginer, 25% moms-beregner og flere lokationer.'
                : 'Get your own isolated kitchen workspace with DKK profit margins, 25% Moms simulator, and multi-location support.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/login"
              className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition"
            >
              🔑 {lang === 'da' ? 'Ejer Login / PIN' : 'Owner Login / PIN'}
            </Link>
            <Link
              href="/login"
              className="px-4 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs transition"
            >
              🚀 {lang === 'da' ? 'Opret Restaurant →' : 'Register Restaurant →'}
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}
