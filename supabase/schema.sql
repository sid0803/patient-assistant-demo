create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  session_id text unique not null,
  name text, country text, phone text, treatment text, reports text,
  status text not null default 'new',
  urgency text not null default 'normal',
  needs_human boolean not null default false,
  flag_reason text,
  is_sample boolean not null default false,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists messages (
  id bigserial primary key, session_id text not null,
  role text not null, content text not null, created_at timestamptz default now());
-- Server uses the service key only. RLS on, no public policies = no anonymous reads.
alter table enquiries enable row level security;
alter table messages enable row level security;
