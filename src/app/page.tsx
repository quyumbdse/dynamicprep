import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { LanguageToggle } from '@/components/LanguageToggle'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 md:p-12">
      {/* Top Navigation */}
      <header className="max-w-6xl w-full mx-auto flex justify-between items-center gap-4">
        <AppLogo size="md" />
        <div className="flex items-center gap-2.5">
          <LanguageToggle />
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm font-semibold text-slate-200 transition"
          >
            Owner Dashboard →
          </Link>
        </div>
      </header>

      {/* Hero Section & Quick-Launch Cards */}
      <main className="max-w-6xl w-full mx-auto my-12 space-y-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-wide uppercase">
            Built for Danish Kitchens 🇩🇰
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
            Cut Kitchen Food Waste &amp; <span className="text-emerald-400">Optimize Daily Prep.</span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            Log food waste in 5 seconds, track costly expiry dates, manage EU 14 allergens, and save thousands of DKK every month.
          </p>
        </div>

        {/* 5 Core Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. Kitchen Waste Log */}
          <Link
            href="/kitchen/waste"
            className="group p-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition shadow-xl shadow-emerald-500/10 flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider bg-slate-950/15 px-2.5 py-1 rounded-lg">
                Chefs &amp; Line Cooks
              </span>
              <h2 className="text-xl font-extrabold mt-4">Kitchen Waste Log</h2>
              <p className="text-slate-900/80 text-sm mt-1 font-medium">
                Tap-friendly tablet mode to log waste in 5 seconds.
              </p>
            </div>
            <span className="font-extrabold text-sm mt-6 group-hover:translate-x-1 transition-transform">
              Open Kitchen Log →
            </span>
          </Link>

          {/* 2. Expiry Radar & Dagens Ret */}
          <Link
            href="/kitchen/expiry"
            className="group p-6 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-rose-500/40 hover:border-rose-400 transition flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300 bg-rose-500/15 px-2.5 py-1 rounded-lg">
                FIFO &amp; Specials
              </span>
              <h2 className="text-xl font-bold mt-4 text-white">Expiry Radar</h2>
              <p className="text-slate-400 text-sm mt-1">
                Track costly expiry dates &amp; generate Dagens Ret specials.
              </p>
            </div>
            <span className="font-bold text-sm text-rose-400 mt-6 group-hover:translate-x-1 transition-transform">
              Open Expiry Radar →
            </span>
          </Link>

          {/* 3. Allergen & Recipe Cards */}
          <Link
            href="/kitchen/recipes"
            className="group p-6 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-sky-500/40 hover:border-sky-400 transition flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/15 px-2.5 py-1 rounded-lg">
                Fødevarestyrelsen Ready
              </span>
              <h2 className="text-xl font-bold mt-4 text-white">Allergens &amp; Recipes</h2>
              <p className="text-slate-400 text-sm mt-1">
                EU 14 allergen filter &amp; printable line plating cards.
              </p>
            </div>
            <span className="font-bold text-sm text-sky-400 mt-6 group-hover:translate-x-1 transition-transform">
              Open Recipe Cards →
            </span>
          </Link>

          {/* 4. Owner Dashboard & Smart Prep */}
          <Link
            href="/dashboard"
            className="group p-6 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                Owners &amp; Head Chefs
              </span>
              <h2 className="text-xl font-bold mt-4 text-white">Smart Prep &amp; ROI</h2>
              <p className="text-slate-400 text-sm mt-1">
                Track DKK losses &amp; print tomorrow&apos;s adjusted prep sheet.
              </p>
            </div>
            <span className="font-bold text-sm text-emerald-400 mt-6 group-hover:translate-x-1 transition-transform">
              View Dashboard →
            </span>
          </Link>

          {/* 5. Dish Margins */}
          <Link
            href="/dashboard/products"
            className="group p-6 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                Menu Engineering
              </span>
              <h2 className="text-xl font-bold mt-4 text-white">Dish Margins</h2>
              <p className="text-slate-400 text-sm mt-1">
                See true dish profitability after ingredient waste in DKK.
              </p>
            </div>
            <span className="font-bold text-sm text-emerald-400 mt-6 group-hover:translate-x-1 transition-transform">
              View Margins →
            </span>
          </Link>

          {/* 6. Items & Costs */}
          <Link
            href="/dashboard/items"
            className="group p-6 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between min-h-[180px]"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                Kitchen Setup
              </span>
              <h2 className="text-xl font-bold mt-4 text-white">Items &amp; Costs</h2>
              <p className="text-slate-400 text-sm mt-1">
                Manage ingredients, DKK unit costs, and daily par levels.
              </p>
            </div>
            <span className="font-bold text-sm text-slate-300 mt-6 group-hover:translate-x-1 transition-transform">
              Manage Kitchen List →
            </span>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto border-t border-slate-900 pt-6 flex flex-wrap justify-between items-center text-xs text-slate-500 gap-4">
        <p>© {new Date().getFullYear()} DynamicPrep • Built in Copenhagen</p>
        <p>Designed by Chefs &amp; Engineers to reduce Madspild</p>
      </footer>
    </div>
  )
}
