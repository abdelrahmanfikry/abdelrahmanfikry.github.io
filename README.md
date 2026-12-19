# DevOps Portfolio — React · Three.js · Firebase

- `/` the site · `/admin.html` the dashboard
- With empty `src/config.js` it runs in **demo mode** (data saved in the browser).

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173  and  /admin.html
```

## Deploy (GitHub Pages — automatic)
1. Create a repo and push this folder to `main`.
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` builds and deploys (`.github/workflows/deploy.yml`).

## Firebase (one project per person)
1. Firebase Console → new project → **Firestore Database** (production) → **Authentication → Email/Password** → add the owner user.
2. Project settings → Web app → copy values into `src/config.js`, set `ownerEmail`.
3. Firestore → Rules → paste `firestore.rules` (replace `OWNER@EMAIL.COM`).
4. Authentication → Settings → Authorized domains → add `<user>.github.io`.
5. Push. Open `/admin.html` and sign in.

Images are resized in the browser and stored in Firestore (no paid Storage needed).
