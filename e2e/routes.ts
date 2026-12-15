// Pages the smoke test opens. Mirrors APP_ROUTES (src/app/routes/route-manifest.ts);
// a unit test (route-manifest.test.ts) fails if the two drift apart.
// `roles` = only these roles may open the page; others get redirected away.
export type SmokeRole = 'ADMIN' | 'SPEDITER' | 'ACCOUNTING'

export const SMOKE_ROUTES: { path: string; roles?: SmokeRole[] }[] = [
  { path: '/dashboard' },
  { path: '/notifications' },
  { path: '/routes' },
  { path: '/partners' },
  { path: '/permits' },
  { path: '/vehicles' },
  { path: '/drivers' },
  { path: '/trailers' },
  { path: '/fuel' },
  { path: '/tachograph' },
  { path: '/tracking', roles: ['ADMIN', 'SPEDITER'] },
  { path: '/invoices' },
  { path: '/expenses' },
  { path: '/exchange-rates' },
  { path: '/payroll', roles: ['ADMIN', 'ACCOUNTING'] },
  { path: '/collections' },
  { path: '/reports' },
  { path: '/statistics' },
  { path: '/codebooks', roles: ['ADMIN'] },
  { path: '/users', roles: ['ADMIN'] },
]
