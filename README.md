# EU TMS — Dashboard

Dispatcher / accounting / admin web app for EU TMS. Developer guide: [CLAUDE.md](./CLAUDE.md).

```
pnpm install
cp .env.example .env
pnpm dev          # http://localhost:7445 (backend on :8080, see ../eu-tms-be)
```

## Deploy

Production is one server where nginx serves this app's `dist/` and proxies `/api` and `/graphql` to the
backend. There is no CI/CD. **Build locally** (`pnpm build`; the server is too small to build safely), upload
`dist/` next to the live one and swap it in, then `git pull` on the server so its source matches.
`.env.production` (committed) sets `VITE_API_URL=/api` and the Sentry DSN; Sentry source-map upload
settings (`SENTRY_AUTH_TOKEN` / `SENTRY_ORG` / `SENTRY_PROJECT`) are exported in the shell that builds, never committed.
Server address, access and the full procedure: `info/DEPLOYMENT.md` in the team workspace
(kept out of this repo because it is public).

## Checks

`pnpm lint`, `pnpm typecheck`, `pnpm test:unit` and `pnpm build` run in CI (`.github/workflows`).

## E2E smoke test (local only)

`pnpm test:e2e` logs in as the demo dispatcher (`marko@demo.rs`) and the tenant admin, opens every
sidebar page and fails on console errors, uncaught exceptions, API responses ≥ 400, a missing page
title or a wrong role redirect. It also opens every page's first row drawer and create form (nothing is saved), and checks that list
state (search, open drawer) survives a reload, closing an edit form returns to its drawer, and global
search (Ctrl/⌘+K) reaches pages and records. In dev builds a missing translation logs a console error,
so this also catches raw keys built at runtime (``t(`statuses.${s}`)``).
Screenshots of every page are in the HTML report (`pnpm exec playwright show-report`).

An axe scan (`e2e/a11y.spec.ts`) fails on any critical accessibility violation (unnamed buttons,
unlabelled inputs, invalid ARIA) on every page, drawer and create form.

It runs against the **real local stack**, so it is not part of CI (CI has no backend):

1. `cd ../eu-tms-be && docker compose up -d` (dev profile, seeds the demo data)
2. `pnpm test:e2e` (reuses a running `pnpm dev`, or starts one)

Needs Google Chrome installed. The admin password is never stored in this repo: set
`E2E_ADMIN_PASSWORD`, otherwise it is read at runtime from the backend checkout next to this one.
Other overrides: `E2E_BASE_URL`, `E2E_API_URL`, `E2E_ADMIN_EMAIL`, `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`.
