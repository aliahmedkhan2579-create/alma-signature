# Alma Signature — Client Product Management Guide
**Beginner-Friendly Administrator Manual for Managing Luxury Fragrances**

- **Storefront URL**: `http://127.0.0.1:5173/`
- **Management Console**: `http://127.0.0.1:5173/admin/login`
- **Target Audience**: Store owners, inventory managers, and non-technical boutique staff
- **Platform Architecture**: Custom React 18 + Vite (Tailwind CSS v4) | Custom PHP REST API | MySQL 8.4

---

## 🧭 Executive Overview

The Alma Signature Management Console was engineered with simplicity similar to modern WordPress or Shopify stores. You do not need to write code, edit database tables, or hire a web developer to manage your fragrance catalog.

From your administrative dashboard, you can:
- Introduce new perfume creations to your online boutique.
- Update regular prices and launch promotional sale discounts.
- Adjust inventory stock counts whenever new bottles are bottled.
- Fine-tune olfactory notes (Top, Heart, and Base notes).
- Assign creations to the **Premium Collection** or **Classic Collection**.
- Remove retired perfumes with immediate storefront updates.

---

## 1. Product Management Capabilities Audit

Every product management feature was audited directly within the live backend code (`Product.php`), frontend components (`AdminProducts.jsx`), and MySQL database schema:

| Feature / Action | Supported? | How It Works in Alma Signature | Notes for Store Manager |
| :--- | :---: | :--- | :--- |
| **Add a New Product** | **YES** | Click `+ Add New Fragrance` button, complete form, and click `Publish Fragrance`. | Automatically generates SEO URL slug and publishes to storefront in real time. |
| **Edit Existing Product** | **YES** | Click the gold `Edit` button on any fragrance row in the Catalog Management table. | Pre-fills all existing data into the modal for one-click editing. |
| **Change Name & Description** | **YES** | Edit `Fragrance Name`, `Short Subtitle`, or `Full Artisanal Description` in the modal. | Short subtitle appears on catalog cards; full description appears on product details page. |
| **Change Product Price** | **YES** | Edit `Regular Price (PKR)` or enter an optional discounted `Sale Price (PKR)`. | If Sale Price is entered, the storefront automatically displays a red "Special Offer" tag. |
| **Upload / Replace Images** | **PARTIAL** | Select from authentic flacon image assets via the visual image dropdown with live preview. | Direct desktop file upload is not yet built; you choose from authentic flacon assets on server. |
| **Select Category** | **YES** | Choose from the `Fragrance Collection / Category` dropdown (`Premium`, `Classic`, `Men`, `Women`, `Unisex`). | Relates products to collection pages (`/collection/premium`, `/collection/classic`, `/shop`). |
| **Update Stock / Availability** | **YES** | Set `Stock Quantity` integer (e.g. `50`). | Automatically marks bottle as `instock` (>0) or `outofstock` (0). Displays color-coded badges. |
| **Remove a Product** | **YES** | Click `Delete` button on fragrance row and confirm prompt. | Immediately removes bottle from storefront and catalog. |
| **Restore a Deleted Product** | **NO** | Not supported (Permanent Delete). | Deletion is irreversible. Keep a note of details before deleting, or set Stock to `0` instead. |

---

## 2. Step-by-Step Client Guide

### A. How to Log In & Log Out

#### 1. Navigating to the Login Screen
1. Open your web browser (Google Chrome, Microsoft Edge, Safari, or Firefox).
2. Go to: `http://127.0.0.1:5173/admin/login` (or click **Patron Account** from the header and navigate to Admin Access).
3. You will see the black-and-gold **Administrative Console** portal.

#### 2. Signing In
1. Enter your **Administrative Email Address** (provided securely by your system administrator).
2. Enter your **Administrative Password**.
3. Click the gold button: **Enter Management Console**.
4. You will be logged in and redirected to the Executive Overview dashboard.

#### 3. Logging Out
1. In the left-hand navigation sidebar, look at the very bottom.
2. Click **Logout**.
3. Your secure session token is cleared and you are returned to the public boutique homepage.

---

### B. How to Add a New Fragrance

![Catalog Management Dashboard](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-catalog-management.png)

1. **Open Catalog Management**:
   - In the left administrative sidebar, click **✨ Products** (or navigate to `/admin/products`).
   - You will see the **Catalog Management** table showing all existing creations.
2. **Open the Creation Form**:
   - In the top-right corner, click the gold button: `+ Add New Fragrance`.
   - The **Add New Fragrance** modal will appear on screen.

![Add New Fragrance Modal](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-add-product-modal.png)

