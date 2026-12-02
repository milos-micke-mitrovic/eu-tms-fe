import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import { downloadFile } from '@/shared/utils/download-file'
import type { CmrDocument } from '../types'

export function useGenerateCmr() {
  return useApiMutation({
    mutationFn: (data: { routeId: string | number; language: string }) =>
      httpClient.post<CmrDocument>('/cmr/generate', {
        ...data,
        routeId: Number(data.routeId),
      }),
    sync: ['cmr'],
    success: 'common:success.created',
  })
}

const cmrKeys = {
  all: ['cmr'] as const,
  byRoute: (routeId: string | number) =>
    [...cmrKeys.all, 'byRoute', routeId] as const,
}

export function useCmrsByRoute(routeId: string | number) {
  return useQuery({
    queryKey: cmrKeys.byRoute(routeId),
    queryFn: () => httpClient.get<CmrDocument[]>(`/cmr/${routeId}`),
    enabled: !!routeId,
  })
}

export async function downloadCmrPdf(cmrId: number, cmrNumber: string) {
  return downloadFile(`/cmr/${cmrId}/pdf`, `${cmrNumber}.pdf`)
}
