create extension if not exists pgcrypto;

create table if not exists public.launches (
  id uuid primary key default gen_random_uuid(),
  launch_ref text not null unique,
  wallet text not null,
  tx_hash text not null unique,
  fee_paid numeric not null default 15,
  status text not null default 'verified',
  created_at timestamptz not null default now()
);

create table if not exists public.tokens (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  ticker text not null,
  issuer_address text not null,
  description text,
  logo_url text,
  social_links jsonb not null default '{}'::jsonb,
  xrpl_tx_hash text not null unique,
  launcher_wallet text not null,
  launch_ref text not null unique references public.launches(launch_ref) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists tokens_created_at_idx on public.tokens(created_at desc);
create index if not exists tokens_ticker_idx on public.tokens(ticker);
create index if not exists tokens_issuer_address_idx on public.tokens(issuer_address);
create index if not exists launches_wallet_idx on public.launches(wallet);
create index if not exists launches_created_at_idx on public.launches(created_at desc);

alter table public.launches enable row level security;
alter table public.tokens enable row level security;

drop policy if exists "Public can read launches" on public.launches;
drop policy if exists "Public can read tokens" on public.tokens;

create policy "Public can read launches"
on public.launches
for select
using (true);

create policy "Public can read tokens"
on public.tokens
for select
using (true);

-- No public insert/update/delete policies by design.
-- Only the verify-xrpl-launch Edge Function should write using the service role key.
