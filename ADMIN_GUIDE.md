# Administrator Guide

This guide explains how authorized shop administrators sign in and operate the **Shriharsh Xerox & Multi Services Admin Dashboard** (`/admin`).

---

## 1. Authorized Administrator Accounts & Sign-In

Only **two** pre-configured administrator email accounts may access `/admin` or perform admin operations in Firebase Firestore. Public user registration is disabled.

### Sign-In Methods (`/admin`)
1. **Email & Password (Primary)**:
   - Enter one of the two authorized administrator email addresses and its password.
   - Click **Sign In with Email & Password**.
2. **Forgot Password**:
   - Click **Forgot Password?**, enter one of the authorized admin emails, and click **Send Password Reset Link**.
   - Non-allowlisted emails are rejected immediately.
3. **Authorized Google Account (Alternative)**:
   - Click **Continue with Authorized Google Account** to sign in via Google OAuth using one of the two allowlisted email addresses.

### Email Verification Requirement
Firestore Security Rules require `request.auth.token.email_verified == true`. If an Email/Password account is newly created and unverified, `/admin` shows a verification prompt with **Resend Verification Email** and **I Verified My Email — Refresh Status** buttons.

### Initial Database Seeding
Upon first admin login (or anytime via **Settings → Initialize / Check Default Firestore Data**), the dashboard initializes default categories, services, website copy, and shop profile documents into Firestore if the collections are empty.

---

## 2. Dashboard Navigation (12 Sidebar Items)

The Admin Dashboard provides a fixed desktop sidebar and a slide-out mobile navigation drawer containing:

1. **Dashboard** — Live KPI counters (`Total Services`, `Active Services`, `Inactive Services`, `Total Forms`, `Total Enquiries`, `Pending Enquiries`), a **Services by Category** distribution bar chart, an **Enquiry Status Breakdown** chart, and **Recent Admin Activities**.
2. **Services Management** — Full service lifecycle management.
3. **Categories Management** — Service department organization.
4. **Forms Builder** — Dynamic customer intake form creator.
5. **Price Management** — Fast rate configuration for services.
6. **Status Management** — One-click availability switcher.
7. **Customer Enquiries** — Unified viewer for Contact Enquiries, Dynamic Form Submissions, and Newsletter Emails.
8. **Business Information** — Store identity, phone/WhatsApp, daily hours, logo, shop gallery, Google Maps, and social URLs.
9. **Website Content** — Banners, announcements, hero/about/contact/footer text, and FAQs.
10. **Activity Logs** — Immutable admin audit trail.
11. **Settings** — Admin allowlist overview, Firestore sync trigger, and Aadhaar authorization compliance toggle.
12. **Logout** — Signs the administrator out securely.

---

## 3. Managing Services

Open **Services Management**:
- **Search & Filter**: Filter by English/Marathi service name, Category, or Visibility (`Active Only` / `Inactive Only`).
- **Create / Edit Service**:
  - Fill in both **English** and **Marathi** names, short summaries, full details, and optional **Processing Instructions**.
  - Assign a Category, customize the URL slug (lowercase alphanumeric + hyphens), and set Availability Status.
  - Configure pricing (optional; set to `Not Set` to keep hidden on the public website).
  - Add or remove bilingual items under **Required Documents Checklist**.
  - Upload a custom JPG/PNG/WebP service image (maximum 3 MB).
  - Toggle **Active (Visible on Public Site)** or **Featured**.
- **Quick Hide/Show**: Click the `Active` / `Hidden` button directly in the services table.
- **Delete**: Click **Delete** and confirm inside the confirmation dialog.

---

## 4. Price Management Rule & Editing

Open **Price Management**:
- **Visibility Rule**: The public website *never* displays any price for a service while its Price Type is `Unset (Hidden)`.
- Supported Price Types:
  - `Unset (Hidden)` — No price shown anywhere publicly.
  - `Fixed Price` — Displays `₹{amount}`.
  - `Starting From` — Displays `Starting ₹{amount}` / `₹{amount} पासून सुरू`.
  - `Free` — Displays `Free` / `मोफत`.
  - `Contact for Price` — Displays `Contact for Price` / `दरासाठी संपर्क साधा`.
  - `Custom Label` — Displays your custom label (e.g., `₹2 per A4 sheet`).
- Click **Update** on any row to publish immediately to the public Service Cards, Detail pages, and Categorized Pricing Table.

---

## 5. One-Click Service Status Management

Open **Status Management**:
- Filter services by name or current status.
- Click any status button on a service row to switch immediately between:
  - `Available`
  - `Unavailable`
  - `Temporarily Closed`
  - `Coming Soon`
  - `On Hold`
- Customers see the updated status indicator in real time on the Services Explorer and Service Detail pages.

---

## 6. Dynamic Forms Builder

Open **Forms Builder**:
- Click **Create New Form** or **Edit Fields** on an existing form.
- Enter bilingual Form Title (`en` & `mr`), Description (`en` & `mr`), optional Linked Service, and set **Active** to publish on the homepage (`#online-forms`) and `/forms`.
- Add fields of any supported type:
  - `text` — Short text input
  - `number` — Numeric input
  - `dropdown` — Comma-separated selectable options
  - `date` — Calendar date picker
  - `file` — Document/image attachment upload (JPG, PNG, WebP, or PDF up to 3 MB)
- Mark fields as **Required** or optional, reorder fields using the **Up / Down** arrow buttons, and toggle Active/Inactive anytime.
- **Privacy Enforcement**: Fields asking for Aadhaar numbers, OTPs, or passwords are automatically blocked.

---

## 7. Customer Enquiries & Application Tracking

Open **Customer Enquiries**:
- Switch across three tabs:
  1. **Contact Enquiries**: Messages sent from the website's Enquiry Form. Each enquiry carries a reference ID (`ENQ-...`).
  2. **Dynamic Form Submissions**: Responses submitted through Forms Builder forms, including direct download links for uploaded files.
  3. **Newsletter Subscribers**: Email addresses subscribed via the footer form.
- Click `Pending`, `In Progress`, or `Completed` on any enquiry. Updating a Contact Enquiry status automatically updates the public **Service Status Tracker** (`/serviceTracking/{referenceNumber}`) so customers can track progress online using their reference number.
- Delete unwanted records after confirming in the modal.

---

## 8. Business Info, Daily Hours & Website Content

- **Business Information**: Edit shop names, phone, WhatsApp, email, Google Maps link/coordinates, upload a Logo and up to 8 Shop Gallery photos, and configure exact `Open Time` / `Close Time` or `Closed` checkboxes for each day from **Monday to Sunday** (reflected automatically in the footer `OperatingHours` component).
- **Website Content**: Toggle and edit the **Top Announcement Strip**, **Promotional Banner**, **Hero Title/Subtitle/Banner**, **About/Services/Contact/Footer** text, and add/edit/remove **FAQ** Q&A pairs.
