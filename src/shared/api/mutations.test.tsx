import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'

const { refetchQueries, getObservableQueries, toastSuccess, http } = vi.hoisted(
  () => ({
    refetchQueries: vi.fn(),
    getObservableQueries: vi.fn(),
    toastSuccess: vi.fn(),
    http: {
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    },
  })
)

vi.mock('./apollo-client', () => ({
  apolloClient: { refetchQueries, getObservableQueries },
}))
vi.mock('./http-client', () => ({ httpClient: http }))
vi.mock('sonner', () => ({ toast: { success: toastSuccess } }))
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}))

import { syncResources, RESOURCE_SYNC } from './sync'
import { createCrudMutations, useApiMutation } from './mutations'

function activeQueries(...names: string[]) {
  getObservableQueries.mockReturnValue(
    new Set(names.map((queryName) => ({ queryName })))
  )
}

function wrapper() {
  const queryClient = new QueryClient()
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { Wrapper, invalidate, queryClient }
}

beforeEach(() => {
  vi.clearAllMocks()
  activeQueries()
})

describe('syncResources', () => {
  it('refetches only the active Apollo queries registered for a resource', () => {
    activeQueries('GetVehicles', 'Dashboard')
    const queryClient = new QueryClient()
    syncResources(['vehicles'], queryClient)
    expect(refetchQueries).toHaveBeenCalledWith({ include: ['GetVehicles'] })
  })

  it('invalidates TanStack keys and merges several resources', () => {
    activeQueries('Dashboard')
    const queryClient = new QueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    syncResources(['permits'], queryClient)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['permits'] })
    expect(refetchQueries).toHaveBeenCalledWith({ include: ['Dashboard'] })
  })

  it('accepts ad-hoc targets and skips Apollo when nothing is active', () => {
    const queryClient = new QueryClient()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    syncResources([{ keys: [['codebooks', 'places']] }], queryClient)
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['codebooks', 'places'],
    })
    expect(refetchQueries).not.toHaveBeenCalled()
  })

  it('registers list + detail queries for each CRUD resource', () => {
    expect(RESOURCE_SYNC.vehicles.gql).toEqual(['GetVehicles', 'GetVehicle'])
  })
})

describe('useApiMutation', () => {
  it('toasts and syncs after success', async () => {
    activeQueries('GetRoutes')
    const { Wrapper } = wrapper()
    const { result } = renderHook(
      () =>
        useApiMutation({
          mutationFn: (x: number) => Promise.resolve(x * 2),
          sync: ['routes'],
          success: 'common:success.saved',
        }),
      { wrapper: Wrapper }
    )
    await act(() => result.current.mutateAsync(2))
    expect(toastSuccess).toHaveBeenCalledWith('common:success.saved')
    expect(refetchQueries).toHaveBeenCalledWith({ include: ['GetRoutes'] })
  })

  it('supports dynamic messages, sync per call and no toast', async () => {
    activeQueries('GetDriver')
    const { Wrapper } = wrapper()
    const onSuccess = vi.fn()
    const { result } = renderHook(
      () =>
        useApiMutation({
          mutationFn: (v: { kind: 'drivers' | 'vehicles' }) =>
            Promise.resolve(v),
          sync: (_data, v) => [v.kind],
          success: false,
          onSuccess,
        }),
      { wrapper: Wrapper }
    )
    await act(() => result.current.mutateAsync({ kind: 'drivers' }))
    expect(toastSuccess).not.toHaveBeenCalled()
    expect(refetchQueries).toHaveBeenCalledWith({ include: ['GetDriver'] })
    expect(onSuccess).toHaveBeenCalled()
  })

  it('does not toast or sync on failure', async () => {
    const { Wrapper } = wrapper()
    const { result } = renderHook(
      () =>
        useApiMutation({
          mutationFn: () => Promise.reject(new Error('x')),
          sync: ['routes'],
        }),
      { wrapper: Wrapper }
    )
    await expect(act(() => result.current.mutateAsync())).rejects.toThrow()
    expect(toastSuccess).not.toHaveBeenCalled()
  })

  it("keeps the QueryClient's default onError (the global error toast)", async () => {
    const globalOnError = vi.fn()
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { onError: globalOnError } },
    })
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(
      () =>
        useApiMutation({ mutationFn: () => Promise.reject(new Error('x')) }),
      { wrapper: Wrapper }
    )
    await expect(act(() => result.current.mutateAsync())).rejects.toThrow()
    expect(globalOnError).toHaveBeenCalledTimes(1)
  })

  it('a caller onError replaces the global one', async () => {
    const globalOnError = vi.fn()
    const own = vi.fn()
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { onError: globalOnError } },
    })
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(
      () =>
        useApiMutation({
          mutationFn: () => Promise.reject(new Error('x')),
          onError: own,
        }),
      { wrapper: Wrapper }
    )
    await expect(act(() => result.current.mutateAsync())).rejects.toThrow()
    expect(own).toHaveBeenCalledTimes(1)
    expect(globalOnError).not.toHaveBeenCalled()
  })
})

describe('createCrudMutations', () => {
  const api = createCrudMutations<{ name: string }>({
    path: '/trailers',
    sync: ['trailers'],
  })

  it('create → POST path, toast created', async () => {
    http.post.mockResolvedValue({})
    const { Wrapper } = wrapper()
    const { result } = renderHook(() => api.useCreate(), { wrapper: Wrapper })
    await act(() => result.current.mutateAsync({ name: 'a' }))
    expect(http.post).toHaveBeenCalledWith('/trailers', { name: 'a' })
    expect(toastSuccess).toHaveBeenCalledWith('common:success.created')
  })

  it('update → PUT path/id, toast saved', async () => {
    http.put.mockResolvedValue({})
    const { Wrapper } = wrapper()
    const { result } = renderHook(() => api.useUpdate(), { wrapper: Wrapper })
    await act(() =>
      result.current.mutateAsync({ id: '5', data: { name: 'b' } })
    )
    expect(http.put).toHaveBeenCalledWith('/trailers/5', { name: 'b' })
    expect(toastSuccess).toHaveBeenCalledWith('common:success.saved')
  })

  it('remove → DELETE path/id, toast deleted, refetch list', async () => {
    activeQueries('GetTrailers')
    http.delete.mockResolvedValue({})
    const { Wrapper } = wrapper()
    const { result } = renderHook(() => api.useRemove(), { wrapper: Wrapper })
    await act(() => result.current.mutateAsync('9'))
    expect(http.delete).toHaveBeenCalledWith('/trailers/9')
    await waitFor(() =>
      expect(toastSuccess).toHaveBeenCalledWith('common:success.deleted')
    )
    expect(refetchQueries).toHaveBeenCalledWith({ include: ['GetTrailers'] })
  })
})
