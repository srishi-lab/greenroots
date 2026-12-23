-- Run in Supabase SQL Editor. Row Level Security keeps each customer's bookings private.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tree_name text not null,
  quantity integer not null check (quantity between 1 and 100),
  status text not null default 'pending_confirmation' check (status in ('pending_confirmation','confirmed','planting_scheduled','planted','cancelled')),
  customer_name text not null,
  phone text not null,
  address_line text not null,
  total_amount numeric(12,2) check (total_amount is null or total_amount >= 0),
  email text,
  house text,
  street text,
  city text not null,
  state text not null,
  pincode text not null,
  scheduled_date date,
  scheduled_time text,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.bookings enable row level security;
drop policy if exists "Users can read own bookings" on public.bookings;
create policy "Users can read own bookings" on public.bookings for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own bookings" on public.bookings;
create policy "Users can create own bookings" on public.bookings for insert to authenticated with check (auth.uid() = user_id);
