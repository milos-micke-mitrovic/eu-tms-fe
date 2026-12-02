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
import { usePartnerList } from '../api/use-partners'
import { useDeletePartner } from '../api/use-partner-mutations'
import { usePartnerColumns } from '../components/partner-columns'
import { PartnerForm } from '../components/partner-form'
import { PartnerDetailSheet } from '../components/partner-detail-sheet'

const TYPES = ['CLIENT', 'SUPPLIER', 'BOTH'] as const

const filters = {
  search: urlParam.string(),
  partnerType: urlParam.oneOf(TYPES),
}

export function PartnersPage() {
  const { t } = useTranslation('partners')
  usePageTitle(t('title'))
  const crud = useCrudPage({
    filters,
    useList: usePartnerList,
    remove: useDeletePartner(),
  })
  const columns = usePartnerColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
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
        <Select
          options={TYPES.map((v) => ({
            value: v,
            label: t(`partnerTypes.${v}`),
          }))}
          value={crud.filters.partnerType}
          clearable
          onChange={(v) => crud.setFilter('partnerType', v)}
          className="w-full sm:w-44"
          placeholder={t('type')}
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
      <PartnerForm
        open={crud.form.open}
        onClose={crud.form.close}
        partner={crud.form.item}
      />
      <PartnerDetailSheet
        partner={crud.detail.item}
        open={!!crud.detail.item}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
