import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import type { RouteRequest } from '../types'

const routeMutations = createCrudMutations<RouteRequest>({
  path: '/routes',
  sync: ['routes'],
})

export const useCreateRoute = routeMutations.useCreate
export const useUpdateRoute = routeMutations.useUpdate
export const useDeleteRoute = routeMutations.useRemove

export function useUpdateRouteStatus() {
  return useApiMutation({
    mutationFn: ({ id, newStatus }: { id: string; newStatus: string }) =>
      httpClient.patch(`/routes/${id}/status`, { newStatus }),
    sync: ['routes'],
    success: 'common:success.saved',
  })
}
