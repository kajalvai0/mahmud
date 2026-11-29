# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Primary Admin & Multi-Admin Integrity**: Only `rstsbd@gmail.com` (verified Google email) or an active, verified email listed in `/admins/{emailKey}` has administrative privileges. Non-admins cannot read, create, modify, or delete `/admins`.
2. **Public Catalog vs Admin Writes**: `products`, `slides`, `services`, `testimonials`, `blogPosts`, and `siteContent` are readable by storefront visitors, but mutations (`create`, `update`, `delete`) are strictly restricted to verified Admins with strict schema and timestamp validation.
3. **PII Isolation (`orders` and `quotations`)**: Customer PII (`customerEmail`, `customerPhone`, `shippingAddress`, `email`) is never exposed to other visitors or unauthenticated list queries. Only verified Admins or the verified authenticated owner (`userId == request.auth.uid`) can read `orders` or `quotations`.
4. **Atomic Tracking Mirror (`orderStatus`)**: Every `order` or `quotation` creation must atomically create a PII-free tracking status document at `/orderStatus/{trackingCode}` (`existsAfter`). `orderStatus` forbids `list` queries completely to prevent enumeration.
5. **Immutable Audit Logs (`inventoryLogs`)**: Only verified Admins can read or append `inventoryLogs`; updates and deletes are strictly forbidden.
6. **Temporal & Schema Integrity**: Every create validates `createdAt == request.time`, `updatedAt == request.time`, strict `hasAll`/`hasOnly` keys, and bounded `.size()` limits on all strings and lists.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Admin Spoof**: Sign-in token claims `email: "rstsbd@gmail.com"` with `email_verified: false` attempting to write `/products/p1`. -> **Expected: PERMISSION_DENIED**.
2. **Self-Assigned Admin Escalation**: Regular verified user attempting to create `/admins/attacker_gmail_com` with `{ role: "super_admin", active: true }`. -> **Expected: PERMISSION_DENIED**.
3. **Shadow Field Injection on Product**: Admin creating a product with an extra undocumented field `{ ..., hackedFlag: true }`. -> **Expected: PERMISSION_DENIED**.
4. **ID Poisoning**: Attempting to write `/products/` with a 200-character ID or invalid characters (`foo$bar`). -> **Expected: PERMISSION_DENIED**.
5. **Client Timestamp Forgery**: Creating a quotation with a backdated `createdAt` instead of `request.time`. -> **Expected: PERMISSION_DENIED**.
6. **PII Blanket Read / Scrape**: Unauthenticated or non-admin user attempting `list` or `get` on `/orders` or `/quotations`. -> **Expected: PERMISSION_DENIED**.
7. **OrderStatus Enumeration**: Unauthenticated user attempting `list` on `/orderStatus`. -> **Expected: PERMISSION_DENIED**.
8. **Order Status Bypass on Create**: Customer creating an order with `status: "completed"` instead of `"pending"`. -> **Expected: PERMISSION_DENIED**.
9. **Orphaned Order Without Tracking Mirror**: Creating `/orders/{id}` without atomically creating `/orderStatus/{trackingCode}` (`existsAfter` check). -> **Expected: PERMISSION_DENIED**.
10. **Array Type Poisoning on Order**: Creating an order with `items: ["not-an-object"]` or `items: []`. -> **Expected: PERMISSION_DENIED**.
11. **Inventory Log Tampering**: Even an admin attempting to `update` or `delete` an existing `/inventoryLogs/{logId}`. -> **Expected: PERMISSION_DENIED**.
12. **Resource Exhaustion (1MB String)**: Attempting to submit a quotation with `message` exceeding `3000` chars. -> **Expected: PERMISSION_DENIED**.
