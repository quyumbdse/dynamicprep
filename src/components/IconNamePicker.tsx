'use client'

import { useState, useEffect, useMemo } from 'react'
import { useLanguage } from '@/lib/LanguageContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'
import {
  getCustomIcons,
  saveCustomIcon,
  findUniqueConflict,
  getAvailableIcons,
  type IconNamedItem,
  type CustomIconEntry,
} from '@/lib/iconRegistry'

export function IconNamePicker({
  scope,
  basePool,
  baseSuggestions,
  existingItems,
  ignoreId,
  selectedIcon,
  nameValue,
  placeholder,
  onSelectIcon,
  onChangeName,
}: {
  scope: 'recipe' | 'category'
  basePool: readonly string[]
  baseSuggestions: Record<string, { en: string; da: string }>
  existingItems: IconNamedItem[]
  ignoreId?: string
  selectedIcon: string
  nameValue: string
  placeholder?: string
  onSelectIcon: (icon: string) => void
  onChangeName: (name: string) => void
}) {
  const { lang } = useLanguage()
  const { activeRestaurant } = useRestaurant()
  const { role } = useAuth()
  const perms = getPermissions(role)

  const [customIcons, setCustomIcons] = useState<CustomIconEntry[]>([])
  const [wasAutoFilled, setWasAutoFilled] = useState(false)

  // Admin, Manager & Owner "+ Add Icon & Name" drawer
  const [addingIcon, setAddingIcon] = useState(false)
  const [newEmoji, setNewEmoji] = useState('')
  const [newEmojiLabel, setNewEmojiLabel] = useState('')
  const [savingIcon, setSavingIcon] = useState(false)

  useEffect(() => {
    getCustomIcons(activeRestaurant.id, scope).then(setCustomIcons)
  }, [activeRestaurant.id, scope])

  const mergedPool = useMemo(() => {
    const customList = customIcons.map((c) => c.icon)
    return Array.from(new Set([...basePool, ...customList]))
  }, [basePool, customIcons])

  const availableIcons = useMemo(
    () => getAvailableIcons(mergedPool, existingItems, ignoreId),
    [mergedPool, existingItems, ignoreId]
  )

  function getSuggestionForIcon(icon: string): string {
    const customMatch = customIcons.find((c) => c.icon === icon)?.suggested_name
    const raw = customMatch || baseSuggestions[icon]?.[lang] || ''
    if (!raw) return ''
    return findUniqueConflict(existingItems, raw, undefined, ignoreId).duplicateName ? '' : raw
  }

  const activeSuggestion = useMemo(
    () => getSuggestionForIcon(selectedIcon),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIcon, lang, customIcons, existingItems, ignoreId]
  )

  function handleIconClick(icon: string) {
    onSelectIcon(icon)
    const sug = getSuggestionForIcon(icon)
    if (sug && (!nameValue.trim() || wasAutoFilled)) {
      onChangeName(sug)
      setWasAutoFilled(true)
    }
  }

  async function handleSaveCustomIcon() {
    const cleanIcon = newEmoji.trim()
    const cleanLabel = newEmojiLabel.trim()
    if (!cleanIcon || !cleanLabel || savingIcon) return

    setSavingIcon(true)
    const { entry } = await saveCustomIcon(activeRestaurant.id, scope, cleanIcon, cleanLabel)
    setSavingIcon(false)

    if (entry) {
      setCustomIcons((prev) => [...prev.filter((c) => c.icon !== entry.icon), entry])
      onSelectIcon(entry.icon)
      if (!findUniqueConflict(existingItems, entry.suggested_name, undefined, ignoreId).duplicateName) {
        onChangeName(entry.suggested_name)
        setWasAutoFilled(true)
      }
      setNewEmoji('')
      setNewEmojiLabel('')
      setAddingIcon(false)
    }
  }

  const conflict = useMemo(
    () => findUniqueConflict(existingItems, nameValue, selectedIcon, ignoreId),
    [existingItems, nameValue, selectedIcon, ignoreId]
  )

  return (
    <div className="space-y-2.5 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-400">
          {lang === 'da' ? 'Vælg ikon (1 ikon = 1 navn)' : 'Pick icon (1 icon = 1 name)'}
        </span>

        {perms.canAccessDashboard && (
          <button
            type="button"
            onClick={() => setAddingIcon((prev) => !prev)}
            className="px-2 py-0.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-[11px] font-extrabold text-teal-300 transition"
          >
            {addingIcon
              ? lang === 'da'
                ? '✕ Luk'
                : '✕ Close'
              : lang === 'da'
              ? '+ Tilføj Ikon & Navn'
              : '+ Add Icon & Name'}
          </button>
        )}
      </div>

      {perms.canAccessDashboard && addingIcon && (
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-2.5 rounded-xl bg-slate-950 border border-teal-500/40">
          <input
            type="text"
            maxLength={4}
            placeholder="🥟"
            value={newEmoji}
            onChange={(e) => setNewEmoji(e.target.value)}
            className="w-14 py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-center text-base"
          />
          <input
            type="text"
            placeholder={lang === 'da' ? 'F.eks. Dumplings' : 'e.g., Dumplings'}
            value={newEmojiLabel}
            onChange={(e) => setNewEmojiLabel(e.target.value)}
            className="flex-1 min-w-0 py-1.5 px-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold"
          />
          <button
            type="button"
            disabled={savingIcon || !newEmoji.trim() || !newEmojiLabel.trim()}
            onClick={handleSaveCustomIcon}
            className="px-3 py-1.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs disabled:opacity-40"
          >
            {savingIcon ? '...' : lang === 'da' ? '✓ Gem' : '✓ Save'}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {availableIcons.map((icon) => (
          <button
            key={icon}
            type="button"
            onClick={() => handleIconClick(icon)}
            className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition ${
              selectedIcon === icon
                ? 'bg-emerald-400 text-slate-950 scale-105 font-bold ring-2 ring-emerald-300'
                : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {icon}
          </button>
        ))}
      </div>

      {activeSuggestion && nameValue !== activeSuggestion && (
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-slate-400">
            {lang === 'da' ? 'Forslag:' : 'Suggestion:'}
          </span>
          <button
            type="button"
            onClick={() => {
              onChangeName(activeSuggestion)
              setWasAutoFilled(false)
            }}
            className="px-2.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-teal-300 transition"
          >
            + {selectedIcon} {activeSuggestion}
          </button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className="px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-base shrink-0">
          {selectedIcon}
        </span>
        <input
          type="text"
          required
          placeholder={placeholder}
          value={nameValue}
          onChange={(e) => {
            onChangeName(e.target.value)
            setWasAutoFilled(false)
          }}
          className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm font-bold focus:outline-none focus:border-emerald-500"
        />
      </div>

      {conflict.duplicateName && (
        <p className="text-[11px] font-bold text-rose-400">
          ⚠️{' '}
          {lang === 'da'
            ? 'Et lignende navn findes allerede på listen.'
            : 'A similar name already exists in this list.'}
        </p>
      )}
    </div>
  )
}
