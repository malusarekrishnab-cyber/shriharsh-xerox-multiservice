# Backend & Client Service API Documentation

## Architecture Note

This project runs a **full-stack Express + Vite application (`server.ts`) backed by Firebase** (Cloud Firestore, Firebase Authentication, Firebase Storage) and server-side **Google Gemini AI (`@google/genai`)**.

- **Firebase Operations**: Client CRUD, enquiries, and real-time listeners execute through typed functions in `src/services/firestoreService.ts` and `src/context/AuthContext.tsx`, enforced server-side by `firestore.rules`.
- **Gemini AI Operations**: All Gemini API calls run exclusively server-side inside `server.ts` under `/api/gemini/*` (via `src/services/geminiClientService.ts`). Admin endpoints cryptographically verify the Firebase Auth ID token (`Authorization: Bearer <idToken>`) against Google public certificates and the administrator email allowlist.

---

## 1. Authentication API (`src/context/AuthContext.tsx`)

Accessible via the `useAuth()` hook inside `<AuthProvider>`.

| Method | Signature | Auth Requirement | Behavior |
| :--- | :--- | :--- | :--- |
| `loginWithEmailPassword` | `(email: string, password: string) => Promise<boolean>` | Public caller | Checks `isAllowlistedAdminEmail(email)`, signs in via `signInWithEmailAndPassword`, signs out unauthorized users, and logs `'login'` to `/activity_logs` if `emailVerified`. |
| `loginWithGoogle` | `() => Promise<boolean>` | Public caller | Opens `GoogleAuthProvider` popup (`select_account`), signs out non-allowlisted accounts immediately, and logs `'login'` on success. |
| `sendPasswordReset` | `(email: string) => Promise<void>` | Allowlisted email | Sends Firebase password reset link via `sendPasswordResetEmail` strictly for allowlisted emails. Throws an error for unauthorized emails. |
| `resendVerification` | `() => Promise<void>` | Signed-in unverified user | Sends verification email to `auth.currentUser`. |
| `logout` | `() => Promise<void>` | Signed-in user | Signs out via Firebase `signOut(auth)`. |

### Session State Properties
- `user`: `User | null`
- `authReady`: `boolean`
- `isAuthorizedAdmin`: `boolean` (`Boolean(user && user.emailVerified && isAllowlistedAdminEmail(user.email))`)
- `needsEmailVerification`: `boolean`
- `authError`: `string`

---

## 2. Public Write & Lookup Endpoints (`src/services/firestoreService.ts`)

### `submitPublicEnquiry(input)`
- **Firestore Writes**:
  1. Creates `/enquiries/{enqId}` with generated `referenceNumber` (`ENQ-XXXXXX`), sanitized fields, `status: 'pending'`, and `serverTimestamp()`.
  2. Creates matching non-PII lookup record `/serviceTracking/{ENQ-XXXXXX}` with first-name `applicantLabel` and `stage: 'received'`.
- **Auth**: Public (validated by `isValidEnquiry` & `isValidServiceTracking` in `firestore.rules`).
- **Response**: `Promise<{ id: string; referenceNumber: string }>`

### `submitDynamicForm(input)`
- **Firestore Write**: Creates `/formSubmissions/{subId}` referencing an existing, active `/forms/{formId}` with `status: 'pending'`.
- **Auth**: Public (Firestore rule verifies referenced form exists and `active == true`).
- **Response**: `Promise<string>` (returns `submissionId`).

### `fetchServiceTrackingByRef(referenceNumber)`
- **Firestore Read**: `GET /serviceTracking/{REF}` (uppercase alphanumeric/hyphen).
- **Auth**: Public single-document `get` (collection `list` is Admin-only).
- **Response**: `Promise<DocumentData | null>`

### `subscribeNewsletter(email, language)`
- **Firestore Write**: Creates `/newsletterSubscribers/{subId}` (`language` in `['mr', 'en']`, regex-validated `email`).
- **Auth**: Public create; read/list/delete Admin-only.
- **Response**: `Promise<void>`

### `searchActiveServicesInFirestore(searchText, categoryId?)`
- **Firestore Query**: Queries `/services` with `where('active', '==', true)` and `where('searchTokens', 'array-contains-any', queryTerms)` (with `keywords` & single-clause fallback), then filters by category and full-text term matching.
- **Auth**: Public `list` (rules require `active == true`).
- **Response**: `Promise<{ items: ServiceItem[]; source: 'firestore' | 'unseeded' }>`

### `uploadValidatedAsset(file, folder)`
- **Folders**: `'services' | 'branding' | 'submissions'`
- **Validation**:
  - `submissions`: Accepts `image/jpeg`, `image/png`, `image/webp`, `application/pdf` (≤ 3 MB).
  - `services` / `branding`: Accepts `image/jpeg`, `image/png`, `image/webp` (≤ 3 MB).
- **Response**: `Promise<string>` (Firebase Storage download URL, or inline Data URL for small `<100 KB` admin images if Storage bucket rules are not initialized).

---

## 3. Admin CRUD APIs (`src/services/firestoreService.ts`)

All admin mutations require `isAdmin()` in `firestore.rules` (verified Firebase ID token with allowlisted email) and automatically append an audit entry via `logAdminActivity(action, summary, targetId?)`.

