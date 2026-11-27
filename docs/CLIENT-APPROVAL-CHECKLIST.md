# Alma Signature — Client Production Approval Checklist

**Maison**: Alma Signature  
**Version**: 1.1.0 (Full UI/UX Redesign & Security Hardened)  
**Date**: November 2026  
**Auditor**: Senior Full-Stack Architecture, UI/UX Design & Security Team  

---

## ⚠️ Critical Items Flagged for Official Client Sign-Off

The following technical and operational items have been isolated during the UI/UX redesign and security audit, and require formal client verification before live commercial deployment:

### 1. ⚠️ Direct Bank Transfer (BACS) Account Credentials
* **Current Status**: Marked as `Awaiting Client Approval` in settings and checkout to ensure no real money is diverted during staging.
* **Client Action Required**: Provide official corporate banking details:
  - Bank Name (e.g., Meezan Bank Limited, HBL, Bank Alfalah)
  - Account Title (Exact name registered on corporate account)
  - Account Number
  - International Bank Account Number (IBAN - 24 alphanumeric characters)
* **Configuration Location**: Can be entered directly into the custom Admin Console at `http://127.0.0.1:5173/admin/settings`.

### 2. ⚠️ Contact Phone & WhatsApp Verification
* **Current Status**: Labeled on the website as `Contact Phone: 0336 3468045`.
* **Client Action Required**: Confirm whether this phone number is also the official WhatsApp Business line for customer chat support. Once confirmed, the WhatsApp link will be activated.

### 3. ⚠️ Physical Stock Count Confirmation
* **Current Status**: Marked in the storefront as *"Available in Atelier • Hand-poured in Small Batches"*. In accordance with audit rules, the previously configured 50 units per perfume is treated as unconfirmed placeholder inventory.
* **Client Action Required**: Confirm initial physical bottle counts per fragrance (*Executive, Royal Vale, Mauve, Blue Secrets, Senorita, Millionaire, Extreme Black, Dream Night, Casaroma*) for live inventory tracking.

### 4. ⚠️ Return Policy Clause on Damaged / Incorrect Products
* **Current Policy Specification**: Under Alma Signature's brand rules:
  - 15-day return window applies to opened bottles with &le;10% fragrance used.
  - Return dispatch proof is required from the customer.
  - **Clause under review**: The client's original brief noted that *damaged or incorrect products are not accepted under this policy*.
* **Auditor Recommendation & Risk Advisory**:
  - In standard Pakistani e-commerce and consumer protection regulations, customers who receive damaged in transit or incorrect items are normally granted immediate replacement or refund.
  - *Client Sign-off Required*: Confirm whether damaged/incorrect items are strictly excluded from the standard 15-day trial, or whether they should be handled under a separate immediate transit warranty protocol.
  - The frontend currently features a clear disclosure notice to patrons in `ReturnRefundPolicy.jsx` explaining this distinction.

---

## ✅ Verified Commercial Specifications

| Feature | Verified Configuration | Status |
|---|---|---|
| **Brand Identity** | Alma Signature | Approved |
| **Official Email** | `alma.signatureperfumes@gmail.com` | Verified |
| **Contact Phone** | `0336 3468045` | Verified |
| **Maison Tagline** | *"Crafted with 100% Pure Imported Perfume Oils for a Lasting Impression."* | Verified |
| **Local Currency** | Pakistani Rupee (`PKR`, `Rs.`) | Verified |
| **Karachi Delivery** | **Complimentary (Rs. 0)** via Alma Signature direct fleet | Verified |
| **Nationwide Delivery** | **Flat Rs. 250** (3–4 working days nationwide) | Verified |
| **Authentic Catalog** | All 9 perfumes preserved with authentic pricing and olfactory pyramids | Verified |
| **Client Assets** | Authentic gold emblem (`Almalogo.png`) and composite header logo | Verified |
| **Security State** | Default credentials rotated; zero hardcoded passwords or tokens | Verified |

---

## ✍️ Client Approval Signature

**Approved By**: ___________________________________  
**Title / Designation**: ___________________________________  
**Date**: ___________________________________  
**Signature**: ___________________________________  
