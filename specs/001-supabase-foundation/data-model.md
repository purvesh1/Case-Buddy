# Data Model: Phase 1 Foundation

**Branch**: `001-supabase-foundation` | **Date**: 2026-03-29

## Entity Relationship Overview

```
User (1) ──── (*) Session (*) ──── (1) Case
  │                  │
  │                  └──── (*) TranscriptEntry
  │                  │
  │                  └──── (1) Feedback
  │
  └──── (*) InviteCode (created_by)
```

## Entities

### profiles

Extends Supabase Auth's `auth.users` with app-specific fields.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, FK → auth.users.id | Matches Supabase Auth user ID |
| display_name | TEXT | NOT NULL | User's chosen display name |
| avatar_url | TEXT | NULLABLE | From OAuth provider or null |
| plan | TEXT | NOT NULL, DEFAULT 'free' | 'free' or 'pro' |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Profile creation time |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Last profile update |

**RLS Policies**:
- SELECT: `auth.uid() = id` (users read own profile)
- UPDATE: `auth.uid() = id` (users update own profile)
- INSERT: via database trigger on auth.users insert (automatic profile creation)

---

### cases

Admin-seeded case interview scenarios. Read-only for users.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, DEFAULT gen_random_uuid() | |
| title | TEXT | NOT NULL | Case title |
| company | TEXT | NOT NULL | McKinsey, BCG, Bain, etc. |
| type | TEXT | NOT NULL | profitability, market-entry, m&a, pricing, growth, operations |
| difficulty | TEXT | NOT NULL | beginner, intermediate, advanced |
| industry | TEXT | NOT NULL | Industry sector |
| estimated_minutes | INTEGER | NOT NULL | Expected duration |
| description | TEXT | NOT NULL | Case scenario description |
| exhibit_count | INTEGER | NOT NULL, DEFAULT 0 | Number of exhibits |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**RLS Policies**:
- SELECT: `true` (all authenticated users can read cases)
- INSERT/UPDATE/DELETE: none (admin-only via service role key)

**Derived fields** (computed at query time, not stored):
- `attempts`: COUNT of sessions for this case + user
- `lastAttemptDate`: MAX started_at of sessions for this case + user

---

### sessions

A single interview attempt by a user on a case.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, DEFAULT gen_random_uuid() | |
| case_id | UUID | NOT NULL, FK → cases.id | |
| user_id | UUID | NOT NULL, FK → auth.users.id | |
| status | TEXT | NOT NULL, DEFAULT 'active' | active, synthesizing, completed |
| started_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |
| completed_at | TIMESTAMPTZ | NULLABLE | Set when session completes |
| duration_seconds | INTEGER | NOT NULL, DEFAULT 0 | Total interview duration |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**RLS Policies**:
- SELECT: `auth.uid() = user_id`
- INSERT: `auth.uid() = user_id`
- UPDATE: `auth.uid() = user_id`

**Indexes**:
- `(user_id, case_id)` — for per-user case attempt lookups
- `(user_id)` — for dashboard queries

---

### transcript_entries

Individual utterances within a session.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, DEFAULT gen_random_uuid() | |
| session_id | UUID | NOT NULL, FK → sessions.id ON DELETE CASCADE | |
| role | TEXT | NOT NULL | 'interviewer' or 'candidate' |
| content | TEXT | NOT NULL | Utterance text |
| timestamp_offset | INTEGER | NOT NULL | Seconds from session start |
| annotation | JSONB | NULLABLE | `{ "type": "insight"|"correction"|"strength", "text": "..." }` |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**RLS Policies**:
- SELECT: via session ownership (`EXISTS (SELECT 1 FROM sessions WHERE sessions.id = transcript_entries.session_id AND sessions.user_id = auth.uid())`)
- INSERT: via session ownership (same pattern)
- UPDATE: via session ownership (for annotation updates in Phase 2)

**Indexes**:
- `(session_id, timestamp_offset)` — for ordered transcript retrieval

---

### feedback

AI-generated evaluation of a session.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, DEFAULT gen_random_uuid() | |
| session_id | UUID | NOT NULL, UNIQUE, FK → sessions.id | One feedback per session |
| case_id | UUID | NOT NULL, FK → cases.id | Denormalized for efficient queries |
| user_id | UUID | NOT NULL, FK → auth.users.id | Denormalized for RLS |
| attempt_number | INTEGER | NOT NULL | Attempt # for this case+user |
| attempt_date | DATE | NOT NULL | Date of the attempt |
| overall_score | INTEGER | NOT NULL | 0-100 |
| dimensions | JSONB | NOT NULL | `[{ "name": "...", "score": N, "comment": "..." }, ...]` |
| executive_summary | TEXT | NOT NULL | |
| strengths | JSONB | NOT NULL | `["...", "..."]` |
| improvements | JSONB | NOT NULL | `["...", "..."]` |
| next_steps | JSONB | NOT NULL | `["...", "..."]` |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**RLS Policies**:
- SELECT: `auth.uid() = user_id`
- INSERT: `auth.uid() = user_id`

**Indexes**:
- `(user_id, case_id)` — for per-case feedback history
- `(session_id)` — UNIQUE constraint handles this

---

### invite_codes

Beta access tokens created by the developer.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, DEFAULT gen_random_uuid() | |
| code | TEXT | NOT NULL, UNIQUE | The invite code string |
| plan_override | TEXT | NULLABLE | 'free' or 'pro'; null = use default |
| expires_at | TIMESTAMPTZ | NULLABLE | Null = never expires |
| max_uses | INTEGER | NOT NULL, DEFAULT 1 | Max redemptions |
| current_uses | INTEGER | NOT NULL, DEFAULT 0 | Current redemption count |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**RLS Policies**:
- SELECT: service role only (validated server-side in Server Action)
- UPDATE: service role only (increment current_uses)
- No user-facing RLS — invite validation is a server-side operation

---

## State Transitions

### Session Status
```
active → synthesizing → completed
```
- `active`: Interview in progress (Phase 2 — voice session running)
- `synthesizing`: AI generating feedback (Phase 2 — synthesis pipeline)
- `completed`: Feedback ready, session finalized

### User Plan
```
free → pro (via invite code override or Stripe in Phase 3)
```

## Database Trigger

### Auto-create profile on sign-up

A Postgres function + trigger on `auth.users` INSERT that creates a corresponding `profiles` row:
- Copies `id` from the new auth user
- Sets `display_name` from `raw_user_meta_data->>'full_name'` or email prefix
- Sets `avatar_url` from `raw_user_meta_data->>'avatar_url'` (OAuth)
- Sets `plan` to 'free' (or invite code override if applicable)
