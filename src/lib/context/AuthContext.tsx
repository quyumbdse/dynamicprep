'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/core/supabase'
import {
  registerOwnerAndRestaurant,
  type RegisterOwnerInput,
} from '@/lib/services/restaurantAuthService'
import type { AppRole } from '@/lib/core/permissions'

const SUPER_ADMIN_EMAILS = ['admin@dynamicprep.dk', 'founder@dynamicprep.dk']

type AuthContextType = {
  role: AppRole
  userEmail: string | null
  loading: boolean
  loginWithEmail: (email: string, password: string) => Promise<string | null>
  registerOwner: (input: RegisterOwnerInput) => Promise<string | null>
  loginWithPin: (pin: string, restaurantId: string) => Promise<boolean>
  logout: (keepLocation?: boolean) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  role: 'guest_kitchen',
  userEmail: null,
  loading: true,
  loginWithEmail: async () => null,
  registerOwner: async () => null,
  loginWithPin: async () => false,
  logout: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [role, setRole] = useState<AppRole>('guest_kitchen')
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const resolveEmailRole = useCallback(
    async (email: string): Promise<AppRole> => {
      const clean = email.trim().toLowerCase()
      if (SUPER_ADMIN_EMAILS.includes(clean)) {
        return 'super_admin'
      }

      const { data: mgrBranch } = await supabase
        .from('restaurants')
        .select('id')
        .ilike('manager_email', clean)
        .limit(1)
        .maybeSingle()

      if (mgrBranch) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('dp_active_restaurant_id', mgrBranch.id)
        }
        return 'branch_manager'
      }

      return 'owner'
    },
    [supabase]
  )

  useEffect(() => {
    async function checkSession() {
      // 1. Check active server-signed PIN session cookie via /api/auth/pin
      try {
        const pinRes = await fetch('/api/auth/pin', { method: 'GET' })
        if (pinRes.ok) {
          const pinData = await pinRes.json()
          if (pinData.role === 'owner' || pinData.role === 'branch_manager') {
            setRole(pinData.role)
            setUserEmail(pinData.role === 'owner' ? 'Owner (PIN)' : 'Branch Manager (PIN)')
            setLoading(false)
            return
          }
        }
      } catch {
        // Ignore network errors and fall back to Supabase Auth session
      }

      // 2. Check Supabase Email/Password Auth session
      const { data } = await supabase.auth.getSession()
      if (data.session?.user?.email) {
        const email = data.session.user.email
        const resolved = await resolveEmailRole(email)
        setRole(resolved)
        setUserEmail(email)
      }
      setLoading(false)
    }

    checkSession()

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user?.email) {
        const email = session.user.email
        const resolved = await resolveEmailRole(email)
        setRole(resolved)
        setUserEmail(email)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [supabase, resolveEmailRole])

  async function loginWithEmail(email: string, password: string): Promise<string | null> {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message

    const resolved = await resolveEmailRole(email)
    setRole(resolved)
    setUserEmail(email.trim().toLowerCase())
    return null
  }

  async function registerOwner(input: RegisterOwnerInput): Promise<string | null> {
    const { error, restaurantId } = await registerOwnerAndRestaurant(input)
    if (error) return error

    if (restaurantId && typeof window !== 'undefined') {
      localStorage.setItem('dp_active_restaurant_id', restaurantId)
    }

    setRole('owner')
    setUserEmail(input.email.trim().toLowerCase())
    return null
  }

  async function loginWithPin(pin: string, restaurantId: string): Promise<boolean> {
    if (!/^\d{4}$/.test(pin) || !restaurantId) return false

    const res = await fetch('/api/auth/pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, restaurantId }),
    })

    if (!res.ok) return false

    const data = await res.json()
    if (data.role === 'owner' || data.role === 'branch_manager') {
      setRole(data.role)
      setUserEmail(data.role === 'owner' ? 'Owner (PIN)' : 'Branch Manager (PIN)')
      return true
    }

    return false
  }

    async function logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('dp_active_restaurant_id')
      sessionStorage.clear()
    }
    await Promise.all([
      fetch('/api/auth/pin', { method: 'DELETE' }),
      supabase.auth.signOut(),
    ])
    setRole('guest_kitchen')
    setUserEmail(null)
  }


  return (
    <AuthContext.Provider
      value={{ role, userEmail, loading, loginWithEmail, registerOwner, loginWithPin, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
