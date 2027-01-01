'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/context/AuthContext'
import { useLanguage } from '@/lib/context/LanguageContext'
import { FormField } from '@/components/ui/FormField'
import { UI } from '@/lib/core/uiClasses'

export function EmailLoginForm({ onError }: { onError: (msg: string) => void }) {
  const router = useRouter()
  const { loginWithEmail } = useAuth()
  const { lang } = useLanguage()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    onError('')
    setSubmitting(true)
    const err = await loginWithEmail(email, password)
    setSubmitting(false)

    if (err) {
      onError(err)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <form onSubmit={handleEmailSubmit} className="space-y-4">
      <FormField label="Email">
        <input
          type="email"
          required
          placeholder="owner@restaurant.dk"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={UI.input}
        />
      </FormField>

      <FormField label={lang === 'da' ? 'Adgangskode' : 'Password'}>
        <input
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={UI.input}
        />
      </FormField>

      <button type="submit" disabled={submitting} className={`w-full ${UI.btnPrimary}`}>
        {submitting
          ? lang === 'da'
            ? 'Logger ind...'
            : 'Signing in...'
          : lang === 'da'
          ? '✓ Log Ind'
          : '✓ Sign In'}
      </button>
    </form>
  )
}
