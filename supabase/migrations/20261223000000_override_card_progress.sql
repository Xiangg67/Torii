-- An Override made after its wrong mark had already synced left the Account with
-- the wrong mark's schedule: the corrected Card has the same reviewed_at, and only
-- newer copies were accepted. Same function as before, except for that rule.
create or replace function public.push_progress(cards jsonb, reviews jsonb, settings jsonb default null)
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

  -- For each Card, the most recently reviewed copy wins. An Override keeps its
  -- Review's time, so the Card sent along with it replaces the copy marked wrong.
  insert into public.card_progress (user_id, card_id, srs, reviewed_at)
  select me, c ->> 'cardId', c -> 'srs', (c ->> 'reviewedAt')::timestamptz
  from jsonb_array_elements(coalesce(cards, '[]')) c
  on conflict (user_id, card_id) do update
    set srs = excluded.srs, reviewed_at = excluded.reviewed_at, updated_at = now()
    where excluded.reviewed_at > public.card_progress.reviewed_at
      or (
        excluded.reviewed_at = public.card_progress.reviewed_at
        and exists (
          select 1 from jsonb_array_elements(coalesce(push_progress.reviews, '[]')) o
          where o ->> 'cardId' = excluded.card_id
            and (o ->> 'reviewedAt')::timestamptz = excluded.reviewed_at
            and (o ->> 'override')::boolean
        )
      );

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
