'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { AppLogo } from '@/components/AppLogo'
import { ExpiryBatchCard, type BatchItem } from '@/components/ExpiryBatchCard'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

function getChefSpecialIdea(itemName: string, valueDkk: number) {
    const lower = itemName.toLowerCase()
    const estRevenue = Math.round(valueDkk * 2.6)

    if (lower.includes('salmon') || lower.includes('laks') || lower.includes('fish')) {
        return {
            dish: 'Pan-Seared Salmon, Dill Velouté & Pickled Cucumber',
            estRevenue,
        }
    }
    if (lower.includes('beef') || lower.includes('tenderloin') || lower.includes('steak') || lower.includes('okse')) {
        return {
            dish: 'Grilled Medallions, Tarragon Bearnaise & Roasted Roots',
            estRevenue,
        }
    }
    if (lower.includes('chicken') || lower.includes('kylling')) {
        return {
            dish: 'Herb-Roasted Chicken Supreme & Mushroom Jus',
            estRevenue,
        }
    }
    if (lower.includes('cream') || lower.includes('fløde') || lower.includes('milk')) {
        return {
            dish: 'Creamy Truffle & Herb Risotto / Panna Cotta Special',
            estRevenue,
        }
    }
    return {
        dish: `Chef's Evening Special featuring ${itemName}`,
        estRevenue,
    }
}

