import type { ColumnDef, HeaderContext } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'
import { MoreHorizontal, Pencil, Trash2, type LucideIcon } from 'lucide-react'
import { cn } from '@/shared/utils'
import { Button } from '../button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../overlay/dropdown-menu'
import { DataTableColumnHeader } from './data-table-column-header'

/**
 * `header` for a sortable column: `{ accessorKey: 'make', header: sortableHeader(t('make')) }`.
 * Carries its title as `label`, so the table's "Display" menu can name the column.
 */
export function sortableHeader<TData, TValue = unknown>(title: string) {
  const header = ({ column }: HeaderContext<TData, TValue>) => (
    <DataTableColumnHeader column={column} title={title} />
  )
  return Object.assign(header, { label: title })
}

export type RowAction<T> = {
  label: string
  icon?: LucideIcon
  onSelect: (row: T) => void
  destructive?: boolean
  /** Show the item only for rows where this returns true. */
  visible?: (row: T) => boolean
}

export type ActionsColumnOptions<T> = {
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void
  /** Hide "Delete" for rows where this returns false. */
  canDelete?: (row: T) => boolean
  /** Extra items rendered between Edit and Delete. */
  actions?: RowAction<T>[]
}

function RowActionsMenu<T>({
  row,
  onEdit,
  onDelete,
  canDelete,
  actions = [],
}: ActionsColumnOptions<T> & { row: T }) {
  const { t } = useTranslation('common')
  const items: RowAction<T>[] = [
    ...(onEdit
      ? [{ label: t('actions.edit'), icon: Pencil, onSelect: onEdit }]
      : []),
    ...actions,
    ...(onDelete
      ? [
          {
            label: t('actions.delete'),
            icon: Trash2,
            onSelect: onDelete,
            destructive: true,
            visible: canDelete,
          },
        ]
      : []),
  ].filter((a) => !a.visible || a.visible(row))

  return (
    // Keep clicks inside the menu from triggering the row's onRowClick. Not
    // itself interactive: the real control is the menu button inside.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={t('aria.openMenu')}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {items.map(({ label, icon: Icon, onSelect, destructive }) => (
            <DropdownMenuItem
              key={label}
              className={cn(destructive && 'text-destructive-text')}
              onClick={() => onSelect(row)}
            >
              {Icon && <Icon className="mr-2 size-4" />}
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function ActionsHeader() {
  const { t } = useTranslation('common')
  return <span className="sr-only">{t('actions.edit')}</span>
}

/** The standard trailing "⋯ → Edit / … / Delete" row menu column. */
export function actionsColumn<T>(
  options: ActionsColumnOptions<T>
): ColumnDef<T> {
  return {
    id: 'actions',
    header: () => <ActionsHeader />,
    cell: ({ row }) => <RowActionsMenu row={row.original} {...options} />,
    size: 50,
    enableSorting: false,
    // Row actions stay reachable while a wide table scrolls sideways.
    meta: { pin: 'right' },
  }
}
