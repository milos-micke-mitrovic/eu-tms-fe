import type { Page } from '@playwright/test'

/** Console errors, uncaught exceptions and failed API calls while on a page. */
export function collectProblems(page: Page): string[] {
  const problems: string[] = []
  const api = new URL(process.env.E2E_API_URL ?? 'http://localhost:8080').host
  page.on('console', (m) => {
    if (m.type() === 'error')
      problems.push(`console: ${m.text().slice(0, 300)}`)
  })
  page.on('pageerror', (e) =>
    problems.push(`pageerror: ${e.message.slice(0, 300)}`)
  )
  page.on('response', (r) => {
    if (new URL(r.url()).host === api && r.status() >= 400) {
      problems.push(
        `http ${r.status()} ${r.request().method()} ${r.url().split('?')[0]}`
      )
    }
  })
  return problems
}
