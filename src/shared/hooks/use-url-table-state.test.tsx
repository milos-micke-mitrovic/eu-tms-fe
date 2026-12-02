import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { urlParam, useUrlTableState } from './use-url-table-state'

const filters = {
  search: urlParam.string(),
  status: urlParam.oneOf(['ACTIVE', 'INACTIVE']),
  activeOnly: urlParam.boolean(),
}

function setup(initialUrl = '/list', options = {}) {
  let location = { search: '' } as ReturnType<typeof useLocation>
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialUrl]}>{children}</MemoryRouter>
  )
  const hook = renderHook(
    () => {
      location = useLocation()
      return useUrlTableState({ filters, ...options })
    },
    { wrapper }
  )
  return { ...hook, search: () => location.search }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('useUrlTableState', () => {
  it('uses defaults when the URL is empty', () => {
    const { result } = setup()
    expect(result.current.pagination).toEqual({ pageIndex: 0, pageSize: 20 })
    expect(result.current.sorting).toEqual([])
    expect(result.current.sortBy).toBe('createdAt')
    expect(result.current.sortDir).toBe('desc')
    expect(result.current.filters).toEqual({
      search: '',
      status: '',
      activeOnly: false,
    })
    expect(result.current.isFiltered).toBe(false)
    expect(result.current.detailId).toBeNull()
  })

  it('reads page, size, sort, filters and id from the URL (deep link)', () => {
    const { result } = setup(
      '/list?page=3&size=50&sort=regNumber&dir=asc&search=bg&status=ACTIVE&activeOnly=true&id=42'
    )
    expect(result.current.pagination).toEqual({ pageIndex: 2, pageSize: 50 })
    expect(result.current.sorting).toEqual([{ id: 'regNumber', desc: false }])
    expect(result.current.sortBy).toBe('regNumber')
    expect(result.current.sortDir).toBe('asc')
    expect(result.current.filters).toEqual({
      search: 'bg',
      status: 'ACTIVE',
      activeOnly: true,
    })
    expect(result.current.query).toMatchObject({
      search: 'bg',
      status: 'ACTIVE',
      activeOnly: true,
      page: 2,
      size: 50,
      sortBy: 'regNumber',
      sortDir: 'asc',
    })
    expect(result.current.isFiltered).toBe(true)
    expect(result.current.detailId).toBe('42')
  })

  it('ignores invalid values', () => {
    const { result } = setup('/list?page=-4&size=abc&status=BOGUS')
    expect(result.current.pagination).toEqual({ pageIndex: 0, pageSize: 20 })
    expect(result.current.filters.status).toBe('')
  })

  it('honours a custom default sort and page size', () => {
    const { result } = setup('/list', {
      defaultSort: { id: 'name', desc: false },
      defaultPageSize: 10,
    })
    expect(result.current.sortBy).toBe('name')
    expect(result.current.sortDir).toBe('asc')
    expect(result.current.pagination.pageSize).toBe(10)
  })

  it('writes pagination and sorting to the URL', () => {
    const { result, search } = setup()
    act(() => result.current.onPaginationChange({ pageIndex: 1, pageSize: 20 }))
    expect(search()).toBe('?page=2')
    act(() => result.current.onSortingChange([{ id: 'make', desc: true }]))
    expect(new URLSearchParams(search()).get('sort')).toBe('make')
    expect(new URLSearchParams(search()).get('dir')).toBe('desc')
    act(() => result.current.onSortingChange([]))
    expect(new URLSearchParams(search()).get('sort')).toBeNull()
  })

  it('resets to the first page when the page size changes', () => {
    const { result, search } = setup('/list?page=4')
    act(() => result.current.onPaginationChange({ pageIndex: 3, pageSize: 50 }))
    expect(search()).toBe('?size=50')
  })

  it('applies select filters immediately and resets the page', () => {
    const { result, search } = setup('/list?page=3')
    act(() => result.current.setFilter('status', 'INACTIVE'))
    expect(search()).toBe('?status=INACTIVE')
    expect(result.current.query.status).toBe('INACTIVE')
    expect(result.current.isFiltered).toBe(true)
  })

  it('debounces search: input updates now, URL + query after the delay', () => {
    vi.useFakeTimers()
    const { result, search } = setup()
    act(() => result.current.setFilter('search', 'ab'))
    expect(result.current.filters.search).toBe('ab')
    expect(result.current.query.search).toBeUndefined()
    expect(search()).toBe('')
    act(() => vi.advanceTimersByTime(300))
    expect(search()).toBe('?search=ab')
    expect(result.current.query.search).toBe('ab')
  })

  it('clears all filters but keeps sorting', () => {
    const { result, search } = setup('/list?search=x&status=ACTIVE&sort=make')
    act(() => result.current.clearFilters())
    expect(search()).toBe('?sort=make')
    expect(result.current.filters).toEqual({
      search: '',
      status: '',
      activeOnly: false,
    })
    expect(result.current.isFiltered).toBe(false)
  })

  it('opens and closes the detail drawer via ?id=', () => {
    const { result, search } = setup('/list?status=ACTIVE')
    act(() => result.current.openDetail(7))
    expect(result.current.detailId).toBe('7')
    expect(new URLSearchParams(search()).get('id')).toBe('7')
    act(() => result.current.closeDetail())
    expect(result.current.detailId).toBeNull()
    expect(search()).toBe('?status=ACTIVE')
  })

  it('exposes ?highlight= as highlightName', () => {
    const { result } = setup('/list?highlight=BG-123')
    expect(result.current.highlightName).toBe('BG-123')
  })

  it('leaves unrelated params (e.g. tab) untouched', () => {
    const { result, search } = setup('/list?tab=places')
    act(() => result.current.setFilter('status', 'ACTIVE'))
    expect(new URLSearchParams(search()).get('tab')).toBe('places')
  })
})
