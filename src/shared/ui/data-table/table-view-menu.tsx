import { useTranslation } from 'react-i18next'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../overlay/dropdown-menu'
import { Button } from '../button'
import type { TableDensity } from './use-table-view'

export type ViewColumn = { id: string; label: string; visible: boolean }

type TableViewMenuProps = {
  /** Columns the user may hide (not the frozen identifier/actions). */
  columns: ViewColumn[]
  onToggleColumn: (id: string, visible: boolean) => void
  density: TableDensity
  onDensityChange: (density: TableDensity) => void
  onReset: () => void
  isCustomized: boolean
}

/** The table's "Display" menu: show/hide columns and row density. */
export function TableViewMenu({
  columns,
  onToggleColumn,
  density,
  onDensityChange,
  onReset,
  isCustomized,
}: TableViewMenuProps) {
  const { t } = useTranslation('common')
  const visibleCount = columns.filter((c) => c.visible).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground relative size-7"
          aria-label={t('table.view')}
          title={t('table.view')}
          data-no-row-click
        >
          <SlidersHorizontal className="size-4" />
          {isCustomized && (
            <span
              aria-hidden
              className="bg-primary absolute top-1 right-1 size-1.5 rounded-full"
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-[70vh] w-56 overflow-y-auto"
      >
        {columns.length > 0 && (
          <>
            <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
              {t('table.columns')}
            </DropdownMenuLabel>
            {columns.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.id}
                checked={c.visible}
                // Keep at least one hideable column visible.
                disabled={c.visible && visibleCount === 1}
                // Toggle several columns without the menu closing each time.
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(v) => onToggleColumn(c.id, v === true)}
              >
                {c.label}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
          {t('table.density')}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={density}
          onValueChange={(v) => onDensityChange(v as TableDensity)}
        >
          <DropdownMenuRadioItem value="normal">
            {t('table.densityNormal')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">
            {t('table.densityCompact')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        {isCustomized && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onReset}>
              <RotateCcw />
              {t('table.resetView')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
