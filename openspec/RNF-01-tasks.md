# Tasks: RNF-01 — Supabase Database Integration

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 120–140 |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Suggested split | single PR |
| Delivery strategy | single-pr |
| Chain strategy | pending |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low

## Phase 1: Foundation

- [x] 1.1 Install deps: `pnpm add drizzle-orm @supabase/supabase-js postgres` and `pnpm add -D drizzle-kit`; update `package.json` scripts with `"db:generate": "drizzle-kit generate"`
- [x] 1.2 Create `drizzle.config.ts` — schema path `db/schema`, output `db/migrations`, driver `postgres-js`, `dbCredentials.url` from `process.env.SUPABASE_URL`
- [x] 1.3 Create `.env.local` — template with `SUPABASE_URL=` and `SUPABASE_ANON_KEY=` placeholders

## Phase 2: Schema Definitions

- [x] 2.1 Create `db/schema/centers.ts` — 12 cols using `drizzle-orm/pg-core`: `id` (uuid PK defaultRandom), `type` (text NOT NULL + CHECK for `'shelter','hospital','acopio','rescue','food','water','meds'` via `sql` tag), `name`, `lat`, `lng` (doublePrecision), `phone`, `address`, `description` (text nullable), `timestamp` (timestamptz defaultNow), `resources` (jsonb `$type<ResourceItem[]>`), `injured_count`, `available_beds` (integer nullable), `created_at` (timestamptz defaultNow); index on `type`
- [x] 2.2 Create `db/schema/help-requests.ts` — 9 cols: `id` (uuid PK defaultRandom), `type` (text NOT NULL + CHECK for same EntityType values), `name`, `phone`, `lat`, `lng`, `description`, `timestamp` (timestamptz defaultNow), `expired` (boolean NOT NULL default false); indexes on `type` and `expired`
- [x] 2.3 Create `db/schema/index.ts` — re-export `centers` and `help_requests` via `export * from './centers'; export * from './help-requests'`

## Phase 3: Client Layer

- [x] 3.1 Create `lib/supabase/client.ts` — Supabase singleton: read `SUPABASE_URL` + `SUPABASE_ANON_KEY` from `process.env`, throw descriptive `Error` on missing vars, export `supabase = createClient(url, key)`
- [x] 3.2 Create `lib/db/index.ts` — Drizzle wrapper: import `postgres` + `drizzle-orm/postgres-js` + schema from `@/db/schema`; create `queryClient` via `postgres(SUPABASE_URL!)`; export `db = drizzle(queryClient, { schema })`

## Phase 4: Generate & Verify

- [x] 4.1 Run `pnpm drizzle-kit generate` — verify SQL migration files appear in `db/migrations/` with `CREATE TABLE centers`, `CREATE TABLE help_requests`, CHECK constraints, and indexes
- [x] 4.2 Create `db/migrations/.gitkeep` — placeholder for migration SQL directory
- [x] 4.3 Verify `tsc --noEmit` passes with no type errors
- [x] 4.4 Verify `pnpm lint` passes with no new violations