3. **Complete the Required Fields**:
   - **Fragrance Name \***: Enter the official product title (e.g., `Velvet Amber Extrait`).
   - **URL Slug \***: Automatically fills as you type your name (e.g., `velvet-amber-extrait-de-parfum`). This forms your website link.
   - **SKU**: Stock Keeping Unit code for atelier tracking (e.g., `ALMA-VAM-50`).
   - **Regular Price (PKR) \***: The official retail price in Pakistani Rupees (e.g., `9500`). Enter numbers only without commas.
   - **Sale Price (PKR)**: Optional promotional price (e.g., `8500`). Leave blank if the item is not on sale.
   - **Stock Quantity \***: Number of boxed bottles available in your atelier (e.g., `50`).
   - **Product Flacon Image**: Select the matching bottle photography from the dropdown list. The preview square on the right will instantly show the authentic bottle image.
   - **Fragrance Collection / Category \***: Select **Premium Collection** or **Classic Collection**.
   - **Olfactory Notes Pyramid**:
     - *Top Notes*: Opening scents (e.g., `Calabrian Bergamot, Saffron`).
     - *Heart Notes*: Core bouquet (e.g., `Damascus Rose, Smoked Amber`).
     - *Base Notes*: Long-lasting fixatives (e.g., `25-Year Aged Cambodian Oud, White Musk`).
   - **Short Subtitle**: One punchy sentence displayed on catalog cards.
   - **Full Artisanal Description**: Storytelling paragraph describing inspiration, ingredients, and projection.
4. **Publish**:
   - Click the gold button: **Publish Fragrance**.
   - A green banner will confirm: `New fragrance "<Name>" created successfully.`
5. **Verify on Website**:
   - Visit `http://127.0.0.1:5173/shop` in your browser.
   - Your new perfume will appear in the boutique catalog with its photograph, pricing, and notes!

---

### C. How to Edit an Existing Fragrance

![Edit Fragrance Modal](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/admin-edit-product-modal.png)

1. In the sidebar, click **✨ Products**.
2. Locate the fragrance in the table.
3. In the right-most column under **Actions**, click the **Edit** button.
4. The edit modal opens with all current details pre-filled.
5. **Make your changes**:
   - *To change price*: Type the new regular or sale price.
   - *To adjust inventory*: Update the stock quantity.
   - *To change bottle photo*: Select a different flacon from the dropdown.
   - *To update accords*: Adjust the Top, Heart, or Base notes.
6. Click **Save Changes**.
7. The table updates immediately, and changes reflect live on the website without page refresh.

---

### D. How to Remove a Fragrance

1. Navigate to **✨ Products**.
2. Find the perfume you want to delete.
3. Click the red **Delete** button.
4. A browser security prompt will appear asking:
   > *"Are you certain you wish to permanently delete '<Name>'? Warning: This action is permanent and cannot be undone."*
5. Click **OK** to confirm (or **Cancel** if you clicked by mistake).
6. A confirmation banner appears: `Fragrance "<Name>" permanently removed.`

#### ⚠️ Critical Information on Deletion:
- **Deletion is Permanent**: The system currently performs a permanent database deletion. The perfume cannot be restored from a trash folder.
- **Alternative (Recommended)**: If a perfume is temporarily out of season or awaiting oil imports, **do NOT delete it**. Instead, click **Edit**, set **Stock Quantity to 0**, and save. The website will keep your SEO ranking and display the item as sold out.
- **What Happens to Existing Customer Orders?**: If an older customer order contained this perfume, **the order record is NOT deleted**. The customer's order history still displays the fragrance title, purchase price, and order date intact because the database saves historical invoice snapshots.

---

## 3. Live Testing & Verification Report

A full end-to-end lifecycle test was conducted using a temporary test product (`QA Velvet Noir Test Flacon`):

| Test Stage | Action Taken | Result Observed | Verification Status |
| :--- | :--- | :--- | :---: |
| **1. Create** | Added `QA Velvet Noir Test Flacon`, Rs. 4,500 / Rs. 3,800, Stock: 20, Image: `executive.jpg`, Category: `Premium`. | Green success banner appeared. Row appeared in catalog table. | **PASS** |
| **2. Edit** | Updated regular price to Rs. 4,800, sale price to Rs. 4,200, and changed image to `royal-vale.jpg`. | Table refreshed instantly with Rs. 4,800 / Rs. 4,200 and cylindrical gold flacon thumbnail. | **PASS** |
| **3. Storefront Check** | Visited public store at `http://127.0.0.1:5173/shop`. | Test flacon appeared with updated prices and image. | **PASS** |
| **4. Delete** | Clicked `Delete` on test product and confirmed dialog. | Test product deleted. Green banner confirmed removal. Exactly 9 authentic creations remain. | **PASS** |
| **5. Order Integrity** | Checked orders table in database. | Zero customer records, orders, or production products were altered. | **PASS** |

