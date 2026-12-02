import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import {
  actionsColumn,
  sortableHeader,
  type ActionsColumnOptions,
} from '@/shared/ui/data-table'
import { Badge } from '@/shared/ui/badge'
import { BodySmall } from '@/shared/ui/typography'
import type { PartnerListItem, PartnerType } from '../types'

const typeConfig: Record<
  PartnerType,
  {
    variant?: 'default' | 'secondary' | 'outline'
    color?: 'success' | 'info' | 'warning'
  }
> = {
  CLIENT: { color: 'info' },
  SUPPLIER: { color: 'warning' },
  BOTH: { color: 'success' },
}

export function usePartnerColumns(
  actions: ActionsColumnOptions<PartnerListItem>
) {
  const { t } = useTranslation('partners')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<PartnerListItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: sortableHeader(t('name')),
        cell: ({ row }) => (
          <BodySmall className="font-medium">{row.original.name}</BodySmall>
        ),
      },
      {
        accessorKey: 'pib',
        header: sortableHeader(t('pib')),
        cell: ({ row }) => row.original.pib ?? '—',
      },
      {
        accessorKey: 'city',
        header: sortableHeader(t('city')),
        cell: ({ row }) => row.original.city ?? '—',
      },
      {
        accessorKey: 'partnerType',
        header: sortableHeader(t('type')),
        cell: ({ row }) => (
          <Badge
            variant={
              typeConfig[row.original.partnerType as PartnerType]?.variant
            }
            color={typeConfig[row.original.partnerType as PartnerType]?.color}
          >
            {t(`partnerTypes.${row.original.partnerType}`)}
          </Badge>
        ),
      },
      {
        accessorKey: 'phone',
        header: t('phone'),
        cell: ({ row }) => row.original.phone ?? '—',
      },
      {
        accessorKey: 'email',
        header: t('email'),
        cell: ({ row }) => row.original.email ?? '—',
      },
      actionsColumn({ onEdit, onDelete }),
    ],
    [t, onEdit, onDelete]
  )
}
