# Database Schema (Cloud Firestore)

This document details the Cloud Firestore database architecture, collections, document fields, entity relationships, query patterns, and security rules implemented for **Shriharsh Xerox & Multi Services**.

The schema is derived directly from:
- **Database Initialization**: `src/lib/firebase.ts` (connects via `getFirestore(app, firebaseConfig.firestoreDatabaseId)` configured in `firebase-applet-config.json`)
- **Named Firestore Database ID**: `ai-studio-shriharshxeroxmu-119341f4-3bd7-47dd-a98f-a270fc13ad55`
- **Schema Blueprint**: `firebase-blueprint.json`
- **TypeScript Domain Models**: `src/types/index.ts`
- **Data Access & Real-Time Subscriptions**: `src/services/firestoreService.ts` and `src/context/SiteDataContext.tsx`
- **Security Rules**: `firestore.rules`

---

## Collections Overview

| Path | Document ID Pattern | Purpose | Public Access | Admin Access |
| :--- | :--- | :--- | :--- | :--- |
| `/categories/{categoryId}` | `^[a-zA-Z0-9_\-]+$` | Service category groupings | `get` / `list` where `active == true` | Full CRUD |
| `/services/{serviceId}` | `^[a-zA-Z0-9_\-]+$` | Catalog services, documents, statuses & pricing | `get` / `list` where `active == true` | Full CRUD |
| `/forms/{formId}` | `^[a-zA-Z0-9_\-]+$` | Admin-created dynamic customer forms | `get` / `list` where `active == true` | Full CRUD |
| `/formSubmissions/{submissionId}` | `sub-<timestamp>-<rand>` | Submitted customer form responses | `create` only (`status == 'pending'` for active forms) | `get`, `list`, `update` (`status`/`updatedAt`), `delete` |
| `/enquiries/{enquiryId}` | `enq-<suffix>-<rand>` | General customer contact enquiries | `create` only (`status == 'pending'`) | `get`, `list`, `update` (`status`/`updatedAt`), `delete` |
| `/serviceTracking/{trackingId}` | Uppercase ref (e.g. `ENQ-123456`) | Non-PII public reference status lookup | Single-doc `get` by ID; `create` (`stage == 'received'`) | Full CRUD |
| `/siteConfig/business` | Fixed doc ID: `business` | Shop identity, daily hours, maps & images | `get` | `create`, `update` (delete blocked) |
| `/siteConfig/content` | Fixed doc ID: `content` | Hero copy, banners, announcements & FAQs | `get` | `create`, `update` (delete blocked) |
| `/siteConfig/ai` | Fixed doc ID: `ai` | Gemini AI feature toggles, model choice & daily caps | `get` | `create`, `update` (delete blocked) |
| `/siteConfig/seo` | Fixed doc ID: `seo` | Dynamic SEO page titles, descriptions & keywords | `get` | `create`, `update` (delete blocked) |
| `/newsletterSubscribers/{subId}` | `sub-<email>-<suffix>` | Footer newsletter email subscribers | `create` only | `get`, `list`, `delete` (update blocked) |
| `/testimonials/{testimonialId}` | `^[a-zA-Z0-9_\-]+$` | Admin-curated customer testimonials & ratings | `get` / `list` where `active == true` | Full CRUD |
| `/activity_logs/{logId}` | `log-<timestamp>-<rand>` | Immutable admin operation audit trail | None | `get`, `list`, `create` (update/delete blocked) |
| `/admins/{uid}` | Firebase Auth UID | Optional UID-based admin role lookup | Own document `get` only | `list` / client `write` blocked (Console-managed) |

> **Shared Document ID Validation**: All collection document IDs checked by `isValidId(id)` in `firestore.rules` must be strings of 2–128 characters matching `^[a-zA-Z0-9_\-]+$`.
> **Shared Bilingual Map (`BilingualText`)**: All `{ mr, en }` objects enforced by `isBilingualMap(val, maxLen)` require **exactly** the keys `mr` and `en` (both strings within `maxLen`).

---

## Collection & Document Field Specifications

