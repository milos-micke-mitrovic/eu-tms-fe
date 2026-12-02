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
import type { VehicleListItem, VehicleStatus } from '../types'

const statusConfig: Record<VehicleStatus, StatusConfig> = {
  ACTIVE: { color: 'success' },
  IN_SERVICE: { color: 'warning' },
  INACTIVE: { variant: 'outline' },
}

export function useVehicleColumns(
  actions: ActionsColumnOptions<VehicleListItem>
) {
  const { t } = useTranslation('fleet')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<VehicleListItem>[]>(
    () => [
      {
        accessorKey: 'regNumber',
        header: sortableHeader(t('vehicles.regNumber')),
        cell: ({ row }) => (
          <BodySmall className="font-medium">
            {row.original.regNumber}
          </BodySmall>
        ),
      },
      { accessorKey: 'make', header: sortableHeader(t('vehicles.make')) },
      { accessorKey: 'model', header: sortableHeader(t('vehicles.model')) },
      { accessorKey: 'year', header: sortableHeader(t('vehicles.year')) },
      {
        accessorKey: 'vehicleType',
        header: sortableHeader(t('vehicles.type')),
        cell: ({ row }) =>
          t(`vehicles.vehicleTypes.${row.original.vehicleType}`),
      },
      {
        accessorKey: 'status',
        header: sortableHeader(t('vehicles.status')),
        cell: ({ row }) => (
          <StatusBadge
            status={row.original.status}
            config={statusConfig}
            label={t(`vehicles.statuses.${row.original.status}`)}
          />
        ),
      },
      {
        accessorKey: 'currentDriverName',
        header: t('vehicles.driver'),
        cell: ({ row }) => row.original.currentDriverName ?? '—',
      },
      actionsColumn({ onEdit, onDelete }),
    ],
    [t, onEdit, onDelete]
  )
}
