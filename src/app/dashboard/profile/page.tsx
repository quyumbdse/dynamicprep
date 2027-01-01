'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useAuth } from '@/lib/context/AuthContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { getPermissions } from '@/lib/core/permissions'
import {
  OwnerProfileCard,
  OwnerPinSettings,
  BranchManagerAssignment,
  ProfileBranchesCard,
  ProfileSessionCard,
} from '@/components/profile'
import { UI } from '@/lib/core/uiClasses'

export default function OwnerProfilePage() {
  const { lang } = useLanguage()
  const { role } = useAuth()
  const { restaurants } = useRestaurant()

  const perms = getPermissions(role)

  return (
    <main className="max-w-4xl mx-auto px-3.5 pt-6 sm:px-6 space-y-6 pb-8">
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
          className={`${UI.btnGhost} px-4 py-2`}
        >
          ← {perms.isSuperAdmin ? 'Back to Admin Console' : lang === 'da' ? 'Tilbage' : 'Back'}
        </Link>
      </div>

      {/* Super Admin Quick Master Console Banner */}
      {perms.isSuperAdmin && (
        <section
          className={`${UI.cardRound} bg-gradient-to-r from-purple-950/50 via-slate-900 to-slate-900 border-purple-500/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
        >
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

      {/* 2. Owner iPad PIN, Branch Managers & Locations */}
      {!perms.isSuperAdmin && (
        <>
          <OwnerPinSettings />
          <BranchManagerAssignment />
          <ProfileBranchesCard />
        </>
      )}

      {/* 3. Device & Session Controls */}
      <ProfileSessionCard isSuperAdmin={perms.isSuperAdmin} />
    </main>
  )
}
