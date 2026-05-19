# Janta Clinic — Doctor Availability

Web app for patients to see doctor schedules and live availability. Admins manage doctors via a PIN-protected panel. Data is stored in **Cloud Firestore**.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables and fill in your Firebase project values:

   ```bash
   cp .env.example .env
   ```

   | Variable | Description |
   |----------|-------------|
   | `VITE_FIREBASE_*` | From [Firebase Console](https://console.firebase.google.com/) → Project settings → Your apps → Web app |
   | `VITE_ADMIN_PIN` | 4-digit PIN for admin access (e.g. `9090`) |

3. Enable **Firestore** in the Firebase console (Create database → production or test mode).

4. Deploy security rules (from project root):

   Log in once (opens a browser; use the Google account that owns project `clinic-1111`):

   ```bash
   npx -y firebase-tools@latest login
   ```

   Then deploy rules:

   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules --project clinic-1111
   ```

   **Without the CLI:** [Firebase Console](https://console.firebase.google.com/) → project **clinic-1111** → **Firestore** → **Rules** → paste the contents of `firestore.rules` → **Publish**.

5. Start the dev server:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |

## Deploy to Vercel

1. Push the repo to GitHub (do **not** commit `.env` — it is in `.gitignore`).

2. Import the project in [Vercel](https://vercel.com).

3. Add the same environment variables as in `.env` under **Settings → Environment Variables** (all `VITE_*` keys).

4. Deploy. `vercel.json` is configured for a Vite SPA.

## Firestore data model

Collection: `doctors`

| Field | Type |
|-------|------|
| `name` | string |
| `speciality` | string |
| `days` | string[] (e.g. `["Mon", "Wed"]`) |
| `time` | string (e.g. `"10:00 AM - 02:00 PM"`) |
| `avatarColor` | string (hex, e.g. `"#6366f1"`) — background behind the doctor icon |

Availability on the patient view is computed from the current date/time and each doctor’s `days` + `time` (not stored in the database).

## Security note

Firestore rules currently allow public read and write so the client-side PIN can manage data. Before going live at scale, add **Firebase Authentication** and restrict writes in `firestore.rules`.
