create extension if not exists pgcrypto;

drop view if exists public.store_task_statuses;
drop table if exists public.submissions cascade;
drop table if exists public.task_stores cascade;
drop table if exists public.tasks cascade;
drop table if exists public.stores cascade;

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  address text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  required_faces integer not null check (required_faces > 0),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.task_stores (
  task_id uuid not null references public.tasks(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  assigned_at timestamptz not null default timezone('utc', now()),
  primary key (task_id, store_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  actual_faces integer not null check (actual_faces >= 0),
  result_status text not null check (result_status in ('passed', 'failed')),
  submitted_by text default '门店店员',
  submitted_at timestamptz not null default timezone('utc', now())
);

create index submissions_task_store_time_idx
  on public.submissions (task_id, store_id, submitted_at desc);

create view public.store_task_statuses as
select
  ts.task_id,
  ts.store_id,
  t.title,
  t.required_faces,
  t.created_at as task_created_at,
  latest.id as latest_submission_id,
  latest.actual_faces as latest_actual_faces,
  latest.result_status as latest_result_status,
  latest.submitted_at as latest_submitted_at
from public.task_stores ts
join public.tasks t on t.id = ts.task_id
left join lateral (
  select
    s.id,
    s.actual_faces,
    s.result_status,
    s.submitted_at
  from public.submissions s
  where s.task_id = ts.task_id and s.store_id = ts.store_id
  order by s.submitted_at desc
  limit 1
) latest on true;

insert into public.stores (name, code, address)
values
  ('静安寺店', 'SH-001', '上海市静安区南京西路 1188 号'),
  ('陆家嘴店', 'SH-002', '上海市浦东新区世纪大道 88 号'),
  ('前海万象店', 'SZ-001', '深圳市南山区桂湾一路 101 号')
on conflict (code) do nothing;

