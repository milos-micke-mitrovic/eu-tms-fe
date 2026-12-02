import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { httpClient } from '@/shared/api/http-client'
import type {
  PageResponse,
  CodebookListParams,
  TrailerType,
  TrailerTypeRequest,
  VehicleType,
  VehicleTypeRequest,
  CargoType,
  CargoTypeRequest,
  Place,
  PlaceRequest,
  NhmCode,
  NhmCodeRequest,
  EmissionClass,
  NhmImportResult,
} from '../types'

function buildQuery(params: CodebookListParams) {
  const sp = new URLSearchParams()
  sp.set('page', String(params.page ?? 0))
  sp.set('size', String(params.size ?? 20))
  if (params.search) sp.set('search', params.search)
  if (params.active !== undefined) sp.set('active', String(params.active))
  if (params.countryCode) sp.set('countryCode', params.countryCode)
  // Spring Pageable sort: `?sort=<field>,<dir>`
  if (params.sortBy)
    sp.set('sort', `${params.sortBy},${params.sortDir ?? 'asc'}`)
  return sp.toString()
}

/**
 * Builds the TanStack hooks for one codebook REST resource. All five CRUD
 * codebooks share the exact same endpoint shape (`/codebooks/<resource>`),
 * so this factory keeps them DRY while each resource stays strongly typed.
 */
function makeCodebookHooks<TResponse, TRequest>(resource: string) {
  const base = `/codebooks/${resource}`
  const baseKey = ['codebooks', resource] as const

  function useList(params: CodebookListParams) {
    return useQuery<PageResponse<TResponse>>({
      queryKey: [...baseKey, 'list', params],
      queryFn: () => httpClient.get(`${base}?${buildQuery(params)}`),
    })
  }

  function useCreate() {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: (data: TRequest) => httpClient.post<TResponse>(base, data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: baseKey })
        toast.success(t('common:success.created'))
      },
    })
  }

  function useUpdate() {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: ({ id, data }: { id: number; data: TRequest }) =>
        httpClient.put<TResponse>(`${base}/${id}`, data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: baseKey })
        toast.success(t('common:success.saved'))
      },
    })
  }

  function useRemove() {
    const { t } = useTranslation()
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn: (id: number) => httpClient.delete(`${base}/${id}`),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: baseKey })
        toast.success(t('common:success.deleted'))
      },
    })
  }

  return { useList, useCreate, useUpdate, useRemove }
}

export const trailerTypesApi = makeCodebookHooks<
  TrailerType,
  TrailerTypeRequest
>('trailer-types')
export const vehicleTypesApi = makeCodebookHooks<
  VehicleType,
  VehicleTypeRequest
>('vehicle-types')
export const cargoTypesApi = makeCodebookHooks<CargoType, CargoTypeRequest>(
  'cargo-types'
)
export const placesApi = makeCodebookHooks<Place, PlaceRequest>('places')
export const nhmCodesApi = makeCodebookHooks<NhmCode, NhmCodeRequest>(
  'nhm-codes'
)

/** Read-only emission classes — for a future vehicle/emission dropdown. */
export function useEmissionClasses() {
  return useQuery<EmissionClass[]>({
    queryKey: ['codebooks', 'emission-classes'],
    queryFn: () => httpClient.get('/codebooks/emission-classes'),
  })
}

/**
 * NHM CSV bulk import. The BE endpoint exists but is still a stub that returns
 * an error, so we override the global mutation error toast with a graceful
 * "not active yet" message instead of surfacing the raw backend error.
 */
export function useImportNhmCodes() {
  const { t } = useTranslation('codebooks')
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return httpClient.postFormData<NhmImportResult>(
        '/codebooks/nhm-codes/import',
        formData
      )
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['codebooks', 'nhm-codes'] })
      toast.success(
        t('nhm.importResult', {
          imported: result.imported,
          skipped: result.skipped,
        })
      )
    },
    onError: () => {
      toast.info(t('nhm.importNotActive'))
    },
  })
}
