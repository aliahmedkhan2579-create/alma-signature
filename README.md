# Alma Signature — Custom-Coded Luxury Perfume E-Commerce System

An artisan, full-stack e-commerce web application engineered exclusively for **Alma Signature**, a Pakistani luxury perfume brand crafting Extrait de Parfum using 100% pure imported perfume oils.

This application represents a complete, ground-up architectural migration away from WordPress and WooCommerce into a bespoke, high-performance, custom-coded stack.

---

## 🌟 Key Features

1. **Independent Custom Architecture**:
   - Zero dependencies on WordPress or WooCommerce.
   - High-performance React 18 frontend with Vite.
   - Scalable PHP/Laravel-style REST API backend.
   - Normalized MySQL 8 relational database.
2. **Luxury Visual Identity**:
   - Signature Obsidian Black (`#0b0b0b`) and Antique Gold (`#d4af37`) palette.
   - Haute-parfumerie typography featuring *Cinzel* (headings) and *Montserrat* (body).
   - Bespoke product cards with olfactory pyramids (Top, Heart, Base notes), stock badges, and rapid cart actions.
3. **Automated Dynamic Delivery Calculation**:
   - **Karachi Metropolitan**: Automatically detected for **Complimentary Delivery (Rs. 0)** handled by Alma Signature's direct fleet.
   - **Nationwide (All other cities in Pakistan)**: Automatically calculated at a flat **Rs. 250**.
4. **Authentic 9-Perfume Catalog**:
   - Preserves all 9 authentic Alma Signature perfumes: *Executive, Royal Vale, Mauve, Blue Secrets, Senorita, Millionaire, Extreme Black, Dream Night, and Casaroma*.
   - Accurate pricing in Pakistani Rupees (PKR `Rs.`), descriptions, SKUs, and authentic high-resolution studio photographs.
5. **Compliant Payment Workflows**:
   - **Cash on Delivery (COD)**: Available nationwide.
   - **Direct Bank Transfer (BACS)**: With client bank instructions and admin payment verification.
   - *No unapproved or unconfigured payment gateways are activated.*
6. **Exclusive 15-Day Return Guarantee**:
   - Customer-facing return application flow for bottles opened with &le;10% fragrance used.
   - Dedicated administrative authorization console.
7. **Custom Admin Management Suite**:
   - Real-time revenue, order count, and low-inventory analytics.
   - Complete order status workflow (Pending &rarr; Processing &rarr; Shipped &rarr; Delivered &rarr; Cancelled).
   - One-click Bank Transfer payment verification.
   - Product catalog editor with olfactory notes, pricing, and stock controls.
   - Store settings editor for delivery fees and concierge coordinates.

---

## 🏗️ Technical Stack

| Layer | Technology | Port / URL |
|---|---|---|
| **Frontend** | React 18, Vite, React Router v7, Tailwind CSS / Custom CSS | `http://127.0.0.1:5173` |
| **Backend REST API** | PHP 8.1+ / Modern MVC Router, PDO, Token Auth | `http://127.0.0.1:8000` |
| **Database** | MySQL 8.4 (`alma_signature_custom`) | `127.0.0.1:10041` |
| **Media Assets** | High-res client photography & brand vectors | `/uploads/` |

---

## 📁 Repository Structure

```
alma-signature-custom/
├── backend/
│   ├── app/
│   │   └── Models/          # Product, Order, User, Category, Setting, ReturnRequest
│   ├── config/              # database.php, admin_token.txt
│   └── public/              # Front-controller (index.php), static uploads
├── frontend/
│   ├── src/
│   │   ├── assets/          # Logos and product photographs
│   │   ├── components/      # Navbar, Footer, ProductCard, CartDrawer, Hero
│   │   ├── context/         # AuthContext, CartContext
│   │   ├── pages/           # Home, Shop, Collections, Details, Cart, Checkout, etc.
│   │   │   └── admin/       # AdminDashboard, Orders, Products, Returns, Settings
│   │   └── services/        # api.js client
│   ├── index.html
│   └── vite.config.js
├── database/
│   ├── schema.sql           # Normalized database structure
│   ├── seed.sql             # 9 perfumes, categories, settings, admin account
│   └── alma-signature-custom-clean.sql  # Pristine production dump
├── docs/
│   ├── LOCAL-SETUP-GUIDE.md
│   ├── ADMIN-GUIDE.md
│   ├── CLIENT-APPROVAL-CHECKLIST.md
│   └── TEST-REPORT.md
└── README.md
```

---

## 🚀 Quick Launch

### 1. Database
Ensure MySQL is running on `127.0.0.1:10041` (or your configured port).
Import `database/alma-signature-custom-clean.sql`.

### 2. Backend REST API
```bash
cd backend
php -S 127.0.0.1:8000 -t public
```

### 3. Frontend Storefront
```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```
Visit `http://127.0.0.1:5173` in your browser.

---

## 🔐 Administrative Access & Security

- **Portal URL**: `http://127.0.0.1:5173/login` &rarr; Redirects to `/admin`
- **Official Admin Email**: `admin@almasignature.com`
- **Authentication**: High-security cost-12 bcrypt password hashing with dedicated session tokens.
- **Credential Storage**: Administrative credentials and server secrets are strictly configured in `backend/.env.local` (excluded from git/public archives). Refer to internal server environment configuration.

---

## 📞 Official Brand Coordinates

- **Brand**: Alma Signature
- **Email**: `alma.signatureperfumes@gmail.com`
- **Contact Phone**: `0336 3468045` *(WhatsApp verification pending client confirmation)*
- **Atelier Location**: Karachi, Pakistan
