import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import type { PageResponse } from '@/shared/types'
import { toListResult, type ListResult } from '@/shared/hooks/use-crud-page'
import type { TableQuery } from '@/shared/hooks/use-url-table-state'
import type { Notification } from '../types'

const notificationKeys = {
  all: ['notifications'] as const,
  list: (page: number, size: number) =>
    [...notificationKeys.all, 'list', page, size] as const,
}

/** How often the bell and the notifications page check for new ones. */
export const NOTIFICATIONS_POLL_MS = 60_000

export function useNotifications(page: number = 0, size: number = 20) {
  return useQuery({
    queryKey: notificationKeys.list(page, size),
    queryFn: () =>
      httpClient.get<PageResponse<Notification>>(
        `/notifications?page=${page}&size=${size}`
      ),
    retry: false,
    // Dispatchers have no live stream (SSE is driver-only), so poll. TanStack
    // pauses this while the tab is in the background, and refetches when the
    // dispatcher comes back to it (focus refetch is off app-wide).
    refetchInterval: NOTIFICATIONS_POLL_MS,
    refetchOnWindowFocus: true,
  })
}

/** The full notifications page (`useCrudPage` list hook). Newest first. */
export function useNotificationList({
  page,
  size,
}: TableQuery<Record<never, never>>): ListResult<Notification> {
  const q = useNotifications(page, size)
  return toListResult(
    { loading: q.isLoading, error: q.error, refetch: q.refetch },
    q.data
  )
}

/**
 * Most a bulk action may touch at once. The BE has no bulk endpoints yet
 * (BE_Review §3.3), so a bulk action is one request per notification, and
 * writes are rate-limited to 60/min.
 */
export const BULK_LIMIT = 50

export type BulkResult = { done: number; failed: number }

/** Runs `run` for every id, a few at a time; never throws. */
async function forEachId(
  ids: number[],
  run: (id: number) => Promise<unknown>
): Promise<BulkResult> {
  let failed = 0
  for (let i = 0; i < ids.length; i += 5) {
    const results = await Promise.allSettled(ids.slice(i, i + 5).map(run))
    failed += results.filter((r) => r.status === 'rejected').length
  }
  return { done: ids.length - failed, failed }
}

export function useBulkMarkAsRead() {
  return useApiMutation({
    mutationFn: (ids: number[]) =>
      forEachId(ids, (id) => httpClient.patch(`/notifications/${id}/read`)),
    sync: ['notifications'],
  })
}

export function useBulkDelete() {
  return useApiMutation({
    mutationFn: (ids: number[]) =>
      forEachId(ids, (id) => httpClient.delete(`/notifications/${id}`)),
    sync: ['notifications'],
  })
}

export function useMarkAsRead() {
  return useApiMutation({
    mutationFn: (id: number) => httpClient.patch(`/notifications/${id}/read`),
    sync: ['notifications'],
  })
}

export function useMarkAllAsRead() {
  return useApiMutation({
    mutationFn: () => httpClient.patch('/notifications/read-all'),
    sync: ['notifications'],
  })
}

export function useDeleteNotification() {
  return useApiMutation({
    mutationFn: (id: number) => httpClient.delete(`/notifications/${id}`),
    sync: ['notifications'],
  })
}
