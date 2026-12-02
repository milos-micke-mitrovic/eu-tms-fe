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
  }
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
