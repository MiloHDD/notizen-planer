-- Kätzchen-Spiele: erst beim Veröffentlichen anwenden (Milos Freigabe nötig).
-- games: { "<user_id>": { "fang": { "best": 18, "day": "2026-12-22" }, ... } }
-- clean/fun: Sauberkeit und Spielen, 100 = frisch; sinken in 72 bzw. 36 Stunden auf 0 (pet.js: needs)
alter table public.np_pet
  add column if not exists games jsonb not null default '{}',
  add column if not exists clean integer not null default 100, add column if not exists clean_at timestamptz not null default now(),
  add column if not exists fun integer not null default 100, add column if not exists fun_at timestamptz not null default now();

create or replace function public.np_pet_level(p_val integer, p_at timestamptz, p_hours integer)
returns integer language sql stable set search_path to '' as $$
  select greatest(0, least(100, round(p_val - extract(epoch from now() - p_at) / 36.0 / p_hours)::int)) $$;
revoke all on function public.np_pet_level(integer, timestamptz, integer) from public, anon, authenticated;

-- wie bisher, dazu: beim Schlüpfen startet es sauber und ausgetobt
create or replace function public.np_pet_feed()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; d date;
begin
  select * into me from public.np_pet_me();
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  d := public.np_pet_today(p.tz);
  if p.last_fed_day = d then raise exception 'pet_already_fed'; end if;
  update public.np_pet set care_days = care_days + 1, last_fed_day = d, last_fed_by = auth.uid(), last_fed_at = now() where space_id = me.sp;
  if p.care_days < 2 then update public.np_pet set clean = 100, clean_at = now(), fun = 100, fun_at = now() where space_id = me.sp; end if;
  perform public.np_pet_bump(me.sp, 30, 3, me.uname || case when p.care_days < 2 then ' hat das Ei gewärmt' else ' hat gefüttert' end || ' (+3 Münzen)');
  return public.np_pet_row(me.sp);
end $function$;

create or replace function public.np_pet_play(p_game text, p_score integer)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  me record; p public.np_pet; d date; uid text := auth.uid()::text;
  title text; low boolean := p_game = 'paare'; scored boolean := p_game <> 'bad';
  mine int; top int; first boolean; record_ boolean; txt text;
begin
  select * into me from public.np_pet_me();
  title := case p_game when 'fang' then 'Leckerli fangen' when 'versteck' then 'Versteckspiel' when 'paare' then 'Paare finden' when 'bad' then 'Schaumbad' end;
  if title is null or p_score is null or p_score < 1 or p_score > 500 or (low and p_score < 6) then raise exception 'pet_bad_game'; end if;
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  if p.care_days < 2 then raise exception 'pet_egg'; end if;
  d := public.np_pet_today(p.tz);
  mine := (p.games -> uid -> p_game ->> 'best')::int;
  first := coalesce(p.games -> uid -> p_game ->> 'day', '') <> d::text;
  -- bisheriger gemeinsamer Rekord
  select case when low then min(b) else max(b) end into top
  from (select (v -> p_game ->> 'best')::int as b from jsonb_each(p.games) as e(k, v)) s;
  record_ := scored and top is not null and (case when low then p_score < top else p_score > top end);
  if scored then mine := case when mine is null then p_score when low then least(mine, p_score) else greatest(mine, p_score) end; end if;
  update public.np_pet set games = games || jsonb_build_object(uid,
    coalesce(games -> uid, '{}') || jsonb_build_object(p_game, jsonb_build_object('best', mine, 'day', d))),
    clean = case when p_game = 'bad' then 100 else clean end, clean_at = case when p_game = 'bad' then now() else clean_at end,
    fun = case when p_game = 'bad' then fun else least(100, public.np_pet_level(fun, fun_at, 36) + 50) end, fun_at = case when p_game = 'bad' then fun_at else now() end
  where space_id = me.sp;
  -- Tagebuch: nur das erste Mal am Tag oder ein neuer gemeinsamer Rekord
  if record_ then txt := me.uname || ' hat einen neuen Rekord bei „' || title || '“: ' || p_score || case p_game when 'paare' then ' Züge' when 'versteck' then ' Runden' else ' Punkte' end;
  elsif first then txt := me.uname || case when p_game = 'bad' then ' hat gebadet: alles wieder sauber' else ' hat „' || title || '“ gespielt' end; end if;
  if txt is not null and first then txt := txt || ' (+2 Münzen)'; end if;
  perform public.np_pet_bump(me.sp, case when first then 6 else 2 end, case when first then 2 else 0 end, txt);
  return public.np_pet_row(me.sp);
end $function$;

revoke all on function public.np_pet_play(text, integer) from public, anon;
grant execute on function public.np_pet_play(text, integer) to authenticated;
