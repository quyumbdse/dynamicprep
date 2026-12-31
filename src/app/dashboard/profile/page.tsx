'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/LanguageContext'
import { useAuth } from '@/lib/AuthContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { getPermissions } from '@/lib/permissions'
import { OwnerProfileCard } from '@/components/profile/OwnerProfileCard'
import { OwnerPinSettings } from '@/components/profile/OwnerPinSettings'
import { BranchManagerAssignment } from '@/components/profile/BranchManagerAssignment'

export default function OwnerProfilePage() {
  const router = useRouter()
  const { lang } = useLanguage()
  const { logout, role } = useAuth()
  const { restaurants, activeRestaurant, setActiveRestaurantId } = useRestaurant()

  const perms = getPermissions(role)

  async function handleLockKitchen() {
    await logout(true)
    router.push('/kitchen/waste')
  }

  async function handleFullSignOut() {
    await logout(false)
    router.push('/')
  }

  return (
    <main className="max-w-4xl mx-auto px-3.5 pt-6 sm:px-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <span
            className={`text-xs font-extrabold uppercase tracking-wider ${
              perms.isSuperAdmin ? 'text-purple-400' : 'text-emerald-400'
            }`}
          >
            {perms.isSuperAdmin
              ? '👑 DynamicPrep SaaS Founder'
              : `👤 ${lang === 'da' ? 'Konto & Afdelinger' : 'Account & Branches'}`}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
            {perms.isSuperAdmin
              ? 'Super Admin Profile & Control'
              : lang === 'da'
              ? 'Profil & Afdelingsledere'
              : 'Profile & Branch Managers'}
          </h1>
        </div>

        <Link
          href={perms.isSuperAdmin ? '/admin' : '/dashboard'}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition"
        >
          ← {perms.isSuperAdmin ? 'Back to Admin Console' : lang === 'da' ? 'Tilbage' : 'Back'}
        </Link>
      </div>

      {/* Super Admin Quick Master Console Banner */}
      {perms.isSuperAdmin && (
        <section className="bg-gradient-to-r from-purple-950/50 via-slate-900 to-slate-900 border border-purple-500/40 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-white">
              👑 DynamicPrep SaaS Master Control
            </h2>
            <p className="text-xs text-slate-300">
              Manage all {restaurants.length} registered restaurants, inspect tenant kitchens, or delete accounts.
            </p>
          </div>
          <Link
            href="/admin"
            className="px-5 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-extrabold text-xs transition shrink-0 text-center"
          >
            Open /admin Console →
          </Link>
        </section>
      )}

      {/* 1. Personal Profile Details */}
      <OwnerProfileCard />

      {/* 2. Quick Owner iPad PIN & Branch Manager Assignment (For Restaurant Owners) */}
      {!perms.isSuperAdmin && (
        <>
          <OwnerPinSettings />
          <BranchManagerAssignment />

          <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm sm:text-base font-extrabold text-white">
              🏢 {lang === 'da' ? 'Dine Afdelinger' : 'Your Branches'} ({restaurants.length})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {restaurants.map((rest) => {
                const active = rest.id === activeRestaurant.id
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => setActiveRestaurantId(rest.id)}
                    className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-400'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-white text-sm truncate">📍 {rest.name}</p>
                      <p className="text-xs text-slate-400 truncate">{rest.city || 'København'}</p>
                    </div>
                    {active && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold">
                        Active
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        </>
      )}

      {/* Session Controls */}
      <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold text-white">
            {lang === 'da' ? 'Enhed & Sikkerhed' : 'Device & Session'}
          </p>
          <p className="text-[11px] text-slate-400">
            {lang === 'da'
              ? 'Afslut leder-tilstand for at beholde denne afdeling på iPad, eller log helt ud.'
              : 'Exit manager mode to keep this branch on the iPad, or sign out completely.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {!perms.isSuperAdmin && (
            <button
              type="button"
              onClick={handleLockKitchen}
              className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold transition"
            >
              🔓 {lang === 'da' ? 'Afslut til Køkken' : 'Exit to Kitchen'}
            </button>
          )}

          <button
            type="button"
            onClick={handleFullSignOut}
            className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-extrabold transition"
          >
            🚪 {lang === 'da' ? 'Log Helt Ud' : 'Sign Out'}
          </button>
        </div>
      </section>
    </main>
  )
}
