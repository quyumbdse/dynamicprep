'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/lib/context/AuthContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { useLanguage } from '@/lib/context/LanguageContext'
import { getPermissions } from '@/lib/core/permissions'
import {
  getOwnerProfile,
  saveOwnerProfile,
  uploadProfileAvatar,
  type OwnerProfile,
} from '@/lib/services/ownerProfileService'

export function OwnerProfileCard() {
  const { userEmail, role } = useAuth()
  const { restaurants } = useRestaurant()
  const { lang } = useLanguage()

  const perms = getPermissions(role)
  const isEmailUser = !!userEmail && userEmail.includes('@')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<OwnerProfile>({
    email: userEmail || '',
    full_name: '',
    phone: '',
    title: perms.isSuperAdmin ? 'DynamicPrep Founder & Super Admin' : 'Owner & Head Chef',
    currency: 'DKK',
    avatar_url: '',
    company_name: '',
    vat_number: '',
    billing_address: '',
    billing_email: userEmail || '',
    daily_digest: true,
  })
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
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

  function notifyNavbarAvatar(avatarUrl: string, fullName: string) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('dp-profile-updated', { detail: { avatarUrl, fullName } })
      )
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !userEmail) return

    setUploading(true)
    setMsg(null)

    const { url, error } = await uploadProfileAvatar(userEmail, file)
    if (error || !url) {
      setUploading(false)
      setMsg({ ok: false, text: error || 'Failed to upload image.' })
      return
    }

    const updatedProfile = { ...profile, avatar_url: url }
    setProfile(updatedProfile)
    await saveOwnerProfile(updatedProfile)
    notifyNavbarAvatar(url, updatedProfile.full_name)
    setUploading(false)
    setMsg({
      ok: true,
      text: lang === 'da' ? '✅ Profilbillede opdateret!' : '✅ Profile picture updated!',
    })
  }

  async function handleRemovePhoto() {
    const updatedProfile = { ...profile, avatar_url: '' }
    setProfile(updatedProfile)
    await saveOwnerProfile(updatedProfile)
    notifyNavbarAvatar('', updatedProfile.full_name)
    setMsg({
      ok: true,
      text: lang === 'da' ? 'Profilbillede fjernet.' : 'Profile picture removed.',
    })
  }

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
      notifyNavbarAvatar(profile.avatar_url, profile.full_name)
      setMsg({
        ok: true,
        text: lang === 'da' ? '✅ Virksomheds- & personprofil gemt!' : '✅ Business & personal profile saved!',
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
            ? 'Log ind med email for at redigere virksomheds- & personprofil'
            : 'Sign in with Email to manage business & personal profile'}
        </span>
      </div>
    )
  }

  const initials = (profile.full_name || profile.email).slice(0, 2).toUpperCase()

  return (
    <section
      className={`bg-slate-900 border rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl no-print ${
        perms.isSuperAdmin ? 'border-purple-500/40' : 'border-slate-800'
      }`}
    >
      {/* Top Avatar & Identity Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-4">
          <div className="relative group shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              title={lang === 'da' ? 'Skift profilbillede' : 'Change profile picture'}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-slate-700 hover:border-emerald-400 transition flex items-center justify-center bg-slate-800 relative"
            >
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`w-full h-full font-extrabold text-xl flex items-center justify-center ${
                    perms.isSuperAdmin
                      ? 'bg-gradient-to-br from-purple-400 to-indigo-600 text-slate-950'
                      : 'bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950'
                  }`}
                >
                  {initials}
                </div>
              )}

              <span className="absolute inset-x-0 bottom-0 bg-slate-950/85 text-[10px] font-extrabold text-white py-0.5 text-center opacity-90 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
                {uploading ? '...' : '📷'}
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {profile.full_name ||
                (perms.isSuperAdmin
                  ? 'Super Admin Profile'
                  : lang === 'da'
                  ? 'Ejer & Virksomhedsprofil'
                  : 'Owner & Business Profile')}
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

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 transition"
              >
                {uploading
                  ? lang === 'da'
                    ? 'Uploader...'
                    : 'Uploading...'
                  : lang === 'da'
                  ? '📷 Vælg Billede'
                  : '📷 Upload Photo'}
              </button>

              {profile.avatar_url && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-bold text-rose-300 transition"
                >
                  {lang === 'da' ? 'Fjern' : 'Remove'}
                </button>
              )}
            </div>
          </div>
        </div>

        {perms.isSuperAdmin ? (
          <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 text-xs font-extrabold">
            👑 DynamicPrep Super Admin
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold">
            ✓ Verified Business Account
          </span>
        )}
      </div>

      {/* Form Sections */}
      {loading ? (
        <p className="text-xs text-slate-400">Loading profile...</p>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Personal Identity */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              👤 {lang === 'da' ? 'Personlige Oplysninger' : 'Personal Identity'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <span className="block text-xs text-slate-400 mb-1">
                  {lang === 'da' ? 'Fulde Navn' : 'Full Name'}
                </span>
                <input
                  type="text"
                  placeholder="e.g., Anders Jensen"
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
                  {lang === 'da' ? 'Direkte Telefon' : 'Direct Phone'}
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
                  {lang === 'da' ? 'Standard Valuta' : 'Reporting Currency'}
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
          </div>

          {/* 2. Business & Invoicing Details (CVR / VAT) */}
          <div className="space-y-3 border-t border-slate-800 pt-5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              🏢{' '}
              {lang === 'da'
                ? 'Virksomhed & Fakturering (CVR / Moms)'
                : 'Company & Billing Details (CVR / VAT)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <span className="block text-xs text-slate-400 mb-1">
                  {lang === 'da' ? 'Juridisk Firmanavn' : 'Legal Company Name'}
                </span>
                <input
                  type="text"
                  placeholder="e.g., Nordic Bistro ApS"
                  value={profile.company_name}
                  onChange={(e) => setProfile({ ...profile, company_name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-400 mb-1">
                  {lang === 'da' ? 'CVR / Momsnummer' : 'CVR / VAT Tax ID'}
                </span>
                <input
                  type="text"
                  placeholder="DK-12345678"
                  value={profile.vat_number}
                  onChange={(e) => setProfile({ ...profile, vat_number: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-mono uppercase"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-400 mb-1">
                  {lang === 'da' ? 'Faktura Email' : 'Invoice / Billing Email'}
                </span>
                <input
                  type="email"
                  placeholder="bogholderi@restaurant.dk"
                  value={profile.billing_email}
                  onChange={(e) => setProfile({ ...profile, billing_email: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>

              <div>
                <span className="block text-xs text-slate-400 mb-1">
                  {lang === 'da' ? 'Firmapostadresse' : 'Registered Address'}
                </span>
                <input
                  type="text"
                  placeholder="Frederikssundsvej 120, Brønshøj"
                  value={profile.billing_address}
                  onChange={(e) => setProfile({ ...profile, billing_address: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
          </div>

          {/* 3. Operational Alerts Toggle & Save Action */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-5">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={profile.daily_digest}
                onChange={(e) => setProfile({ ...profile, daily_digest: e.target.checked })}
                className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-300">
                {lang === 'da'
                  ? 'Modtag daglig opsummering af madspild & udløbsadvarsler'
                  : 'Receive daily waste summary & expiry alerts'}
              </span>
            </label>

            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition disabled:opacity-40 ml-auto"
            >
              {saving
                ? 'Saving...'
                : lang === 'da'
                ? '✓ Gem Virksomhedsprofil'
                : '✓ Save Business Profile'}
            </button>
          </div>

          {msg && (
            <p className={`text-xs font-bold ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {msg.text}
            </p>
          )}
        </form>
      )}
    </section>
  )
}

