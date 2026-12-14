-- Torii: Learners' progress and Problem Reports (ADR 0002, ADR 0005).
--
-- Every table that holds a Learner's data has Row Level Security: a Learner
-- reads and writes only their own rows. Content is never stored here; rows
-- refer to it by Card ID (ADR 0007).
--
-- Sync rule, shared with the Guest → Account merge: every Review is kept
-- (matched by its id), and for each Card the most recently reviewed copy wins.

-- ---------- Progress ----------

create table public.card_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id text not null check (char_length(card_id) between 3 and 100),
  -- The FSRS state (src/srs/scheduler.ts SrsState), as the app stores it.
  srs jsonb not null,
  -- When the Card was last reviewed; the newer copy wins.
  reviewed_at timestamptz not null,
  -- When this row last changed on the server; devices pull rows changed since their last pull.
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index card_progress_pull on public.card_progress (user_id, updated_at);

create table public.reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Made by the browser (random UUID), so Reviews from two devices never collide.
  id uuid not null,
  card_id text not null check (char_length(card_id) between 3 and 100),
  reviewed_at timestamptz not null,
  study_day date not null,
  -- The whole Review (src/progress/types.ts ReviewRecord).
  record jsonb not null,
  received_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index reviews_pull on public.reviews (user_id, received_at);

create table public.learner_settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  settings jsonb not null,
  -- When the Learner changed them (on their device); the newer wins.
  changed_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.card_progress enable row level security;
alter table public.reviews enable row level security;
alter table public.learner_settings enable row level security;

-- Guests (the anon role) have no progress on the server.
revoke all on public.card_progress, public.reviews, public.learner_settings from anon;
grant select, insert, update, delete on public.card_progress, public.reviews, public.learner_settings to authenticated;

create policy "Own Card progress" on public.card_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Own Reviews" on public.reviews
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Own settings" on public.learner_settings
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Pushes a device's changes in one transaction. Runs as the caller, so Row
-- Level Security still applies. Returns the server time, for the next pull.
create function public.push_progress(cards jsonb, reviews jsonb, settings jsonb default null)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Sign in to sync progress' using errcode = '42501';
  end if;
  if jsonb_array_length(coalesce(cards, '[]')) > 5000 or jsonb_array_length(coalesce(reviews, '[]')) > 5000 then
    raise exception 'Too many changes in one push' using errcode = '54000';
  end if;

  -- Every Review is kept. The same id again is the same Review, changed by an Override.
  insert into public.reviews (user_id, id, card_id, reviewed_at, study_day, record)
  select me, (r ->> 'id')::uuid, r ->> 'cardId', (r ->> 'reviewedAt')::timestamptz, (r ->> 'studyDay')::date, r
  from jsonb_array_elements(coalesce(reviews, '[]')) r
  on conflict (user_id, id) do update
    set record = excluded.record, card_id = excluded.card_id, reviewed_at = excluded.reviewed_at,
        study_day = excluded.study_day, received_at = now()
    where public.reviews.record is distinct from excluded.record;

  -- For each Card, the most recently reviewed copy wins.
  insert into public.card_progress (user_id, card_id, srs, reviewed_at)
  select me, c ->> 'cardId', c -> 'srs', (c ->> 'reviewedAt')::timestamptz
  from jsonb_array_elements(coalesce(cards, '[]')) c
  on conflict (user_id, card_id) do update
    set srs = excluded.srs, reviewed_at = excluded.reviewed_at, updated_at = now()
    where excluded.reviewed_at > public.card_progress.reviewed_at;

  if settings is not null then
    insert into public.learner_settings (user_id, settings, changed_at)
    values (me, settings -> 'settings', (settings ->> 'changedAt')::timestamptz)
    on conflict (user_id) do update
      set settings = excluded.settings, changed_at = excluded.changed_at, updated_at = now()
      where excluded.changed_at > public.learner_settings.changed_at;
  end if;

  return now();
end;
$$;
revoke execute on function public.push_progress(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.push_progress(jsonb, jsonb, jsonb) to authenticated;

-- "Delete my Account": removes the Account and, by cascade, all its progress.
-- Problem Reports are kept without the link to the Account.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- Problem Reports ----------

create table public.problem_reports (
  -- Made by the browser, so a report retried after a dropped connection isn't saved twice.
  id uuid primary key,
  user_id uuid references auth.users (id) on delete set null,
  -- Who to count for the daily limit: the Account, or for Guests a hash of the
  -- network address and the day (the address itself is never stored).
  rate_key text not null,
  card_id text not null check (char_length(card_id) between 3 and 100),
  sentence_id integer,
  kind text not null check (kind in ('explanation', 'example', 'translation', 'answer', 'other')),
  message text not null check (char_length(message) between 1 and 2000),
  page text not null check (char_length(page) <= 300),
  created_at timestamptz not null,
  received_at timestamptz not null default now()
);
create index problem_reports_rate on public.problem_reports (rate_key, received_at);

-- Read in the Supabase dashboard only: no role the site uses can read or write the table directly.
alter table public.problem_reports enable row level security;
revoke all on public.problem_reports from anon, authenticated;

-- The one way in. Both Guests and Account holders may send a few reports a day.
create function public.submit_problem_report(report jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  headers json := nullif(current_setting('request.headers', true), '')::json;
  address text := split_part(coalesce(headers ->> 'x-forwarded-for', headers ->> 'x-real-ip', 'unknown'), ',', 1);
  key text;
  per_learner constant int := 10;
  per_day_all_guests constant int := 500;
begin
  key := case
    when me is not null then 'account:' || me::text
    else 'guest:' || encode(extensions.digest(address || ':' || current_date::text, 'sha256'), 'hex')
  end;

  if exists (select 1 from public.problem_reports where id = (report ->> 'id')::uuid) then
    return 'saved';
  end if;
  if (select count(*) from public.problem_reports where rate_key = key and received_at > now() - interval '1 day') >= per_learner then
    return 'rate_limited';
  end if;
  if me is null and (select count(*) from public.problem_reports where user_id is null and received_at > now() - interval '1 day') >= per_day_all_guests then
    return 'rate_limited';
  end if;

  insert into public.problem_reports (id, user_id, rate_key, card_id, sentence_id, kind, message, page, created_at)
  values (
    (report ->> 'id')::uuid, me, key, report ->> 'cardId', (report ->> 'sentenceId')::integer,
    report ->> 'kind', left(trim(report ->> 'message'), 2000), left(coalesce(report ->> 'page', ''), 300),
    coalesce((report ->> 'createdAt')::timestamptz, now())
  );
  return 'saved';
end;
$$;
revoke execute on function public.submit_problem_report(jsonb) from public;
grant execute on function public.submit_problem_report(jsonb) to anon, authenticated;
