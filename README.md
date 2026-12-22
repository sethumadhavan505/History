# ODRS Booking History

A live booking dashboard connected to the ODRS Booking website through a Vercel API and Supabase database.

## What it does
- When a customer clicks Submit on the ODRS payment page and both EmailJS sends succeed, the booking is sent to this dashboard.
- Saves name, email, phone, quantity, selected service, college, department, payment status and submission timestamp.
- Includes SkillRack 50 Bronze (₹200) in the service filters and manual booking options; customer bookings with this service are recorded in the same history table.
- Treats customer payment acknowledgement as unverified until an admin independently checks the transaction.
- Admin can mark a payment Verified; only then does its payment status become Completed.
- Admin can manually add bookings for students who forgot to register, including an optional referred person. Manual additions require the admin key.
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

### 3. Deploy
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
- Customer booking creation is public and does not require OTP. Manual booking creation, admin listing, task updates and deletion require the admin key.
- Use a strong unique admin key and do not commit it to this repository.
- A browser-only localStorage list is not shared across devices; this version uses Supabase for shared persistent records.
