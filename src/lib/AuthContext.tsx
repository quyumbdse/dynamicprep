'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase'
import {
  registerOwnerAndRestaurant,
  type RegisterOwnerInput,
} from '@/lib/restaurantAuthService'
import type { AppRole } from '@/lib/permissions'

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

      // Check if email matches an assigned branch manager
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
      if (typeof window !== 'undefined') {
        const savedPinRole = sessionStorage.getItem('dp_unlocked_role') as AppRole | null
        if (savedPinRole === 'owner' || savedPinRole === 'branch_manager') {
          setRole(savedPinRole)
          setUserEmail(savedPinRole === 'owner' ? 'Owner (PIN)' : 'Branch Manager (PIN)')
          setLoading(false)
          return
        }
      }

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
      } else if (
        typeof window !== 'undefined' &&
        !sessionStorage.getItem('dp_unlocked_role')
      ) {
        setRole('guest_kitchen')
        setUserEmail(null)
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
      sessionStorage.setItem('dp_unlocked_role', 'owner')
    }

    setRole('owner')
    setUserEmail(input.email.trim().toLowerCase())
    return null
  }

  async function loginWithPin(pin: string, restaurantId: string): Promise<boolean> {
    if (!/^\d{4}$/.test(pin)) return false

    const { data } = await supabase
      .from('restaurants')
      .select('owner_pin, manager_pin')
      .eq('id', restaurantId)
      .single()

    if (pin === (data?.owner_pin || '1234')) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('dp_unlocked_role', 'owner')
      }
      setRole('owner')
      setUserEmail('Owner (PIN)')
      return true
    }

    if (pin === (data?.manager_pin || '5678')) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('dp_unlocked_role', 'branch_manager')
      }
      setRole('branch_manager')
      setUserEmail('Branch Manager (PIN)')
      return true
    }

    return false
  }

  async function logout(keepLocation = true) {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('dp_unlocked_role')
      sessionStorage.removeItem('dp_owner_unlocked')
      if (!keepLocation) {
        localStorage.removeItem('dp_active_restaurant_id')
      }
    }
    await supabase.auth.signOut()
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
