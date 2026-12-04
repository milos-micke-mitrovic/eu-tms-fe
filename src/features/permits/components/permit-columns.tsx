import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Truck, Unlock } from 'lucide-react'
import { actionsColumn, sortableHeader } from '@/shared/ui/data-table'
import { Badge } from '@/shared/ui/badge'
import { BodySmall } from '@/shared/ui/typography'
import { cn, formatDate } from '@/shared/utils'
import { PERMIT_STATUS_COLORS, PERMIT_TYPE_STYLES } from '../constants'
import type { Permit } from '../types'

function isExpiringSoon(validTo: string): boolean {
  const expiryDate = new Date(validTo)
  const now = new Date()
  const daysUntil =
    (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return daysUntil <= 30 && daysUntil >= 0
}

function isExpired(validTo: string): boolean {
  return new Date(validTo) < new Date()
}

type PermitActions = {
  onEdit: (permit: Permit) => void
  onDelete: (permit: Permit) => void
  onAssign: (permit: Permit) => void
  onRelease: (permit: Permit) => void
  onMarkUsed: (permit: Permit) => void
}

export function usePermitColumns({
  onEdit,
  onDelete,
  onAssign,
  onRelease,
  onMarkUsed,
}: PermitActions) {
  const { t } = useTranslation('permits')
  return useMemo<ColumnDef<Permit>[]>(
    () => [
      {
        accessorKey: 'permitType',
        header: sortableHeader(t('permitType')),
        // The permit number (below) is the identifier that stays visible.
        meta: { pin: false },
        cell: ({ row }) => {
          const type = row.original.permitType
          return (
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                PERMIT_TYPE_STYLES[type]?.className
              )}
            >
              {t(`types.${type}`)}
            </span>
          )
        },
      },
      {
        accessorKey: 'countryName',
        header: sortableHeader(t('country')),
        cell: ({ row }) => (
          <BodySmall>{row.original.countryName ?? t('allCountries')}</BodySmall>
        ),
      },
      {
        accessorKey: 'permitNumber',
        header: sortableHeader(t('number')),
        meta: { pin: 'left' },
        cell: ({ row }) => (
          <BodySmall className="font-medium">
            {row.original.permitNumber}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'validFrom',
        header: sortableHeader(t('validFrom')),
        cell: ({ row }) => formatDate(row.original.validFrom),
      },
      {
        accessorKey: 'validTo',
        header: sortableHeader(t('validTo')),
        cell: ({ row }) => {
          const val = row.original.validTo
          const expired = isExpired(val)
          const expiring = isExpiringSoon(val)
          return (
            <span
              className={
                expired
                  ? 'text-destructive-text font-medium'
                  : expiring
                    ? 'font-medium text-amber-700 dark:text-amber-400'
                    : ''
              }
            >
              {formatDate(val)}
            </span>
          )
        },
      },
      {
        accessorKey: 'status',
        header: sortableHeader('Status'),
        cell: ({ row }) => {
          const statusConfig = PERMIT_STATUS_COLORS[row.original.status]
          return (
            <Badge variant={statusConfig?.variant ?? 'outline'}>
              {t(`status.${row.original.status}`)}
            </Badge>
          )
        },
      },
      actionsColumn({
        onEdit,
        onDelete,
        canDelete: (p) => p.status === 'AVAILABLE' || p.status === 'EXPIRED',
        actions: [
          {
            label: t('assign'),
            icon: Truck,
            onSelect: onAssign,
            visible: (p) => p.status === 'AVAILABLE',
          },
          {
            label: t('release'),
            icon: Unlock,
            onSelect: onRelease,
            visible: (p) => p.status === 'ASSIGNED',
          },
          {
            label: t('markUsed'),
            icon: CheckCircle2,
            onSelect: onMarkUsed,
            visible: (p) => p.status === 'ASSIGNED' || p.status === 'IN_USE',
          },
        ],
      }),
    ],
    [t, onEdit, onDelete, onAssign, onRelease, onMarkUsed]
  )
}
