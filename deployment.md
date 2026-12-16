# Deploying NPrep Daily Dose Prototype to Vercel

This guide covers deploying the **NPrep — Play & Learn (NPrep Daily Dose)** Vite + React prototype to Vercel. Because the app is a pure client-side static SPA with no backend dependencies, it deploys cleanly on Vercel's free tier.

---

## 1. Project Build Configuration

Verified settings from `package.json` and `vite.config.js`:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` |
| **Root Directory** | `./` (repository root) |
| **Install Command** | `npm install` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Node.js Version** | `18.x` or `20.x` (or `24.x`) |

---

## 2. Option A: Deploy via GitHub + Vercel Dashboard (Recommended)

1. Push this project folder to a GitHub repository (make sure `node_modules/` and `dist/` are excluded via `.gitignore`).
2. Go to [vercel.com/new](https://vercel.com/new) and sign in.
3. Click **Add New... → Project** and import your GitHub repository.
4. Vercel will automatically detect **Vite** and populate:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**.
6. Once complete, Vercel will give you a live HTTPS URL (e.g., `https://your-project.vercel.app`) that you can open directly on any **iPhone** or **Android** phone.

---

## 3. Option B: Deploy Directly via Vercel CLI

If you want to deploy from your local machine without pushing to GitHub first:

```powershell
# 1. Install Vercel CLI globally (one-time)
npm.cmd install -g vercel

# 2. Verify local production build
npm.cmd run build

# 3. Deploy to preview URL
vercel

# 4. Deploy to production URL
vercel --prod
```

When prompted by `vercel`, accept the defaults:
- Set up and deploy? **Yes**
- Which scope? Select your account
- Link to existing project? **No**
- Project name? `nprep-play-and-learn`
- Directory where your code is located? `./`
- Want to modify settings? **No** (Vercel auto-detects Vite + `dist`)

---

## 4. Recommended `.gitignore`

If you haven't created a `.gitignore` yet before pushing to GitHub, include:

```text
node_modules/
dist/
.vercel/
.DS_Store
```

---

## 5. Post-Deployment Verification (Mobile & Desktop)

After deploying, open the live `*.vercel.app` URL on your phone (iPhone Safari and Android Chrome) and check:
1. **Home Screen:** Opens on the NPrep Home screen with the **NPrep Daily Dose ⚡** entry card.
2. **Level Picker:** Tapping **NPrep Daily Dose** shows **Beginner**, **Intermediate**, and **Advanced**.
3. **3 Games:** Verify *Fastest Finger First* (10 questions), *Rapid Fire* (1 min / 20 questions), and *Head-to-Head Showdown* (10 questions + Double Points) play smoothly on mobile touchscreens.
4. **Persistence:** Refresh the page and confirm your anonymous Player ID (`ID: ...`) and Rapid Fire best score persist in `localStorage`.
