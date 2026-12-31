'use client'

import Link from 'next/link'
import { WasteLogLogo } from '@/components/waste/WasteLogLogo'
import { ExpiryRadarLogo } from '@/components/expiry/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/recipes/RecipeCardLogo'
import { HouseRecipeLogo } from '@/components/recipes/HouseRecipeLogo'
import { DishMarginLogo } from '@/components/products/DishMarginLogo'
import { ItemsLogo } from '@/components/items'
import { DashboardLogo } from '@/components/dashboard/DashboardLogo'
import { type LivePulseStats } from '@/components/layout/HomeHeroPulse'

export function HomeModuleGrid({
  lang,
  stats,
}: {
  lang: 'en' | 'da'
  stats?: LivePulseStats
}) {
  const kitchenCards = [
    {
      href: '/kitchen/waste',
      borderHover: 'hover:border-emerald-500/50',
      ctaColor: 'text-emerald-400',
      cta: lang === 'da' ? 'Åbn spild-logger' : 'Open Waste Logger',
      logo: <WasteLogLogo lang={lang} />,
    },
    {
      href: '/kitchen/expiry',
      borderHover: 'hover:border-rose-500/50',
      ctaColor: 'text-rose-400',
      cta: lang === 'da' ? 'Tjek udløbsdatoer' : 'Open Expiry Radar',
      logo: <ExpiryRadarLogo lang={lang} />,
    },
    {
      href: '/kitchen/recipes',
      borderHover: 'hover:border-sky-500/50',
      ctaColor: 'text-sky-400',
      cta: lang === 'da' ? 'Se kort & allergener' : 'Open Recipe Cards',
      logo: <RecipeCardLogo lang={lang} count={stats?.recipeCount} />,
    },
  ]

  const ownerCards = [
    {
      href: '/dashboard',
      borderHover: 'hover:border-emerald-500/50',
      ctaColor: 'text-emerald-400',
      cta: lang === 'da' ? 'Åbn overblik' : 'Open Dashboard',
      logo: <DashboardLogo lang={lang} restaurantName="Copenhagen Bistro" />,
    },
    {
      href: '/kitchen/recipes',
      borderHover: 'hover:border-amber-500/50',
      ctaColor: 'text-amber-400',
      cta: lang === 'da' ? 'Skaler StamOpskrift' : 'Open StamOpskrift',
      logo: <HouseRecipeLogo lang={lang} count={stats?.houseRecipeCount} />,
    },
    {
      href: '/dashboard/products',
      borderHover: 'hover:border-emerald-500/50',
      ctaColor: 'text-emerald-400',
      cta: lang === 'da' ? 'Beregn dækningsbidrag' : 'Open Dish Margins',
      logo: <DishMarginLogo lang={lang} />,
    },
    {
      href: '/dashboard/items',
      borderHover: 'hover:border-teal-500/50',
      ctaColor: 'text-teal-400',
      cta: lang === 'da' ? 'Rediger varer & priser' : 'Open Items & Prices',
      logo: <ItemsLogo lang={lang} />,
    },
  ]

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-400">
          👨‍🍳 {lang === 'da' ? 'Køkken & Service Moduler' : 'Kitchen & Line Stations'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {kitchenCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group p-5 sm:p-6 rounded-3xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 ${card.borderHover} transition flex flex-col justify-between space-y-5 shadow-xl`}
            >
              <div>{card.logo}</div>
              <div
                className={`flex justify-between items-center text-xs font-extrabold ${card.ctaColor} pt-3 border-t border-slate-800/80`}
              >
                <span>{card.cta}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-400">
          💼 {lang === 'da' ? 'Ejer & Økonomi Moduler' : 'Executive & Owner Intelligence'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {ownerCards.map((card, idx) => (
            <Link
              key={`${card.href}-${idx}`}
              href={card.href}
              className={`group p-5 sm:p-6 rounded-3xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 ${card.borderHover} transition flex flex-col justify-between space-y-5 shadow-xl min-w-0`}
            >
              <div className="min-w-0">{card.logo}</div>
              <div
                className={`flex justify-between items-center text-xs font-extrabold ${card.ctaColor} pt-3 border-t border-slate-800/80`}
              >
                <span>{card.cta}</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          ))}
        </div>

      </section>
    </div>
  )
}
