import { httpClient } from '@/shared/api/http-client'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import type { InvoiceRequest } from '../types'

const invoiceMutations = createCrudMutations<InvoiceRequest>({
  path: '/invoices',
  sync: ['invoices'],
})

export const useCreateInvoice = invoiceMutations.useCreate
export const useUpdateInvoice = invoiceMutations.useUpdate
export const useDeleteInvoice = invoiceMutations.useRemove

export function useUpdateInvoiceStatus() {
  return useApiMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      httpClient.patch(`/invoices/${id}/status`, { status }),
    sync: ['invoices'],
    success: 'common:success.saved',
  })
}
