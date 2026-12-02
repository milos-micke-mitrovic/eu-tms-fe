import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import type {
  TenantRequest,
  Tenant,
  CreateCompanyRequest,
  TenantCompany,
  CreateUserRequest,
  TenantAdmin,
} from '../types'

const tenantMutations = createCrudMutations<TenantRequest, number, Tenant>({
  path: '/tenants',
  sync: ['tenants'],
})

export const useCreateTenant = tenantMutations.useCreate
export const useUpdateTenant = tenantMutations.useUpdate
export const useDeleteTenant = tenantMutations.useRemove

export function useToggleTenantStatus() {
  return useApiMutation({
    mutationFn: (id: number) =>
      httpClient.patch(`/tenants/${id}/toggle-status`),
    sync: ['tenants'],
    success: 'common:success.saved',
  })
}

export function useCreateTenantCompany(tenantId: number) {
  return useApiMutation({
    mutationFn: (data: CreateCompanyRequest) =>
      httpClient.post<TenantCompany>(`/tenants/${tenantId}/companies`, data),
    sync: [{ keys: [['tenants', 'companies', tenantId]] }],
    success: 'tenants:companies.createSuccess',
  })
}

export function useCreateTenantUser(tenantId: number) {
  return useApiMutation({
    mutationFn: (data: CreateUserRequest) =>
      httpClient.post<TenantAdmin>(`/tenants/${tenantId}/users`, data),
    sync: [
      {
        keys: [
          ['tenants', 'users', tenantId],
          ['tenants', 'admins', tenantId],
        ],
      },
    ],
    success: 'tenants:adminSheet.createSuccess',
  })
}
