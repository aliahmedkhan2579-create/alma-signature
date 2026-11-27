# Alma Signature — Local Development & Setup Guide

This guide details the step-by-step instructions for running the Alma Signature custom-coded e-commerce system locally on Windows, macOS, or Linux.

---

## 📋 System Prerequisites

1. **PHP**: Version 8.1 or higher (with `pdo_mysql`, `mysqli`, `curl`, and `mbstring` extensions enabled in `php.ini`).
2. **Node.js**: Version 18.x, 20.x, or 22.x with `npm`.
3. **MySQL**: Version 8.0 or higher.
4. **Local Port Availability**:
   - Port `10041` (MySQL default in LocalWP) or `3306` (standard MySQL)
   - Port `8000` (Backend REST API)
   - Port `5173` (Frontend Vite dev server)

---

## 🗄️ Step 1: Database Initialization

1. Connect to your MySQL server:
   ```bash
   mysql -u root -p -h 127.0.0.1 -P 10041
   ```
2. Create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS `alma_signature_custom` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Import the clean production seed file:
   ```bash
   mysql -u root -p -h 127.0.0.1 -P 10041 alma_signature_custom < database/alma-signature-custom-clean.sql
   ```
4. Verify the database credentials in `backend/config/database.php`:
   ```php
   return [
       'host' => '127.0.0.1',
       'port' => 10041, // Update if your local MySQL runs on 3306
       'database' => 'alma_signature_custom',
       'username' => 'root',
       'password' => 'root', // Update to match your local MySQL root password
       'charset' => 'utf8mb4'
   ];
   ```

---

## ⚙️ Step 2: Backend REST API Launch

1. Open a new terminal window in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Start the PHP built-in web server:
   ```bash
   php -S 127.0.0.1:8000 -t public
   ```
3. Verify that the API is alive by visiting `http://127.0.0.1:8000/api/health` in your browser or executing:
   ```bash
   curl http://127.0.0.1:8000/api/health
   ```
   Expected response:
   ```json
   {"success":true,"message":"Alma Signature API operational","data":{"status":"healthy","database":"connected","products_count":9}}
   ```

---

## 💻 Step 3: Frontend Web Application Launch

1. Open a second terminal window in the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (if not already cached):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
4. Open `http://127.0.0.1:5173` in your browser.

---

## 🧪 Step 4: Verification Checklist

1. **Homepage**: Confirms luxury hero section, brand features, and featured perfumes.
2. **Shop Catalog**: Confirms all 9 perfume products render with images, prices in PKR (`Rs.`), and category filters.
3. **Cart & Karachi Delivery**:
   - Add a perfume to cart.
   - Select destination **Karachi** &rarr; Delivery calculates as **Rs. 0 (Free Delivery)**.
   - Select destination **Lahore / Islamabad** &rarr; Delivery calculates as **Rs. 250**.
4. **Checkout**:
   - Place a test order using Cash on Delivery (COD) or Direct Bank Transfer.
5. **Admin Access**:
   - Navigate to `http://127.0.0.1:5173/login`.
   - Sign in with `admin@almasignature.com` / `alma-signature-admin-2026`.
   - Admin console opens with live analytics, order management, and stock controls.
