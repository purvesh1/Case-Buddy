# Tasks: Phase 1 Foundation — Supabase Database, Drizzle ORM & Auth

**Input**: Design documents from `/specs/001-supabase-foundation/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested — test tasks omitted.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies, configure environment, initialize database tooling

- [x] T001 Install Supabase and Drizzle dependencies: `@supabase/supabase-js @supabase/ssr drizzle-orm postgres` and dev dep `drizzle-kit`
- [x] T002 Create environment config file `.env.local` with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, DATABASE_URL, NEXT_PUBLIC_REQUIRE_INVITE_CODE placeholders
- [x] T003 Create Drizzle Kit configuration in `drizzle.config.ts` pointing to DATABASE_URL and `src/db/schema.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema, Supabase client utilities, and auth middleware that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Define Drizzle schema for all tables (profiles, cases, sessions, transcript_entries, feedback, invite_codes) in `src/db/schema.ts` per data-model.md
- [x] T005 Create database client initialization in `src/db/index.ts` using postgres driver with DATABASE_URL
- [x] T006 [P] Create browser-side Supabase client factory in `src/lib/supabase/client.ts`
- [x] T007 [P] Create server-side Supabase client factory (cookie-based) in `src/lib/supabase/server.ts`
- [x] T008 [P] Create middleware Supabase client factory in `src/lib/supabase/middleware.ts`
- [x] T009 Create Next.js middleware for session refresh and route protection in `src/middleware.ts` — redirect unauthenticated users from `/dashboard/*` to `/login`, redirect authenticated users from `/login` to `/dashboard`
- [x] T010 Create RLS policies via Supabase migration: profiles (own row), cases (all authenticated), sessions (own rows), transcript_entries (via session ownership), feedback (own rows), invite_codes (service role only) — push with `drizzle-kit push` or write SQL migration
- [x] T011 Create database trigger function + trigger on `auth.users` INSERT that auto-creates a `profiles` row with display_name from metadata and default plan 'free'
- [x] T012 Create seed script in `src/db/seed.ts` that inserts the 12 existing mock cases from `src/lib/mock-data.ts` and optional dev session/feedback data

**Checkpoint**: Database schema deployed, Supabase clients ready, middleware protecting routes, seed data loaded

---

## Phase 3: User Story 1 — Sign Up and Access the App (Priority: P1) MVP

**Goal**: Users can sign up (email/password or OAuth), log in, log out, and reach a personalized dashboard. Unauthenticated visitors are redirected to login.

**Independent Test**: Sign up → land on dashboard with user name/plan displayed → log out → log back in → see same profile data → try accessing /dashboard without auth → get redirected to /login

### Implementation for User Story 1

- [x] T013 [P] [US1] Create sign-up Server Action in `src/server/actions/auth.ts` — handles email/password sign-up via Supabase Auth, returns user or error
- [x] T014 [P] [US1] Create sign-in Server Action in `src/server/actions/auth.ts` — handles email/password sign-in via Supabase Auth
- [x] T015 [P] [US1] Create sign-out Server Action in `src/server/actions/auth.ts` — clears session and redirects to /login
- [x] T016 [P] [US1] Create OAuth sign-in Server Action in `src/server/actions/auth.ts` — initiates OAuth flow (Google) via Supabase Auth, returns redirect URL
- [x] T017 [US1] Create auth callback route handler in `src/app/(auth)/callback/route.ts` to exchange OAuth code for session
- [x] T018 [US1] Wire `src/components/auth/login-form.tsx` to real auth actions — replace mock behavior with sign-up/sign-in form submission calling Server Actions, show loading/error states
- [x] T019 [US1] Create user profile query function `getCurrentUser()` in `src/db/queries/users.ts` — returns User type from profiles table joined with session count, matching existing User interface shape
- [x] T020 [US1] Update `src/components/layout/header.tsx` to show real authenticated user data (name, avatar) from `getCurrentUser()` instead of mock user
- [x] T021 [US1] Update `src/app/(dashboard)/layout.tsx` to fetch current user server-side and pass to header, redirect to /login if not authenticated

**Checkpoint**: Auth flow works end-to-end. Sign up → dashboard → log out → log in cycle verified.

---

## Phase 4: User Story 2 — Browse and View Cases from Database (Priority: P1)

**Goal**: Case library loads cases from Supabase instead of mock data, with search/filter/pagination working against real database queries.

