# Security Specification (`routineapp` Firestore)

## Phase 1 & Phase 2: Data Invariants & Relationship Mapping
- **Master Source of Truth**: `/users/{userId}` (where `uid == request.auth.uid`).
- **Subcollections**: All user records (`private`, `routines`, `dailyLogs`, `workoutLogs`, `focusSessions`, `journalEntries`, `selfCareActivities`) live strictly under `/users/{userId}/...`, enforce `uid == userId == request.auth.uid`, and verify parent existence & ownership via `existsAfter` / `getAfter` (`parentUserExists(userId)`).
- **PII Isolation**: Contact phone data is isolated into `/users/{userId}/private/contact` with `allow list: if false;` and `allow get: if isOwner(userId)`.
- **No Blanket Reads**: Global `allow list` on `/users` is strictly forbidden (`allow list: if false;`). Subcollection `list` rules explicitly validate `resource.data.uid == request.auth.uid`.
- **Temporal & Immutability Invariants**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on every write; `uid` and document `id`/`dateKey`/`date` are immutable.

## Phase 0: The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Create**: User `attacker` attempts to create `/users/victim` or `/users/attacker/routines/rt-1` with `uid: "victim"`. -> **Expected: PERMISSION_DENIED**
2. **Cross-Tenant Read/List**: Authenticated user `attacker` attempts `get` or `list` on `/users/victim/routines` or `/users/victim/dailyLogs`. -> **Expected: PERMISSION_DENIED**
3. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to create a routine or update water glasses. -> **Expected: PERMISSION_DENIED**
4. **Shadow / Ghost Field Injection**: Owner attempts to create or update a routine with an unapproved extra field `isAdmin: true` or `extraShadow: "hack"`. -> **Expected: PERMISSION_DENIED**
5. **Path Variable ID Poisoning**: Owner attempts to create `/users/{uid}/routines/invalid$id..slash` or a 200-char ID. -> **Expected: PERMISSION_DENIED**
6. **Client-Forged Timestamp**: Owner attempts to create or update `dailyLogs/2026-12-07` with `createdAt` or `updatedAt` set to a forged past date instead of `request.time`. -> **Expected: PERMISSION_DENIED**
7. **Immortal Field Mutation**: Owner attempts to update `uid`, `id`, or `createdAt` on an existing `RoutineItem` or `WorkoutLog`. -> **Expected: PERMISSION_DENIED**
8. **Water Goal/Glasses Bounds Overflow (Denial of Wallet / Integrity)**: Owner attempts to write `waterGlasses: 9999` or `waterGlasses: -5` to `dailyLogs`. -> **Expected: PERMISSION_DENIED**
9. **Value Poisoning on Update (Type/Size Mismatch)**: Owner updates only allowed key `title` on a routine, but sends a 5,000-char string or a boolean instead of string `1..120`. -> **Expected: PERMISSION_DENIED**
10. **Unbounded Array / List Poisoning**: Owner creates a routine with 50 items in `daysOfWeek` or non-integer values, or a `DailyLog` with 150 `completedRoutineIds`. -> **Expected: PERMISSION_DENIED**
11. **PII Directory Scraping**: Any user attempts `list` on `/users` or `/users/{victim}/private`. -> **Expected: PERMISSION_DENIED**
12. **Orphaned Subcollection Write**: Owner attempts to write `/users/{uid}/routines/rt-1` when parent `/users/{uid}` does not exist (and is not created atomically in the same batch). -> **Expected: PERMISSION_DENIED**
