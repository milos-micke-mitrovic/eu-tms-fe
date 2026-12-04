import { describe, it, expect, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { urlParam, type TableQuery } from './use-url-table-state'
import { useCrudPage, toListResult } from './use-crud-page'

vi.mock(import('react-i18next'), async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: (() => ({
    t: (k: string) => k,
  })) as unknown as typeof import('react-i18next').useTranslation,
}))

type Row = { id: string; name: string }
const rows: Row[] = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
]
const filters = { search: urlParam.string(), status: urlParam.string() }

function setup(initialUrl = '/x', extra: Record<string, unknown> = {}) {
  const useList = vi.fn((q: TableQuery<typeof filters>) => {
    void q
    return toListResult(
      { loading: false, error: undefined, refetch: vi.fn() },
      { content: rows, totalPages: 3, totalElements: 41 }
    )
  })
  let location = { search: '' } as ReturnType<typeof useLocation>
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialUrl]}>{children}</MemoryRouter>
  )
  const hook = renderHook(
    () => {
      location = useLocation()
      return useCrudPage<Row, typeof filters>({ filters, useList, ...extra })
    },
    { wrapper }
  )
  return { ...hook, useList, search: () => location.search }
}

describe('useCrudPage', () => {
  it('passes URL-derived query vars to the list hook', () => {
    const { useList } = setup('/x?page=2&status=ACTIVE&sort=name&dir=asc')
    expect(useList).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: 'ACTIVE',
        search: undefined,
        page: 1,
        size: 20,
        sortBy: 'name',
        sortDir: 'asc',
      })
    )
  })

  it('builds DataTable props from list + URL state', () => {
    const { result } = setup('/x?page=2')
    expect(result.current.tableProps).toMatchObject({
      data: rows,
      manualPagination: true,
      manualSorting: true,
      pageCount: 3,
      totalCount: 41,
      pageIndex: 1,
      pageSize: 20,
      isFiltered: false,
    })
  })

  it('omits server sorting / pagination when disabled', () => {
    const { result } = setup('/x', { sortable: false, paginated: false })
    expect(result.current.tableProps).not.toHaveProperty('manualSorting')
    expect(result.current.tableProps).not.toHaveProperty('manualPagination')
  })

  it('opens create and edit forms', () => {
    const { result } = setup()
    act(() => result.current.form.openCreate())
    expect(result.current.form).toMatchObject({ open: true, item: null })
    act(() => result.current.form.openEdit(rows[1]))
    expect(result.current.form).toMatchObject({ open: true, item: rows[1] })
    act(() => result.current.form.close())
    expect(result.current.form).toMatchObject({ open: false, item: null })
  })

  it('row click opens the detail drawer via ?id= and resolves the row', () => {
    const { result, search } = setup()
    act(() => result.current.tableProps.onRowClick(rows[0]))
    expect(search()).toBe('?id=a')
    expect(result.current.detail.id).toBe('a')
    expect(result.current.detail.item).toEqual(rows[0])
  })

  it('deep link ?id= opens the drawer; closing highlights the row', () => {
    const { result, search } = setup('/x?id=b')
    expect(result.current.detail.item).toEqual(rows[1])
    act(() => result.current.detail.close())
    expect(search()).toBe('')
    expect(result.current.tableProps.highlightId).toBe('b')
  })

  it('edit from the drawer closes it and opens the form', () => {
    const { result, search } = setup('/x?id=a')
    act(() => result.current.detail.edit())
    expect(search()).toBe('')
    expect(result.current.form).toMatchObject({ open: true, item: rows[0] })
  })

  it('closing a form opened from the drawer brings the drawer back', () => {
    const { result, search } = setup('/x?id=a')
    act(() => result.current.detail.edit())
    act(() => result.current.form.close())
    expect(result.current.form.open).toBe(false)
    expect(search()).toBe('?id=a')
    expect(result.current.detail.item).toEqual(rows[0])
  })

  it('closing a form opened from the table does not open a drawer', () => {
    const { result, search } = setup('/x?id=a')
    act(() => result.current.detail.edit())
    act(() => result.current.form.close())
    act(() => result.current.detail.close())
    // Row-menu edit / create: no drawer to return to.
    act(() => result.current.form.openEdit(rows[1]))
    act(() => result.current.form.close())
    act(() => result.current.form.openCreate())
    act(() => result.current.form.close())
    expect(search()).toBe('')
  })

  it('formById: edit from a deep-linked drawer opens the form by id', () => {
    const { result } = setup('/x?id=zzz', { formById: true })
    act(() => result.current.detail.edit())
    expect(result.current.form).toMatchObject({
      open: true,
      item: null,
      id: 'zzz',
    })
  })

  it('keeps ?id= for rows not on the current page', () => {
    const { result } = setup('/x?id=zzz')
    expect(result.current.detail.id).toBe('zzz')
    expect(result.current.detail.item).toBeNull()
  })

  it('wires delete confirmation to the remove mutation', async () => {
    const mutateAsync = vi.fn().mockResolvedValue(undefined)
    const { result } = setup('/x', {
      remove: { mutateAsync, isPending: false },
    })
    expect(result.current.deleteDialogProps.open).toBe(false)
    act(() => result.current.remove.request(rows[0]))
    expect(result.current.deleteDialogProps).toMatchObject({
      open: true,
      title: 'deleteConfirm.title',
      description: 'deleteConfirm.description',
    })
    act(() => result.current.deleteDialogProps.onConfirm())
    expect(mutateAsync).toHaveBeenCalledWith('a')
    await waitFor(() =>
      expect(result.current.deleteDialogProps.open).toBe(false)
    )
  })

  it('keeps the dialog open when delete fails', async () => {
    const mutateAsync = vi.fn().mockRejectedValue(new Error('nope'))
    const { result } = setup('/x', {
      remove: { mutateAsync, isPending: false },
      deleteConfirm: { description: (r: Row) => `Delete ${r.name}?` },
    })
    act(() => result.current.remove.request(rows[1]))
    expect(result.current.deleteDialogProps.description).toBe('Delete Beta?')
    await act(async () => result.current.deleteDialogProps.onConfirm())
    expect(result.current.deleteDialogProps.open).toBe(true)
  })
})