**Independent Test**: Open /library → see 12 seeded cases → filter by company "McKinsey" → see only McKinsey cases → search "acquisition" → see matching cases → paginate if applicable

### Implementation for User Story 2

- [x] T022 [P] [US2] Create `getCases(filters?)` query function in `src/db/queries/cases.ts` — accepts search, company, type, difficulty, page, pageSize; returns Case[] with derived `attempts` and `lastAttemptDate` computed from sessions table for current user
- [x] T023 [P] [US2] Create `getCaseById(caseId)` query function in `src/db/queries/cases.ts` — returns single Case with derived fields
- [x] T024 [US2] Update `src/app/(dashboard)/library/page.tsx` to fetch cases server-side via `getCases()` instead of importing `mockCases`, pass to existing components
- [x] T025 [US2] Update `src/components/library/filter-bar.tsx` if needed to work with server-side filtering (form submission or URL search params instead of client-side filter)
- [x] T026 [US2] Update `src/components/library/case-grid.tsx` and `src/components/library/case-card.tsx` if needed to accept server-fetched data (should work unchanged if types match)

**Checkpoint**: Case library renders from database. Search, filter, pagination all work. Visual parity with mock data version.

---

## Phase 5: User Story 3 — View Personal Session History and Feedback (Priority: P2)

**Goal**: Dashboard shows real session stats and recent sessions. Feedback page loads real scored feedback with dimension details, attempt selector, and transcript viewer. All data scoped to authenticated user.

**Independent Test**: Seed session/feedback for test user → log in → dashboard shows correct stats → navigate to feedback → see scores/dimensions/transcript → verify second user cannot see first user's data

### Implementation for User Story 3

- [x] T027 [P] [US3] Create `getRecentSessions(limit?)` query function in `src/db/queries/sessions.ts` — returns Session[] for current user, ordered by started_at desc
- [x] T028 [P] [US3] Create `getSessionById(sessionId)` query function in `src/db/queries/sessions.ts` — returns Session with transcript entries, only if owned by current user
- [x] T029 [P] [US3] Create `getFeedbacksForCase(caseId)` query function in `src/db/queries/feedback.ts` — returns Feedback[] for current user on a case, sorted by attemptNumber desc
- [x] T030 [P] [US3] Create `getFeedbackBySessionId(sessionId)` query function in `src/db/queries/feedback.ts` — returns Feedback for a session, only if owned by current user
- [x] T031 [P] [US3] Create `getUserStats()` query function in `src/db/queries/users.ts` — returns sessionsCompleted count and dimension averages computed from feedback records
- [x] T032 [US3] Update `src/app/(dashboard)/dashboard/page.tsx` to fetch stats and recent sessions via `getUserStats()` and `getRecentSessions()` instead of mock data
- [x] T033 [US3] Update `src/app/(dashboard)/feedback/[id]/page.tsx` to fetch feedback via `getFeedbacksForCase()` or `getFeedbackBySessionId()` instead of mock data
- [x] T034 [US3] Update `src/app/(dashboard)/session/[id]/page.tsx` to fetch session via `getSessionById()` instead of mock data
- [x] T035 [US3] Update `src/app/(dashboard)/session/[id]/synthesis/page.tsx` to fetch session/feedback data from database instead of mock data

**Checkpoint**: Dashboard and feedback pages show real data. Multi-attempt tracking works. RLS prevents cross-user access.

---

## Phase 6: User Story 4 — Beta Access via Invite Code (Priority: P2)

**Goal**: Sign-up requires a valid invite code (when beta mode enabled). Invite codes support plan overrides, expiration, and usage limits.

**Independent Test**: Set NEXT_PUBLIC_REQUIRE_INVITE_CODE=true → try sign-up without code → blocked → use valid code → account created with correct plan → try expired code → rejected → try used-up code → rejected

### Implementation for User Story 4

- [x] T036 [P] [US4] Create `validateInviteCode(code)` function in `src/db/queries/invites.ts` — checks existence, expiration, usage limits; returns validation result with plan override
- [x] T037 [P] [US4] Create `redeemInviteCode(code)` function in `src/db/queries/invites.ts` — increments current_uses atomically
- [x] T038 [US4] Update sign-up Server Action in `src/server/actions/auth.ts` to accept optional invite code, validate before creating user, apply plan override to profile if specified
- [x] T039 [US4] Update `src/components/auth/login-form.tsx` to show invite code input field when `NEXT_PUBLIC_REQUIRE_INVITE_CODE` is 'true', include code in sign-up form submission
- [x] T040 [US4] Add sample invite codes to seed script in `src/db/seed.ts` for development testing (valid, expired, used-up variants)

