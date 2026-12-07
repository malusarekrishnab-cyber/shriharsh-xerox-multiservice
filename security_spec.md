# Firestore Security Specification — Shriharsh Xerox & Multi Services

## 1. Data Invariants
1. **Admin Allowlist & Verified Identity**: Administrative reads and writes across all operational collections (`services`, `categories`, `forms`, `formSubmissions`, `enquiries`, `testimonials`, `siteConfig`, `newsletterSubscribers`, `activity_logs`, `serviceTracking`) require `request.auth != null && request.auth.token.email_verified == true` and matching the authorized administrator allowlist (`malusarekrishnab@gmail.com`, `shriharshxerox.admin@gmail.com` synced from `.env`) or an existing `/admins/{uid}` document.
2. **Active-Only Public Visibility**: Unauthenticated visitors can `get`/`list` `/services`, `/categories`, `/forms`, and `/testimonials` only where `resource.data.active == true`. Inactive/draft items are accessible solely to verified admins.
3. **PII Isolation**: Customer phone numbers, emails, enquiry messages, form responses, and newsletter subscriber emails in `/enquiries`, `/formSubmissions`, and `/newsletterSubscribers` are write-once (`create` with `status == 'pending'` and `request.time` timestamps) for public visitors and readable/updatable/deletable strictly by verified admins. Public status lookup uses non-PII single-document `get` on `/serviceTracking/{trackingId}` without public `list`.
4. **Immutable Audit Trail**: `/activity_logs` permits `create` only for verified admins with `adminUid == request.auth.uid` and `createdAt == request.time`; updates and deletes are unconditionally denied.
5. **No Self-Service Admin Privilege Escalation**: `/admins/{uid}` forbids client writes (`allow write: if false`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Service Write**: Unauthenticated `create` on `/services/test-svc`.
2. **Spoofed Unverified Admin Email**: Authenticated user with `email: 'malusarekrishnab@gmail.com'` and `email_verified: false` reading `/enquiries`.
3. **Unauthorized Authenticated User Read**: Non-admin signed-in user (`other@example.com`, `email_verified: true`) listing `/enquiries` or `/newsletterSubscribers`.
4. **Shadow Field Injection on Enquiry**: Public `create` on `/enquiries/e1` with extra ghost key `isAdminApproved: true`.
5. **Pre-Completed Enquiry Status Bypass**: Public `create` on `/enquiries/e2` setting `status: 'completed'` instead of `'pending'`.
6. **Client-Spoofed Timestamp**: Writing `createdAt` or `updatedAt` != `request.time` on `/enquiries`, `/newsletterSubscribers`, or `/activity_logs`.
7. **ID Poisoning**: Creating `/enquiries/../../../etc/passwd` or 300-character ID string failing `isValidId()`.
8. **1MB String Exhaustion**: Public `create` on `/enquiries/e3` with 50,000-char `message` exceeding `.size() <= 2000`.
9. **Orphaned Form Submission**: Public `create` on `/formSubmissions/s1` referencing non-existent or inactive `formId`.
10. **Public Inactive Service Enumeration**: Public `list` on `/services` without `where('active', '==', true)` filter.
11. **Public Scraping of Tracking Records**: Public `list` query on `/serviceTracking` collection.
12. **Audit Log Tampering / Deletion**: Even a verified admin attempting `update` or `delete` on `/activity_logs/{logId}`.
