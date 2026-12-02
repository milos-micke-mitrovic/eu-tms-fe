import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import {
  actionsColumn,
  sortableHeader,
  type ActionsColumnOptions,
} from '@/shared/ui/data-table'
import { StatusBadge, type StatusConfig } from '@/shared/components'
import { BodySmall } from '@/shared/ui/typography'
import type { TrailerListItem, TrailerStatus } from '../types'

const statusConfig: Record<TrailerStatus, StatusConfig> = {
  ACTIVE: { color: 'success' },
  IN_SERVICE: { color: 'warning' },
  INACTIVE: { variant: 'outline' },
}

export function useTrailerColumns(
  actions: ActionsColumnOptions<TrailerListItem>
) {
  const { t } = useTranslation('fleet')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<TrailerListItem>[]>(
    () => [
      {
        accessorKey: 'regNumber',
        header: sortableHeader(t('trailers.regNumber')),
        cell: ({ row }) => (
          <BodySmall className="font-medium">
            {row.original.regNumber}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'type',
        header: sortableHeader(t('trailers.type')),
        cell: ({ row }) => t(`trailers.trailerTypes.${row.original.type}`),
      },
      {
        accessorKey: 'lengthM',
        header: t('trailers.length'),
        cell: ({ row }) => row.original.lengthM ?? '—',
      },
      {
        accessorKey: 'capacityKg',
        header: sortableHeader(t('trailers.capacity')),
        cell: ({ row }) => row.original.capacityKg ?? '—',
      },
      {
        accessorKey: 'status',
        header: sortableHeader(t('trailers.status')),
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            config={statusConfig}
            label={t(`trailers.statuses.${row.original.status}`)}
          />
        ),
      },
      actionsColumn({ onEdit, onDelete }),
    ],
    [t, onEdit, onDelete]
  )
}