**Checkpoint**: Invite code gating works when enabled. Codes with plan overrides correctly set user plan. Invalid/expired/used codes rejected.

---

## Phase 7: User Story 5 — Manage Account Settings (Priority: P3)

**Goal**: Users can update their display name in settings and see their current plan. Changes persist to database.

**Independent Test**: Navigate to /settings → update display name → refresh page → name persists → billing tab shows correct plan from database

### Implementation for User Story 5

- [x] T041 [P] [US5] Create `updateProfile(data)` Server Action in `src/server/actions/profile.ts` — updates display_name in profiles table for current user
- [x] T042 [US5] Update `src/app/(dashboard)/settings/page.tsx` to fetch real user profile via `getCurrentUser()` and wire account tab form to `updateProfile()` action
- [x] T043 [US5] Wire billing tab in settings to show current plan from user profile data (read-only, payment deferred to Phase 3)

**Checkpoint**: Settings page reads/writes real profile data. Plan display is accurate.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Error handling, cleanup, and verification across all stories

- [x] T044 [P] Add user-friendly error boundaries/states for database connectivity failures in `src/app/(dashboard)/layout.tsx`
- [x] T045 [P] Handle expired session tokens gracefully — middleware redirects to /login with a session-expired message
- [x] T046 Remove direct mock-data imports from all page files (keep `src/lib/mock-data.ts` as reference but unused by any page)
- [ ] T047 Run full quickstart.md verification checklist: sign up, case library, log out/in, settings, RLS isolation between two users

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **US1 Sign Up (Phase 3)**: Depends on Foundational — MVP
- **US2 Cases (Phase 4)**: Depends on Foundational — can run parallel with US1 (different files)
- **US3 Sessions/Feedback (Phase 5)**: Depends on Foundational — can run parallel with US1/US2
- **US4 Invite Codes (Phase 6)**: Depends on US1 (extends sign-up flow)
- **US5 Settings (Phase 7)**: Depends on US1 (needs auth + getCurrentUser)
- **Polish (Phase 8)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Foundation only — independent
- **US2 (P1)**: Foundation only — independent, parallel with US1
- **US3 (P2)**: Foundation only — independent, parallel with US1/US2
- **US4 (P2)**: Depends on US1 (extends auth actions and login form)
- **US5 (P3)**: Depends on US1 (needs getCurrentUser from US1)

### Within Each User Story

- Query functions before page updates
- Server Actions before component wiring
- Core flow before edge cases

### Parallel Opportunities

- T006, T007, T008 (Supabase clients) — all parallel
- T013, T014, T015, T016 (auth actions) — all parallel, different functions in same file
- T022, T023 (case queries) — parallel
- T027, T028, T029, T030, T031 (session/feedback/stats queries) — all parallel
- T036, T037 (invite queries) — parallel
- US1, US2, US3 can all start simultaneously after Foundation

---

## Parallel Example: Foundation Phase

```bash
# Launch all Supabase client factories together:
Task: "Create browser-side Supabase client in src/lib/supabase/client.ts"
Task: "Create server-side Supabase client in src/lib/supabase/server.ts"
Task: "Create middleware Supabase client in src/lib/supabase/middleware.ts"
```

## Parallel Example: User Story 3

```bash
# Launch all query functions together:
Task: "Create getRecentSessions in src/db/queries/sessions.ts"
Task: "Create getSessionById in src/db/queries/sessions.ts"
Task: "Create getFeedbacksForCase in src/db/queries/feedback.ts"
Task: "Create getFeedbackBySessionId in src/db/queries/feedback.ts"
Task: "Create getUserStats in src/db/queries/users.ts"
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: US1 — Sign Up & Auth
4. Complete Phase 4: US2 — Cases from Database
5. **STOP and VALIDATE**: Auth works, cases load from DB
6. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundation → infrastructure ready
2. US1 (Auth) + US2 (Cases) → functional MVP with real data
3. US3 (Sessions/Feedback) → full data experience
4. US4 (Invite Codes) → beta access control
5. US5 (Settings) → profile management
6. Polish → error handling, cleanup, verification

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- All query functions return existing TypeScript types from `src/types/index.ts` — no type changes needed
- Database columns use snake_case; query functions handle mapping to camelCase interfaces
- `mock-data.ts` is preserved as reference but all imports are swapped to DB query functions
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
