# Feature Specification: Phase 1 Foundation — Supabase Database, Drizzle ORM & Auth

**Feature Branch**: `001-supabase-foundation`
**Created**: 2026-03-29
**Status**: Draft
**Input**: User description: "Phase 1 Foundation — Supabase Database Schema + Drizzle ORM + Supabase Auth integration with RLS policies and frontend data swap"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign Up and Access the App (Priority: P1)

A new user arrives at Case Buddy, creates an account with email/password (or OAuth), and lands on a personalized dashboard. Their profile is automatically provisioned with a free-tier plan. All subsequent actions are scoped to their account.

**Why this priority**: Without authentication, no other feature can be personalized or secured. This is the gateway to every other interaction.

**Independent Test**: Can be fully tested by signing up, logging in, logging out, and verifying the dashboard shows the authenticated user's name and plan — delivers secure, personalized access.

**Acceptance Scenarios**:

1. **Given** a visitor on the login page, **When** they sign up with a valid email and password, **Then** their account is created, they are logged in, and redirected to the dashboard.
2. **Given** a signed-up user, **When** they log out and log back in, **Then** they see their existing profile data (name, plan, sessions completed).
3. **Given** a visitor, **When** they attempt to access any authenticated page without logging in, **Then** they are redirected to the login page.
4. **Given** a user signing up, **When** they provide an email already in use, **Then** they see a clear error message and are not duplicated.

---

### User Story 2 - Browse and View Cases from the Database (Priority: P1)

An authenticated user browses the case library, which now loads cases from the database instead of mock data. They can search, filter by company/type/difficulty, and paginate — all working against persisted data. Case details (title, description, company, type, difficulty, industry, estimated time, exhibit count) display identically to the current mock-data experience.

**Why this priority**: The case library is the core content of the product. Moving it to real data proves the database layer works end-to-end and validates the data migration approach.

**Independent Test**: Can be tested by loading the case library page, verifying all 12 seed cases render with correct attributes, and confirming search/filter/pagination work against the database.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they open the case library, **Then** they see cases loaded from the database with all fields matching the expected shape (title, company, type, difficulty, industry, estimatedMinutes, description, exhibitCount).
2. **Given** the case library is loaded, **When** the user filters by company "McKinsey" and type "pricing", **Then** only matching cases are displayed.
3. **Given** the case library is loaded, **When** the user searches "acquisition", **Then** cases with matching titles or descriptions appear.
4. **Given** more than 12 cases exist, **When** the user paginates, **Then** results are correctly paginated.

---

### User Story 3 - View Personal Session History and Feedback (Priority: P2)

An authenticated user views their past session history on the dashboard. They can see their completed sessions, attempt counts per case, and access stored feedback (scores, dimensions, executive summary, strengths, improvements, next steps). Each user can only see their own data.

**Why this priority**: Session and feedback data are central to the product's value proposition (tracking improvement over time), but depend on auth and cases being in place first.

**Independent Test**: Can be tested by seeding a user with session/feedback data, logging in, and verifying the dashboard shows correct stats, the feedback page displays all dimensions, and no other user's data is visible.

**Acceptance Scenarios**:

1. **Given** a user with completed sessions, **When** they view the dashboard, **Then** they see their session count, dimension averages, and recent sessions — all from the database.
2. **Given** a user viewing feedback for a case, **When** they select a specific attempt, **Then** they see the complete feedback for that attempt (scores, dimensions, summary, strengths, improvements, next steps).
3. **Given** two users exist with different session data, **When** User A logs in, **Then** they cannot see User B's sessions or feedback through any page or action.

---

### User Story 4 - Beta Access via Invite Code (Priority: P2)

During beta, new sign-ups require a valid invite code. A user enters an invite code during registration. If the code is valid and unused/not expired, their account is created with the plan tier specified by the code (free or pro override). Invalid or expired codes are rejected with a clear message.

**Why this priority**: Controls beta access and enables the solo builder to invite specific testers. Important but not blocking core functionality.

**Independent Test**: Can be tested by creating invite codes with different configurations (single-use, multi-use, expired, plan override), attempting sign-up with each, and verifying correct behavior.

**Acceptance Scenarios**:

1. **Given** a valid, unexpired invite code, **When** a new user signs up with it, **Then** their account is created with the plan tier specified by the code.
2. **Given** an expired invite code, **When** a new user attempts to sign up with it, **Then** they see an error and no account is created.
3. **Given** a single-use invite code that has been redeemed, **When** another user attempts to use it, **Then** they see an error and no account is created.
4. **Given** sign-up is attempted without an invite code during beta, **When** the user submits the form, **Then** they are prompted to enter an invite code.

---

### User Story 5 - Manage Account Settings (Priority: P3)

An authenticated user accesses the settings page to view and update their profile (name, email), manage hardware preferences, and view their current plan. Account changes persist to the database. The billing tab shows the user's current plan (free/pro) but payment functionality is deferred to Phase 3.

**Why this priority**: Settings are expected functionality but not blocking the core product loop. Profile persistence is a natural extension of auth.

**Independent Test**: Can be tested by logging in, navigating to settings, updating the user's name, refreshing the page, and confirming the change persisted.

**Acceptance Scenarios**:

