'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { useNavSlot } from '@/lib/NavActionContext'
import { DashboardLogo } from '@/components/DashboardLogo'
import { DishMarginLogo } from '@/components/DishMarginLogo'
import { ItemsLogo } from '@/components/ItemsLogo'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'

export function TopAppNav() {
  const pathname = usePathname()
  const { lang } = useLanguage()
  const { rightSlot } = useNavSlot()

  const isOwnerView = pathname?.startsWith('/dashboard')
  const isDashboardPage = pathname === '/dashboard'
  const isWastePage = pathname === '/kitchen/waste'
  const isRecipesPage = pathname?.startsWith('/kitchen/recipes')

  const ownerTabs = [
    {
      href: '/dashboard',
      activeStyle: 'bg-emerald-500/15 border-emerald-400 text-emerald-300',
      mobileIcon: '📊',
      mobileLabel: lang === 'da' ? 'Overblik' : 'Overview',
      logo: <DashboardLogo lang={lang} compact />,
    },
    {
      href: '/dashboard/products',
      activeStyle: 'bg-amber-500/15 border-amber-400 text-amber-300',
      mobileIcon: '💰',
      mobileLabel: lang === 'da' ? 'Marginer' : 'Margins',
      logo: <DishMarginLogo lang={lang} compact />,
    },
    {
      href: '/dashboard/items',
      activeStyle: 'bg-teal-500/15 border-teal-400 text-teal-300',
      mobileIcon: '🏷️',
      mobileLabel: lang === 'da' ? 'Pris & Par' : 'Costs & Par',
      logo: <ItemsLogo lang={lang} compact />,
    },
  ]

  const kitchenTabs = [
    {
      href: '/kitchen/waste',
      activeStyle: 'bg-emerald-500/15 border-emerald-400 text-emerald-300',
      mobileIcon: '⚖️',
      mobileLabel: lang === 'da' ? 'Madspild' : 'Waste',
      logo: <WasteLogLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/expiry',
      activeStyle: 'bg-rose-500/15 border-rose-400 text-rose-300',
      mobileIcon: '⏰',
      mobileLabel: lang === 'da' ? 'Radar' : 'Radar',
      logo: <ExpiryRadarLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/recipes',
      activeStyle: 'bg-sky-500/15 border-sky-400 text-sky-300',
      mobileIcon: '🍽️',
      mobileLabel: lang === 'da' ? 'Opskrifter' : 'Recipes',
      logo: <RecipeCardLogo lang={lang} compact />,
    },
  ]

  const rawTabs = isOwnerView ? ownerTabs : kitchenTabs
  const activeTabs = rawTabs.filter((tab) => {
    if (isWastePage && tab.href === '/kitchen/waste') return false
    if (isRecipesPage && tab.href === '/kitchen/recipes') return false
    if (pathname === '/kitchen/expiry' && tab.href === '/kitchen/expiry') return false
    if (isDashboardPage && tab.href === '/dashboard') return false
    return true
  })

  const mobileGridCols = activeTabs.length + 1 === 3 ? 'grid-cols-3' : 'grid-cols-4'

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <AppLogo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {activeTabs.map((tab) => {
              const isActive = pathname === tab.href
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${isActive
                      ? tab.activeStyle
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                    }`}
                >
                  {tab.logo}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {rightSlot}
            <Link
              href={isOwnerView ? '/kitchen/waste' : '/dashboard'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition whitespace-nowrap"
            >
              {isOwnerView ? (
                <>
                  <WasteLogLogo lang={lang} compact />
                  <span>→</span>
                </>
              ) : (
                <>
                  <DashboardLogo lang={lang} compact />
                  <span>→</span>
                </>
              )}
            </Link>
            <LanguageToggle />
          </div>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 no-print">
        <div className={`grid ${mobileGridCols} gap-1.5`}>
          {activeTabs.map((tab) => {
            const isActive = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-extrabold transition ${isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                  }`}
              >
                <span className="text-base leading-none mb-1">{tab.mobileIcon}</span>
                <span className="truncate max-w-[72px]">{tab.mobileLabel}</span>
              </Link>
            )
          })}

          <Link
            href={isOwnerView ? '/kitchen/waste' : '/dashboard'}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-extrabold text-amber-300 bg-slate-900/90 border border-slate-800"
          >
            <span className="text-base leading-none mb-1">{isOwnerView ? '⚖️' : '📊'}</span>
            <span>
              {isOwnerView
                ? lang === 'da'
                  ? 'Madspild'
                  : 'Waste Log'
                : lang === 'da'
                  ? 'Overblik'
                  : 'Dashboard'}
            </span>
          </Link>
        </div>
      </nav>
    </>
  )
}
