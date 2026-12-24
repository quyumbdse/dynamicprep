'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase'
import { CustomFormulaForm, type EditableFormula } from '@/components/CustomFormulaForm'
import { HouseRecipeLogo } from '@/components/HouseRecipeLogo'
import { HouseFormulaSidebar } from '@/components/HouseFormulaSidebar'
import { HouseFormulaWorkspace, type ActiveFormula } from '@/components/HouseFormulaWorkspace'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export function BatchPrepCalculator({ lang = 'en' }: { lang?: 'en' | 'da' }) {
  const supabase = createClient()
  const [formulas, setFormulas] = useState<ActiveFormula[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [actualWeightKg, setActualWeightKg] = useState<string>('10')
  const [savingToRadar, setSavingToRadar] = useState(false)
  const [batchLogged, setBatchLogged] = useState(false)
  const [activeBatch, setActiveBatch] = useState<{ quantity: number; expiry_date: string } | null>(null)
  const [savedMsg, setSavedMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [showBuilder, setShowBuilder] = useState(false)
  const [editingFormula, setEditingFormula] = useState<EditableFormula | null>(null)

  const fetchHouseFormulas = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('prep_formulas')
      .select('*')
      .eq('restaurant_id', RESTAURANT_ID)
      .order('name', { ascending: true })

    if (data) {
      const mapped: ActiveFormula[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category || 'Marinades & Rubs',
        baseIngredient: row.base_ingredient,
        defaultWeightKg: Number(row.default_weight_kg || 10),
        shelfLifeDays: Number(row.shelf_life_days || 3),
        marinateHours: row.marinate_hours || '',
        storageZone: row.storage_zone || 'Fish / Meat Cooler',
        ratios: Array.isArray(row.ratios) ? row.ratios : [],
        steps: Array.isArray(row.steps) ? row.steps : [],
      }))
      setFormulas(mapped)
      if (mapped.length > 0 && !mapped.some((f) => f.id === selectedId)) {
        setSelectedId(mapped[0].id)
        setActualWeightKg(String(mapped[0].defaultWeightKg))
      }
    }
    setLoading(false)
  }, [supabase, selectedId])

  useEffect(() => {
    fetchHouseFormulas()
  }, [fetchHouseFormulas])

  const formula = formulas.find((f) => f.id === selectedId) || formulas[0] || null

  useEffect(() => {
    async function checkExistingActiveBatch() {
      if (!formula) {
        setActiveBatch(null)
        setBatchLogged(false)
        return
      }

      const { data } = await supabase
        .from('inventory_batches')
        .select('quantity, expiry_date')
        .eq('restaurant_id', RESTAURANT_ID)
        .eq('item_name', `${formula.name} (Prepped Batch)`)
        .eq('status', 'active')
        .limit(1)

      if (data && data.length > 0) {
        setActiveBatch(data[0])
        setBatchLogged(true)
      } else {
        setActiveBatch(null)
        setBatchLogged(false)
      }
    }

    checkExistingActiveBatch()
  }, [formula, supabase])

  async function handleDeleteFormula(id: string) {
    await supabase.from('prep_formulas').delete().eq('id', id)
    const remaining = formulas.filter((item) => item.id !== id)
    setFormulas(remaining)
    setSavedMsg('')
    if (remaining.length > 0) {
      setSelectedId(remaining[0].id)
      setActualWeightKg(String(remaining[0].defaultWeightKg))
    } else {
      setSelectedId('')
    }
  }

  async function handleLogPrepToRadar() {
    if (!formula || batchLogged) return
    setSavingToRadar(true)
    setSavedMsg('')

    const weightKg = Math.max(0.1, parseFloat(actualWeightKg) || 0)
    const expiryDateObj = new Date()
    expiryDateObj.setDate(expiryDateObj.getDate() + (formula.shelfLifeDays || 3))
    const expiryStr = expiryDateObj.toISOString().split('T')[0]

    await supabase.from('inventory_batches').insert({
      restaurant_id: RESTAURANT_ID,
      item_name: `${formula.name} (Prepped Batch)`,
      quantity: weightKg,
      unit: 'kg',
      total_value_dkk: Math.round(weightKg * 85),
      expiry_date: expiryStr,
      storage_location: formula.storageZone,
      status: 'active',
    })

    setSavingToRadar(false)
    setActiveBatch({ quantity: weightKg, expiry_date: expiryStr })
    setBatchLogged(true)
    setSavedMsg(
      lang === 'da'
        ? `✅ Tilføjet ${weightKg} kg til Udløbsradar (Udløber: ${expiryStr})`
        : `✅ Sent ${weightKg} kg batch to Expiry Radar (Exp: ${expiryStr})`
    )
  }

  return (
    <div className="bg-slate-900 rounded-3xl border border-slate-800 p-4 sm:p-6 md:p-8 space-y-6 shadow-2xl">
      <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-5">
        <HouseRecipeLogo lang={lang} count={formulas.length} />

        <button
          type="button"
          onClick={() => {
            setEditingFormula(null)
            setShowBuilder((prev) => !prev)
          }}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition shadow-lg shadow-amber-500/15 no-print"
        >
          {showBuilder ? '✕ Close' : lang === 'da' ? '+ Ny StamOpskrift' : '+ New House Recipe'}
        </button>
      </div>

      {showBuilder && (
        <CustomFormulaForm
          lang={lang}
          initialData={editingFormula}
          onCancel={() => {
            setShowBuilder(false)
            setEditingFormula(null)
          }}
          onSaved={() => {
            setShowBuilder(false)
            setEditingFormula(null)
            fetchHouseFormulas()
          }}
        />
      )}

      {loading ? (
        <p className="text-sm text-slate-400">Loading StamOpskrift...</p>
      ) : formulas.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-3">
          <p className="text-sm text-slate-300 font-semibold">
            {lang === 'da'
              ? 'Klik på "+ Ny StamOpskrift" ovenfor for at oprette jeres egen grundopskrift.'
              : 'Click "+ New House Recipe" above to add your kitchen’s first custom formula.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <HouseFormulaSidebar
              formulas={formulas}
              selectedId={formula?.id || ''}
              lang={lang}
              onSelect={(picked) => {
                setSelectedId(picked.id)
                setActualWeightKg(String(picked.defaultWeightKg))
                setSavedMsg('')
                setShowBuilder(false)
                setEditingFormula(null)
              }}
            />
          </div>

          {formula && (
            <div className="lg:col-span-8">
              <HouseFormulaWorkspace
                key={formula.id}
                formula={formula}
                lang={lang}
                actualWeightKg={actualWeightKg}
                onWeightChange={setActualWeightKg}
                batchLogged={batchLogged}
                activeBatch={activeBatch}
                savingToRadar={savingToRadar}
                savedMsg={savedMsg}
                onLogToRadar={handleLogPrepToRadar}
                onEdit={(editable) => {
                  setEditingFormula(editable)
                  setShowBuilder(true)
                }}
                onDelete={handleDeleteFormula}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
