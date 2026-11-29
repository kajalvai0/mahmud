# Mahmud's Accessories — B2B Garment Accessories Portal

Full-stack React + TypeScript + Tailwind CSS + Firebase (Firestore & Google Auth) B2B portal featuring product catalog, quotation requests (RFQ), checkout, order/quote tracking, and a multi-admin management dashboard.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React
- **Database & Auth:** Firebase Cloud Firestore + Firebase Google Authentication
- **Hosting:** Vercel (SPA with `vercel.json` rewrites)

## Deploy to Vercel via GitHub

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Firebase B2B portal ready for Vercel"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. **Import into Vercel**
   - Open [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
   - Framework Preset: **Vite** (auto-detected via `vercel.json`).
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - (Optional) Configure `VITE_FIREBASE_*` environment variables from `.env.example`, or use the included `firebase-applet-config.json`.

3. **Authorize Vercel Domain in Firebase Auth (Required for Admin Google Sign-In)**
   - Go to **Firebase Console → Authentication → Settings → Authorized domains**.
   - Click **Add domain** and add your deployed Vercel domain (e.g. `your-project.vercel.app` and any custom domain).

4. **Admin Access**
   - Primary Admin: `rstsbd@gmail.com` (Google Sign-In at `/admin` or via the Footer shield icon).
   - Additional Admins can be added directly from **Admin Panel → Admins**.
