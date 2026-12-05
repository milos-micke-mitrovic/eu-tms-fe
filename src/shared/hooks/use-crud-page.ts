import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useUrlTableState,
  type FilterSchema,
  type TableQuery,
  type UrlTableStateOptions,
} from './use-url-table-state'
import {
  EXPORT_LIMIT,
  type ExportSource,
} from '@/shared/ui/data-table/table-export'

/** What a list page's data hook must return (see `toListResult`). */
export type ListResult<T> = {
  rows: T[]
  pageCount?: number
  totalCount?: number
  loading: boolean
  error?: unknown
  refetch: () => unknown
}

type Identified = { id: string | number }

export type CrudPageOptions<
  T extends Identified,
  F extends FilterSchema,
> = UrlTableStateOptions<F> & {
  /** Data hook for the list; receives debounced filters + page/size/sort. */
  useList: (query: TableQuery<F>) => ListResult<T>
  /** Delete mutation; wires the ConfirmDialog. */
  remove?: {
    mutateAsync: (id: T['id']) => Promise<unknown>
    isPending: boolean
  }
  /** Used for name-based highlight (`?highlight=`). */
  getRowName?: (row: T) => string
  /**
   * The edit form loads its own data by id (e.g. `<VehicleForm vehicleId>`),
   * so "Edit" in a deep-linked drawer works even when the row isn't on the
   * current page. Use `form.id` instead of `form.item`.
   */
  formById?: boolean
  /** `false` → no server sorting (the table sorts the current page). */
  sortable?: boolean
  /** `false` → no server pagination (the table paginates client-side). */
  paginated?: boolean
  deleteConfirm?: {
    title?: string
    description?: string | ((row: T) => string)
  }
}

/**
 * Everything a standard list page needs: URL-backed table state, the list
 * query, create/edit form state, the `?id=` detail drawer, and delete
 * confirmation. Pages spread `tableProps` onto `<DataTable>` and
 * `deleteDialogProps` onto `<ConfirmDialog>`.
 */
