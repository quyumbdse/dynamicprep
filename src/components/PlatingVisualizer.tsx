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
    <div className="w-full p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
          🎯 {lang === 'da' ? 'Live Anretnings-skitse' : 'Live Plating Blueprint'}
        </span>
        <span className="text-[11px] text-slate-400">Full Plate View</span>
      </div>

      {/* Full-Width Responsive Stoneware Plate */}
      <div className="w-full flex justify-center py-2">
        <svg viewBox="0 0 220 220" className="w-full max-w-[320px] h-auto aspect-square">
          <circle cx="110" cy="110" r="104" fill="#0f172a" stroke="#334155" strokeWidth="3" />
          <circle cx="110" cy="110" r="84" fill="#1e293b" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

          {hasSauce && (
            <ellipse cx="102" cy="108" rx="48" ry="35" fill="#10b981" fillOpacity="0.22" stroke="#10b981" strokeWidth="1.5" />
          )}

          {hasPotato && (
            <g>
              <circle cx="72" cy="132" r="14" fill="#eab308" fillOpacity="0.85" />
              <circle cx="95" cy="147" r="13" fill="#ca8a04" fillOpacity="0.9" />
              <circle cx="65" cy="155" r="12" fill="#facc15" fillOpacity="0.8" />
            </g>
          )}

          {hasCarrot && (
            <g>
              <rect x="115" y="124" width="46" height="12" rx="6" transform="rotate(-28 115 124)" fill="#f97316" />
              <rect x="126" y="139" width="40" height="11" rx="5.5" transform="rotate(-22 126 139)" fill="#fb923c" />
            </g>
          )}

          <rect
            x="76"
            y="66"
            width="80"
            height="36"
            rx="10"
            transform="rotate(-14 76 66)"
            fill={proteinColor}
            stroke="#fff"
            strokeWidth="1.5"
          />

          <circle cx="105" cy="78" r="3.5" fill="#34d399" />
          <circle cx="122" cy="84" r="3" fill="#34d399" />
          <circle cx="136" cy="118" r="3" fill="#10b981" />
        </svg>
      </div>

      {/* Full-Width 2-Column Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: proteinColor }} />
          <span className="text-slate-200 font-bold">1. {proteinLabel} (2 o&apos;clock)</span>
        </div>
        {hasPotato && (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-yellow-400 shrink-0" />
            <span className="text-slate-300">2. Potatoes (7 o&apos;clock)</span>
          </div>
        )}
        {hasCarrot && (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-orange-500 shrink-0" />
            <span className="text-slate-300">3. Carrots (4 o&apos;clock)</span>
          </div>
        )}
        {hasSauce && (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400/50 border border-emerald-400 shrink-0" />
            <span className="text-slate-300">4. Sauce Pool &amp; Oil</span>
          </div>
        )}
      </div>
    </div>
  )
}
