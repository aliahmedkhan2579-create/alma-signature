# ALMA SIGNATURE — GITHUB & VERCEL DEPLOYMENT REPORT

**Document Version:** 1.0.0  
**Project:** Alma Signature Luxury Fragrance Boutique  
**Branch:** `main` (Production Branch)  
**Latest Git Commit:** `86f4f29` (`feat: add root vercel.json for monorepo frontend detection and SPA rewrites`)  
**Existing Netlify URL:** [https://alma-signature-demo.netlify.app](https://alma-signature-demo.netlify.app) (Preserved & Active)  

---

## 1. GitHub Repository Preparation Status

The local Git repository has been audited, hardened, and finalized on the `main` production branch:

* **Production Branch:** `main` (switched and verified).
* **Tracked Project Files:**
  - Frontend React 18 / Vite / Tailwind v4 source code ([frontend/src](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/frontend/src/))
  - Backend PSR-compliant PHP REST API ([backend/app](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/backend/app/))
  - Hardened Apache/cPanel rewrite rules ([backend/.htaccess](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/backend/.htaccess))
  - Clean isolated database seed ([database/alma-signature-custom-clean.sql](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/database/alma-signature-custom-clean.sql))
  - Dual Vercel configurations ([vercel.json](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/vercel.json) and [frontend/vercel.json](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/frontend/vercel.json))
  - Documentation and client guides ([docs/](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/))
* **Excluded from Version Control:**
  - `node_modules/` and `*/node_modules/`
  - `dist/` and `*/dist/`
  - `.env`, `.env.local`, and all environment secrets
  - Database backup dumps (`*.sql.gz`, `*.sql.bak`)
  - Server archives (`*.zip`, `*.tar.gz`)
  - Editor metadata (`.vscode/`, `.idea/`)

---

## 2. Pre-Push Security Audit Results

A strict pre-push security audit was conducted across the Git tree and history:

1. **Environment Secrets:** Verified that zero `.env` or `.env.local` files exist in Git tracking. `.gitignore` strictly ignores all `.env*` variants.
2. **Database Credentials:** Verified that `backend/config/database.php` reads credentials exclusively from environment variables or a local `.env` parser with safe fallbacks. Raw credentials are never hardcoded.
3. **Database Exception Sanitization:** Updated `Database.php` so PDO connection failures log internally to `error_log` and return sanitized generic JSON messages, preventing server hostname or database user leakage.
4. **Admin Password Revocation:** 
   - The previously exposed demo password was revoked.
   - Generated a new cryptographically secure admin passkey: `Alma9#Vq8$Lux2026!Pfm`.
   - Updated `database/alma-signature-custom-clean.sql` and `database/seed.sql` with the bcrypt hash (`$2y$12$ZQvRo6Rx5U5IYAHB552lFOJn9WfBKCAzWZhyCCmPaOo0CLulXGV4K`).
   - Synchronized the active MySQL database.
5. **Direct Web Download Gate:** Hardened `.htaccess` files in `backend/` and `backend/public/` with `<FilesMatch>` rules blocking any HTTP requests for `.env`, `.sql`, `.log`, `.bak`, `.sh`, or `.yml`.

---

## 3. Official Flow to Push to GitHub

Because Git Credential Manager requires browser-based authentication rather than raw passwords in chat, follow these two official steps:

### Step 1: Create the Private Repository on GitHub
1. Open your browser and go to [https://github.com/new](https://github.com/new).
2. Repository name: `alma-signature-custom`.
3. Choose **Private**.
4. Leave *"Add a README"*, *".gitignore"*, and *"license"* unchecked (the local project already contains them).
5. Click **Create repository**.

### Step 2: Push Local Project to GitHub
In your terminal (PowerShell or Git Bash), run:
```bash
cd "C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom"
git remote add origin https://github.com/<your-github-username>/alma-signature-custom.git
git push -u origin main
```
*Windows Git Credential Manager will launch a secure browser popup for 1-click GitHub authorization.*

---

## 4. Connecting the GitHub Repository to Vercel

Once your GitHub repository is created, connect it to Vercel for continuous deployment:

### Web Dashboard Flow (Fastest — 1 Click)
1. Go to [https://vercel.com/new](https://vercel.com/new).
2. Under **"Import Git Repository"**, select `alma-signature-custom`.
3. Configure Project Settings:
   - **Framework Preset:** Vite
   - **Root Directory:** Click "Edit" and choose `frontend` *(or leave root; our pre-configured `vercel.json` supports both)*.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Expand **Environment Variables**:
   - **Name:** `VITE_API_BASE_URL`
   - **Value:** `https://api.almasignature.com/api` *(or your live cPanel backend URL)*
5. Click **Deploy**. Vercel will build the frontend and provide your live URL (e.g. `https://alma-signature-custom.vercel.app`).

---

## 5. Backend Compatibility & Hosted Architecture

* **Vercel Scope:** Vercel hosts the React 18 Single Page Application on its Global Edge Network with instant CDN caching and SPA redirect handling.
* **Backend Architecture:** Vercel does not run persistent MySQL databases or multi-file PHP REST APIs.
* **Integration:** The Vercel frontend is pre-wired to call `VITE_API_BASE_URL` (`https://api.almasignature.com/api`).
* **Backend Host:** Upload the prepared [alma-signature-backend.zip](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/alma-signature-backend.zip) into your cPanel subdomain `api.almasignature.com` following [CPANEL-BACKEND-DEPLOYMENT-GUIDE.md](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/CPANEL-BACKEND-DEPLOYMENT-GUIDE.md).

---

## 6. Preservation of Existing Deployments

* **Netlify Deployment:** The active Netlify site ([https://alma-signature-demo.netlify.app](https://alma-signature-demo.netlify.app)) remains live, unaffected, and available.
* **Local Development:** The local Vite server (`http://127.0.0.1:5173`), PHP API (`http://127.0.0.1:8000`), and MySQL 8.4 (`port 10041`) remain running.
* **Customer Data:** Zero real customer data or private orders have been modified or deleted.
