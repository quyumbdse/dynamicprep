'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { useAuth } from '@/lib/context/AuthContext'
import { getPermissions } from '@/lib/core/permissions'
import {
  getCustomIcons,
  saveCustomIcon,
  deleteCustomIcon,
  findUniqueConflict,
  getAvailableIcons,
  EXTRA_ICON_SUGGESTIONS,
  type IconNamedItem,
  type CustomIconEntry,
} from '@/lib/config/iconRegistry'

export function IconNameCombobox({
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
  baseSuggestions: Record<string, { en: string[]; da: string[] }>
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

  const [iconMenuOpen, setIconMenuOpen] = useState(false)
  const [nameMenuOpen, setNameMenuOpen] = useState(false)

  const [customIcons, setCustomIcons] = useState<CustomIconEntry[]>([])
  const [hiddenIcons, setHiddenIcons] = useState<string[]>([])
  const [wasAutoFilled, setWasAutoFilled] = useState(false)

  const [newEmoji, setNewEmoji] = useState('')
  const [newEmojiLabel, setNewEmojiLabel] = useState('')
  const [savingIcon, setSavingIcon] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getCustomIcons(activeRestaurant.id, scope).then(setCustomIcons)
  }, [activeRestaurant.id, scope])

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIconMenuOpen(false)
        setNameMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const customIconSet = useMemo(
    () => new Set(customIcons.map((c) => c.icon)),
    [customIcons]
  )

  const mergedPool = useMemo(() => {
    const customList = customIcons.map((c) => c.icon)
    return Array.from(new Set([...basePool, ...customList])).filter(
      (ic) => !hiddenIcons.includes(ic)
    )
  }, [basePool, customIcons, hiddenIcons])

  const availableIcons = useMemo(
    () => getAvailableIcons(mergedPool, existingItems, ignoreId),
    [mergedPool, existingItems, ignoreId]
  )

  // Strictly exclude all default icons (basePool), custom icons, and used icons
  const suggestedBonusIcons = useMemo(() => {
    const excluded = new Set([
      ...basePool,
      ...customIcons.map((c) => c.icon),
      ...existingItems.map((i) => i.icon),
    ])
    return EXTRA_ICON_SUGGESTIONS.filter((item) => !excluded.has(item.icon))
  }, [basePool, customIcons, existingItems])

  const nameSuggestions = useMemo(() => {
    const customMatch = customIcons.find((c) => c.icon === selectedIcon)?.suggested_name
    const candidates = customMatch
      ? [customMatch]
      : baseSuggestions[selectedIcon]?.[lang] || []

    const q = nameValue.toLowerCase().trim()
    return candidates
      .filter(
        (cand) =>
          cand &&
          !findUniqueConflict(existingItems, cand, undefined, ignoreId).duplicateName &&
          (!q || wasAutoFilled || cand.toLowerCase().includes(q))
      )
      .map((label) => ({
        label,
        isCustom: customMatch === label,
      }))
  }, [selectedIcon, customIcons, baseSuggestions, lang, existingItems, ignoreId, nameValue, wasAutoFilled])

  const conflict = useMemo(
    () => findUniqueConflict(existingItems, nameValue, selectedIcon, ignoreId),
    [existingItems, nameValue, selectedIcon, ignoreId]
  )

  const allCatalogPeers = useMemo<IconNamedItem[]>(() => {
    const poolItems: IconNamedItem[] = Array.from(
      new Set([...basePool, ...customIcons.map((c) => c.icon)])
    ).map((ic) => ({
      name:
        customIcons.find((c) => c.icon === ic)?.suggested_name ||
        baseSuggestions[ic]?.[lang]?.[0] ||
        '',
      icon: ic,
    }))
    return [...existingItems, ...poolItems]
  }, [basePool, customIcons, baseSuggestions, lang, existingItems])

  const newEntryConflict = useMemo(() => {
    const cleanIcon = newEmoji.trim()
    const cleanLabel = newEmojiLabel.trim()
    const { duplicateName, duplicateIcon } = findUniqueConflict(
      allCatalogPeers,
      cleanLabel,
      cleanIcon || undefined,
      ignoreId
    )
    return {
      duplicateIcon: Boolean(cleanIcon && duplicateIcon),
      duplicateName: Boolean(cleanLabel && duplicateName),
    }
  }, [allCatalogPeers, newEmoji, newEmojiLabel, ignoreId])

  function handlePickIcon(icon: string) {
    onSelectIcon(icon)
    setIconMenuOpen(false)

    const customMatch = customIcons.find((c) => c.icon === icon)?.suggested_name
    const firstCand = customMatch || baseSuggestions[icon]?.[lang]?.[0] || ''
    if (
      firstCand &&
      (!nameValue.trim() || wasAutoFilled) &&
      !findUniqueConflict(existingItems, firstCand, undefined, ignoreId).duplicateName
    ) {
      onChangeName(firstCand)
      setWasAutoFilled(true)
    }
  }

  async function handleSaveCustomIcon() {
    const cleanIcon = newEmoji.trim()
    const cleanLabel = newEmojiLabel.trim()
    if (
      !cleanIcon ||
      !cleanLabel ||
      savingIcon ||
      newEntryConflict.duplicateIcon ||
      newEntryConflict.duplicateName
    ) {
      return
    }

    setSavingIcon(true)
    const { entry } = await saveCustomIcon(activeRestaurant.id, scope, cleanIcon, cleanLabel)
    setSavingIcon(false)

    if (entry) {
      setHiddenIcons((prev) => prev.filter((i) => i !== entry.icon))
      setCustomIcons((prev) => [...prev.filter((c) => c.icon !== entry.icon), entry])
      onSelectIcon(entry.icon)
      if (!findUniqueConflict(existingItems, entry.suggested_name, undefined, ignoreId).duplicateName) {
        onChangeName(entry.suggested_name)
        setWasAutoFilled(true)
      }
      setNewEmoji('')
      setNewEmojiLabel('')
      setIconMenuOpen(false)
    }
  }

  async function handleDeleteIcon(iconToRemove: string, isCustom: boolean) {
    if (isCustom) {
      await deleteCustomIcon(activeRestaurant.id, scope, iconToRemove)
      setCustomIcons((prev) => prev.filter((c) => c.icon !== iconToRemove))
    } else {
      setHiddenIcons((prev) => [...prev, iconToRemove])
    }

    if (selectedIcon === iconToRemove) {
      const next = availableIcons.find((ic) => ic !== iconToRemove) || basePool[0] || '🍲'
      onSelectIcon(next)
      if (wasAutoFilled) {
        onChangeName('')
        setWasAutoFilled(false)
      }
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Split Interactive Row: [ Separate Icon Button + Count ] + [ Separate Name Input ] */}
      <div className="flex items-center gap-2 w-full">
        <button
          type="button"
          onClick={() => {
            setIconMenuOpen((prev) => !prev)
            setNameMenuOpen(false)
          }}
          title={
            lang === 'da'
              ? `${availableIcons.length} ikoner tilgængelige`
              : `${availableIcons.length} icons available`
          }
          className={`flex items-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-800 border transition shrink-0 ${
            iconMenuOpen
              ? 'border-emerald-400 ring-2 ring-emerald-500/20'
              : 'border-slate-700 hover:border-slate-500'
          }`}
        >
          <span className="text-lg leading-none">{selectedIcon}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-slate-700/80 text-[10px] font-extrabold text-slate-300">
            {availableIcons.length}
          </span>
          <span
            className={`text-[9px] text-slate-400 transition-transform ${
              iconMenuOpen ? 'rotate-180 text-emerald-400' : ''
            }`}
          >
            ▼
          </span>
        </button>

        <div
          className={`flex-1 flex items-center gap-2 py-2 px-3 rounded-xl bg-slate-800 border transition ${
            conflict.duplicateName
              ? 'border-rose-500 ring-2 ring-rose-500/20'
              : nameMenuOpen
              ? 'border-teal-400 ring-2 ring-teal-500/20'
              : 'border-slate-700 hover:border-slate-600'
          }`}
        >
          <input
            type="text"
            required
            placeholder={placeholder}
            value={nameValue}
            onFocus={() => {
              setNameMenuOpen(true)
              setIconMenuOpen(false)
            }}
            onClick={() => {
              setNameMenuOpen(true)
              setIconMenuOpen(false)
            }}
            onChange={(e) => {
              onChangeName(e.target.value)
              setWasAutoFilled(false)
              setNameMenuOpen(true)
              setIconMenuOpen(false)
            }}
            className="w-full bg-transparent text-white text-sm font-bold focus:outline-none placeholder:text-slate-500"
          />

          {conflict.duplicateName && (
            <span className="text-[10px] font-extrabold text-rose-400 shrink-0">
              {lang === 'da' ? 'Findes' : 'Exists'}
            </span>
          )}

          {nameSuggestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setNameMenuOpen((prev) => !prev)
                setIconMenuOpen(false)
              }}
              title={lang === 'da' ? 'Vis navneforslag' : 'Show name suggestions'}
              className={`text-[10px] text-slate-400 transition-transform px-1 ${
                                nameMenuOpen ? 'rotate-180 text-teal-400' : ''
              }`}
            >
              ▼
            </button>
          )}
        </div>
      </div>

      {/* Popover A: Simple Vertical Icon Dropdown List + Non-Default Suggested Icons */}
      {iconMenuOpen && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-3 py-1.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>{lang === 'da' ? 'Vælg ikon' : 'Select icon'}</span>
            <span className="text-emerald-400">
              {availableIcons.length} {lang === 'da' ? 'ikoner' : 'icons'}
            </span>
          </div>

          <div className="max-h-52 overflow-y-auto divide-y divide-slate-800/60">
            {availableIcons.map((ic) => {
              const isCustom = customIconSet.has(ic)
              const label =
                customIcons.find((c) => c.icon === ic)?.suggested_name ||
                baseSuggestions[ic]?.[lang]?.[0] ||
                ''
              const isSelected = selectedIcon === ic

              return (
                <div
                  key={ic}
                  className={`flex items-center justify-between px-3 py-2 text-xs transition ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-300 font-bold'
                      : 'text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handlePickIcon(ic)}
                    className="flex-1 flex items-center gap-2.5 text-left min-w-0"
                  >
                    <span className="text-base shrink-0">{ic}</span>
                    <span className="truncate font-semibold">{label}</span>
                  </button>

                  {perms.canAccessDashboard && availableIcons.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteIcon(ic, isCustom)
                      }}
                      title={lang === 'da' ? 'Fjern' : 'Remove'}
                      className="text-slate-400 hover:text-rose-400 font-extrabold text-xs px-1.5 py-0.5 rounded transition shrink-0"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {perms.canAccessDashboard && (
            <div className="p-2.5 bg-slate-950 border-t border-slate-800 space-y-2">
              {suggestedBonusIcons.length > 0 && (
                <div className="space-y-1">
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'da'
                      ? 'Nye ikoner (ikke på standardlisten):'
                      : 'New icons (not in default list):'}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {suggestedBonusIcons.map((item) => (
                      <button
                        key={item.icon}
                        type="button"
                        onClick={() => {
                          setNewEmoji(item.icon)
                          if (!newEmojiLabel.trim()) {
                            setNewEmojiLabel(item[lang])
                          }
                        }}
                        title={item[lang]}
                        className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition ${
                          newEmoji === item.icon
                            ? 'bg-teal-400 text-slate-950 scale-105 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700'
                        }`}
                      >
                        {item.icon}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={4}
                  placeholder="🥟"
                  value={newEmoji}
                  onChange={(e) => setNewEmoji(e.target.value)}
                  className={`w-11 py-1.5 px-1.5 rounded-lg bg-slate-800 border text-center text-sm ${
                    newEntryConflict.duplicateIcon ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
                <input
                  type="text"
                  placeholder={lang === 'da' ? '+ Nyt ikon & navn...' : '+ Add icon & name...'}
                  value={newEmojiLabel}
                  onChange={(e) => setNewEmojiLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSaveCustomIcon()
                    }
                  }}
                  className={`flex-1 min-w-0 py-1.5 px-2.5 rounded-lg bg-slate-800 border text-white text-xs font-bold focus:outline-none ${
                    newEntryConflict.duplicateName
                      ? 'border-rose-500'
                      : 'border-slate-700 focus:border-teal-400'
                  }`}
                />
                <button
                  type="button"
                  disabled={
                    savingIcon ||
                    !newEmoji.trim() ||
                    !newEmojiLabel.trim() ||
                    newEntryConflict.duplicateIcon ||
                    newEntryConflict.duplicateName
                  }
                  onClick={handleSaveCustomIcon}
                  className="px-3 py-1.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs disabled:opacity-40 transition"
                >
                  {savingIcon ? '...' : '+'}
                </button>
              </div>

              {(newEntryConflict.duplicateIcon || newEntryConflict.duplicateName) && (
                <p className="text-[11px] font-bold text-rose-400 px-1">
                  ⚠️{' '}
                  {newEntryConflict.duplicateIcon
                    ? lang === 'da'
                      ? 'Dette ikon findes allerede.'
                      : 'This icon already exists.'
                    : lang === 'da'
                    ? 'Et lignende navn findes allerede.'
                    : 'A similar name already exists.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Popover B: Dedicated Name Suggestions Dropdown */}
      {nameMenuOpen && nameSuggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-3 py-1.5 bg-slate-950/80 border-b border-slate-800 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            {lang === 'da'
              ? `Navneforslag til ${selectedIcon}`
              : `Name suggestions for ${selectedIcon}`}
          </div>

          <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/60">
            {nameSuggestions.map((sug) => (
              <div
                key={sug.label}
                className="flex items-center justify-between px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 transition"
              >
                <button
                  type="button"
                  onClick={() => {
                    onChangeName(sug.label)
                    setWasAutoFilled(false)
                    setNameMenuOpen(false)
                  }}
                  className="flex-1 text-left font-semibold truncate"
                >
                  {sug.label}
                </button>

                {perms.canAccessDashboard && sug.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteIcon(selectedIcon, true)}
                    title={lang === 'da' ? 'Slet eget navn & ikon' : 'Delete custom name & icon'}
                    className="text-rose-400 hover:text-rose-300 font-extrabold text-xs px-1.5 transition"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