| Function | Collection / Doc | Description |
| :--- | :--- | :--- |
| `seedInitialFirestoreData()` | `siteConfig`, `categories`, `services` | Batch-seeds initial bilingual shop catalog if Firestore is empty (`{ seeded: boolean }`). |
| `saveCategory(category, isNew)` | `/categories/{id}` | Creates or updates a category and logs `category-created` / `category-updated`. |
| `deleteCategory(categoryId)` | `/categories/{id}` | Deletes a category and logs `category-deleted`. |
| `saveService(service, isNew)` | `/services/{id}` | Creates or updates full service record and logs `service-created` / `service-updated`. |
| `deleteService(serviceId, name?)` | `/services/{id}` | Deletes service and logs `service-deleted`. |
| `updateServiceStatus(service, status)` | `/services/{id}` | Sets `availabilityStatus` (`available`, `unavailable`, `temporarily-closed`, `coming-soon`, `on-hold`) and logs `status-changed`. |
| `updateServicePrice(service, mode, amount, label)` | `/services/{id}` | Updates `priceMode`, `priceAmount`, `priceLabel` and logs `price-changed`. |
| `saveDynamicForm(form, isNew)` | `/forms/{id}` | Saves dynamic form definition + ordered fields and logs `form-created` / `form-updated`. |
| `deleteDynamicForm(formId, title?)` | `/forms/{id}` | Deletes dynamic form and logs `form-deleted`. |
| `updateEnquiryStatus(enquiryId, status)` | `/enquiries/{id}` | Updates status (`pending`, `in-progress`, `completed`) and logs `enquiry-updated`. |
| `updateFormSubmissionStatus(id, status)` | `/formSubmissions/{id}` | Updates submission status and logs `form-submission-updated`. |
| `upsertServiceTracking(input)` | `/serviceTracking/{ref}` | Creates or updates tracking stage & bilingual remarks for a reference number. |
| `deleteEnquiry(enquiryId)` | `/enquiries/{id}` | Deletes an enquiry and logs `enquiry-deleted`. |
| `deleteNewsletterSubscriber(id)` | `/newsletterSubscribers/{id}` | Removes subscriber and logs `newsletter-deleted`. |
| `saveTestimonial(input, isNew)` | `/testimonials/{id}` | Creates or updates a customer testimonial (`customerName`, `feedback`, `rating`, `active`, optional metadata) and logs `testimonial-created` / `testimonial-updated`. |
| `deleteTestimonial(id, name?)` | `/testimonials/{id}` | Deletes a testimonial and logs `testimonial-deleted`. |
| `saveBusinessConfigToFirestore(config)` | `/siteConfig/business` | Updates shop profile, daily hours, logo, gallery, maps & socials; logs `business-updated`. |
| `saveWebsiteContentToFirestore(content)` | `/siteConfig/content` | Updates hero, banners, section headings, footer copy & FAQs; logs `content-updated`. |
| `saveSeoConfigToFirestore(seo)` | `/siteConfig/seo` | Updates dynamic page `<title>`, `<meta name="description">`, and local keywords; logs `seo-updated`. |
| `saveAiConfigToFirestore(config)` | `/siteConfig/ai` | Updates non-secret Gemini AI enabled toggles, model selection, and daily request limits; logs `ai-config-updated`. |

---

## 4. Express Gemini AI Endpoints (`server.ts`)

| Endpoint | Method | Auth Requirement | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/gemini/status` | `GET` | Public | Returns non-secret availability `{ enabled, publicChatbotEnabled, keyConfigured, model }`. |
| `/api/gemini/public/chat` | `POST` | Public (IP rate-limited: 10 req/min & daily cap) | Grounded customer support chat using active catalog services, configured prices, required documents, and business info. |
| `/api/gemini/admin/telemetry` | `GET` | Admin Bearer ID Token | Returns API connection status, masked key presence, latest error info, and daily/total request counters. |
| `/api/gemini/admin/sync-config` | `POST` | Admin Bearer ID Token | Immediately refreshes server-side cached AI settings after Admin Settings updates. |
| `/api/gemini/admin/test` | `POST` | Admin Bearer ID Token | Verifies live connectivity to the configured Gemini model (`gemini-4-hydrogen` / `gemini-3.1-flash-lite`). |
| `/api/gemini/admin/daily-summary` | `POST` | Admin Bearer ID Token (25 req/min & daily cap) | Generates English, Marathi, or bilingual daily business summary from authorized dashboard metrics. |
| `/api/gemini/admin/assist` | `POST` | Admin Bearer ID Token (25 req/min & daily cap) | Runs Admin Business Assistant tasks (enquiry summaries, service descriptions, customer reply drafts, announcements, catalog planning, Q&A). |

---

## 5. Error Handling Contract (`src/lib/firestoreErrors.ts` & `src/config/gemini.ts`)

- **Firestore Errors**: Operations wrap rejections through `handleFirestoreError(error, operationType, path)`, logging structured JSON context (`FirestoreErrorInfo`) without exposing tokens or passwords.
- **Gemini AI Errors**: Backend endpoints return structured HTTP status codes (`401`/`403` auth or disabled, `429` rate limit / `QUOTA_EXCEEDED` / `DAILY_LIMIT_REACHED`, `503` unconfigured, `502` upstream error) parsed by `parseGeminiApiError()`.

