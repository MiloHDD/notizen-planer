-- Münzwerte einstellbar: np_pet.rates enthält nur, was vom Standard abweicht.
-- Vorhandene Münzen bleiben unangetastet. Standardwerte müssen zu RATES in pet.js passen.
alter table public.np_pet add column if not exists rates jsonb not null default '{}'::jsonb;

create or replace function public.np_pet_rate(p_rates jsonb, p_key text)
returns integer language sql immutable set search_path to '' as $function$
  select coalesce((p_rates ->> p_key)::int, v.std) from (values
    ('new', 1), ('done_notiz', 0), ('done_todo', 3), ('done_date', 3), ('done_watch', 3), ('done_sonstiges', 3), ('day_max', 15),
    ('meal', 1), ('egg', 1), ('pat', 1), ('game', 1), ('bath', 1), ('photo', 1), ('both', 3)
  ) v(id, std) where v.id = p_key
$function$;

create or replace function public.np_pet_plus(p_n integer)
returns text language sql immutable set search_path to '' as $function$
  select case when p_n = 1 then ' (+1 Münze)' when p_n > 1 then ' (+' || p_n || ' Münzen)' else '' end
$function$;

-- Nur Admin: Werte speichern. Unbekannte Namen und unsinnige Zahlen werden abgelehnt
create or replace function public.np_admin_rates_save(p jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare sp uuid := public.np_require_owner(); k text; v jsonb; n int; r jsonb := '{}';
begin
  if jsonb_typeof(p) is distinct from 'object' then raise exception 'pet_bad_rate'; end if;
  for k, v in select key, value from jsonb_each(p) loop
    if public.np_pet_rate('{}', k) is null or jsonb_typeof(v) <> 'number' or v::text !~ '^[0-9]{1,3}$' then raise exception 'pet_bad_rate'; end if;
    n := v::text::int;
    if n > (case when k = 'day_max' then 999 else 99 end) then raise exception 'pet_bad_rate'; end if;
    if n <> public.np_pet_rate('{}', k) then r := r || jsonb_build_object(k, n); end if;
  end loop;
  update public.np_pet set rates = r, updated_at = now() where space_id = sp;
  if not found then raise exception 'pet_missing'; end if;
  return public.np_pet_row(sp);
end $function$;

revoke all on function public.np_pet_rate(jsonb, text), public.np_pet_plus(integer), public.np_admin_rates_save(jsonb) from public, anon, authenticated;
grant execute on function public.np_admin_rates_save(jsonb) to authenticated;

-- Einträge: jede Art hat ihren eigenen Wert fürs Abschließen, Notizen geben nichts
create or replace function public.np_pet_on_entry()
returns trigger language plpgsql security definer set search_path to '' as $function$
declare p public.np_pet; d date; earn int := 0; joy int := 0; txt text; who text;
begin
  if current_setting('np.restoring', true) = '1' then return null; end if;
  begin
    select * into p from public.np_pet where space_id = new.space_id for update;
    if p is null then return null; end if;
    if tg_op = 'INSERT' then earn := public.np_pet_rate(p.rates, 'new'); joy := 3;
    elsif new.done and not coalesce(old.done, false) then
      earn := public.np_pet_rate(p.rates, 'done_' || case when new.category in ('notiz', 'todo', 'date', 'watch') then new.category else 'sonstiges' end); joy := 6;
    else return null; end if;
    d := public.np_pet_today(p.tz);
    if p.coins_day is distinct from d then p.coins_today := 0; end if;
    earn := greatest(0, least(earn, public.np_pet_rate(p.rates, 'day_max') - p.coins_today));
    update public.np_pet set coins_day = d, coins_today = p.coins_today + earn where space_id = new.space_id;
    who := coalesce((select display_name from public.np_members where user_id = auth.uid()), 'Jemand');
    if tg_op = 'UPDATE' then
      txt := who || ' hat „' || left(new.title, 40) || case when new.category = 'watch' then '“ gesehen' else '“ erledigt' end || public.np_pet_plus(earn);
    end if;
    perform public.np_pet_bump(new.space_id, joy, earn, txt);
  exception when others then null;
  end;
  return null;
end $function$;

create or replace function public.np_pet_feed()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; x record; newday boolean; uid text := auth.uid()::text; egg boolean; dish text; n int;
begin
  select * into me from public.np_pet_me();
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  select * into x from public.np_pet_meal(p.tz);
  egg := p.care_days < 2;
  newday := p.last_fed_day is null or p.last_fed_day < x.d;
  if (egg and not newday) or (not egg and p.meals ->> 'day' = x.d::text and p.meals ? x.m) then raise exception 'pet_already_fed'; end if;
  -- Ein Tag zählt fürs Wachsen, sobald es eine Mahlzeit gab
  update public.np_pet set
    care_days = care_days + case when newday then 1 else 0 end,
    last_fed_day = greatest(last_fed_day, x.d), last_fed_by = auth.uid(), last_fed_at = now(),
    meals = case when egg then jsonb_build_object('day', x.d, x.m, uid, 'h', x.m)
                 else (case when p.meals ->> 'day' = x.d::text then p.meals else jsonb_build_object('day', x.d) end) || jsonb_build_object(x.m, uid) end
  where space_id = me.sp;
  -- beim Schlüpfen startet es sauber und ausgetobt
  if egg then
    n := public.np_pet_rate(p.rates, 'egg');
    update public.np_pet set clean = 100, clean_at = now(), fun = 100, fun_at = now() where space_id = me.sp;
    perform public.np_pet_bump(me.sp, 30, n, me.uname || ' hat das Ei gewärmt' || public.np_pet_plus(n));
  else
    n := public.np_pet_rate(p.rates, 'meal');
    dish := case x.m when 'm' then 'Frühstück' when 'n' then 'Mittagessen' else 'Abendessen' end;
    perform public.np_pet_bump(me.sp, 4, n, me.uname || ' hat ' || dish || ' serviert' || public.np_pet_plus(n));
  end if;
  return public.np_pet_row(me.sp);
end $function$;

create or replace function public.np_pet_pat()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; d date; first boolean; n int;
begin
  select * into me from public.np_pet_me();
  select * into p from public.np_pet where space_id = me.sp for update;
  if p is null then raise exception 'pet_missing'; end if;
  d := public.np_pet_today(p.tz);
  first := coalesce(p.pats ->> auth.uid()::text, '') <> d::text;
  n := case when first then public.np_pet_rate(p.rates, 'pat') else 0 end;
  update public.np_pet set pats = pats || jsonb_build_object(auth.uid()::text, d) where space_id = me.sp;
  perform public.np_pet_bump(me.sp, 3, n, case when first then me.uname || ' hat gestreichelt' || public.np_pet_plus(n) end);
  return public.np_pet_row(me.sp);
end $function$;

create or replace function public.np_pet_photo()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; d date; uid text := auth.uid()::text; first boolean; n int;
begin
  select * into me from public.np_pet_me();
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  if p.care_days < 2 then raise exception 'pet_egg'; end if;
  d := public.np_pet_today(p.tz);
  first := coalesce(p.games -> uid -> 'foto' ->> 'day', '') <> d::text;
  n := case when first then public.np_pet_rate(p.rates, 'photo') else 0 end;
  update public.np_pet set games = games || jsonb_build_object(uid, coalesce(games -> uid, '{}') || jsonb_build_object('foto', jsonb_build_object('day', d))) where space_id = me.sp;
  perform public.np_pet_bump(me.sp, case when first then 8 else 2 end, n, me.uname || ' hat eine Erinnerung gebracht' || public.np_pet_plus(n));
  return public.np_pet_row(me.sp);
end $function$;

create or replace function public.np_pet_play(p_game text, p_score integer)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  me record; p public.np_pet; d date; uid text := auth.uid()::text;
  title text; low boolean := p_game = 'paare'; scored boolean := p_game <> 'bad';
  mine int; top int; first boolean; record_ boolean; txt text; n int;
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
  n := case when first then public.np_pet_rate(p.rates, case when p_game = 'bad' then 'bath' else 'game' end) else 0 end;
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
  txt := txt || public.np_pet_plus(n);
  perform public.np_pet_bump(me.sp, case when first then 6 else 2 end, n, txt);
  return public.np_pet_row(me.sp);
end $function$;

create or replace function public.np_pet_visit(p_tz text default null)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; d date; n_members int; all_seen boolean; n int;
begin
  select * into me from public.np_pet_me();
  insert into public.np_pet (space_id, tz) values (me.sp, coalesce(nullif(left(p_tz,64),''),'Europe/Berlin')) on conflict do nothing;
  select * into p from public.np_pet where space_id = me.sp for update;
  d := public.np_pet_today(p.tz);
  update public.np_pet set seen = seen || jsonb_build_object(auth.uid()::text, d) where space_id = me.sp returning * into p;
  select count(*) into n_members from public.np_members where space_id = me.sp;
  select bool_and(coalesce(p.seen ->> m.user_id::text = d::text, false)) into all_seen from public.np_members m where m.space_id = me.sp;
  if n_members >= 2 and all_seen and (p.streak_day is null or p.streak_day < d) then
    n := public.np_pet_rate(p.rates, 'both');
    update public.np_pet set streak = case when streak_day = d - 1 then streak + 1 else 1 end, streak_day = d where space_id = me.sp returning * into p;
    perform public.np_pet_bump(me.sp, 5, n, 'Ihr wart heute beide da! Gemeinsame Serie: ' || p.streak || (case when p.streak = 1 then ' Tag' else ' Tage' end) || public.np_pet_plus(n));
  end if;
  return public.np_pet_row(me.sp);
end $function$;
