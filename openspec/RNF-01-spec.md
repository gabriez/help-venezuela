# SDD Spec — RNF-01: Supabase Database Integration

**RFC 2119 keywords:** MUST, SHALL, SHOULD, MAY, MUST NOT, SHOULD NOT

---

## database-schema — Drizzle ORM Table Definitions

### Requirement: Centers table

The system MUST define a `centers` table mapping `EmergencyEntity`. `id`: UUID PK, default `gen_random_uuid()`. `type`: text with CHECK constraint for `EntityType` values. `lat`/`lng`: double precision, NOT NULL. `resources`: jsonb, nullable. `injured_count`/`available_beds`: integer, nullable. All columns: snake_case.

#### Scenario: Migration includes centers table

- GIVEN Drizzle schema defining `centers`
- WHEN `drizzle-kit generate` runs
- THEN output MUST contain `CREATE TABLE centers` with all columns, UUID PK, CHECK, and `type` index

#### Scenario: Invalid entity type rejected

- GIVEN CHECK constraint on `centers.type`
- WHEN INSERT uses a value outside the seven EntityType strings
- THEN PostgreSQL MUST reject with constraint violation

### Requirement: Help requests table

The system MUST define a `help_requests` table mapping `HelpRequest`. `id`: UUID PK. `expired`: boolean, NOT NULL, default `false`. Indexes on `type` and `expired`.

#### Scenario: Migration includes help_requests table

- GIVEN Drizzle schema defining `help_requests` with `expired` default `false`
- WHEN `drizzle-kit generate` runs
- THEN migration MUST include `CREATE TABLE help_requests`, CHECK on `type`, and both indexes

#### Scenario: Expired defaults to false

- GIVEN a row inserted without `expired`
- WHEN committed
- THEN `expired` MUST be `false`

### Requirement: Resources as JSONB

The system MUST store `ResourceItem[]` in `centers.resources` as `jsonb`. DB MUST NOT validate item structure at insert time — validation is the application layer's responsibility.

#### Scenario: Round-trip through JSONB

- GIVEN a `ResourceItem[]` array
- WHEN stored in `resources` and retrieved
- THEN data MUST round-trip losslessly

#### Scenario: NULL when empty

- GIVEN an entity with no resources
- WHEN inserted
- THEN `resources` MUST be `NULL`

### Requirement: Generated migrations

All SQL migration files MUST be produced by `drizzle-kit generate`, committed to the repo, and never hand-written.

#### Scenario: Migration file creation

- GIVEN schema files under `db/schema/`
- WHEN `drizzle-kit generate` runs
- THEN SQL files MUST appear under `db/migrations/` with generated DDL only

---

## database-client — Supabase + Drizzle Initialization

### Requirement: Supabase singleton

The system MUST export a Supabase client singleton from environment variables. `SUPABASE_URL` MUST be a valid URL. `SUPABASE_ANON_KEY` MUST be non-empty. Singleton: one instance per application lifetime.

#### Scenario: Initializes with valid env vars

- GIVEN `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set
- WHEN the module is imported
- THEN it MUST return a `SupabaseClient` without throwing

#### Scenario: Throws on missing vars

- GIVEN `SUPABASE_URL` is undefined
- WHEN the module initializes
- THEN it MUST throw with a descriptive message identifying the missing var

### Requirement: Drizzle client

The system MUST create a Drizzle ORM client wrapping the Supabase Postgres connection via `postgres.js`, using the schema from `db/schema/`. The Drizzle client MUST be the sole query interface — no raw SQL outside Drizzle.

#### Scenario: Client connects

- GIVEN a valid Supabase connection
- WHEN Drizzle client initializes with the schema
- THEN it MUST support select, insert, update, and delete without errors

### Requirement: RLS disabled in v1

The schema MUST ship with RLS disabled. All tables MUST be accessible with the anon key. RLS MAY be enabled in a future change.

#### Scenario: Anon key access

- GIVEN RLS is disabled on a table
- WHEN queried with the anon key client
- THEN the query MUST succeed without auth errors

---

## Complexity Budget

| Table | Columns | Indexes | Constraints |
|-------|---------|---------|-------------|
| `centers` | 12 | 1 (`type`) | 1 CHECK, PK |
| `help_requests` | 9 | 2 (`type`, `expired`) | 1 CHECK, PK |