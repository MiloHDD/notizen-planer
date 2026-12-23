-- Deko im Shop, Regal wegräumen, Münze fürs Album, Notizen ohne Münzen (angewendet am 2026-12-23, zuerst in der Test-Datenbank)
create or replace function public.np_pet_item(p_id text, out slot text, out price integer, out joy integer)
 returns record language sql immutable set search_path to ''
as $function$
  select v.slot, v.price, v.joy from (values
    ('milch','snack',6,3),
    ('fisch','snack',10,5),
    ('torte','snack',20,9),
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
    ('winter','room',130,0),
    ('kette','deko',120,0),
    ('baum','deko',180,0),
    ('sterne','deko',220,0)
  ) v(id,slot,price,joy) where v.id = p_id
$function$;

-- Das Bücherregal hat jeder: weggeräumt steht worn.regal auf 'aus'
create or replace function public.np_pet_wear(p_item text, p_on boolean)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare me record; p public.np_pet; it record;
begin
  select * into me from public.np_pet_me();
  if p_item = 'regal' then
    update public.np_pet set worn = case when p_on then worn - 'regal' else worn || '{"regal":"aus"}'::jsonb end, updated_at = now() where space_id = me.sp;
    return public.np_pet_row(me.sp);
  end if;
  select * into it from public.np_pet_item(p_item);
  if it.slot is null or it.slot = 'snack' then raise exception 'pet_bad_item'; end if;
  select * into p from public.np_pet where space_id = me.sp for update;
  if not (p_item = any(p.owned)) then raise exception 'pet_bad_item'; end if;
  update public.np_pet set worn = case when p_on then worn || jsonb_build_object(it.slot, p_item) else worn - it.slot end, updated_at = now() where space_id = me.sp;
  return public.np_pet_row(me.sp);
end $function$;

-- Neues Buch im Album: das erste am Tag bringt pro Person 1 Münze
create or replace function public.np_pet_photo()
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare me record; p public.np_pet; d date; uid text := auth.uid()::text; first boolean;
begin
  select * into me from public.np_pet_me();
  select * into p from public.np_pet where space_id = me.sp for update;
  if p.space_id is null then raise exception 'pet_missing'; end if;
  if p.care_days < 2 then raise exception 'pet_egg'; end if;
  d := public.np_pet_today(p.tz);
  first := coalesce(p.games -> uid -> 'foto' ->> 'day', '') <> d::text;
  update public.np_pet set games = games || jsonb_build_object(uid, coalesce(games -> uid, '{}') || jsonb_build_object('foto', jsonb_build_object('day', d))) where space_id = me.sp;
  perform public.np_pet_bump(me.sp, case when first then 8 else 2 end, case when first then 1 else 0 end, me.uname || ' hat eine Erinnerung gebracht' || case when first then ' (+1 Münze)' else '' end);
  return public.np_pet_row(me.sp);
end $function$;
revoke execute on function public.np_pet_photo() from public, anon;
grant execute on function public.np_pet_photo() to authenticated;

-- Admin-Bereich: weggeräumtes Regal behalten
do $do$
declare f text := pg_get_functiondef('public.np_admin_pet_save(jsonb)'::regprocedure); alt text := 'v_worn := v_worn || jsonb_build_object(k, v); end if;';
begin
  if position(alt in f) = 0 then raise exception 'Stelle nicht gefunden'; end if;
  if position('''regal''' in f) = 0 then
    execute replace(f, alt, alt || E'\n    if k = ''regal'' and v = ''aus'' then v_worn := v_worn || jsonb_build_object(k, v); end if;');
  end if;
end $do$;

-- Notizen abhaken macht Freude, bringt aber keine Münzen mehr
do $do$
declare f text := pg_get_functiondef('public.np_pet_on_entry()'::regprocedure); alt text := 'then earn := 3; joy := 6;'; neu text := 'then earn := case when new.category = ''notiz'' then 0 else 3 end; joy := 6;';
begin
  if position(neu in f) > 0 then return; end if;
  if position(alt in f) = 0 then raise exception 'Stelle nicht gefunden'; end if;
  execute replace(f, alt, neu);
end $do$;
