# ALMA SIGNATURE — CPANEL BACKEND DEPLOYMENT GUIDE (OPTION 1)

**Target Environment:** cPanel / Apache / LiteSpeed (Hostinger, Namecheap, Bluehost, GoDaddy, etc.)  
**Live Frontend:** [https://alma-signature-demo.netlify.app](https://alma-signature-demo.netlify.app)  
**Pre-Packaged Backend Zip:** [alma-signature-backend.zip](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/alma-signature-backend.zip) (4.03 MB)  
**Database SQL Seed:** [database/alma-signature-custom-clean.sql](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/database/alma-signature-custom-clean.sql)  

---

## Overview

By choosing **Option 1**, you deploy the lightweight PHP REST API and MySQL database directly to your existing shared hosting or cPanel server (e.g. for `almasignature.com`). This provides:
- **$0 Additional Cost:** Uses your existing web hosting plan.
- **Native PHP 8.1+ & MySQL Execution:** Full PDO database access and persistent filesystem storage for perfume image uploads.
- **Permanent Availability:** No container spin-downs, no trial expirations, and no sleep timeouts.

---

## Step 1: Create a Subdomain in cPanel

1. Log in to your **cPanel Dashboard**.
2. Under the **Domains** section, click **Domains** (or **Subdomains** in older cPanel versions).
3. Click **Create A New Domain**.
4. Enter your desired subdomain:
   ```
   api.almasignature.com
   ```
   *(or `demo-api.almasignature.com` if you prefer an isolated demo domain)*
5. **Document Root:** Uncheck *"Share document root"* and specify:
   ```
   public_html/api
   ```
6. Click **Submit**. cPanel will create the folder `/public_html/api/` and automatically issue a free Let's Encrypt SSL certificate (AutoSSL).

---

## Step 2: Create MySQL Database & User

1. In cPanel, navigate to **Databases** → **MySQL® Databases** (or use the **MySQL Database Wizard**).
2. **Create New Database:**
   - Enter database name: `almasignature`
   - *(cPanel will prefix this with your account username, e.g. `cpaneluser_almasignature`)*
   - Click **Create Database**.
3. **Create Database User:**
   - Scroll to **MySQL Users** → **Add New User**.
   - Username: `alma_admin` *(e.g. `cpaneluser_alma_admin`)*
   - Password: Click **Password Generator** (e.g. `AlmaLux#2026!SecureKey`).
   - Save this password. Click **Create User**.
4. **Add User to Database:**
   - Scroll to **Add User to Database**.
   - Select your user (`cpaneluser_alma_admin`) and database (`cpaneluser_almasignature`).
   - Click **Add**.
   - Check the box **ALL PRIVILEGES** and click **Make Changes**.

---

## Step 3: Import the Clean Demo Database

1. Back in cPanel, open **phpMyAdmin** under the **Databases** section.
2. In the left sidebar, click on your newly created database (e.g. `cpaneluser_almasignature`).
3. Click the **Import** tab at the top.
4. Click **Choose File** and select:
   ```
   C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom\database\alma-signature-custom-clean.sql
   ```
5. Leave all settings at default (`utf-8`, SQL format).
6. Scroll down and click **Go** (or **Import**).
7. You should see a green success banner: *"Import has been successfully finished, 8 tables created."*

---

## Step 4: Upload and Extract Backend Code

1. In cPanel, open **File Manager** (under **Files**).
2. Navigate to your subdomain's folder:
   ```
   public_html/api/
   ```
3. Click **Upload** in the top toolbar.
4. Select and upload the ready-made archive:
   ```
   C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom\alma-signature-backend.zip
   ```
5. Once upload reaches 100% (green), return to File Manager.
6. Right-click `alma-signature-backend.zip` and select **Extract**.
7. Extract into `/public_html/api/`.
8. Delete the `.zip` file after extraction to save space.

---

## Step 5: Configure Database Credentials

In cPanel File Manager, inside `/public_html/api/`:

### Method A: Create a `.env` File (Fastest)
1. In File Manager, click **+ File** and name it `.env`.
2. Right-click `.env` and select **Edit**.
3. Paste the following configuration with your actual cPanel values:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_DATABASE=cpaneluser_almasignature
   DB_USERNAME=cpaneluser_alma_admin
   DB_PASSWORD=YourGeneratedPassword123!
   ```
4. Click **Save Changes**.

*(Alternatively, you can edit `/public_html/api/config/database.php` directly).*

---

## Step 6: Test the API Health Check in Your Browser

Open a new browser tab and visit your live subdomain:
```
https://api.almasignature.com/api/health
```

You should receive an instant JSON response:
```json
{
  "success": true,
  "message": "Alma Signature API operational",
  "data": {
    "status": "healthy",
    "database": "connected",
    "products_count": 9,
    "timestamp": "2026-11-28T..."
  }
}
```

If you see `"products_count": 9`, your PHP backend and database are **100% operational**!

---

## Step 7: Connect Netlify Frontend to Your New Backend

Now we point the Netlify frontend to your live cPanel API:

1. Open your **Netlify Dashboard** → Select **`alma-signature-demo`**.
2. Go to **Site configuration** → **Environment variables**.
3. Click **Add a variable**:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://api.almasignature.com/api`
4. Click **Create variable**.
5. Trigger a new deploy (or rebuild locally with `npm run build` and drop `dist/` on Netlify).

---

## Step 8: Verify Live Customer & Admin Experience

Once connected, open [https://alma-signature-demo.netlify.app](https://alma-signature-demo.netlify.app):

1. **Homepage:** The 9 authentic perfume creations will now load dynamically with prices, descriptions, and flacon images.
2. **Admin Portal:** Visit `https://alma-signature-demo.netlify.app/admin/login`:
   - **Email:** `admin@almasignature.com`
   - **Password:** `alma-signature-admin-2026`
   - Submit the form. You will be logged in immediately without any `404` or JSON parse errors!
3. **Product Management:** Add, edit, change prices, or delete products live from your browser.
4. **Checkout:** Place test orders in the cart; they will be recorded in your cPanel database with zero mock behavior.
