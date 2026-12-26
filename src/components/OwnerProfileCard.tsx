'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/AuthContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { useLanguage } from '@/lib/LanguageContext'
import { getPermissions } from '@/lib/permissions'
import {
  getOwnerProfile,
  saveOwnerProfile,
  type OwnerProfile,
} from '@/lib/ownerProfileService'

export function OwnerProfileCard() {
  const { userEmail, role } = useAuth()
  const { restaurants } = useRestaurant()
  const { lang } = useLanguage()

  const perms = getPermissions(role)
  const isEmailUser = !!userEmail && userEmail.includes('@')

  const [profile, setProfile] = useState<OwnerProfile>({
    email: userEmail || '',
    full_name: '',
    phone: '',
    title: perms.isSuperAdmin ? 'DynamicPrep Founder & Super Admin' : 'Owner & Head Chef',
    currency: 'DKK',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    async function load() {
      if (!isEmailUser || !userEmail) {
        setLoading(false)
        return
      }
      setLoading(true)
      const data = await getOwnerProfile(userEmail)
      setProfile({
        ...data,
        title:
          data.title ||
          (perms.isSuperAdmin ? 'DynamicPrep Founder & Super Admin' : 'Owner & Head Chef'),
      })
      setLoading(false)
    }
    load()
  }, [isEmailUser, userEmail, perms.isSuperAdmin])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!isEmailUser) return
    setSaving(true)
    setMsg(null)

    const err = await saveOwnerProfile(profile)
    setSaving(false)

    if (err) {
      setMsg({ ok: false, text: err })
    } else {
      setMsg({
        ok: true,
        text: lang === 'da' ? '✅ Profil opdateret!' : '✅ Profile saved!',
      })
    }
  }

  if (!isEmailUser) {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 no-print">
        <span>
          👤 {lang === 'da' ? 'Logget ind via hurtig iPad PIN' : 'Unlocked via Quick iPad PIN'}
        </span>
        <span className="text-amber-300 font-bold">
          {lang === 'da'
            ? 'Log ind med email for at redigere personlig profil'
            : 'Sign in with Email to edit personal profile'}
        </span>
      </div>
    )
  }

  return (
    <section
      className={`bg-slate-900 border rounded-3xl p-5 sm:p-6 space-y-5 shadow-xl no-print ${
        perms.isSuperAdmin ? 'border-purple-500/40' : 'border-slate-800'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl font-extrabold text-base flex items-center justify-center shrink-0 ${
              perms.isSuperAdmin
                ? 'bg-gradient-to-br from-purple-400 to-indigo-600 text-slate-950'
                : 'bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950'
            }`}
          >
            {(profile.full_name || profile.email).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              {profile.full_name ||
                (perms.isSuperAdmin
                  ? 'Super Admin Profile'
                  : lang === 'da'
                  ? 'Ejer Profil'
                  : 'Owner Profile')}
            </h2>
            <p className="text-xs text-slate-400">
              {profile.email} •{' '}
              <span
                className={`font-bold ${
                  perms.isSuperAdmin ? 'text-purple-400' : 'text-emerald-400'
                }`}
              >
                {perms.isSuperAdmin
                  ? `${restaurants.length} Platform Tenants`
                  : `${restaurants.length} ${restaurants.length === 1 ? 'Branch' : 'Branches'}`}
              </span>
            </p>
          </div>
        </div>

        {perms.isSuperAdmin ? (
          <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 text-xs font-extrabold">
            👑 DynamicPrep Super Admin
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold">
            ✓ Verified Owner
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading profile...</p>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Fulde Navn' : 'Full Name'}
              </span>
              <input
                type="text"
                placeholder="e.g., Founder Name"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Rolle / Titel' : 'Role / Title'}
              </span>
              <input
                type="text"
                placeholder={perms.isSuperAdmin ? 'SaaS Founder & Admin' : 'Owner & Head Chef'}
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Telefonnummer' : 'Phone Number'}
              </span>
              <input
                type="tel"
                placeholder="+45 12 34 56 78"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Standard Valuta' : 'Default Currency'}
              </span>
              <select
                value={profile.currency}
                onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold"
              >
                <option value="DKK">🇩🇰 DKK (kr.)</option>
                <option value="EUR">🇪🇺 EUR (€)</option>
                <option value="USD">🇺🇸 USD ($)</option>
                <option value="GBP">🇬🇧 GBP (£)</option>
                <option value="SEK">🇸🇪 SEK (kr)</option>
              </select>
            </div>
          </div>

          {msg && (
            <p className={`text-xs font-bold ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {msg.text}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
            >
              {saving ? 'Saving...' : lang === 'da' ? '✓ Gem Profil' : '✓ Save Profile'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
