# EduCore AMS — Version 5

## Current State
Fully functional Academic Management System with Admin/Teacher/Student/Parent roles, 20+ modules, on-chain storage, Internet Identity login, PDF/Excel export, analytics, messaging, and all prior features. Backend has SchoolSettings type (name, year, term, dates, principal, address, phone). Frontend has a Settings page for admin.

## Requested Changes (Diff)

### Add
- **School Branding Customization** in admin Settings page:
  - Upload/set school logo (stored via blob-storage, URL persisted in settings)
  - Set school primary color (hex color picker)
  - Set school accent color
  - School name in settings already exists; ensure it propagates to sidebar header and top bar
- **Payment Gateway (Stripe) Integration**:
  - Admin Settings page: new "Payment Gateway" tab/section where admin can enter Stripe publishable key and secret key
  - Payment configuration stored in backend SchoolSettings (or new PaymentConfig type)
  - Fee payment flow: students/parents can pay a fee via Stripe Checkout (credit/debit card)
  - Admin dashboard shows payment status
  - Payment settings persisted on-chain; keys visible only to admin

### Modify
- Extend `SchoolSettings` type in backend to include: `logoUrl`, `primaryColor`, `accentColor`, `stripePublishableKey`, `stripeSecretKey`
- Settings page frontend: add Branding tab (logo upload, color pickers) and Payment Gateway tab (Stripe key inputs)
- Sidebar and TopBar: use `schoolName` and `logoUrl` from settings if available, fallback to defaults
- Fees page: add "Pay Now" button for pending fees that triggers Stripe checkout

### Remove
- Nothing removed

## Implementation Plan
1. Extend `SchoolSettings` Motoko type with branding and payment fields
2. Select Stripe component
3. Generate updated Motoko backend
4. Frontend: Update Settings page with Branding and Payment Gateway tabs
5. Frontend: Update Sidebar/TopBar to use dynamic school name and logo from settings
6. Frontend: Update Fees page with Stripe payment button for pending fees
7. Validate and deploy
