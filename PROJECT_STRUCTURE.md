# Project Structure

This document describes every folder and key file in the **Shriharsh Xerox & Multi Services** codebase.

```text
.
├── .env.example                    # Template for required & optional environment variables
├── .gitignore
├── eslint.config.mjs               # ESLint config with @firebase/eslint-plugin-security-rules
├── firebase-applet-config.json     # Public Firebase web SDK configuration & Firestore DB ID
├── firebase-blueprint.json         # Firestore entity schemas & collection layout blueprint
├── firestore.rules                 # Cloud Firestore security & validation rules
├── index.html                      # Root HTML document (fonts, root mount, base meta tags)
├── metadata.json                   # Application metadata
├── package.json                    # Scripts (dev, build, preview, lint) and dependencies
├── security_spec.md                # Security design and rule verification specification
├── tsconfig.json                   # TypeScript compiler configuration
├── vite.config.ts                  # Vite 8 + React + Tailwind v4 configuration
└── src/
    ├── App.tsx                     # Root providers & router (/ , /services , /forms , /contact , /admin)
    ├── index.css                   # Tailwind CSS v4 import and typography utilities
    ├── main.tsx                    # React application entry point
    ├── assets/
    │   └── images/                 # Local hero & service category visual assets
    ├── components/
    │   ├── ContactEnquirySection.tsx   # Contact details, shop map, enquiry form (writes to Firestore)
    │   ├── FAQSection.tsx              # Dynamic FAQ accordion driven by WebsiteContentConfig
    │   ├── FloatingWhatsApp.tsx        # Floating bottom-right WhatsApp button
    │   ├── Footer.tsx                  # Site footer with NewsletterSignup, OperatingHours, and /admin link
    │   ├── Header.tsx                  # Sticky navigation bar with optional uploaded shop logo
    │   ├── LanguageSwitchBar.tsx       # Marathi / English toggle strip
    │   ├── NewsletterSignup.tsx        # Footer email subscription form (writes to /newsletterSubscribers)
    │   ├── OperatingHours.tsx          # Daily Monday–Sunday schedule with Today indicator
    │   ├── PublicAiAssistant.tsx       # Optional customer support chatbot backed by server Gemini proxy
    │   ├── PublicFormsSection.tsx      # Public renderer & file-upload submitter for active DynamicForms
    │   ├── ReviewsSection.tsx          # Local customer reviews section
    │   ├── SeoHead.tsx                 # Dynamic <title>, meta description/keywords, OG & JSON-LD injector
    │   ├── ServicePricingSection.tsx   # Published pricing table (displays only admin-configured rates)
    │   ├── ServiceStatusSection.tsx    # Application status tracker reading /serviceTracking/{ref}
    │   ├── ServicesExplorer.tsx        # Firestore query-filtered & category-filterable service catalog
    │   ├── ShopLocationMap.tsx         # Google Maps component with error/quota fallback UI
    │   ├── ShopSettingsModal.tsx       # Quick shop configuration modal (syncs to Firestore for admins)
    │   ├── SmartImage.tsx              # Resilient image wrapper with clean fallback
    │   ├── Testimonials.tsx            # Legacy Bhokardan testimonials view
    │   ├── TestimonialsSection.tsx     # Real-time Firestore-backed customer testimonials section (HomePage)
    │   └── admin/
    │       ├── AddTestimonialForm.tsx      # Admin form to add verified customer testimonials to Firestore
    │       ├── AdminActivityLogs.tsx       # Audit log search & filter table with IST timestamps
    │       ├── AdminAiAssistant.tsx        # Gemini AI business assistant inside Admin Dashboard
    │       ├── AdminBusinessInfoManager.tsx# Edit shop names, hours, phones, logo, photos, maps, socials
    │       ├── AdminCategoriesManager.tsx  # CRUD, ordering, image upload & toggle for categories
    │       ├── AdminContentManager.tsx     # Edit hero, banners, announcements, sections, footer & FAQs
    │       ├── AdminDailySummarySection.tsx# Daily business activity metrics & AI summary generator
    │       ├── AdminEnquiriesManager.tsx   # Manage enquiries, dynamic form submissions & newsletter list
    │       ├── AdminFormsBuilder.tsx       # Dynamic form builder (text, number, dropdown, date, file)
    │       ├── AdminOverview.tsx           # KPI dashboard cards, category/status charts & recent logs
    │       ├── AdminPriceManager.tsx       # Dedicated instant pricing manager
    │       ├── AdminSeoManager.tsx         # Dynamic page title, meta description & local SEO manager
    │       ├── AdminServicesManager.tsx    # Full Service CRUD, documents, instructions, image & toggles
    │       ├── AdminSettingsPanel.tsx      # Allowlist view, AI settings, DB seeding & Aadhaar toggle
    │       ├── AdminShared.tsx             # Toast alerts, delete confirmation dialog & status options
    │       ├── AdminStatusManager.tsx      # One-click availability status switcher
    │       ├── AdminTestimonialsManager.tsx# Manage, toggle & delete customer testimonials in Firestore
    │       └── SmartDateTimeWidget.tsx     # Live Asia/Kolkata clock, date (DD-MM-YYYY) & activity widget
    ├── config/
    │   ├── adminAllowlist.ts           # Enforces the two authorized admin emails from env or defaults
    │   ├── businessConfig.ts           # Default BusinessConfig shape (7-day hours, map, phone/WhatsApp)
    │   ├── defaultContent.ts           # Default bilingual WebsiteContentConfig values
    │   ├── defaultSeo.ts               # Default bilingual SeoMetaConfig page titles & meta descriptions
    │   └── gemini.ts                   # Centralized Gemini AI settings defaults & backend proxy helpers
    ├── context/
    │   ├── AuthContext.tsx             # Firebase Auth state, sessionStorage admin cache, Email/Google auth
    │   ├── BusinessConfigContext.tsx   # Merged live Firestore BusinessConfig + localStorage fallback
    │   ├── LanguageContext.tsx         # Bilingual language state (`mr` | `en`) & UI copy lookup
    │   └── SiteDataContext.tsx         # Real-time Firestore onSnapshot listeners (public + admin views)
    ├── data/
    │   ├── services.ts                 # Static fallback category & service definitions + image imports
    │   └── translations.ts             # Complete Marathi & English UI dictionary and default FAQ items
    ├── lib/
    │   ├── firebase.ts                 # Initializes Firebase App, Auth, Firestore (named DB), and Storage
    │   └── firestoreErrors.ts          # Structured Firestore error logger with current auth diagnostics
    ├── pages/
    │   ├── AdminDashboardPage.tsx      # Protected 12-item Admin console (desktop sidebar + mobile drawer)
    │   ├── AdminLoginPage.tsx          # Restricted Email/Password, Forgot Password & Google login portal
    │   ├── ContactPage.tsx             # /contact route with ContactPage JSON-LD schema
    │   ├── FormsPage.tsx               # /forms route hosting active dynamic customer enquiry forms
    │   ├── HomePage.tsx                # / landing page combining hero, quick actions, sections & forms
    │   ├── ServiceDetailPage.tsx       # /services/:slug page with documents, status, pricing & instructions
    │   └── ServicesPage.tsx            # /services directory page with CollectionPage JSON-LD schema
    ├── services/
    │   └── firestoreService.ts         # All Firestore reads/writes, Storage uploads, seeding & audit logging
    ├── types/
    │   └── index.ts                    # Shared TypeScript interfaces for Services, Forms, Enquiries & Config
    └── utils/
        └── serviceFormatters.ts        # Price formatter (respects unset rule), status labels & image fallback
```

---

## Architecture Highlights

- **Context Provider Hierarchy (`src/App.tsx`)**:
  `AuthProvider` → `LanguageProvider` → `SiteDataProvider` → `BusinessConfigProvider` → `BrowserRouter`.
  This ordering ensures `SiteDataProvider` knows immediately when an authorized, email-verified admin signs in so admin-only listeners attach automatically without exposing private data to public users.
- **Security Separation**:
  Public listeners query `categories`, `services`, and `forms` strictly with `where('active', '==', true)`, matching `firestore.rules`. Admin listeners read all documents (including inactive items, enquiries, submissions, subscribers, and logs) only when `isAuthorizedAdmin` is true.
