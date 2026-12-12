# MediCare Plus Security Specification

## 1. Data Invariants
1. **Catalog Integrity**: Only verified admins (`isAdmin()`) may create, update, or delete documents in `/products/{productId}`. Prices and stock must never be negative.
2. **Order Ownership & PII Isolation**: Every order in `/orders/{orderId}` must have `userId == request.auth.uid`, an email-verified account, a bounded items array (`1..30`), and initial status `'Pending'`. Customers can only read or cancel their own `'Pending'` orders; only admins can advance fulfillment status (`Verified`, `Dispatched`, `Delivered`) or read all orders.
3. **Prescription Privacy**: Prescriptions in `/prescriptions/{prescriptionId}` contain patient PHI/PII and are strictly readable only by the submitting `userId` or an admin. Only admins can update status or add `pharmacistReply`.
4. **Review Authorship**: Reviews in `/reviews/{reviewId}` are publicly readable without PII, and creation requires `userId == request.auth.uid` and rating between `1` and `5`.
5. **Contact Messages**: Inquiries in `/contactMessages/{messageId}` are strictly readable by the submitting `userId` or an admin.
6. **Privilege Escalation Prevention**: Users cannot write to `/admins/{userId}`, and no client write can spoof `userId`, inject shadow fields, or forge `createdAt`/`updatedAt` timestamps.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Product Create**: Admin attempts to create product with extra `shadowFlag: true` field -> rejected by `hasOnly(...)`.
2. **Unprivileged Catalog Write**: Non-admin authenticated user attempts to create or update `/products/med-1` -> rejected by `isAdmin()`.
3. **Identity Spoofing on Order Create**: User A submits `/orders/ord-99` with `userId: "user-B"` -> rejected by `incoming().userId == request.auth.uid`.
4. **Order Status Shortcutting**: Customer creates an order with `status: "Delivered"` -> rejected by `incoming().status == 'Pending'`.
5. **Order Price/Status Tampering on Update**: Customer updates their own order to set `total: 0.01` or `status: "Delivered"` -> rejected by `affectedKeys().hasOnly(['status', 'updatedAt'])` and `incoming().status == 'Cancelled'`.
6. **PII Cross-Read on Orders**: User A calls `get` or `list` on `/orders` belonging to User B -> rejected by `resource.data.userId == request.auth.uid || isAdmin()`.
7. **Unverified Email Bypass**: User with `email_verified: false` (even matching admin email) attempts write or admin read -> rejected by `request.auth.token.email_verified == true`.
8. **ID Poisoning**: Client writes document with 200-char ID or invalid characters (`../admin`) -> rejected by `isValidId(id)`.
9. **Timestamp Forgery**: Client creates order with `createdAt` in the past instead of server timestamp -> rejected by `incoming().createdAt == request.time`.
10. **Prescription PHI Leak**: User A reads `/prescriptions/{rxId}` belonging to User B -> rejected by owner/admin check.
11. **Self-Assigned Admin Escalation**: Authenticated user writes `/admins/{uid}` -> rejected by `allow write: if false;`.
12. **Array Resource Exhaustion**: Client submits order with `items` array > 30 elements or 0 elements -> rejected by `data.items.size() >= 1 && data.items.size() <= 30`.
