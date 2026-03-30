# Data Access Contracts: Phase 1 Foundation

**Branch**: `001-supabase-foundation` | **Date**: 2026-03-29

These contracts define the interface between the database layer and existing frontend components. All functions return types from `src/types/index.ts` unchanged.

## Query Functions (Server-Side)

### Cases

```
getCases(filters?) → Case[]
  filters:
    - search?: string (matches title, description)
    - company?: Company
    - type?: CaseType
    - difficulty?: CaseDifficulty
    - page?: number (default 1)
    - pageSize?: number (default 12)
  Returns: Case[] with derived `attempts` and `lastAttemptDate` for the current user

getCaseById(caseId) → Case | null
  Returns: Single case with derived fields for the current user
```

### Sessions

```
getSessionById(sessionId) → Session | null
  Returns: Session with transcript entries, only if owned by current user

getRecentSessions(limit?) → Session[]
  Returns: Most recent sessions for current user, default limit 5
```

### Feedback

```
getFeedbacksForCase(caseId) → Feedback[]
  Returns: All feedback for the current user on a specific case, sorted by attemptNumber descending

getFeedbackBySessionId(sessionId) → Feedback | null
  Returns: Feedback for a specific session, only if owned by current user
```

### User Profile

```
getCurrentUser() → User | null
  Returns: Current authenticated user's profile, or null if not authenticated

getUserStats() → { sessionsCompleted, dimensionAverages }
  Returns: Aggregate stats computed from feedback records for the current user
```

## Server Actions (Mutations)

### Auth

```
signUp(email, password, inviteCode?) → { user, error? }
  Validates invite code if beta mode is enabled
  Creates auth user + profile (via trigger)
  Returns: User object or error

signIn(email, password) → { user, error? }
  Returns: User object or error

signOut() → void
  Clears session

signInWithOAuth(provider) → { url }
  Returns: OAuth redirect URL
```

### Profile

```
updateProfile(data) → { user, error? }
  data:
    - displayName?: string
  Returns: Updated user or error
```

### Invite Codes (Admin)

```
validateInviteCode(code) → { valid, planOverride?, error? }
  Checks existence, expiration, usage limits
  Returns: Validation result

redeemInviteCode(code) → { success, error? }
  Increments current_uses
  Returns: Success or error
```

## Route Protection

```
Middleware: /middleware.ts
  - Refreshes Supabase session on every request
  - Redirects unauthenticated users from /dashboard/* to /login
  - Redirects authenticated users from /login to /dashboard
```

## Type Compatibility

All query functions MUST return data conforming to the existing types in `src/types/index.ts`:
- `Case` (with derived `attempts` and `lastAttemptDate`)
- `Session` (with nested `TranscriptEntry[]`)
- `Feedback` (with nested `FeedbackDimension[]`)
- `User` (with `sessionsCompleted` computed from feedback count)

No changes to `src/types/index.ts` are required. The data access layer handles the mapping between database columns (snake_case) and TypeScript interfaces (camelCase).
