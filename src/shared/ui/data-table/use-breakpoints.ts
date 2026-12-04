import { useSyncExternalStore } from 'react'
import type { ColumnHideBreakpoint } from './column-meta'

// Tailwind's default breakpoints (the `hideBelow` classes use them).
const MIN_WIDTH: Record<ColumnHideBreakpoint, string> = {
  lg: '64rem',
  xl: '80rem',
  '2xl': '96rem',
}
const QUERIES = Object.entries(MIN_WIDTH).map(
  ([bp, w]) => [bp as ColumnHideBreakpoint, `(min-width: ${w})`] as const
)

// Some environments (tests, old browsers) have no matchMedia: assume a
// wide screen there, i.e. no responsive hiding is in effect.
const hasMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'

function subscribe(onChange: () => void) {
  if (!hasMatchMedia()) return () => {}
  const lists = QUERIES.map(([, q]) => window.matchMedia(q))
  lists.forEach((l) => l.addEventListener('change', onChange))
  return () => lists.forEach((l) => l.removeEventListener('change', onChange))
}

// A string snapshot keeps useSyncExternalStore stable between renders.
const getSnapshot = () =>
  !hasMatchMedia()
    ? 'lg,xl,2xl'
    : QUERIES.map(([bp, q]) => (window.matchMedia(q).matches ? bp : ''))
        .filter(Boolean)
        .join(',')

/** Which `hideBelow` breakpoints the window currently meets. */
export function useBreakpoints(): Record<ColumnHideBreakpoint, boolean> {
  const met = useSyncExternalStore(subscribe, getSnapshot, () => '').split(',')
  return {
    lg: met.includes('lg'),
    xl: met.includes('xl'),
    '2xl': met.includes('2xl'),
  }
}
