import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import type { ListResult } from '@/shared/hooks'
import type { Permit } from '../types'

type PermitsPage = {
  content: Permit[]
  totalPages: number
  totalElements: number
}

type PermitListParams = {
  permitType?: string
  status?: string
  page: number
  size: number
}

/** Permits listing is REST (no GraphQL query exists in the BE). */
export function usePermits({
  permitType,
  status,
  page,
  size,
}: PermitListParams): ListResult<Permit> {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('size', String(size))
  if (permitType) params.set('permitType', permitType)
  if (status) params.set('status', status)

  const { data, isLoading, error, refetch } = useQuery<PermitsPage>({
    queryKey: ['permits', permitType, status, page, size],
    queryFn: () => httpClient.get(`/permits?${params.toString()}`),
  })

  return {
    rows: data?.content ?? [],
    pageCount: data?.totalPages ?? 0,
    totalCount: data?.totalElements ?? 0,
    loading: isLoading,
    error,
    refetch,
  }
}
