# Changelog

All notable changes and releases for **Shriharsh Xerox & Multi Services** are documented below based on implemented codebase milestones.

---

## [1.3.0] — Complete Firebase Admin Dashboard, Dynamic Forms, Operating Hours & Docs

### Added
- **Firebase Integration & Security**:
  - Added Cloud Firestore client setup (`src/lib/firebase.ts`, `firebase-applet-config.json`), structured error telemetry (`src/lib/firestoreErrors.ts`), schema blueprint (`firebase-blueprint.json`), and strict security rules (`firestore.rules`) with ESLint security rules verification.
  - Added two-account administrator allowlist enforcement across both frontend (`src/config/adminAllowlist.ts`) and Firestore Security Rules.
- **Protected Admin Portal (`/admin`)**:
  - `AdminLoginPage.tsx`: Email/Password authentication, Forgot Password email flow, email verification checks, Google Sign-In fallback, and zero public sign-up.
  - `AdminDashboardPage.tsx`: Responsive 12-item sidebar + mobile navigation drawer wrapping:
    - `AdminOverview.tsx` (6 KPI cards, category distribution chart, enquiry breakdown chart, recent logs)
    - `AdminServicesManager.tsx` (Full CRUD, image upload, documents checklist, instructions, pricing, status & visibility toggles)
    - `AdminCategoriesManager.tsx` (Category CRUD, ordering, image upload & visibility toggle)
    - `AdminFormsBuilder.tsx` (Dynamic form builder with `text`, `number`, `dropdown`, `date`, `file` fields, ordering, validation & active toggle)
    - `AdminPriceManager.tsx` (Dedicated instant price configuration for `unset`, `fixed`, `starting`, `free`, `contact`, `custom`)
    - `AdminStatusManager.tsx` (One-click availability switching across 5 states)
    - `AdminEnquiriesManager.tsx` (Unified management for Contact Enquiries, Dynamic Form Submissions & Newsletter Subscribers with reference tracking sync)
    - `AdminBusinessInfoManager.tsx` (Full shop details, Mon–Sun daily open/close times, logo upload, gallery images & map coordinates)
    - `AdminContentManager.tsx` (Hero, announcement strip, promotional banner, section titles, footer copy & FAQ editor)
    - `AdminActivityLogs.tsx` (Immutable audit log viewer with search and action filter)
    - `AdminSettingsPanel.tsx` (Firestore database seeding utility, allowlist info & Aadhaar compliance control)
- **Public Real-Time Sync & New Components**:
  - `SiteDataContext.tsx`: Real-time Firestore `onSnapshot` subscriptions for active services, categories, active dynamic forms, business configuration, and website content.
  - `PublicFormsSection.tsx` & `FormsPage.tsx` (`/forms`): Live customer intake form renderer with validated file upload (≤ 3 MB).
  - `OperatingHours.tsx`: Daily Monday–Sunday schedule with active "Today" indicator integrated into `Footer.tsx` and `ContactEnquirySection.tsx`.
  - `NewsletterSignup.tsx`: Footer email signup form persisting to `/newsletterSubscribers`.
- **Documentation Suite**:
  - Added `README.md`, `PROJECT_STRUCTURE.md`, `ADMIN_GUIDE.md`, `FIREBASE_SETUP.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `DEPLOYMENT_GUIDE.md`, and `CHANGELOG.md`.

### Changed
- Enforced admin-only pricing visibility in `ServicePricingSection.tsx`, `ServicesExplorer.tsx`, and `ServiceDetailPage.tsx` (`formatServicePrice` displays fees strictly when `priceMode !== 'unset'`).
- Updated `ContactEnquirySection.tsx` and `ServiceStatusSection.tsx` to persist enquiries and track application stages via Firestore (`/enquiries` and `/serviceTracking`).

---

## [1.2.0] — Quick Actions, Service Tracker, Pricing Table & Local Testimonials

### Added
- `Testimonials.tsx`: Local Bhokardan, Kothara, and Bhokarad client feedback section with area filtering.
- **Quick Actions Strip** (`HomePage.tsx`): Fast navigation links for `7/12 Lookup`, `PAN Card`, `Print Document`, `Online Forms`, and `Farmer Schemes`.
- `ServiceStatusSection.tsx`: Customer reference number lookup tracker (`Received`, `Docs Check`, `Submitted`, `Ready`).
- `ServicePricingSection.tsx`: Categorized service rate table component.

---

## [1.1.0] — Local SEO Schema & Google Maps Resilience

### Added
- `SeoHead.tsx`: Route-specific dynamic document titles, Open Graph tags, and JSON-LD structured data (`LocalBusiness`, `Service`, `CollectionPage`, `ContactPage`, `BreadcrumbList`, `FAQPage`).

### Fixed
- Enhanced `ShopLocationMap.tsx` error handling (`gmp-quota-exceeded` and script load failures) so the application renders cleanly even if the Google Maps JavaScript API fails or exceeds quota.

---

## [1.0.0] — Initial Bilingual Website Release

### Added
- Core bilingual (`mr` / `en`) showcase for Shriharsh Xerox & Multi Services (`Bhokarad, Kothara, Bhokardan, Jalna`) across Xerox, Government/Online Forms, Basic Aadhaar Guidance, Agriculture Schemes, and 7/12 Land Records.
- Initial `HomePage`, `ServicesPage`, `ServiceDetailPage`, `ContactPage`, `Header`, `Footer`, `FloatingWhatsApp`, and `ShopSettingsModal`.
