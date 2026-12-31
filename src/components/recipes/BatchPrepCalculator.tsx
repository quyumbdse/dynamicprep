'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { useRestaurant } from '@/lib/RestaurantContext'
import { OwnerOnly } from '@/components/OwnerOnly'
import { HouseRecipeLogo } from '@/components/recipes/HouseRecipeLogo'
import { HouseFormulaSidebar } from '@/components/HouseFormulaSidebar'
import { HouseFormulaWorkspace, type ActiveFormula } from '@/components/HouseFormulaWorkspace'
import { CustomFormulaForm, type EditableFormula } from '@/components/recipes/CustomFormulaForm'

const DEFAULT_FORMULAS: ActiveFormula[] = [
  {
    id: 'house-sourdough',
    name: '🍞 House Sourdough (Tipo & Øland)',
    category: 'Sourdough & Bakery',
    baseIngredient: 'Total Batch',
    defaultWeightKg: 3.57,
    shelfLifeDays: 3,
    marinateHours: '12–16 hours cold proof',
    storageZone: 'Walk-in Fridge',
    ratios: [
      { item: 'Tipo 00 Flour', gramsPerKg: 378.15, unit: 'g' },
      { item: 'Øland Flour', gramsPerKg: 126.05, unit: 'g' },
      { item: 'Water', gramsPerKg: 420.17, unit: 'ml' },
      { item: 'Surdej', gramsPerKg: 56.02, unit: 'g' },
      { item: 'Gær', gramsPerKg: 4.2, unit: 'g' },
      { item: 'Fine Sea Salt', gramsPerKg: 15.41, unit: 'g' },
    ],
    steps: [
      '1. Weigh and mix flours, water, surdej, and gær; autolyse 30 min.',
      '2. Fold in salt, bulk ferment with 4 coil folds, and shape.',
      '3. Cold proof overnight and label batch with date and expiry.',
    ],
  },
]