export function useCrudPage<T extends Identified, F extends FilterSchema>(
  options: CrudPageOptions<T, F>
) {
  const { t } = useTranslation('common')
  const {
    useList,
    remove,
    getRowName,
    sortable = true,
    paginated = true,
    deleteConfirm,
    formById = false,
  } = options
  const state = useUrlTableState<F>(options)
  const list = useList(state.query)

  // ── Form (create / edit) ──
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<T | null>(null)
  const [editingId, setEditingId] = useState<string | number | null>(null)

  // ── Detail drawer (`?id=`) ──
  const [closedId, setClosedId] = useState<string | number | null>(null)
  const detailItem = useMemo(
    () =>
      state.detailId == null
        ? null
        : (list.rows.find((r) => String(r.id) === state.detailId) ?? null),
    [list.rows, state.detailId]
  )
  const { openDetail: openDetailId, closeDetail: closeDetailId } = state

  const openDetail = useCallback(
    (row: T) => openDetailId(row.id),
    [openDetailId]
  )
  const closeDetail = useCallback(() => {
    // Highlight the row we came from, like returning focus.
    if (state.detailId != null) {
      setClosedId(detailItem?.id ?? state.detailId)
    }
    closeDetailId()
  }, [closeDetailId, state.detailId, detailItem])

  // An edit started from a detail drawer returns to that drawer when the form
  // closes (saved or cancelled), so ✕ goes one step back instead of dropping
  // the user at the table.
  const [returnToDetailId, setReturnToDetailId] = useState<
    string | number | null
  >(null)

  const openCreate = useCallback(() => {
    setReturnToDetailId(null)
    setEditing(null)
    setEditingId(null)
    setFormOpen(true)
  }, [])
  const openEdit = useCallback(
    (row: T) => {
      setEditing(row)
      setEditingId(row.id)
      setFormOpen(true)
      if (state.detailId != null) closeDetailId()
    },
    [state.detailId, closeDetailId]
  )
  const closeForm = useCallback(() => {
    setFormOpen(false)
    setEditing(null)
    setEditingId(null)
    if (returnToDetailId != null) {
      openDetailId(returnToDetailId)
      setReturnToDetailId(null)
    }
  }, [returnToDetailId, openDetailId])

  // ── Delete ──
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)
  const requestDelete = useCallback((row: T) => setDeleteTarget(row), [])
  const confirmDelete = async () => {
    if (!deleteTarget || !remove) return
    try {
      await remove.mutateAsync(deleteTarget.id)
      setDeleteTarget(null)
    } catch {
      // global error handler shows toast
    }
  }
  const description = deleteConfirm?.description
  const deleteDialogProps = {
    open: !!deleteTarget,
    onOpenChange: (open: boolean) => {
      if (!open) setDeleteTarget(null)
    },
    onConfirm: () => void confirmDelete(),
    title: deleteConfirm?.title ?? t('deleteConfirm.title'),
    description:
      typeof description === 'function'
        ? deleteTarget
          ? description(deleteTarget)
          : ''
        : (description ?? t('deleteConfirm.description')),
    loading: remove?.isPending ?? false,
  }

  // "Export" loads every filtered row through the same list hook.
  const exportSource = useMemo<ExportSource<T>>(
    () => ({
      useList,
      query: { ...state.query, page: 0, size: EXPORT_LIMIT },
    }),
    [useList, state.query]
  )

  const tableProps = {
    data: list.rows,
    isLoading: list.loading,
    error: list.error,
    onRetry: () => void list.refetch(),
    onRowClick: openDetail,
    isFiltered: state.isFiltered,
    onClearFilters: state.clearFilters,
    highlightId: closedId,
    highlightName: state.highlightName,
    getRowName,
    ...(paginated
      ? {
          manualPagination: true,
          pageCount: list.pageCount ?? 0,
          totalCount: list.totalCount ?? 0,
          pageIndex: state.pagination.pageIndex,
          pageSize: state.pagination.pageSize,
          onPaginationChange: state.onPaginationChange,
          exportSource,
        }
      : {}),
    ...(sortable
      ? {
          manualSorting: true,
          sorting: state.sorting,
          onSortingChange: state.onSortingChange,
        }
      : {}),
  }

  return {
    ...state,
    list,
    form: {
      open: formOpen,
      /** Row being edited (null when creating). */
      item: editing,
      /** Id being edited (also set for `formById` edits from a deep link). */
      id: editingId,
      openCreate,
      openEdit,
      close: closeForm,
    },
    detail: {
      /** Raw `?id=` value — works for deep links to rows not on this page. */
      id: state.detailId,
      /** The row for `id`, when it is on the current page. */
      item: detailItem,
      open: openDetail,
      close: closeDetail,
      /**
       * Swap the drawer for the edit form of its row. Closing the form
       * (saved or cancelled) brings the drawer back. A drawer that loaded
       * the full record can pass it as `row`.
       */
      edit: (row?: T) => {
        setReturnToDetailId(state.detailId)
        const target = row ?? detailItem
        if (target) {
          openEdit(target)
        } else if (formById && state.detailId != null) {
          setEditing(null)
          setEditingId(state.detailId)
          setFormOpen(true)
          closeDetailId()
        } else {
          setReturnToDetailId(null)
          closeDetailId()
        }
      },
    },
    remove: { target: deleteTarget, request: requestDelete },
    tableProps,
    deleteDialogProps,
  }
}

/** Adapts a paged GraphQL/REST result to `ListResult`. */
export function toListResult<T>(
  query: { loading: boolean; error?: unknown; refetch: () => unknown },
  page:
    | { content: T[]; totalPages: number; totalElements: number }
    | null
    | undefined
): ListResult<T> {
  return {
    rows: page?.content ?? [],
    pageCount: page?.totalPages ?? 0,
    totalCount: page?.totalElements ?? 0,
    loading: query.loading,
    error: query.error,
    refetch: query.refetch,
  }
}
