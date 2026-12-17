# Security Specification — Rafik Sound Box Services

## Data Invariants
1. `siteConfig/main` can be read publicly (`get` only) for displaying business contact info, and can only be created or updated by a verified Admin (`isAdmin()`).
2. `sitePhotos/{slotId}` can be read publicly (`get` and filtered `list` on `category in ['brand', 'service', 'gallery']`) and can only be created, updated, or deleted by a verified Admin (`isAdmin()`) with `slotId` matching `^[a-zA-Z0-9_\-]+$` and `imageData` strictly bounded (`<= 220000` chars).
3. `reviews/{reviewId}` allows public creation ONLY with valid rating (`1..5`), `status == 'published'`, server timestamp `request.time`, and exact allowed keys. Updates/deletes are restricted strictly to `isAdmin()`.
4. `adminEmails/{emailId}` can only be listed, created, or deleted by `isAdmin()`, and read by the matching verified user email (`email_verified == true`).

## Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `siteConfig/main`.
2. Non-admin authenticated user write to `siteConfig/main` with `updatedByUid` set to admin UID.
3. Shadow field injection (`isVerified: true`) on `reviews/{id}` create.
4. Client-spoofed `createdAt` timestamp (not `request.time`) on `reviews/{id}` create.
5. Out-of-range rating (`rating: 99`) or oversized comment (`> 300` chars) on `reviews/{id}`.
6. Non-admin delete on `reviews/{id}`.
7. Unauthenticated or non-admin write to `sitePhotos/{slotId}`.
8. Poisoned path ID (`slotId` > 128 chars or invalid chars) on `sitePhotos/{slotId}`.
9. Oversized `imageData` (> 220,000 chars) on `sitePhotos/{slotId}`.
10. Unverified email spoof (`email_verified: false`) matching admin email attempting to write `siteConfig/main`.
11. Unscoped `list` query on `adminEmails` by non-admin user.
12. Direct write to arbitrary unmapped collection `/users/hacker`.
