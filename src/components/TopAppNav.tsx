'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'
import { useLanguage } from '@/lib/LanguageContext'
import { WasteLogLogo } from '@/components/WasteLogLogo'
import { ExpiryRadarLogo } from '@/components/ExpiryRadarLogo'
import { RecipeCardLogo } from '@/components/RecipeCardLogo'
import { DishMarginLogo } from '@/components/DishMarginLogo'
import { ItemsLogo } from '@/components/ItemsLogo'
import { DashboardLogo } from '@/components/DashboardLogo'

export function TopAppNav({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname()
  const { lang } = useLanguage()

  const navLinks = [
    {
      href: '/kitchen/waste',
      activeColor: 'bg-emerald-500/20 border-emerald-400 text-emerald-300',
      mobileLabel: lang === 'da' ? 'Spild' : 'Waste',
      mobileIcon: '⚖️',
      logo: <WasteLogLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/expiry',
      activeColor: 'bg-rose-500/20 border-rose-400 text-rose-300',
      mobileLabel: lang === 'da' ? 'Radar' : 'Radar',
      mobileIcon: '⏰',
      logo: <ExpiryRadarLogo lang={lang} compact />,
    },
    {
      href: '/kitchen/recipes',
      activeColor: 'bg-sky-500/20 border-sky-400 text-sky-300',
      mobileLabel: lang === 'da' ? 'Opskrifter' : 'Recipes',
      mobileIcon: '🍽️',
      logo: <RecipeCardLogo lang={lang} compact />,
    },
    
    {
      href: '/dashboard/products',
      activeColor: 'bg-amber-500/20 border-amber-400 text-amber-300',
      mobileLabel: lang === 'da' ? 'Margin' : 'Margins',
      mobileIcon: '💰',
      logo: <DishMarginLogo lang={lang} compact />,
    },
    {
      href: '/dashboard/items',
      activeColor: 'bg-teal-500/20 border-teal-400 text-teal-300',
      mobileLabel: lang === 'da' ? 'Varer' : 'Items',
      mobileIcon: '🏷️',
      logo: <ItemsLogo lang={lang} compact />,
    },
  ]

  return (
    <>
      {/* Sticky Single-Line Top Bar (All Devices) */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/90 no-print">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="shrink-0">
            <AppLogo size="sm" />
          </Link>

          {/* Desktop & iPad Single-Line Module Links */}
          <nav className="hidden md:flex items-center gap-1.5 overflow-x-auto">
            {navLinks.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition whitespace-nowrap ${
                    isActive
                      ? item.activeColor
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {item.logo}
                </Link>
              )
            })}
          </nav>

          {/* Right Controls: Optional Page Action + Language Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {rightSlot}
            <LanguageToggle />
          </div>
        </div>
      </header>

      {/* Fixed Thumb-Friendly Bottom App Dock on Mobile Phones (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-1 py-1.5 no-print">
        <div className="grid grid-cols-6 gap-1">
          {navLinks.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold transition ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-sm leading-none mb-1">{item.mobileIcon}</span>
                <span className="truncate max-w-[52px]">{item.mobileLabel}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
