import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Select } from '@/shared/ui/select/select'
import { BodySmall, Caption, H4 } from '@/shared/ui/typography'
import { formatDateTime, formatRelative } from '@/shared/utils'
import type { TrackedVehicle } from '../types'
import { CrewStateBadge } from './crew-state-badge'

export const HISTORY_RANGES = ['24h', '3d', '7d'] as const
export type HistoryRange = (typeof HISTORY_RANGES)[number]

export const HISTORY_RANGE_HOURS: Record<HistoryRange, number> = {
  '24h': 24,
  '3d': 72,
  '7d': 168,
}

type SelectedVehiclePanelProps = {
  vehicle: TrackedVehicle | undefined
  range: HistoryRange
  onRangeChange: (range: HistoryRange) => void
  historyCount: number
  historyLoading: boolean
  onClose: () => void
}

/** Details of the truck picked on the map or in the table, and its route history. */
export function SelectedVehiclePanel({
  vehicle,
  range,
  onRangeChange,
  historyCount,
  historyLoading,
  onClose,
}: SelectedVehiclePanelProps) {
  const { t } = useTranslation('tracking')

  if (!vehicle) {
    return (
      <section className="rounded-md border p-4">
        <Caption color="muted">{t('details.none')}</Caption>
      </section>
    )
  }

  return (
    <section
      aria-label={vehicle.plate}
      className="space-y-3 rounded-md border p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <H4>{vehicle.plate}</H4>
          {vehicle.address && (
            <Caption color="muted" className="block">
              {vehicle.address}
              {vehicle.country ? ` (${vehicle.country})` : ''}
            </Caption>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={t('common:actions.close')}
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
      </div>

      <Caption color="muted" className="block">
        {vehicle.fixAt
          ? t('popup.lastFix', { time: formatRelative(vehicle.fixAt) })
          : t('popup.noFix')}
        {vehicle.lastSuccessAt &&
          ` · ${t('details.lastUpdate', { time: formatDateTime(vehicle.lastSuccessAt) })}`}
      </Caption>

      {vehicle.crew.map((c) => (
        <div key={c.crewSlot} className="space-y-1 border-t pt-2">
          <div className="flex items-center justify-between gap-2">
            <BodySmall className="font-medium">
              {c.driverName ?? t('unknownDriver')}
            </BodySmall>
            <CrewStateBadge state={c.state} />
          </div>
          {c.drivingExtensionsMax != null && (
            <Caption color="muted" className="block">
              {t('details.extensions', {
                used: c.drivingExtensionsUsed ?? 0,
                max: c.drivingExtensionsMax,
              })}
              {c.reducedRestsMax != null &&
                ` · ${t('details.reducedRests', {
                  used: c.reducedRestsUsed ?? 0,
                  max: c.reducedRestsMax,
                })}`}
            </Caption>
          )}
        </div>
      ))}

      <div className="space-y-2 border-t pt-3">
        <BodySmall className="font-medium">{t('history.title')}</BodySmall>
        {vehicle.vehicleId ? (
          <>
            <Select
              aria-label={t('history.range')}
              options={HISTORY_RANGES.map((r) => ({
                value: r,
                label: t(`history.ranges.${r}`),
              }))}
              value={range}
              onChange={(v) => onRangeChange(v as HistoryRange)}
            />
            {!historyLoading && historyCount < 2 && (
              <Caption color="muted" className="block">
                {t('history.none')}
              </Caption>
            )}
          </>
        ) : (
          <Caption color="warning" className="block">
            {t('history.notInFleet')}
          </Caption>
        )}
      </div>
    </section>
  )
}
