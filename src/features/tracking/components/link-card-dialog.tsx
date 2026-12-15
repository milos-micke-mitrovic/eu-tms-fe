import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EntitySelect } from '@/shared/components'
import { driverOptions } from '@/features/fleet/api/entity-options'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/overlay/dialog'
import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { useLinkTachoCard } from '../api/use-telematics'
import type { UnlinkedCard } from '../types'

type LinkCardDialogProps = {
  card: UnlinkedCard | null
  onClose: () => void
  onLinked: (cardNumber: string) => void
}

/** Picks the driver who owns a tachograph card seen in a truck. */
export function LinkCardDialog({
  card,
  onClose,
  onLinked,
}: LinkCardDialogProps) {
  const { t } = useTranslation('tracking')
  const [driverId, setDriverId] = useState<string | undefined>()
  const link = useLinkTachoCard()

  const close = () => {
    setDriverId(undefined)
    onClose()
  }

  const submit = async () => {
    if (!card?.cardNumber || !driverId) return
    await link.mutateAsync({ driverId, cardNumber: card.cardNumber })
    onLinked(card.cardNumber)
    close()
  }

  return (
    <Dialog open={!!card} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('link.title')}</DialogTitle>
          {card && (
            <DialogDescription>
              {t('link.description', {
                card: card.cardNumber,
                name: card.driverName ?? t('unknownDriver'),
                plate: card.plate,
              })}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="link-card-driver">{t('link.driver')}</Label>
          <EntitySelect
            id="link-card-driver"
            source={driverOptions}
            value={driverId}
            onChange={(v) => setDriverId(v || undefined)}
            placeholder={t('common:select.placeholder')}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={close}>
            {t('common:actions.cancel')}
          </Button>
          <Button
            onClick={() => void submit().catch(() => undefined)}
            disabled={!driverId || link.isPending}
          >
            {t('link.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
