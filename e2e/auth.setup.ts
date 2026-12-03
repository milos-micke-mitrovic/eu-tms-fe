import { expect, test as setup } from '@playwright/test'
import { SMOKE_USERS } from './users'

// Log in once per user and reuse the session (the backend allows 10 logins/min).
for (const user of SMOKE_USERS) {
  setup(`log in as ${user.label}`, async ({ page }) => {
    setup.skip(!user.password, `no password for ${user.label}`)
    await page.goto('/login')
    await page.locator('input[type=email], input[name=email]').fill(user.email)
    await page.locator('input[type=password]').fill(user.password!)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 })
    await page.context().storageState({ path: user.storageState })
  })
}
