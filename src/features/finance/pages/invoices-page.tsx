import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle, useCrudPage, urlParam } from '@/shared/hooks'
import {
  CreateButton,
  FilterBar,
  PageHeader,
  SearchInput,
} from '@/shared/components'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { DataTable } from '@/shared/ui/data-table'
import { Select } from '@/shared/ui/select'
import { Caption, H4 } from '@/shared/ui/typography'
import { formatCurrency, cn } from '@/shared/utils'
import { useInvoiceList } from '../api/use-invoices'
import { useDeleteInvoice } from '../api/use-invoice-mutations'
import { useInvoiceColumns } from '../components/invoice-columns'
import { InvoiceForm } from '../components/invoice-form'
import { InvoiceDetailSheet } from '../components/invoice-detail-sheet'

const STATUSES = ['UNPAID', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED'] as const

const filters = {
  search: urlParam.string(),
  status: urlParam.oneOf(STATUSES),
}

export function InvoicesPage() {
  const { t } = useTranslation('finance')
  usePageTitle(t('invoices.title'))
  const crud = useCrudPage({
    filters,
    useList: useInvoiceList,
    remove: useDeleteInvoice(),
    deleteConfirm: { description: t('invoices.confirm.delete') },
  })
  const columns = useInvoiceColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
  })
  const addLabel = t('invoices.create')

  // KPI calculations from current page data
  const rows = crud.list.rows
  const kpis = useMemo(() => {
    const totalInvoiced = rows.reduce((sum, inv) => sum + inv.total, 0)
    const totalPaid = rows
      .filter((inv) => inv.paymentStatus === 'PAID')
      .reduce((sum, inv) => sum + inv.total, 0)
    const overdueCount = rows.filter(
      (inv) => inv.paymentStatus === 'OVERDUE'
    ).length
    return { totalInvoiced, totalPaid, overdueCount }
  }, [rows])

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('invoices.title')}
        action={
          <CreateButton label={addLabel} onClick={crud.form.openCreate} />
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border p-4 text-center">
          <Caption className="text-muted-foreground">
            {t('invoices.totalAmount')}
          </Caption>
          <H4>{formatCurrency(kpis.totalInvoiced, 'RSD')}</H4>
        </div>
        <div className="rounded-lg border p-4 text-center">
          <Caption className="text-muted-foreground">
            {t('invoices.statuses.PAID')}
          </Caption>
          <H4 className="text-green-600 dark:text-green-400">
            {formatCurrency(kpis.totalPaid, 'RSD')}
          </H4>
        </div>
        <div
          className={cn(
            'rounded-lg border p-4 text-center',
            kpis.overdueCount > 0 && 'bg-red-50 dark:bg-red-950/20'
          )}
        >
          <Caption className="text-muted-foreground">
            {t('invoices.statuses.OVERDUE')}
          </Caption>
          <H4
            className={cn(
              kpis.overdueCount > 0 && 'text-red-600 dark:text-red-400'
            )}
          >
            {kpis.overdueCount}
          </H4>
        </div>
      </div>

      <FilterBar>
        <SearchInput
          value={crud.filters.search}
          onChange={(v) => crud.setFilter('search', v)}
          placeholder={t('common:actions.search')}
          className="w-full sm:w-64"
        />
        <Select
          options={STATUSES.map((s) => ({
            value: s,
            label: t(`invoices.statuses.${s}`),
          }))}
          value={crud.filters.status}
          onChange={(v) => crud.setFilter('status', v)}
          className="w-full sm:w-44"
          placeholder={t('invoices.status')}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        {...crud.tableProps}
        emptyAction={
          <CreateButton
            size="sm"
            label={addLabel}
            onClick={crud.form.openCreate}
          />
        }
      />

      <InvoiceForm
        open={crud.form.open}
        onClose={crud.form.close}
        invoice={crud.form.item}
      />
      <InvoiceDetailSheet
        open={!!crud.detail.id}
        onClose={crud.detail.close}
        invoiceId={crud.detail.id}
        onEdit={crud.detail.edit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