---

## 4. Identified Missing Features & Recommended Improvements

During our technical audit of the dashboard, four areas were identified that can be improved for non-technical clients:

### 1. Direct Desktop Image File Upload
- **Current State**: The client selects from pre-existing image assets on the server via a dropdown (`executive.jpg`, `casaroma.jpg`, etc.).
- **Why It Matters**: If the client photographs a brand-new perfume bottle, they currently cannot click "Upload from Computer" directly in the browser; an image file must first be copied into the server's `uploads/` folder.
- **Recommended Solution**: Add a standard HTML5 `<input type="file" accept="image/*">` in the modal that automatically uploads new `.jpg` or `.webp` files to `/uploads/` and generates responsive thumbnails.

### 2. Soft-Delete / Trash Can ("Archive" Feature)
- **Current State**: Clicking `Delete` permanently removes the row from MySQL (`DELETE FROM products WHERE id = :id`).
- **Why It Matters**: If a non-technical staff member accidentally confirms deletion, the product and its descriptions cannot be restored without re-typing everything or restoring a database backup.
- **Recommended Solution**: Add a `deleted_at` timestamp column to the `products` table so deleted items move to an "Archived / Trash" tab where they can be restored with one click.

### 3. Quick Stock Toggle Switch
- **Current State**: Changing availability requires opening the edit modal and typing a number (`0` or `50`).
- **Why It Matters**: In busy retail operations, staff need to quickly mark a bottle "Out of Stock" with a single click.
- **Recommended Solution**: Add a 1-click toggle pill in the table column to switch between `In Stock` and `Sold Out` instantly.

### 4. Mobile Screen Modal Centering
- **Current State**: On very narrow mobile screens (under 640px), the modal uses `items-center` which can push the top inputs slightly above the screen fold.
- **Why It Matters**: If managing products from a smartphone, staff must scroll inside the modal container.
- **Recommended Solution**: Update modal CSS to `items-start md:items-center` so mobile viewports always display from the top of the form downward.

---

## 5. Common Mistakes & Solutions

| Common Mistake | What Happens | Simple Solution |
| :--- | :--- | :--- |
| **Entering "Rs." in Price Field** | Form shows an error or prevents typing. | Enter numbers only (e.g. `9500`, not `Rs. 9500`). The website automatically adds "Rs." and commas. |
| **Leaving Fragrance Name Empty** | Browser shows "Please fill in this field". | Every perfume must have a title before publishing. |
| **Sale Price Greater than Regular Price** | Item shows illogical discount tag. | Ensure Sale Price is lower than Regular Price (e.g., Regular: `10500`, Sale: `9500`). |
| **Deleting Instead of Marking Out of Stock** | Permanent loss of product description and accords. | Set **Stock Quantity to 0** instead of clicking Delete. |
| **Forgetting to Select a Category** | Product won't appear on `/collection/premium` or `/collection/classic`. | Always pick **Premium Collection** or **Classic Collection** from the dropdown. |

---

## 6. Pre-Publishing Checklist for the Client

Before clicking **Publish Fragrance**, review this 30-second checklist:

- [ ] **Fragrance Name** is capitalized and spelled correctly.
- [ ] **Regular Price** is set in whole numbers (e.g. `9500`).
- [ ] **Sale Price** is left blank unless offering an active discount.
- [ ] **Stock Quantity** reflects actual physical atelier inventory.
- [ ] **Flacon Image** is selected and verified in the live preview thumbnail.
- [ ] **Collection** is assigned to either Premium or Classic.
- [ ] **Top, Heart, and Base notes** are listed for customer guidance.
- [ ] **Short Subtitle** is concise (1–2 sentences).
- [ ] **Full Description** provides luxury brand storytelling.

---

## 7. Usability Verdict: Is It Easy for a Non-Technical Client?

### **Verdict: YES — Highly Usable, Clear, and Safe**

The Alma Signature Catalog Management system provides a clean, focused, and intuitive interface:
1. **Zero Coding Required**: All operations use clean web forms with dropdowns and buttons.
2. **Visual Image Selector**: Staff can see the bottle photo preview in real time before saving.
3. **Automatic URL Slugs**: Staff do not need to understand web URLs; the system automatically creates clean web addresses from fragrance names.
4. **Immediate Storefront Sync**: Changes save directly to the MySQL database and appear on the public storefront within 1 second.
5. **Sensible Safety Guard**: Delete actions require explicit browser confirmation to prevent accidental clicks.

With this guide, any boutique staff member or business owner can comfortably manage the perfume inventory without developer assistance.
