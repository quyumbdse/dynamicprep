'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/context/AuthContext'
import { useRestaurant } from '@/lib/context/RestaurantContext'
import { getPermissions } from '@/lib/core/permissions'
import {
  fetchAllPlatformTenants,
  deletePlatformTenant,
  DEFAULT_SAMPLE_TENANT_ID,
  type TenantRow,
} from '@/lib/services/adminService'
import { TenantCard } from '@/components/admin'
import { UI } from '@/lib/core/uiClasses'

export default function SuperAdminConsolePage() {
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
    const rows = await fetchAllPlatformTenants()
    setTenants(rows)
    setLoading(false)
  }, [])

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
    if (tenant.id === DEFAULT_SAMPLE_TENANT_ID) {
      alert('Cannot delete the default platform showcase kitchen.')
      return
    }

    const confirmed = window.confirm(
      `⚠️ PERMANENT DELETE\n\nAre you sure you want to delete "${tenant.name}" (${tenant.owner_email || 'No Email'}) and ALL its waste logs, recipes, expiry batches, and menu margins?\n\nThis action cannot be undone.`
    )
    if (!confirmed) return

    setDeletingId(tenant.id)
    setStatusMsg('')
    await deletePlatformTenant(tenant.id)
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
    <main className="max-w-6xl mx-auto px-3.5 pt-6 sm:px-6 md:px-8 space-y-6 sm:space-y-8 pb-8">
      {/* SaaS Founder Header */}
      <section
        className={`${UI.cardRound} bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/40 border-purple-500/40 p-5 sm:p-7 shadow-2xl space-y-4`}
      >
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

          <button type="button" onClick={loadAllTenants} className={`${UI.btnGhost} px-4 py-2`}>
            🔄 Refresh Data
          </button>
        </div>

        {/* Platform KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className={`${UI.subPanel} p-4`}>
            <span className="text-xs text-slate-400 block">Total Restaurants</span>
            <span className="text-2xl font-extrabold text-white mt-1 block">{tenants.length}</span>
          </div>
          <div className={`${UI.subPanel} p-4`}>
            <span className="text-xs text-slate-400 block">Unique Owners</span>
            <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">{uniqueOwners}</span>
          </div>
          <div className={`${UI.subPanel} p-4`}>
            <span className="text-xs text-slate-400 block">Total Waste Logs</span>
            <span className="text-2xl font-extrabold text-amber-400 mt-1 block">
              {tenants.reduce((sum, t) => sum + t.wasteCount, 0)}
            </span>
          </div>
          <div className={`${UI.subPanel} p-4`}>
            <span className="text-xs text-slate-400 block">Total Recipes</span>
            <span className="text-2xl font-extrabold text-sky-400 mt-1 block">
              {tenants.reduce((sum, t) => sum + t.recipeCount, 0)}
            </span>
          </div>
        </div>
      </section>

      {statusMsg && <p className={UI.bannerError}>{statusMsg}</p>}

      {/* Search & Tenant List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <input
            type="text"
            placeholder="🔍 Search restaurant name, city, owner email, or manager..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${UI.input} bg-slate-900 border-slate-800 sm:max-w-md`}
          />
          <span className="text-xs text-slate-400 font-bold">
            Showing {filteredTenants.length} of {tenants.length} locations
          </span>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading platform tenants...</p>
        ) : filteredTenants.length === 0 ? (
          <div className={`${UI.card} p-6 text-slate-400 text-xs sm:text-sm`}>
            No matching restaurants found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTenants.map((tenant) => (
              <TenantCard
                key={tenant.id}
                tenant={tenant}
                deleting={deletingId === tenant.id}
                onInspect={handleInspectTenant}
                onDelete={handleDeleteTenant}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
