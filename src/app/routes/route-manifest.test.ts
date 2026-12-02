import { describe, it, expect } from 'vitest'
import { APP_ROUTES, buildNav, isNavGroup } from './route-manifest'

function shape(role: string | undefined) {
  const nav = buildNav(APP_ROUTES, role)
  return {
    main: nav.main.map((e) =>
      isNavGroup(e)
        ? { group: e.label, items: e.items.map((i) => i.key) }
        : e.key
    ),
    bottom: nav.bottom.map((i) => i.key),
  }
}

describe('route manifest', () => {
  it('has unique paths and label keys', () => {
    const paths = APP_ROUTES.map((r) => r.path)
    expect(new Set(paths).size).toBe(paths.length)
    const keys = APP_ROUTES.map((r) => r.key)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('builds the sidebar for a dispatcher (no admin entries)', () => {
    expect(shape('DISPATCHER')).toEqual({
      main: [
        'dashboard',
        {
          group: 'groups.spedition',
          items: ['routes', 'partners', 'permits'],
        },
        {
          group: 'groups.fleet',
          items: ['vehicles', 'drivers', 'trailers', 'fuel', 'tachograph'],
        },
        {
          group: 'groups.finance',
          items: [
            'invoices',
            'expenses',
            'exchangeRates',
            'payroll',
            'collections',
          ],
        },
        { group: 'groups.analytics', items: ['reports', 'statistics'] },
      ],
      bottom: [],
    })
  })

  it('adds the admin group and users entry for ADMIN', () => {
    const { main, bottom } = shape('ADMIN')
    expect(main.at(-1)).toEqual({ group: 'groups.admin', items: ['codebooks'] })
    expect(bottom).toEqual(['users'])
  })

  it('guards admin-only routes by role', () => {
    const guarded = APP_ROUTES.filter((r) => r.roles).map((r) => [
      r.path,
      r.roles,
    ])
    expect(guarded).toEqual([
      ['/codebooks', ['ADMIN']],
      ['/users', ['ADMIN']],
    ])
  })
})
