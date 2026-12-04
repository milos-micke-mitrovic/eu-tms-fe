import { useEffect, useMemo, useState } from 'react'
import { AUTH_STORAGE_KEY } from '@/shared/utils/constants'

export type TableDensity = 'normal' | 'compact'

export type TableView = {
  /** Ids of columns the user hid. */
  hidden: string[]
  /** Ids of `hideBelow` columns the user chose to show on narrow screens too. */
  shown: string[]
  density: TableDensity
}

export const DEFAULT_TABLE_VIEW: TableView = {
  hidden: [],
  shown: [],
  density: 'normal',
}

function currentUserId(): string {
  try {
    const auth = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')
    return auth?.user?.id != null ? String(auth.user.id) : 'anon'
  } catch {
    return 'anon'
  }
}

/** Short stable hash, so different tables on one page get different keys. */
function hash(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i++)
    h = ((h << 5) + h + text.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

/**
 * localStorage key for a table's view: per user, per page, per column set
 * (two tables on one page have different columns, so they don't collide).
 */
export function tableViewKey(
  columnIds: string[],
  pathname = window.location.pathname,
  userId = currentUserId()
): string {
  return `eu-tms:table-view:${userId}:${pathname}:${hash(columnIds.join('|'))}`
}

function load(key: string, columnIds: string[]): TableView {
  try {
    const raw = JSON.parse(
      localStorage.getItem(key) ?? 'null'
    ) as Partial<TableView> | null
    if (!raw) return DEFAULT_TABLE_VIEW
    return {
      // Ignore ids of columns that no longer exist.
      hidden: Array.isArray(raw.hidden)
        ? raw.hidden.filter((id): id is string => columnIds.includes(id))
        : [],
      shown: Array.isArray(raw.shown)
        ? raw.shown.filter((id): id is string => columnIds.includes(id))
        : [],
      density: raw.density === 'compact' ? 'compact' : 'normal',
    }
  } catch {
    return DEFAULT_TABLE_VIEW
  }
}

/**
 * The user's view of a table (hidden columns, row density), remembered in
 * localStorage per user and table.
 */
export function useTableView(columnIds: string[]) {
  const idsKey = columnIds.join('|')
  const key = useMemo(() => tableViewKey(columnIds), [idsKey])
  const [view, setView] = useState<TableView>(() => load(key, columnIds))
  // A different column set (e.g. role-dependent columns) is a different
  // table: load its view (React's "adjust state on prop change" pattern).
  const [loadedKey, setLoadedKey] = useState(key)
  if (key !== loadedKey) {
    setLoadedKey(key)
    setView(load(key, columnIds))
  }

  useEffect(() => {
    const isDefault =
      view.hidden.length === 0 &&
      view.shown.length === 0 &&
      view.density === 'normal'
    if (isDefault) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(view))
  }, [key, view])

  return {
    view,
    setHidden: (hidden: string[]) => setView((v) => ({ ...v, hidden })),
    /**
     * Show or hide one column. `autoHidden`: the column is currently hidden
     * by its `hideBelow` breakpoint, so showing it overrides that.
     */
    setColumn: (id: string, visible: boolean, autoHidden: boolean) =>
      setView((v) => ({
        ...v,
        hidden: visible
          ? v.hidden.filter((x) => x !== id)
          : [...v.hidden.filter((x) => x !== id), id],
        shown:
          visible && autoHidden
            ? [...v.shown.filter((x) => x !== id), id]
            : v.shown.filter((x) => x !== id),
      })),
    setDensity: (density: TableDensity) => setView((v) => ({ ...v, density })),
    reset: () => setView(DEFAULT_TABLE_VIEW),
  }
}
