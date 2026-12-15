import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, IdCard, Link2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { BodySmall, Caption, H4 } from '@/shared/ui/typography'
import { useUnlinkedTelematicsCards } from '../api/use-telematics'
import type { UnlinkedCard } from '../types'
import { LinkCardDialog } from './link-card-dialog'

/**
 * Tachograph cards seen in trucks that no driver record carries. Linking one
 * takes effect at the backend's next PratiMe poll (up to a few minutes), so a
 * card linked here is marked as pending until it drops off the list.
 */
export function UnlinkedCardsPanel() {
  const { t } = useTranslation('tracking')
  const { data, loading } = useUnlinkedTelematicsCards()
  const [linking, setLinking] = useState<UnlinkedCard | null>(null)
  const [pending, setPending] = useState<Set<string>>(() => new Set())
  const cards = data?.unlinkedTelematicsCards ?? []

  return (
    <section
      aria-label={t('unlinked.title')}
      className="space-y-3 rounded-md border p-4"
    >
      <div>
        <H4>{t('unlinked.title')}</H4>
        <Caption color="muted">{t('unlinked.description')}</Caption>
      </div>

      {loading && cards.length === 0 ? (
        <Skeleton className="h-16 w-full" />
      ) : cards.length === 0 ? (
        <Caption color="muted" className="flex items-center gap-2">
          <CheckCircle2 className="text-success-text size-4" />
          {t('unlinked.empty')}
        </Caption>
      ) : (
        <ul className="space-y-2">
          {cards.map((card) => {
            const isPending = !!card.cardNumber && pending.has(card.cardNumber)
            return (
              <li
                key={`${card.plate}-${card.crewSlot}`}
                className="flex items-center justify-between gap-2 rounded-md border p-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <IdCard className="text-muted-foreground size-4 shrink-0" />
                  <div className="min-w-0">
                    <BodySmall className="truncate font-medium">
                      {card.driverName ?? t('unknownDriver')}
                    </BodySmall>
                    <Caption color="muted" className="block truncate font-mono">
                      {card.cardNumber} · {card.plate}
                    </Caption>
                  </div>
                </div>
                {isPending ? (
                  <Caption color="success" className="shrink-0">
                    {t('unlinked.pending')}
                  </Caption>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLinking(card)}
                  >
                    <Link2 className="size-4" />
                    {t('unlinked.link')}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <LinkCardDialog
        card={linking}
        onClose={() => setLinking(null)}
        onLinked={(cardNumber) =>
          setPending((prev) => new Set(prev).add(cardNumber))
        }
      />
    </section>
  )
}
