import { describe, it, expect } from 'vitest'
import { APP_ROUTES, buildNav, isNavGroup } from './route-manifest'
import { SMOKE_ROUTES } from '../../../e2e/routes'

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

  it('matches the page list the e2e smoke test opens', () => {
    expect(SMOKE_ROUTES).toEqual(
      APP_ROUTES.map((r) =>
        r.roles ? { path: r.path, roles: r.roles } : { path: r.path }
      )
    )
  })

  it('builds the sidebar for a dispatcher (no admin or payroll entries)', () => {
    expect(shape('SPEDITER')).toEqual({
      main: [
        'dashboard',
        {
          group: 'groups.spedition',
          items: ['routes', 'partners', 'permits'],
        },
        {
          group: 'groups.fleet',
          items: [
            'vehicles',
            'drivers',
            'trailers',
            'fuel',
            'tachograph',
            'tracking',
          ],
        },
        {
          group: 'groups.finance',
          items: ['invoices', 'expenses', 'exchangeRates', 'collections'],
        },
        { group: 'groups.analytics', items: ['reports', 'statistics'] },
      ],
      bottom: [],
    })
  })

  it('hides tracking from ACCOUNTING', () => {
    const fleet = shape('ACCOUNTING').main.find(
      (e) => typeof e === 'object' && e.group === 'groups.fleet'
    )
    expect(fleet).toMatchObject({
      items: expect.not.arrayContaining(['tracking']),
    })
  })

  it('shows payroll to ACCOUNTING', () => {
    const finance = shape('ACCOUNTING').main.find(
      (e) => typeof e === 'object' && e.group === 'groups.finance'
    )
    expect(finance).toMatchObject({
      items: expect.arrayContaining(['payroll']),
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
      ['/tracking', ['ADMIN', 'SPEDITER']],
      ['/payroll', ['ADMIN', 'ACCOUNTING']],
      ['/codebooks', ['ADMIN']],
      ['/users', ['ADMIN']],
    ])
  })
})
