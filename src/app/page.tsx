'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { HomeHeroPulse, type LivePulseStats } from '@/components/HomeHeroPulse'
import { HomeModuleGrid } from '@/components/HomeModuleGrid'
import { DashboardLogo } from '@/components/DashboardLogo'
import { WasteLogLogo } from '@/components/WasteLogLogo'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export default function DynamicHomePage() {
  const supabase = createClient()
  const { lang } = useLanguage()

  const [stats, setStats] = useState<LivePulseStats>({
    activeBatches: 0,
    rescuedDkk: 0,
    recipeCount: 0,
    houseRecipeCount: 0,
    dishCount: 0,
    weeklyWasteDkk: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadLivePulse() {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      const [activeRes, usedRes, recipesRes, houseRes, dishesRes, wasteRes] = await Promise.all([
        supabase
          .from('inventory_batches')
          .select('id', { count: 'exact', head: true })
          .eq('restaurant_id', RESTAURANT_ID)
          .eq('status', 'active'),
        supabase
          .from('inventory_batches')
          .select('total_value_dkk')
          .eq('restaurant_id', RESTAURANT_ID)
          .eq('status', 'used'),
        supabase
          .from('recipes')
          .select('id', { count: 'exact', head: true })
          .eq('restaurant_id', RESTAURANT_ID),
        supabase
          .from('prep_formulas')
          .select('id', { count: 'exact', head: true })
          .eq('restaurant_id', RESTAURANT_ID),
        supabase
          .from('menu_products')
          .select('id', { count: 'exact', head: true })
          .eq('restaurant_id', RESTAURANT_ID),
        supabase
          .from('waste_logs')
          .select('total_cost')
          .eq('restaurant_id', RESTAURANT_ID)
          .gte('logged_at', sevenDaysAgo.toISOString()),
      ])

      const rescuedTotal = (usedRes.data || []).reduce(
        (sum, row) => sum + Number(row.total_value_dkk || 0),
        0
      )
      const wasteTotal = (wasteRes.data || []).reduce(
        (sum, row) => sum + Number(row.total_cost || 0),
        0
      )

      setStats({
        activeBatches: activeRes.count || 0,
        rescuedDkk: Math.round(rescuedTotal),
        recipeCount: recipesRes.count || 0,
        houseRecipeCount: houseRes.count || 0,
        dishCount: dishesRes.count || 0,
        weeklyWasteDkk: Math.round(wasteTotal),
      })
      setLoading(false)
    }

    loadLivePulse()
  }, [supabase])

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 text-white px-3.5 py-5 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-10">
        {/* Responsive Header: Stacks cleanly on phones, horizontal on tablet/desktop */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center justify-between">
            <AppLogo size="md" />
            <div className="sm:hidden">
              <LanguageToggle />
            </div>
          </div>

          <nav className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <div className="hidden sm:block">
              <LanguageToggle />
            </div>
            <Link
              href="/kitchen/waste"
              className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs sm:text-sm transition"
            >
              <WasteLogLogo lang={lang} compact />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs sm:text-sm transition"
            >
              <DashboardLogo lang={lang} compact />
            </Link>
          </nav>
        </header>

        <HomeHeroPulse lang={lang} loading={loading} stats={stats} />

        <HomeModuleGrid lang={lang} stats={stats} />
      </div>
    </main>
  )
}
