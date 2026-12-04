import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { httpClient } from './http-client'
import { syncResources, type SyncSpec } from './sync'

type SuccessMessage<TData, TVars> =
  string | false | ((data: TData, vars: TVars) => string)

export type ApiMutationOptions<TData, TVars> = {
  mutationFn: (vars: TVars) => Promise<TData>
  /** What to refresh after success (see `RESOURCE_SYNC`). */
  sync?: readonly SyncSpec[] | ((data: TData, vars: TVars) => SyncSpec[])
  /** Namespaced i18n key (`common:success.saved`) or builder for the success toast; `false` = no toast. */
  success?: SuccessMessage<TData, TVars>
} & Pick<UseMutationOptions<TData, Error, TVars>, 'onSuccess' | 'onError'>

/**
 * TanStack mutation + cache sync + success toast. Errors are toasted globally
 * by the QueryClient `onError`, so callers only handle the happy path.
 */
export function useApiMutation<TData = unknown, TVars = void>({
  mutationFn,
  sync,
  success = false,
  onSuccess,
  onError,
}: ApiMutationOptions<TData, TVars>) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  return useMutation<TData, Error, TVars>({
    mutationFn,
    onSuccess: (data, vars, ...rest) => {
      const specs = typeof sync === 'function' ? sync(data, vars) : sync
      if (specs?.length) syncResources(specs, queryClient)
      if (success !== false) {
        toast.success(
          typeof success === 'function' ? success(data, vars) : t(success)
        )
      }
      return onSuccess?.(data, vars, ...rest)
    },
    // Only when given: TanStack spreads these options over the QueryClient
    // defaults, so `onError: undefined` would erase the global error toast.
    ...(onError && { onError }),
  })
}

export type CrudMessages = {
  created?: string | false
  saved?: string | false
  deleted?: string | false
}

/**
 * Builds `useCreate` / `useUpdate` / `useRemove` for a standard REST resource:
 * `POST path`, `PUT path/:id`, `DELETE path/:id`.
 */
export function createCrudMutations<
  TRequest,
  TId extends string | number = string,
  TResponse = unknown,
>({
  path,
  sync,
  messages = {},
}: {
  path: string
  sync: readonly SyncSpec[]
  messages?: CrudMessages
}) {
  const {
    created = 'common:success.created',
    saved = 'common:success.saved',
    deleted = 'common:success.deleted',
  } = messages

  return {
    useCreate: () =>
      useApiMutation<TResponse, TRequest>({
        mutationFn: (data) => httpClient.post<TResponse>(path, data),
        sync,
        success: created,
      }),
    useUpdate: () =>
      useApiMutation<TResponse, { id: TId; data: TRequest }>({
        mutationFn: ({ id, data }) =>
          httpClient.put<TResponse>(`${path}/${id}`, data),
        sync,
        success: saved,
      }),
    useRemove: () =>
      useApiMutation<unknown, TId>({
        mutationFn: (id) => httpClient.delete(`${path}/${id}`),
        sync,
        success: deleted,
      }),
  }
}
