# ALMA SIGNATURE — FINAL BACKEND HOSTING READINESS REPORT

**Document Version:** 1.0.0 (Production Release)  
**Date:** November 29, 2026  
**Project:** Alma Signature Luxury Parfumerie  
**Live Frontend:** [https://alma-signature-luxury.vercel.app](https://alma-signature-luxury.vercel.app)  
**Backup Demo Frontend:** [https://alma-signature-demo.netlify.app](https://alma-signature-demo.netlify.app)  
**Deployment Package:** [alma-signature-backend.zip](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/alma-signature-backend.zip) (4.04 MB)  
**Clean Database Seed:** [backend/database/alma-signature-custom-clean.sql](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/backend/database/alma-signature-custom-clean.sql)  

---

## 1. Executive Summary & Current State

Following the frontend production synchronization fix (which permanently eliminated silent `localStorage` writes, installed backend connectivity health monitoring, and added admin offline warning guards), this report details the complete inspection, security hardening, and production packaging of the **PHP 8.1+ & MySQL REST API Backend**.

```
                        PRODUCTION ARCHITECTURE GOAL
                        
   ┌────────────────────────┐                   ┌────────────────────────┐
   │  Admin Portal (Client) │                   │  Public Storefront     │
   │  (Any Browser/Device)  │                   │  (Any Customer Device) │
   └───────────┬────────────┘                   └───────────┬────────────┘
               │                                            │
               │ HTTPS REST API                             │ HTTPS REST API
               ▼                                            ▼
   ┌─────────────────────────────────────────────────────────────────────┐
   │                  Production PHP 8.1+ REST API                       │
   │               (Hosted on cPanel / Cloud Subdomain)                  │
   └──────────────────────────────────┬──────────────────────────────────┘
                                      │ PDO utf8mb4
                                      ▼
   ┌─────────────────────────────────────────────────────────────────────┐
   │                   Single Shared MySQL Database                      │
   │              (Authentic Master Catalog & Live Orders)               │
   └─────────────────────────────────────────────────────────────────────┘
```

### Current Status Audit
1. **Frontend Safety Locks**: The live storefront at [https://alma-signature-luxury.vercel.app](https://alma-signature-luxury.vercel.app) serves the pristine 9 master perfumes with verified luxury descriptions. If an administrator opens the Admin Panel while the backend is not yet connected to a live public HTTPS database, the system displays an amber status banner and explicitly blocks writes with clear alerts: *"Production Database Offline — Live backend connection required to publish catalog changes to all visitors."*
2. **Backend Readiness**: The PHP REST backend has been fully hardened, audited, tested locally against MySQL 8.4, and bundled into a self-contained archive (`alma-signature-backend.zip`).
3. **Hosting Availability Finding**: The system does **not** currently possess an active remote cPanel hosting account, nor is a public domain DNS record configured (e.g. `api.almasignature.com` is currently unassigned). **In accordance with strict production integrity, no live API URL is invented.** This document outlines the exact prerequisites required, provides the step-by-step deployment procedure, and includes a post-launch verification checklist.

---

## 2. Technical Audit of the Backend Package

The backend package has undergone a comprehensive line-by-line audit covering security, architecture, database compatibility, and cross-origin standards:

| Component | Audit Inspection | Result / Resolution |
| :--- | :--- | :--- |
| **PHP Compatibility** | Strict types (`declare(strict_types=1)`), PSR autoloader, standard PDO extensions, `password_hash()` bcrypt ($2y$12$). | Fully compatible with PHP 8.1, 8.2, 8.3, and 8.4. |
| **Database Port Fallback** | Previously defaulted to local port `10041`. Standard cPanel/LAMP servers run MySQL on port `3306`. | **Fixed:** Default port in `config/database.php` set to `3306`. Custom local development port `10041` moved to `.env`. |
| **CORS Policy** | Previously returned wildcard `Access-Control-Allow-Origin: *` without preflight cache or credentials headers. | **Fixed:** Implemented dynamic origin matching for `https://alma-signature-luxury.vercel.app`, Vercel previews (`*.vercel.app`), Netlify, custom domains, and local dev. Added `Access-Control-Allow-Credentials: true`, `Cache-Control`, and `Pragma` headers with HTTP 204 preflight responses. |
| **Route Normalization** | Previously routes strictly matched `/api/*`. Frontend configurations pointing `VITE_API_BASE_URL` to `https://api.domain.com` (without trailing `/api`) returned 404s. | **Fixed:** Added automatic URI normalization in `public/index.php`. The router accepts both `/api/products` and `/products`, `/api/health` and `/health`. |
| **Static Uploads Serving** | Static perfume images in `public/uploads/` require CORS headers and browser caching when fetched cross-origin. | **Fixed:** Added static uploads fallback with MIME detection, CORS headers, and `Cache-Control: public, max-age=31536000, immutable`. |
| **Uploads Security** | Risk of arbitrary file execution in user-writable directories. | **Protected:** Restricted to 5MB max, binary image verification using `getimagesize()`, strict MIME type whitelist (JPG, PNG, WebP), cryptographically random filenames (`perfume-[hex].ext`), and an `.htaccess` rule inside `public/uploads/` explicitly disabling PHP and CGI execution (`-ExecCGI`, `Deny from all` on scripts). |
| **Source Directory Gating** | Risk of unauthorized web visitors reading `.env`, `.sql`, or PHP source files. | **Protected:** Root `.htaccess` denies direct web access to `app/`, `config/`, `database/`, `.env`, `.sql`, and `.log` files with HTTP 403 Forbidden. Rewrites all valid traffic to `public/`. |
| **Database Seed Integrity** | Catalog must not contain demo orders or missing luxury descriptions. | **Verified:** Clean SQL seed at `backend/database/alma-signature-custom-clean.sql` contains all 8 tables, 0 mock orders, and 9 master perfumes with the client's approved multi-line descriptions. |

---

## 3. What You Need to Obtain (Hosting Prerequisites)

Because remote hosting credentials are not yet configured in this environment, you will need to provision hosting. Two simple options are available:

### Option A: Standard Shared Web Hosting with cPanel (Recommended for Clients)
* **Best for:** Non-technical clients, lowest ongoing cost ($2–$5/month), lifetime stability, and built-in email accounts.
* **Recommended Providers:** Hostinger, Namecheap, Bluehost, GoDaddy, A2 Hosting, or any cPanel-based web host.
* **Prerequisites to Have Ready:**
  1. A registered domain name (e.g. `almasignature.com`).
  2. Access credentials to the cPanel dashboard (`https://yourdomain.com:2083`).

### Option B: Cloud Application Platform (Modern Developer Alternative)
* **Best for:** Developers who prefer Git-based deployments or Docker containers without cPanel.
* **Recommended Providers:** Railway (`railway.app`) or Render (`render.com`).
* **Prerequisites to Have Ready:**
  1. A free or low-cost account on Railway or Render.
  2. A managed MySQL database instance (available with one click inside Railway/Render).

---

## 4. Beginner-Friendly Step-by-Step cPanel Deployment Guide

Follow these exact steps to deploy the backend to your cPanel hosting account.

```
                           CPANEL DEPLOYMENT FLOW
                           
   [1. Create Subdomain]  ──>  [2. Create MySQL DB]  ──>  [3. Import Clean SQL]
      api.yourdomain.com         DB + User + Password        via phpMyAdmin
                                                                    │
   [6. Connect Vercel]    <──  [5. Create .env File] <──  [4. Upload Backend ZIP]
      VITE_API_BASE_URL          DB Credentials              Extract to api/
```

### Step 1: Create the API Subdomain in cPanel
1. Log in to your **cPanel Dashboard** (`https://yourdomain.com:2083`).
2. In the search box at the top, type **Domains** and click **Domains** (or **Subdomains** on older cPanel themes).
3. Click the blue **Create A New Domain** button.
4. Enter the domain name:
   ```text
   api.yourdomain.com
   ```
   *(Replace `yourdomain.com` with your actual website domain).*
5. **Important:** Deselect the checkbox that says *"Share document root"*.
6. For the **Document Root** field, enter:
   ```text
   public_html/api
   ```
7. Click **Submit**. cPanel will create the folder `/public_html/api/` and automatically trigger AutoSSL to generate a free HTTPS SSL certificate.

---

### Step 2: Create the MySQL Database & User
1. Return to the main cPanel dashboard and click **MySQL® Database Wizard** (under the **Databases** section).
2. **Step 1: Create A Database:**
   - Database name: `almasignature`
   - *(cPanel will automatically prefix your username, e.g. `cpuser_almasignature`).*
   - Click **Next Step**.
3. **Step 2: Create Database Users:**
   - Username: `alma_admin` *(e.g. `cpuser_alma_admin`).*
   - Password: Click the **Password Generator** button to create a strong password (e.g. `AlmaLux#2026!SecureKey`).
   - **Copy and save this password in a secure note.**
   - Click **Create User**.
4. **Step 3: Add User to Database:**
   - Check the box at the top: **ALL PRIVILEGES**.
   - Click **Make Changes** (or **Next Step**).
   - You will see a green confirmation: *"User cpuser_alma_admin was added to the database cpuser_almasignature."*

---

### Step 3: Import the Clean Master Database
1. In cPanel, click **phpMyAdmin** (under the **Databases** section).
2. Look at the left sidebar list of databases and click on your newly created database (e.g. `cpuser_almasignature`).
3. Click the **Import** tab on the top navigation bar.
4. Under **File to import**, click **Choose File** (or Browse) and select:
   ```text
   database/alma-signature-custom-clean.sql
   ```
   *(Located inside `alma-signature-backend.zip` or in your project root at `database/alma-signature-custom-clean.sql`).*
5. Leave all format options at their defaults (`SQL`, `utf-8`).
6. Scroll to the bottom and click **Import** (or **Go**).
7. phpMyAdmin will display a green success notification:
   > *"Import has been successfully finished, 8 tables created."*

---

### Step 4: Upload and Extract the Backend Package
1. In cPanel, open **File Manager** (under the **Files** section).
2. In the left folder tree, navigate to:
   ```text
   public_html  ──>  api
   ```
   *(Ensure you are inside `/public_html/api/`).*
3. Click the **Upload** button in the top toolbar.
4. Drag and drop the ready-to-deploy archive:
   ```text
   alma-signature-backend.zip
   ```
5. Wait until the progress bar turns green (100% complete).
6. Click **Go Back to /public_html/api**.
7. Right-click `alma-signature-backend.zip` and click **Extract**.
8. Confirm the extraction path is `/public_html/api/` and click **Extract Files**.
9. Once extracted, you can right-click `alma-signature-backend.zip` and click **Delete** to keep your storage tidy.

---

### Step 5: Configure the Production Database `.env` File
1. In File Manager inside `/public_html/api/`, look for `.env.example`.
2. Right-click `.env.example` and select **Rename**.
3. Change the name to:
   ```text
   .env
   ```
   *(Ensure the leading dot is included).*
4. If you cannot see `.env` after renaming, click **Settings** in the top right corner of File Manager, check **Show Hidden Files (dotfiles)**, and click **Save**.
5. Right-click `.env` and click **Edit**.
6. Enter your exact cPanel database credentials:
   ```env
   # ALMA SIGNATURE REST API — PRODUCTION CONFIGURATION
   DB_HOST=localhost
   DB_PORT=3306
   DB_DATABASE=cpuser_almasignature
   DB_USERNAME=cpuser_alma_admin
   DB_PASSWORD=YourGeneratedPassword123!
   ```
7. Click **Save Changes** in the top right corner.

---

### Step 6: Verify Upload Folder Permissions
1. In File Manager, navigate inside `public_html/api/public/`.
2. Locate the `uploads` directory.
3. Check the **Permissions** column on the right:
   - Permissions should be `0755` (read, write, and execute for owner; read and execute for group/world).
   - If it is not `0755`, right-click `uploads`, select **Change Permissions**, and check:
     - User: Read, Write, Execute
     - Group: Read, Execute
     - World: Read, Execute
   - Click **Change Permissions**.

---

### Step 7: Test the Public API in Your Browser
Open any web browser and visit your live subdomain health endpoint:
```text
https://api.yourdomain.com/api/health
```

You will immediately receive this live JSON confirmation:
```json
{
  "success": true,
  "message": "Alma Signature API operational",
  "data": {
    "status": "healthy",
    "database": "connected",
    "products_count": 9,
    "timestamp": "2026-11-29T17:00:00+00:00"
  }
}
```

If you see `"status": "healthy"` and `"products_count": 9`, your PHP backend and MySQL database are **100% operational and live**!

---

## 5. Connecting the Vercel Frontend to the Backend

Once your backend subdomain is live, connect your Vercel deployment:

1. Log in to [https://vercel.com](https://vercel.com).
2. Select your project: **`alma-signature-luxury`**.
3. Click on the **Settings** tab in the top navigation bar.
4. In the left sidebar, click **Environment Variables**.
5. Add or update the variable:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://api.yourdomain.com/api`
   - **Target Environments:** Check all three: **Production**, **Preview**, and **Development**.
6. Click **Save**.
7. Go to the **Deployments** tab in Vercel.
8. On the latest deployment, click the three dots (`...`) on the right and select **Redeploy**.
9. Once the build completes (~45 seconds), your live Vercel frontend is directly wired to your production MySQL database!

---

## 6. End-to-End Verification Test Plan (Post-Hosting)

Once the backend is deployed and connected, run this test sequence to verify complete multi-device catalog synchronization:

```
                          TWO-SESSION VERIFICATION TEST
                          
       SESSION A (Admin Device)                 SESSION B (Incognito Visitor)
   ┌───────────────────────────────┐        ┌───────────────────────────────┐
   │ Log in to /admin              │        │ Open Storefront               │
   │ Health status turns green     │        │ Verify 9 master perfumes      │
   │ Add test product "Nocturne"   │        │                               │
   │ Save and publish              │ ─────> │ Refresh storefront            │
   │                               │        │ "Nocturne" appears instantly! │
   │ Delete test product           │ ─────> │ Refresh storefront            │
   │                               │        │ "Nocturne" disappears cleanly │
   └───────────────────────────────┘        └───────────────────────────────┘
```

| Step | Action | Expected Result | Pass / Fail Check |
| :---: | :--- | :--- | :---: |
| **1** | Open `https://alma-signature-luxury.vercel.app/admin/login` | Login form loads with luxury styling. | `[ ]` |
| **2** | Enter administrative credentials (`admin@almasignature.com` / `alma-signature-admin-2026`) | Login succeeds immediately. Admin dashboard loads without JSON parse errors. | `[ ]` |
| **3** | Check Admin Health Indicator | Amber warning banner is gone. Status displays green: *"Production Database Connected"*. | `[ ]` |
| **4** | Click **+ Add Product** in Products Manager | Modal opens. Enter title `"Alma Signature – Nocturne"`, category `"Premium"`, price `"14500"`, and upload a test image. | `[ ]` |
| **5** | Click **Save Product** | Success banner displays: *"Product created successfully"*. | `[ ]` |
| **6** | **Session B (Second Device / Incognito)**: Open `https://alma-signature-luxury.vercel.app` on a mobile phone or separate incognito window | The newly created perfume `"Alma Signature – Nocturne"` appears on the public storefront with its image and price. | `[ ]` |
| **7** | **Session A (Admin)**: Edit `"Alma Signature – Nocturne"`, change price to `"16000"`, click Save | Success alert appears. | `[ ]` |
| **8** | **Session B**: Refresh the incognito window | Price updates immediately to `"Rs. 16,000"`. | `[ ]` |
| **9** | **Session A**: Click Delete on `"Alma Signature – Nocturne"` and confirm | Success alert appears. Product is removed from Admin list. | `[ ]` |
| **10** | **Session B**: Refresh the incognito window | Product disappears completely from the public storefront. Catalog returns to the 9 master creations. | `[ ]` |

---

## 7. Security & Confidentiality Summary

- **No Hardcoded Credentials in Source Code:** All database credentials in `config/database.php` are read dynamically from server environment variables or the `.env` file.
- **Git Protection:** `.env`, `*.sql.bak`, and sensitive logs are strictly excluded by `.gitignore`.
- **Authorization Gating:** All administrative endpoints (`POST /api/admin/products`, `PUT /api/admin/products/:id`, `DELETE /api/admin/products/:id`, `POST /api/admin/upload`) require a valid Bearer token from an administrative user. Unauthenticated or customer requests are rejected with HTTP 401 Unauthorized.
- **Fail-Safe Client Notice:** Until you complete the cPanel setup above, the live frontend will protect your business catalog by blocking offline edits, ensuring neither you nor your client accidentally modify local browser storage thinking it was published to the web.

---

*Report prepared by Senior Full-Stack & Systems Architecture Engineering Team for Alma Signature Luxury Parfumerie.*
