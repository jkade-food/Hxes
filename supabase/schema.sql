-- Run this in the Supabase SQL Editor for a new project.
-- Keep age verification false until a trusted verification provider has confirmed it.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  is_adult_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 500),
  rate_coins integer not null check (rate_coins between 1 and 100000),
  is_listed boolean not null default false,
  age_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  creator_id uuid not null references public.creator_profiles (id) on delete cascade,
  message text not null check (char_length(trim(message)) between 1 and 500),
  status text not null default 'pending' check (status = 'pending'),
  requested_at timestamptz not null default now()
);

create index if not exists bookings_customer_requested_idx on public.bookings (customer_id, requested_at desc);
create index if not exists bookings_creator_requested_idx on public.bookings (creator_id, requested_at desc);

alter table public.profiles enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.bookings enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.creator_profiles from anon, authenticated;
revoke all on public.bookings from anon, authenticated;

grant select, update (display_name) on public.profiles to authenticated;
grant select on public.creator_profiles to authenticated;
grant select on public.bookings to authenticated;
grant insert (customer_id, creator_id, message) on public.bookings to authenticated;

create policy "Users can read their own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy "Users can update their own display name"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Verified adults can see approved creator listings"
on public.creator_profiles for select to authenticated
using (
  owner_id = (select auth.uid())
  or (
    is_listed = true
    and age_verified_at is not null
    and exists (
      select 1 from public.profiles viewer
      where viewer.id = (select auth.uid())
        and viewer.is_adult_verified = true
    )
  )
);

create policy "Customers and the listing owner can read a booking"
on public.bookings for select to authenticated
using (
  customer_id = (select auth.uid())
  or exists (
    select 1 from public.creator_profiles creator
    where creator.id = bookings.creator_id
      and creator.owner_id = (select auth.uid())
  )
);

create policy "Verified adults can request an approved creator"
on public.bookings for insert to authenticated
with check (
  customer_id = (select auth.uid())
  and exists (
    select 1 from public.profiles customer
    where customer.id = (select auth.uid())
      and customer.is_adult_verified = true
  )
  and exists (
    select 1 from public.creator_profiles creator
    where creator.id = bookings.creator_id
      and creator.is_listed = true
      and creator.age_verified_at is not null
      and creator.owner_id <> (select auth.uid())
  )
);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Member'), 40)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();
