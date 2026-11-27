# ALMA SIGNATURE — CONTACT US PAGE AUDIT & FUNCTIONAL VERIFICATION

**Document Version:** 1.0.0  
**Audit Date:** November 24, 2026  
**Auditor:** Full-Stack QA Engineer & E-Commerce Security Specialist  
**Route Inspected:** `/contact` & `/contact-us` (`http://127.0.0.1:5173/contact`)  
**Backend API Endpoint:** `POST http://127.0.0.1:8000/api/contact`  
**Database Table:** `alma_signature_custom.contact_inquiries`  
**Design System:** Noir & Antique Gold (`#070707`, `#121212`, `#1a1a1a`, `#d4af37`, `#f3e5ab`)

---

## 1. Executive Summary

The Contact Us page (`/contact`) has been redesigned as a dedicated **Client Concierge & Direct Inquiry Portal**. Unlike prototype designs with non-functional buttons or fake client notifications, this page is fully wired into a custom PHP MVC REST API and MySQL database.

Every inquiry submitted through the form is:
1. Validated strictly on both client-side and server-side.
2. Persisted directly into the MySQL database (`contact_inquiries` table).
3. Assigned a tracking status (`new`) and exact timestamp.
4. Confirmed to the patron with a clear on-screen confirmation banner.

All contact information displayed matches the client's verified data: official email `alma.signatureperfumes@gmail.com`, direct contact phone `0336 3468045` (without unverified third-party labels), Karachi free shipping, and nationwide flat shipping.

---

## 2. Information Architecture & Concierge Cards

### 2.1 Hero Section
- **Branding:** Centered Alma Signature emblem with radial gold glow.
- **Eyebrow:** `"CLIENT CONCIERGE · BESPOKE ASSISTANCE"`.
- **Headline:** *"We're Here to Assist You"*.
- **Sub-Headline:** *"Connect with Alma Signature for assistance with your perfume orders, fragrance profiling, and bespoke gifting enquiries."*

### 2.2 Direct Channel Showcase (4 Luxury Cards)
1. **Direct Phone:**
   - Label: `Direct Call`
   - Number: `0336 3468045`
   - Active link: `tel:03363468045`
   - Note: Strictly verified as contact phone; no unverified WhatsApp claims.
2. **Official Email:**
   - Label: `Email Inquiries`
   - Address: `alma.signatureperfumes@gmail.com`
   - Active link: `mailto:alma.signatureperfumes@gmail.com`
   - Response Commitment: Response within 24 hours.
3. **Dispatch & Delivery Terms:**
   - Label: `Shipping & Delivery`
   - Terms: Free delivery in Karachi | Flat Rs. 250 Nationwide.
   - Transit: 3–4 working days.
4. **Atelier Concierge Hours:**
   - Label: `Atelier Hours`
   - Hours: Monday – Saturday: 10:00 AM – 8:00 PM (PKT).
   - Origin: Karachi, Pakistan.

---

## 3. Real Backend API & Database Implementation

