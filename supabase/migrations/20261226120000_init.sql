create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (length(title) between 1 and 80),
  notes text not null check (length(notes) <= 4000),
  terms jsonb not null check (length(terms::text) <= 20000),
  questions jsonb not null check (length(questions::text) <= 20000),
  created_at timestamptz not null default now()
);
create index on public.sets (user_id, created_at desc);

create table public.mistakes (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  question text not null check (length(question) <= 500),
  data jsonb not null check (length(data::text) <= 5000),
  step int not null default 0 check (step between 0 and 2),
  due date not null,
  primary key (user_id, question)
);

create table public.counters (key text primary key, n int not null);

alter table public.sets enable row level security;
alter table public.mistakes enable row level security;
alter table public.counters enable row level security;

create policy "own sets" on public.sets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own mistakes" on public.mistakes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.sets, public.mistakes, public.counters from anon, authenticated;
grant select, insert, delete on public.sets to authenticated;
grant select, insert, update, delete on public.mistakes to authenticated;
grant all on public.counters to service_role;

-- Одним запросом, чтобы одновременные обращения не обошли лимит.
create function public.bump(k text, max_n int) returns boolean language sql set search_path = '' as $$
  with up as (
    insert into public.counters as c (key, n) values (k, 1)
    on conflict (key) do update set n = c.n + 1 where c.n < max_n
    returning 1
  ) select exists (select 1 from up)
$$;
revoke execute on function public.bump(text, int) from public, anon, authenticated;
grant execute on function public.bump(text, int) to service_role;
