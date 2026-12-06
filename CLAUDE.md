# CLAUDE.md — EU TMS Frontend

## Project

Frontend dashboard for European TMS (Transport Management System) targeting Serbian spedition companies. Desktop-first (min 1024px), responsive.

Backend: Spring Boot at `../eu-tms-be/` (separate repo, owned by the BE team), runs on port 8080.

## System map

EU TMS is three repos with different owners:

| Repo                                    | What                                                                     | Owner        |
| --------------------------------------- | ------------------------------------------------------------------------ | ------------ |
| `eu-tms-be`                             | Spring Boot API: REST under `/api`, GraphQL at `/graphql`, SSE, Web Push | Backend team |
| `eu-tms-fe` (folder `eu-tms-dashboard`) | Dispatcher/accounting dashboard. Reads mostly over GraphQL               | Frontend     |
| `eu-tms-pwa`                            | Driver app. REST only, plus SSE and Web Push                             | Frontend     |

- **Contract:** GraphQL `../eu-tms-be/src/main/resources/graphql/schema.graphqls` (the dashboard generates its types from it). REST: `contracts/openapi.json` in the backend repo once it exists (requested); until then REST types are hand-written.
- **Asking the backend for something:** a GitHub issue in `eu-tms-be` (label `from-frontend`) with what, where, why and how to verify. Never a chat message. Don't edit `eu-tms-be`; the backend team fixes it in a PR that closes the issue.
- **Backend changes we must adopt** arrive as issues in this repo.

## Tech Stack

- React 19, TypeScript (strict), Vite 7, Tailwind CSS 4
- shadcn/ui (New York style), Lucide icons
- Apollo Client 4 (GraphQL reads), TanStack Query 5 (REST mutations + permits listing)
- TanStack Table 8 with server-side pagination + sorting
- React Hook Form 7 + Zod 4
- Recharts 3 (charts)
- react-i18next (Serbian default; only the active language is loaded, lazily)
- Vitest (unit + integration tests)
- pnpm (package manager — never use npm)
- GraphQL Codegen (generates types from BE schema)

## Commands

```
pnpm dev            # Dev server on port 7445 (user runs this, never Claude)
pnpm build          # Type check (tsc -b) + production build (vite build)
pnpm test:unit      # Unit tests (200+, no BE needed)
pnpm test:api       # Integration tests (73+, needs BE on localhost:8080)
pnpm test:all       # All tests combined
pnpm test:e2e       # Playwright smoke test of every page (needs local docker BE; not in CI) — see README
pnpm lint           # ESLint (runs in CI, must be clean)
pnpm typecheck      # tsc -b --noEmit (runs in CI)
pnpm codegen        # Regenerate types from BE schema → src/generated/graphql.ts
ANALYZE=1 pnpm build # Bundle treemap → dist/stats.html
```

## Backend Access

