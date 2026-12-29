'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import {
  CUSTOM_ICON_CHOICES,
  ICON_SUGGESTIONS,
  findCategoryConflict,
  type CategoryOption,
} from '@/lib/prepItemService'

export function CategoryCombobox({
  categories,
  value,
  onChange,
  canManage,
  onCreateCategory,
  onDeleteCategory,
  lang = 'en',
  placeholder = 'Select or type category...',
}: {
  categories: CategoryOption[]
  value: string
  onChange: (val: string) => void
  canManage: boolean
  onCreateCategory: (name: string, icon: string) => Promise<void>
  onDeleteCategory: (name: string) => Promise<void>
  lang?: 'en' | 'da'
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [showCreator, setShowCreator] = useState(false)
  const [newName, setNewName] = useState('')
  const [pickedIcon, setPickedIcon] = useState('📦')
  const [creating, setCreating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const activeCat = categories.find((c) => c.name === value)

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setShowCreator(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  )

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    return sortedCategories.filter((c) => c.name.toLowerCase().includes(q))
  }, [sortedCategories, query])

  const usedIconsSet = useMemo(
    () => new Set(categories.map((c) => c.icon)),
    [categories]
  )

  // Only show icons that are NOT already assigned to another category
  const availableIcons = useMemo(
    () => CUSTOM_ICON_CHOICES.filter((icon) => !usedIconsSet.has(icon)),
    [usedIconsSet]
  )

  const conflict = useMemo(
    () => findCategoryConflict(categories, newName, pickedIcon),
    [categories, newName, pickedIcon]
  )

  const singleSuggestion = useMemo(() => {
    const list = ICON_SUGGESTIONS[pickedIcon]?.[lang] || []
    return list.find(
      (s) => !findCategoryConflict(categories, s).duplicateName
    ) || ''
  }, [pickedIcon, lang, categories])

  function openCreator(prefill = '') {
    const firstFreeIcon = availableIcons[0] || '📦'
    setPickedIcon(firstFreeIcon)
    setShowCreator(true)

    if (prefill) {
      setNewName(prefill)
    } else {
      const sug = (ICON_SUGGESTIONS[firstFreeIcon]?.[lang] || []).find(
        (s) => !findCategoryConflict(categories, s).duplicateName
      )
      setNewName(sug || '')
    }
  }

  function handleIconPick(icon: string) {
    setPickedIcon(icon)
    const sug = (ICON_SUGGESTIONS[icon]?.[lang] || []).find(
      (s) => !findCategoryConflict(categories, s).duplicateName
    )
    setNewName(sug || '')
  }

  async function handleCreate() {
    const clean = newName.trim()
    if (!clean || creating || conflict.duplicateName || conflict.duplicateIcon) return
    setCreating(true)
    await onCreateCategory(clean, pickedIcon)
    setCreating(false)
    onChange(clean)
    setNewName('')
    setQuery('')
    setShowCreator(false)
    setOpen(false)
  }

  const exactMatch = findCategoryConflict(categories, query).duplicateName

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger Input */}
      <div
        onClick={() => setOpen(true)}
        className={`flex items-center gap-2 w-full py-2 px-3 rounded-xl bg-slate-800/80 border transition cursor-text ${
          open
            ? 'border-emerald-400 ring-2 ring-emerald-500/20'
            : 'border-slate-700/80 hover:border-slate-600'
        }`}
      >
        <span className="text-sm shrink-0 select-none">{activeCat?.icon || '📦'}</span>
        <input
          type="text"
          value={open ? query : value}
          placeholder={open ? placeholder : value}
          onFocus={() => {
            setOpen(true)
            setQuery('')
          }}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!open) setOpen(true)
          }}
          className="w-full bg-transparent text-white text-xs sm:text-sm font-semibold focus:outline-none placeholder:text-slate-500"
        />
        <span className="px-1.5 py-0.5 rounded-md bg-slate-700/70 text-[10px] font-bold text-slate-300 shrink-0">
          {categories.length}
        </span>
        <span
          className={`text-[10px] text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180 text-emerald-400' : ''
          }`}
        >
          ▼
        </span>
      </div>

      {/* Floating Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-slate-900 border border-slate-700/90 rounded-xl shadow-2xl overflow-hidden">
          {!showCreator ? (
            <>
              <div className="px-3 py-1.5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span>{lang === 'da' ? 'Sorteret A–Å' : 'Sorted A–Z'}</span>
                <span className="text-teal-400">
                  {categories.length} {lang === 'da' ? 'kategorier' : 'listed'}
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/50">
                {filtered.map((cat) => {
                  const isSelected = cat.name === value
                  return (
                    <div
                      key={cat.name}
                      className={`flex items-center justify-between px-3 py-2 text-xs transition group ${
                        isSelected
                          ? 'bg-emerald-500/15 text-emerald-300 font-bold'
                          : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onChange(cat.name)
                          setOpen(false)
                          setQuery('')
                        }}
                        className="flex-1 flex items-center gap-2 text-left truncate"
                      >
                        <span>{cat.icon}</span>
                        <span className="truncate">{cat.name}</span>
                      </button>

                      {canManage && categories.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onDeleteCategory(cat.name)
                          }}
                          title={lang === 'da' ? `Fjern ${cat.name}` : `Remove ${cat.name}`}
                          className="opacity-70 sm:opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-400 px-1.5 py-0.5 rounded transition"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {canManage && availableIcons.length > 0 && (
                <div className="border-t border-slate-800 bg-slate-950/90 p-1.5">
                  <button
                    type="button"
                    onClick={() => openCreator(query.trim() && !exactMatch ? query.trim() : '')}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-teal-300 font-extrabold text-xs flex items-center justify-between transition"
                  >
                    <span>
                      +{' '}
                      {query.trim() && !exactMatch
                        ? `${lang === 'da' ? 'Opret' : 'Create'} "${query.trim()}"`
                        : lang === 'da'
                        ? 'Ny Kategori'
                        : 'New Category'}
                    </span>
                    <span className="text-[10px] opacity-80">✨</span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-3 bg-slate-950 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold text-teal-300">
                  ✨ {lang === 'da' ? '1 Unikt Ikon = 1 Kategori' : '1 Unique Icon = 1 Category'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCreator(false)}
                  className="text-xs text-slate-400 hover:text-white px-1"
                >
                  ←
                </button>
              </div>

              {/* Only Available (Unused) Icons */}
              <div className="flex flex-wrap gap-1">
                {availableIcons.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => handleIconPick(icon)}
                    className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition ${
                      pickedIcon === icon
                        ? 'bg-teal-400 text-slate-950 scale-105'
                        : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>

                            {/* Single 1-to-1 Suggestion for Picked Icon */}
              {singleSuggestion && newName !== singleSuggestion && (
                <button
                  type="button"
                  onClick={() => setNewName(singleSuggestion)}
                  className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-300 transition"
                >
                  + {singleSuggestion}
                </button>
              )}

              {/* Name Input + Save */}
              <div className="flex items-center gap-1.5">
                <span className="text-base px-2 py-1 rounded-lg bg-slate-800 border border-slate-700">
                  {pickedIcon}
                </span>
                <input
                  type="text"
                  autoFocus
                  placeholder={lang === 'da' ? 'Kategorinavn...' : 'Category name...'}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleCreate()
                    }
                  }}
                  className="flex-1 min-w-0 py-1.5 px-2.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-teal-400"
                />
                <button
                  type="button"
                  disabled={
                    creating ||
                    !newName.trim() ||
                    conflict.duplicateName ||
                    conflict.duplicateIcon
                  }
                  onClick={handleCreate}
                  className="px-3 py-1.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs disabled:opacity-40 transition"
                >
                  {creating ? '...' : lang === 'da' ? '✓ Gem' : '✓ Add'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
