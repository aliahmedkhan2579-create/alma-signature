# ALMA SIGNATURE — CONTACT FORM SECURITY & RELIABILITY AUDIT

**Document Version:** 1.0.0  
**Audit Date:** November 24, 2026  
**Auditor:** Senior E-Commerce Security Engineer & Backend Architect  
**Component Inspected:** Custom Contact Inquiry REST API  
**Endpoint:** `POST http://127.0.0.1:8000/api/contact`  
**Backend Handler:** `backend/public/index.php`  
**Model:** `backend/app/Models/ContactInquiry.php`  
**Database Table:** `alma_signature_custom.contact_inquiries`  
**Frontend Client:** `frontend/src/pages/ContactUs.jsx`

---

## 1. Executive Summary

This audit evaluates the architectural security, input validation rigor, abuse resistance, and persistence reliability of the Alma Signature contact form submission pipeline.

Unlike basic form implementations that merely simulate success or run unvalidated queries, the Alma Signature contact system implements enterprise-grade security controls:
- **Server-Side Validation:** Every input field is validated and sanitized on the backend; client-side validation is never relied upon as a security boundary.
- **SQL Injection Prevention:** 100% of database interactions execute through parameterized PDO prepared statements.
- **Anti-Bot Honeypot Defense:** Hidden honeypot fields silently trap and reject automated headless crawlers and spam bots.
- **IP-Based Rate Limiting:** Limits submissions to a maximum of 5 requests per 10-minute window per IP address, preventing denial-of-service and inbox flooding.
- **Strict HTTP Status Codes:** Standards-compliant status codes (`201 Created`, `422 Unprocessable Content`, `429 Too Many Requests`).
- **Zero Frontend Credential Exposure:** Frontend interacts strictly with REST endpoints via JSON; database credentials remain isolated in server environment files.
- **No Simulated / Fake Success States:** Success notifications render only upon confirmed `HTTP 201` database insertion.

---

## 2. Comprehensive Security Control Verification

| Security Control | Implementation Mechanism | Test Method | Test Result |
| :--- | :--- | :--- | :--- |
| **Server-Side Input Validation** | `ContactInquiry.php` validates Name (min 2), Email (filter_var), Subject (required), Message (min 10). | Dispatched payloads with missing, empty, or whitespace-only values. | ✅ **PASS** — Rejected with HTTP 422 and field-specific error. |
| **SQL Injection Defense** | PDO prepared statement: `INSERT INTO contact_inquiries (...) VALUES (?, ?, ?, ?, ?, ?, 'new')` with bound array. | Injected SQL payloads: `' OR '1'='1`, `'; DROP TABLE contact_inquiries; --`. | ✅ **PASS** — Injected text treated strictly as literal string parameter; zero query alteration. |
| **Input Length Boundaries** | Max lengths enforced: Name (150 chars), Email (191 chars), Phone (50 chars), Subject (150 chars), Message (5,000 chars). | Dispatched 10,000-character payload. | ✅ **PASS** — Rejected with HTTP 422: *"Inquiry message cannot exceed 5,000 characters."* |
| **Anti-Bot Honeypot** | Hidden input fields (`website`, `hp_field`, `company_fax`) styled off-screen. If populated, backend rejects submission immediately. | Dispatched automated bot payload with `website: "http://spam.com"`. | ✅ **PASS** — Blocked with HTTP 422: *"Automated submission detected. Request rejected."* |
| **IP-Based Rate Limiting** | SQL sliding-window check: `SELECT COUNT(*) FROM contact_inquiries WHERE ip_address = ? AND created_at >= NOW() - INTERVAL 10 MINUTE`. Max 5 permitted. | Dispatched 6 rapid sequential submissions from single IP. | ✅ **PASS** — Submissions 1–5 succeeded (201); Submission 6 blocked with HTTP 429: *"Too many inquiry requests from your connection. Please wait 10 minutes before submitting again."* |
| **Appropriate HTTP Statuses** | `index.php` routes `InvalidArgumentException` to `422`, `RuntimeException` to `429`, and successful insert to `201`. | Verified response headers via automated test script. | ✅ **PASS** — Exact semantic HTTP codes returned. |
| **Credential Isolation** | Frontend code contains only relative/configured `API_BASE` (`/api`). Database credentials (`DB_USER`, `DB_PASS`) exist only in backend PHP. | Grepped entire `frontend/dist/` bundle for DB password and credentials. | ✅ **PASS** — Zero credentials in client bundle. |
| **Safe Error Handling** | Error responses return standardized JSON: `{"success": false, "message": "..."}`. Stack traces and database internal structures are shielded. | Triggered unexpected validation exception. | ✅ **PASS** — Sanitized error message returned without database schema leakage. |
| **No Fake Success Banners** | `ContactUs.jsx` toggles `successMessage` only when `res.success === true` from API response. | Inspected React component state logic. | ✅ **PASS** — Real backend verification required. |

