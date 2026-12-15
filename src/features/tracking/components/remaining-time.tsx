import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/ui/badge'
import { BodySmall } from '@/shared/ui/typography'
import { formatDuration, severity } from '../utils/driving'

type RemainingTimeProps = {
  seconds: number | null | undefined
  /** False when the limit does not matter in the driver's current state. */
  applies: boolean
}

/** Time left until a limit, coloured at 60 and 15 minutes. */
export function RemainingTime({ seconds, applies }: RemainingTimeProps) {
  const { t } = useTranslation('tracking')
  if (seconds == null) return <BodySmall color="muted">—</BodySmall>
  if (!applies) {
    return (
      <BodySmall color="muted">
        {formatDuration(Math.max(seconds, 0))}
      </BodySmall>
    )
  }
  switch (severity(seconds)) {
    case 'passed':
      return <Badge color="destructive">{t('time.passed')}</Badge>
    case 'critical':
      return <Badge color="destructive">{formatDuration(seconds)}</Badge>
    case 'warning':
      return <Badge color="warning">{formatDuration(seconds)}</Badge>
    default:
      return <BodySmall>{formatDuration(seconds)}</BodySmall>
  }
}
