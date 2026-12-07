# Deployment Guide

This guide covers building the production bundle and deploying the **Shriharsh Xerox & Multi Services** application to **Vercel** (or any static SPA host) paired with Firebase.

---

## 1. Local Verification & Build

Before deploying, verify TypeScript compilation, Firestore Security Rules linting, and the Vite production bundle:

```bash
# 1. Typecheck TypeScript sources
npm run lint

# 2. Lint Cloud Firestore security rules
npx eslint firestore.rules

# 3. Build production bundle into dist/
npm run build

# 4. (Optional) Preview the built app locally
npm run preview
```

---

## 2. Deploying to Vercel

### Step 1: Configure SPA Routing
Because the app uses `BrowserRouter` (`react-router-dom`) for routes such as `/services`, `/services/:slug`, `/forms`, `/contact`, and `/admin`, add a `vercel.json` at the project root so direct visits and page refreshes rewrite to `index.html`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Step 2: Import Project in Vercel
1. Push your repository to GitHub / GitLab / Bitbucket.
2. In the **Vercel Dashboard**, click **Add New → Project** and select your repository.
3. Keep the detected **Vite** framework settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### Step 3: Set Environment Variables in Vercel
Under **Project Settings → Environment Variables**, configure:

| Key | Value Description |
| :--- | :--- |
| `VITE_ADMIN_EMAIL_1` | Authorized primary admin email address |
| `VITE_ADMIN_EMAIL_2` | Authorized secondary admin email address |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps Platform JS API key (restrict HTTP referrers in Google Cloud Console to your Vercel domain) |

---

## 3. Firebase Authorized Domains & Rules Deployment

After Vercel gives you a deployment URL (e.g. `https://shriharsh-xerox.vercel.app` or your custom domain):

1. Open **Firebase Console → Authentication → Settings → Authorized domains**.
2. Click **Add domain** and add your Vercel production domain (otherwise Google Sign-In popups will be blocked).
3. Ensure `firestore.rules` is updated with the exact same two admin email addresses and deployed:
   ```bash
   firebase deploy --only firestore:rules
   ```
4. Ensure Firebase Storage Rules are published (see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)).

---

## 4. Production Checklist

- [ ] Both `VITE_ADMIN_EMAIL_1` and `VITE_ADMIN_EMAIL_2` match the `isAdmin()` allowlist inside `firestore.rules`.
- [ ] Email/Password authentication and Google Sign-In are enabled in Firebase Console, and both admin email addresses are marked as verified.
- [ ] Custom domain added to Firebase Authentication → Authorized domains.
- [ ] Signed in to `/admin` at least once so initial catalog/config documents exist in Firestore.
- [ ] Real shop phone number, WhatsApp number, daily Monday–Sunday opening hours, and shop location pin saved via **Admin Dashboard → Business Information**.
- [ ] Tested public site navigation (`/`, `/services`, `/forms`, `/contact`), form submission, and real-time updates after editing a service price or status in `/admin`.
- [ ] Tested that non-allowlisted user accounts are denied access to `/admin` and cannot read `/enquiries` or `/formSubmissions`.
