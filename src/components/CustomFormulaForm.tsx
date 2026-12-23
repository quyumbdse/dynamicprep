'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export type RatioRow = {
    item: string
    gramsPerKg: number
    unit: 'g' | 'ml'
}

export type EditableFormula = {
    id: string
    name: string
    baseIngredient: string
    defaultWeightKg: number
    shelfLifeDays: number
    marinateHours?: string
    storageZone: string
    ratios: RatioRow[]
    steps: string[]
}

export function CustomFormulaForm({
    lang = 'en',
    initialData,
    onSaved,
    onCancel,
}: {
    lang?: 'en' | 'da'
    initialData?: EditableFormula | null
    onSaved: () => void
    onCancel: () => void
}) {
    const supabase = createClient()
    const isEditing = !!initialData

    const [name, setName] = useState(initialData?.name || '')
    const [baseIngredient, setBaseIngredient] = useState(initialData?.baseIngredient || '')
    const [defaultWeightKg, setDefaultWeightKg] = useState(String(initialData?.defaultWeightKg || '10'))
    const [shelfLifeDays, setShelfLifeDays] = useState(String(initialData?.shelfLifeDays || '3'))
    const [marinateHours, setMarinateHours] = useState(initialData?.marinateHours || '')
    const [storageZone, setStorageZone] = useState(initialData?.storageZone || 'Fish / Meat Cooler')

    const [ratios, setRatios] = useState<RatioRow[]>(
        initialData?.ratios && initialData.ratios.length > 0
            ? initialData.ratios
            : [
                { item: 'Olive / Rapeseed Oil', gramsPerKg: 50, unit: 'ml' },
                { item: 'Fine Sea Salt (1.8%)', gramsPerKg: 18, unit: 'g' },
            ]
    )

    const [stepsText, setStepsText] = useState(
        initialData?.steps && initialData.steps.length > 0
            ? initialData.steps.join('\n')
            : '1. Mix all ingredients thoroughly.\n2. Coat base item evenly and seal in gastro tray.\n3. Label with date & expiry and rest in cooler.'
    )
    const [saving, setSaving] = useState(false)

    function updateRatio(idx: number, field: keyof RatioRow, value: string | number) {
        setRatios((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
    }

    function addRatioRow() {
        setRatios((prev) => [...prev, { item: '', gramsPerKg: 15, unit: 'g' }])
    }

    function removeRatioRow(idx: number) {
        setRatios((prev) => prev.filter((_, i) => i !== idx))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const cleanRatios = ratios.filter((r) => r.item.trim() && r.gramsPerKg > 0)
        if (!name.trim() || !baseIngredient.trim() || cleanRatios.length === 0) return

        setSaving(true)
        const cleanSteps = stepsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)

        const payload = {
            restaurant_id: RESTAURANT_ID,
            name: name.trim(),
            base_ingredient: baseIngredient.trim(),
            default_weight_kg: parseFloat(defaultWeightKg) || 10,
            shelf_life_days: parseInt(shelfLifeDays) || 3,
            marinate_hours: marinateHours.trim(),
            storage_zone: storageZone,
            ratios: cleanRatios,
            steps: cleanSteps,
        }

        if (isEditing && initialData) {
            await supabase.from('prep_formulas').update(payload).eq('id', initialData.id)
        } else {
            await supabase.from('prep_formulas').insert(payload)
        }

        setSaving(false)
        onSaved()
    }

    return (
        <div className="bg-slate-950/90 p-6 rounded-2xl border-2 border-emerald-500/40 space-y-5 no-print">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                    {isEditing
                        ? lang === 'da'
                            ? '✏️ Rediger Husets Opskrift'
                            : '✏️ Edit House Recipe'
                        : lang === 'da'
                            ? '+ Opret Ny Husets Opskrift'
                            : '+ Create House Recipe'}
                </h3>
                <button type="button" onClick={onCancel} className="text-xs text-slate-400 hover:text-white">
                    ✕ {lang === 'da' ? 'Luk' : 'Close'}
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div>
                        <span className="block text-xs text-slate-400 mb-1">House Recipe Name *</span>
                        <input
                            type="text"
                            required
                            placeholder="e.g., Nordic Herb Chicken"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                        />
                    </div>

                    <div>
                        <span className="block text-xs text-slate-400 mb-1">Base Ingredient *</span>
                        <input
                            type="text"
                            required
                            placeholder="e.g., Chicken Breast"
                            value={baseIngredient}
                            onChange={(e) => setBaseIngredient(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <span className="block text-xs text-slate-400 mb-1">Default (kg)</span>
                            <input
                                type="number"
                                step="0.5"
                                value={defaultWeightKg}
                                onChange={(e) => setDefaultWeightKg(e.target.value)}
                                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                            />
                        </div>
                        <div>
                            <span className="block text-xs text-slate-400 mb-1">Shelf Life (d)</span>
                            <input
                                type="number"
                                min="1"
                                value={shelfLifeDays}
                                onChange={(e) => setShelfLifeDays(e.target.value)}
                                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                        <span className="block text-xs text-slate-400 mb-1">Marinate / Rest Time (Optional)</span>
                        <input
                            type="text"
                            placeholder="Optional (e.g., 4–12 hours)"
                            value={marinateHours}
                            onChange={(e) => setMarinateHours(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                        />
                    </div>

                    <div>
                        <span className="block text-xs text-slate-400 mb-1">Storage Cooler</span>
                        <select
                            value={storageZone}
                            onChange={(e) => setStorageZone(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                        >
                            <option value="Fish / Meat Cooler">Fish / Meat Cooler</option>
                            <option value="Walk-in Fridge">Walk-in Fridge</option>
                            <option value="Freezer">Freezer</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-300">
                            Ratios per 1 kg (1000g) of {baseIngredient || 'Base'}:
                        </span>
                        <button
                            type="button"
                            onClick={addRatioRow}
                            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold"
                        >
                            + Add Ingredient
                        </button>
                    </div>

                    <div className="space-y-2">
                        {ratios.map((row, idx) => (
                            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                                <input
                                    type="text"
                                    placeholder="Ingredient (e.g., Crushed Garlic)"
                                    value={row.item}
                                    onChange={(e) => updateRatio(idx, 'item', e.target.value)}
                                    className="col-span-6 p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                                />
                                <input
                                    type="number"
                                    step="0.5"
                                    value={row.gramsPerKg}
                                    onChange={(e) => updateRatio(idx, 'gramsPerKg', parseFloat(e.target.value) || 0)}
                                    className="col-span-3 p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white text-center font-bold"
                                />
                                <select
                                    value={row.unit}
                                    onChange={(e) => updateRatio(idx, 'unit', e.target.value as 'g' | 'ml')}
                                    className="col-span-2 p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                                >
                                    <option value="g">g / kg</option>
                                    <option value="ml">ml / kg</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() => removeRatioRow(idx)}
                                    className="col-span-1 text-center text-xs text-slate-500 hover:text-rose-400"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <span className="block text-xs text-slate-400 mb-1">Prep Steps (one per line)</span>
                    <textarea
                        rows={3}
                        value={stepsText}
                        onChange={(e) => setStepsText(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    />
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                >
                    {saving ? 'Saving...' : isEditing ? '✓ Update House Recipe' : '✓ Save House Recipe'}
                </button>
            </form>
        </div>
    )
}
