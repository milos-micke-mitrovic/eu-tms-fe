/**
 * Pure helpers for driving/rest times. All durations are seconds, as the
 * backend sends them; thresholds match the backend's driver warnings
 * (60 / 30 / 15 minutes).
 */

export type Severity = 'ok' | 'warning' | 'critical' | 'passed' | 'unknown'

const MIN = 60

/** "4 h 12 min", "35 min", "0 min". Negative values are shown as their size. */
export function formatDuration(seconds: number): string {
  const total = Math.floor(Math.abs(seconds) / MIN)
  const h = Math.floor(total / 60)
  const m = total % 60
  return h > 0 ? `${h} h ${m} min` : `${m} min`
}

/** How urgent a remaining time is: passed at 0, critical under 15 min, warning under 60. */
export function severity(remainingSec: number | null | undefined): Severity {
  if (remainingSec == null) return 'unknown'
  if (remainingSec <= 0) return 'passed'
  if (remainingSec < 15 * MIN) return 'critical'
  if (remainingSec < 60 * MIN) return 'warning'
  return 'ok'
}

const SEVERITY_ORDER: Record<Severity, number> = {
  passed: 0,
  critical: 1,
  warning: 2,
  ok: 3,
  unknown: 4,
}

/** The most urgent of several severities. */
export function worstSeverity(values: Severity[]): Severity {
  return values.reduce<Severity>(
    (worst, s) => (SEVERITY_ORDER[s] < SEVERITY_ORDER[worst] ? s : worst),
    'unknown'
  )
}

export type TachoState = 'DRIVING' | 'WORKING' | 'AVAILABLE' | 'REST'

/** Limits that only matter while the driver is driving. */
export function drivingLimitsApply(state: string | null | undefined): boolean {
  return state === 'DRIVING'
}

/** Rest deadlines go negative during a rest, which is normal: only warn on duty. */
export function restDeadlinesApply(state: string | null | undefined): boolean {
  return state === 'DRIVING' || state === 'WORKING' || state === 'AVAILABLE'
}

export type CrewTimes = {
  state?: string | null
  untilRestSec?: number | null
  todayRemainingSec?: number | null
  weekRemainingSec?: number | null
  nextDailyRestSec?: number | null
  nextWeeklyRestSec?: number | null
  stale: boolean
}

/** The most urgent limit for one driver, counting only the ones that apply now. */
export function crewSeverity(c: CrewTimes): Severity {
  if (c.stale) return 'unknown'
  const values: Severity[] = []
  if (drivingLimitsApply(c.state)) {
    values.push(
      severity(c.untilRestSec),
      severity(c.todayRemainingSec),
      severity(c.weekRemainingSec)
    )
  }
  if (restDeadlinesApply(c.state)) {
    values.push(severity(c.nextDailyRestSec), severity(c.nextWeeklyRestSec))
  }
  return worstSeverity(values)
}

export type MarkerStatus = 'driving' | 'stopped' | 'offline'

/** Marker colour: driving, standing (engine on or off), or no current data. */
export function markerStatus(v: {
  motionState: string
  stale: boolean
}): MarkerStatus {
  if (v.stale) return 'offline'
  switch (v.motionState) {
    case 'DRIVING':
      return 'driving'
    case 'STANDING':
    case 'IGNITION':
    case 'STATIONARY':
      return 'stopped'
    default:
      return 'offline'
  }
}
