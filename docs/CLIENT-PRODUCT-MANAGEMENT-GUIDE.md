# Alma Signature — Client Product Management Guide
**Beginner-Friendly Administrator Manual for Managing Luxury Fragrances**

- **Live Storefront (Vercel)**: `https://alma-signature-luxury.vercel.app`
- **Demo Storefront (Netlify)**: `https://alma-signature-demo.netlify.app`
- **Local Boutique Development**: `http://127.0.0.1:5173/`
- **Management Console Route**: `/admin/products`
- **Target Audience**: Store owners, inventory managers, and boutique staff (no coding required)
- **Architecture**: React 18 + Vite (Tailwind CSS v4) | Custom PHP REST API (PDO) | MySQL 8.4

---

## 🧭 Executive Overview

The Alma Signature Catalog Management system was built specifically so that anyone can manage the boutique catalog without technical skills, terminal commands, or database manipulation. 

From your browser, you can:
- **Introduce new perfumes** with high-resolution photography, olfactory notes, and pricing.
- **Update prices** in Pakistani Rupees (PKR) and launch promotional sale discounts.
- **Upload and preview new flacon photos** (JPG, PNG, WebP up to 5MB) or pick from authentic atelier master bottles.
- **Assign collections** (Premium, Classic, Men, Women, Unisex).
- **Control inventory counts** and toggle availability with one click (**In Stock** vs. **Mark Out of Stock**).
- **Search and filter** through your entire fragrance collection instantly.
- **Safely delete** retired items with confirmation prompts that safeguard customer order history.

---

## 1. Catalog Management Capabilities

| Capability | Status | How It Works | Client Benefit |
| :--- | :---: | :--- | :--- |
| **Add New Fragrance** | **READY** | Click `+ Add New Fragrance`, fill the 4-step tabbed form, and click `Publish Fragrance`. | Instant catalog publication with automated URL slug creation. |
| **Search Catalog** | **READY** | Type in the search box to find fragrances by title, notes, SKU, or slug. | Instant client-side filtering with one-click reset (`✕`). |
| **Filter by Collection** | **READY** | Click collection pills: *All Fragrances*, *Premium*, *Classic*, *Men*, *Women*, *Unisex*. | View exactly which fragrances belong to each luxury line. |
| **Filter by Inventory** | **READY** | Select *In Stock Only*, *Low Stock (≤ 5 units)*, or *Out of Stock*. | Never lose track of warehouse and bottling levels. |
| **Edit Fragrance** | **READY** | Click `Edit` on any product row or mobile card. | Pre-fills all existing data into the modal for seamless updates. |
| **Update Prices** | **READY** | Update `Regular Price (PKR)` or set a promotional `Sale Price (PKR)`. | Shows strikethrough discount and savings badge on storefront. |
| **Upload Custom Photo** | **READY** | Drag and drop or browse for an image file (.jpg, .png, .webp up to 5MB). | Server securely saves photo in `/uploads/` and links it to the product. |
| **Select Master Flacon** | **READY** | Select any of the 9 master photoshoot bottles with live preview. | Reuse high-end professional photography whenever needed. |
| **Quick Stock Toggle** | **READY** | Click `Mark Out of Stock` or `Mark In Stock` directly in the table. | 1-click availability update without opening the full edit form. |
| **Featured Signature** | **READY** | Check `Featured Signature: Highlight on Homepage`. | Displays the fragrance with a gold star badge and homepage showcase. |
| **Safe Deletion** | **READY** | Click `Delete` to open a dedicated modal with fragrance summary. | Eliminates accidental clicks; preserves historical customer orders. |
| **Mobile Responsiveness** | **READY** | View catalog on smartphones or tablets (< 768px). | Switches to touch-friendly cards for management on the go. |

---

## 2. Step-by-Step Client Instructions

### A. How to Log In & Access Products
1. Open your browser and navigate to:
   - **Local Development**: `http://127.0.0.1:5173/admin/login`
   - **Live Production**: `https://alma-signature-luxury.vercel.app/admin/login`
2. Enter your authorized administrator credentials:
   - **Email**: `admin@almasignature.com`
   - **Password**: *(Use your rotated strong administrator passkey)*
3. Click **Enter Management Console**.
4. In the left navigation menu, click **✨ Products** (or navigate to `/admin/products`).

---

### B. Overview of the Catalog Management Dashboard

![Catalog Management Dashboard](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-catalog-management.png)

The dashboard provides everything at a glance:
1. **Summary Metrics**: View total active perfumes, units in stock, low-stock warnings (≤ 5 units), and sold-out items.
2. **Search Bar**: Search by perfume title, aromatic notes (e.g. *saffron, bergamot, oud*), or SKU.
3. **Collection Filter Pills**: Easily switch between *All Fragrances (9)*, *Premium (5)*, *Classic (4)*, *Men (3)*, *Women (3)*, and *Unisex (3)*.
4. **Desktop Table & Mobile Cards**: Displays fragrance thumbnail, SKU, collection badges, regular and sale pricing, stock badges, and action buttons.

---

### C. How to Add a New Fragrance

![Add New Fragrance Modal](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-add-product-modal.png)

1. Click the gold button: `+ Add New Fragrance` in the top right.
2. The **New Vault Addition** modal opens with 4 guided tabs:

