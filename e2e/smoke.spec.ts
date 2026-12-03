import { expect, test } from '@playwright/test'
import { collectProblems } from './problems'
import { SMOKE_ROUTES } from './routes'
import { SMOKE_USERS } from './users'

// The app keeps an SSE connection open, so the network never goes idle: use
// fixed waits after navigation, never `networkidle`.
const SETTLE_MS = 2000

for (const user of SMOKE_USERS) {
  test.describe(`as ${user.label} (${user.role})`, () => {
    test.skip(!user.password, `no password for ${user.label}`)
    test.use({ storageState: user.storageState })

    for (const route of SMOKE_ROUTES) {
      const allowed = !route.roles || route.roles.includes(user.role)

      test(`${route.path} ${allowed ? 'loads cleanly' : 'redirects away'}`, async ({
        page,
      }, testInfo) => {
        const problems = collectProblems(page)
        await page.goto(route.path, { waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(SETTLE_MS)

        await testInfo.attach('screenshot', {
          body: await page.screenshot(),
          contentType: 'image/png',
        })

        const finalPath = new URL(page.url()).pathname
        if (allowed) {
          expect(finalPath).toBe(route.path)
          // Page title (PageHeader's h1) rendered, i.e. the page didn't crash or stay blank.
          await expect(
            page.getByRole('main').getByRole('heading', { level: 1 })
          ).toBeVisible()
        } else {
          expect(finalPath).not.toBe(route.path)
        }
        expect(problems).toEqual([])
      })
    }
  })
}
