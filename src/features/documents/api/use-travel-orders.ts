import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import { downloadFile } from '@/shared/utils/download-file'
import type { TravelOrder, TravelOrderRequest } from '../types'

const travelOrderMutations = createCrudMutations<
  TravelOrderRequest,
  number,
  TravelOrder
>({ path: '/travel-orders', sync: ['travelOrders'] })

export const useCreateTravelOrder = travelOrderMutations.useCreate
export const useUpdateTravelOrder = travelOrderMutations.useUpdate
export const useDeleteTravelOrder = travelOrderMutations.useRemove

const travelOrderKeys = {
  all: ['travelOrders'] as const,
  byRoute: (routeId: string | number) =>
    [...travelOrderKeys.all, 'byRoute', routeId] as const,
}

export function useTravelOrdersByRoute(routeId: string | number) {
  return useQuery({
    queryKey: travelOrderKeys.byRoute(routeId),
    queryFn: () =>
      httpClient.get<TravelOrder[]>(`/travel-orders/by-route/${routeId}`),
    enabled: !!routeId,
  })
}

export function useUpdateTravelOrderStatus() {
  return useApiMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      httpClient.patch<TravelOrder>(`/travel-orders/${id}/status`, { status }),
    sync: ['travelOrders'],
    success: 'common:success.saved',
  })
}

export async function downloadTravelOrderPdf(
  orderId: number,
  orderNumber: string
) {
  return downloadFile(`/travel-orders/${orderId}/pdf`, `${orderNumber}.pdf`)
}
