export const CATEGORY_ICONS: Record<string, string> = {
  'Protein & Seafood': '🥩',
  'Produce & Herbs': '🥬',
  'Dairy & Eggs': '🥛',
  'Dry Goods & Grains': '🌾',
  'Sauces & Oils': '🫒',
  'Bakery & Pastry': '🥖',
  'Beverages & Bar': '🍷',
  'Kitchen Staples': '🧂',
}

export const UNIT_ICONS: Record<string, string> = {
  kg: '⚖️',
  g: '⚖️',
  liters: '💧',
  L: '💧',
  ml: '💧',
  pcs: '🔢',
  trays: '🍱',
  bunch: '🌿',
  box: '📦',
}

export const RECIPE_ICON_POOL = [
  '🍲', '🥖', '🥗', '🥩', '🐟', '🍝', '🍰', '🍨',
  '🥣', '🫙', '🧈', '🍋', '🧄', '🍄', '🌿', '🍯',
] as const

export const CATEGORY_ICON_POOL = [
  '🥩', '🥬', '🥛', '🌾', '🫒', '🥖', '🍷', '🧂',
  '🐟', '🧀', '🥚', '🍄', '🍫', '☕', '❄️', '📦',
] as const

export const RECIPE_ICON_SUGGESTIONS: Record<string, { en: string[]; da: string[] }> = {
  '🍲': { en: ['Veal Jus / Demi-Glace', 'Chicken Stock', 'Fish Fumet'], da: ['Kalveglace / Demi-Glace', 'Hønsefond', 'Fiskefond'] },
  '🥖': { en: ['Sourdough Bread', 'Sourdough Starter', 'Brioche Dough'], da: ['Surdejsbrød', 'Surdej', 'Briochedej'] },
  '🥗': { en: ['Herb Emulsion', 'Green Oil', 'Tarragon Mayo'], da: ['Urteemulsion', 'Grøn Olie', 'Estragonmayo'] },
  '🥩': { en: ['Cured Beef', 'Braised Short Rib', 'Meat Marinade'], da: ['Rimmet Okse', 'Braiceret Spidsbryst', 'Kødmarinade'] },
  '🐟': { en: ['Cured Salmon', 'Gravad Lax', 'Pickled Herring'], da: ['Rimmet Laks', 'Gravad Laks', 'Marineret Sild'] },
  '🍝': { en: ['Fresh Egg Pasta', 'Ravioli Dough'], da: ['Frisk Æggepasta', 'Raviolidej'] },
  '🍰': { en: ['Vanilla Crème Anglaise', 'Pastry Cream'], da: ['Vaniljecreme', 'Kagecreme'] },
  '🍨': { en: ['Vanilla Ice Cream', 'Sea Buckthorn Sorbet'], da: ['Vaniljeis', 'Havtornsorbet'] },
  '🥣': { en: ['Hollandaise Base', 'Bearnaise Reduction'], da: ['Hollandaisebase', 'Bearnaise-essens'] },
  '🫙': { en: ['Pickled Red Onions', 'Fermented Chili', 'Pickled Cucumber'], da: ['Syltede Rødløg', 'Fermenteret Chili', 'Syltet Agurk'] },
  '🧈': { en: ['Brown Butter (Beurre Noisette)', 'Herb Compound Butter'], da: ['Brunet Smør', 'Kryddersmør'] },
  '🍋': { en: ['Preserved Lemons', 'Citrus Vinaigrette'], da: ['Saltede Citroner', 'Citrusvinaigrette'] },
  '🧄': { en: ['Black Garlic Purée', 'Confit Garlic'], da: ['Sort Hvidløgspuré', 'Confiteret Hvidløg'] },
  '🍄': { en: ['Mushroom Duxelles', 'Pickled Chanterelles'], da: ['Svampeduxelles', 'Syltede Kantareller'] },
  '🌿': { en: ['Parsley Oil', 'Dill Oil', 'Basil Pesto'], da: ['Persilleolie', 'Dildolie', 'Basilikumpesto'] },
  '🍯': { en: ['Spiced Honey Glaze', 'Malt Syrup'], da: ['Krydret Honningglace', 'Maltsirup'] },
}

export const CATEGORY_ICON_SUGGESTIONS: Record<string, { en: string; da: string }> = {
  '🥩': { en: 'Protein & Seafood', da: 'Kød & Fisk' },
  '🥬': { en: 'Produce & Herbs', da: 'Grønt & Urter' },
  '🥛': { en: 'Dairy & Eggs', da: 'Mejeri & Æg' },
  '🌾': { en: 'Dry Goods & Grains', da: 'Tørvarer & Korn' },
  '🫒': { en: 'Sauces & Oils', da: 'Saucer & Olier' },
  '🥖': { en: 'Bakery & Pastry', da: 'Bageri & Konditori' },
  '🍷': { en: 'Beverages & Bar', da: 'Drikkevarer & Bar' },
  '🧂': { en: 'Kitchen Staples', da: 'Basisvarer' },
  '🐟': { en: 'Fresh Fish & Shellfish', da: 'Frisk Fisk & Skaldyr' },
  '🧀': { en: 'Artisan Cheeses', da: 'Ost & Specialiteter' },
  '🥚': { en: 'Eggs & Brining', da: 'Æg & Lage' },
  '🍄': { en: 'Foraged & Wild', da: 'Svampe & Vildt' },
  '🍫': { en: 'Chocolate & Dessert', da: 'Chokolade & Dessert' },
  '☕': { en: 'Coffee & Tea', da: 'Kaffe & Te' },
  '❄️': { en: 'Frozen Goods', da: 'Frostvarer' },
  '📦': { en: 'Packaging & Supplies', da: 'Emballage & Forbrug' },
}

export const EXTRA_ICON_SUGGESTIONS: Array<{ icon: string; en: string; da: string }> = [
  { icon: '🥟', en: 'Dumplings & Gyoza', da: 'Dumplings & Gyoza' },
  { icon: '🌮', en: 'Tacos & Tortillas', da: 'Tacos & Tortillas' },
  { icon: '🍕', en: 'Pizza Dough', da: 'Pizzadej' },
  { icon: '🍣', en: 'Sushi Rice', da: 'Sushiris' },
  { icon: '🥨', en: 'Pretzels & Rolls', da: 'Kringler & Boller' },
  { icon: '🧀', en: 'Cheese Fondue', da: 'Ostefondue' },
  { icon: '🌶️', en: 'Chili Oil & Paste', da: 'Chiliolie & Pasta' },
  { icon: '🥑', en: 'Guacamole & Salsa', da: 'Guacamole & Salsa' },
  { icon: '🥓', en: 'Cured Bacon', da: 'Røget Bacon' },
  { icon: '🍔', en: 'Burger Patty Mix', da: 'Burgerfars' },
  { icon: '🥞', en: 'Crepe Batter', da: 'Pandekagedej' },
  { icon: '🍫', en: 'Chocolate Mousse', da: 'Chokolademousse' },
  { icon: '🥜', en: 'Nut Praline', da: 'Nøddepraline' },
  { icon: '🫒', en: 'Olive Tapenade', da: 'Oliventapenade' },
]
