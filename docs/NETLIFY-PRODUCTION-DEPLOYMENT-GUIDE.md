# Alma Signature — Netlify Production Deployment Guide

**Project Location:** `C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom\`  
**Target Platform:** Netlify (Edge Frontend CDN) + Production PHP REST API & MySQL 8.4 Database  
**Date:** November 28, 2026  
**Architecture:** React 18 / 19 + Vite + Tailwind CSS v4 | Custom PHP REST API | MySQL 8.4  

---

## 🧭 Executive Summary

Your Alma Signature storefront is now fully configured and ready for production deployment on **Netlify**.

All necessary configuration files have been created, tested, and committed to your local Git repository:
1. **[frontend/netlify.toml](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/frontend/netlify.toml)**: Configures the Vite build command, publish directory (`dist`), Node 20 environment, and immutable asset caching.
2. **[frontend/public/_redirects](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/frontend/public/_redirects)**: Handles single-page application (SPA) routing, ensuring that direct visits and browser refreshes on routes like `/shop`, `/collection/premium`, `/about`, and `/admin/*` resolve properly with HTTP 200.
3. **[netlify.toml](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/netlify.toml)**: Root-level Netlify configuration enabling deployment from the repository root with base directory set to `frontend`.
4. **Production Build Verified**: `frontend/dist` compiles in **1.35 seconds** with zero errors.

---

## 1. How to Deploy the Frontend to Netlify

You have two fast, beginner-friendly options:

### Option A: Instant Drag & Drop (Live in 30 Seconds — 100% Free)
1. Open your web browser and go to: **[https://app.netlify.com/drop](https://app.netlify.com/drop)**
2. Sign in to your Netlify account (or sign up for free with GitHub/Email).
3. Open your file explorer to:  
   `C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom\frontend\dist\`
4. Drag the entire **`dist`** folder and drop it into the upload box on Netlify.
5. Netlify will instantly upload and publish your website with a secure live URL (e.g. `https://alma-signature-xxxx.netlify.app`) and automatic HTTPS SSL certificate.

---

### Option B: GitHub Continuous Deployment (Recommended for Automatic Updates)
1. Create a **Private Repository** on your GitHub account (e.g. `alma-signature-custom`).
2. Push your project from your terminal:
   ```bash
   cd "C:\Users\LAPTOP LAB\.gemini\antigravity\scratch\alma-signature-custom"
   git remote add origin https://github.com/<your-username>/alma-signature-custom.git
   git push -u origin master
   ```
3. Go to [app.netlify.com](https://app.netlify.com) and click **"Add new site" > "Import an existing project"**.
4. Select **GitHub** and choose your `alma-signature-custom` repository.
5. Netlify will automatically detect your configuration:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
6. Click **Deploy alma-signature-custom**. Every future Git push will automatically build and deploy.

---

## 2. Critical Backend & Database Architecture

### The Architectural Reality
Like Vercel, **Netlify is an Edge CDN for static assets and serverless functions; it does NOT host persistent MySQL databases or custom multi-file PHP REST APIs.**

To have a **genuinely working live luxury e-commerce store** where customers can browse live products, add items to cart, place orders, and manage inventory via the admin console:

1. **Host the PHP Backend & MySQL Database**:
   - **Best Choice ($0/mo)**: Upload `backend/` to a subdomain (e.g. `api.almasignature.com`) on your existing cPanel/domain hosting and import `database/alma-signature-custom-clean.sql` into MySQL.
   - **Cloud Choice ($5/mo)**: Deploy `backend/` to Railway.app or Render as a managed PHP container with managed MySQL.
2. **Connect the Backend to Netlify**:
   - In your Netlify dashboard, go to **Site configuration > Environment variables**.
   - Add variable:
     - **Key**: `VITE_API_BASE_URL`
     - **Value**: Your live backend URL (e.g. `https://api.almasignature.com`).
   - Trigger a deploy. Your Netlify frontend will now communicate directly with your live database!

---

## 3. Configuration Files Summary

### `frontend/netlify.toml`
```toml
[build]
  publish = "dist"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### `frontend/public/_redirects`
```text
/*    /index.html   200
```
