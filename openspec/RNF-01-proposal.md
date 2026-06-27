# Proposal: RNF-01 — Supabase Database Integration

## Intent

Replace volatile mock data (`SAMPLE_CENTERS`, `SAMPLE_REQUESTS`) with persistent Supabase Postgres storage via Drizzle ORM. Data added through CenterForm must survive page reloads and support concurrent writes — essential for real emergency use.

## Scope

### In Scope
- Drizzle ORM schema files: `centers`, `help_requests` tables
- `db/schema/` TypeScript source-of-truth files
- `db/migrations/` generated via `drizzle-kit`
- Supabase client singleton in `lib/supabase/client.ts`
- Drizzle query helpers in `lib/db/index.ts`
- `.env.local` template for `SUPABASE_URL`, `SUPABASE_ANON_KEY`
- New deps: `drizzle-orm`, `drizzle-kit`, `@supabase/supabase-js`, `postgres`

### Out of Scope
- RLS policies (disabled per RNF-01 v1)
- Migrating `page.tsx` to use DB queries (next step)
- Supabase Edge Functions (RNF-05)
- Realtime subscriptions
- Auth / user authentication
- `resources` as separate table (stored as JSONB in centers)

## Capabilities

### New Capabilities
- `database-schema`: Drizzle ORM table definitions for `centers`, `help_requests`, and `resources` (JSONB within centers)
- `database-client`: Supabase client singleton + Drizzle query helper initialization

### Modified Capabilities
None

## Approach

1. Install `drizzle-orm`, `drizzle-kit`, `@supabase/supabase-js`, `postgres`
2. Define `centers` in `db/schema/` — columns match `EmergencyEntity` (UUID PK, ENUM type, lat/lng, resources JSONB, timestamps)
3. Define `help_requests` — columns match `HelpRequest` (UUID PK, ENUM type, lat/lng, timestamp)
4. Configure `drizzle.config.ts` inputs `db/schema/`, outputs `db/migrations/`
5. Create `lib/supabase/client.ts` — Supabase singleton from env vars
6. Create `lib/db/index.ts` — Drizzle instance wrapping Supabase via `postgres.js`
7. Add `.env.local` template with `SUPABASE_URL`, `SUPABASE_ANON_KEY`
8. Run `drizzle-kit generate`

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `db/schema/` | New | Drizzle schema definitions |
| `db/migrations/` | New | Migration SQL files |
| `db/drizzle.config.ts` | New | Drizzle Kit config |
| `lib/supabase/client.ts` | New | Supabase client singleton |
| `lib/db/index.ts` | New | Drizzle query helpers |
| `.env.local` | New | Env var template |
| `package.json` | Modified | New deps added |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Supabase project not provisioned | Med | Document setup steps; schema works with any Supabase project |
| JSONB vs separate table mismatch | Low | JSONB matches current `EmergencyEntity.resources` |
| Drizzle driver incompatibility | Low | `postgres.js` is recommended; well-tested path |

## Rollback Plan

Delete `db/`, `lib/supabase/`, `lib/db/`. Revert `package.json` deps. Remove `.env.local`. No data affected — no live migration has run.

## Dependencies

- Active Supabase project (URL + anon key)
- Node.js 20+ for `drizzle-kit` CLI

## Success Criteria

- [ ] `drizzle-kit generate` produces valid SQL in `db/migrations/`
- [ ] `drizzle-kit push` applies schema to Supabase successfully
- [ ] TypeScript compiles without errors (`tsc --noEmit`)
- [ ] Supabase client singleton initializes without throwing
