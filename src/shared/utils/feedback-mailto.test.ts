import { describe, expect, it } from 'vitest'
import { buildFeedbackMailto } from './feedback-mailto'

const t = (key: string) => key.replace('feedback.', '')

describe('buildFeedbackMailto', () => {
  it('prefills subject and a context block, encoded for mail clients', () => {
    const link = buildFeedbackMailto(
      'support@example.com',
      {
        url: 'http://localhost:7445/vehicles?id=5&search=a b',
        version: '0.1.0+abc1234',
        userAgent: 'Mozilla/5.0 Chrome/131',
        screen: '1366×768',
        viewport: '1366×657',
        role: 'SPEDITER',
      },
      t
    )
    expect(
      link.startsWith('mailto:support@example.com?subject=subject&body=')
    ).toBe(true)
    expect(link).not.toContain('+')
    const body = decodeURIComponent(link.split('&body=')[1])
    expect(body).toContain(
      'page: http://localhost:7445/vehicles?id=5&search=a b'
    )
    expect(body).toContain('version: 0.1.0+abc1234')
    expect(body).toContain('screen: 1366×768 (window 1366×657)')
    expect(body).toContain('role: SPEDITER')
  })
})
