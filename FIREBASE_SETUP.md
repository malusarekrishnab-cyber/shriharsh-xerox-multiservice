# Firebase Setup Guide

This application uses **Firebase Authentication**, **Cloud Firestore**, and **Firebase Storage** (note: it uses Cloud Firestore rather than Firebase Realtime Database).

---

## 1. Firebase Project Configuration

The repository includes `firebase-applet-config.json` containing the public Web SDK configuration and named Firestore database ID (`firestoreDatabaseId`). In `src/lib/firebase.ts`:

```ts
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
```

If deploying against a different Firebase project, replace `firebase-applet-config.json` with your new Web App's Firebase config JSON (preserving the `firestoreDatabaseId` key if using a non-default named Firestore database, or `"(default)"` for the standard database).

---

## 2. Authentication Setup

1. Open your project in the **Firebase Console** → **Authentication** → **Sign-in method**.
2. Enable the following providers:
   - **Email/Password**: Required for admin Email/Password sign-in and Forgot Password reset emails.
   - **Google**: Enabled for one-click login with an authorized Google Workspace / Gmail admin account.
3. Under **Authentication → Users**, create accounts for your two authorized administrators (or have them sign in with Google if using Gmail addresses).
4. **Verify Emails**: Firestore rules strictly enforce `request.auth.token.email_verified == true`. Make sure both administrator users have verified email addresses.
5. Do **not** add a public Sign-Up page; only the two allowlisted accounts can enter `/admin`.

---

## 3. Admin Allowlist Configuration (Two Places Must Match)

You must configure the same two administrator email addresses in both frontend configuration and backend Security Rules:

### A. Frontend Environment (`src/config/adminAllowlist.ts`)
Set the two emails via `.env` (or Vercel Environment Variables):
```env
VITE_ADMIN_EMAIL_1="admin1@example.com"
VITE_ADMIN_EMAIL_2="admin2@example.com"
```

### B. Backend Enforcement (`firestore.rules`)
Update the allowlist in `/firestore.rules` (or run `npm run rules:sync` to automatically inject `VITE_ADMIN_EMAIL_1` and `VITE_ADMIN_EMAIL_2` from your `.env` into `/firestore.rules`) so the exact same two lowercase email addresses are authorized on the server:
```javascript
function isAdmin() {
  return isVerifiedUser() && (
    (request.auth.token.email is string && request.auth.token.email.lower() in [
      'admin1@example.com',
      'admin2@example.com'
    ]) ||
    exists(/databases/$(database)/documents/admins/$(request.auth.uid))
  );
}
```

---

## 4. Cloud Firestore Setup & Security Rules

1. Ensure **Cloud Firestore** is provisioned in **Production Mode**.
2. Sync allowlist emails from `.env` and lint `firestore.rules` locally before deploying:
   ```bash
   npm run rules:sync
   npx eslint firestore.rules
   ```
3. Deploy rules using the Firebase CLI or AI Studio rules deployment:
   ```bash
   firebase deploy --only firestore:rules
   ```
4. **Rule Highlights Implemented in `firestore.rules`**:
   - **Default-Deny Safety Net**: All unmatched paths deny `read, write`.
   - **Public Read Filtering**: Visitors may only `get` or `list` `/categories`, `/services`, `/forms`, and `/testimonials` where `active == true`. Inactive items and all write operations are restricted to `isAdmin()`.
   - **Controlled Public Creates**: Visitors can create documents in `/enquiries`, `/formSubmissions` (only referencing existing active forms with `status == 'pending'`), `/serviceTracking` (only initial `stage == 'received'`), and `/newsletterSubscribers` (email format validated).
   - **PII Protection**: Reading, listing, updating, or deleting `/enquiries`, `/formSubmissions`, and `/newsletterSubscribers` is restricted exclusively to `isAdmin()`.
   - **Immutable Audit Logs**: `/activity_logs` permits `create` and `read` only by `isAdmin()` with verified `adminUid` and `adminEmail`; updates and deletes are always denied.

---

## 5. Firebase Storage Configuration

Customer dynamic forms (`file` upload fields) and admin uploads (service images, shop gallery, logo, hero banner) upload files using `uploadValidatedAsset()` (`src/services/firestoreService.ts`) to Firebase Storage under:
- `services/{timestamp}_{filename}` (JPG, PNG, WebP ≤ 3 MB)
- `branding/{timestamp}_{filename}` (JPG, PNG, WebP ≤ 3 MB)
- `submissions/{timestamp}_{filename}` (JPG, PNG, WebP, PDF ≤ 3 MB)

Configure your **Firebase Storage Rules** in Firebase Console → Storage → Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    function isVerifiedAdmin() {
      return request.auth != null &&
        request.auth.token.email_verified == true &&
        request.auth.token.email in [
          'admin1@example.com',
          'admin2@example.com'
        ];
    }

    // Admin service & branding images
    match /{folder}/{fileName} {
      allow read: if folder in ['services', 'branding'] || isVerifiedAdmin();
      allow write: if folder in ['services', 'branding'] &&
        isVerifiedAdmin() &&
        request.resource.size <= 3 * 1024 * 1024 &&
        request.resource.contentType.matches('image/(jpeg|png|webp)');
    }

    // Customer dynamic form file uploads (admins read/delete, validated public create)
    match /submissions/{fileName} {
      allow read, delete: if isVerifiedAdmin();
      allow write: if request.resource.size <= 3 * 1024 * 1024 &&
        request.resource.contentType.matches('(image/(jpeg|png|webp)|application/pdf)');
    }
  }
}
```

> Note: For admin branding/service images under 100 KB, `uploadValidatedAsset()` includes a safe data-URL fallback if Storage is temporarily unavailable; larger images and customer PDFs require Firebase Storage to be enabled with the rules above.

---

## 6. Environment Variables Summary

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional | Google Maps JavaScript API key for `ShopLocationMap.tsx` |
| `VITE_ADMIN_EMAIL_1` | Yes (Production) | First allowlisted administrator email address |
| `VITE_ADMIN_EMAIL_2` | Yes (Production) | Second allowlisted administrator email address |
| `APP_URL` | Optional | Deployment origin URL |
