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
  referred_person text not null default '',
  payment_status text not null default 'pending'
    check (payment_status in ('completed', 'pending')),
  payment_verification_status text not null default 'unverified'
    check (payment_verification_status in ('verified', 'unverified')),
  task_completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

-- Do not create public SELECT/UPDATE/DELETE policies.
-- The Vercel API uses the service-role key server-side and checks ODRS_ADMIN_KEY.

-- Safe migrations for an existing bookings table.
alter table public.bookings
  add column if not exists payment_verification_status text not null default 'unverified'
  check (payment_verification_status in ('verified', 'unverified'));

alter table public.bookings
  add column if not exists referred_person text not null default '';

alter table public.bookings
  alter column payment_status set default 'pending';

-- OTP has been removed; discard the obsolete phone verification flag.
alter table public.bookings
  drop column if exists phone_verified;

-- Existing customer acknowledgements are not proof of payment.
update public.bookings
set payment_status = 'pending'
where payment_verification_status = 'unverified';
