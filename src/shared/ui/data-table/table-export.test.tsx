import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import type { ColumnDef } from '@tanstack/react-table'
import { ExportLoader, ExportRenderer, type ExportSource } from './table-export'

type Row = { id: number; name: string; status: string; amount: number | null }

const columns: ColumnDef<Row>[] = [
  { id: 'select', header: 'Izaberi', cell: () => <input type="checkbox" /> },
  { accessorKey: 'name', header: 'Naziv' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <span>
        <svg aria-hidden="true" />
        {row.original.status === 'ACTIVE' ? 'Aktivan' : 'Neaktivan'}
      </span>
    ),
  },
  {
    id: 'amount',
    header: 'Iznos',
    cell: ({ row }) => row.original.amount ?? '—',
  },
  { id: 'note', header: 'Napomena', cell: () => 'x', meta: { export: false } },
  { id: 'actions', header: '', cell: () => <button>Izmeni</button> },
]

const rows: Row[] = [
  { id: 1, name: 'Šabac  Trans', status: 'ACTIVE', amount: 10 },
  { id: 2, name: 'Niš', status: 'INACTIVE', amount: null },
]

describe('ExportRenderer', () => {
  it('reads the rendered text of exported columns only', () => {
    const onRendered = vi.fn()
    render(
      <ExportRenderer
        columns={columns}
        columnVisibility={{}}
        rows={rows}
        onRendered={onRendered}
      />
    )
    expect(onRendered).toHaveBeenCalledTimes(1)
    expect(onRendered.mock.calls[0][0]).toEqual([
      ['Naziv', 'Status', 'Iznos'],
      ['Šabac Trans', 'Aktivan', '10'],
      ['Niš', 'Neaktivan', ''],
    ])
  })

  it('leaves out columns the user hid', () => {
    const onRendered = vi.fn()
    render(
      <ExportRenderer
        columns={columns}
        columnVisibility={{ status: false }}
        rows={rows}
        onRendered={onRendered}
      />
    )
    expect(onRendered.mock.calls[0][0][0]).toEqual(['Naziv', 'Iznos'])
  })
})

describe('ExportLoader', () => {
  const source = (result: {
    rows: Row[]
    loading: boolean
    error?: unknown
    totalCount?: number
  }): ExportSource<Row> => ({ useList: () => result, query: {} })

  it('waits for loading, then reports rows and total once', () => {
    const onLoaded = vi.fn()
    const onError = vi.fn()
    const { rerender } = render(
      <ExportLoader
        source={source({ rows: [], loading: true })}
        onLoaded={onLoaded}
        onError={onError}
      />
    )
    expect(onLoaded).not.toHaveBeenCalled()
    const done = source({ rows, loading: false, totalCount: 5 })
    rerender(
      <ExportLoader source={done} onLoaded={onLoaded} onError={onError} />
    )
    rerender(
      <ExportLoader source={done} onLoaded={onLoaded} onError={onError} />
    )
    expect(onLoaded).toHaveBeenCalledTimes(1)
    expect(onLoaded).toHaveBeenCalledWith(rows, 5)
    expect(onError).not.toHaveBeenCalled()
  })

  it('reports a failed load', () => {
    const onLoaded = vi.fn()
    const onError = vi.fn()
    render(
      <ExportLoader
        source={source({ rows: [], loading: false, error: new Error('x') })}
        onLoaded={onLoaded}
        onError={onError}
      />
    )
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onLoaded).not.toHaveBeenCalled()
  })
})
