'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export type Lang = 'en' | 'da'

const translations = {
  en: {
    // Navigation & Common
    dashboard: 'Dashboard',
    wasteLog: 'Waste Log',
    expiryRadar: 'Expiry Radar',
    itemsAndPrices: 'Items & Prices',
    dishMargins: 'Dish Margins',
    save: 'Save',
    cancel: 'Cancel',

    // Kitchen Waste Page
    kitchenWasteTitle: 'Kitchen Waste Log',
    kitchenWasteSub: 'Tap an item to log food waste in 5 seconds',
    selectItem: '1. Select Item',
    selectQty: '2. Quantity',
    selectReason: '3. Reason',
    overPrep: 'Over-Prepped',
    expired: 'Expired / Spoiled',
    kitchenMistake: 'Kitchen Mistake',
    saveWasteBtn: 'SAVE WASTE',

    // Expiry Radar Page
    expirySub: 'Kitchen Command • Live Expiry Radar & Dagens Ret Generator',
    rescued: 'Rescued',
    priorityBatch: '#1 Priority Batch',
    atRisk: 'DKK at risk',
    dagensRetTitle: 'Smart Dagens Ret (Daily Special) Idea',
    featureSpecial: 'Feature as Tonight’s Special',
    batchUsed: 'Batch Used',
    activeBatches: 'Active Kitchen Batches',

    // Owner Dashboard
    execTitle: 'Executive Kitchen Intelligence',
    totalWasteLoss: 'Total Waste Loss',
    overPrepLoss: 'Over-Prep Loss',
    smartPrepSavings: 'Smart Prep Savings',
    topCostlyItems: 'Top Costly Waste Items',
    tomorrowPrepBoard: "Tomorrow's Smart Prep Board",
    printPrepList: 'Print Prep List',
    exportCsv: 'Export CSV',
  },
  da: {
    // Navigation & Common
    dashboard: 'Overblik',
    wasteLog: 'Madspild Log',
    expiryRadar: 'Udløbsradar',
    itemsAndPrices: 'Varer & Priser',
    dishMargins: 'Dækningsbidrag',
    save: 'Gem',
    cancel: 'Annuller',

    // Kitchen Waste Page
    kitchenWasteTitle: 'Registrer Madspild',
    kitchenWasteSub: 'Tryk på en vare for at logge spild på 5 sekunder',
    selectItem: '1. Vælg Vare',
    selectQty: '2. Mængde',
    selectReason: '3. Årsag',
    overPrep: 'Overproduktion (Prep)',
    expired: 'Udløbet / Fordærvet',
    kitchenMistake: 'Køkkenfejl / Tabt',
    saveWasteBtn: 'GEM MADSPILD',

    // Expiry Radar Page
    expirySub: 'Køkkenstyring • Live Udløbsradar & Dagens Ret Generator',
    rescued: 'Reddet',
    priorityBatch: '#1 Prioritets-parti',
    atRisk: 'DKK i risiko',
    dagensRetTitle: 'Smart Dagens Ret Forslag',
    featureSpecial: 'Sæt på som Dagens Ret i aften',
    batchUsed: 'Parti Brugt',
    activeBatches: 'Aktive Varer på Køl',

    // Owner Dashboard
    execTitle: 'Køkkenøkonomi & Smart Prep',
    totalWasteLoss: 'Samlet Madspildstab',
    overPrepLoss: 'Tab ved Overproduktion',
    smartPrepSavings: 'Forventet Prep-besparelse',
    topCostlyItems: 'Dyreste Spildvarer',
    tomorrowPrepBoard: 'Morgendagens Smart Prep-liste',
    printPrepList: 'Print Prep-liste',
    exportCsv: 'Eksporter CSV',
  },
}

type TranslationKeys = typeof translations.en

const LanguageContext = createContext<{
  lang: Lang
  toggleLang: () => void
  t: TranslationKeys
}>({
  lang: 'en',
  toggleLang: () => {},
  t: translations.en,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en')

  useEffect(() => {
    const saved = localStorage.getItem('dynamicprep_lang') as Lang | null
    if (saved === 'da' || saved === 'en') setLang(saved)
  }, [])

  function toggleLang() {
    const next: Lang = lang === 'en' ? 'da' : 'en'
    setLang(next)
    localStorage.setItem('dynamicprep_lang', next)
  }

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
