import { describe, expect, it } from 'vitest'
import {
  crewSeverity,
  formatDuration,
  markerStatus,
  severity,
  worstSeverity,
} from './driving'

describe('formatDuration', () => {
  it('shows hours and minutes', () => {
    expect(formatDuration(4 * 3600 + 12 * 60 + 59)).toBe('4 h 12 min')
    expect(formatDuration(35 * 60)).toBe('35 min')
    expect(formatDuration(0)).toBe('0 min')
  })

  it('shows the size of a negative value', () => {
    expect(formatDuration(-90 * 60)).toBe('1 h 30 min')
  })
})

describe('severity', () => {
  it('follows the 60 / 15 minute thresholds', () => {
    expect(severity(61 * 60)).toBe('ok')
    expect(severity(60 * 60)).toBe('ok')
    expect(severity(59 * 60)).toBe('warning')
    expect(severity(14 * 60)).toBe('critical')
    expect(severity(0)).toBe('passed')
    expect(severity(-5)).toBe('passed')
    expect(severity(null)).toBe('unknown')
  })

  it('picks the most urgent', () => {
    expect(worstSeverity(['ok', 'critical', 'warning'])).toBe('critical')
    expect(worstSeverity(['ok', 'passed'])).toBe('passed')
    expect(worstSeverity([])).toBe('unknown')
  })
})

describe('crewSeverity', () => {
  const base = {
    untilRestSec: 3 * 3600,
    todayRemainingSec: 5 * 3600,
    weekRemainingSec: 20 * 3600,
    nextDailyRestSec: 8 * 3600,
    nextWeeklyRestSec: 50 * 3600,
    stale: false,
  }

  it('warns about a break only while driving', () => {
    const almostBreak = { ...base, untilRestSec: 10 * 60 }
    expect(crewSeverity({ ...almostBreak, state: 'DRIVING' })).toBe('critical')
    expect(crewSeverity({ ...almostBreak, state: 'WORKING' })).toBe('ok')
  })

  it('ignores passed rest deadlines while resting', () => {
    const resting = { ...base, nextDailyRestSec: -2 * 3600, state: 'REST' }
    expect(crewSeverity(resting)).toBe('unknown')
    expect(crewSeverity({ ...resting, state: 'AVAILABLE' })).toBe('passed')
  })

  it('says nothing about stale data', () => {
    expect(
      crewSeverity({ ...base, untilRestSec: 60, state: 'DRIVING', stale: true })
    ).toBe('unknown')
  })
})

describe('markerStatus', () => {
  it('maps PratiMe states to marker colours', () => {
    expect(markerStatus({ motionState: 'DRIVING', stale: false })).toBe(
      'driving'
    )
    expect(markerStatus({ motionState: 'IGNITION', stale: false })).toBe(
      'stopped'
    )
    expect(markerStatus({ motionState: 'NOGPS', stale: false })).toBe('offline')
  })

  it('treats stale trucks as offline', () => {
    expect(markerStatus({ motionState: 'DRIVING', stale: true })).toBe(
      'offline'
    )
  })
})
