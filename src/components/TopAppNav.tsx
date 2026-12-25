'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { useNavSlot } from '@/lib/NavActionContext'
import { useAuth } from '@/lib/AuthContext'
import { useRestaurant } from '@/lib/RestaurantContext'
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
  const { role, logout } = useAuth()
  const { restaurants, activeRestaurant, setActiveRestaurantId, addRestaurant } = useRestaurant()

  const [addingLocation, setAddingLocation] = useState(false)
  const [newLocationName, setNewLocationName] = useState('')

  const isOwner = role === 'owner'
  const isOwnerView = pathname?.startsWith('/dashboard')

  async function handleCreateLocation(e: React.FormEvent) {
    e.preventDefault()
    if (!newLocationName.trim()) return
    await addRestaurant(newLocationName.trim(), 'København')
    setNewLocationName('')
    setAddingLocation(false)
  }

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
      <header className="sticky top-0 z-40 w-full bg-slate-950/95 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 md:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          {/* Left: Brand Logo + Multi-Restaurant Location Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <AppLogo size="sm" />

            {/* Restaurant Selector Pill (Works for both iPad pairing & Owner switching) */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
              <span className="text-xs">📍</span>
              <select
                aria-label="Select Restaurant Location"
                value={activeRestaurant.id}
                onChange={(e) => setActiveRestaurantId(e.target.value)}
                className="bg-transparent text-xs font-extrabold text-slate-200 focus:outline-none max-w-[135px] truncate cursor-pointer"
              >
                {restaurants.map((rest) => (
                  <option key={rest.id} value={rest.id} className="bg-slate-900 text-white">
                    {rest.name}
                  </option>
                ))}
              </select>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => setAddingLocation((prev) => !prev)}
                  title={lang === 'da' ? 'Tilføj ny restaurant' : 'Add another restaurant'}
                  className="ml-1 px-1.5 py-0.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-extrabold transition"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Center: Module Tabs */}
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

          {/* Right: Page Action + Owner Login/Lock + Language Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {rightSlot && (
              <div className="hidden lg:block max-w-[150px] truncate">{rightSlot}</div>
            )}

            {isOwner && (
              <button
                type="button"
                onClick={logout}
                title={lang === 'da' ? 'Lås Ejer Tilstand' : 'Lock Owner Mode'}
                className="px-2 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-extrabold transition whitespace-nowrap"
              >
                🔒 <span className="hidden sm:inline">{lang === 'da' ? 'Lås' : 'Lock'}</span>
              </button>
            )}

            <Link
              href={isOwnerView ? '/kitchen/waste' : isOwner ? '/dashboard' : '/login'}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition whitespace-nowrap shrink-0"
            >
              {isOwnerView ? (
                <>
                  <WasteLogLogo lang={lang} compact />
                  <span>→</span>
                </>
              ) : isOwner ? (
                <>
                  <DashboardLogo lang={lang} compact />
                  <span>→</span>
                </>
              ) : (
                <span className="text-amber-300">
                  🔒 {lang === 'da' ? 'Ejer Login →' : 'Owner →'}
                </span>
              )}
            </Link>

            <div className="shrink-0">
              <LanguageToggle />
            </div>
          </div>
        </div>

        {/* Inline Add New Restaurant Bar (Visible when Owner clicks "+") */}
        {isOwner && addingLocation && (
          <form
            onSubmit={handleCreateLocation}
            className="bg-slate-900 border-t border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-center gap-2"
          >
            <span className="text-xs font-bold text-emerald-400">
              🏢 {lang === 'da' ? 'Ny Restaurant:' : 'New Restaurant Location:'}
            </span>
            <input
              type="text"
              required
              autoFocus
              placeholder={lang === 'da' ? 'f.eks. Vesterbro Bistro' : 'e.g., Vesterbro Bistro'}
              value={newLocationName}
              onChange={(e) => setNewLocationName(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-emerald-500/50 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-xs"
            >
              ✓ {lang === 'da' ? 'Opret' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => setAddingLocation(false)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-xs"
            >
              ✕
            </button>
          </form>
        )}

        {/* Mobile Location Bar (< 640px) */}
        <div className="sm:hidden bg-slate-900/80 border-t border-slate-800/80 px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs">📍</span>
            <select
              aria-label="Mobile Restaurant Location"
              value={activeRestaurant.id}
                           onChange={(e) => setActiveRestaurantId(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-slate-200 focus:outline-none truncate"
            >
              {restaurants.map((rest) => (
                <option key={rest.id} value={rest.id} className="bg-slate-900 text-white">
                  {rest.name}
                </option>
              ))}
            </select>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={() => setAddingLocation((prev) => !prev)}
              className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold shrink-0"
            >
              + {lang === 'da' ? 'Ny' : 'Add'}
            </button>
          )}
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
            href={isOwnerView ? '/kitchen/waste' : isOwner ? '/dashboard' : '/login'}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-extrabold text-amber-300 bg-slate-900/90 border border-slate-800 min-w-0"
          >
            <span className="text-base leading-none mb-1">
              {isOwnerView ? '⚖️' : isOwner ? '📊' : '🔒'}
            </span>
            <span className="truncate w-full text-center">
              {isOwnerView
                ? lang === 'da'
                  ? 'Madspild'
                  : 'Waste Log'
                : isOwner
                ? lang === 'da'
                  ? 'Overblik'
                  : 'Dashboard'
                : lang === 'da'
                ? 'Ejer'
                : 'Owner'}
            </span>
          </Link>
        </div>
      </nav>
    </>
  )
}

