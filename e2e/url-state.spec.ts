import { expect, test } from '@playwright/test'
import { SMOKE_USERS } from './users'

const marko = SMOKE_USERS.find((u) => u.label === 'marko')!
test.use({ storageState: marko.storageState })

// List state lives in the URL: a search and an open drawer survive a reload.
test('vehicles search and open drawer survive a reload', async ({ page }) => {
  await page.goto('/vehicles', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)

  const search = page
    .getByRole('searchbox')
    .or(page.locator('input[placeholder]'))
    .first()
  await search.fill('BG')
  await expect(page).toHaveURL(/[?&]search=BG/)
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(search).toHaveValue('BG')

  // Open the first vehicle's drawer from the unfiltered list.
  await page.goto('/vehicles', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)
  await page.locator('table tbody tr').first().click()
  await expect(page).toHaveURL(/[?&]id=/)
  await page.reload()
  await page.waitForTimeout(1500)
  await expect(page.getByRole('dialog')).toBeVisible()
})
