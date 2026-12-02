import { useCallback } from 'react'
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
import { Switch } from '@/shared/ui/switch'
import { Label } from '@/shared/ui/label'
import { useTenantList } from '../api/use-tenants'
import {
  useDeleteTenant,
  useToggleTenantStatus,
} from '../api/use-tenant-mutations'
import { useTenantColumns } from '../components/tenant-columns'
import { TenantForm } from '../components/tenant-form'
import { TenantDetailSheet } from '../components/tenant-detail-sheet'
import type { Tenant } from '../types'

const filters = {
  search: urlParam.string(),
  activeOnly: urlParam.boolean(),
}

export function TenantsPage() {
  const { t } = useTranslation('tenants')
  usePageTitle(t('title'))
  const crud = useCrudPage({
    filters,
    useList: useTenantList,
    remove: useDeleteTenant(),
    // Tenants are a small, unpaged list sorted by id client-side.
    paginated: false,
    sortable: false,
  })
  const toggleMutation = useToggleTenantStatus()
  const handleToggleStatus = useCallback(
    (tenant: Tenant) => toggleMutation.mutate(tenant.id),
    [toggleMutation]
  )
  const columns = useTenantColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
    onToggleStatus: handleToggleStatus,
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
      <FilterBar>
        <SearchInput
          value={crud.filters.search}
          onChange={(v) => crud.setFilter('search', v)}
          placeholder={t('common:actions.search')}
          className="w-full sm:w-64"
        />
        <div className="flex items-center gap-2">
          <Switch
            id="active-only"
            checked={crud.filters.activeOnly}
            onCheckedChange={(v) => crud.setFilter('activeOnly', v)}
          />
          <Label htmlFor="active-only">{t('activeOnly')}</Label>
        </div>
      </FilterBar>
      <DataTable
        columns={columns}
        {...crud.tableProps}
        // Unpaged list: no "filtered" empty state, highlight or clear action.
        isFiltered={false}
        pagination={false}
        emptyText={t('title')}
        emptyAction={
          <CreateButton
            size="sm"
            label={addLabel}
            onClick={crud.form.openCreate}
          />
        }
      />

      <TenantDetailSheet
        tenant={crud.detail.item}
        open={!!crud.detail.item}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />
      <TenantForm
        open={crud.form.open}
        onClose={crud.form.close}
        tenant={crud.form.item}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
