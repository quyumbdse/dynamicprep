'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'

const RESTAURANT_ID = '11111111-1111-1111-1111-111111111111'

export type PrepOption = {
  id: string
  name: string
  unit: string
  cost_per_unit: number
}

type PlateIngredient = {
  itemId: string
  name: string
  unit: string
  costPerUnit: number
  amount: number
}

type RecipePreset = {
  id: string
  dish_name: string
  ingredients: string
}

export function DishAddForm({
  prepItems,
  includeMoms,
  onSaved,
}: {
  prepItems: PrepOption[]
  includeMoms: boolean
  onSaved: () => void
}) {
  const supabase = createClient()

  const [recipes, setRecipes] = useState<RecipePreset[]>([])
  const [dishName, setDishName] = useState('')
  const [sellPrice, setSellPrice] = useState('')
  const [manualCost, setManualCost] = useState('')
  const [weeklySold, setWeeklySold] = useState('50')
  const [targetFoodCostPct, setTargetFoodCostPct] = useState(30)

  const [plateItems, setPlateItems] = useState<PlateIngredient[]>([])
  const [selectedPrepId, setSelectedPrepId] = useState('')
  const [portionAmount, setPortionAmount] = useState('180')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function loadRecipes() {
      const { data } = await supabase
        .from('recipes')
        .select('id, dish_name, ingredients')
        .eq('restaurant_id', RESTAURANT_ID)
      if (data) setRecipes(data)
    }
    loadRecipes()
  }, [supabase])

  function calcItemCost(item: PlateIngredient) {
    if (item.unit === 'kg' || item.unit === 'liters' || item.unit === 'L') {
      return (item.amount / 1000) * item.costPerUnit
    }
    return item.amount * item.costPerUnit
  }

  const builtPlateCost = plateItems.reduce((sum, item) => sum + calcItemCost(item), 0)
  const finalPlateCost =
    plateItems.length > 0 ? Number(builtPlateCost.toFixed(2)) : parseFloat(manualCost) || 0

  const primaryWasteIngredient =
    plateItems.length > 0
      ? [...plateItems].sort((a, b) => calcItemCost(b) - calcItemCost(a))[0].name
      : prepItems.find((p) => p.id === selectedPrepId)?.name || ''

  const grossPrice = parseFloat(sellPrice) || 0
  const netPrice = includeMoms ? grossPrice / 1.25 : grossPrice
  const soldQty = parseInt(weeklySold) || 0

  const liveFoodCostPct = netPrice > 0 ? Math.round((finalPlateCost / netPrice) * 100) : 0
  const livePlateProfit = netPrice - finalPlateCost
  const liveWeeklyProfit = Math.round(livePlateProfit * soldQty)
  const isHealthy = liveFoodCostPct > 0 && liveFoodCostPct <= targetFoodCostPct

  const idealNet = finalPlateCost / (targetFoodCostPct / 100)
  const recommendedGrossPrice =
    finalPlateCost > 0 ? Math.ceil((includeMoms ? idealNet * 1.25 : idealNet) / 5) * 5 : 0

  function handleAddIngredientRow() {
    const found = prepItems.find((p) => p.id === selectedPrepId)
    const amt = parseFloat(portionAmount) || 0
    if (!found || amt <= 0) return

    setPlateItems((prev) => [
      ...prev,
      {
        itemId: found.id,
        name: found.name,
        unit: found.unit,
        costPerUnit: Number(found.cost_per_unit),
        amount: amt,
      },
    ])
    setSelectedPrepId('')
    setPortionAmount('100')
  }

  function handleRemoveIngredientRow(index: number) {
    setPlateItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  function handleImportRecipe(recipeId: string) {
    const found = recipes.find((r) => r.id === recipeId)
    if (!found) return
    setDishName(found.dish_name)
    const matched = prepItems.filter((p) =>
      found.ingredients.toLowerCase().includes(p.name.toLowerCase())
    )
    if (matched.length > 0) {
      setPlateItems(
        matched.map((m) => ({
          itemId: m.id,
          name: m.name,
          unit: m.unit,
          costPerUnit: Number(m.cost_per_unit),
          amount: m.unit === 'pcs' ? 1 : 150,
        }))
      )
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!dishName || grossPrice <= 0 || finalPlateCost <= 0) return
    setSaving(true)

    await supabase.from('menu_products').insert({
      restaurant_id: RESTAURANT_ID,
      dish_name: dishName.trim(),
      selling_price_dkk: grossPrice,
      ingredient_cost_dkk: finalPlateCost,
      weekly_sold_qty: soldQty,
      linked_item_name: primaryWasteIngredient,
    })

    setDishName('')
    setSellPrice('')
    setManualCost('')
    setPlateItems([])
    setSaving(false)
    onSaved()
  }

  return (
    <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-6 no-print">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-emerald-400">
            + Dynamic Dish Cost &amp; Margin Simulator
          </h2>
          <p className="text-xs text-slate-400">
            Build plate cost from multiple ingredients or import from your Recipe Cards
          </p>
        </div>

        {recipes.length > 0 && (
          <select
            onChange={(e) => handleImportRecipe(e.target.value)}
            defaultValue=""
            className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 focus:outline-none"
          >
            <option value="" disabled>
              ⚡ Import from Recipe Card...
            </option>
            {recipes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.dish_name}
              </option>
            ))}
          </select>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <span className="block text-xs text-slate-400 mb-1">Menu Dish Name *</span>
            <input
              type="text"
              required
              placeholder="e.g., Pan-Seared Salmon & Dill Velouté"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Menu Price (DKK) *</span>
            <input
              type="number"
              step="1"
              required
              placeholder="225"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-400 mb-1">Est. Sold / Week</span>
            <input
              type="number"
              value={weeklySold}
              onChange={(e) => setWeeklySold(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              ⚖️ Plate Ingredient Cost Builder
            </span>
            <span className="text-xs text-emerald-400 font-bold">
              Auto Plate Cost: {finalPlateCost.toFixed(2)} DKK
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <select
              value={selectedPrepId}
              onChange={(e) => setSelectedPrepId(e.target.value)}
              className="sm:col-span-6 p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
            >
              <option value="">+ Select ingredient from kitchen list...</option>
              {prepItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.cost_per_unit} DKK / {item.unit})
                </option>
              ))}
            </select>

            <div className="sm:col-span-3 flex items-center gap-1.5">
              <input
                type="number"
                step="1"
                placeholder="180"
                value={portionAmount}
                onChange={(e) => setPortionAmount(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
              <span className="text-xs text-slate-400 shrink-0">g / ml / pcs</span>
            </div>

            <button
              type="button"
              onClick={handleAddIngredientRow}
              className="sm:col-span-3 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-extrabold text-emerald-400 transition"
            >
              + Add to Plate
            </button>
          </div>

          {plateItems.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {plateItems.map((item, idx) => (
                <span
                  key={`${item.itemId}-${idx}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200"
                >
                  <span>
                    {item.amount}
                    {item.unit === 'kg' ? 'g' : item.unit === 'liters' ? 'ml' : ` ${item.unit}`}{' '}
                    <strong>{item.name}</strong> ({calcItemCost(item).toFixed(1)} DKK)
                  </span>
                  <button
                    type="button"
                                       onClick={() => handleRemoveIngredientRow(idx)}
                    className="text-slate-400 hover:text-rose-400 font-bold"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-slate-500">Or enter total plate cost manually:</span>
              <input
                type="number"
                step="0.01"
                placeholder="e.g., 68"
                value={manualCost}
                onChange={(e) => setManualCost(e.target.value)}
                className="w-28 p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
              />
              <span className="text-xs text-slate-500">DKK</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-between items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span className="text-slate-400 block">
                Target Food Cost: <strong className="text-white">{targetFoodCostPct}%</strong>
              </span>
              <input
                type="range"
                min={20}
                max={40}
                value={targetFoodCostPct}
                onChange={(e) => setTargetFoodCostPct(Number(e.target.value))}
                className="w-28 accent-emerald-500 mt-1 cursor-pointer"
              />
            </div>

            <div>
              <span className="text-slate-400 block">Actual Food Cost</span>
              <span
                className={`text-base font-extrabold ${
                  grossPrice === 0 || finalPlateCost === 0
                    ? 'text-slate-500'
                    : isHealthy
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {grossPrice > 0 && finalPlateCost > 0 ? `${liveFoodCostPct}%` : '--%'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block">Net Plate Profit</span>
              <span className="text-base font-extrabold text-white">
                {grossPrice > 0 && finalPlateCost > 0 ? `+${livePlateProfit.toFixed(0)} DKK` : '-- DKK'}
              </span>
            </div>

            {grossPrice > 0 && finalPlateCost > 0 && (
              <div>
                <span className="text-slate-400 block">Weekly Profit</span>
                <span className="text-base font-extrabold text-emerald-400">
                  +{liveWeeklyProfit.toLocaleString('da-DK')} DKK
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {finalPlateCost > 0 && !isHealthy && (
              <button
                type="button"
                onClick={() => setSellPrice(String(recommendedGrossPrice))}
                className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition"
              >
                ✨ Apply {targetFoodCostPct}% Target Price ({recommendedGrossPrice} DKK)
              </button>
            )}

            <button
              type="submit"
              disabled={saving || finalPlateCost <= 0 || grossPrice <= 0}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition disabled:opacity-40"
            >
              {saving ? 'Saving...' : '+ Add Dish to Tracker'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

