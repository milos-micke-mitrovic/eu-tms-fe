import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import type { PermitRequest, PermitAssignRequest } from '../types'

const permitMutations = createCrudMutations<PermitRequest, number>({
  path: '/permits',
  sync: ['permits'],
})

export const useCreatePermit = permitMutations.useCreate
export const useUpdatePermit = permitMutations.useUpdate
export const useDeletePermit = permitMutations.useRemove

export function useAssignPermit() {
  return useApiMutation({
    mutationFn: ({ id, data }: { id: number; data: PermitAssignRequest }) =>
      httpClient.post(`/permits/${id}/assign`, data),
    sync: ['permits'],
    success: 'common:success.saved',
  })
}

export function useReleasePermit() {
  return useApiMutation({
    mutationFn: (id: number) => httpClient.post(`/permits/${id}/release`),
    sync: ['permits'],
    success: 'common:success.saved',
  })
}

export function useMarkPermitUsed() {
  return useApiMutation({
    mutationFn: (id: number) => httpClient.post(`/permits/${id}/mark-used`),
    sync: ['permits'],
    success: 'common:success.saved',
  })
}