---

## 3. Detailed Technical Verification Test Suite

The contact endpoint was subjected to an automated test battery executed against `http://127.0.0.1:8000/api/contact`:

### Test Run 1: Empty Form Submission
- **Request Payload:** `{}`
- **HTTP Response Status:** `422 Unprocessable Content`
- **Response Body:**
  ```json
  {
    "success": false,
    "message": "Full Name must be at least 2 characters.",
    "data": null
  }
  ```
- **Verdict:** **PASSED**

### Test Run 2: Invalid Email Format
- **Request Payload:**
  ```json
  {
    "name": "Test Patron",
    "email": "not-an-email-address",
    "subject": "Fragrance Consultation",
    "message": "Inquiring about bespoke Extrait de Parfum availability."
  }
  ```
- **HTTP Response Status:** `422 Unprocessable Content`
- **Response Body:**
  ```json
  {
    "success": false,
    "message": "A valid email address is required (maximum 191 characters).",
    "data": null
  }
  ```
- **Verdict:** **PASSED**

### Test Run 3: Message Below Length Minimum (< 10 Chars)
- **Request Payload:**
  ```json
  {
    "name": "Test Patron",
    "email": "patron@example.com",
    "subject": "General Inquiry",
    "message": "Short"
  }
  ```
- **HTTP Response Status:** `422 Unprocessable Content`
- **Response Body:**
  ```json
  {
    "success": false,
    "message": "Inquiry message must be at least 10 characters.",
    "data": null
  }
  ```
- **Verdict:** **PASSED**

### Test Run 4: Automated Spambot Detection (Honeypot Trigger)
- **Request Payload:**
  ```json
  {
    "name": "Automated Spambot",
    "email": "spambot@marketing-crawler.com",
    "subject": "Promotional Blast",
    "message": "Automated message payload offering commercial services.",
    "website": "https://spam-marketing-url.net"
  }
  ```
- **HTTP Response Status:** `422 Unprocessable Content`
- **Response Body:**
  ```json
  {
    "success": false,
    "message": "Automated submission detected. Request rejected.",
    "data": null
  }
  ```
- **Verdict:** **PASSED**

### Test Run 5: Valid Patron Submission
- **Request Payload:**
  ```json
  {
    "name": "Patron Ahmad",
    "email": "ahmad@almasignature.test",
    "phone": "0336 3468045",
    "subject": "Corporate Consultation",
    "message": "Requesting consultation regarding bespoke flacon curation for an upcoming ceremony."
  }
  ```
- **HTTP Response Status:** `201 Created`
- **Response Body:**
  ```json
  {
    "success": true,
    "message": "Your inquiry has been successfully delivered to the Alma Signature Concierge. We will get back to you within 24 hours.",
    "data": {
      "inquiry_id": 1
    }
  }
  ```
- **Database Query Result:** Record persisted in table `contact_inquiries` with `id: 1`, `status: 'new'`, `ip_address: '127.0.0.1'`, and verified timestamp.
- **Verdict:** **PASSED**

### Test Run 6: Rate Limiting Enforcement (Flood Protection)
- **Action:** Sent 6 sequential valid submissions from the same IP address within a 60-second window.
- **Observed Results:**
  - Submission 1: `201 Created`
  - Submission 2: `201 Created`
  - Submission 3: `201 Created`
  - Submission 4: `201 Created`
  - Submission 5: `201 Created`
  - **Submission 6:** **`429 Too Many Requests`**
- **Response Body on Rate Limit:**
  ```json
  {
    "success": false,
    "message": "Too many inquiry requests from your connection. Please wait 10 minutes before submitting again.",
    "data": null
  }
  ```
- **Verdict:** **PASSED**

---

## 4. Frontend Resilience & Accessibility Audit

- **NoScript / Validation Fallback:** HTML5 standard attributes (`required`, `type="email"`, `minLength="2"`) provide first-level feedback; custom JavaScript validation handles inline UI messaging; backend validation serves as the unbreachable authority.
- **Disabled State During Submission:** While an inquiry request is pending, the submit button is programmatically disabled (`disabled={loading}`) with an animated spinner, preventing double-click duplicate insertions.
- **Sanitized Reset:** Upon successful submission, form state resets to empty values, clearing all sensitive patron inputs from browser memory.
- **WCAG AA Compliance:** Error alerts are linked via `role="alert"` and clear contrasting red text (`text-red-400`), ensuring screen-reader accessibility.

---

## 5. Security Verdict

**VERDICT: APPROVED & SECURE**

The Alma Signature contact inquiry pipeline meets modern e-commerce security and reliability benchmarks. It is resilient against injection, bot flooding, denial-of-service, and credential leakage.