- BE repo: `../eu-tms-be/` — can `git pull` to get latest changes
- Start BE: `cd ../eu-tms-be && docker compose up -d --build`
- BE has rate limiting: auth 10/min, write 60/min, read 300/min — test helpers retry on 429
- GraphQL schema: `../eu-tms-be/src/main/resources/graphql/schema.graphqls`
- After pulling BE, run `pnpm codegen` to update FE generated types (check the BE checkout is on the branch you expect — don't commit types for unmerged BE fields)
- When FE catches BE bugs (wrong field names, 500s, missing endpoints), flag to user for BE colleague

## Architecture

```
src/
├── app/            # Layout, providers, routes
├── features/       # Feature modules
│   ├── auth/       # Login, JWT, token refresh
│   ├── dashboard/  # KPI cards, charts, alerts panel, fleet summary
│   ├── documents/  # CMR, travel orders (sub-feature of spedition)
│   ├── finance/    # Invoices, exchange rates
│   ├── fleet/      # Vehicles, drivers, trailers + documents
│   ├── fuel/       # Fuel tanks, transactions
│   ├── notifications/ # Sidebar bell popover (latest 10) + /notifications page (bulk read/delete); click → `notificationTarget()`; polled every 60s (no dispatcher SSE)
│   ├── partners/   # Clients, suppliers
│   ├── permits/    # Transport permits (CEMT, bilateral)
│   ├── reports/    # PDF/Excel downloads + statistics/profitability charts
│   ├── search/     # Global search palette (Ctrl/⌘+K)
│   └── spedition/  # Routes, expenses, stops
│   └── {feature}/
│       ├── api/        # GraphQL queries (Apollo) + REST mutations (TanStack)
│       ├── components/ # Tables, forms, detail sheets
│       ├── constants/  # Enums, category maps
│       ├── pages/      # Page components
│       ├── types/      # TypeScript types matching BE DTOs
│       └── schemas.ts  # Zod validation schemas (shared by forms + tests)
├── generated/      # GraphQL codegen output (single source of truth for GQL types)
├── shared/         # Reusable across features
│   ├── api/        # httpClient, apolloClient, sync.ts (RESOURCE_SYNC), mutations.ts (useApiMutation, createCrudMutations)
│   ├── components/ # PageHeader, FilterBar, CreateButton, SearchInput, EntitySelect, etc.
│   ├── hooks/      # useCrudPage, useUrlTableState, useDebounce, usePageTitle, etc.
│   ├── types/      # PageResponse, PageParams
│   ├── ui/         # shadcn/ui components (data-table + actionsColumn/sortableHeader, overlay/sheet, etc.)
│   └── utils/      # cn, formatDate, formatCurrency, formatNumber/Decimal/Percent, validation (PIB/JMBG mod11), downloadFile
├── i18n/           # Translations (sr + en, 17 namespaces; each language is one lazy chunk)
├── styles/         # CSS variables (brand, colors with .dark, layout)
└── test/           # Test setup + API integration tests
```

## API Pattern

- **GraphQL (Apollo)** for all reads — lists, details, dashboard, statistics
- **REST (TanStack Query)** for all writes — create, update, delete, upload
- **Exception**: Permits listing uses REST (TanStack useQuery) — no GraphQL query exists in BE
- Writes go through `createCrudMutations({ path, sync })` (create/update/remove) or `useApiMutation({ mutationFn, sync, success })` (`@/shared/api/mutations`). They toast on success and refresh reads via `sync`
- `RESOURCE_SYNC` in `@/shared/api/sync.ts` is the **only** place that lists which Apollo operations / TanStack keys a resource's writes refresh (only active Apollo queries are refetched). Never call `apolloClient.refetchQueries` / `invalidateQueries` from features
- Every Apollo `useQuery` passes both generics: `useQuery<GetXQuery, GetXQueryVariables>`
- Apollo `errorPolicy: 'all'` — partial data renders despite field errors
- `@apollo/client` is pinned to `~4.1.x`: 4.3 requires declaring that default (`DeclareDefaultOptions`), which types every result as partial (`DeepPartial`) — ~165 type errors to work through before upgrading
- Mutation errors auto-toast via global QueryClient `onError`

## Conventions

1. All text through `t()` — never hardcoded strings (exception: "Status" which is same in both languages). `src/i18n/keys-used.test.ts` fails if a literal `t('…')` key doesn't exist; in dev, missing keys log `[i18n] missing translation` (the e2e smoke test fails on it)
2. Serbian is default language (`lng: 'sr'`)
3. Forms: React Hook Form + Zod schema in `schemas.ts`, zodResolver
4. Tables: TanStack Table with `manualPagination` + `manualSorting`, server-side
5. Dates: `formatDate()` / `formatDateTime()` / `formatRelative()` (`@/shared/utils`), format `dd.MM.yyyy`; date-fns locale follows the UI language (`srLatn` / `enUS` — never `sr`, which is Cyrillic)
6. Numbers: `formatCurrency()`, `formatNumber()`, `formatDecimal(v, digits)`, `formatPercent(v)` (`sr-Latn-RS`). Never call `toLocaleString('sr-RS')` / `toFixed()` for displayed values
7. Validation: PIB mod11, JMBG regex (13 digits only, mod11 removed)
8. Icons: Lucide React only
9. Empty states: inside table body (Inbox icon + text + action button). Query errors: always pass `error={error}` and `onRetry={() => void refetch()}` to `DataTable` (`useCrudPage().tableProps` already does) so a failed query shows an error state instead of an empty table
10. Forms in Sheets (drawers): save button in SheetHeader `actions` prop — always accessible without scrolling
11. Forms in Dialogs (modals): save button in DialogFooter at bottom — modals are small, no scroll needed
12. Apollo v4 imports: `useQuery` from `@apollo/client/react`, `gql` from `@apollo/client`
13. Zod resolver: never cast `zodResolver(...)` to `any`. Use `z.coerce.number<number>()` (Zod 4 coerce input is `unknown` otherwise). If the schema has `.default()`, export `XFormInput = z.input<typeof xSchema>` and use `useForm<XFormInput, unknown, XFormData>`
14. Detail sheets: every entity with a table gets a detail drawer on row click + edit button in header
15. Edit forms fetch full detail data (not just list item fields) to populate all fields
16. Charts (Recharts): use custom `content` tooltips with `bg-popover` for dark mode, always set `cursor={false}`
17. List state lives in the URL (`useUrlTableState` / `useCrudPage`): `?page&size&sort&dir&<filters>&id=<open drawer>`. Deep-link to a row with `/vehicles?id=<id>` (opens its drawer; closing it highlights the row) or `?highlight=<name>` (name match via `getRowName`). Never pass list state through `location.state`
18. Number fields: use `<NumberInput value={field.value} onChange={field.onChange} />` (`@/shared/ui/number-input`), never `<Input type="number">`. Default numeric fields to `undefined` (not `0`) so they start empty with a placeholder. NumberInput emits `undefined` when cleared (no "zombie zero") and preserves partially-typed decimals. Exception: specialized clamped steppers (e.g. tachograph h/m duration picker) where `0` is a meaningful state.
19. Page top section: every page's header is `<PageHeader title={...} action={...} tabs={...} />` (`@/shared/components`). `title` mandatory; `action` (the "+ Add"/primary buttons) always in the title row; `tabs` (a `<TabsList>`) optional. For tabbed pages, make `<Tabs className="flex flex-col gap-6">` the page root and pass its `<TabsList>` to `PageHeader`'s `tabs` prop so title→tabs→content spacing is identical everywhere. Filters (search/select/date) are NOT part of the header — keep them in the page body next to the table/content they filter.
20. Wide tables: mark low-priority columns with `meta: { hideBelow: 'xl' | '2xl' }` so they hide on narrower screens (DataTable still scrolls horizontally as a fallback). The first column (the record's identifier) and `actionsColumn` are frozen while scrolling sideways (`meta.pin`: `'left' | 'right' | false`). Every DataTable has a "Display" menu (hide/show columns, compact rows), remembered per user in localStorage; give non-text headers a `meta.label` (or use `sortableHeader`, which carries its title) so the menu can name them

- "Export" (footer, next to the row count) saves every row matching the filters as CSV (`;` + BOM for Excel here). It renders the rows off-screen with the table's own cells and exports their text, so columns need no export code; `select`/`actions` columns and `meta: { export: false }` are left out, user-hidden columns too, responsive-hidden ones are kept. Server-paginated tables need `exportSource` (`useCrudPage().tableProps` sets it; one page of up to 2000 rows); without it they show no Export. Client-side tables export their rows as is. The filename comes from the page title

21. Enum values (statuses, types, roles) are never rendered raw — use the existing i18n label maps (e.g. `fleet:documents.vehicleTypes.*`) with `defaultValue` as fallback
22. App shell (`src/app/**`, anything statically imported by `main.tsx`) imports shared UI from concrete modules (`@/shared/ui/button`), not barrels, to keep lazy-only code out of the entry chunk
23. Accessibility: `pnpm lint` includes `eslint-plugin-jsx-a11y` (recommended). A clickable non-button element needs `role="button"`, `tabIndex={0}` and `onKeyDown={(e) => activateOnKey(e, action)}` (`@/shared/utils/a11y`); prefer a real `<button>`. The e2e axe check (`e2e/a11y.spec.ts`) fails on critical violations and on any colour-contrast failure (pages, drawers, create forms; light and dark theme). Coloured text uses the `-text` tokens (`text-destructive-text`, `text-success-text`, …), never the fill colour (`text-destructive`), so it stays ≥ 4.5:1 in both themes. Checkbox/radio outlines use `border-control` (≥ 3:1 on cards and drawers); field borders use `border-input`, a step stronger than `--border` in dark mode so fields stay visible in drawers
24. Layout: no desktop top bar. The sidebar holds search (Ctrl/⌘+K, `features/search`), notifications (`<NotificationBell variant="sidebar" />`) and, in its footer, the profile menu (`app/layouts/user-menu.tsx`: theme, language, feedback, logout). Phones get a slim top bar with the sidebar trigger
25. Global search: one GraphQL query (`features/search/api/use-global-search.ts`) searches orders, vehicles, drivers, partners and invoices, and each hit links to `/<page>?id=<id>` (opens the drawer). To add a record type, add it to that query + `SearchGroup` + the i18n `search.*` keys; pages come from the route manifest automatically
26. Detail drawer → edit: pass `onEdit={crud.detail.edit}` (never `crud.form.openEdit`) so closing the form returns to the drawer; a drawer that loaded the full record may call `onEdit(record)`. Call `onEdit()` with no arguments from buttons (no `onClick={onEdit}`, it would pass the click event)
27. Loading: skeletons for content, `Spinner` inside buttons/overlays, `TruckLoader` (`@/shared/ui/truck-loader`) only for whole-page waits. Lazy page loaders wrap their `import()` in `trackRouteLoad()` (`@/shared/utils/route-loading`) so the top `RouteProgressBar` shows while a page chunk downloads. The boot screen in `index.html` is the same truck; keep them in sync
28. Glass (`glass` utility in `globals.css`) only on floating layers (popovers, menus, lists). Never on the sidebar, tables, forms or drawers. Primary buttons darken on hover (`hover:bg-primary-hover`), never fade (fading broke contrast)
29. Icons inside `<Button>` get no margin (`mr-2`, `ml-2`…): the button's `gap-2` spaces them. `button-icon-spacing.test.ts` fails otherwise

## Routes & Sidebar

`src/app/routes/route-manifest.ts` (`APP_ROUTES`) is the single source for every page inside the dashboard layout: path, lazy page, icon, `navigation:sidebar.<key>` label, `roles` (RouteGuard + sidebar visibility) and sidebar group. Array order = sidebar order. The router and `AppSidebar` are generated from it — never add routes or nav items anywhere else. (`/login` and `/tenants` have their own layouts in `router.tsx`.)

## How to add a list page

1. **API** — `features/<f>/api/use-<things>.ts`: the GraphQL list query + a list adapter, and the writes:
   ```ts
   export function useThingList(v: GetThingsQueryVariables) {
     const q = useQuery<GetThingsQuery, GetThingsQueryVariables>(GET_THINGS, {
       variables: v,
     })
     return toListResult<ThingListItem>(q, q.data?.things)
   }
   const m = createCrudMutations<ThingRequest>({
     path: '/things',
     sync: ['things'],
   })
   export const {
     useCreate: useCreateThing,
     useUpdate: useUpdateThing,
     useRemove: useDeleteThing,
   } = m
   ```
   Add `things: { gql: ['GetThings', 'GetThing'] }` to `RESOURCE_SYNC`.
2. **Columns** — `components/thing-columns.tsx`: `useThingColumns({ onEdit, onDelete })` returning `ColumnDef[]`; use `sortableHeader(t('…'))` for server-sortable columns and end with `actionsColumn({ onEdit, onDelete })`.
3. **Page** — `pages/things-page.tsx`:
   ```tsx
   const filters = {
     search: urlParam.string(),
     status: urlParam.oneOf(STATUSES),
   }
   const crud = useCrudPage({
     filters,
     useList: useThingList,
     remove: useDeleteThing(),
   })
   const columns = useThingColumns({
     onEdit: crud.form.openEdit,
     onDelete: crud.remove.request,
   })
   // <PageHeader action={<CreateButton onClick={crud.form.openCreate} …/>} />
   // <FilterBar><SearchInput value={crud.filters.search} onChange={(v) => crud.setFilter('search', v)} /></FilterBar>
   // <DataTable columns={columns} {...crud.tableProps} emptyAction={…} />
   // <ThingForm open={crud.form.open} onClose={crud.form.close} thing={crud.form.item} />
   // <ThingDetailSheet thingId={crud.detail.id} open={!!crud.detail.id} onClose={crud.detail.close} onEdit={crud.detail.edit} />
   // <ConfirmDialog {...crud.deleteDialogProps} />
   ```
   Options: `sortable: false` / `paginated: false` for lists the BE doesn't sort/page, `formById: true` when the form loads by id, `defaultSort`, `deleteConfirm`. Reference: `features/fleet/pages/trailers-page.tsx`.
4. **Manifest** — one entry in `APP_ROUTES` (+ the `navigation:sidebar.<key>` label in both languages).

Removing a page = delete its manifest entry and its folder. Entity pickers in forms: `<EntitySelect source={vehicleOptions | driverOptions} …/>` (server-side search; `features/fleet/api/entity-options.ts`).

## Environment

```
VITE_PORT=7445
VITE_API_URL=http://localhost:8080/api
```

Optional: `VITE_FEEDBACK_EMAIL` shows the header "Send feedback" button (prefilled `mailto:` with page URL, version, browser, screen size, role; hidden when unset). `VITE_SENTRY_DSN` turns on error reporting (`@/shared/monitoring/monitoring`: lazy-loads Sentry, tags user id/role/tenant only, filters tokens from URLs); `VITE_SENTRY_ENVIRONMENT` defaults to the Vite mode. Release = `eu-tms-dashboard@<package version>+<git sha>` (sha from `VITE_GIT_COMMIT`, Vercel/Render/GitHub env, or `git`). Source maps: when `SENTRY_AUTH_TOKEN` + `SENTRY_ORG` + `SENTRY_PROJECT` are set at build time (hosting env, never committed), the build emits hidden maps, uploads them to Sentry for that release and deletes them from `dist`; otherwise no maps are built. Error boundaries call `reportError()`; don't import `@sentry/react` anywhere except `shared/monitoring/sentry-client.ts`.
Sentry project: `sky-hard/eu-tms-dashboard` (EU region, sky-hard.sentry.io). Its DSN is committed in `.env.production` (DSNs are public) and goes in a gitignored `.env.local` for local dev; `.env` stays DSN-free so local runs don't report unless you opt in.

httpClient prepends `VITE_API_URL` — endpoints are `/vehicles`, `/auth/login` (without `/api` prefix).

## Deployment

Manual, on one small server (nginx serves `dist/`, proxies `/api` + `/graphql` to the backend). Build locally and upload `dist/`; never build on the server (no swap: a build can get the backend or database killed). Full guide, incl. server access: `../info/DEPLOYMENT.md` (workspace notes, not in git). This repo is **public**: never commit server addresses, logins or tokens.

## Known BE Bugs (flagged to colleague)

- `POST /api/fuel-tanks/transactions` returns 500
- `GET /api/exchange-rates/convert` returns `convertedAmount: null` (NBS rates not loaded)
- `dashboard { expiringDocuments }` returns wrong `entityId` (returns doc ID, not entity ID)
- Search (`drivers`, `vehicles`, `partners`) doesn't support substring matching with Serbian diacritics
- `PUT /api/vehicles/{id}` ignores `currentDriverId`
- `expenseSummary` returns empty despite routes having expenses
