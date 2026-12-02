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
import type { DriverListItem, DriverStatus } from '../types'

const statusConfig: Record<DriverStatus, StatusConfig> = {
  ACTIVE: { color: 'success' },
  ON_LEAVE: { color: 'warning' },
  INACTIVE: { variant: 'outline' },
}

export function useDriverColumns(
  actions: ActionsColumnOptions<DriverListItem>
) {
  const { t } = useTranslation('fleet')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<DriverListItem>[]>(
    () => [
      {
        accessorKey: 'firstName',
        header: sortableHeader(t('drivers.firstName')),
        cell: ({ row }) => (
          <BodySmall className="font-medium">
            {row.original.firstName} {row.original.lastName}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'jmbg',
        header: sortableHeader(t('drivers.jmbg')),
        cell: ({ row }) => row.original.jmbg ?? '—',
      },
      {
        accessorKey: 'phone',
        header: sortableHeader(t('drivers.phone')),
        cell: ({ row }) => row.original.phone ?? '—',
      },
      {
        accessorKey: 'licenseCategories',
        header: sortableHeader(t('drivers.categories')),
        cell: ({ row }) => row.original.licenseCategories ?? '—',
      },
      {
        accessorKey: 'status',
        header: sortableHeader(t('common:status.active')),
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            config={statusConfig}
            label={t(`drivers.statuses.${row.original.status}`)}
          />
        ),
      },
      {
        accessorKey: 'vehicleRegNumber',
        header: t('drivers.vehicle'),
        cell: ({ row }) => row.original.vehicleRegNumber ?? '—',
      },
      actionsColumn({ onEdit, onDelete }),
    ],
    [t, onEdit, onDelete]
  )
}
