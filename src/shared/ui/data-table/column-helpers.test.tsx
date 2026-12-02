import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Truck } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from './data-table'
import { actionsColumn, sortableHeader } from './column-helpers'

vi.mock(import('react-i18next'), async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: (() => ({
    t: (k: string) => k,
  })) as unknown as typeof import('react-i18next').useTranslation,
}))

beforeAll(() => {
  // Radix menus rely on pointer-capture APIs jsdom doesn't implement.
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.releasePointerCapture ??= () => {}
  Element.prototype.scrollIntoView ??= () => {}
})

type Row = { id: number; name: string; status: 'A' | 'B' }
const rows: Row[] = [
  { id: 1, name: 'Alpha', status: 'A' },
  { id: 2, name: 'Beta', status: 'B' },
]

function renderTable(columns: ColumnDef<Row>[], onRowClick = vi.fn()) {
  render(
    <DataTable
      columns={columns}
      data={rows}
      onRowClick={onRowClick}
      pagination={false}
    />
  )
  return { onRowClick }
}

const nameCol: ColumnDef<Row> = {
  accessorKey: 'name',
  header: sortableHeader('Name'),
}

describe('actionsColumn', () => {
  it('calls onEdit / onDelete with the row without triggering row click', async () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    const { onRowClick } = renderTable([
      nameCol,
      actionsColumn<Row>({ onEdit, onDelete }),
    ])
    const user = userEvent.setup()

    await user.click(screen.getAllByLabelText('aria.openMenu')[1])
    await user.click(
      await screen.findByRole('menuitem', { name: 'actions.edit' })
    )
    expect(onEdit).toHaveBeenCalledWith(rows[1])

    await user.click(screen.getAllByLabelText('aria.openMenu')[0])
    await user.click(
      await screen.findByRole('menuitem', { name: 'actions.delete' })
    )
    expect(onDelete).toHaveBeenCalledWith(rows[0])
    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('renders extra actions between edit and delete and respects visibility', async () => {
    const assign = vi.fn()
    renderTable([
      nameCol,
      actionsColumn<Row>({
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        canDelete: (r) => r.status === 'A',
        actions: [
          {
            label: 'assign',
            icon: Truck,
            onSelect: assign,
            visible: (r) => r.status === 'B',
          },
        ],
      }),
    ])
    const user = userEvent.setup()

    await user.click(screen.getAllByLabelText('aria.openMenu')[1])
    const items = (await screen.findAllByRole('menuitem')).map(
      (i) => i.textContent
    )
    expect(items).toEqual(['actions.edit', 'assign'])
    await user.click(screen.getByText('assign'))
    expect(assign).toHaveBeenCalledWith(rows[1])
  })

  it('sortableHeader renders a sort button with the title', () => {
    renderTable([nameCol])
    expect(screen.getByRole('button', { name: 'Name' })).toBeTruthy()
  })
})
