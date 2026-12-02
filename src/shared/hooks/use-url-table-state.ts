import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { PaginationState, SortingState } from '@tanstack/react-table'

/**
 * List-page state (page, size, sort, filters, open detail drawer) stored in the
 * URL search params, so back/forward, refresh and deep links all work.
 *
 * URL shape: `?page=2&size=50&sort=regNumber&dir=asc&search=bg&status=ACTIVE&id=42`
 * (`page` is 1-based for humans; defaults are omitted to keep URLs short).
 */

// ── Filter param parsers ─────────────────────────────────────

export type ParamParser<V> = {
  parse(raw: string | null): V
  /** `null` removes the param from the URL. */
  serialize(value: V): string | null
}

export const urlParam = {
  /** Free text. Empty string ⇔ absent. */
  string: (): ParamParser<string> => ({
    parse: (raw) => raw ?? '',
    serialize: (v) => v || null,
  }),
  /** One of a fixed set of values (anything else in the URL is ignored). */
  oneOf: (values: readonly string[]): ParamParser<string> => ({
    parse: (raw) => (raw != null && values.includes(raw) ? raw : ''),
    serialize: (v) => v || null,
  }),
  /** `?key=true` ⇔ true. */
  boolean: (): ParamParser<boolean> => ({
    parse: (raw) => raw === 'true' || raw === '1',
    serialize: (v) => (v ? 'true' : null),
  }),
}

export type FilterSchema = Record<string, ParamParser<unknown>>

export type FilterValues<F extends FilterSchema> = {
  [K in keyof F]: F[K] extends ParamParser<infer V> ? V : never
}

/** Filter values as sent to the API: empty strings become `undefined`. */
export type FilterQuery<F extends FilterSchema> = {
  [K in keyof F]: F[K] extends ParamParser<infer V>
    ? V extends string
      ? string | undefined
      : V
    : never
}

export type TableQuery<F extends FilterSchema> = FilterQuery<F> & {
  page: number
  size: number
  sortBy: string
  sortDir: 'asc' | 'desc'
}

export type UrlTableStateOptions<F extends FilterSchema> = {
  filters?: F
  /** Filter keys whose URL write (and query) is debounced. Default: `['search']`. */
  debounce?: (keyof F)[]
  debounceMs?: number
  /** Sort sent to the API when the user hasn't picked one. Default: createdAt desc. */
  defaultSort?: { id: string; desc: boolean }
  defaultPageSize?: number
}

const RESERVED = {
  page: 'page',
  size: 'size',
  sort: 'sort',
  dir: 'dir',
  id: 'id',
  highlight: 'highlight',
} as const

const DEFAULT_SORT = { id: 'createdAt', desc: true }
const MAX_PAGE_SIZE = 500

type Patch = Record<string, string | null>

function positiveInt(raw: string | null): number | null {
  if (raw == null || !/^\d+$/.test(raw)) return null
  const n = Number(raw)
  return n > 0 ? n : null
}

