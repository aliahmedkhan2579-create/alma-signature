# Alma Signature — Administrator Operations Manual

This guide describes how store managers and concierge administrators operate the custom-coded Alma Signature Management Console.

---

## 🔐 Administrative Access

- **Login URL**: `http://127.0.0.1:5173/login`
- **Default Official Admin Account**:
  - **Email**: `admin@almasignature.com`
  - **Password**: `alma-signature-admin-2026`
- **Security Protocol**:
  - The backend uses secure bcrypt password hashing and 256-bit API bearer tokens.
  - Logging in automatically stores the bearer token in your session and redirects authorized staff directly to the `/admin` console.

---

## 🧭 Dashboard Modules

### 1. Executive Overview (`/admin`)
- **Gross Revenue**: Total value in PKR of verified customer orders.
- **Order Count**: Real-time counter of total orders placed and pending orders requiring dispatch.
- **Inventory Watch**: Immediate count of perfumes with &le;10 units remaining.
- **15-Day Return Concierge**: Notification of pending customer return applications.
- **Recent Orders Table**: Displays the 5 most recent orders with instant links to process them.

### 2. Orders Management (`/admin/orders`)
- **Order Status Progression**:
  - `Pending`: Initial order received.
  - `Processing`: Perfume being macerated, packaged, and labeled for dispatch.
  - `Shipped`: Parcel handed over to courier or private Karachi delivery fleet.
  - `Delivered`: Successful handover to patron.
  - `Cancelled`: Customer request or non-payment.
- **Bank Transfer (BACS) Verification**:
  - Customers choosing Direct Bank Transfer provide a bank transaction reference.
  - Administrators review the transaction against their Meezan Bank / corporate statement.
  - Clicking **Verify Payment** marks the payment status from `pending` to `verified` in real time.

### 3. Perfume Catalog & Olfactory Architecture (`/admin/products`)
- **Add New Fragrance**:
  - Click `+ Add New Fragrance` to open the creation modal.
  - Enter Name, unique URL Slug, SKU, Regular Price (PKR), Sale Price (optional), and Stock Quantity.
  - Specify the 3-tier Olfactory Pyramid:
    - **Top Notes**: Volatile opening notes (e.g. Bergamot, Pink Pepper, Sicilian Lemon).
    - **Heart Notes**: Core bouquet (e.g. Damascus Rose, Birch Wood, Tuscan Iris).
    - **Base Notes**: Grounding fixatives (e.g. Aged Ambergris, Cambodian Oud, White Musk).
  - Assign category: *Haute Parfumerie (Premium)*, *Artisan Parfumerie (Classic)*, *Prestige*, or *Private Reserve*.
- **Live Inventory Updates**:
  - Edit prices or replenish stock levels at any time.

### 4. 15-Day Return Concierge (`/admin/returns`)
- Under Alma Signature's luxury policy, customers may apply to return opened perfumes within 15 days if &le;10% of the fragrance has been consumed.
- Review submitted applications showing Order Number, Perfume Name, Reason, Usage percentage, and customer notes/dispatch tracking slip.
- Click **Approve** or **Reject** with one click.
- Once the returned bottle is physically inspected at the Karachi atelier, click **Mark Refunded**.

### 5. Patron Directory (`/admin/customers`)
- Complete directory of registered fragrance patrons, including contact phone, email coordinates, destination city, and order count.

### 6. Store Settings (`/admin/settings`)
- **Logistics Rates**:
  - Update Karachi complimentary rate (default `Rs. 0.00`).
  - Update nationwide flat shipping rate (default `Rs. 250.00`).
- **Official Coordinates**:
  - WhatsApp / Concierge phone: `0336 3468045`
  - Store email: `alma.signatureperfumes@gmail.com`
- **Banking Coordinates**:
  - Configure Bank Name, Account Title, Account Number, and IBAN for Direct Bank Transfer receipts.
