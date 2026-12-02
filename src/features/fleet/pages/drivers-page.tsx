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
import { useDriverList } from '../api/use-drivers'
import { useDeleteDriver } from '../api/use-driver-mutations'
import { useDriverColumns } from '../components/driver-columns'
import { DriverForm } from '../components/driver-form'
import { DriverDetailSheet } from '../components/driver-detail-sheet'

const STATUSES = ['ACTIVE', 'ON_LEAVE', 'INACTIVE'] as const

const filters = {
  search: urlParam.string(),
  status: urlParam.oneOf(STATUSES),
}

export function DriversPage() {
  const { t } = useTranslation('fleet')
  usePageTitle(t('drivers.title'))
  const crud = useCrudPage({
    filters,
    useList: useDriverList,
    remove: useDeleteDriver(),
    getRowName: (d) => `${d.firstName} ${d.lastName}`,
  })
  const columns = useDriverColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
  })
  const addLabel = t('drivers.addNew')

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('drivers.title')}
        action={
          <CreateButton label={addLabel} onClick={crud.form.openCreate} />
        }
      />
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
            label: t(`drivers.statuses.${s}`),
          }))}
          value={crud.filters.status}
          clearable
          onChange={(v) => crud.setFilter('status', v)}
          className="w-full sm:w-44"
          placeholder={t('common:status.active')}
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
      <DriverForm
        open={crud.form.open}
        onClose={crud.form.close}
        driver={crud.form.item}
      />
      <DriverDetailSheet
        driverId={crud.detail.id}
        open={!!crud.detail.id}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
