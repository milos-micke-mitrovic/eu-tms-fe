import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { FileCode, FileText } from 'lucide-react'
import {
  actionsColumn,
  sortableHeader,
  type ActionsColumnOptions,
} from '@/shared/ui/data-table'
import { BodySmall } from '@/shared/ui/typography'
import { formatDate, formatCurrency, cn } from '@/shared/utils'
import { downloadFile } from '@/shared/utils/download-file'
import { InvoiceStatusBadge } from './invoice-status-badge'
import type { InvoiceListItem } from '../api/use-invoices'
import type { InvoiceStatus } from '../types'

export function useInvoiceColumns(
  actions: ActionsColumnOptions<InvoiceListItem>
) {
  const { t } = useTranslation('finance')
  const { onEdit, onDelete } = actions
  return useMemo<ColumnDef<InvoiceListItem>[]>(
    () => [
      {
        accessorKey: 'invoiceNumber',
        header: sortableHeader(t('invoices.invoiceNumber')),
        cell: ({ row }) => (
          <BodySmall className="font-mono font-medium">
            {row.original.invoiceNumber}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'partner',
        header: t('invoices.partner'),
        cell: ({ row }) => row.original.partner?.name ?? '—',
      },
      {
        accessorKey: 'invoiceDate',
        header: sortableHeader(t('invoices.issueDate')),
        cell: ({ row }) => formatDate(row.original.invoiceDate),
      },
      {
        accessorKey: 'dueDate',
        header: t('invoices.dueDate'),
        cell: ({ row }) => {
          const isPastDue =
            new Date(row.original.dueDate) < new Date() &&
            row.original.paymentStatus !== 'PAID'
          return (
            <span
              className={cn(isPastDue && 'text-destructive-text font-medium')}
            >
              {formatDate(row.original.dueDate)}
            </span>
          )
        },
      },
      {
        accessorKey: 'currency',
        header: t('invoices.currency'),
        cell: ({ row }) => row.original.currency,
        size: 80,
      },
      {
        accessorKey: 'total',
        header: sortableHeader(t('invoices.totalAmount')),
        cell: ({ row }) => (
          <BodySmall className="font-medium">
            {formatCurrency(row.original.total, row.original.currency)}
          </BodySmall>
        ),
      },
      {
        accessorKey: 'paymentStatus',
        header: t('invoices.status'),
        cell: ({ row }) => (
          <InvoiceStatusBadge
            status={row.original.paymentStatus as InvoiceStatus}
          />
        ),
      },
      actionsColumn({
        onEdit,
        onDelete,
        actions: [
          {
            label: t('invoices.actions.downloadPdf'),
            icon: FileText,
            onSelect: (row) =>
              downloadFile(
                `/invoices/${row.id}/pdf`,
                `Faktura-${row.invoiceNumber}.pdf`
              ),
          },
          {
            label: t('invoices.actions.downloadXml'),
            icon: FileCode,
            onSelect: (row) =>
              downloadFile(
                `/invoices/${row.id}/xml`,
                `Faktura-${row.invoiceNumber}.xml`
              ),
          },
        ],
      }),
    ],
    [t, onEdit, onDelete]
  )
}
