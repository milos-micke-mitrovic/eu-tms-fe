import { useState, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ColumnDef, PaginationState } from '@tanstack/react-table'
import { Plus, Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import { useDebounce, useTableSort } from '@/shared/hooks'
import { useAuth } from '@/features/auth'
import { Button } from '@/shared/ui/button'
import { Badge } from '@/shared/ui/badge'
import { Select } from '@/shared/ui/select'
import { SearchInput } from '@/shared/components'
import { DataTable } from '@/shared/ui/data-table'
import { DataTableColumnHeader } from '@/shared/ui/data-table/data-table-column-header'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/overlay/dropdown-menu'
import { ConfirmDialog } from '@/shared/ui/overlay/confirm-dialog'
import { CodebookDetailSheet, type DetailRow } from './codebook-detail-sheet'
import type { PageResponse, CodebookListParams } from '../types'

type CodebookEntity = {
  id: number
  active: boolean
  createdAt?: string
  updatedAt?: string
}

type SectionApi<T> = {
  useList: (params: CodebookListParams) => {
    data?: PageResponse<T>
    isLoading: boolean
    error?: unknown
    refetch: () => Promise<unknown>
  }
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

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [activeFilter, setActiveFilter] = useState('')
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  })
  const { sorting, onSortingChange, sortBy, sortDir } = useTableSort(
    'name',
    'asc'
  )

  const [editing, setEditing] = useState<T | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)
  const [detailItem, setDetailItem] = useState<T | null>(null)

  // Server-side: search + active filter + sort are all sent to the BE.
  const { data, isLoading, error, refetch } = api.useList({
    search: debouncedSearch || undefined,
    active: activeFilter === '' ? undefined : activeFilter === 'true',
    page: pagination.pageIndex,
    size: pagination.pageSize,
    sortBy,
    sortDir,
  })
  const removeMutation = api.useRemove()

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await removeMutation.mutateAsync(deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // global error handler shows toast
    }
  }

  const columns = useMemo<ColumnDef<T>[]>(() => {
    const statusColumn: ColumnDef<T> = {
      accessorKey: 'active',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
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
      cols.push({
        id: 'actions',
        header: () => (
          <span className="sr-only">{t('common:actions.edit')}</span>
        ),
        cell: ({ row }) => (
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={t('common:aria.openMenu')}
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditing(row.original)}>
                  <Pencil className="mr-2 size-4" />
                  {t('common:actions.edit')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => setDeleteTarget(row.original)}
                >
                  <Trash2 className="mr-2 size-4" />
                  {t('common:actions.delete')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
        size: 50,
      })
    }
    return cols
  }, [dataColumns, canWrite, t])

  const activeOptions = [
    { value: 'true', label: t('active') },
    { value: 'false', label: t('inactive') },
  ]

  const isFiltered = !!debouncedSearch || activeFilter !== ''

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-4">
      {/* Filters only — the "Add" button lives in the page header title row. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={searchPlaceholder ?? t('common:actions.search')}
          className="w-full sm:w-64"
        />
        <Select
          options={activeOptions}
          value={activeFilter}
          onChange={setActiveFilter}
          clearable
          placeholder="Status"
          className="w-full sm:w-44"
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.content ?? []}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        manualPagination
        pageCount={data?.totalPages ?? 0}
        totalCount={data?.totalElements ?? 0}
        pageIndex={pagination.pageIndex}
        pageSize={pagination.pageSize}
        onPaginationChange={setPagination}
        manualSorting
        sorting={sorting}
        onSortingChange={onSortingChange}
        onRowClick={setDetailItem}
        isFiltered={isFiltered}
        onClearFilters={() => {
          setSearch('')
          setActiveFilter('')
        }}
        getRowName={getRowName}
        emptyAction={
          canWrite ? (
            <Button onClick={() => onCreateOpenChange(true)}>
              <Plus className="mr-2 size-4" />
              {t('common:actions.add')}
            </Button>
          ) : undefined
        }
      />

      {renderForm({
        open: createOpen || !!editing,
        onClose: () => {
          setEditing(null)
          onCreateOpenChange(false)
        },
        item: editing,
      })}

      <CodebookDetailSheet
        open={!!detailItem}
        onClose={() => setDetailItem(null)}
        title={detailItem ? getRowName(detailItem) : ''}
        rows={detailItem ? detailRows(detailItem) : []}
        active={detailItem?.active ?? false}
        createdAt={detailItem?.createdAt}
        updatedAt={detailItem?.updatedAt}
        onEdit={
          canWrite && detailItem
            ? () => {
                const item = detailItem
                setDetailItem(null)
                setEditing(item)
              }
            : undefined
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={t('delete.title')}
        description={
          deleteTarget
            ? t('delete.description', { name: getRowName(deleteTarget) })
            : ''
        }
        loading={removeMutation.isPending}
      />
    </div>
  )
}
