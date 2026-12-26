-- Trick a friend: a student hides mistakes in notes and shares a link that works for 7 days.
create table public.dares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (length(title) between 1 and 80),
  lines jsonb not null check (jsonb_typeof(lines) = 'array' and length(lines::text) <= 20000),
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) between 1 and 5 and length(answers::text) <= 20000),
  created_at timestamptz not null default now()
);
create index on public.dares (user_id, created_at desc);

create table public.plays (
  id bigint generated always as identity primary key,
  dare_id uuid not null references public.dares on delete cascade,
  player text not null check (length(player) between 1 and 20),
  caught int not null
);
create index on public.plays (dare_id);

alter table public.dares enable row level security;
alter table public.plays enable row level security;
create policy "own dares" on public.dares for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "plays of own dares" on public.plays for select to authenticated
  using (exists (select 1 from public.dares d where d.id = dare_id and d.user_id = (select auth.uid())));

revoke all on public.dares, public.plays from anon, authenticated;
grant select, delete, insert (title, lines, answers) on public.dares to authenticated;
grant select on public.plays to authenticated;

-- Old links are deleted when anyone makes a new one, so no scheduled job is needed.
create function public.before_dare() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.dares where created_at < now() - interval '7 days';
  if (select count(*) from public.dares where user_id = new.user_id) >= 20 then raise exception 'too many links'; end if;
  return new;
end $$;
revoke execute on function public.before_dare() from public, anon, authenticated;
create trigger before_dare before insert on public.dares for each row execute function public.before_dare();

-- Friends have no account. They reach a dare only through these two functions and only with its code.
create function public.open_dare(code uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', title, 'lines', lines, 'count', jsonb_array_length(answers))
  from public.dares where id = code and created_at > now() - interval '7 days'
$$;

-- Saves the score and only then gives the answers.
create function public.play_dare(code uuid, player text, marks int[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d public.dares;
begin
  select * into d from public.dares where id = code and created_at > now() - interval '7 days' for update; -- the lock keeps the limit below exact
  if not found then return null; end if;
  if cardinality(marks) > jsonb_array_length(d.answers) then raise exception 'too many marks'; end if;
  if (select count(*) from public.plays p where p.dare_id = code) < 50 then
    insert into public.plays (dare_id, player, caught)
    values (code, play_dare.player, (select count(*) from jsonb_array_elements(d.answers) a where (a->>'n')::int = any(marks)));
  end if;
  return d.answers;
end $$;
revoke execute on function public.open_dare(uuid), public.play_dare(uuid, text, int[]) from public;
grant execute on function public.open_dare(uuid), public.play_dare(uuid, text, int[]) to anon, authenticated;
