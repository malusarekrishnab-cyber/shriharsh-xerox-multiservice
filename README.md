# Shriharsh Xerox & Multi Services (श्रीहर्ष झेरॉक्स & मल्टीसर्व्हिसेस)

Bilingual (**Marathi-first / English**) Progressive Web App (PWA), digital citizen service portal, and Firebase + Gemini AI Admin Console for **Shriharsh Xerox & Multi Services**, located at **Bhokarad, Kothara, Taluka Bhokardan, District Jalna, Maharashtra, India**.

---

## Project Overview

This application serves two primary groups cleanly without any customer login friction:
1. **Citizens, Students & Farmers** — Direct access to the homepage to browse 8 digital service categories, check required document checklists, view admin-published rates, read shop notices and operating hours, submit enquiries or custom online forms, check application progress, view customer testimonials, and get help from the floating **AI Service Chat** assistant.
2. **Authorized Shop Administrators** — Protected `/admin/login` (accessible via the top-right `⋮` menu) and `/admin/dashboard` backed by a strict two-account Firebase Auth allowlist, Firestore Security Rules, and server-side RS256 token verification.

---

## Key Features

### Public Website (`/`, `/services`, `/services/:slug`, `/forms`, `/about`, `/contact`, `/privacy-policy`)
- **No Customer Login**: Visitors open directly onto the homepage and browse all public services freely.
- **8 Organized Service Categories**:
  1. झेरॉक्स व प्रिंटिंग (Xerox & Printing)
  2. ऑनलाइन फॉर्म (Online Forms)
  3. शासकीय सेवा (Government Services)
  4. आधार संबंधित सेवा (Aadhaar Services)
  5. कृषी सेवा (Agriculture Services)
  6. जमीन नोंदी (Land Records — 7/12 & 8A)
  7. प्रमाणपत्र सेवा (Certificate Services)
  8. इतर सेवा (Other Digital Services)
- **Full-Text Search & Filtering**: Debounced Firestore `searchTokens` / `keywords` filtering with resilient local fallback.
- **Notice Board & Live Shop Status**: Displays admin-managed announcements, holiday notices, important dates, and daily opening hours.
- **Admin-Controlled Pricing**: Displays live charges only when configured (`priceMode !== 'unset'`); unconfigured fees prompt counter confirmation.
- **Online Forms & Enquiry Tracking**: Dynamic customer forms (`text`, `number`, `dropdown`, `date`, `file` uploads up to 3 MB), enquiry submission creating `ENQ-...` tracking references, and `#service-status` lookup.
- **Floating & Slide-Menu Gemini AI Support (`PublicAiAssistant`)**: Grounded in live shop services, prices, and hours, with automatic model fallback and strict Aadhaar/OTP redaction.
- **PWA & Offline Resilience**: Installable on Android/iOS/Desktop (`manifest.webmanifest`, `vite-plugin-pwa`), IndexedDB Firestore persistence + `localStorage` snapshot caching, and real server connectivity verification (`/api/health`) so the homepage always loads reliably and refreshes live data automatically upon reconnection.
- **Verified Customer Testimonials & Local SEO**: Area-filterable testimonials (`Kothara`, `Bhokarad`, `Bhokardan`), dynamic `<title>`/`<meta>` management, Open Graph tags, and `LocalBusiness`/`Service`/`FAQPage` JSON-LD.

### Admin Console (`/admin/login`, `/admin/dashboard`)
- **Strict Security**: Restricted to two verified administrator emails (`VITE_ADMIN_EMAIL_1` and `VITE_ADMIN_EMAIL_2`) enforced in AuthContext, `firestore.rules`, and Express `/api/gemini/admin/*` RS256 middleware.
- **Dashboard & Management Modules**:
  - Services, 8-Category Catalog Sync, Price Manager, and Status Manager
  - Dynamic Forms Builder & Customer Enquiries / Form Submissions / Subscribers Inbox
  - Testimonials Manager (create, rate, filter, toggle visibility, delete)
  - Business Information, Opening Hours, Holiday Notices & Notice Board Manager
  - Dynamic SEO Meta Tags Manager & Website Content Editor
  - Gemini AI Settings, Telemetry & Business Insights Assistant
  - Immutable `activity_logs` Audit Trail

---

## Technology Stack

- **Frontend**: React 19, TypeScript 7, Vite 8, Tailwind CSS v4, `react-router-dom` v7, `lucide-react`
- **Backend Proxy**: Node.js + Express (`server.ts`, port `3000`) serving Vite middleware in dev and `dist/` in production
- **AI SDK**: `@google/genai` (server-side proxy only; keys stored in environment variables)
- **Database, Auth & Storage**: Firebase v13 (Firestore with persistent local cache, Firebase Auth, Firebase Storage)
- **PWA**: `vite-plugin-pwa` + Workbox (`autoUpdate`, `NetworkOnly` for `/api/*`, `StaleWhileRevalidate` for static assets)
- **Maps**: `@vis.gl/react-google-maps`

---

## Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials (never commit `.env`):

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
APP_URL="http://localhost:3000"
VITE_ADMIN_EMAIL_1="malusarekrishnab@gmail.com"
VITE_ADMIN_EMAIL_2="shriharshxerox.admin@gmail.com"
```

### 3. Firebase Configuration
1. Ensure `firebase-applet-config.json` points to your Firebase project and Firestore database ID.
2. Deploy `firestore.rules` to your Firebase project (`npx eslint firestore.rules` to validate rules).
3. Enable **Email/Password** and **Google** providers in Firebase Authentication for your two allowlisted admin accounts.

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser. Access the Admin Login via the top-right `⋮` menu or `/admin/login`.

### 5. Lint & Production Build
```bash
npm run lint
npx eslint firestore.rules
npm run build
```