1. **Given** an authenticated user on the settings page, **When** they update their display name, **Then** the change is saved and reflected across the app.
2. **Given** an authenticated user on the settings page, **When** they view the billing tab, **Then** they see their current plan (free or pro) sourced from the database.

---

### Edge Cases

- What happens when the database is unreachable? The app should show a user-friendly error state, not crash or expose technical details.
- What happens when a user's session token expires mid-use? They should be redirected to login with a message, not see broken pages.
- What happens when a case is deleted from the database but a user has sessions referencing it? Session/feedback records should remain accessible with a fallback display for the deleted case.
- What happens when two users sign up simultaneously with the same email? Only one account should be created; the other sees an error.
- What happens when an invite code is used at the exact moment it expires? The system should treat it as expired (expiry check is authoritative).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST authenticate users via email/password and at least one OAuth provider (e.g., Google).
- **FR-002**: System MUST create a user profile upon first sign-up with default free-tier plan.
- **FR-003**: System MUST enforce that unauthenticated visitors can only access the login/sign-up pages.
- **FR-004**: System MUST store and serve case data (title, company, type, difficulty, industry, estimatedMinutes, description, exhibitCount) from the database, matching existing type interfaces.
- **FR-005**: System MUST support search, filtering (by company, type, difficulty), and pagination of cases via database queries.
- **FR-006**: System MUST store session records (case reference, user reference, status, timestamps, duration) in the database.
- **FR-007**: System MUST store transcript entries (role, content, timestamp, optional annotation) linked to sessions.
- **FR-008**: System MUST store feedback records (session reference, attempt number, overall score, dimension scores, executive summary, strengths, improvements, next steps) in the database.
- **FR-009**: System MUST enforce row-level access control so users can only read/write their own sessions, feedback, and profile data.
- **FR-010**: System MUST seed the database with the existing 12 mock cases so the case library is populated from day one.
- **FR-011**: System MUST support an invite code system with fields for code, optional plan override, expiration date, and usage tracking.
- **FR-012**: System MUST validate invite codes during sign-up (check existence, expiration, usage limits) and reject invalid codes.
- **FR-013**: System MUST allow users to update their profile information (display name) through the settings page.
- **FR-014**: System MUST track per-user aggregate stats (sessions completed, dimension averages) derivable from stored session/feedback data.
- **FR-015**: System MUST provide the same data shapes to the frontend that mock-data.ts currently provides, so existing UI components work without modification.
- **FR-016**: Cases MUST be read-only for regular users (admin-seeded content); users cannot create, edit, or delete cases.

### Key Entities

- **User**: Represents an authenticated person. Key attributes: identity (linked to auth provider), display name, email, avatar URL, plan tier (free/pro), creation date. Owns sessions and feedback.
- **Case**: A consulting case interview scenario. Key attributes: title, company, type, difficulty, industry, estimated duration, description, exhibit count. Seeded by admin, read-only for users.
- **Session**: A single interview attempt by a user on a case. Key attributes: case reference, user reference, status (active/synthesizing/completed), start time, completion time, duration. Owns transcript entries.
- **Transcript Entry**: A single utterance within a session. Key attributes: speaker role (interviewer/candidate), content text, timestamp offset, optional annotation (type + text).
- **Feedback**: AI-generated evaluation of a session. Key attributes: session reference, case reference, attempt number, date, overall score, dimension scores (array of name/score/comment), executive summary, strengths list, improvements list, next steps list.
- **Invite Code**: A beta access token. Key attributes: code string, optional plan tier override, expiration date, max uses, current use count, creator reference.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can sign up, log in, and reach their dashboard in under 30 seconds on a standard connection.
- **SC-002**: The case library loads and displays all cases from the database within 2 seconds, with search and filter results appearing within 1 second.
- **SC-003**: 100% of existing frontend pages render correctly when backed by database data, with no visual or functional regressions from the mock-data experience.
- **SC-004**: A user with sessions and feedback can view all their historical data correctly, with attempt selection and score history working as before.
- **SC-005**: No user can access another user's sessions, feedback, or profile data through any application flow.
- **SC-006**: Invalid, expired, or already-used invite codes are rejected 100% of the time during sign-up.
- **SC-007**: The database schema supports all data shapes currently defined in the type interfaces without requiring frontend type changes.

## Assumptions

- The Supabase project will be provisioned manually by the developer before implementation begins (project URL and keys available as environment variables).
- OAuth provider configuration (e.g., Google OAuth client ID/secret) will be set up manually in the Supabase dashboard.
- The existing 12 cases in mock-data.ts represent the complete initial case library; no additional cases are needed for Phase 1.
- Cases are admin-seeded content and do not require a case creation UI in Phase 1.
- Transcript and feedback data will be seeded for development/testing but will be AI-generated in Phase 2 — the schema must accommodate both mock-seeded and AI-generated records.
- The `attempts` and `lastAttemptDate` fields on the Case type are derived (computed from sessions), not stored on the case record itself.
- User avatar URLs come from the OAuth provider or are null for email/password sign-ups; there is no avatar upload in Phase 1.
- The settings page's hardware and privacy tabs are UI-only in Phase 1 (preferences stored locally or deferred).
- The beta invite code requirement can be toggled via an environment variable, allowing open registration for development/testing.
