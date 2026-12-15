import { useTranslation } from 'react-i18next'
import { StatusBadge, type StatusConfig } from '@/shared/components'
import type { TachoState } from '../utils/driving'

const stateConfig: Record<TachoState, StatusConfig> = {
  DRIVING: { color: 'success' },
  WORKING: { color: 'info' },
  AVAILABLE: { color: 'muted' },
  REST: { variant: 'outline' },
}

/** The tachograph activity: driving, other work, available or rest. */
export function CrewStateBadge({
  state,
}: {
  state: string | null | undefined
}) {
  const { t } = useTranslation('tracking')
  if (!state) return <>—</>
  return (
    <StatusBadge
      status={state}
      config={stateConfig}
      label={t(`states.${state}`, { defaultValue: state })}
    />
  )
}
