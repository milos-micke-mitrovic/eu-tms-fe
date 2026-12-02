import { useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { useCrudPage, urlParam, type ListResult } from '@/shared/hooks'
import { useAuth } from '@/features/auth'
import { Badge } from '@/shared/ui/badge'
import { Select } from '@/shared/ui/select'
import { CreateButton, FilterBar, SearchInput } from '@/shared/components'
import {
  DataTable,
  actionsColumn,
  sortableHeader,
} from '@/shared/ui/data-table'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { CodebookDetailSheet, type DetailRow } from './codebook-detail-sheet'
import type { CodebookListQuery } from '../api/use-codebooks'

type CodebookEntity = {
  id: number
  active: boolean
  createdAt?: string
  updatedAt?: string
}

type SectionApi<T> = {
  useList: (params: CodebookListQuery) => ListResult<T>
  useRemove: () => {
    mutateAsync: (id: number) => Promise<unknown>
    isPending: boolean
  }
}

type FormRenderProps<T> = {
  open: boolean
  onClose: () => void
  item: T | null
}

type CodebookSectionProps<T extends CodebookEntity> = {
  api: SectionApi<T>
  /** Resource-specific data columns (Status + actions are appended automatically). */
  dataColumns: ColumnDef<T>[]
  renderForm: (props: FormRenderProps<T>) => ReactNode
  getRowName: (row: T) => string
  /** Resource-specific rows shown in the read-only detail drawer. */
  detailRows: (item: T) => DetailRow[]
  searchPlaceholder?: string
  /**
   * Create form visibility — owned by the page so the "Add" button can live in
   * the page header (title row) like every other page, not in the filter row.
   */
  createOpen: boolean
  onCreateOpenChange: (open: boolean) => void
}

const filters = {
  search: urlParam.string(),
  active: urlParam.oneOf(['true', 'false']),
}

export function CodebookSection<T extends CodebookEntity>({
  api,
  dataColumns,
  renderForm,
  getRowName,
  detailRows,
  searchPlaceholder,
  createOpen,
  onCreateOpenChange,
}: CodebookSectionProps<T>) {
  const { t } = useTranslation('codebooks')
  const { user } = useAuth()
  const canWrite = user?.role === 'ADMIN'

  // Server-side: search + active filter + sort are all sent to the BE.
  const crud = useCrudPage({
    filters,
    defaultSort: { id: 'name', desc: false },
    useList: api.useList,
    remove: api.useRemove(),
    deleteConfirm: {
      title: t('delete.title'),
      description: (row) => t('delete.description', { name: getRowName(row) }),
    },
  })
  const { openEdit } = crud.form
  const { request: requestDelete } = crud.remove

  const columns = useMemo<ColumnDef<T>[]>(() => {
    const statusColumn: ColumnDef<T> = {
      accessorKey: 'active',
      header: sortableHeader('Status'),
      cell: ({ row }) =>
        row.original.active ? (
          <Badge color="success">{t('active')}</Badge>
        ) : (
          <Badge color="muted">{t('inactive')}</Badge>
        ),
      size: 120,
    }
    const cols = [...dataColumns, statusColumn]
    if (canWrite) {
      cols.push(actionsColumn<T>({ onEdit: openEdit, onDelete: requestDelete }))
    }
    return cols
  }, [dataColumns, canWrite, t, openEdit, requestDelete])

  const detailItem = crud.detail.item

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-4">
      {/* Filters only — the "Add" button lives in the page header title row. */}
      <FilterBar>
        <SearchInput
          value={crud.filters.search}
          onChange={(v) => crud.setFilter('search', v)}
          placeholder={searchPlaceholder ?? t('common:actions.search')}
          className="w-full sm:w-64"
        />
        <Select
          options={[
            { value: 'true', label: t('active') },
            { value: 'false', label: t('inactive') },
          ]}
          value={crud.filters.active}
          onChange={(v) => crud.setFilter('active', v)}
          clearable
          placeholder="Status"
          className="w-full sm:w-44"
        />
      </FilterBar>

      <DataTable
        columns={columns}
        {...crud.tableProps}
        getRowName={getRowName}
        emptyAction={
          canWrite ? (
            <CreateButton
              label={t('common:actions.add')}
              onClick={() => onCreateOpenChange(true)}
            />
          ) : undefined
        }
      />

      {renderForm({
        open: createOpen || crud.form.open,
        onClose: () => {
          crud.form.close()
          onCreateOpenChange(false)
        },
        item: crud.form.item,
      })}

      <CodebookDetailSheet
        open={!!detailItem}
        onClose={crud.detail.close}
        title={detailItem ? getRowName(detailItem) : ''}
        rows={detailItem ? detailRows(detailItem) : []}
        active={detailItem?.active ?? false}
        createdAt={detailItem?.createdAt}
        updatedAt={detailItem?.updatedAt}
        onEdit={canWrite && detailItem ? crud.detail.edit : undefined}
      />

      <ConfirmDialog {...crud.deleteDialogProps} />
    </div>
  )
}
