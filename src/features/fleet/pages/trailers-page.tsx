import { useTranslation } from 'react-i18next'
import { usePageTitle, useCrudPage } from '@/shared/hooks'
import { CreateButton, PageHeader } from '@/shared/components'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { DataTable } from '@/shared/ui/data-table'
import { useTrailerList } from '../api/use-trailers'
import { useDeleteTrailer } from '../api/use-trailer-mutations'
import { useTrailerColumns } from '../components/trailer-columns'
import { TrailerForm } from '../components/trailer-form'
import { TrailerDetailSheet } from '../components/trailer-detail-sheet'

export function TrailersPage() {
  const { t } = useTranslation('fleet')
  usePageTitle(t('trailers.title'))
  const crud = useCrudPage({
    useList: useTrailerList,
    remove: useDeleteTrailer(),
  })
  const columns = useTrailerColumns({
    onEdit: crud.form.openEdit,
    onDelete: crud.remove.request,
  })
  const addLabel = t('trailers.addNew')

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-6">
      <PageHeader
        title={t('trailers.title')}
        action={
          <CreateButton label={addLabel} onClick={crud.form.openCreate} />
        }
      />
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
      <TrailerForm
        open={crud.form.open}
        onClose={crud.form.close}
        trailer={crud.form.item}
      />
      <TrailerDetailSheet
        trailer={crud.detail.item}
        open={!!crud.detail.item}
        onClose={crud.detail.close}
        onEdit={crud.detail.edit}
      />
      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