### 3.1 Database Schema
The database table `contact_inquiries` was created in `alma_signature_custom` with the following structure:
```sql
CREATE TABLE IF NOT EXISTS contact_inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(191) NOT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    subject VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    status ENUM('new', 'in_progress', 'resolved', 'archived') DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3.2 Server-Side PHP Validation & Model (`ContactInquiry.php`)
Location: `backend/app/Models/ContactInquiry.php`
- **Name:** Minimum 2 characters, maximum 150 characters, trimmed of whitespace.
- **Email:** Validated against `FILTER_VALIDATE_EMAIL`.
- **Phone:** Optional; sanitized if provided.
- **Subject:** Required, maximum 150 characters.
- **Message:** Minimum 10 characters, maximum 5,000 characters.
- **Security:** Full PDO prepared statements (`INSERT INTO contact_inquiries ... VALUES (?, ?, ?, ?, ?, ?, 'new')`), mitigating SQL injection risks.
- **IP Capture:** Stores client IP address (`$_SERVER['REMOTE_ADDR']`) for inquiry verification.

### 3.3 REST API Route
Location: `backend/public/index.php`
- Method: `POST /api/contact`
- Handler: Parses JSON payload via `json_decode(file_get_contents('php://input'), true)`.
- Success Response (HTTP 201 Created):
  ```json
  {
    "success": true,
    "message": "Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours.",
    "data": {
      "inquiry_id": 2
    }
  }
  ```
- Error Response (HTTP 422 Unprocessable Content):
  ```json
  {
    "success": false,
    "errors": {
      "name": "Please provide your full name (minimum 2 characters).",
      "email": "Please provide a valid email address.",
      "message": "Please provide an inquiry message of at least 10 characters."
    }
  }
  ```

---

## 4. End-to-End Functional Test Results

### 4.1 Test Case 1: Empty Form Submission (Validation Check)
- **Action:** Clicked `Transmit Inquiry` button on an untouched form.
- **Observed Behavior:** Form prevented dispatch; highlighted missing inputs with inline red alerts:
  - Full Name: *"Please provide your full name (minimum 2 characters)."*
  - Email: *"Please provide a valid email address."*
  - Message: *"Please provide an inquiry message of at least 10 characters."*
- **Result:** **PASS** (Screenshot: `contact-validation-errors.png`).

### 4.2 Test Case 2: Valid Patron Form Submission
- **Test Data Input:**
  - Name: `Tariq Mehmood`
  - Email: `tariq.mehmood@example.com`
  - Phone: `0336 3468045`
  - Subject: `Corporate & Bespoke Gifting`
  - Message: `Please advise on bespoke gift box curation for our upcoming family celebration in Karachi.`
- **Action:** Clicked `Transmit Inquiry`.
- **Network Call:** `POST http://127.0.0.1:8000/api/contact` -> **HTTP 201 Created**.
- **UI Confirmation:** Green/Gold success alert appeared:
  > *"Message Delivered Successfully · Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours."*
- **Form Reset:** Form automatically cleared input values ready for next inquiry.
- **Result:** **PASS** (Screenshot: `contact-submission-success.png`).

### 4.3 Test Case 3: MySQL Database Verification
Executed query directly against MySQL 8.4 port 10041:
```sql
SELECT id, name, email, phone, subject, LEFT(message, 50) AS preview, status, created_at 
FROM contact_inquiries WHERE id = 2;
```
**Database Record Found:**
| id | name | email | phone | subject | preview | status | created_at |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **2** | Tariq Mehmood | tariq.mehmood@example.com | 0336 3468045 | Corporate & Bespoke Gifting | Please advise on bespoke gift box curation for our | new | 2026-11-24 12:17:32 |

- **Verification:** **CONFIRMED** — Record 100% persisted with real data and timestamp.

---

## 5. Visual Evidence & Artifacts

- **Desktop (1920×1080) Screenshot:**  
  [contact-desktop-1920.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/contact-desktop-1920.png)  
  *(Artifact: [contact-desktop-1920.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/brain/839713bc-c2f1-43ab-b50c-81eb04ac0a71/screenshots/contact-desktop-1920.png))*

- **Mobile (375×812) Screenshot:**  
  [contact-mobile-375.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/contact-mobile-375.png)  
  *(Artifact: [contact-mobile-375.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/brain/839713bc-c2f1-43ab-b50c-81eb04ac0a71/screenshots/contact-mobile-375.png))*

- **Form Validation Errors Screenshot:**  
  [contact-validation-errors.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/contact-validation-errors.png)  
  *(Artifact: [contact-validation-errors.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/brain/839713bc-c2f1-43ab-b50c-81eb04ac0a71/screenshots/contact-validation-errors.png))*

- **Form Submission Success Screenshot:**  
  [contact-submission-success.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/scratch/alma-signature-custom/docs/screenshots/contact-submission-success.png)  
  *(Artifact: [contact-submission-success.png](file:///C:/Users/LAPTOP%20LAB/.gemini/antigravity/brain/839713bc-c2f1-43ab-b50c-81eb04ac0a71/screenshots/contact-submission-success.png))*

---

## 6. QA Verification Sign-off

- [x] Official email: `alma.signatureperfumes@gmail.com` with clickable `mailto:` link
- [x] Official phone: `0336 3468045` with clickable `tel:` link (no unverified WhatsApp claims)
- [x] Delivery terms accurately stated: Free in Karachi, Rs. 250 Nationwide (3–4 days)
- [x] Form fields validated on both frontend and backend
- [x] Backend endpoint `POST /api/contact` operational (HTTP 201)
- [x] Database table `contact_inquiries` stores real inquiries with timestamp
- [x] Responsive layout verified on desktop (1920×1080) and mobile (375×812)
- [x] Customer assistance links provided to Shipping, Return, and Privacy policies
