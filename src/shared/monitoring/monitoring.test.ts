import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  initMonitoring,
  isMonitoringEnabled,
  reportError,
  scrubUrl,
  setMonitoringUser,
} from './monitoring'

describe('scrubUrl', () => {
  it('filters token query params', () => {
    expect(scrubUrl('https://x/api/sse?token=abc.def&b=1')).toBe(
      'https://x/api/sse?token=[Filtered]&b=1'
    )
    expect(scrubUrl('/a?x=1&refreshToken=zzz#h')).toBe(
      '/a?x=1&refreshToken=[Filtered]#h'
    )
    expect(scrubUrl('/a?access_token=q')).toBe('/a?access_token=[Filtered]')
  })

  it('leaves other URLs alone', () => {
    expect(scrubUrl('/vehicles?page=2&search=token')).toBe(
      '/vehicles?page=2&search=token'
    )
  })
})

describe('without a DSN', () => {
  // A developer's .env.local may set a real DSN; Vite loads it in tests too.
  beforeEach(() => vi.stubEnv('VITE_SENTRY_DSN', ''))
  afterEach(() => vi.unstubAllEnvs())

  it('is disabled and every call is a safe no-op', async () => {
    expect(isMonitoringEnabled()).toBe(false)
    await expect(initMonitoring()).resolves.toBeUndefined()
    expect(() => {
      setMonitoringUser({ id: 1, role: 'ADMIN', tenantId: 2 })
      reportError(new Error('boom'))
      setMonitoringUser(null)
    }).not.toThrow()
  })
})
