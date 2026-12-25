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
    if (pathname === '/dashboard' && tab.href === '/dashboard') return false
    if (pathname === '/kitchen/waste' && tab.href === '/kitchen/waste') return false
    if (pathname === '/kitchen/expiry' && tab.href === '/kitchen/expiry') return false
    if (pathname?.startsWith('/kitchen/recipes') && tab.href === '/kitchen/recipes') return false
    return true
  })

  const mobileGridCols =
    activeTabs.length + 1 === 2
      ? 'grid-cols-2'
      : activeTabs.length + 1 === 3
      ? 'grid-cols-3'
      : 'grid-cols-4'

  return (
    <>
      <header className="sticky top-0 z-40 w-full overflow-hidden bg-slate-950/95 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 md:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          {/* Left: Brand Logo (Never shrinks) */}
          <Link href="/" className="shrink-0">
            <AppLogo size="sm" />
          </Link>

          {/* Center: Scrollable Flex-1 Zone so it never pushes Right Controls off-screen */}
          <nav className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-1.5 overflow-x-auto no-scrollbar px-1">
            {activeTabs.map((tab) => {
              const isActive = pathname === tab.href
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`shrink-0 px-2.5 lg:px-3 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${
                    isActive
                      ? tab.activeStyle
                      : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {tab.logo}
                </Link>
              )
            })}
          </nav>

          {/* Right: Pinned Controls — DA/EN Toggle is Always Visible */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {rightSlot && (
              <div className="hidden sm:block max-w-[160px] truncate">{rightSlot}</div>
            )}

            <Link
              href={isOwnerView ? '/kitchen/waste' : '/dashboard'}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition whitespace-nowrap shrink-0"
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

            <div className="shrink-0">
              <LanguageToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom App Dock (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 pb-[env(safe-area-inset-bottom,6px)] no-print">
        <div className={`grid ${mobileGridCols} gap-1.5`}>
          {activeTabs.map((tab) => {
            const isActive = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-extrabold transition min-w-0 ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-base leading-none mb-1">{tab.mobileIcon}</span>
                <span className="truncate w-full text-center">{tab.mobileLabel}</span>
              </Link>
            )
          })}

          <Link
            href={isOwnerView ? '/kitchen/waste' : '/dashboard'}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-extrabold text-amber-300 bg-slate-900/90 border border-slate-800 min-w-0"
          >
            <span className="text-base leading-none mb-1">{isOwnerView ? '⚖️' : '📊'}</span>
            <span className="truncate w-full text-center">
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
