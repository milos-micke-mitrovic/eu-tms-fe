import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import {
  actionsColumn,
  sortableHeader,
  type ActionsColumnOptions,
} from '@/shared/ui/data-table'
import { BodySmall } from '@/shared/ui/typography'
import { formatDate, formatCurrency, cn } from '@/shared/utils'
import { RouteStatusBadge, RouteTypeBadge } from './route-status-badge'
import type { RouteListItem, RouteStatus } from '../types'

export function useRouteColumns(actions: ActionsColumnOptions<RouteListItem>) {
  const { t } = useTranslation('spedition')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<RouteListItem>[]>(
    () => [
      {
        accessorKey: 'internalNumber',
        header: sortableHeader(t('routes.routeNumber')),
        cell: ({ row }) => (
          <BodySmall className="font-mono font-medium">
            {row.original.internalNumber}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'routeType',
        meta: { hideBelow: '2xl' },
        header: t('routes.routeType'),
        cell: ({ row }) => (
          <RouteTypeBadge routeType={row.original.routeType} />
        ),
      },
      {
        accessorKey: 'status',
        header: sortableHeader('Status'),
        cell: ({ row }) => (
          <RouteStatusBadge status={row.original.status as RouteStatus} />
        ),
      },
      {
        accessorKey: 'partner',
        header: t('routes.partner'),
        cell: ({ row }) => row.original.partner?.name ?? '—',
      },
      {
        accessorKey: 'vehicle',
        header: t('routes.vehicle'),
        cell: ({ row }) => row.original.vehicle?.regNumber ?? '—',
      },
      {
        accessorKey: 'driver',
        header: t('routes.driver'),
        cell: ({ row }) => {
          const d = row.original.driver
          return d ? `${d.firstName} ${d.lastName}` : '—'
        },
      },
      {
        accessorKey: 'departureTime',
        header: sortableHeader(t('routes.departure')),
        cell: ({ row }) =>
          row.original.departureTime
            ? formatDate(row.original.departureTime)
            : '—',
      },
      {
        accessorKey: 'price',
        header: sortableHeader(t('routes.price')),
        cell: ({ row }) =>
          row.original.price != null
            ? formatCurrency(row.original.price, row.original.currency ?? 'EUR')
            : '—',
      },
      {
        accessorKey: 'totalExpenseRsd',
        meta: { hideBelow: '2xl' },
        header: sortableHeader(t('expenses.total')),
        cell: ({ row }) => {
          const val = row.original.totalExpenseRsd
          if (val == null || val === 0)
            return <span className="text-muted-foreground">—</span>
          return formatCurrency(val, 'RSD')
        },
      },
      {
        accessorKey: 'profit',
        // Shown together with total expenses (also 2xl+); at 1280px the edit
        // column was pushed off-screen.
        meta: { hideBelow: '2xl' },
        header: sortableHeader(t('expenses.profit')),
        cell: ({ row }) => {
          const profit = row.original.profit
          const hasExpenses =
            row.original.totalExpenseRsd != null &&
            row.original.totalExpenseRsd !== 0
          if (!hasExpenses)
            return <span className="text-muted-foreground">—</span>
          return (
            <BodySmall
              className={cn(
                'font-medium',
                profit != null && profit > 0
                  ? 'text-green-700 dark:text-green-400'
                  : profit != null && profit < 0
                    ? 'text-red-600 dark:text-red-400'
                    : ''
              )}
            >
              {profit != null ? formatCurrency(profit, 'RSD') : '—'}
            </BodySmall>
          )
        },
      },
      actionsColumn({ onEdit, onDelete }),
    ],
    [t, onEdit, onDelete]
  )
}
