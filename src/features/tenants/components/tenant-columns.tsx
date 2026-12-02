import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { Power } from 'lucide-react'
import { formatDate } from '@/shared/utils'
import { Badge } from '@/shared/ui/badge'
import { actionsColumn } from '@/shared/ui/data-table'
import type { Tenant } from '../types'

type TenantActions = {
  onEdit: (tenant: Tenant) => void
  onDelete: (tenant: Tenant) => void
  onToggleStatus: (tenant: Tenant) => void
}

export function useTenantColumns({
  onEdit,
  onDelete,
  onToggleStatus,
}: TenantActions) {
  const { t } = useTranslation('tenants')
  return useMemo<ColumnDef<Tenant>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('columns.name'),
      },
      {
        accessorKey: 'subdomain',
        header: t('columns.code'),
        cell: ({ row }) => (
          <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-sm">
            {row.original.subdomain}
          </code>
        ),
      },
      {
        accessorKey: 'active',
        header: t('columns.status'),
        cell: ({ row }) =>
          row.original.active ? (
            <Badge color="success">{t('status.active')}</Badge>
          ) : (
            <Badge variant="outline">{t('status.inactive')}</Badge>
          ),
      },
      {
        accessorKey: 'createdAt',
        header: t('columns.createdAt'),
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      actionsColumn({
        onEdit,
        onDelete,
        actions: [
          { label: t('toggleStatus'), icon: Power, onSelect: onToggleStatus },
        ],
      }),
    ],
    [t, onEdit, onDelete, onToggleStatus]
  )
}
