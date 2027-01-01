export type Lang = 'en' | 'da'

export const APP_SECTIONS = {
  kitchen: {
    waste: {
      href: '/kitchen/waste',
      icon: '⚖️',
      en: { label: 'Waste Log', short: 'Waste', desc: 'Log kitchen waste in 5 seconds.' },
      da: { label: 'Madspild', short: 'Madspild', desc: 'Log madspild på 5 sekunder.' },
    },
    expiry: {
      href: '/kitchen/expiry',
      icon: '⏰',
      en: { label: 'Expiry Radar', short: 'Radar', desc: 'Spot batches expiring within 48 hours.' },
      da: { label: 'Udløbsradar', short: 'Radar', desc: 'Se partier der udløber inden 48 timer.' },
    },
    prepAndDishes: {
      href: '/kitchen/recipes',
      icon: '📖',
      en: {
        label: 'Cookbook',
        short: 'Cookbook',
        subtitle: 'Prep & Menu Specs',
        desc: '1×–5× house recipe batch scaling, plating photos, and EU 14 allergen specs.',
      },
      da: {
        label: 'Opskriftsbog',
        short: 'Opskriftsbog',
        subtitle: 'Prep & Menukort',
        desc: '1×–5× stamopskrift-skalering, anretningsfotos og EU 14 allergenkort.',
      },
    },
  },
  subModules: {
    houseRecipes: {
      icon: '🍞',
      en: 'House Recipes',
      da: 'Stamopskrifter',
    },
    dishGuide: {
      icon: '🍽️',
      en: 'Dish Guide',
      da: 'Ret-Guide',
    },
  },
  owner: {
    dashboard: {
      href: '/dashboard',
      icon: '📊',
      en: { label: 'Overview', short: 'Overview' },
      da: { label: 'Overblik', short: 'Overblik' },
    },
    margins: {
      href: '/dashboard/products',
      icon: '💰',
      en: { label: 'Dish Margins', short: 'Margins' },
      da: { label: 'Marginer', short: 'Marginer' },
    },
    costs: {
      href: '/dashboard/items',
      icon: '🏷️',
      en: { label: 'Items & Price', short: 'Items & Price' },
      da: { label: 'Varer & Pris', short: 'Varer & Pris' },
    },
    expiry: {
      href: '/kitchen/expiry',
      icon: '⏰',
      en: { label: 'Expiry Radar', short: 'Radar' },
      da: { label: 'Udløbsradar', short: 'Radar' },
    },
  },
} as const
