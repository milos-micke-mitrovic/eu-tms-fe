import { expect, test } from '@playwright/test'
import { SMOKE_USERS } from './users'
import { collectProblems } from './problems'

// Global search (Ctrl/⌘ + K): jump to a page by name, or to a record, which
// opens that record's detail drawer (`?id=`). Uses the dev seed data.
const marko = SMOKE_USERS.find((u) => u.label === 'marko')!
test.use({ storageState: marko.storageState })

test('Ctrl+K jumps to a page by name', async ({ page }) => {
  const problems = collectProblems(page)
  await page.goto('/dashboard', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)
  await page.keyboard.press('ControlOrMeta+k')
  await page.getByRole('dialog').getByRole('combobox').fill('voz')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/vehicles$/)
  expect(problems).toEqual([])
})

test('searching an order number opens its drawer', async ({ page }) => {
  const problems = collectProblems(page)
  await page.goto('/dashboard', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)
  await page.getByRole('button', { name: /pretraga|search/i }).click()
  await page.getByRole('dialog').getByRole('combobox').fill('RT-2026-0003')
  await page
    .getByRole('option', { name: /RT-2026-0003/ })
    .click({ timeout: 10_000 })
  await expect(page).toHaveURL(/\/routes\?id=\d+/)
  await expect(
    page.getByRole('dialog').locator('[data-slot=sheet-title]').first()
  ).toContainText('RT-2026-0003')
  expect(problems).toEqual([])
})
