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
import { useVehicleList } from '../api/use-vehicles'
import { useDeleteVehicle } from '../api/use-vehicle-mutations'
import { useVehicleColumns } from '../components/vehicle-columns'
import { VehicleForm } from '../components/vehicle-form'
import { VehicleDetailSheet } from '../components/vehicle-detail-sheet'

const STATUSES = ['ACTIVE', 'IN_SERVICE', 'INACTIVE'] as const
const TYPES = ['TRUCK', 'TRACTOR', 'TRAILER', 'SEMI_TRAILER'] as const

const filters = {
  search: urlParam.string(),
  status: urlParam.oneOf(STATUSES),
  vehicleType: urlParam.oneOf(TYPES),
}

export function VehiclesPage() {
  const { t } = useTranslation('fleet')
  usePageTitle(t('vehicles.title'))
  const crud = useCrudPage({
    filters,
    useList: useVehicleList,
    remove: useDeleteVehicle(),
    getRowName: (v) => v.regNumber,
    formById: true,
  })
  const columns = useVehicleColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
  })
  const addLabel = t('vehicles.addNew')

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('vehicles.title')}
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
            label: t(`vehicles.statuses.${s}`),
          }))}
          value={crud.filters.status}
          onChange={(v) => crud.setFilter('status', v)}
          className="w-full sm:w-44"
          placeholder={t('vehicles.status')}
        />
        <Select
          options={TYPES.map((v) => ({
            value: v,
            label: t(`vehicles.vehicleTypes.${v}`),
          }))}
          value={crud.filters.vehicleType}
          onChange={(v) => crud.setFilter('vehicleType', v)}
          className="w-full sm:w-44"
          placeholder={t('vehicles.type')}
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

      <VehicleForm
        open={crud.form.open}
        onClose={crud.form.close}
        vehicleId={crud.form.id != null ? String(crud.form.id) : null}
      />
      <VehicleDetailSheet
        vehicleId={crud.detail.id}
        open={!!crud.detail.id}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
