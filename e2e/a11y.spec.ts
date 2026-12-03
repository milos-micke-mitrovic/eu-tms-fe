import { expect, test, type Locator, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { SMOKE_ROUTES } from './routes'
import { SMOKE_USERS } from './users'

// Accessibility: no *critical* axe violations (unnamed buttons, unlabelled
// inputs, invalid ARIA) on any page, row drawer or create form.
//
// Not enforced (yet):
// - Colour contrast ("serious"): most remaining hits are white text on the
//   brand teal, a design decision. Status colours were fixed.
// - Date/time picker triggers: Radix puts aria-expanded on the wrapping
//   <div>; reworking the three pickers is tracked separately.
const admin = SMOKE_USERS.find((u) => u.label === 'admin')!
test.skip(!admin.password, 'no admin password')
test.use({ storageState: admin.storageState })

const appears = (locator: Locator, timeout: number) =>
  locator
    .waitFor({ state: 'visible', timeout })
    .then(() => true)
    .catch(() => false)

async function criticalViolations(page: Page, where: string) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('div[data-slot="popover-trigger"]')
    .analyze()
  return result.violations
    .filter((v) => v.impact === 'critical')
    .map(
      (v) =>
        `${where}: ${v.id} (${v.nodes.length}) e.g. ${v.nodes[0].html.slice(0, 160)}`
    )
}

for (const route of SMOKE_ROUTES) {
  test(`${route.path}: no critical accessibility violations`, async ({
    page,
  }) => {
    const found: string[] = []
    await page.goto(route.path, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(2000)
    found.push(...(await criticalViolations(page, 'page')))

    const row = page
      .locator('main table tbody tr')
      .filter({ hasNot: page.locator('[data-slot=skeleton]') })
      .first()
    if ((await row.count()) && (await row.locator('td').count()) > 1) {
      await row.click({ position: { x: 30, y: 10 }, timeout: 5000 })
      if (await appears(page.getByRole('dialog'), 5000)) {
        await page.waitForTimeout(1200)
        found.push(...(await criticalViolations(page, 'drawer')))
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toBeHidden()
      }
    }

    const create = page
      .locator('main h1')
      .locator('xpath=..')
      .locator('button:has(svg.lucide-plus)')
      .first()
    if (await create.count()) {
      await create.click()
      if (await appears(page.getByRole('dialog'), 5000)) {
        await page.waitForTimeout(1200)
        found.push(...(await criticalViolations(page, 'form')))
      }
    }

    expect(found).toEqual([])
  })
}
