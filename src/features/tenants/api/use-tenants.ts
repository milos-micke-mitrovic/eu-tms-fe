import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { httpClient } from '@/shared/api/http-client'
import type { ListResult } from '@/shared/hooks'
import type { Tenant, TenantAdmin, TenantCompany } from '../types'

export function useTenants(activeOnly = false) {
  return useQuery<Tenant[]>({
    queryKey: ['tenants', { activeOnly }],
    queryFn: () => httpClient.get(activeOnly ? '/tenants/active' : '/tenants'),
  })
}

export function useSearchTenants(name: string) {
  return useQuery<Tenant[]>({
    queryKey: ['tenants', 'search', name],
    queryFn: () =>
      httpClient.get(`/tenants/search?name=${encodeURIComponent(name)}`),
    enabled: name.length > 0,
  })
}

/**
 * List-page adapter: the BE has separate "all/active" and "search" endpoints
 * and no paging, so search results are filtered by `activeOnly` client-side.
 */
export function useTenantList({
  search = '',
  activeOnly,
}: {
  search?: string
  activeOnly: boolean
}): ListResult<Tenant> {
  const tenantsQuery = useTenants(activeOnly)
  const searchQuery = useSearchTenants(search)
  const isSearching = search.length > 0
  const active = isSearching ? searchQuery : tenantsQuery
  const data = active.data

  const rows = useMemo(() => {
    if (!data) return []
    const list =
      isSearching && activeOnly ? data.filter((t) => t.active) : [...data]
    return list.sort((a, b) => a.id - b.id)
  }, [data, isSearching, activeOnly])

  return {
    rows,
    loading: active.isLoading,
    error: active.error,
    refetch: active.refetch,
  }
}

export function useTenantAdmins(tenantId: number) {
  return useQuery<TenantAdmin[]>({
    queryKey: ['tenants', 'admins', tenantId],
    queryFn: () => httpClient.get(`/tenants/${tenantId}/admins`),
    enabled: tenantId > 0,
  })
}

export function useTenantCompanies(tenantId: number) {
  return useQuery<TenantCompany[]>({
    queryKey: ['tenants', 'companies', tenantId],
    queryFn: () => httpClient.get(`/tenants/${tenantId}/companies`),
    enabled: tenantId > 0,
  })
}

export function useTenantUsers(tenantId: number) {
  return useQuery<TenantAdmin[]>({
    queryKey: ['tenants', 'users', tenantId],
    queryFn: () => httpClient.get(`/tenants/${tenantId}/users`),
    enabled: tenantId > 0,
  })
}
