import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/shared/ui/overlay/sheet'
import { Button } from '@/shared/ui/button'
import { Badge } from '@/shared/ui/badge'
import { InfoRow } from '@/shared/components'
import { formatDateTime } from '@/shared/utils'

export type DetailRow = { label: string; value: ReactNode }

type CodebookDetailSheetProps = {
  open: boolean
  onClose: () => void
  title: string
  rows: DetailRow[]
  active: boolean
  createdAt?: string
  updatedAt?: string
  /** When provided (ADMIN), shows an edit button in the header. */
  onEdit?: () => void
}

/** Read-only detail drawer for a codebook entry (opened on row click). */
export function CodebookDetailSheet({
  open,
  onClose,
  title,
  rows,
  active,
  createdAt,
  updatedAt,
  onEdit,
}: CodebookDetailSheetProps) {
  const { t } = useTranslation('codebooks')

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader
          actions={
            onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit?.()}>
                <Pencil className="mr-1 size-3.5" />
                {t('common:actions.edit')}
              </Button>
            )
          }
        >
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {rows.map((row, i) => (
            <InfoRow key={i} label={row.label} value={row.value} />
          ))}
          <InfoRow
            label="Status"
            value={
              active ? (
                <Badge color="success">{t('active')}</Badge>
              ) : (
                <Badge color="muted">{t('inactive')}</Badge>
              )
            }
          />
          {createdAt && (
            <InfoRow
              label={t('fields.createdAt')}
              value={formatDateTime(createdAt)}
            />
          )}
          {updatedAt && (
            <InfoRow
              label={t('fields.updatedAt')}
              value={formatDateTime(updatedAt)}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
