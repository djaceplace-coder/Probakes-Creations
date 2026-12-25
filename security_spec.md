# Security Specification — Probakes Creations Firestore

## Phase 0: Data Invariants
1. **Public Catalog Integrity:** `cakes`, `treats`, `flavors`, `faqs`, `testimonials`, and `siteConfig` are readable by anyone (public storefront & SEO/AI indexing), contain zero user PII, and may only be created, updated, or deleted by verified administrators (`isAdmin()`).
2. **Verified Admin Bootstrapping:** `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`adereraadenike@gmail.com`) or an existing record in `/admins/{uid}`. Unverified emails are always denied.
3. **PII Isolation:** Customer email, phone number, and delivery address are isolated in `/users/{userId}/private/info` and are strictly readable/writable only by `isOwner(userId)` or `isAdmin()`. They are never stored in `/users/{userId}` or `/orders/{orderId}`.
4. **Master Gate on Saved Designs:** `/users/{userId}/savedDesigns/{designId}` requires `request.auth.uid == userId` AND the parent `/users/{userId}` document to exist (or admin), with `ownerId == request.auth.uid` strictly enforced and immutable.
5. **Order Inquiry Lifecycle & Terminal Locking:** Customers can create orders with `ownerId == request.auth.uid` and initial `status == 'pending'`. Customers may only transition their own `pending` order to `cancelled` (no status shortcutting to `confirmed`/`completed`). Once an order reaches `completed` or `cancelled`, non-admin updates are locked forever.
6. **Temporal Integrity & Path Hardening:** Every single-doc operation validates `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). `createdAt == request.time` on create; `updatedAt == request.time` on create/update; `createdAt` and `ownerId` are immutable on update.
7. **Zero Shadow Fields / Strict Array Bounds:** Every `create` enforces `hasAll` + `hasOnly`; every `update` enforces `affectedKeys().hasOnly(...)` inside an action branch wrapped by `isValid[Entity]()`. Arrays (`tierFlavorIds`, `detailIds`) are strictly capped at `<= 5` items with element type checking.

## The "Dirty Dozen" Attack Payloads
1. **Admin Spoof (Unverified Email):** `email: 'adereraadenike@gmail.com'`, `email_verified: false` writing to `/treats/t1` -> **DENIED**
2. **Non-Admin Catalog Write:** Authenticated customer creating `/cakes/cake-99` -> **DENIED**
3. **Shadow Field Injection on Order:** `POST /orders/o1` with valid fields plus `isPaid: true` -> **DENIED**
4. **Status Shortcutting on Order Create:** `POST /orders/o1` with `status: 'confirmed'` -> **DENIED**
5. **Order Owner Spoofing:** User A creating `/orders/o1` with `ownerId: 'user-b'` -> **DENIED**
6. **Terminal State Resurrection:** Customer updating order from `cancelled` back to `pending` -> **DENIED**
7. **Client Timestamp Forgery:** `POST /users/u1/savedDesigns/d1` with `createdAt: '2020-01-01T00:00:00Z'` -> **DENIED**
8. **PII Blanket Read:** User A calling `get /users/user-b/private/info` -> **DENIED**
9. **Unscoped List Scraping:** User A calling `list /orders` without `where('ownerId', '==', uid)` -> **DENIED**
10. **ID Poisoning:** Creating `/orders/<150-char-junk-id>` or ID containing spaces/dots -> **DENIED**
11. **Array Bomb / Value Poisoning:** Saving a design with `tierFlavorIds` of length 20 or `tierFlavorIds[0]: 12345` -> **DENIED**
12. **Self-Assigned Admin:** Customer creating `/admins/{ownUid}` -> **DENIED**
