import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { createCrudMutations, useApiMutation } from '@/shared/api/mutations'
import { toListResult } from '@/shared/hooks'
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

/** URL filter values of a codebook section (`active` is `'true' | 'false' | ''`). */
export type CodebookListQuery = Omit<CodebookListParams, 'active'> & {
  active?: string
}

/**
 * Builds the hooks for one codebook REST resource. All five CRUD codebooks
 * share the exact same endpoint shape (`/codebooks/<resource>`), so this
 * factory keeps them DRY while each resource stays strongly typed.
 */
function makeCodebookHooks<TResponse, TRequest>(resource: string) {
  const base = `/codebooks/${resource}`
  const baseKey = ['codebooks', resource] as const

  function useList({ active, ...params }: CodebookListQuery) {
    const listParams: CodebookListParams = {
      ...params,
      active: active ? active === 'true' : undefined,
    }
    const query = useQuery<PageResponse<TResponse>>({
      queryKey: [...baseKey, 'list', listParams],
      queryFn: () => httpClient.get(`${base}?${buildQuery(listParams)}`),
    })
    return toListResult<TResponse>(
      { loading: query.isLoading, error: query.error, refetch: query.refetch },
      query.data
    )
  }

  return {
    useList,
    ...createCrudMutations<TRequest, number, TResponse>({
      path: base,
      sync: [{ keys: [baseKey] }],
    }),
  }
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
  return useApiMutation({
    mutationFn: (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return httpClient.postFormData<NhmImportResult>(
        '/codebooks/nhm-codes/import',
        formData
      )
    },
    sync: [{ keys: [['codebooks', 'nhm-codes']] }],
    success: (result) =>
      t('nhm.importResult', {
        imported: result.imported,
        skipped: result.skipped,
      }),
    onError: () => {
      toast.info(t('nhm.importNotActive'))
    },
  })
}
