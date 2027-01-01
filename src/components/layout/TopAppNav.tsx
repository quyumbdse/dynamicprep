'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppLogo } from '@/components/layout/AppLogo'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { BranchSelector } from '@/components/layout/BranchSelector'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useNavSlot } from '@/lib/context/NavActionContext'
import { useAuth } from '@/lib/context/AuthContext'
import { getPermissions } from '@/lib/core/permissions'
import { getOwnerProfile } from '@/lib/services/ownerProfileService'
import { APP_SECTIONS } from '@/lib/config/appLabels'
import { DashboardLogo } from '@/components/dashboard/DashboardLogo'
import { DishMarginLogo } from '@/components/products/DishMarginLogo'
import { ItemsLogo } from '@/components/items'
import { WasteLogLogo } from '@/components/waste/WasteLogLogo'
import { ExpiryRadarLogo } from '@/components/expiry/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/recipes/RecipeCardLogo'

export function TopAppNav() {
  const pathname = usePathname()
  const { lang } = useLanguage()
  const { rightSlot } = useNavSlot()
  const { role, userEmail, logout } = useAuth()

  const [avatarUrl, setAvatarUrl] = useState('')

  const perms = getPermissions(role)
  const canManage = perms.canAccessDashboard
  const isDashboardArea = pathname?.startsWith('/dashboard') || pathname?.startsWith('/admin')

  useEffect(() => {
    if (!userEmail || !userEmail.includes('@')) {
      setAvatarUrl('')
      return
    }

    getOwnerProfile(userEmail).then((p) => setAvatarUrl(p.avatar_url || ''))

    function onProfileUpdated(e: Event) {
      const detail = (e as CustomEvent<{ avatarUrl?: string }>).detail
      if (detail) setAvatarUrl(detail.avatarUrl || '')
    }

    window.addEventListener('dp-profile-updated', onProfileUpdated)
    return () => window.removeEventListener('dp-profile-updated', onProfileUpdated)
  }, [userEmail])

  const ownerSections = APP_SECTIONS.owner
  const kitchenSections = APP_SECTIONS.kitchen

  const ownerTabs = [
    {
      href: ownerSections.dashboard.href,
      label: ownerSections.dashboard[lang].short,
      icon: ownerSections.dashboard.icon,
      logo: <DashboardLogo lang={lang} compact />,
    },
    {
      href: ownerSections.margins.href,
      label: ownerSections.margins[lang].short,
      icon: ownerSections.margins.icon,
      logo: <DishMarginLogo lang={lang} compact />,
    },
    {
      href: ownerSections.costs.href,
      label: ownerSections.costs[lang].short,
      icon: ownerSections.costs.icon,
      logo: <ItemsLogo lang={lang} compact />,
    },
    {
      href: kitchenSections.expiry.href,
      label: kitchenSections.expiry[lang].short,
      icon: kitchenSections.expiry.icon,
      logo: <ExpiryRadarLogo lang={lang} compact />,
    },
  ]

  const kitchenTabs = [
    {
      href: kitchenSections.waste.href,
      label: kitchenSections.waste[lang].short,
      icon: kitchenSections.waste.icon,
      logo: <WasteLogLogo lang={lang} compact />,
    },
    {
      href: kitchenSections.expiry.href,
      label: kitchenSections.expiry[lang].short,
      icon: kitchenSections.expiry.icon,
      logo: <ExpiryRadarLogo lang={lang} compact />,
    },
    {
      href: kitchenSections.prepAndDishes.href,
      label: lang === 'da' ? 'Opskriftsbog' : 'Cookbook',
      icon: '📖',
      logo: <RecipeCardLogo lang={lang} compact variant="nav" />,
    },
  ]

  const rawTabs = isDashboardArea ? ownerTabs : kitchenTabs
  const tabs = rawTabs.filter(
    (tab) => !(pathname === ownerSections.dashboard.href && tab.href === ownerSections.dashboard.href)
  )

  const totalMobileCols = tabs.length + 1
  const mobileGridCols =
    totalMobileCols === 3
      ? 'grid-cols-3'
      : totalMobileCols === 4
        ? 'grid-cols-4'
        : 'grid-cols-5'

  const navTabClass =
    'h-9 flex-1 max-w-[148px] min-w-0 px-2.5 lg:px-3 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center transition whitespace-nowrap overflow-hidden'
  const hoverPillClass =
    'group h-9 px-2.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center transition-all duration-200 whitespace-nowrap shrink-0 overflow-hidden'
  const hoverTextClass =
    'max-w-0 opacity-0 overflow-hidden group-hover:max-w-[130px] group-hover:opacity-100 group-hover:ml-1.5 transition-all duration-200 ease-out'

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slate-950/95 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 lg:gap-4 min-w-0">
          {/* Left: Brand Logo + Modular BranchSelector (Only visible when logged in) */}
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <AppLogo size="sm" />
            <BranchSelector />
          </div>

          {/* Center: Equal-Share Navigation Tabs */}
          <nav className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-1.5 lg:gap-2 px-1">
            {tabs.map((tab) => {
              const active = pathname === tab.href
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`${navTabClass} ${active
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-500/10'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                >
                  <span className="lg:hidden inline-flex items-center justify-center gap-1.5 truncate">
                    <span className="shrink-0">{tab.icon}</span>
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span className="hidden lg:inline-flex items-center justify-center truncate">
                    {tab.logo}
                  </span>
                </Link>
              )
            })}
          </nav>

          {/* Right: Compact Hover-Expand Action Pills */}
          <div className="flex items-center justify-end gap-1.5 shrink-0">
            {rightSlot && <div className="hidden xl:flex items-center h-9">{rightSlot}</div>}

            {perms.isSuperAdmin && (
              <Link
                href="/admin"
                aria-label="SaaS Admin"
                className={`${hoverPillClass} ${pathname === '/admin'
                    ? 'bg-purple-500 text-slate-950 border-purple-400'
                    : 'bg-purple-500/15 hover:bg-purple-500/25 border-purple-500/40 text-purple-300'
                  }`}
              >
                <span className="shrink-0">👑</span>
                <span className={hoverTextClass}>SaaS Admin</span>
              </Link>
            )}

            {canManage ? (
              <>
                <Link
                  href={isDashboardArea ? kitchenSections.waste.href : ownerSections.dashboard.href}
                  aria-label={isDashboardArea ? 'Kitchen Floor' : 'Owner Dashboard'}
                  className={`hidden sm:inline-flex ${hoverPillClass} bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200`}
                >
                  <span className="shrink-0">{isDashboardArea ? '👨‍🍳' : '📊'}</span>
                  <span className={hoverTextClass}>
                    {isDashboardArea
                      ? lang === 'da'
                        ? 'Køkkenlinje'
                        : 'Kitchen Floor'
                      : lang === 'da'
                        ? 'Økonomi Overblik'
                        : 'Owner Dashboard'}
                  </span>
                </Link>

                <Link
                  href="/dashboard/profile"
                  aria-label="My Profile"
                  className={`${hoverPillClass} ${pathname === '/dashboard/profile'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-emerald-300'
                    }`}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className="w-5 h-5 rounded-full object-cover ring-1 ring-white/20 shrink-0"
                    />
                  ) : (
                    <span className="shrink-0">👤</span>
                  )}
                  <span className={hoverTextClass}>
                    {lang === 'da' ? 'Min Profil' : 'My Profile'}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => logout()}
                  aria-label="Exit Mode"
                  className={`${hoverPillClass} bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/40 text-amber-300`}
                >
                  <span className="shrink-0">🔓</span>
                  <span className={hoverTextClass}>
                    {lang === 'da' ? 'Afslut' : 'Exit Mode'}
                  </span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="h-9 px-3 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap shrink-0 bg-amber-400 hover:bg-amber-300 border-amber-300 text-slate-950"
              >
                <span>🔑</span>
                <span>Login</span>
              </Link>
            )}

            <div className="h-9 flex items-center shrink-0">
              <LanguageToggle />
            </div>
          </div>
        </div>

        {/* Mobile Branch Sub-Bar (Only visible when logged in) */}
        {canManage && (
          <div className="md:hidden bg-slate-900/90 border-t border-slate-800/80 px-3 py-1.5">
            <BranchSelector mobile />
          </div>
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
                className={`h-12 flex flex-col items-center justify-center px-1 rounded-xl text-[11px] font-extrabold transition min-w-0 ${active
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
              >
                <span className="text-base leading-none mb-1">{tab.icon}</span>
                <span className="truncate w-full text-center">{tab.label}</span>
              </Link>
            )
          })}

          <Link
            href={
              canManage
                ? isDashboardArea
                  ? kitchenSections.waste.href
                  : ownerSections.dashboard.href
                : '/login'
            }
            className="h-12 flex flex-col items-center justify-center px-1 rounded-xl text-[11px] font-extrabold text-amber-300 bg-slate-900 border border-slate-800 min-w-0"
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
