'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/core/supabase'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { useAuth } from '@/lib/context/AuthContext'
import { useLanguage } from '@/lib/context/LanguageContext'
import { getPermissions } from '@/lib/core/permissions'
import { provisionBranchManager, removeBranchManager } from '@/lib/services/restaurantAuthService'

export function BranchManagerAssignment() {
  const supabase = createClient()
  const { activeRestaurant } = useRestaurant()
  const { role } = useAuth()
  const { lang } = useLanguage()

  const perms = getPermissions(role)

  const [assignedEmail, setAssignedEmail] = useState<string | null>(null)
  const [managerEmail, setManagerEmail] = useState('')
  const [managerPassword, setManagerPassword] = useState('')
  const [managerPin, setManagerPin] = useState('5678')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    async function loadBranchManager() {
      if (!perms.canManagePins) return
      setLoading(true)
      setStatusMsg(null)
      setManagerPassword('')

      const { data } = await supabase
        .from('restaurants')
        .select('manager_email, manager_pin')
        .eq('id', activeRestaurant.id)
        .single()

      setAssignedEmail(data?.manager_email || null)
      setManagerEmail(data?.manager_email || '')
      setManagerPin(data?.manager_pin || '5678')
      setLoading(false)
    }

    loadBranchManager()
  }, [supabase, activeRestaurant.id, perms.canManagePins])

  if (!perms.canManagePins) return null

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setStatusMsg(null)
    setSaving(true)

    const err = await provisionBranchManager({
      restaurantId: activeRestaurant.id,
      managerEmail,
      managerPassword: managerPassword.trim() || undefined,
      managerPin,
    })

    setSaving(false)

    if (err) {
      setStatusMsg({ ok: false, text: err })
    } else {
      const clean = managerEmail.trim().toLowerCase() || null
      setAssignedEmail(clean)
      setManagerPassword('')
      setStatusMsg({
        ok: true,
        text:
          lang === 'da'
            ? `✅ Afdelingsleder konto & PIN gemt for ${activeRestaurant.name}!`
            : `✅ Branch manager login & PIN saved for ${activeRestaurant.name}!`,
      })
    }
  }

  async function handleRemoveManager() {
    const confirmed = window.confirm(
      lang === 'da'
        ? `Fjern afdelingsleder (${assignedEmail || 'PIN'}) fra ${activeRestaurant.name} og nulstil adgang?`
        : `Remove branch manager (${assignedEmail || 'PIN'}) from ${activeRestaurant.name} and revoke access?`
    )
    if (!confirmed) return

    setRemoving(true)
    setStatusMsg(null)

    const err = await removeBranchManager(activeRestaurant.id)
    setRemoving(false)

    if (err) {
      setStatusMsg({ ok: false, text: err })
    } else {
      setAssignedEmail(null)
      setManagerEmail('')
      setManagerPassword('')
      setManagerPin('5678')
      setStatusMsg({
        ok: true,
        text:
          lang === 'da'
            ? `🗑️ Afdelingsleder fjernet og PIN nulstillet for ${activeRestaurant.name}.`
            : `🗑️ Branch manager deleted and PIN reset for ${activeRestaurant.name}.`,
      })
    }
  }

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl no-print">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">
            👔 {lang === 'da' ? 'Afdelingsleder Konto & PIN' : 'Branch Manager Account & PIN'}
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
            {lang === 'da'
              ? `Opret / Tildel leder til ${activeRestaurant.name}`
              : `Manage Branch Leader for ${activeRestaurant.name}`}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'da'
              ? 'Afdelingslederen kan logge ind med email/adgangskode eller 4-cifret PIN — kun til denne afdeling.'
              : 'Manager can sign in via Email/Password or 4-digit PIN — strictly isolated to this branch.'}
          </p>
        </div>

        {assignedEmail && (
          <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-extrabold">
            ✓ {assignedEmail}
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-slate-400">Loading branch settings...</p>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Afdelingsleder Email' : 'Branch Manager Email'}
              </span>
              <input
                type="email"
                placeholder="manager@restaurant.dk"
                value={managerEmail}
                onChange={(e) => setManagerEmail(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div className="sm:col-span-4">
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? 'Opret Adgangskode (Valgfri)' : 'Set Login Password (Optional)'}
              </span>
              <input
                type="password"
                minLength={6}
                placeholder={lang === 'da' ? 'Min. 6 tegn (ny konto)' : 'Min 6 chars (new login)'}
                value={managerPassword}
                onChange={(e) => setManagerPassword(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <span className="block text-xs text-slate-400 mb-1">
                {lang === 'da' ? '4-Cifret PIN *' : '4-Digit PIN *'}
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                pattern="\d{4}"
                required
                placeholder="5678"
                value={managerPin}
                onChange={(e) => setManagerPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-center text-sm font-extrabold tracking-widest focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {statusMsg && (
            <p className={`text-xs font-bold ${statusMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
              {statusMsg.text}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {assignedEmail ? (
              <button
                type="button"
                disabled={removing}
                onClick={handleRemoveManager}
                className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-extrabold text-xs transition disabled:opacity-40"
              >
                {removing
                  ? 'Removing...'
                  : lang === 'da'
                  ? '🗑️ Slet Afdelingsleder'
                  : '🗑️ Delete Manager Account'}
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">
                {lang === 'da'
                  ? 'Udfyld adgangskode for at oprette login-konto til lederen.'
                  : 'Enter a password to create a login account for your branch manager.'}
              </span>
            )}

            <button
              type="submit"
              disabled={saving || managerPin.length !== 4}
              className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-xs transition disabled:opacity-40 ml-auto"
            >
              {saving
                ? 'Saving...'
                : lang === 'da'
                ? '✓ Opret & Gem Leder'
                : '✓ Save Manager & PIN'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
