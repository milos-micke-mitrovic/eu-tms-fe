import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/shared/api/http-client'
import { useApiMutation } from '@/shared/api/mutations'
import type { PageResponse } from '@/shared/types'
import type { Notification } from '../types'

const notificationKeys = {
  all: ['notifications'] as const,
  list: (page: number, size: number) =>
    [...notificationKeys.all, 'list', page, size] as const,
}

export function useNotifications(page: number = 0, size: number = 20) {
  return useQuery({
    queryKey: notificationKeys.list(page, size),
    queryFn: () =>
      httpClient.get<PageResponse<Notification>>(
        `/notifications?page=${page}&size=${size}`
      ),
    retry: false,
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
