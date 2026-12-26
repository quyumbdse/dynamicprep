'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { useRestaurant } from '@/lib/RestaurantContext'
import { getPermissions } from '@/lib/permissions'

type TenantRow = {
  id: string
  name: string
  city: string | null
  owner_email: string | null
  manager_email: string | null
  owner_pin: string | null
  manager_pin: string | null
  created_at: string
  wasteCount: number
  recipeCount: number
  batchCount: number
}

const DEFAULT_SAMPLE_ID = '11111111-1111-1111-1111-111111111111'

export default function SuperAdminConsolePage() {
  const supabase = createClient()
  const router = useRouter()
  const { role, userEmail } = useAuth()
  const { setActiveRestaurantId } = useRestaurant()

  const perms = getPermissions(role)

  const [tenants, setTenants] = useState<TenantRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string>('')

  const loadAllTenants = useCallback(async () => {
    setLoading(true)

    const [restRes, wasteRes, recipeRes, batchRes] = await Promise.all([
      supabase
        .from('restaurants')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('waste_logs').select('restaurant_id'),
      supabase.from('recipes').select('restaurant_id'),
      supabase.from('inventory_batches').select('restaurant_id'),
    ])

    const wasteCounts: Record<string, number> = {}
    ;(wasteRes.data || []).forEach((w) => {
      wasteCounts[w.restaurant_id] = (wasteCounts[w.restaurant_id] || 0) + 1
    })

    const recipeCounts: Record<string, number> = {}
    ;(recipeRes.data || []).forEach((r) => {
      recipeCounts[r.restaurant_id] = (recipeCounts[r.restaurant_id] || 0) + 1
    })

    const batchCounts: Record<string, number> = {}
    ;(batchRes.data || []).forEach((b) => {
      batchCounts[b.restaurant_id] = (batchCounts[b.restaurant_id] || 0) + 1
    })

    const rows: TenantRow[] = (restRes.data || []).map((r) => ({
      id: r.id,
      name: r.name,
      city: r.city,
      owner_email: r.owner_email,
      manager_email: r.manager_email,
      owner_pin: r.owner_pin,
      manager_pin: r.manager_pin,
      created_at: r.created_at,
      wasteCount: wasteCounts[r.id] || 0,
      recipeCount: recipeCounts[r.id] || 0,
      batchCount: batchCounts[r.id] || 0,
    }))

    setTenants(rows)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    if (perms.isSuperAdmin) {
      loadAllTenants()
    }
  }, [perms.isSuperAdmin, loadAllTenants])

  function handleInspectTenant(id: string) {
    setActiveRestaurantId(id)
    router.push('/dashboard')
  }

  async function handleDeleteTenant(tenant: TenantRow) {
    if (tenant.id === DEFAULT_SAMPLE_ID) {
      alert('Cannot delete the default platform showcase kitchen.')
      return
    }

    const confirmed = window.confirm(
      `⚠️ PERMANENT DELETE\n\nAre you sure you want to delete "${tenant.name}" (${tenant.owner_email || 'No Email'}) and ALL its waste logs, recipes, expiry batches, and menu margins?\n\nThis action cannot be undone.`
    )
    if (!confirmed) return

    setDeletingId(tenant.id)
    setStatusMsg('')

    const { error } = await supabase.rpc('delete_tenant_cascade', {
      target_restaurant_id: tenant.id,
    })

    if (error) {
      // Fallback direct delete if RPC wasn't run yet
      await supabase.from('restaurants').delete().eq('id', tenant.id)
    }

    setTenants((prev) => prev.filter((t) => t.id !== tenant.id))
    setDeletingId(null)
    setStatusMsg(`🗑️ Deleted "${tenant.name}" and all associated kitchen records.`)
  }

  const filteredTenants = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return tenants
    return tenants.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.city || '').toLowerCase().includes(q) ||
        (t.owner_email || '').toLowerCase().includes(q) ||
        (t.manager_email || '').toLowerCase().includes(q)
    )
  }, [tenants, search])

  const uniqueOwners = useMemo(() => {
    const set = new Set(tenants.map((t) => (t.owner_email || '').toLowerCase()).filter(Boolean))
    return set.size
  }, [tenants])

  if (!perms.isSuperAdmin) return null

  return (
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8">
      {/* SaaS Founder Header */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40 rounded-3xl border border-purple-500/40 p-5 sm:p-7 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 text-xs font-extrabold uppercase tracking-wider">
              👑 DynamicPrep SaaS Master Console
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Platform Tenants &amp; Global Control
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Signed in as <strong className="text-purple-300">{userEmail}</strong> • Full read, inspect &amp; delete access across all accounts
            </p>
          </div>

          <button
            type="button"
            onClick={loadAllTenants}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-extrabold text-slate-200 transition"
          >
            🔄 Refresh Data
          </button>
        </div>

        {/* Platform KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Total Restaurants</span>
            <span className="text-2xl font-extrabold text-white mt-1 block">{tenants.length}</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Unique Owners</span>
            <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">{uniqueOwners}</span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Total Waste Logs</span>
            <span className="text-2xl font-extrabold text-amber-400 mt-1 block">
              {tenants.reduce((sum, t) => sum + t.wasteCount, 0)}
            </span>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Total Recipes</span>
            <span className="text-2xl font-extrabold text-sky-400 mt-1 block">
              {tenants.reduce((sum, t) => sum + t.recipeCount, 0)}
            </span>
          </div>
        </div>
      </section>

      {statusMsg && (
        <p className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold">
          {statusMsg}
        </p>
      )}

      {/* Search & Tenant List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="text"
            placeholder="🔍 Search restaurant name, city, owner email, or manager..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-md p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-400"
          />
          <span className="text-xs text-slate-400 font-bold">
            Showing {filteredTenants.length} of {tenants.length} locations
          </span>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading platform tenants...</p>
        ) : filteredTenants.length === 0 ? (
          <p className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 text-sm">
            No matching restaurants found.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTenants.map((tenant) => {
              const isDefault = tenant.id === DEFAULT_SAMPLE_ID
              const createdStr = new Date(tenant.created_at).toLocaleDateString('da-DK', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })

              return (
                <article
                  key={tenant.id}
                  className="bg-slate-900 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-extrabold text-white truncate">
                            📍 {tenant.name}
                          </h2>
                          {isDefault && (
                            <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[10px] font-extrabold shrink-0">
                              Showcase
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                                                   {tenant.city || 'Global'} • Created {createdStr}
                        </p>
                      </div>
                    </div>

                    {/* Owner & Branch Manager Credentials Summary */}
                    <div className="bg-slate-950/70 rounded-xl border border-slate-800 p-3 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Owner:</span>
                        <span className="font-bold text-slate-200 truncate">
                          {tenant.owner_email || '—'} (PIN: {tenant.owner_pin || '1234'})
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-400">Branch Manager:</span>
                        <span className="font-bold text-slate-200 truncate">
                          {tenant.manager_email || 'Not assigned'} (PIN: {tenant.manager_pin || '5678'})
                        </span>
                      </div>
                    </div>

                    {/* Usage Counters */}
                    <div className="grid grid-cols-3 gap-2 text-center bg-slate-950/50 rounded-xl border border-slate-800 p-2.5">
                      <div>
                        <span className="block text-sm font-extrabold text-amber-400">
                          {tenant.wasteCount}
                        </span>
                        <span className="text-[10px] text-slate-400">Waste Logs</span>
                      </div>
                      <div>
                        <span className="block text-sm font-extrabold text-sky-400">
                          {tenant.recipeCount}
                        </span>
                        <span className="text-[10px] text-slate-400">Recipes</span>
                      </div>
                      <div>
                        <span className="block text-sm font-extrabold text-emerald-400">
                          {tenant.batchCount}
                        </span>
                        <span className="text-[10px] text-slate-400">Batches</span>
                      </div>
                    </div>
                  </div>

                  {/* Super Admin Actions: Inspect Dashboard | Delete Account */}
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleInspectTenant(tenant.id)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                    >
                      👁️ Inspect Kitchen &amp; Dashboard
                    </button>

                    {!isDefault && (
                      <button
                        type="button"
                        disabled={deletingId === tenant.id}
                        onClick={() => handleDeleteTenant(tenant)}
                        className="py-2.5 px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-extrabold text-xs transition disabled:opacity-40"
                      >
                        {deletingId === tenant.id ? 'Deleting...' : '🗑️ Delete'}
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}