### 1. `/categories/{categoryId}`
Groups services in the public catalog and admin dashboard (`ServiceCategory`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `number` | `string` | Yes | Display prefix (e.g. `"01"`), 1–10 chars |
| `name` | `map { mr, en }` | Yes | Bilingual title, ≤ 160 chars per language |
| `shortDesc` | `map { mr, en }` | Yes | Bilingual short description, ≤ 400 chars per language |
| `image` | `string` | No | Image URL or inline data URI, ≤ 150,000 chars |
| `imageAlt` | `map { mr, en }` | No | Bilingual alt text, ≤ 250 chars per language |
| `active` | `boolean` | Yes | Controls public visibility (`where('active', '==', true)`) |
| `order` | `number` | Yes | Sort weight (`0`–`1000`) |
| `createdAt` | `timestamp` | Yes | Server timestamp (`request.time`), immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp (`request.time`) |

---

### 2. `/services/{serviceId}`
Stores every printing, photocopy, land-record, or government portal assistance service (`ServiceItem`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `slug` | `string` | Yes | `^[a-z0-9\-]+$`, 2–120 chars; used for `/services/:slug` route |
| `categoryId` | `string` | Yes | References `/categories/{categoryId}` |
| `name` | `map { mr, en }` | Yes | ≤ 180 chars per language |
| `summary` | `map { mr, en }` | Yes | ≤ 400 chars per language |
| `details` | `map { mr, en }` | Yes | ≤ 2,500 chars per language |
| `processingInstructions` | `map { mr, en }` | No | ≤ 2,000 chars per language |
| `documentsRequired` | `list<map { mr, en }>` | Yes | Max 20 items; ≤ 250 chars per language |
| `keywords` | `list<string>` | Yes | Max 25 items; ≤ 60 chars per keyword |
| `searchTokens` | `list<string>` | No | Max 80 normalized tokens (words & prefixes) indexed for Firestore `array-contains-any` query search |
| `imageUrl` | `string` | No | Storage URL or small inline image, ≤ 150,000 chars |
| `featured` | `boolean` | Yes | Highlights service in homepage/featured sections |
| `active` | `boolean` | Yes | Only `true` services are publicly queried/shown |
| `availabilityStatus` | `string (enum)` | Yes | `'available' \| 'unavailable' \| 'temporarily-closed' \| 'coming-soon' \| 'on-hold'` |
| `priceMode` | `string (enum)` | Yes | `'unset' \| 'fixed' \| 'starting' \| 'free' \| 'contact' \| 'custom'`. Public UI hides pricing whenever `priceMode == 'unset'`. |
| `priceAmount` | `number` | No | `0`–`1,000,000` (used for `fixed` / `starting`) |
| `priceLabel` | `string` | No | Custom display text, ≤ 120 chars |
| `requiresOfficialAuthorization` | `boolean` | No | Flags services requiring center/government portal authorization |
| `authorizationNote` | `map { mr, en }` | No | ≤ 400 chars per language |
| `createdAt` | `timestamp` | Yes | Server timestamp, immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 3. `/forms/{formId}`
Admin-configured dynamic customer intake forms (`DynamicForm`) rendered on `/forms`.

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `title` | `map { mr, en }` | Yes | ≤ 180 chars per language |
| `description` | `map { mr, en }` | Yes | ≤ 800 chars per language |
| `active` | `boolean` | Yes | Only active forms are exposed publicly and accept submissions |
| `linkedServiceId` | `string` | No | Optional reference to `/services/{serviceId}`, ≤ 100 chars |
| `fields` | `list<map>` | Yes | Max 30 fields. Each field contains `id`, `label: { mr, en }`, `type: 'text' \| 'number' \| 'dropdown' \| 'date' \| 'file'`, `required: boolean`, optional `options: string[]` (max 20), and `order: number`. |
| `createdAt` | `timestamp` | Yes | Server timestamp, immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 4. `/formSubmissions/{submissionId}`
Customer responses submitted through an active dynamic form (`FormSubmissionRecord`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `formId` | `string` | Yes | Must match an existing `/forms/{formId}` document where `active == true` |
| `formTitle` | `string` | Yes | 1–200 chars |
| `customerName` | `string` | Yes | 1–120 chars |
| `customerPhone` | `string` | Yes | 8–25 chars |
| `responses` | `list<map>` | Yes | Max 30 items (`{ fieldId, label, value, fileUrl?, fileName? }`). Uploaded files use Firebase Storage (`submissions/`, JPG/PNG/WebP/PDF ≤ 3 MB). |
| `status` | `string (enum)` | Yes | `'pending' \| 'in-progress' \| 'completed'` (enforced `'pending'` on create) |
| `createdAt` | `timestamp` | Yes | Server timestamp, immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 5. `/enquiries/{enquiryId}`
Customer service enquiries submitted from the homepage/contact forms (`EnquirySubmission`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `referenceNumber` | `string` | Yes | `^[A-Z0-9\-]+$`, 3–40 chars (e.g. `ENQ-123456`) |
| `name` | `string` | Yes | 1–120 chars |
| `phone` | `string` | Yes | 8–25 chars |
| `village` | `string` | No | ≤ 120 chars |
| `serviceName` | `string` | Yes | 1–160 chars |
| `message` | `string` | No | ≤ 2,000 chars |
| `status` | `string (enum)` | Yes | `'pending' \| 'in-progress' \| 'completed'` (enforced `'pending'` on create) |
| `createdAt` | `timestamp` | Yes | Server timestamp, immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 6. `/serviceTracking/{trackingId}`
Non-PII public lookup collection queried strictly by exact reference ID (`doc(db, 'serviceTracking', refNum)`). Deliberately excludes phone numbers, Aadhaar numbers, and full personal details.

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `referenceNumber` | `string` | Yes | `^[A-Z0-9\-]+$`, 3–40 chars (matches `trackingId`) |
| `applicantLabel` | `string` | Yes | Masked/first-name label, 1–120 chars |
| `serviceName` | `map { mr, en }` | Yes | ≤ 180 chars per language |
| `stage` | `string (enum)` | Yes | `'received' \| 'document-check' \| 'portal-submitted' \| 'ready-for-pickup'` (public create restricted to `'received'`) |
| `remarks` | `map { mr, en }` | Yes | ≤ 500 chars per language |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 7. `/siteConfig/{docId}`
Two fixed singleton documents power real-time shop settings and CMS copy (`SiteDataContext.tsx`).

#### Document A: `/siteConfig/business` (`BusinessConfig`)
| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `marathiName` | `string` | Yes | 1–160 chars |
| `englishName` | `string` | Yes | 1–160 chars |
| `description` | `map { mr, en }` | No | ≤ 1,000 chars per language |
| `address` | `map { mr, en }` | Yes | ≤ 400 chars per language |
| `phone` | `string` | No | ≤ 40 chars |
| `whatsappNumber` | `string` | No | ≤ 40 chars |
| `email` | `string` | No | ≤ 160 chars |
| `logoUrl` | `string` | No | ≤ 150,000 chars |
| `shopImages` | `list<string>` | No | Max 10 entries |
| `googleMapsLink` | `string` | No | ≤ 1,000 chars |
| `aadhaarAuthorized` | `boolean` | No | Indicates authorized status banner display |
| `openingHoursPlaceholderNote` | `map { mr, en }` | No | ≤ 400 chars per language |
| `openingHours` | `list<map>` | Yes | Max 10 entries (`{ day: {mr, en}, hours: {mr, en}, openTime?, closeTime?, isClosed? }`) |
| `mapLocation` | `map` | No | `{ placeQuery, label: {mr, en}, lat, lng }` |
| `socialLinks` | `map` | No | `{ facebook, instagram, youtube }` |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

#### Document B: `/siteConfig/content` (`WebsiteContentConfig`)
| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `heroTitle` | `map { mr, en }` | Yes | ≤ 250 chars per language |
| `heroSubtitle` | `map { mr, en }` | Yes | ≤ 800 chars per language |
| `heroBannerUrl` | `string` | No | ≤ 150,000 chars |
| `aboutTitle` | `map { mr, en }` | Yes | ≤ 250 chars per language |
| `aboutSubtitle` | `map { mr, en }` | No | ≤ 1,200 chars per language |
| `servicesSectionTitle` | `map { mr, en }` | No | ≤ 250 chars per language |
| `servicesSectionSubtitle` | `map { mr, en }` | No | ≤ 600 chars per language |
| `contactSectionTitle` | `map { mr, en }` | No | ≤ 250 chars per language |
| `contactSectionSubtitle` | `map { mr, en }` | No | ≤ 600 chars per language |
| `footerTagline` | `map { mr, en }` | Yes | ≤ 500 chars per language |
| `footerDisclaimer` | `map { mr, en }` | No | ≤ 600 chars per language |
| `announcement` | `map` | No | `{ enabled: boolean, text: { mr, en } }` |
| `promotionalBanner` | `map` | No | `{ enabled: boolean, title: { mr, en }, description: { mr, en } }` |
| `faqItems` | `list<map>` | Yes | Max 30 items (`{ id, question: {mr, en}, answer: {mr, en} }`) |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

#### Document C: `/siteConfig/ai` (`AiSettingsConfig`)
Stores non-secret AI settings only (API keys are never persisted in Firestore or client state).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | Yes | Master switch for Gemini AI endpoints & dashboard tools |
| `publicChatbotEnabled` | `boolean` | Yes | Controls visibility of public customer support assistant |
| `model` | `string (enum)` | Yes | `'gemini-4-hydrogen' \| 'gemini-3.1-flash-lite'` |
| `adminDailyLimit` | `number` | Yes | Daily admin AI request cap (`1`–`5000`) |
| `publicDailyLimit` | `number` | Yes | Daily public AI chat cap (`1`–`5000`) |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

#### Document D: `/siteConfig/seo` (`SeoMetaConfig`)
Stores dynamic SEO page titles, meta descriptions, and local keywords managed in the Admin Dashboard.

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `siteName` | `map { mr, en }` | Yes | OpenGraph site name, ≤ 160 chars per language |
| `metaKeywords` | `string` | No | Comma-separated local search keywords, ≤ 600 chars |
| `serviceDetailSuffix` | `map { mr, en }` | No | Page title suffix for `/services/:slug`, ≤ 160 chars per language |
| `pages` | `map` | Yes | Keys `home`, `services`, `forms`, `contact`, each containing `title: {mr, en}` (≤ 200) and `description: {mr, en}` (≤ 450) |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

### 8. `/newsletterSubscribers/{subId}`
Footer email subscription records (`NewsletterSubscriberRecord`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `email` | `string` | Yes | Normalized lowercase email, 5–180 chars, regex `^[^@\s]+@[^@\s]+\.[^@\s]+$` |
| `language` | `string (enum)` | Yes | `'mr' \| 'en'` |
| `createdAt` | `timestamp` | Yes | Server timestamp |

---

### 9. `/activity_logs/{logId}`
Immutable audit log tracking admin actions (`ActivityLogRecord`).

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `action` | `string` | Yes | 2–60 chars (e.g. `service-created`, `price-changed`, `status-changed`, `form-created`, `enquiry-updated`, `content-updated`, `business-updated`) |
| `summary` | `string` | Yes | 1–500 chars |
| `adminEmail` | `string` | Yes | 5–180 chars; must equal `request.auth.token.email` |
| `adminUid` | `string` | Yes | 1–128 chars; must equal `request.auth.uid` |
| `targetId` | `string` | No | Optional related document ID, ≤ 128 chars |
| `createdAt` | `timestamp` | Yes | Server timestamp |

---

### 10. `/admins/{uid}`
Optional UID-keyed admin allowlist documents (`AdminAllowlistDoc` in `firebase-blueprint.json`). Managed server-side / in Firebase Console; never writable from client SDKs.

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `email` | `string` | Yes | 5–180 chars |
| `role` | `string (enum)` | Yes | `'admin'` |
| `createdAt` | `timestamp` | Yes | Creation timestamp |

---

### 11. `/testimonials/{testimonialId}`
Admin-managed customer testimonials and star ratings (`TestimonialRecord`) published to the homepage `Testimonials` section.

| Field | Type | Required | Constraints / Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | `^[a-zA-Z0-9_\-]+$`, 2–128 chars |
| `customerName` | `string` | Yes | 1–120 chars |
| `feedback` | `string` | Yes | 3–1,500 chars |
| `rating` | `number` | Yes | Star rating between `1` and `5` |
| `areaId` | `string (enum)` | No | `'kothara' \| 'bhokarad' \| 'bhokardan'` |
| `role` | `string` | No | Customer occupation/role, ≤ 100 chars |
| `location` | `string` | No | Village/locality display label, ≤ 160 chars |
| `serviceUsed` | `string` | No | Related service name, ≤ 160 chars |
| `active` | `boolean` | Yes | Controls public visibility (`where('active', '==', true)`) |
| `createdAt` | `timestamp` | Yes | Server timestamp, immutable after create |
| `updatedAt` | `timestamp` | Yes | Server timestamp |

---

## Relationships & Real-Time Query Patterns

```text
/categories/{categoryId} <--- (1:N via categoryId) --- /services/{serviceId}
                                                            ^
                                                            | (optional linkedServiceId)
/forms/{formId} <--------- (1:N via formId) ---------- /formSubmissions/{submissionId}

/enquiries/{enquiryId} <--- (1:1 via referenceNumber) ---> /serviceTracking/{trackingId}
```

### Key Relationships
1. **Categories -> Services (`1:N`)**: Each `/services/{serviceId}` document stores `categoryId` referencing `/categories/{categoryId}`.
2. **Services -> Dynamic Forms (`1:N`, optional)**: `/forms/{formId}` optionally stores `linkedServiceId` to associate a custom intake form with a catalog service.
3. **Forms -> Form Submissions (`1:N`, rule-enforced)**: `/formSubmissions/{submissionId}` stores `formId`. `firestore.rules` verifies via `exists()` and `get()` that `/forms/$(incoming().formId)` exists and has `active == true` at submission time.
4. **Enquiries <-> Service Tracking (`1:1`, PII isolation)**: When `submitPublicEnquiry()` creates an `/enquiries/{enquiryId}` document, it generates a tracking code (e.g. `ENQ-XXXXXX`) and writes a companion non-PII record at `/serviceTracking/{referenceNumber}` containing only a first-name `applicantLabel`, `serviceName`, `stage`, and `remarks`. Public status checks read `/serviceTracking/{refNum}` directly without exposing `/enquiries`.

### Subscription Patterns (`src/context/SiteDataContext.tsx`)
- **Public Visitors**: Attach `onSnapshot` listeners strictly with `where('active', '==', true)` on `categories`, `services`, `forms`, and `testimonials`, plus document listeners on `siteConfig/business`, `siteConfig/content`, `siteConfig/ai`, and `siteConfig/seo`. Homepage search executes `getDocs` queries on `/services` using `where('active', '==', true)` + `where('searchTokens', 'array-contains-any', terms)`.
- **Verified Admins**: Only attached when `authReady && isAuthorizedAdmin` is true; opens full collection listeners for `categories`, `services`, `forms`, `testimonials` (`orderBy('createdAt', 'desc')`), `enquiries` (`orderBy('createdAt', 'desc')`), `formSubmissions` (`orderBy('createdAt', 'desc')`), `newsletterSubscribers` (`orderBy('createdAt', 'desc')`), and `activity_logs` (`orderBy('createdAt', 'desc')`).

---

## Security Permissions & Validation Rules (`firestore.rules`)

### Admin Verification (`isAdmin()`)
All privileged operations require:
1. Authenticated session with a **verified email** (`request.auth != null && request.auth.token.email_verified == true`).
2. Identity matching **either**:
   - One of the two authorized administrator emails configured in `firestore.rules` (`malusarekrishnab@gmail.com` or `shriharshxerox.admin@gmail.com`), **or**
   - An existing document at `/admins/$(request.auth.uid)`.

### Access Control & Enforcement Matrix

- **Default Deny Catch-All**: `match /{document=**} { allow read, write: if false; }` blocks all unlisted paths.
- **Strict Field & Schema Validation**: Every write checks exact allowed keys (`hasAll` / `hasOnly`), field types, string lengths, enum membership, and array caps (e.g. `documentsRequired.size() <= 20`, `keywords.size() <= 25`, `fields.size() <= 30`, `openingHours.size() <= 10`, `shopImages.size() <= 10`, `faqItems.size() <= 30`, and `<= 150,000` char caps on image strings).
- **Server-Time & Immutability Guarantees**:
  - Creates on timestamped collections require `incoming().createdAt == request.time` and `incoming().updatedAt == request.time`.
  - Updates preserve `incoming().createdAt == existing().createdAt` and advance `incoming().updatedAt == request.time`.
- **Restricted Partial Updates**:
  - Admin updates to `/enquiries/{enquiryId}` and `/formSubmissions/{submissionId}` are limited strictly to `['status', 'updatedAt']` (`diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt'])`), preventing accidental alteration of customer-submitted records.
- **Append-Only & Write-Protected Collections**:
  - `/activity_logs/{logId}` enforces `incoming().adminUid == request.auth.uid` and `incoming().adminEmail == request.auth.token.email`, with `allow update, delete: if false;`.
  - `/newsletterSubscribers/{subId}` disallows public `get`/`list` and blocks `update` (`allow update: if false;`).
  - `/siteConfig/{docId}` blocks deletion (`allow delete: if false;`).
  - `/admins/{uid}` allows `get` only when `request.auth.uid == uid`, and blocks all `list` and client `write` operations.
- **PII Protection**: Public `list` on `/enquiries`, `/formSubmissions`, `/serviceTracking`, `/newsletterSubscribers`, `/activity_logs`, and `/admins` is completely denied. Public status lookup on `/serviceTracking/{trackingId}` permits single-document `get` only.
