import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'

type DocumentCreatePayload = {
  documentType: string
  tempFileName: string
  originalFileName: string
  expirationDate?: string
  notes?: string
}

type UploadParams = {
  entityType: 'vehicles' | 'drivers'
  entityId: string
  payload: DocumentCreatePayload
}

async function createDocument({ entityType, entityId, payload }: UploadParams) {
  return httpClient.post(`/${entityType}/${entityId}/documents`, payload)
}

export function useUploadDocument() {
  return useApiMutation({
    mutationFn: createDocument,
    sync: (_, { entityType }) => [entityType],
    success: 'common:success.created',
  })
}
