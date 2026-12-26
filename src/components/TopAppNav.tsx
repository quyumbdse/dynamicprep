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
import { getPermissions } from '@/lib/permissions'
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

  const perms = getPermissions(role)
  const canManage = perms.canAccessDashboard // branch_manager, owner, or super_admin
  const isDashboardArea = pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')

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
      label: lang === 'da' ? 'Overblik' : 'Overview',
      icon: '📊',
      logo: <DashboardLogo lang={lang} compact />,
    },
    {
      href: '/dashboard/products',
      label: lang === 'da' ? 'Marginer' : 'Margins',
      icon: '💰',
      logo: <DishMarginLogo lang={lang} compact />,
    },
    {
      href: '/dashboard/items',
      label: lang === 'da' ? 'Pris & Par' : 'Costs & Par',
      icon: '🏷️',
      logo: <ItemsLogo lang={lang} compact />,
    },
  ]

  const kitchenTabs = [
    {
      href: '/kitchen/waste',
      label: lang === 'da' ? 'Madspild' : 'Waste',
      icon: '⚖️',
      logo: <WasteLogLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/expiry',
      label: lang === 'da' ? 'Radar' : 'Radar',
      icon: '⏰',
      logo: <ExpiryRadarLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/recipes',
      label: lang === 'da' ? 'Opskrifter' : 'Recipes',
      icon: '🍽️',
      logo: <RecipeCardLogo lang={lang} compact />,
    },
  ]

  const rawTabs = isDashboardArea ? ownerTabs : kitchenTabs
  const tabs = rawTabs.filter((tab) => !(pathname === '/dashboard' && tab.href === '/dashboard'))
  const mobileGridCols = tabs.length + 1 === 3 ? 'grid-cols-3' : 'grid-cols-4'

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slate-950/95 backdrop-blur-md border-b border-slate-800 no-print">
        {/* Primary Top Row */}
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          {/* Left: Brand Logo + Branch Switcher */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <AppLogo size="sm" />

            <div className="hidden md:flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-800">
              <span className="text-xs shrink-0">📍</span>
              <select
                aria-label="Branch Location"
                value={activeRestaurant.id}
                onChange={(e) => setActiveRestaurantId(e.target.value)}
                disabled={restaurants.length <= 1}
                className="bg-transparent text-xs font-extrabold text-slate-200 focus:outline-none max-w-[120px] lg:max-w-[160px] truncate cursor-pointer disabled:cursor-default"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                    {r.name}
                  </option>
                ))}
              </select>

              {perms.canCreateBranch && (
                <button
                  type="button"
                  onClick={() => setAddingLocation((prev) => !prev)}
                  title={lang === 'da' ? 'Tilføj ny afdeling' : 'Add new branch'}
                  className="ml-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-extrabold transition"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Center: Navigation Tabs */}
          <nav className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-1.5 lg:gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const active = pathname === tab.href
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <span className="lg:hidden">
                    {tab.icon} {tab.label}
                  </span>
                  <span className="hidden lg:inline">{tab.logo}</span>
                </Link>
              )
            })}
          </nav>

          {/* Right: Super Admin + Mode Switch + Profile + Exit + Lang */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
            {rightSlot && <div className="hidden xl:block">{rightSlot}</div>}

            {perms.isSuperAdmin && (
              <Link
                href="/admin"
                title="DynamicPrep SaaS Master Console"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${
                  pathname === '/admin'
                    ? 'bg-purple-500 text-slate-950 border-purple-400'
                    : 'bg-purple-500/15 hover:bg-purple-500/25 border-purple-500/40 text-purple-300'
                }`}
              >
                <span>👑</span>
                <span className="hidden lg:inline">Admin</span>
              </Link>
            )}

            {canManage ? (
              <>
                <Link
                  href={isDashboardArea ? '/kitchen/waste' : '/dashboard'}
                  title={isDashboardArea ? 'Kitchen Mode' : 'Dashboard'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition whitespace-nowrap"
                >
                  {isDashboardArea ? (
                    <>
                      <span>👨‍🍳</span>
                      <span className="hidden lg:inline">
                        {lang === 'da' ? 'Køkken' : 'Kitchen'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="lg:hidden">📊</span>
                      <span className="hidden lg:inline">
                        <DashboardLogo lang={lang} compact />
                      </span>
                    </>
                  )}
                </Link>

                <Link
                  href="/dashboard/profile"
                  title={lang === 'da' ? 'Profil & Afdelinger' : 'Profile & Branches'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition whitespace-nowrap ${
                    pathname === '/dashboard/profile'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-emerald-300'
                  }`}
                >
                  <span>👤</span>
                  <span className="hidden lg:inline">{lang === 'da' ? 'Profil' : 'Profile'}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => logout(true)}
                  title={
                    lang === 'da'
                      ? 'Afslut leder-tilstand og vend tilbage til køkkenpersonale'
                      : 'Exit Manager/Owner Mode & return to Staff View'
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold transition whitespace-nowrap"
                >
                  <span>🔓</span>
                  <span className="hidden sm:inline">
                    {lang === 'da' ? 'Afslut' : 'Exit'}
                  </span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition whitespace-nowrap"
              >
                🔑 {lang === 'da' ? 'Login' : 'Login'}
              </Link>
            )}

                        <LanguageToggle />
          </div>
        </div>

        {/* Mobile Secondary Sub-Bar (< 768px) */}
        <div className="md:hidden bg-slate-900/90 border-t border-slate-800/80 px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <span className="text-xs shrink-0">📍</span>
            <select
              aria-label="Mobile Branch Location"
              value={activeRestaurant.id}
              onChange={(e) => setActiveRestaurantId(e.target.value)}
              disabled={restaurants.length <= 1}
              className="bg-transparent text-xs font-extrabold text-slate-200 focus:outline-none truncate w-full disabled:cursor-default"
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {rightSlot && <div className="scale-90 origin-right">{rightSlot}</div>}
            {perms.canCreateBranch && (
              <button
                type="button"
                onClick={() => setAddingLocation((prev) => !prev)}
                className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold"
              >
                + {lang === 'da' ? 'Afdeling' : 'Branch'}
              </button>
            )}
          </div>
        </div>

        {/* Inline Add Branch Bar */}
        {perms.canCreateBranch && addingLocation && (
          <form
            onSubmit={handleCreateLocation}
            className="bg-slate-900 border-t border-slate-800 px-3 py-2 flex items-center justify-center gap-2"
          >
            <input
              type="text"
              required
              autoFocus
              placeholder={lang === 'da' ? 'Ny afdeling navn...' : 'New branch name...'}
              value={newLocationName}
              onChange={(e) => setNewLocationName(e.target.value)}
              className="flex-1 max-w-xs px-3 py-1.5 rounded-lg bg-slate-800 border border-emerald-500/50 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-xs shrink-0"
            >
              ✓ {lang === 'da' ? 'Opret' : 'Add'}
            </button>
            <button
              type="button"
              onClick={() => setAddingLocation(false)}
              className="px-2 py-1.5 text-slate-400 text-xs shrink-0"
            >
              ✕
            </button>
          </form>
        )}
      </header>

      {/* Mobile Bottom Dock (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 pb-[env(safe-area-inset-bottom,6px)] no-print">
        <div className={`grid ${mobileGridCols} gap-1.5`}>
          {tabs.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-extrabold transition min-w-0 ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-base leading-none mb-1">{tab.icon}</span>
                <span className="truncate w-full text-center">{tab.label}</span>
              </Link>
            )
          })}

          <Link
            href={canManage ? (isDashboardArea ? '/kitchen/waste' : '/dashboard') : '/login'}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[11px] font-extrabold text-amber-300 bg-slate-900 border border-slate-800 min-w-0"
          >
            <span className="text-base leading-none mb-1">
              {canManage ? (isDashboardArea ? '👨‍🍳' : '📊') : '🔑'}
            </span>
            <span className="truncate w-full text-center">
              {canManage
                ? isDashboardArea
                  ? lang === 'da'
                    ? 'Køkken'
                    : 'Kitchen'
                  : 'Dashboard'
                : 'Login'}
            </span>
          </Link>
        </div>
      </nav>
    </>
  )
}