#### Tab 1: Fragrance Details
- **Fragrance Name \***: Enter the official title (e.g. `Imperial Saffron Oud`).
- **URL Slug \***: Auto-generates as you type (e.g. `imperial-saffron-oud-extrait`).
- **Primary Collection \***: Select from dropdown (*Premium Collection*, *Classic Collection*, *Men*, *Women*, or *Unisex*).
- **Concentration**: Default is `Extrait de Parfum`.
- **Volume**: Default is `50ml / 1.7 fl oz`.
- **SKU Reference**: Optional atelier inventory code (e.g. `ALMA-ISO-50`).
- **Featured Signature**: Check this box if you want this bottle spotlighted on the homepage.
- Click **Next Step →**.

#### Tab 2: Pricing & Stock
- **Regular Price (PKR) \***: Full retail price in Pakistani Rupees (e.g. `9500`). Numbers only.
- **Sale / Promotional Price (PKR)**: Optional promotional price (e.g. `8500`). Must be less than regular price.
- **Stock Quantity \***: Current bottled inventory (e.g. `50`).
- **Catalog Availability Status**: Choose `In Stock` or `Out of Stock`.
- Click **Next Step →**.

#### Tab 3: Flacon Photography & Image Upload

![Master Flacons Picker](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-flacon-presets.png)

You have two simple options:
- **Option 1 (Select From Master Flacons)**: Click any of the 9 master photoshoot bottles (*Executive, Royal Vale, Mauve, Blue Secrets, Senorita, Millionaire, Extreme Black, Dream Night, Casaroma*). The live preview updates instantly.

![Upload Custom Photo](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-flacon-upload.png)

- **Option 2 (Upload New Custom Photo)**: Click **Upload New Custom Photo**, then drag and drop or browse for your image file.
  - Allowed formats: `JPG`, `PNG`, `WebP`.
  - Maximum size: `5MB`.
  - The photo is verified, securely uploaded to the boutique server, and previewed in the card below.
- Click **Next Step →**.

#### Tab 4: Olfactory Pyramid & Story
- **Top Notes**: Opening scents (e.g. `Calabrian Bergamot, Rare Saffron, Cardamom`).
- **Heart Notes**: Core bouquet (e.g. `Bulgarian Rose, Smoked Amber`).
- **Base Notes**: Long-lasting sillage (e.g. `Cambodian Oud, White Musk`).
- **Short Subtitle**: One punchy sentence displayed on catalog cards.
- **Full Artisanal Story**: Detailed story for the product detail page.

3. Click **Publish Fragrance**.
4. A floating gold notification will confirm publication, and your new fragrance appears immediately in your store!

---

### D. How to Edit an Existing Fragrance
1. In the Catalog Management table, click **Edit** on the fragrance row.
2. The modal opens pre-filled with all current details.
3. Switch between tabs to update prices, replace the image, update stock numbers, or tweak fragrance notes.
4. Click **Save Changes**.
5. The catalog table and public storefront update instantly.

---

### E. Quick Stock Availability Toggle (1-Click)
If a fragrance runs out of stock temporarily:
1. In the **Stock & Availability** column of the table, locate the fragrance.
2. Click **Mark Out of Stock**.
3. The badge turns red (`Sold Out`), customer checkout is blocked, and the item displays as sold out on the storefront.
4. When bottles are restocked, click **Mark In Stock** to re-enable orders immediately!

---

### F. How to Safely Delete a Fragrance
1. Click the red **Delete** button next to the fragrance you wish to remove.
2. A dedicated safety modal appears showing the product image, title, SKU, and price.
3. Review the warning:
   > *"Are you certain you wish to permanently delete [Fragrance Name] from your active boutique catalog? Existing customer order history and accounting records will not be deleted."*
4. Click **Yes, Delete Fragrance** to confirm.
5. The fragrance is removed from the catalog.

> [!NOTE]
> **Customer Order Protection**: Deleting a perfume removes it from future catalog listings. It does **NOT** break or alter past customer order invoices or receipt records, which preserve their original purchase snapshot.

---

## 3. Important Hosting & Architecture Clarification

### How Alma Signature is Deployed:
1. **Frontend (Vercel & Netlify)**:
   - Live Vercel URL: `https://alma-signature-luxury.vercel.app`
   - Netlify Demo URL: `https://alma-signature-demo.netlify.app`
   - These platforms host the modern React 18 user interface.
2. **Backend & MySQL Database (Local & cPanel)**:
   - The dynamic REST API (`/api/*`) runs on PHP with a MySQL database.
   - When running on `localhost`, Vite connects directly to the local PHP backend on port `8000`.
   - **For Live Domain Dynamic Functionality**: The complete backend is packaged in `alma-signature-backend.zip` with clean database dump `database/alma-signature-custom-clean.sql`. Once uploaded to your cPanel hosting account, all dynamic logins, customer checkout, orders, and product modifications will operate seamlessly on your live public domain.

---

## 4. Troubleshooting & Best Practices

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **"Fragrance Name is required"** | Name input was left blank. | Enter the official fragrance title in Tab 1 before saving. |
| **"Sale Price must be less than Regular Price"** | Sale price entered was higher than regular price. | Ensure sale price is a discount (e.g. Regular `9500`, Sale `8500`). |
| **"File exceeds maximum allowed size of 5MB"** | Uploaded photograph is too large. | Resize or compress the image under 5MB using any image editor or online tool. |
| **"Invalid image format"** | Uploaded file was not an image (e.g. PDF or DOC). | Only upload standard image formats (`JPG`, `PNG`, `WebP`). |
| **Product doesn't show in Premium Collection** | Collection was set to Classic or Men only. | Open Edit modal, go to Tab 1, and ensure `Primary Collection` is set to `Premium Collection`. |
