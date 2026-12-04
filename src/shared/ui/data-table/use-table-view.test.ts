import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { tableViewKey, useTableView } from './use-table-view'
import { columnLabel } from './column-meta'
import { sortableHeader } from './column-helpers'

afterEach(() => localStorage.clear())

describe('tableViewKey', () => {
  it('differs per user, page and column set', () => {
    const base = tableViewKey(['a', 'b'], '/routes', '1')
    expect(tableViewKey(['a', 'b'], '/routes', '2')).not.toBe(base)
    expect(tableViewKey(['a', 'b'], '/drivers', '1')).not.toBe(base)
    expect(tableViewKey(['a', 'c'], '/routes', '1')).not.toBe(base)
    expect(tableViewKey(['a', 'b'], '/routes', '1')).toBe(base)
  })
})

describe('useTableView', () => {
  it('remembers hidden columns and density across mounts', () => {
    const first = renderHook(() => useTableView(['id', 'client', 'price']))
    act(() => first.result.current.setHidden(['client']))
    act(() => first.result.current.setDensity('compact'))
    first.unmount()

    const second = renderHook(() => useTableView(['id', 'client', 'price']))
    expect(second.result.current.view).toEqual({
      hidden: ['client'],
      shown: [],
      density: 'compact',
    })
  })

  it('drops ids of columns that no longer exist, and reset clears storage', () => {
    const key = tableViewKey(['id', 'price'])
    localStorage.setItem(
      key,
      JSON.stringify({ hidden: ['gone', 'price'], density: 'weird' })
    )
    const { result } = renderHook(() => useTableView(['id', 'price']))
    expect(result.current.view).toEqual({
      hidden: ['price'],
      shown: [],
      density: 'normal',
    })
    act(() => result.current.reset())
    expect(localStorage.getItem(key)).toBeNull()
  })
})

describe('setColumn', () => {
  it('showing an auto-hidden column overrides responsive hiding; hiding clears it', () => {
    const { result } = renderHook(() => useTableView(['id', 'profit']))
    act(() => result.current.setColumn('profit', true, true))
    expect(result.current.view).toMatchObject({ hidden: [], shown: ['profit'] })
    act(() => result.current.setColumn('profit', false, false))
    expect(result.current.view).toMatchObject({ hidden: ['profit'], shown: [] })
  })
})

describe('columnLabel', () => {
  it('uses meta.label, a text header, or a sortableHeader title', () => {
    expect(columnLabel({ id: 'x', columnDef: { header: 'Vozač' } })).toBe(
      'Vozač'
    )
    expect(
      columnLabel({ id: 'x', columnDef: { header: sortableHeader('Cena') } })
    ).toBe('Cena')
    expect(
      columnLabel({
        id: 'x',
        columnDef: { header: () => null, meta: { label: 'Tip' } },
      })
    ).toBe('Tip')
    expect(columnLabel({ id: 'x', columnDef: { header: () => null } })).toBe(
      'x'
    )
  })
})
