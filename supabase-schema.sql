create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  quantity integer not null check (quantity > 0),
  service_type text not null,
  college text default '',
  department text default '',
  payment_status text not null default 'completed'
    check (payment_status in ('completed', 'pending')),
  task_completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

-- Do not create public SELECT/UPDATE/DELETE policies.
-- The Vercel API uses the service-role key server-side and checks ODRS_ADMIN_KEY.
