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
import { useRouteList } from '../api/use-routes'
import { useDeleteRoute } from '../api/use-route-mutations'
import { useRouteColumns } from '../components/route-columns'
import { RouteForm } from '../components/route-form'
import { RouteDetailSheet } from '../components/route-detail-sheet'
import type { RouteStatus } from '../types'

const STATUSES: RouteStatus[] = [
  'CREATED',
  'DISPATCHED',
  'IN_TRANSIT',
  'COMPLETED',
  'INVOICED',
  'PAID',
  'CANCELLED',
]
const ROUTE_TYPES = ['DOMESTIC', 'INTERNATIONAL'] as const

const filters = {
  search: urlParam.string(),
  status: urlParam.oneOf(STATUSES),
  routeType: urlParam.oneOf(ROUTE_TYPES),
}

export function RoutesPage() {
  const { t } = useTranslation('spedition')
  usePageTitle(t('routes.title'))
  const crud = useCrudPage({
    filters,
    useList: useRouteList,
    remove: useDeleteRoute(),
  })
  const columns = useRouteColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
  })
  const addLabel = t('routes.addNew')

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('routes.title')}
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
            label: t(`routes.status.${s}`),
          }))}
          value={crud.filters.status}
          clearable
          onChange={(v) => crud.setFilter('status', v)}
          className="w-full sm:w-48"
          placeholder="Status"
        />
        <Select
          options={[
            { value: 'DOMESTIC', label: t('routes.domestic') },
            { value: 'INTERNATIONAL', label: t('routes.international') },
          ]}
          value={crud.filters.routeType}
          clearable
          onChange={(v) => crud.setFilter('routeType', v)}
          className="w-full sm:w-48"
          placeholder={t('routes.routeType')}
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
      {crud.form.open && (
        <RouteForm
          open={crud.form.open}
          onClose={crud.form.close}
          route={crud.form.item}
        />
      )}
      <RouteDetailSheet
        open={!!crud.detail.id}
        onClose={crud.detail.close}
        routeId={crud.detail.id}
        onEdit={crud.form.openEdit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
