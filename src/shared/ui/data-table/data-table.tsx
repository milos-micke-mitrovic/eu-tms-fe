import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type PaginationState,
} from '@tanstack/react-table'
import { useState, useRef, useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Inbox, SearchX } from 'lucide-react'
import { cn } from '@/shared/utils'
import { Skeleton } from '../skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table'
import { Spinner } from '../spinner'
import { BodySmall, Caption } from '../typography'
import { DataTablePagination } from './data-table-pagination'
import { columnPin, columnPinClass, columnVisibilityClass } from './column-meta'

/** Falls back to `row.id` when the page doesn't pass `getRowId`. */
function defaultRowId(row: unknown): string | number | undefined {
  if (typeof row !== 'object' || row === null || !('id' in row))
    return undefined
  const { id } = row
  return typeof id === 'string' || typeof id === 'number' ? id : undefined
}

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  pagination?: boolean
  pageSize?: number
  pageIndex?: number
  pageSizeOptions?: number[]
  manualPagination?: boolean
  pageCount?: number
  totalCount?: number
  onPaginationChange?: (pagination: PaginationState) => void
  manualSorting?: boolean
  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  loading?: boolean
  isLoading?: boolean
  /** Query error (Apollo/TanStack). When set and there are no rows, an error state with retry replaces the empty state. */
  error?: unknown
  /** Retry handler for the error state — usually the query's `refetch`. */
  onRetry?: () => void
  emptyText?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  isFiltered?: boolean
  onClearFilters?: () => void
  onRowClick?: (row: TData) => void
  highlightId?: string | number | null
  highlightName?: string | null
  getRowId?: (row: TData) => string | number
  getRowName?: (row: TData) => string
  /** Accessible label for the table */
  'aria-label'?: string
}

/**
 * True for a plain click on the row itself. Clicks on controls inside the row
 * (buttons, links, inputs, menus) and clicks bubbling from portals (a menu or
 * dialog opened from the row: React propagates those through the row even
 * though they are elsewhere in the DOM) must not open the row's drawer.
 */
export function isRowClick(e: React.MouseEvent<HTMLElement>): boolean {
  const target = e.target as Element | null
  if (!target || !e.currentTarget.contains(target)) return false
  return !target.closest(
    'button, a, input, select, textarea, label, [role="menuitem"], [role="checkbox"], [role="switch"], [data-no-row-click]'
  )
}

