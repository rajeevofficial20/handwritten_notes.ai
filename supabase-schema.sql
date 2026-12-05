-- ============================================================
-- SCRIBNOTE AI — FREE SUPABASE DATABASE SETUP
-- Copy-paste this entire file into Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Profiles table (stores user credits & admin flag)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  credits integer default 5 not null check (credits >= 0),
  is_admin boolean default false not null,
  created_at timestamptz default now()
);

-- 2. UPI Payment Requests table
create table if not exists public.upi_payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  email text not null,
  user_name text,
  pack_name text not null,
  amount_inr integer not null,
  credits integer not null,
  utr text unique not null,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz default now()
);

-- 3. Auto-create profile with 5 free credits when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, credits)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    5
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.upi_payments enable row level security;

-- Profiles policies
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- UPI payments policies
drop policy if exists "Users read own payments" on public.upi_payments;
create policy "Users read own payments" on public.upi_payments
  for select using (auth.uid() = user_id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

drop policy if exists "Users insert own payments" on public.upi_payments;
create policy "Users insert own payments" on public.upi_payments
  for insert with check (auth.uid() = user_id);

-- 5. Secure RPC: Deduct credits when generating pages
create or replace function public.deduct_credits(p_amount integer)
returns integer as $$
declare
  new_bal integer;
begin
  if p_amount <= 0 then
    raise exception 'Invalid credit amount';
  end if;

  update public.profiles
  set credits = credits - p_amount
  where id = auth.uid() and credits >= p_amount
  returning credits into new_bal;

  if new_bal is null then
    raise exception 'Insufficient credits';
  end if;

  return new_bal;
end;
$$ language plpgsql security definer;

-- 6. Secure RPC: Admin approves UPI payment -> atomically adds credits
create or replace function public.approve_upi_payment(p_payment_id uuid)
returns void as $$
declare
  v_admin boolean;
  v_pay record;
begin
  select is_admin into v_admin from public.profiles where id = auth.uid();
  if not coalesce(v_admin, false) then
    raise exception 'Admin access required';
  end if;

  select * into v_pay from public.upi_payments where id = p_payment_id and status = 'pending' for update;
  if not found then
    raise exception 'Pending payment not found';
  end if;

  update public.upi_payments set status = 'approved' where id = p_payment_id;
  update public.profiles set credits = credits + v_pay.credits where id = v_pay.user_id;
end;
$$ language plpgsql security definer;

-- 7. Secure RPC: Admin rejects UPI payment
create or replace function public.reject_upi_payment(p_payment_id uuid)
returns void as $$
declare
  v_admin boolean;
begin
  select is_admin into v_admin from public.profiles where id = auth.uid();
  if not coalesce(v_admin, false) then
    raise exception 'Admin access required';
  end if;

  update public.upi_payments set status = 'rejected' where id = p_payment_id and status = 'pending';
end;
$$ language plpgsql security definer;

-- ============================================================
-- IMPORTANT: After you sign up on your live site with your admin email,
-- run this ONE line in SQL Editor (replace with your email) to make yourself Admin:
--
-- update public.profiles set is_admin = true where email = 'your-email@gmail.com';
-- ============================================================
