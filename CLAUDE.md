# Case-Buddy Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-29

## Active Technologies
- TypeScript 5, Node.js (Next.js 16.2.1, React 19.2.4) + next, @supabase/supabase-js, @supabase/ssr, drizzle-orm, postgres (driver), drizzle-kit (dev) (001-supabase-foundation)
- Supabase (Postgres) via Drizzle ORM (001-supabase-foundation)

- (001-supabase-foundation)

## Project Structure

```text
src/
tests/
```

## Commands

# Add commands for 

## Code Principles

- **Never hardcode what should be dynamic.** If data lives in the database, derive from the database. Don't duplicate it as static arrays, maps, or enums in code. Filter options, labels, categories — all come from the source of truth.
- **Do it right the first time.** If you already know the correct approach, use it. Don't ship a shortcut you know is wrong just because it's faster to type. No "fix it later" — there is no later.
- **Derive display values from data.** Format slugs into labels algorithmically. Only hard-code a special case if the domain demands it (e.g. `m&a` → `M&A`), not because you're too lazy to write a formatter.

## Code Style

: Follow standard conventions

## Recent Changes
- 001-supabase-foundation: Added TypeScript 5, Node.js (Next.js 16.2.1, React 19.2.4) + next, @supabase/supabase-js, @supabase/ssr, drizzle-orm, postgres (driver), drizzle-kit (dev)

- 001-supabase-foundation: Added

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
