'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { getPermissions } from '@/lib/permissions'

export type Restaurant = {
  id: string
  name: string
  city?: string
  owner_email?: string
  manager_email?: string
}

type RestaurantContextType = {
  restaurants: Restaurant[]
  activeRestaurant: Restaurant
  setActiveRestaurantId: (id: string) => void
  addRestaurant: (name: string, city?: string) => Promise<void>
  loading: boolean
}

const DEFAULT_RESTAURANT: Restaurant = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Kitchen Floor Live',
  city: 'Global',
  owner_email: 'owner@restaurant.dk',
}

const RestaurantContext = createContext<RestaurantContextType>({
  restaurants: [DEFAULT_RESTAURANT],
  activeRestaurant: DEFAULT_RESTAURANT,
  setActiveRestaurantId: () => {},
  addRestaurant: async () => {},
  loading: true,
})

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const { userEmail, role } = useAuth()
  const perms = getPermissions(role)

  const [restaurants, setRestaurants] = useState<Restaurant[]>([DEFAULT_RESTAURANT])
  const [activeId, setActiveId] = useState<string>(DEFAULT_RESTAURANT.id)
  const [loading, setLoading] = useState(true)

  const loadRestaurants = useCallback(async () => {
    setLoading(true)
    const savedId =
      typeof window !== 'undefined' ? localStorage.getItem('dp_active_restaurant_id') : null

    const { data: sessionData } = await supabase.auth.getSession()
    const authEmail = sessionData.session?.user?.email?.toLowerCase()

    // 1. SaaS Super Admin: Load ALL restaurants across the entire platform
    if (perms.isSuperAdmin) {
      const { data } = await supabase
        .from('restaurants')
        .select('id, name, city, owner_email, manager_email')
        .order('created_at', { ascending: true })

      if (data && data.length > 0) {
        setRestaurants(data)
        const validSaved = data.find((r) => r.id === savedId)
        const nextId = validSaved ? validSaved.id : data[0].id
        setActiveId(nextId)
        if (typeof window !== 'undefined') {
          localStorage.setItem('dp_active_restaurant_id', nextId)
        }
      }
      setLoading(false)
      return
    }

    // 2. Logged-in Owner (Email): Load ONLY branches owned by this email
    if (role === 'owner' && authEmail) {
      const { data } = await supabase
        .from('restaurants')
        .select('id, name, city, owner_email, manager_email')
        .eq('owner_email', authEmail)
        .order('created_at', { ascending: true })

      if (data && data.length > 0) {
        setRestaurants(data)
        const validSaved = data.find((r) => r.id === savedId)
        const nextId = validSaved ? validSaved.id : data[0].id
        setActiveId(nextId)
        if (typeof window !== 'undefined') {
          localStorage.setItem('dp_active_restaurant_id', nextId)
        }
      } else {
        setRestaurants([])
      }
      setLoading(false)
      return
    }

    // 3. Branch Manager OR Kitchen iPad: Lock strictly to the single assigned branch
    const targetId = savedId || DEFAULT_RESTAURANT.id
    const { data: singleRest } = await supabase
      .from('restaurants')
      .select('id, name, city, owner_email, manager_email')
      .eq('id', targetId)
      .single()

    if (singleRest) {
      setRestaurants([singleRest])
      setActiveId(singleRest.id)
    } else {
      setRestaurants([DEFAULT_RESTAURANT])
      setActiveId(DEFAULT_RESTAURANT.id)
    }
    setLoading(false)
  }, [supabase, role, perms.isSuperAdmin])

  useEffect(() => {
    loadRestaurants()
  }, [loadRestaurants, userEmail, role])

  function setActiveRestaurantId(id: string) {
    if (!perms.isSuperAdmin && !restaurants.some((r) => r.id === id)) return
    setActiveId(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem('dp_active_restaurant_id', id)
    }
  }

  async function addRestaurant(name: string, city = 'København') {
    const clean = name.trim()
    if (!clean || !perms.canCreateBranch) return

    const { data: sessionData } = await supabase.auth.getSession()
    const authEmail = sessionData.session?.user?.email?.toLowerCase()
    if (!authEmail) return

    const { data } = await supabase
      .from('restaurants')
      .insert({
        name: clean,
        city,
        owner_email: authEmail,
      })
      .select('id, name, city, owner_email, manager_email')
      .single()

    if (data) {
      setRestaurants((prev) => [...prev, data])
      setActiveId(data.id)
      if (typeof window !== 'undefined') {
        localStorage.setItem('dp_active_restaurant_id', data.id)
      }
    }
  }

  const activeRestaurant =
    restaurants.find((r) => r.id === activeId) || restaurants[0] || DEFAULT_RESTAURANT

  return (
    <RestaurantContext.Provider
      value={{ restaurants, activeRestaurant, setActiveRestaurantId, addRestaurant, loading }}
    >
      {children}
    </RestaurantContext.Provider>
  )
}

export function useRestaurant() {
  return useContext(RestaurantContext)
}
