'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase'

type Role = 'guest_kitchen' | 'owner'

type AuthContextType = {
  role: Role
  userEmail: string | null
  loading: boolean
  loginWithEmail: (email: string, password: string) => Promise<string | null>
  loginWithPin: (pin: string) => boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  role: 'guest_kitchen',
  userEmail: null,
  loading: true,
  loginWithEmail: async () => null,
  loginWithPin: () => false,
  logout: async () => {},
})

const OWNER_PIN = '1234'

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [role, setRole] = useState<Role>('guest_kitchen')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function checkSession() {
      if (typeof window !== 'undefined' && sessionStorage.getItem('dp_owner_unlocked') === 'true') {
        setRole('owner')
        setUserEmail('Owner (PIN)')
        setLoading(false)
        return
      }

      const { data } = await supabase.auth.getSession()
      if (data.session?.user) {
        setRole('owner')
        setUserEmail(data.session.user.email || 'Owner')
      }
      setLoading(false)
    }

    checkSession()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setRole('owner')
        setUserEmail(session.user.email || 'Owner')
      } else if (typeof window !== 'undefined' && sessionStorage.getItem('dp_owner_unlocked') !== 'true') {
        setRole('guest_kitchen')
        setUserEmail(null)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [supabase])

  async function loginWithEmail(email: string, password: string): Promise<string | null> {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message
    setRole('owner')
    setUserEmail(email)
    return null
  }

  function loginWithPin(pin: string): boolean {
    if (pin === OWNER_PIN) {
      sessionStorage.setItem('dp_owner_unlocked', 'true')
      setRole('owner')
      setUserEmail('Owner (PIN)')
      return true
    }
    return false
  }

  async function logout() {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('dp_owner_unlocked')
    }
    await supabase.auth.signOut()
    setRole('guest_kitchen')
    setUserEmail(null)
  }

  return (
    <AuthContext.Provider value={{ role, userEmail, loading, loginWithEmail, loginWithPin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