export default function CreativeExpiryRadarPage() {
    const supabase = createClient()
    const [batches, setBatches] = useState<BatchItem[]>([])
    const [savedDkkTotal, setSavedDkkTotal] = useState<number>(0)
    const [savedCount, setSavedCount] = useState<number>(0)
    const [loading, setLoading] = useState(true)
    const [locationFilter, setLocationFilter] = useState<string>('All')
    const [pushedSpecialId, setPushedSpecialId] = useState<string | null>(null)

    const [itemName, setItemName] = useState('')
    const [quantity, setQuantity] = useState('2.5')
    const [unit, setUnit] = useState('kg')
    const [valueDkk, setValueDkk] = useState('')
    const [expiryDate, setExpiryDate] = useState('')
    const [location, setLocation] = useState('Walk-in Fridge')
    const [saving, setSaving] = useState(false)

    const fetchBatches = useCallback(async () => {
        setLoading(true)
        const [activeRes, savedRes] = await Promise.all([
            supabase
                .from('inventory_batches')
                .select('*')
                .eq('restaurant_id', RESTAURANT_ID)
                .eq('status', 'active')
                .order('expiry_date', { ascending: true }),
            supabase
                .from('inventory_batches')
                .select('total_value_dkk')
                .eq('restaurant_id', RESTAURANT_ID)
                .eq('status', 'used'),
        ])

        if (activeRes.data) setBatches(activeRes.data)
        if (savedRes.data) {
            setSavedCount(savedRes.data.length)
            const total = savedRes.data.reduce((sum, row) => sum + Number(row.total_value_dkk || 0), 0)
            setSavedDkkTotal(total)
        }
        setLoading(false)
    }, [supabase])

    useEffect(() => {
        fetchBatches()
    }, [fetchBatches])

    async function handleAddBatch(e: React.FormEvent) {
        e.preventDefault()
        if (!itemName || !valueDkk || !expiryDate) return
        setSaving(true)

        await supabase.from('inventory_batches').insert({
            restaurant_id: RESTAURANT_ID,
            item_name: itemName.trim(),
            quantity: parseFloat(quantity) || 1,
            unit,
            total_value_dkk: parseFloat(valueDkk),
            expiry_date: expiryDate,
            storage_location: location,
        })

        setItemName('')
        setValueDkk('')
        setExpiryDate('')
        setSaving(false)
        fetchBatches()
    }

    async function handleMarkStatus(batch: BatchItem, newStatus: 'used' | 'expired') {
        await supabase
            .from('inventory_batches')
            .update({ status: newStatus })
            .eq('id', batch.id)

        if (newStatus === 'expired') {
            await supabase.from('waste_logs').insert({
                restaurant_id: RESTAURANT_ID,
                custom_item_name: `${batch.item_name} (Batch Expired)`,
                quantity: batch.quantity,
                total_cost: batch.total_value_dkk,
                reason: 'expired',
                logged_by: 'Expiry Radar',
            })
        }

        fetchBatches()
    }

    function getDaysRemaining(dateStr: string) {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const exp = new Date(dateStr)
        exp.setHours(0, 0, 0, 0)
        return Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    }

    const filteredBatches = useMemo(() => {
        if (locationFilter === 'All') return batches
        return batches.filter((b) => b.storage_location === locationFilter)
    }, [batches, locationFilter])

    const spotlightBatch = batches[0] || null
    const spotlightDays = spotlightBatch ? getDaysRemaining(spotlightBatch.expiry_date) : 0
    const spotlightSpecial = spotlightBatch
        ? getChefSpecialIdea(spotlightBatch.item_name, Number(spotlightBatch.total_value_dkk))
        : null

    const ringRadius = 54
    const ringCircumference = 2 * Math.PI * ringRadius
    const clampedDays = Math.max(0, Math.min(7, spotlightDays))
    const ringOffset = ringCircumference - (clampedDays / 7) * ringCircumference


    return (
        <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-6">
                    <div>
                        <AppLogo size="sm" />
                        <p className="text-slate-400 text-xs mt-1.5">
                            Kitchen Command • Live Expiry Radar &amp; Dagens Ret Generator
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex items-center gap-2">
                            <span className="text-emerald-400 text-sm font-extrabold">
                                ✨ Rescued: +{savedDkkTotal.toLocaleString('da-DK')} DKK
                            </span>
                            <span className="text-[11px] text-emerald-300/70">({savedCount} batches)</span>
                        </div>

                        <Link
                            href="/dashboard"
                            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-bold text-white transition"
                        >
                            📊 Dashboard
                        </Link>
                        <Link
                            href="/kitchen/waste"
                            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition"
                        >
                            + Waste Log
                        </Link>
                    </div>
                </div>

                {spotlightBatch && spotlightSpecial && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 shadow-2xl">
                        <div className="lg:col-span-5 flex items-center gap-6 bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80">
                            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                                <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={ringRadius}
                                        fill="transparent"
                                        stroke="#1e293b"
                                        strokeWidth="10"
                                    />
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={ringRadius}
                                        fill="transparent"
                                        stroke={
                                            spotlightDays <= 0
                                                ? '#f43f5e'
                                                : spotlightDays <= 2
                                                    ? '#f59e0b'
                                                    : '#10b981'
                                        }
                                        strokeWidth="10"
                                        strokeDasharray={ringCircumference}
                                        strokeDashoffset={ringOffset}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span
                                        className={`text-2xl font-extrabold leading-none ${spotlightDays <= 0
                                            ? 'text-rose-400'
                                            : spotlightDays <= 2
                                                ? 'text-amber-400'
                                                : 'text-emerald-400'
                                            }`}
                                    >
                                        {spotlightDays < 0 ? 'EXP' : spotlightDays === 0 ? 'TODAY' : `${spotlightDays}d`}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider text-slate-400 mt-1">
                                        {spotlightDays < 0 ? 'Overdue' : 'Left'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                                    #1 Priority Batch
                                </span>
                                <h2 className="text-xl font-extrabold text-white leading-tight">
                                    {spotlightBatch.item_name}
                                </h2>
                                <p className="text-xs text-slate-400">
                                    {spotlightBatch.quantity} {spotlightBatch.unit} • {spotlightBatch.storage_location}
                                </p>
                                <p className="text-base font-extrabold text-rose-400 pt-1">
                                    {Number(spotlightBatch.total_value_dkk).toFixed(0)} DKK at risk
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950/60 p-5 rounded-2xl border border-emerald-500/20 space-y-4">
                            <div className="space-y-2">
                                <div className="flex flex-wrap justify-between items-center gap-2">
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                                        👨‍🍳 Smart Dagens Ret (Daily Special) Idea
                                    </span>
                                    <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                                        Est. Menu Revenue: ~{spotlightSpecial.estRevenue} DKK
                                    </span>
                                </div>
                                <p className="text-lg font-bold text-white pt-1">
                                    &ldquo;{spotlightSpecial.dish}&rdquo;
                                </p>
                                <p className="text-xs text-slate-400">
                                    Turn this expiring batch into tonight&apos;s featured dish instead of throwing away{' '}
                                    {Number(spotlightBatch.total_value_dkk).toFixed(0)} DKK.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setPushedSpecialId(spotlightBatch.id)}
                                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition"
                                >
                                    {pushedSpecialId === spotlightBatch.id
                                        ? '✅ Active on Tonight’s Special Board!'
                                        : '⚡ Feature as Tonight’s Special'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleMarkStatus(spotlightBatch, 'used')}
                                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                                >
                                    ✓ Batch Used (Rescue {Number(spotlightBatch.total_value_dkk).toFixed(0)} DKK)
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <h2 className="text-base font-bold text-emerald-400 mb-4">
                        + Log Costly Ingredient Batch
                    </h2>
                    <form onSubmit={handleAddBatch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
                        <div className="lg:col-span-2">
                            <span className="block text-xs text-slate-400 mb-1">Ingredient *</span>
                            <input
                                type="text"
                                required
                                placeholder="e.g., Norwegian Salmon, Beef Tenderloin"
                                value={itemName}
                                onChange={(e) => setItemName(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <span className="block text-xs text-slate-400 mb-1">Qty &amp; Unit</span>
                            <div className="flex gap-1">
                                <input
                                    type="number"
                                    step="0.1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-1/2 p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                                />
                                <select
                                    value={unit}
                                    onChange={(e) => setUnit(e.target.value)}
                                    className="w-1/2 p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm"
                                >
                                    <option value="kg">kg</option>
                                    <option value="pcs">pcs</option>
                                    <option value="L">L</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <span className="block text-xs text-slate-400 mb-1">Value (DKK) *</span>
                            <input
                                type="number"
                                required
                                placeholder="e.g., 680"
                                value={valueDkk}
                                onChange={(e) => setValueDkk(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <span className="block text-xs text-slate-400 mb-1">Expiry Date *</span>
                            <input
                                type="date"
                                required
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div className="flex flex-col justify-end gap-1.5">
                            <select
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full p-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300"
                            >
                                <option value="Walk-in Fridge">Walk-in Fridge</option>
                                <option value="Fish / Meat Cooler">Fish / Meat Cooler</option>
                                <option value="Freezer">Freezer</option>
                                <option value="Dry Store">Dry Store</option>

                            </select>

                        </div>
                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
                            >
                                {saving ? 'Adding...' : '+ Add to Radar'}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>)
}
