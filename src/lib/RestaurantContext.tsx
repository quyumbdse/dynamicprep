'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase'

export type Restaurant = {
  id: string
  name: string
  city?: string
  owner_email?: string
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
  name: 'Copenhagen Bistro',
  city: 'København K',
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
  const [restaurants, setRestaurants] = useState<Restaurant[]>([DEFAULT_RESTAURANT])
  const [activeId, setActiveId] = useState<string>(DEFAULT_RESTAURANT.id)
  const [loading, setLoading] = useState(true)

  const loadRestaurants = useCallback(async () => {
    setLoading(true)
    const savedId =
      typeof window !== 'undefined' ? localStorage.getItem('dp_active_restaurant_id') : null

    const { data } = await supabase
      .from('restaurants')
      .select('id, name, city, owner_email')
      .order('created_at', { ascending: true })

    if (data && data.length > 0) {
      setRestaurants(data)
      const validSaved = data.find((r) => r.id === savedId)
      setActiveId(validSaved ? validSaved.id : data[0].id)
    } else if (savedId) {
      setActiveId(savedId)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadRestaurants()
  }, [loadRestaurants])

  function setActiveRestaurantId(id: string) {
    setActiveId(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem('dp_active_restaurant_id', id)
    }
  }

  async function addRestaurant(name: string, city = 'København') {
    const clean = name.trim()
    if (!clean) return
    const { data } = await supabase
      .from('restaurants')
      .insert({
        name: clean,
        city,
        owner_email: 'owner@restaurant.dk',
      })
      .select('id, name, city, owner_email')
      .single()

    if (data) {
      setRestaurants((prev) => [...prev, data])
      setActiveRestaurantId(data.id)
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
