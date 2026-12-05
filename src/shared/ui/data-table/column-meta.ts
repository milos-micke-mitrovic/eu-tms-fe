import type { RowData } from '@tanstack/react-table'

/** Breakpoints below which a low-priority column is hidden (see `hideBelow`). */
export type ColumnHideBreakpoint = 'lg' | 'xl' | '2xl'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- generics must match the original interface
  interface ColumnMeta<TData extends RowData, TValue> {
    /**
     * Hide this column below the given Tailwind breakpoint so wide tables fit
     * narrower screens. Use for low-priority columns only; the table still
     * scrolls horizontally if it remains too wide.
     */
    hideBelow?: ColumnHideBreakpoint
    /**
     * Freeze the column while the table scrolls sideways (md and up).
     * Default: the first column is frozen on the left (the record's
     * identifier), and `actionsColumn` on the right. `false` opts out.
     */
    pin?: ColumnPin | false
    /** Name in the table's "Display" menu when the header isn't plain text. */
    label?: string
    /** `false` leaves the column out of CSV exports (row selection and actions are always left out). */
    export?: boolean
  }
}

export type ColumnPin = 'left' | 'right'

/** Effective pin of the column at `index` (see `ColumnMeta.pin`). */
export function columnPin(
  meta: { pin?: ColumnPin | false } | undefined,
  index: number
): ColumnPin | undefined {
  if (meta?.pin === false) return undefined
  if (meta?.pin) return meta.pin
  return index === 0 ? 'left' : undefined
}

// Frozen cells must be opaque, yet show the row's hover/highlight colour:
// rows publish it as --row-bg (see DataTable) and frozen cells paint it as an
// image layer over the solid page background. Literal strings for Tailwind.
const PIN_CLASS: Record<ColumnPin, { head: string; cell: string }> = {
  left: {
    head: 'md:sticky md:left-0 md:z-[2] bg-background md:shadow-[inset_-1px_0_0_var(--border)]',
    cell: 'md:sticky md:left-0 md:z-[1] bg-background bg-[image:linear-gradient(var(--row-bg,transparent),var(--row-bg,transparent))] md:shadow-[inset_-1px_0_0_var(--border)]',
  },
  right: {
    head: 'md:sticky md:right-0 md:z-[2] bg-background md:shadow-[inset_1px_0_0_var(--border)]',
    cell: 'md:sticky md:right-0 md:z-[1] bg-background bg-[image:linear-gradient(var(--row-bg,transparent),var(--row-bg,transparent))] md:shadow-[inset_1px_0_0_var(--border)]',
  },
}

export function columnPinClass(
  pin: ColumnPin | undefined,
  part: 'head' | 'cell'
): string | undefined {
  return pin ? PIN_CLASS[pin][part] : undefined
}

// Literal class strings so Tailwind generates them.
const HIDE_BELOW_CLASS: Record<ColumnHideBreakpoint, string> = {
  lg: 'hidden lg:table-cell',
  xl: 'hidden xl:table-cell',
  '2xl': 'hidden 2xl:table-cell',
}

export function columnVisibilityClass(
  meta: { hideBelow?: ColumnHideBreakpoint } | undefined
) {
  return meta?.hideBelow ? HIDE_BELOW_CLASS[meta.hideBelow] : undefined
}

/** Human name of a column for menus: meta.label, a text header, or a sortableHeader's title. */
export function columnLabel(column: {
  id: string
  columnDef: { header?: unknown; meta?: { label?: string } }
}): string {
  const { header, meta } = column.columnDef
  if (meta?.label) return meta.label
  if (typeof header === 'string') return header
  const label = (header as { label?: unknown } | undefined)?.label
  return typeof label === 'string' ? label : column.id
}