export function useUrlTableState<F extends FilterSchema = Record<never, never>>(
  options: UrlTableStateOptions<F> = {}
) {
  // The filter schema is static per page: freeze it on first render.
  const [config] = useState(() => {
    const schema = (options.filters ?? {}) as F
    const keys = Object.keys(schema) as (keyof F & string)[]
    const debounceKeys = (options.debounce ??
      (keys.includes('search') ? ['search'] : [])) as (keyof F & string)[]
    return { schema, keys, debounceKeys }
  })
  const { schema, keys, debounceKeys } = config
  const debounceMs = options.debounceMs ?? 300
  const defaultSort = options.defaultSort ?? DEFAULT_SORT
  const defaultPageSize = options.defaultPageSize ?? 20

  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (patch: Patch, { replace = false }: { replace?: boolean } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(patch)) {
            if (v == null || v === '') next.delete(k)
            else next.set(k, v)
          }
          return next
        },
        { replace }
      )
    },
    [setParams]
  )

  // ── Parsed URL values ──
  const urlValues = useMemo(() => {
    const out = {} as FilterValues<F>
    for (const k of keys) {
      out[k] = schema[k].parse(params.get(k)) as FilterValues<F>[typeof k]
    }
    return out
  }, [params, keys, schema])

  const pageIndex = (positiveInt(params.get(RESERVED.page)) ?? 1) - 1
  const sizeParam = positiveInt(params.get(RESERVED.size))
  const pageSize =
    sizeParam && sizeParam <= MAX_PAGE_SIZE ? sizeParam : defaultPageSize
  const sortId = params.get(RESERVED.sort)
  const sortDesc = params.get(RESERVED.dir) !== 'asc'
  const sorting = useMemo<SortingState>(
    () => (sortId ? [{ id: sortId, desc: sortDesc }] : []),
    [sortId, sortDesc]
  )
  const sortBy = sortId ?? defaultSort.id
  const sortDir: 'asc' | 'desc' = (sortId ? sortDesc : defaultSort.desc)
    ? 'desc'
    : 'asc'

  // ── Debounced text filters: local draft → URL after `debounceMs` ──
  const pickDebounced = (values: FilterValues<F>) => {
    const out: Partial<FilterValues<F>> = {}
    for (const k of debounceKeys) out[k] = values[k]
    return out
  }
  const serializeDebounced = (values: Partial<FilterValues<F>>) =>
    JSON.stringify(
      debounceKeys.map((k) => schema[k].serialize(values[k] as never))
    )

  const urlDebouncedKey = serializeDebounced(urlValues)
  const [draft, setDraft] = useState(() => pickDebounced(urlValues))
  const [seenUrlKey, setSeenUrlKey] = useState(urlDebouncedKey)
  // URL changed from outside (back/forward, clear, deep link) → resync input.
  if (seenUrlKey !== urlDebouncedKey) {
    setSeenUrlKey(urlDebouncedKey)
    setDraft(pickDebounced(urlValues))
  }
  const draftKey = serializeDebounced(draft)

  useEffect(() => {
    if (draftKey === urlDebouncedKey) return
    const timer = setTimeout(() => {
      const patch: Patch = { [RESERVED.page]: null }
      for (const k of debounceKeys)
        patch[k] = schema[k].serialize(draft[k] as never)
      update(patch, { replace: true })
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [draftKey, urlDebouncedKey])

  const filters = useMemo(
    () => ({ ...urlValues, ...draft }) as FilterValues<F>,
    [urlValues, draft]
  )

  const setFilter = useCallback(
    <K extends keyof F & string>(key: K, value: FilterValues<F>[K]) => {
      if (debounceKeys.includes(key)) {
        setDraft((d) => ({ ...d, [key]: value }))
        return
      }
      update(
        { [key]: schema[key].serialize(value as never), [RESERVED.page]: null },
        { replace: true }
      )
    },
    [update, debounceKeys, schema]
  )

  const clearFilters = useCallback(() => {
    const patch: Patch = { [RESERVED.page]: null }
    for (const k of keys) patch[k] = null
    setDraft({})
    update(patch, { replace: true })
  }, [update, keys])

  const isFiltered = keys.some((k) => schema[k].serialize(urlValues[k]) != null)

  const onPaginationChange = useCallback(
    (next: PaginationState) => {
      if (next.pageSize !== pageSize) {
        update({
          [RESERVED.size]:
            next.pageSize === defaultPageSize ? null : String(next.pageSize),
          [RESERVED.page]: null,
        })
      } else if (next.pageIndex !== pageIndex) {
        update({
          [RESERVED.page]:
            next.pageIndex > 0 ? String(next.pageIndex + 1) : null,
        })
      }
    },
    [update, pageIndex, pageSize, defaultPageSize]
  )

  const onSortingChange = useCallback(
    (next: SortingState) => {
      const first = next[0]
      update({
        [RESERVED.sort]: first?.id ?? null,
        [RESERVED.dir]: first ? (first.desc ? 'desc' : 'asc') : null,
      })
    },
    [update]
  )

  const detailId = params.get(RESERVED.id)
  const openDetail = useCallback(
    (id: string | number) =>
      update({ [RESERVED.id]: String(id), [RESERVED.highlight]: null }),
    [update]
  )
  // Replace (not push) so "back" after closing doesn't reopen the drawer.
  const closeDetail = useCallback(
    () => update({ [RESERVED.id]: null }, { replace: true }),
    [update]
  )

  const query = useMemo(() => {
    const cleaned: Record<string, unknown> = {}
    for (const k of keys) {
      const v = urlValues[k]
      cleaned[k] = v === '' ? undefined : v
    }
    return {
      ...cleaned,
      page: pageIndex,
      size: pageSize,
      sortBy,
      sortDir,
    } as TableQuery<F>
  }, [keys, urlValues, pageIndex, pageSize, sortBy, sortDir])

  return {
    pagination: { pageIndex, pageSize } satisfies PaginationState,
    onPaginationChange,
    sorting,
    onSortingChange,
    sortBy,
    sortDir,
    /** Current input values (search is the live, not-yet-debounced text). */
    filters,
    setFilter,
    clearFilters,
    isFiltered,
    /** Debounced filters + page/size/sort, ready to pass to the list query. */
    query,
    detailId,
    openDetail,
    closeDetail,
    /** Name-based highlight from a deep link (`?highlight=BG-123-AA`). */
    highlightName: params.get(RESERVED.highlight),
  }
}

export type UrlTableState<F extends FilterSchema> = ReturnType<
  typeof useUrlTableState<F>
>