export function BatchPrepCalculator({ lang = 'en' }: { lang?: 'en' | 'da' }) {
  const supabase = createClient()
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [formulas, setFormulas] = useState<ActiveFormula[]>(DEFAULT_FORMULAS)
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_FORMULAS[0].id)
  const [actualWeightKg, setActualWeightKg] = useState<string>(
    String(DEFAULT_FORMULAS[0].defaultWeightKg)
  )

  const [showForm, setShowForm] = useState(false)
  const [editingFormula, setEditingFormula] = useState<EditableFormula | null>(null)

  const [batchLogged, setBatchLogged] = useState(false)
  const [activeBatch, setActiveBatch] = useState<{ quantity: number; expiry_date: string } | null>(
    null
  )
  const [savingToRadar, setSavingToRadar] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  const fetchFormulas = useCallback(async () => {
    const { data } = await supabase
      .from('prep_formulas')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('created_at', { ascending: true })

    if (data && data.length > 0) {
      const mapped: ActiveFormula[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category || 'Prep & Sauces',
        baseIngredient: row.base_ingredient || 'Total Batch',
        defaultWeightKg: Number(row.default_weight_kg || 5),
        shelfLifeDays: Number(row.shelf_life_days || 3),
        marinateHours: row.marinate_hours || '',
        storageZone: row.storage_zone || 'Walk-in Fridge',
        ratios: Array.isArray(row.ratios) ? row.ratios : [],
        steps: Array.isArray(row.steps) ? row.steps : [],
      }))
      setFormulas(mapped)
      setSelectedId(mapped[0].id)
      setActualWeightKg(String(mapped[0].defaultWeightKg))
    } else {
      setFormulas(DEFAULT_FORMULAS)
      setSelectedId(DEFAULT_FORMULAS[0].id)
      setActualWeightKg(String(DEFAULT_FORMULAS[0].defaultWeightKg))
    }
  }, [supabase, RESTAURANT_ID])

  useEffect(() => {
    fetchFormulas()
  }, [fetchFormulas])

  const activeFormula = formulas.find((f) => f.id === selectedId) || formulas[0]

  const checkRadarStatus = useCallback(async () => {
    if (!activeFormula) return
    setSavedMsg('')
    const { data } = await supabase
      .from('inventory_batches')
      .select('quantity, expiry_date')
      .eq('restaurant_id', RESTAURANT_ID)
      .eq('status', 'active')
      .ilike('item_name', `%${activeFormula.name}%`)
      .limit(1)

    if (data && data.length > 0) {
      setBatchLogged(true)
      setActiveBatch(data[0])
    } else {
      setBatchLogged(false)
      setActiveBatch(null)
    }
  }, [supabase, RESTAURANT_ID, activeFormula])

  useEffect(() => {
    checkRadarStatus()
  }, [checkRadarStatus])

  function handleSelectFormula(formula: { id: string; defaultWeightKg?: number }) {
    setSelectedId(formula.id)
    const found = formulas.find((f) => f.id === formula.id)
    if (found) setActualWeightKg(String(found.defaultWeightKg))
  }

  async function handleLogToRadar() {
    if (!activeFormula) return
    setSavingToRadar(true)
    const targetKg = Math.max(0.1, parseFloat(actualWeightKg) || activeFormula.defaultWeightKg)
    const expDate = new Date()
    expDate.setDate(expDate.getDate() + (activeFormula.shelfLifeDays || 3))
    const expiryStr = expDate.toISOString().split('T')[0]

    await supabase.from('inventory_batches').insert({
      restaurant_id: RESTAURANT_ID,
      item_name: activeFormula.name,
      quantity: targetKg,
      unit: 'kg',
      total_value_dkk: Math.round(targetKg * 65),
      storage_location: activeFormula.storageZone || 'Walk-in Fridge',
      expiry_date: expiryStr,
      status: 'active',
    })

    setSavingToRadar(false)
    setSavedMsg(
      lang === 'da'
        ? `✅ Sendt ${targetKg} kg til Udløbsradar for ${activeRestaurant.name}!`
        : `✅ Logged ${targetKg} kg to Expiry Radar for ${activeRestaurant.name}!`
    )
    checkRadarStatus()
  }

  async function handleDeleteFormula(id: string) {
    if (id.startsWith('house-')) {
      setFormulas((prev) => prev.filter((f) => f.id !== id))
      return
    }
    await supabase.from('prep_formulas').delete().eq('id', id)
    fetchFormulas()
  }

  return (
    <section className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 md:p-8 space-y-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <HouseRecipeLogo lang={lang} />

        <OwnerOnly
          permission="canCreateRecipe"
          fallback={
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-bold text-slate-400 no-print">
              🔒 {lang === 'da' ? 'Køkken Læse-Tilstand' : 'Kitchen Read-Only Mode'}
            </span>
          }
        >
          <button
            type="button"
            onClick={() => {
              setEditingFormula(null)
              setShowForm((prev) => !prev)
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition no-print"
          >
            {showForm
              ? lang === 'da'
                ? '✕ Luk Formular'
                : '✕ Close Form'
              : lang === 'da'
              ? '+ Ny StamOpskrift'
              : '+ Create House Recipe'}
          </button>
        </OwnerOnly>
      </div>

            <OwnerOnly permission="canCreateRecipe">
        {showForm && (
          <CustomFormulaForm
            lang={lang}
            initialData={editingFormula}
            existingFormulas={formulas}
            onSaved={() => {
              setShowForm(false)
              setEditingFormula(null)
              fetchFormulas()
            }}
            onCancel={() => {
              setShowForm(false)
              setEditingFormula(null)
            }}
          />
        )}
      </OwnerOnly>


      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <HouseFormulaSidebar
            formulas={formulas}
            selectedId={activeFormula?.id || ''}
            lang={lang}
            onSelect={handleSelectFormula}
          />
        </div>

        <div className="lg:col-span-8">
          {activeFormula && (
            <HouseFormulaWorkspace
              formula={activeFormula}
              lang={lang}
              actualWeightKg={actualWeightKg}
              onWeightChange={setActualWeightKg}
              batchLogged={batchLogged}
              activeBatch={activeBatch}
              savingToRadar={savingToRadar}
              savedMsg={savedMsg}
              onLogToRadar={handleLogToRadar}
              onEdit={(editable) => {
                setEditingFormula(editable)
                setShowForm(true)
              }}
              onDelete={handleDeleteFormula}
            />
          )}
        </div>
      </div>
    </section>
  )
}
