import { describe, expect, it } from 'vitest'
import type { User } from '../types'
import {
  decodeJwt,
  getDefaultRoute,
  getVisibleRoles,
  jwtPayloadToUser,
} from '.'

/** Builds an unsigned token whose payload is base64url-encoded UTF-8 JSON. */
function token(payload: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload))
  const b64 = btoa(String.fromCharCode(...bytes))
  return `h.${b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.s`
}

const user = (role: User['role']) => ({ role }) as User

describe('decodeJwt', () => {
  it('decodes base64url payloads, including "-" and "_" characters', () => {
    // '?>~' produce '-'/'_' in base64url; atob() alone rejects those.
    const t = token({ sub: '3', email: 'a?>~@b.rs', exp: 1 })
    expect(t.split('.')[1]).toMatch(/[-_]/)
    expect(decodeJwt(t)).toMatchObject({ sub: '3', email: 'a?>~@b.rs' })
  })

  it('decodes UTF-8 text (Serbian names) correctly', () => {
    expect(
      decodeJwt(token({ first_name: 'Đorđe', last_name: 'Petrović' }))
    ).toMatchObject({ first_name: 'Đorđe', last_name: 'Petrović' })
  })

  it('returns null for malformed tokens', () => {
    expect(decodeJwt('not-a-jwt')).toBeNull()
    expect(decodeJwt('a.%%%.c')).toBeNull()
  })
})

describe('jwtPayloadToUser', () => {
  it('maps backend claims to a user', () => {
    const u = jwtPayloadToUser({
      sub: '12',
      tenant_id: 4,
      role: 'SPEDITER',
      first_name: 'Marko',
      last_name: 'Marković',
      email: 'marko@demo.rs',
      exp: 0,
      iat: 0,
    })
    expect(u).toMatchObject({ id: 12, tenantId: 4, role: 'SPEDITER' })
  })
})

describe('getDefaultRoute', () => {
  it('sends SUPER_ADMIN to tenants and everyone else to the dashboard', () => {
    expect(getDefaultRoute(user('SUPER_ADMIN'))).toBe('/tenants')
    expect(getDefaultRoute(user('ADMIN'))).toBe('/dashboard')
    expect(getDefaultRoute(null)).toBe('/dashboard')
  })
})

describe('getVisibleRoles', () => {
  const all = [
    'SUPER_ADMIN',
    'ADMIN',
    'DISPATCHER',
    'ACCOUNTING',
    'DRIVER',
  ] as const

  it('never offers SUPER_ADMIN or DRIVER', () => {
    expect(getVisibleRoles(all, user('SUPER_ADMIN'))).toEqual([
      'ADMIN',
      'DISPATCHER',
      'ACCOUNTING',
    ])
  })

  it('offers ADMIN only to admins', () => {
    expect(getVisibleRoles(all, user('ADMIN'))).toContain('ADMIN')
    expect(getVisibleRoles(all, user('DISPATCHER'))).toEqual([
      'DISPATCHER',
      'ACCOUNTING',
    ])
  })
})
