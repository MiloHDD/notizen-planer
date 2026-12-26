-- Sechs neue Spiele; Münzen gibt es für höchstens game_max verschiedene Spiele am Tag und Person (Standard 3).
-- Rechte bleiben, weil beide Funktionen nur ersetzt werden.
create or replace function public.np_pet_rate(p_rates jsonb, p_key text)
returns integer language sql immutable set search_path to '' as $function$
  select coalesce((p_rates ->> p_key)::int, v.std) from (values
    ('new', 1), ('done_notiz', 0), ('done_todo', 3), ('done_date', 3), ('done_watch', 3), ('done_sonstiges', 3), ('day_max', 15),
    ('meal', 1), ('egg', 1), ('pat', 1), ('game', 1), ('game_max', 3), ('bath', 1), ('photo', 1), ('both', 3)
  ) v(id, std) where v.id = p_key
$function$;

create or replace function public.np_pet_play(p_game text, p_score integer)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  me record; p public.np_pet; d date; uid text := auth.uid()::text;
  title text; low boolean := p_game = 'paare'; scored boolean := p_game <> 'bad';
  mine int; top int; first boolean; record_ boolean; txt text; n int; played int;
begin
  select * into me from public.np_pet_me();
  title := case p_game when 'fang' then 'Leckerli fangen' when 'versteck' then 'Versteckspiel' when 'paare' then 'Paare finden' when 'bad' then 'Schaumbad'
    when 'turm' then 'Kissenturm' when 'sprung' then 'Hindernislauf' when 'maus' then 'Mäusejagd'
    when 'wolle' then 'Wollknäuel' when 'melodie' then 'Katzenmelodie' when 'fehlt' then 'Wer fehlt?' end;
  if title is null or p_score is null or p_score < 1 or p_score > 500 or (low and p_score < 6) then raise exception 'pet_bad_game'; end if;
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  if p.care_days < 2 then raise exception 'pet_egg'; end if;
  d := public.np_pet_today(p.tz);
  mine := (p.games -> uid -> p_game ->> 'best')::int;
  first := coalesce(p.games -> uid -> p_game ->> 'day', '') <> d::text;
  -- Münzen gibt es nur für die ersten verschiedenen Spiele am Tag (game_max)
  select count(*) into played from jsonb_each(coalesce(p.games -> uid, '{}')) as e(k, v) where k not in ('bad', 'foto') and v ->> 'day' = d::text;
  n := case when not first then 0 when p_game = 'bad' then public.np_pet_rate(p.rates, 'bath')
    when played < public.np_pet_rate(p.rates, 'game_max') then public.np_pet_rate(p.rates, 'game') else 0 end;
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
  if record_ then txt := me.uname || ' hat einen neuen Rekord bei „' || title || '“: ' || p_score || case p_game when 'paare' then ' Züge' when 'turm' then ' Kissen' when 'wolle' then ' Stupser'
    when 'versteck' then ' Runden' when 'melodie' then ' Runden' when 'fehlt' then ' Runden' else ' Punkte' end;
  elsif first then txt := me.uname || case when p_game = 'bad' then ' hat gebadet: alles wieder sauber' else ' hat „' || title || '“ gespielt' end; end if;
  txt := txt || public.np_pet_plus(n);
  perform public.np_pet_bump(me.sp, case when first then 6 else 2 end, n, txt);
  return public.np_pet_row(me.sp);
end $function$;
