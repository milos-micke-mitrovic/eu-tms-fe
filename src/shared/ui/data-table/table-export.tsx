import { useEffect, useRef } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type VisibilityState,
} from '@tanstack/react-table'
import { columnLabel } from './column-meta'

/** Most rows one export loads (Spring's default max page size). */
export const EXPORT_LIMIT = 2000

/** The list rows a server-paginated table exports (see `useCrudPage`). */
export type ExportListResult<T> = {
  rows: T[]
  totalCount?: number
  loading: boolean
  error?: unknown
}

/**
 * Loads every row matching the table's filters for an export: the page's own
 * list hook, called with one big page. Method syntax on purpose: each page's
 * hook takes its own filter type.
 */
export type ExportSource<T> = {
  useList(query: never): ExportListResult<T>
  query: unknown
}

/** Columns never exported: row selection and row actions. */
const SKIPPED_COLUMNS = new Set(['select', 'actions'])

export function isExportedColumn(column: {
  id: string
  columnDef: { meta?: { export?: boolean } }
}): boolean {
  return (
    !SKIPPED_COLUMNS.has(column.id) && column.columnDef.meta?.export !== false
  )
}

/** Plain text of a rendered cell; "—" placeholders become empty. */
export function cellText(el: Element): string {
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
  return text === '—' || text === '-' ? '' : text
}

type LoaderProps<T> = {
  source: ExportSource<T>
  onLoaded: (rows: T[], totalCount: number | undefined) => void
  onError: (error: unknown) => void
}

/** Mounted only while exporting, so the big query runs only then. */
export function ExportLoader<T>({ source, onLoaded, onError }: LoaderProps<T>) {
  const result = source.useList(source.query as never)
  const done = useRef(false)
  useEffect(() => {
    if (done.current || result.loading) return
    done.current = true
    if (result.error != null) onError(result.error)
    else onLoaded(result.rows, result.totalCount)
  }, [result, onLoaded, onError])
  return null
}

type RendererProps<T, V> = {
  columns: ColumnDef<T, V>[]
  columnVisibility: VisibilityState
  rows: T[]
  /** Header row + one row per record, as the cells read on screen. */
  onRendered: (table: string[][]) => void
}

/**
 * Renders the rows with the table's own cell renderers into a hidden table
 * and reads the text back, so the file says exactly what the screen says
 * (translated statuses, formatted dates and amounts) without every page
 * describing its columns twice.
 */
export function ExportRenderer<T, V>({
  columns,
  columnVisibility,
  rows,
  onRendered,
}: RendererProps<T, V>) {
  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnVisibility },
  })
  const exported = table.getVisibleLeafColumns().filter(isExportedColumn)
  const ref = useRef<HTMLTableElement>(null)
  const done = useRef(false)

  useEffect(() => {
    if (done.current || !ref.current) return
    done.current = true
    const header = exported.map(columnLabel)
    const body = Array.from(ref.current.tBodies[0].rows, (tr) =>
      Array.from(tr.cells, cellText)
    )
    onRendered([header, ...body])
  })

  return (
    <div hidden aria-hidden="true">
      <table ref={ref}>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row
                .getVisibleCells()
                .filter((cell) => isExportedColumn(cell.column))
                .map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
