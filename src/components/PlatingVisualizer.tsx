'use client'

export function PlatingVisualizer({
  dishName,
  ingredients,
  lang = 'en',
}: {
  dishName: string
  ingredients: string
  lang?: 'en' | 'da'
}) {
  const text = `${dishName} ${ingredients}`.toLowerCase()

  const hasSalmon = text.includes('salmon') || text.includes('laks') || text.includes('fish')
  const hasMeat = text.includes('beef') || text.includes('steak') || text.includes('tenderloin') || text.includes('chicken')
  const hasPotato = text.includes('potato') || text.includes('kartof')
  const hasCarrot = text.includes('carrot') || text.includes('gulerod')
  const hasSauce = text.includes('sauce') || text.includes('velout') || text.includes('bearnaise') || text.includes('jus') || text.includes('cream')

  const proteinLabel = hasSalmon ? 'Salmon Fillet' : hasMeat ? 'Main Protein' : 'Main Element'
  const proteinColor = hasSalmon ? '#fb7185' : hasMeat ? '#b45309' : '#34d399'

  return (
    <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">
          🎯 {lang === 'da' ? 'Live Anretnings-skitse (Pass View)' : 'Live Plating Blueprint (Pass View)'}
        </span>
        <span className="text-[10px] text-slate-400">Top-Down Guide</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Interactive SVG Stoneware Plate */}
        <svg viewBox="0 0 220 220" className="w-40 h-40 shrink-0">
          {/* Outer Rim & Inner Plate */}
          <circle cx="110" cy="110" r="102" fill="#0f172a" stroke="#334155" strokeWidth="3" />
          <circle cx="110" cy="110" r="82" fill="#1e293b" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

          {/* 1. Sauce Base Pool */}
          {hasSauce && (
            <ellipse cx="102" cy="108" rx="46" ry="34" fill="#10b981" fillOpacity="0.22" stroke="#10b981" strokeWidth="1.5" />
          )}

          {/* 2. Potatoes (3-point cluster at bottom-left) */}
          {hasPotato && (
            <g>
              <circle cx="72" cy="132" r="13" fill="#eab308" fillOpacity="0.85" />
              <circle cx="94" cy="146" r="12" fill="#ca8a04" fillOpacity="0.9" />
              <circle cx="66" cy="154" r="11" fill="#facc15" fillOpacity="0.8" />
            </g>
          )}

          {/* 3. Glazed Carrots (bias-cut diagonal spears) */}
          {hasCarrot && (
            <g>
              <rect x="115" y="124" width="44" height="11" rx="5.5" transform="rotate(-28 115 124)" fill="#f97316" />
              <rect x="126" y="138" width="38" height="10" rx="5" transform="rotate(-22 126 138)" fill="#fb923c" />
            </g>
          )}

          {/* 4. Main Protein Anchor (Salmon / Meat) */}
          <rect
            x="78"
            y="68"
            width="76"
            height="34"
            rx="10"
            transform="rotate(-14 78 68)"
            fill={proteinColor}
            stroke="#fff"
            strokeWidth="1.5"
          />

          {/* Micro-herb garnish dots */}
          <circle cx="105" cy="78" r="3" fill="#34d399" />
          <circle cx="122" cy="84" r="2.5" fill="#34d399" />
          <circle cx="136" cy="118" r="2.5" fill="#10b981" />
        </svg>

        {/* Color Legend for Line Cooks */}
        <div className="space-y-1.5 text-xs w-full">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: proteinColor }} />
            <span className="text-slate-200 font-bold">1. {proteinLabel} (2 o&apos;clock angle)</span>
          </div>
          {hasPotato && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-400 shrink-0" />
              <span className="text-slate-300">2. Roasted Potatoes (7 o&apos;clock cluster)</span>
            </div>
          )}
          {hasCarrot && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-orange-500 shrink-0" />
              <span className="text-slate-300">3. Glazed Carrots (4 o&apos;clock height)</span>
            </div>
          )}
          {hasSauce && (
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400/50 border border-emerald-400 shrink-0" />
              <span className="text-slate-300">4. Sauce Pool &amp; Herb Oil Drops</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
