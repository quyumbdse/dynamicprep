'use client'

import { AppLogo } from '@/components/layout/AppLogo'

export default function SalesFlyerPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Print Button (Hidden on paper) */}
        <div className="flex justify-end no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
          >
            🖨️ Print / Save Flyer as PDF
          </button>
        </div>

        {/* Printable A4 Flyer Sheet */}
        <div className="bg-white text-slate-900 p-8 md:p-10 rounded-3xl shadow-2xl border border-slate-200 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-200 pb-5">
            <div className="bg-slate-950 px-4 py-2.5 rounded-2xl">
              <AppLogo size="sm" />
            </div>
            <div className="text-right">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase">
                30 Dages Gratis Pilot • København
              </span>
              <p className="text-xs text-slate-500 mt-1">Bygget af kokke til travle køkkener</p>
            </div>
          </div>

          {/* Danish Pitch Section */}
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-950 leading-tight">
              Skær 20–30% af dit madspild og øg dit dækningsbidrag hver måned.
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>DynamicPrep</strong> er udviklet på baggrund af 10 års køkkenerfaring i København. Ingen tunge systemer – dine kokke logger spild på 5 sekunder på en iPad, og du får automatisk overblik over tab i DKK og præcise prep-mål til dagen efter.
            </p>
          </div>

          {/* 4 Core Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="font-extrabold text-sm text-slate-950">⏱️ 5-Sekunders Madspildslog</p>
              <p className="text-xs text-slate-600 mt-1">
                Store knapper til travl service. Se præcis hvor mange kroner der ryger ud hver uge.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="font-extrabold text-sm text-slate-950">📋 Smart Prep-liste &amp; Udløbsradar</p>
              <p className="text-xs text-slate-600 mt-1">
                Automatisk nedjustering ved overproduktion samt alarm før dyre råvarer udløber.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="font-extrabold text-sm text-slate-950">⚠️ EU 14 Allergener &amp; Opskriftskort</p>
              <p className="text-xs text-slate-600 mt-1">
                Klar til Fødevarestyrelsen. Filtrer retter efter gæstens allergi på ét klik.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="font-extrabold text-sm text-slate-950">💰 Dækningsbidrag (Ex. Moms)</p>
              <p className="text-xs text-slate-600 mt-1">
                Se din reelle fortjeneste pr. ret efter råvarepris og ugentligt spild i DKK.
              </p>
            </div>
          </div>

          {/* English Summary Box */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              English Summary • Built for International Kitchens
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              1-tap Danish/English toggle for international line cooks. Log waste in 5 seconds, prevent costly ingredient expiry with Dagens Ret suggestions, and track net dish margins after 25% Danish VAT.
            </p>
          </div>

          {/* Offer & Contact Footer */}
          <div className="border-t border-slate-200 pt-5 flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="text-sm font-extrabold text-slate-950">
                Prøv det gratis i 30 dage – vi opsætter jeres varer på 10 min.
              </p>
              <p className="text-xs text-slate-600">
                Derefter kun 499 DKK/md. Ingen binding.
              </p>
            </div>
            <div className="text-right text-xs font-bold text-slate-900 space-y-0.5">
              <p>🌐 dynamicprep.vercel.app</p>
              <p>📞 Kontakt: [Dit Telefonnummer / Email]</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