export function DataTable<TData, TValue>({
  columns,
  data,
  pagination = true,
  pageSize: initialPageSize = 10,
  pageIndex: initialPageIndex = 0,
  pageSizeOptions = [10, 20, 50, 100],
  manualPagination = false,
  pageCount,
  totalCount,
  onPaginationChange,
  manualSorting = false,
  sorting: externalSorting,
  onSortingChange,
  loading = false,
  isLoading = false,
  error,
  onRetry,
  emptyText,
  emptyDescription,
  emptyAction,
  isFiltered = false,
  onClearFilters,
  onRowClick,
  highlightId,
  highlightName,
  getRowId,
  getRowName,
  'aria-label': ariaLabel,
}: DataTableProps<TData, TValue>) {
  const { t } = useTranslation('common')
  const resolvedEmptyText = emptyText ?? t('table.noResults')
  const [internalSorting, setInternalSorting] = useState<SortingState>([])
  const sorting = externalSorting ?? internalSorting
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [internalPagination, setInternalPagination] = useState<PaginationState>(
    {
      pageIndex: initialPageIndex,
      pageSize: initialPageSize,
    }
  )
  // Server-paginated tables are fully controlled by the page (e.g. URL state),
  // so back/forward and deep links move the table too.
  const controlledPagination = manualPagination && !!onPaginationChange
  const paginationState = controlledPagination
    ? { pageIndex: initialPageIndex, pageSize: initialPageSize }
    : internalPagination

  const isTableLoading = loading || isLoading

  // Keep previous data visible during loading
  const previousDataRef = useRef<TData[]>(data)
  useEffect(() => {
    if (!isTableLoading && data.length > 0) {
      previousDataRef.current = data
    }
  }, [data, isTableLoading])

  // Use previous data while loading, current data otherwise
  const displayData =
    isTableLoading && data.length === 0 ? previousDataRef.current : data

  const table = useReactTable({
    data: displayData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: pagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: !manualSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: (updater) => {
      const newSorting =
        typeof updater === 'function' ? updater(sorting) : updater
      if (!externalSorting) setInternalSorting(newSorting)
      onSortingChange?.(newSorting)
    },
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: (updater) => {
      const newPagination =
        typeof updater === 'function' ? updater(paginationState) : updater
      if (!controlledPagination) setInternalPagination(newPagination)
      onPaginationChange?.(newPagination)
    },
    manualPagination,
    manualSorting,
    pageCount: manualPagination ? pageCount : undefined,
    state: {
      sorting,
      columnFilters,
      pagination: paginationState,
    },
  })

  // Highlight row — from navigation or drawer close. Fades after 2s.
  const [activeHighlightId, setActiveHighlightId] = useState(highlightId)
  const [activeHighlightName, setActiveHighlightName] = useState(highlightName)
  const [fading, setFading] = useState(false)
  useEffect(() => {
    setActiveHighlightId(highlightId)
    setActiveHighlightName(highlightName)
    setFading(false)
  }, [highlightId, highlightName])
  useEffect(() => {
    if (
      (activeHighlightId != null || activeHighlightName != null) &&
      displayData.length > 0
    ) {
      const fadeTimer = setTimeout(() => setFading(true), 1500)
      const clearTimer = setTimeout(() => {
        setActiveHighlightId(null)
        setActiveHighlightName(null)
        setFading(false)
      }, 2500)
      return () => {
        clearTimeout(fadeTimer)
        clearTimeout(clearTimer)
      }
    }
  }, [activeHighlightId, activeHighlightName, displayData.length])

  const hasRows = table.getRowModel().rows.length > 0
  const showErrorState = !isTableLoading && !hasRows && error != null
  const showEmptyState = !isTableLoading && !hasRows && !showErrorState
  const isInitialLoad = isTableLoading && displayData.length === 0
  const isRefetching = isTableLoading && displayData.length > 0
  const skeletonRows = 5

  return (
    <div className="flex max-h-full min-h-0 flex-col gap-4">
      <div className="relative min-h-0 overflow-auto rounded-md border">
        <Table aria-label={ariaLabel}>
          <TableHeader className="bg-background sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      columnVisibilityClass(header.column.columnDef.meta),
                      columnPinClass(
                        columnPin(header.column.columnDef.meta, index),
                        'head'
                      )
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isInitialLoad ? (
              // Skeleton rows for initial load
              Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  {columns.map((column, j) => (
                    <TableCell
                      key={`skeleton-${i}-${j}`}
                      className={cn(
                        columnVisibilityClass(column.meta),
                        columnPinClass(columnPin(column.meta, j), 'cell')
                      )}
                    >
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => {
                const rowId = getRowId
                  ? getRowId(row.original)
                  : defaultRowId(row.original)
                const matchById =
                  activeHighlightId != null &&
                  rowId != null &&
                  String(rowId) === String(activeHighlightId)
                const matchByName =
                  activeHighlightName != null &&
                  getRowName != null &&
                  getRowName(row.original)
                    .toLowerCase()
                    .includes(activeHighlightName.toLowerCase())
                const isHighlighted = matchById || matchByName
                return (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className={cn(
                      // --row-bg mirrors the row's background so frozen
                      // cells (opaque) can show the same colour.
                      'hover:[--row-bg:color-mix(in_oklab,var(--muted)_50%,transparent)]',
                      onRowClick && 'hover:bg-muted/50 cursor-pointer',
                      isHighlighted &&
                        !fading &&
                        'bg-primary/15 ring-primary/30 ring-1 [--row-bg:color-mix(in_oklab,var(--primary)_15%,transparent)] ring-inset',
                      isHighlighted &&
                        fading &&
                        'bg-primary/5 ring-primary/10 ring-1 transition-all duration-1000 [--row-bg:color-mix(in_oklab,var(--primary)_5%,transparent)] ring-inset'
                    )}
                    onClick={(e) => {
                      if (!onRowClick || !isRowClick(e)) return
                      onRowClick(row.original)
                    }}
                  >
                    {row.getVisibleCells().map((cell, index) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          columnVisibilityClass(cell.column.columnDef.meta),
                          columnPinClass(
                            columnPin(cell.column.columnDef.meta, index),
                            'cell'
                          )
                        )}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-48" />
              </TableRow>
            )}
          </TableBody>
        </Table>
        {/* Loading overlay — only during refetch (sorting, paging), not initial load */}
        {isRefetching && (
          <div className="bg-background/60 absolute inset-0 top-10 flex items-center justify-center">
            <Spinner />
          </div>
        )}
        {/* Error state — a failed query must not look like an empty table */}
        {showErrorState && (
          <div
            role="alert"
            className="absolute inset-0 top-10 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="bg-destructive/10 mb-1 rounded-full p-3">
                <AlertTriangle className="text-destructive-text size-6" />
              </div>
              <BodySmall className="font-medium">
                {t('table.loadError')}
              </BodySmall>
              <Caption className="text-muted-foreground max-w-xs text-center">
                {t('table.loadErrorDescription')}
              </Caption>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry()}
                  className="text-primary mt-2 text-sm font-medium hover:underline"
                >
                  {t('actions.retry')}
                </button>
              )}
            </div>
          </div>
        )}
        {/* Empty state */}
        {showEmptyState && (
          <div className="pointer-events-none absolute inset-0 top-10 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="bg-muted mb-1 rounded-full p-3">
                {isFiltered ? (
                  <SearchX className="text-muted-foreground size-6" />
                ) : (
                  <Inbox className="text-muted-foreground size-6" />
                )}
              </div>
              <BodySmall className="font-medium">
                {isFiltered ? t('table.noResults') : resolvedEmptyText}
              </BodySmall>
              {!isFiltered && emptyDescription && (
                <Caption className="text-muted-foreground max-w-xs text-center">
                  {emptyDescription}
                </Caption>
              )}
              <div className="pointer-events-auto mt-2">
                {isFiltered && onClearFilters ? (
                  <button
                    onClick={onClearFilters}
                    className="text-primary text-sm font-medium hover:underline"
                  >
                    {t('actions.clear')}
                  </button>
                ) : (
                  emptyAction
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {pagination && (
        <DataTablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
          totalCount={totalCount}
        />
      )}
    </div>
  )
}
