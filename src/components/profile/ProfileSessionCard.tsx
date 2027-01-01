'use client'

import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/context/LanguageContext'
import { useAuth } from '@/lib/context/AuthContext'
import { UI } from '@/lib/core/uiClasses'

export function ProfileSessionCard({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const router = useRouter()
  const { lang } = useLanguage()
  const { logout } = useAuth()

  async function handleLockKitchen() {
    await logout(true)
    router.push('/kitchen/waste')
  }

  async function handleFullSignOut() {
    await logout(false)
    router.push('/')
  }

  return (
    <section
      className={`${UI.cardRound} bg-slate-900/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
    >
      <div>
        <p className="text-xs font-extrabold text-white">
          {lang === 'da' ? 'Enhed & Sikkerhed' : 'Device & Session'}
        </p>
        <p className="text-[11px] text-slate-400">
          {lang === 'da'
            ? 'Afslut leder-tilstand for at beholde denne afdeling på iPad, eller log helt ud.'
            : 'Exit manager mode to keep this branch on the iPad, or sign out completely.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 shrink-0">
        {!isSuperAdmin && (
          <button
            type="button"
            onClick={handleLockKitchen}
            className={`${UI.btnEdit} px-4 py-2.5`}
          >
            🔓 {lang === 'da' ? 'Afslut til Køkken' : 'Exit to Kitchen'}
          </button>
        )}

        <button
          type="button"
          onClick={handleFullSignOut}
          className={`${UI.btnDelete} px-4 py-2.5`}
        >
          🚪 {lang === 'da' ? 'Log Helt Ud' : 'Sign Out'}
        </button>
      </div>
    </section>
  )
}
