import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'lucide-react'
import { Badge } from '@/shared/ui/badge'
import { BodySmall, Caption } from '@/shared/ui/typography'
import { formatRelative } from '@/shared/utils'
import { markerStatus } from '../utils/driving'
import type { TrackedVehicle } from '../types'
import { CrewStateBadge } from './crew-state-badge'

const STATUS_COLOR = {
  driving: 'success',
  stopped: 'warning',
  offline: 'muted',
} as const

/** What a dispatcher needs at a glance when clicking a truck on the map. */
export function VehiclePopup({ vehicle }: { vehicle: TrackedVehicle }) {
  const { t } = useTranslation('tracking')
  const status = markerStatus(vehicle)

  return (
    <div className="min-w-56 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <BodySmall className="font-semibold">{vehicle.plate}</BodySmall>
        <Badge color={STATUS_COLOR[status]}>
          {t(`markerStatus.${status}`)}
        </Badge>
      </div>

      {vehicle.address && (
        <Caption className="block">
          {vehicle.address}
          {vehicle.country ? ` (${vehicle.country})` : ''}
        </Caption>
      )}

      <Caption color="muted" className="block">
        {status === 'driving' && vehicle.speedKmh != null
          ? `${t('popup.speed', { speed: vehicle.speedKmh })} · `
          : ''}
        {vehicle.fixAt
          ? t('popup.lastFix', { time: formatRelative(vehicle.fixAt) })
          : t('popup.noFix')}
      </Caption>

      {!vehicle.vehicleId && (
        <Caption color="warning" className="flex items-center gap-1">
          <AlertTriangle className="size-3.5 shrink-0" />
          {t('popup.notInFleet')}
        </Caption>
      )}

      <div className="space-y-1 border-t pt-2">
        {vehicle.crew.length === 0 ? (
          <Caption color="muted">{t('popup.noCrew')}</Caption>
        ) : (
          vehicle.crew.map((c) => (
            <div
              key={c.crewSlot}
              className="flex items-center justify-between gap-2"
            >
              <Caption>
                <span className="text-muted-foreground">
                  {t(`crewSlots.${c.crewSlot}`, { defaultValue: c.crewSlot })}:
                </span>{' '}
                {c.driverName ?? t('unknownDriver')}
              </Caption>
              <CrewStateBadge state={c.state} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
