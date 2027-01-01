# Security Specification — Alya Dara Make-Up

## 1. Data Invariants

1. **Identity Ownership Invariant**: Every document in `/reservations/{reservationId}` MUST have `ownerId == request.auth.uid` on creation, and `ownerId` is strictly immutable during any update (`incoming().ownerId == existing().ownerId`).
2. **Verified Email Invariant**: All writes and reads require an authenticated user with `request.auth.token.email_verified == true`.
3. **PII Isolation Invariant**: Documents in `/reservations/{reservationId}` contain client PII (`clientName`, `clientEmail`, `whatsapp`, `venueAddress`). Only the owner (`resource.data.ownerId == request.auth.uid`) or a verified studio admin may read (`get` or `list`) them.
4. **Strict Schema & Volumetric Bounds Invariant**: Every string field is bounded by exact `minLength` and `maxLength` constraints from `firebase-blueprint.json` and only allowed keys (`hasAll` and `hasOnly`) are accepted.
5. **Temporal Integrity Invariant**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on creation and update.
6. **Terminal State Locking Invariant**: Once a reservation reaches terminal status `'Lunas 100%'` or `'Dibatalkan'`, non-admin users cannot mutate the reservation.

## 2. The "Dirty Dozen" Payloads

1. **Identity Spoofing Payload**: Creating a reservation where `ownerId` is set to another user's UID (`"victim-uid-999"`).
2. **Unverified Email Spoofing Payload**: Attempting to read/write as `"adjipangestu0802@gmail.com"` with `email_verified: false`.
3. **Shadow Field Injection Payload**: Creating or updating a reservation with an undeclared field `"isAdminOverride": true`.
4. **ID Poisoning Payload**: Creating a reservation with a 1500-character document ID containing special characters (`"../bad$id"`).
5. **Value Poisoning Payload**: Updating `status` to a number `12345` or a 1MB string instead of the allowed enum values.
6. **Terminal State Mutation Payload**: Client attempting to update a reservation whose existing `status` is `'Lunas 100%'`.
7. **Timestamp Forgery Payload**: Client supplying a forged past/future timestamp for `createdAt` or `updatedAt` instead of `request.time`.
8. **Immortal Field Tampering Payload**: Client attempting to mutate `createdAt`, `bookingCode`, or `ownerId` during an update.
9. **Blanket List Scraping Payload**: Authenticated client attempting an unfiltered `list` query on `/reservations` to scrape other clients' PII.
10. **Cross-Tenant PII Read Payload**: Authenticated user `user-B` attempting `get` on `/reservations/res-user-A`.
11. **Self-Assigned Admin Escalation Payload**: Authenticated non-admin user attempting to create `/admins/{theirUid}` to grant themselves admin privileges.
12. **Negative/Overflow Numeric Payload**: Creating a reservation with `personCount: -5` or `totalAmount: -100000`.

## 3. Test Runner Specification (`firestore.rules.test.ts`)

See `/firestore.rules.test.ts` for the complete test suite verifying that all 12 Dirty Dozen payloads return `PERMISSION_DENIED`.
