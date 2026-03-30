# Research: Phase 1 Foundation — Supabase Database, Drizzle ORM & Auth

**Branch**: `001-supabase-foundation` | **Date**: 2026-03-29

## R1: Drizzle ORM with Supabase (Postgres)

**Decision**: Use Drizzle ORM with `drizzle-orm/postgres-js` adapter and `postgres` driver.

**Rationale**: Drizzle is type-safe, lightweight, and supports Supabase Postgres natively. The `postgres` (aka postgres.js) driver is the recommended connector for Drizzle + Supabase. Drizzle Kit handles migrations via `drizzle-kit push` or `drizzle-kit migrate`.

**Alternatives considered**:
- Prisma: Heavier, slower cold starts, less control over raw SQL. Overkill for this project.
- Supabase JS client only: No type-safe schema, no migrations, no ORM-level query building.
- Kysely: Good query builder but less ecosystem/tooling than Drizzle.

## R2: Supabase Auth Integration with Next.js 16

**Decision**: Use `@supabase/ssr` package for server-side auth in Next.js App Router. Create Supabase clients per-request in Server Components and Route Handlers. Use middleware for session refresh and route protection.

**Rationale**: `@supabase/ssr` is the official package replacing the deprecated `@supabase/auth-helpers-nextjs`. It works with Next.js App Router, handles cookie-based sessions, and supports Server Components natively. Middleware refreshes the session token on every request to prevent stale sessions.

**Alternatives considered**:
- `@supabase/supabase-js` client-only: No SSR support, no cookie management, breaks Server Components.
- NextAuth/Auth.js: Constitution explicitly excludes this — Supabase Auth is the chosen provider.

## R3: Row Level Security (RLS) Strategy

**Decision**: Enable RLS on all tables. Use Supabase Auth `auth.uid()` in RLS policies. Cases table is publicly readable (authenticated users). Sessions, feedback, transcript entries, and user profiles are scoped to `auth.uid() = user_id`.

**Rationale**: RLS is the Supabase-native way to enforce data isolation. Policies execute at the database level, so even if application code has bugs, users cannot access other users' data. This is simpler and more secure than application-level authorization checks.

**Alternatives considered**:
- Application-level auth checks only: Error-prone, requires checking every query. RLS is defense-in-depth.
- Service role key bypass: Only for admin/seed operations, never exposed to the client.

## R4: Schema Design for Derived Fields

**Decision**: `attempts` and `lastAttemptDate` on Case are NOT stored columns. They are computed at query time from the sessions table using a subquery or view. The Case type interface stays unchanged — the data layer computes these fields before returning to the frontend.

**Rationale**: Storing derived data creates sync issues (what if a session is deleted?). Computing from the source of truth (sessions table) is simpler and always correct. Performance is fine for the expected scale (<100 cases, <1000 sessions per user).

**Alternatives considered**:
- Materialized view: Overkill for this scale.
- Stored computed columns: Postgres doesn't support computed columns natively (unlike SQL Server). Would need a trigger, which adds complexity.
- Denormalized columns with trigger sync: Constitution says YAGNI.

## R5: Transcript and Feedback Storage Strategy

**Decision**: Transcript entries are stored as a separate table (not JSONB on sessions). Feedback dimensions, strengths, improvements, and next steps are stored as JSONB arrays on the feedback row.

**Rationale**: Transcript entries need individual addressing (for annotations in Phase 2). A separate table allows efficient querying and updating of individual entries. Feedback sub-arrays (dimensions, strengths, improvements, next steps) are always read/written as a whole unit, so JSONB is simpler than a normalized multi-table approach.

**Alternatives considered**:
- All JSONB (transcripts too): Loses ability to query/annotate individual entries.
- Fully normalized (separate tables for dimensions, strengths, etc.): Over-engineering per constitution. These are always read as a batch.

## R6: Invite Code Implementation

**Decision**: Simple `invite_codes` table with columns: id, code (unique), plan_override (nullable), expires_at (nullable), max_uses, current_uses, created_by, created_at. Validation happens in a Server Action during sign-up. Beta mode is toggled via `NEXT_PUBLIC_REQUIRE_INVITE_CODE` env var.

**Rationale**: Simplest possible implementation that meets the spec. No complex invitation flows, no email sending, no referral chains. Just a code the developer generates and shares.

**Alternatives considered**:
- Supabase Edge Function for validation: Unnecessary indirection. Server Action is sufficient.
- JWT-based invite tokens: Over-engineering for a simple code lookup.

## R7: Mock Data Migration Strategy

**Decision**: Seed script using Drizzle that inserts the 12 existing mock cases. For development, also seed mock sessions/feedback for a test user. The seed script runs via `npx drizzle-kit` or a custom `db:seed` npm script. Frontend swaps mock-data imports for database query functions that return the same TypeScript types.

**Rationale**: The constitution requires mock data parity (Section VI). The seed script ensures the database starts with the same data the frontend currently expects. Query functions return the same types, so components don't change.

**Alternatives considered**:
- SQL seed files: Less type-safe, harder to keep in sync with Drizzle schema.
- Supabase dashboard manual entry: Not reproducible, not version-controlled.

## R8: Data Access Layer Pattern

**Decision**: Server-side query functions in `src/db/queries/` that return the existing TypeScript types from `src/types/index.ts`. No repository pattern, no service layer. Server Components call query functions directly. Server Actions handle mutations (profile updates, invite code redemption).

**Rationale**: Constitution says "simplicity over abstraction" and "one file > one folder when possible." A thin query layer is the minimum viable abstraction. Server Components can call these directly without an intermediate service layer.

**Alternatives considered**:
- Repository pattern: Constitution explicitly warns against premature abstractions.
- tRPC: Adds a dependency and indirection layer not needed when Server Components can call DB directly.
- API routes for everything: Unnecessary when Server Actions and Server Components exist.
