'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useLanguage } from '@/lib/LanguageContext'
import { HomeHeroPulse, type LivePulseStats } from '@/components/HomeHeroPulse'
import { HomeModuleGrid } from '@/components/HomeModuleGrid'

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
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-8 sm:space-y-10">
      <HomeHeroPulse lang={lang} loading={loading} stats={stats} />
      <HomeModuleGrid lang={lang} stats={stats} />
    </main>
  )
}
