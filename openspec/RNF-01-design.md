# Design: RNF-01 — Supabase Database Integration

## Technical Approach

Greenfield Drizzle ORM schema layer with Supabase Postgres backend. Three isolated modules — schema, Supabase client, Drizzle query helper — that future changes will consume to replace mock data. No application code is migrated in this change; this is pure infrastructure setup.

## Architecture Decisions

| Option | Tradeoff | Decision |
|--------|----------|----------|
| **Drizzle ORM** vs Prisma | Drizzle: TS-native, ~6kb, no binary, portable drivers. Prisma: .prisma DSL, engine binary, heavier deps | **Drizzle** — matches existing TS-only stack, no engine conflicts with serverless |
| **postgres.js** driver vs @supabase/postgrest-js | postgres.js: full SQL, works with Drizzle natively, pooling. postgrest-js: REST layer, no Drizzle support | **postgres.js** — required by drizzle-orm/postgres-js, serverless-friendly with Supabase pooler |
| **JSONB** for resources vs separate table | JSONB: no joins, matches current `EmergencyEntity.resources`, simple. Separate table: normalizable, queryable | **JSONB** — small arrays (<10 items), no cross-resource queries needed yet. Future normalization is additive |
| **RLS disabled v1** vs RLS from start | Disabled: simple, anon key works. Enabled: requires auth + policies | **Disabled** — auth is out of scope per RNF-01 v1. Enabled in a future change |
| **SQLite** for local dev vs direct Supabase | SQLite: no network, fast iteration. Supabase: prod parity, requires connection | **Direct Supabase** — local Supabase via `supabase start` if needed, but no local DB shim; the stack is simple enough |

## Module Dependency Diagram

```
lib/supabase/client.ts         db/schema/centers.ts       db/schema/help-requests.ts
       │                               │                            │
       │                               └────────┬───────────────────┘
       │                                        │
       ▼                                        ▼
lib/db/index.ts  ──────────────────►  db/schema/index.ts
       │                                (re-exports)
       │
       ▼
  (consumers — page.tsx, etc., in next change)
```

Dependencies flow one way: `db/schema/` has zero internal deps, `lib/db/index.ts` imports both schema + client, consumers import only from `lib/db/`.

## Initialization Sequence

```
1. Module loads → lib/db/index.ts imports
2.   ├─ lib/supabase/client.ts
3.   │   └─ reads SUPABASE_URL, SUPABASE_ANON_KEY from process.env
4.   │   └─ throws if either is missing (with descriptive message)
5.   │   └─ creates & caches SupabaseClient singleton (module-level)
6.   └─ db/schema/index.ts (all table schemas)
7. Creates Drizzle instance: drizzle(client, { schema })
8. Exports `db` singleton — the only query interface
```

**Error handling:** Missing env vars throw on import (fail-fast). Connection errors surface on first query (not on import) — Drizzle defers connection to postgres.js.

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `drizzle.config.ts` | Create | Drizzle Kit config: schema path, migrations dir, driver |
| `db/schema/centers.ts` | Create | Drizzle table definition for `centers` (12 columns, UUID PK, CHECK) |
| `db/schema/help-requests.ts` | Create | Drizzle table definition for `help_requests` (9 columns, expired default false) |
| `db/schema/index.ts` | Create | Re-exports `centers`, `help_requests` |
| `db/migrations/.gitkeep` | Create | Placeholder for `drizzle-kit generate` output |
| `lib/supabase/client.ts` | Create | Supabase singleton from env vars |
| `lib/db/index.ts` | Create | Drizzle client wrapping postgres.js, imports schema |
| `.env.local` | Create | Template with `SUPABASE_URL`, `SUPABASE_ANON_KEY` |
| `package.json` | Modify | Add `drizzle-orm`, `drizzle-kit`, `@supabase/supabase-js`, `postgres` deps |

## Key Code Patterns

### Drizzle schema (pg-core pattern)

```ts
// db/schema/centers.ts
import { pgTable, uuid, text, doublePrecision, jsonb, integer, timestamptz } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const centers = pgTable('centers', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: text('type').notNull(),
  name: text('name').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  phone: text('phone'),
  address: text('address'),
  description: text('description'),
  timestamp: timestamptz('timestamp').notNull().defaultNow(),
  resources: jsonb('resources').$type<ResourceItem[]>(),
  injuredCount: integer('injured_count'),
  availableBeds: integer('available_beds'),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
}, (table) => ({
  typeCheck: sql`check (type in ('shelter','hospital','acopio','rescue','food','water','meds'))`,
  typeIdx: sql`create index if not exists centers_type_idx on centers using btree (type)`,
}));
```

### Singleton client

```ts
// lib/supabase/client.ts
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(`Missing env: ${!supabaseUrl ? 'SUPABASE_URL ' : ''}${!supabaseAnonKey ? 'SUPABASE_ANON_KEY' : ''}`);
}
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Drizzle wrapper

```ts
// lib/db/index.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';

const queryClient = postgres(process.env.SUPABASE_URL!);
export const db = drizzle(queryClient, { schema });
```

## Migration Workflow

```bash
pnpm drizzle-kit generate   # reads db/schema/, writes SQL to db/migrations/
pnpm drizzle-kit push       # applies migrations to the Supabase project
pnpm drizzle-kit up         # (optional) dry-run / check pending
```

Migrations are committed to the repo. Never hand-write migration SQL. The `generate` script maps to `"db:generate": "drizzle-kit generate"` in package.json.

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Compile | Schema types compile correctly | `tsc --noEmit` — verifies Drizzle types match entity types |
| Lint | No lint errors in new files | `pnpm lint` |
| Migration | `drizzle-kit generate` produces valid SQL | Run CLI, inspect output exists in `db/migrations/` |
| Integration | Supabase client connects | Manual `drizzle-kit push` against a real Supabase project |

No Jest/Vitest configured in this project; formal DB testing will follow when a test runner is added (future change).

## Open Questions

- [ ] Supabase project URL + anon key — who provisions this and shares with the team?
- [ ] Should we add `supabase` CLI or `supabase start` for local dev, or is direct remote access sufficient for v1?

## Design Created

**Change**: RNF-01 (Supabase Database Integration)
**Location**: `openspec/RNF-01-design.md` + Engram `sdd/RNF-01-supabase-integration/design`

### Summary
- **Approach**: Greenfield Drizzle ORM schema + Supabase client singleton, zero application code changes
- **Key Decisions**: 5 decisions documented (ORM, driver, JSONB, RLS, local dev)
- **Files Affected**: 8 new, 1 modified (package.json)
- **Testing Strategy**: compile + lint + migration generation; no test runner exists yet

### Open Questions
1. Supabase project provisioning — who provides URL + anon key?
2. Local `supabase start` needed for v1 or direct remote only?

### Next Step
Ready for tasks (sdd-tasks).
