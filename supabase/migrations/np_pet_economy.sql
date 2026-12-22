-- Kätzchen: weniger Münzen, höhere Preise (erst beim Veröffentlichen anwenden, nach np_pet_meals.sql).
-- Vorhandene Münzen und gekaufte Sachen bleiben unangetastet.
create or replace function public.np_pet_item(p_id text, out slot text, out price integer, out joy integer)
returns record language sql immutable set search_path to '' as $function$
  select v.slot, v.price, v.joy from (values
    ('milch','snack',6,8),
    ('fisch','snack',10,12),
    ('torte','snack',20,22),
    ('muetze','hat',50,0),
    ('schleife','hat',50,0),
    ('blume','hat',40,0),
    ('zauberhut','hat',160,0),
    ('krone','hat',300,0),
    ('sonnenbrille','eyes',110,0),
    ('herzbrille','eyes',120,0),
    ('schal','neck',70,0),
    ('fliege','neck',50,0),
    ('garten','room',160,0),
    ('strand','room',190,0),
    ('winter','room',130,0)
  ) v(id,slot,price,joy) where v.id = p_id
$function$;

-- wie bisher, Belohnung 1 statt 2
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
  if txt is not null and first then txt := txt || ' (+1 Münze)'; end if;
  perform public.np_pet_bump(me.sp, case when first then 6 else 2 end, case when first then 1 else 0 end, txt);
  return public.np_pet_row(me.sp);
end $function$;


-- Einträge: neu +1 (war 2), erledigt +3 (war 5), höchstens 15 am Tag (war 40)
create or replace function public.np_pet_on_entry()
returns trigger language plpgsql security definer set search_path to '' as $function$
declare p public.np_pet; d date; earn int := 0; joy int := 0; txt text; who text;
begin
  if current_setting('np.restoring', true) = '1' then return null; end if;
  begin
    select * into p from public.np_pet where space_id = new.space_id for update;
    if p is null then return null; end if;
    if tg_op = 'INSERT' then earn := 1; joy := 3;
    elsif new.done and not coalesce(old.done, false) then earn := 3; joy := 6;
    else return null; end if;
    d := public.np_pet_today(p.tz);
    if p.coins_day is distinct from d then p.coins_today := 0; end if;
    earn := greatest(0, least(earn, 15 - p.coins_today));
    update public.np_pet set coins_day = d, coins_today = p.coins_today + earn where space_id = new.space_id;
    who := coalesce((select display_name from public.np_members where user_id = auth.uid()), 'Jemand');
    if tg_op = 'UPDATE' then
      txt := who || case when new.category = 'watch' then ' hat „' || left(new.title, 40) || '“ gesehen' else ' hat „' || left(new.title, 40) || '“ erledigt' end || case when earn = 1 then ' (+1 Münze)' when earn > 0 then ' (+' || earn || ' Münzen)' else '' end;
    end if;
    perform public.np_pet_bump(new.space_id, joy, earn, txt);
  exception when others then null;
  end;
  return null;
end $function$;

-- Gemeinsame Serie: +3 (war 5)
create or replace function public.np_pet_visit(p_tz text default null)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; d date; n_members int; all_seen boolean;
begin
  select * into me from public.np_pet_me();
  insert into public.np_pet (space_id, tz) values (me.sp, coalesce(nullif(left(p_tz,64),''),'Europe/Berlin')) on conflict do nothing;
  select * into p from public.np_pet where space_id = me.sp for update;
  d := public.np_pet_today(p.tz);
  update public.np_pet set seen = seen || jsonb_build_object(auth.uid()::text, d) where space_id = me.sp returning * into p;
  select count(*) into n_members from public.np_members where space_id = me.sp;
  select bool_and(coalesce(p.seen ->> m.user_id::text = d::text, false)) into all_seen from public.np_members m where m.space_id = me.sp;
  if n_members >= 2 and all_seen and (p.streak_day is null or p.streak_day < d) then
    update public.np_pet set streak = case when streak_day = d - 1 then streak + 1 else 1 end, streak_day = d where space_id = me.sp returning * into p;
    perform public.np_pet_bump(me.sp, 5, 3, 'Ihr wart heute beide da! Gemeinsame Serie: ' || p.streak || (case when p.streak = 1 then ' Tag' else ' Tage' end) || ' (+3 Münzen)');
  end if;
  return public.np_pet_row(me.sp);
end $function$;
