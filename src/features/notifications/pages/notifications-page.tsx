import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { ColumnDef } from '@tanstack/react-table'
import { Check, CheckCheck, ExternalLink, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { usePageTitle, useCrudPage } from '@/shared/hooks'
import { FilterBar, PageHeader } from '@/shared/components'
import { Button } from '@/shared/ui/button'
import { Checkbox } from '@/shared/ui/checkbox'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { DataTable, actionsColumn } from '@/shared/ui/data-table'
import { BodySmall, Caption } from '@/shared/ui/typography'
import { cn, formatRelative } from '@/shared/utils'
import {
  BULK_LIMIT,
  useBulkDelete,
  useBulkMarkAsRead,
  useDeleteNotification,
  useMarkAllAsRead,
  useMarkAsRead,
  useNotificationList,
  type BulkResult,
} from '../api/use-notifications'
import { notificationTarget } from '../utils/notification-target'
import type { Notification } from '../types'

/** The selection belongs to one page of the list; changing page clears it. */
type Selection = { page: number; ids: ReadonlySet<number> }

export function NotificationsPage() {
  const { t } = useTranslation('navigation')
  usePageTitle(t('sidebar.notifications'))
  const navigate = useNavigate()

  const crud = useCrudPage({
    useList: useNotificationList,
    remove: useDeleteNotification(),
    // The BE always returns newest first.
    sortable: false,
    deleteConfirm: {
      title: t('notifications.deleteTitle'),
      description: (n: Notification) =>
        t('notifications.deleteDescription', { title: n.title }),
    },
  })
  const rows = crud.list.rows
  const markAsRead = useMarkAsRead()
  const markAllAsRead = useMarkAllAsRead()
  const bulkMarkAsRead = useBulkMarkAsRead()
  const bulkDelete = useBulkDelete()

  const [selection, setSelection] = useState<Selection>({
    page: 0,
    ids: new Set(),
  })
  const selected = useMemo(() => {
    if (selection.page !== crud.pagination.pageIndex) return []
    return rows.filter((n) => selection.ids.has(n.id)).map((n) => n.id)
  }, [selection, crud.pagination.pageIndex, rows])
  const setSelected = (ids: Iterable<number>) =>
    setSelection({ page: crud.pagination.pageIndex, ids: new Set(ids) })
  const toggle = (id: number, on: boolean) =>
    setSelected(on ? [...selected, id] : selected.filter((x) => x !== id))
  const allOnPage = rows.length > 0 && selected.length === rows.length
  const overLimit = selected.length > BULK_LIMIT
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false)

  const open = (n: Notification) => {
    if (!n.read) markAsRead.mutate(n.id)
    const target = notificationTarget(n)
    if (target) void navigate(target)
  }

  const reportBulk = ({ done, failed }: BulkResult) => {
    if (done > 0) toast.success(t('notifications.bulkDone', { count: done }))
    if (failed > 0)
      toast.error(t('notifications.bulkFailed', { count: failed }))
    setSelected([])
  }

  const columns = useMemo<ColumnDef<Notification>[]>(
    () => [
      {
        id: 'select',
        header: () => (
          <Checkbox
            checked={allOnPage}
            onChange={(on) => setSelected(on ? rows.map((n) => n.id) : [])}
            aria-label={t('notifications.selectAll')}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={selected.includes(row.original.id)}
            onChange={(on) => toggle(row.original.id, on)}
            aria-label={t('notifications.selectRow')}
          />
        ),
        size: 40,
        enableSorting: false,
        meta: { label: t('notifications.selectAll'), pin: false },
      },
      {
        id: 'notification',
        header: t('notifications.notification'),
        cell: ({ row }) => {
          const n = row.original
          return (
            <div className="flex gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  n.read ? 'bg-transparent' : 'bg-primary'
                )}
              />
              <div className="min-w-0">
                {!n.read && (
                  <span className="sr-only">{t('notifications.unread')}: </span>
                )}
                <BodySmall
                  className={cn(
                    n.read ? 'text-muted-foreground' : 'font-medium'
                  )}
                >
                  {n.title}
                </BodySmall>
                {n.message !== n.title && (
                  <Caption className="text-muted-foreground line-clamp-2">
                    {n.message}
                  </Caption>
                )}
              </div>
            </div>
          )
        },
        enableSorting: false,
        meta: { pin: false },
      },
      {
        id: 'received',
        header: t('notifications.received'),
        cell: ({ row }) => (
          <span className="text-muted-foreground whitespace-nowrap">
            {formatRelative(row.original.createdAt)}
          </span>
        ),
        size: 140,
        enableSorting: false,
      },
      actionsColumn<Notification>({
        onDelete: crud.remove.request,
        actions: [
          {
            label: t('notifications.open'),
            icon: ExternalLink,
            onSelect: open,
            visible: (n) => notificationTarget(n) !== null,
          },
          {
            label: t('notifications.markRead'),
            icon: Check,
            onSelect: (n) => markAsRead.mutate(n.id),
            visible: (n) => !n.read,
          },
        ],
      }),
    ],
    [t, rows, selected, allOnPage]
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('sidebar.notifications')}
        action={
          <Button
            variant="outline"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending || rows.length === 0}
          >
            <CheckCheck className="size-4" />
            {t('notifications.markAllRead')}
          </Button>
        }
      />

      {selected.length > 0 && (
        <FilterBar>
          <BodySmall className="font-medium">
            {t('notifications.selected', { count: selected.length })}
          </BodySmall>
          {overLimit && (
            <Caption className="text-warning-text">
              {t('notifications.bulkLimit', { max: BULK_LIMIT })}
            </Caption>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={overLimit || bulkMarkAsRead.isPending}
            onClick={() =>
              bulkMarkAsRead.mutate(selected, { onSuccess: reportBulk })
            }
          >
            <Check className="size-4" />
            {t('notifications.markRead')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive-text"
            disabled={overLimit || bulkDelete.isPending}
            onClick={() => setConfirmBulkDelete(true)}
          >
            <Trash2 className="size-4" />
            {t('notifications.deleteSelected')}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
            <X className="size-4" />
            {t('notifications.clearSelection')}
          </Button>
        </FilterBar>
      )}

      <DataTable
        columns={columns}
        {...crud.tableProps}
        onRowClick={open}
        emptyText={t('notifications.empty')}
        emptyDescription={t('notifications.emptyDescription')}
        aria-label={t('sidebar.notifications')}
      />

      <ConfirmDialog {...crud.deleteDialogProps} />
      <ConfirmDialog
        open={confirmBulkDelete}
        onOpenChange={setConfirmBulkDelete}
        title={t('notifications.bulkDeleteTitle')}
        description={t('notifications.bulkDeleteDescription', {
          count: selected.length,
        })}
        loading={bulkDelete.isPending}
        onConfirm={() =>
          bulkDelete.mutate(selected, {
            onSuccess: (result) => {
              setConfirmBulkDelete(false)
              reportBulk(result)
            },
          })
        }
      />
    </div>
  )
}
