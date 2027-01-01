'use client'

import { useLanguage } from '@/lib/context/LanguageContext'
import { suggestIconForText } from '@/lib/config/iconRegistry'
import { UI } from '@/lib/core/uiClasses'

export type MenuProduct = {
  id: string
  dish_name: string
  selling_price_dkk: number
  ingredient_cost_dkk: number
  weekly_sold_qty: number
  linked_item_name: string
}

export function DishMarginCard({
  product,
  wasteLossDkk,
  includeMoms,
  avgWeeklySold,
  onDelete,
}: {
  product: MenuProduct
  wasteLossDkk: number
  includeMoms: boolean
  avgWeeklySold: number
  onDelete: (id: string) => void
}) {
  const { lang } = useLanguage()

  const grossMenuPrice = Number(product.selling_price_dkk)
  // In Denmark, VAT (Moms) is 25% of net price (price / 1.25)
  const netRevenuePrice = includeMoms ? grossMenuPrice / 1.25 : grossMenuPrice
  const plateCost = Number(product.ingredient_cost_dkk)

  const foodCostPct = netRevenuePrice > 0 ? Math.round((plateCost / netRevenuePrice) * 100) : 0
  const contributionPerPlate = netRevenuePrice - plateCost
  const weeklyGrossProfit = contributionPerPlate * product.weekly_sold_qty
  const trueNetProfit = weeklyGrossProfit - wasteLossDkk

  // Suggested menu price to hit an ideal 30% food cost target
  const recommendedNetPrice = plateCost / 0.3
  const recommendedGrossPrice =
    Math.ceil((includeMoms ? recommendedNetPrice * 1.25 : recommendedNetPrice) / 5) * 5

  // Menu Engineering Matrix Classification
  const isHighMargin = foodCostPct <= 32
  const isHighPopularity = product.weekly_sold_qty >= avgWeeklySold

  let badge = {
    label: lang === 'da' ? '🐕 Lav Margin (Gennemgå)' : '🐕 Dog (Review)',
    color: 'bg-slate-800 text-slate-300 border-slate-700',
  }
  if (isHighMargin && isHighPopularity) {
    badge = {
      label: lang === 'da' ? '⭐ Stjerne (Topvinder)' : '⭐ Star (Top Winner)',
      color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    }
  } else if (!isHighMargin && isHighPopularity) {
    badge = {
      label: lang === 'da' ? '🐴 Arbejdshest (Hæv Pris)' : '🐴 Plowhorse (Raise Price)',
      color: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    }
  } else if (isHighMargin && !isHighPopularity) {
    badge = {
      label: lang === 'da' ? '🧩 Puslespil (Fremhæv)' : '🧩 Puzzle (Promote More)',
      color: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    }
  }

  const dishIcon = suggestIconForText(product.dish_name, '🍽️')

  return (
    <div className={`${UI.card} p-5 sm:p-6 flex flex-col justify-between space-y-5 print-card`}>
      <div className="space-y-3">
        {/* Matrix Tag & Delete */}
        <div className="flex justify-between items-start gap-2">
          <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${badge.color}`}>
            {badge.label}
          </span>
          <button
            type="button"
            onClick={() => onDelete(product.id)}
            className={`${UI.btnDelete} px-2 py-1 no-print`}
          >
            ✕
          </button>
        </div>

        <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2 min-w-0">
          <span className="shrink-0 select-none">{dishIcon}</span>
          <span className="truncate">{product.dish_name}</span>
        </h3>

        {/* Price, Net Revenue & Food Cost % */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
          <div className={`${UI.subPanel} p-2.5`}>
            <p className="text-slate-400">{lang === 'da' ? 'Menupris' : 'Menu Price'}</p>
            <p className="text-sm font-bold text-white mt-0.5">{grossMenuPrice} DKK</p>
            {includeMoms && (
              <p className="text-[10px] text-slate-500">
                Ex. Moms: {netRevenuePrice.toFixed(0)}
              </p>
            )}
          </div>

          <div className={`${UI.subPanel} p-2.5`}>
            <p className="text-slate-400">{lang === 'da' ? 'Råvare %' : 'Food Cost'}</p>
            <p
              className={`text-sm font-extrabold mt-0.5 ${
                isHighMargin ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {foodCostPct}%
            </p>
            <p className="text-[10px] text-slate-500">
              {lang === 'da' ? 'Mål: ≤30%' : 'Target: ≤30%'}
            </p>
          </div>

          <div className={`${UI.subPanel} p-2.5`}>
            <p className="text-slate-400">{lang === 'da' ? 'Dækningsb.' : 'Plate Profit'}</p>
            <p className="text-sm font-bold text-emerald-400 mt-0.5">
              +{contributionPerPlate.toFixed(0)} DKK
            </p>
            <p className="text-[10px] text-slate-500">
              {lang === 'da' ? 'Pris:' : 'Cost:'} {plateCost} DKK
            </p>
          </div>
        </div>

        {/* Smart Price Recommendation if Food Cost > 32% */}
        {!isHighMargin && (
          <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200">
            💡 <span className="font-bold">{lang === 'da' ? 'Pris-tip:' : 'Margin Tip:'}</span>{' '}
            {lang === 'da' ? 'Hæv prisen til' : 'Raise price to'}{' '}
            <span className="font-extrabold text-white">{recommendedGrossPrice} DKK</span>{' '}
            {lang === 'da' ? 'for at ramme 30% råvareprocent.' : 'to hit a 30% food cost.'}
          </div>
        )}
      </div>

      {/* Weekly Bottom-Line Impact */}
      <div className="pt-4 border-t border-slate-800 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-400">
            {lang === 'da'
              ? `Ugentlig Brutto (${product.weekly_sold_qty} solgt)`
              : `Weekly Gross (${product.weekly_sold_qty} sold)`}
          </span>
          <span className="font-bold text-white">
            {Math.round(weeklyGrossProfit).toLocaleString('da-DK')} DKK
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">
            {lang === 'da' ? 'Koblet spild' : 'Linked Waste'}{' '}
            {product.linked_item_name ? `(${product.linked_item_name})` : ''}
          </span>
          <span className="font-bold text-rose-400">-{wasteLossDkk.toFixed(0)} DKK</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-800/80 text-base">
          <span className="font-bold text-slate-200">
            {lang === 'da' ? 'Reelt Ugeoverskud' : 'True Weekly Profit'}
          </span>
          <span className="font-extrabold text-emerald-400">
            {Math.round(trueNetProfit).toLocaleString('da-DK')} DKK
          </span>
        </div>
      </div>
    </div>
  )
}
