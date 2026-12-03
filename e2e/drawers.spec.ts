import { expect, test, type Locator } from '@playwright/test'
import { SMOKE_ROUTES } from './routes'
import { SMOKE_USERS } from './users'
import { collectProblems } from './problems'

// Opens the first row's detail drawer and the create form on every list page
// (as admin, who can see all of them). Drawers and forms render the status /
// type labels and most form strings, so this is where missing translations
// and render errors show up. Nothing is saved.
// Note: locator.isVisible() does not wait, whatever timeout it is given.
const appears = (locator: Locator, timeout: number) =>
  locator
    .waitFor({ state: 'visible', timeout })
    .then(() => true)
    .catch(() => false)

const admin = SMOKE_USERS.find((u) => u.label === 'admin')!
test.skip(!admin.password, 'no admin password')
test.use({ storageState: admin.storageState })

for (const route of SMOKE_ROUTES) {
  test(`${route.path}: row drawer and create form open cleanly`, async ({
    page,
  }) => {
    const problems = collectProblems(page)
    await page.goto(route.path, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(2000)

    // Real data rows only: not the empty state (one cell) or loading skeletons.
    const row = page
      .locator('main table tbody tr')
      .filter({ hasNot: page.locator('[data-slot=skeleton]') })
      .first()
    const hasData =
      (await row.count()) > 0 && (await row.locator('td').count()) > 1
    if (hasData) {
      await row.click({ position: { x: 30, y: 10 }, timeout: 5000 })
      const drawer = page.getByRole('dialog')
      if (await appears(drawer, 5000)) {
        await page.waitForTimeout(1200)
        await page.keyboard.press('Escape')
        await expect(drawer).toBeHidden()
      }
    }

    // The page's primary "+ Add" action sits next to the title (PageHeader).
    const create = page
      .locator('main h1')
      .locator('xpath=..')
      .locator('button:has(svg.lucide-plus)')
      .first()
    if (await create.count()) {
      await create.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.waitForTimeout(1200)
      await page.keyboard.press('Escape')
      // Some forms ask before discarding; confirm and move on.
      const confirm = page.getByRole('alertdialog')
      if (await appears(confirm, 800)) {
        await confirm.getByRole('button').last().click()
      }
    }

    expect(problems).toEqual([])
  })
}
