'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { OwnerOnly } from '@/components/auth/OwnerOnly'
import { HouseRecipeLogo } from '@/components/recipes/HouseRecipeLogo'
import { HouseFormulaSidebar } from '@/components/recipes/HouseFormulaSidebar'
import { HouseFormulaWorkspace, type ActiveFormula } from '@/components/recipes/HouseFormulaWorkspace'
import { CustomFormulaForm, type EditableFormula } from '@/components/recipes/CustomFormulaForm'
import {
  DEFAULT_HOUSE_FORMULAS,
  fetchHouseFormulas,
  checkFormulaRadarBatch,
  logFormulaBatchToRadar,
  deleteHouseFormulaById,
} from '@/lib/services/houseFormulaService'
import { UI } from '@/lib/core/uiClasses'

export function BatchPrepCalculator({ lang = 'en' }: { lang?: 'en' | 'da' }) {
  const { activeRestaurant } = useRestaurant()
  const RESTAURANT_ID = activeRestaurant.id

  const [formulas, setFormulas] = useState<ActiveFormula[]>(DEFAULT_HOUSE_FORMULAS)
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_HOUSE_FORMULAS[0].id)
  const [actualWeightKg, setActualWeightKg] = useState<string>(
    String(DEFAULT_HOUSE_FORMULAS[0].defaultWeightKg)
  )

  const [showForm, setShowForm] = useState(false)
  const [editingFormula, setEditingFormula] = useState<EditableFormula | null>(null)

  const [batchLogged, setBatchLogged] = useState(false)
  const [activeBatch, setActiveBatch] = useState<{ quantity: number; expiry_date: string } | null>(
    null
  )
  const [savingToRadar, setSavingToRadar] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  const loadFormulas = useCallback(async () => {
    const list = await fetchHouseFormulas(RESTAURANT_ID)
    setFormulas(list)
    setSelectedId(list[0].id)
    setActualWeightKg(String(list[0].defaultWeightKg))
  }, [RESTAURANT_ID])

  useEffect(() => {
    loadFormulas()
  }, [loadFormulas])

  const activeFormula = formulas.find((f) => f.id === selectedId) || formulas[0]

  const refreshRadarStatus = useCallback(async () => {
    if (!activeFormula) return
    setSavedMsg('')
    const found = await checkFormulaRadarBatch(RESTAURANT_ID, activeFormula.name)
    setBatchLogged(Boolean(found))
    setActiveBatch(found)
  }, [RESTAURANT_ID, activeFormula])

  useEffect(() => {
    refreshRadarStatus()
  }, [refreshRadarStatus])

  function handleSelectFormula(formula: { id: string; defaultWeightKg?: number }) {
    setSelectedId(formula.id)
    const found = formulas.find((f) => f.id === formula.id)
    if (found) setActualWeightKg(String(found.defaultWeightKg))
  }

  async function handleLogToRadar() {
    if (!activeFormula) return
    setSavingToRadar(true)
    const targetKg = Math.max(0.1, parseFloat(actualWeightKg) || activeFormula.defaultWeightKg)

    const err = await logFormulaBatchToRadar({
      restaurantId: RESTAURANT_ID,
      formula: activeFormula,
      targetKg,
    })

    setSavingToRadar(false)
    if (!err) {
      setSavedMsg(
        lang === 'da'
          ? `✅ Sendt ${targetKg} kg til Udløbsradar for ${activeRestaurant.name}!`
          : `✅ Logged ${targetKg} kg to Expiry Radar for ${activeRestaurant.name}!`
      )
      refreshRadarStatus()
    }
  }

  async function handleDeleteFormula(id: string) {
    if (id.startsWith('house-')) {
      setFormulas((prev) => prev.filter((f) => f.id !== id))
      return
    }
    await deleteHouseFormulaById(id)
    loadFormulas()
  }

  return (
    <section className={`${UI.cardRound} p-4 sm:p-6 md:p-8 space-y-6 shadow-2xl`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <HouseRecipeLogo lang={lang} />

        <OwnerOnly
          permission="canCreateRecipe"
          fallback={
            <span className={`${UI.subPanel} px-3 py-1.5 text-[11px] font-bold text-slate-400 no-print`}>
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
            className={`${UI.btnPrimary} h-9 px-3.5 text-xs no-print`}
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
              loadFormulas()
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
