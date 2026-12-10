# ODRS Booking History

A live booking dashboard connected to the ODRS Booking website through a Vercel API and Supabase database.

## What it does
- When a customer clicks Submit on the ODRS payment page and both EmailJS sends succeed, the booking is sent to this dashboard.
- Saves name, email, phone, quantity, selected service, college, department, phone verification status, payment status and submission timestamp.
- Treats customer payment acknowledgement as unverified until an admin independently checks the transaction.
- Admin can mark a payment Verified; only then does its payment status become Completed.
- Admin can search/filter bookings, select one or many, delete records, and mark each task completed.
- Export booking records to CSV.

## Required one-time setup

### 1. Create the database
1. Create a Supabase project.
2. Open Supabase SQL Editor.
3. Run the contents of [supabase-schema.sql](./supabase-schema.sql).

### 2. Configure the History Vercel project
In Vercel → History project → Settings → Environment Variables, add these for Production (and Preview if needed):
- `SUPABASE_URL`: Supabase Project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service_role secret. Keep this secret in Vercel only; never put it in browser code or GitHub.
- `ODRS_ADMIN_KEY`: Create a long, unique admin password/key. Do not share it publicly.

Redeploy the History project after adding the variables.

### 3. Configure SMS OTP (Twilio Verify)
In the **ODRS Booking** Vercel project, add these environment variables for Production (and Preview if needed):
- `TWILIO_ACCOUNT_SID`: Twilio Account SID.
- `TWILIO_AUTH_TOKEN`: Twilio Auth Token (keep private).
- `TWILIO_VERIFY_SERVICE_SID`: SID of your Twilio Verify Service.
- `ODRS_OTP_SECRET`: A long random secret used to sign short-lived phone-verification proofs.

Add the **same `ODRS_OTP_SECRET`** to the **History** Vercel project so its API can validate the proof before saving a booking. Never put these values in GitHub or browser code. Create a Twilio Verify Service and ensure your Twilio account is enabled to send SMS to India.

### 4. Deploy
Connect this GitHub repository to the Vercel project named `odrs-history`. The `api/bookings.js` file is deployed as a Vercel Function.

### 4. Test
1. Open `https://odrs-history.vercel.app/`.
2. Enter the `ODRS_ADMIN_KEY` when prompted.
3. Submit a test booking from `https://odrs-booking-page.vercel.app/` and complete the payment acknowledgement.
4. Confirm it appears in History with Payment Awaiting verification.
5. Independently check the UPI transaction in your payment account, then click Verify payment in the dashboard.
6. Confirm the status changes to Verified payment.
7. Toggle Task Completed and refresh to verify it stays saved.

## Important security notes
- The Supabase service-role key is only read by the server-side Vercel Function.
- Booking creation is public because customers submit from the booking site. Admin listing, task updates and deletion require the admin key.
- Use a strong unique admin key and do not commit it to this repository.
- A browser-only localStorage list is not shared across devices; this version uses Supabase for shared persistent records.
