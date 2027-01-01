'use client'

import { useLanguage } from '@/lib/context/LanguageContext'

export function LanguageToggle() {
  const { lang, toggleLang } = useLanguage()

  return (
    <div className="inline-flex items-center bg-slate-900 p-0.5 rounded-xl  shrink-0 whitespace-nowrap">
    <button
      type="button"
      onClick={toggleLang}
      title="Switch between Danish and English"
      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-white transition flex items-center gap-1.5 no-print"
    >
      <span>{lang === 'en' ? '🇩🇰 DA' : '🇬🇧 EN'}</span>
    </button>
     
  </div>
  )
}
