# Implementation Plan: Phase 1 Foundation — Supabase Database, Drizzle ORM & Auth

**Branch**: `001-supabase-foundation` | **Date**: 2026-03-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-supabase-foundation/spec.md`

## Summary

Replace the mock-data layer with a real Supabase Postgres database accessed via Drizzle ORM, add Supabase Auth for user authentication with route protection, implement RLS policies for data isolation, and seed the database with existing mock cases. The frontend remains unchanged — only data sources are swapped.

## Technical Context

**Language/Version**: TypeScript 5, Node.js (Next.js 16.2.1, React 19.2.4)
**Primary Dependencies**: next, @supabase/supabase-js, @supabase/ssr, drizzle-orm, postgres (driver), drizzle-kit (dev)
**Storage**: Supabase (Postgres) via Drizzle ORM
**Testing**: Manual verification against acceptance scenarios (automated tests deferred — no test framework currently configured)
**Target Platform**: Web (Vercel deployment)
**Project Type**: Web application (Next.js App Router)
**Performance Goals**: Case library loads in <2s, auth flow completes in <30s
**Constraints**: No frontend type changes, no visual regressions, existing component signatures preserved
**Scale/Scope**: ~12 cases, <100 users (beta), 6 database tables, ~15 modified files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Design-First | PASS | No UI changes — only data source swap |
| II. Phased Build | PASS | This IS Phase 1 (Foundation) |
| III. Stack Constraints | PASS | Using mandated stack: Supabase + Drizzle, Supabase Auth, Next.js 16 App Router |
| IV. Preserve Frontend | PASS | Query functions return existing types unchanged. Components not modified beyond import swaps |
| V. Simplicity | PASS | Thin query layer, no repository pattern, no service layer. Direct DB calls from Server Components |
| VI. Mock Data Parity | PASS | Seed script mirrors mock-data.ts. Query functions return same shapes. FR-015 enforces this |

**Post-Phase 1 re-check**: All gates still pass. Data model uses JSONB for batch-read fields (dimensions, strengths, etc.) and separate table for individually-addressable fields (transcript entries). No unnecessary abstractions introduced.

## Project Structure

### Documentation (this feature)

```text
specs/001-supabase-foundation/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0: Research decisions
├── data-model.md        # Phase 1: Entity definitions + RLS
├── quickstart.md        # Phase 1: Setup & verification guide
├── contracts/
│   └── data-access.md   # Phase 1: Query/mutation interfaces
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2: Task breakdown (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx              # Existing (no changes)
│   │   └── login/
│   │       └── page.tsx            # MODIFY: wire to real auth
│   ├── (dashboard)/
│   │   ├── layout.tsx              # MODIFY: add auth guard
│   │   ├── dashboard/
│   │   │   └── page.tsx            # MODIFY: swap mock → DB queries
│   │   ├── library/
│   │   │   └── page.tsx            # MODIFY: swap mock → DB queries
│   │   ├── feedback/
│   │   │   └── [id]/
│   │   │       └── page.tsx        # MODIFY: swap mock → DB queries
│   │   ├── session/
│   │   │   └── [id]/
│   │   │       ├── page.tsx        # MODIFY: swap mock → DB queries
│   │   │       └── synthesis/
│   │   │           └── page.tsx    # MODIFY: swap mock → DB queries
│   │   └── settings/
│   │       └── page.tsx            # MODIFY: wire profile updates
│   └── globals.css
├── components/
│   ├── auth/
│   │   └── login-form.tsx          # MODIFY: wire to auth actions
│   └── layout/
│       └── header.tsx              # MODIFY: show real user data
├── db/                             # NEW DIRECTORY
│   ├── schema.ts                   # Drizzle table definitions
│   ├── index.ts                    # DB client init (postgres driver)
│   ├── seed.ts                     # Case seeder + dev data
│   └── queries/
│       ├── cases.ts                # getCases, getCaseById
│       ├── sessions.ts             # getSessionById, getRecentSessions
│       ├── feedback.ts             # getFeedbacksForCase, getFeedbackBySessionId
│       └── users.ts                # getCurrentUser, getUserStats, updateProfile
├── lib/
│   ├── supabase/                   # NEW DIRECTORY
│   │   ├── client.ts               # Browser-side Supabase client
│   │   ├── server.ts               # Server Component Supabase client
│   │   └── middleware.ts           # Middleware Supabase client
│   ├── mock-data.ts                # KEEP: reference only, imports removed from pages
│   └── utils.ts
├── server/                         # NEW DIRECTORY
│   └── actions/
│       ├── auth.ts                 # signUp, signIn, signOut, signInWithOAuth
│       └── profile.ts              # updateProfile
├── hooks/
├── types/
│   └── index.ts                    # NO CHANGES
└── middleware.ts                    # NEW: route protection + session refresh

drizzle.config.ts                   # NEW: Drizzle Kit config
```

**Structure Decision**: Extends the existing `src/` structure with three new directories (`db/`, `lib/supabase/`, `server/`). No reorganization of existing files. Follows the constitution's "What Lives Where" mapping (§ Technology Boundaries).

## Complexity Tracking

No constitution violations. No complexity justifications needed.
