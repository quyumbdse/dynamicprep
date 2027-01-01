export type PrepFormula = {
  id: string
  name: string
  baseIngredient: string
  defaultWeightKg: number
  shelfLifeDays: number
  marinateHours: string
  storageZone: string
  ratios: { item: string; gramsPerKg: number; unit?: string }[]
  steps: string[]
  isCustom?: boolean
}

export const PRESET_FORMULAS: PrepFormula[] = [
  {
    id: 'herb-chicken',
    name: 'Nordic Herb & Garlic Marinated Chicken',
    baseIngredient: 'Chicken Breast / Thighs',
    defaultWeightKg: 10,
    shelfLifeDays: 3,
    marinateHours: '4–12 hours',
    storageZone: 'Fish / Meat Cooler',
    ratios: [
      { item: 'Rapeseed / Olive Oil', gramsPerKg: 50, unit: 'ml' },
      { item: 'Fine Sea Salt (1.8%)', gramsPerKg: 18 },
      { item: 'Crushed Garlic', gramsPerKg: 25 },
      { item: 'Fresh Rosemary & Thyme (chopped)', gramsPerKg: 15 },
      { item: 'Lemon Zest & Juice', gramsPerKg: 20, unit: 'ml' },
      { item: 'Cracked Black Pepper', gramsPerKg: 5 },
    ],
    steps: [
      'Trim excess fat and score thick chicken pieces evenly.',
      'Whisk oil, salt, garlic, chopped herbs, lemon, and pepper in a gastro tray.',
      'Coat chicken thoroughly, cover tightly with film, and label with date + expiry.',
      'Rest in cooler at max 5°C for 4–12 hours before service.',
    ],
  },
  {
    id: 'shawarma-spiced-chicken',
    name: 'Spiced Yogurt & Sumac Chicken Marinade',
    baseIngredient: 'Boneless Chicken Thighs',
    defaultWeightKg: 12,
    shelfLifeDays: 3,
    marinateHours: '6–24 hours',
    storageZone: 'Fish / Meat Cooler',
    ratios: [
      { item: 'Greek Yogurt (10%)', gramsPerKg: 120 },
      { item: 'Olive Oil', gramsPerKg: 35, unit: 'ml' },
      { item: 'Fine Salt (1.8%)', gramsPerKg: 18 },
      { item: 'Smoked Paprika & Cumin Mix', gramsPerKg: 22 },
      { item: 'Garlic & Ginger Paste', gramsPerKg: 30 },
      { item: 'Sumac & Lemon Juice', gramsPerKg: 25 },
    ],
    steps: [
      'Blend yogurt, oil, spices, garlic-ginger paste, and salt until smooth.',
      'Fold chicken thighs into marinade until every piece is coated.',
      'Store in sealed container in meat cooler (max 5°C).',
    ],
  },
  {
    id: 'cured-salmon-gravad',
    name: 'Copenhagen Dill & Aquavit Cured Salmon',
    baseIngredient: 'Fresh Salmon Side (Pin-boned)',
    defaultWeightKg: 4.5,
    shelfLifeDays: 4,
    marinateHours: '24–36 hours',
    storageZone: 'Fish / Meat Cooler',
    ratios: [
      { item: 'Coarse Sea Salt (3.5%)', gramsPerKg: 35 },
      { item: 'Caster Sugar (3.0%)', gramsPerKg: 30 },
      { item: 'Fresh Dill (roughly chopped)', gramsPerKg: 40 },
      { item: 'Crushed White Pepper & Coriander Seed', gramsPerKg: 6 },
      { item: 'Danish Aquavit / Gin', gramsPerKg: 25, unit: 'ml' },
    ],
    steps: [
      'Remove all pin-bones from salmon fillet and pat dry.',
      'Brush flesh with Aquavit, then pack salt, sugar, spices, and dill evenly.',
      'Wrap tightly in cling film under light press in fish cooler for 24–36h.',
    ],
  },
]
