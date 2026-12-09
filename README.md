# ODRS Booking History Dashboard

A responsive admin dashboard for managing booking history.

## Included
- Booking details: name, email, phone, quantity, service type
- Payment completed / pending status
- Task completed checkbox per booking
- Search and filters
- Select one, select visible, or select all filtered bookings
- Delete one booking or delete selected bookings
- Add bookings manually and export all records to CSV
- Dashboard summary counts

## Deploy
This is a static site. Import this repository into Vercel and deploy with:
- Framework preset: Other
- Build command: leave empty
- Output directory: leave empty (or `.`)

The dashboard will be available at the deployed site's root URL.

## Important data note
The current version stores records in the browser's localStorage. This is suitable for a UI preview, not shared production booking history. Records do not automatically sync from the ODRS booking website and are not shared across browsers or devices.

For production, connect both this dashboard and the booking form to the same Supabase project. Keep the Supabase service-role key on a server-side API only; never put it in browser JavaScript. Add authentication and row-level security before exposing customer records.

## Suggested booking record
```json
{
  "name": "Customer name",
  "email": "customer@gmail.com",
  "phone": "9876543210",
  "quantity": 1,
  "service": "Selected service",
  "payment_status": "completed",
  "task_completed": false
}
```
