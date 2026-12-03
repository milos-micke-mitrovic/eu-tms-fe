import { useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ShieldCheck, Clock, CheckCircle2, AlertTriangle } from 'lucide-react'
import { usePageTitle, useCrudPage, urlParam } from '@/shared/hooks'
import { CreateButton, FilterBar, PageHeader } from '@/shared/components'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { DataTable } from '@/shared/ui/data-table'
import { Select } from '@/shared/ui/select'
import { Caption } from '@/shared/ui/typography'
import { usePermits } from '../api/use-permits'
import {
  useDeletePermit,
  useReleasePermit,
  useMarkPermitUsed,
} from '../api/use-permit-mutations'
import { usePermitColumns } from '../components/permit-columns'
import { PermitForm } from '../components/permit-form'
import { PermitDetailSheet } from '../components/permit-detail-sheet'
import { PermitAssignDialog } from '../components/permit-assign-dialog'
import type { Permit } from '../types'

const TYPES = ['CEMT', 'BILATERAL', 'ECMT'] as const
const STATUSES = ['AVAILABLE', 'ASSIGNED', 'IN_USE', 'EXPIRED', 'USED'] as const

const filters = {
  permitType: urlParam.oneOf(TYPES),
  status: urlParam.oneOf(STATUSES),
}

export function PermitsPage() {
  const { t } = useTranslation('permits')
  usePageTitle(t('title'))
  const crud = useCrudPage({
    filters,
    useList: usePermits,
    remove: useDeletePermit(),
    // Server has no sorting for permits; the table sorts the current page.
    sortable: false,
  })
  const [assignPermitId, setAssignPermitId] = useState<number | null>(null)
  const releaseMutation = useReleasePermit()
  const markUsedMutation = useMarkPermitUsed()

  // Summary counts from current page data
  const rows = crud.list.rows
  const summary = useMemo(() => {
    const now = new Date()
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    return {
      available: rows.filter((p) => p.status === 'AVAILABLE').length,
      assigned: rows.filter((p) => p.status === 'ASSIGNED').length,
      expiringSoon: rows.filter((p) => {
        const expiry = new Date(p.validTo)
        return (
          expiry >= now &&
          expiry <= thirtyDaysFromNow &&
          p.status !== 'EXPIRED' &&
          p.status !== 'USED'
        )
      }).length,
      expired: rows.filter((p) => p.status === 'EXPIRED').length,
    }
  }, [rows])

  const handleAssign = useCallback((permit: Permit) => {
    setAssignPermitId(permit.id)
  }, [])

  const handleRelease = useCallback(
    async (permit: Permit) => {
      try {
        await releaseMutation.mutateAsync(permit.id)
      } catch {
        // global error handler shows toast
      }
    },
    [releaseMutation]
  )

  const handleMarkUsed = useCallback(
    async (permit: Permit) => {
      try {
        await markUsedMutation.mutateAsync(permit.id)
      } catch {
        // global error handler shows toast
      }
    },
    [markUsedMutation]
  )

  const columns = usePermitColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
    onAssign: handleAssign,
    onRelease: handleRelease,
    onMarkUsed: handleMarkUsed,
  })
  const addLabel = t('addNew')

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('title')}
        action={
          <CreateButton label={addLabel} onClick={crud.form.openCreate} />
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <Caption className="text-muted-foreground">
              {t('summary.available')}
            </Caption>
            <p className="text-2xl font-semibold">{summary.available}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <Caption className="text-muted-foreground">
              {t('summary.assigned')}
            </Caption>
            <p className="text-2xl font-semibold">{summary.assigned}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400">
            <Clock className="size-5" />
          </div>
          <div>
            <Caption className="text-muted-foreground">
              {t('summary.expiringSoon')}
            </Caption>
            <p className="text-2xl font-semibold">{summary.expiringSoon}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border p-4">
          <div className="flex size-10 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <Caption className="text-muted-foreground">
              {t('summary.expired')}
            </Caption>
            <p className="text-2xl font-semibold">{summary.expired}</p>
          </div>
        </div>
      </div>

      <FilterBar>
        <Select
          options={TYPES.map((v) => ({ value: v, label: t(`types.${v}`) }))}
          value={crud.filters.permitType}
          onChange={(v) => crud.setFilter('permitType', v)}
          className="w-full sm:w-44"
          placeholder={t('permitType')}
        />
        <Select
          options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))}
          value={crud.filters.status}
          onChange={(v) => crud.setFilter('status', v)}
          className="w-full sm:w-44"
          placeholder={'Status'}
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

      <PermitDetailSheet
        permit={crud.detail.item}
        open={!!crud.detail.item}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />

      <PermitForm
        open={crud.form.open}
        onClose={crud.form.close}
        permit={crud.form.item}
      />
      {/* Assign Dialog */}
      {assignPermitId !== null && (
        <PermitAssignDialog
          permitId={assignPermitId}
          open={assignPermitId !== null}
          onClose={() => setAssignPermitId(null)}
        />
      )}

      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
