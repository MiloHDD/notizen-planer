-- Kätzchen: drei Mahlzeiten am Tag (erst beim Veröffentlichen anwenden)
-- meals: { "day": "2026-12-22", "m": "<user_id>", "n": ..., "a": ..., "h": Mahlzeit beim Schlüpfen }
alter table public.np_pet add column if not exists meals jsonb not null default '{}';

-- Mahlzeit zu einem Zeitpunkt (wie pet.js: mealNow). Vor 7 Uhr zählt noch das Abendessen vom Vortag
create or replace function public.np_pet_meal(p_tz text, p_at timestamptz default now(), out d date, out m text)
returns record language plpgsql stable set search_path to '' as $function$
declare t timestamp := p_at at time zone coalesce(nullif(p_tz, ''), 'Europe/Berlin'); h int := extract(hour from t);
begin
  d := case when h < 7 then t::date - 1 else t::date end;
  m := case when h < 7 or h >= 18 then 'a' when h < 12 then 'm' else 'n' end;
end $function$;
revoke all on function public.np_pet_meal(text, timestamptz) from public, anon, authenticated;

-- Schon gegebenes Futter als Mahlzeit übernehmen
update public.np_pet p set meals = jsonb_build_object('day', x.d, x.m, p.last_fed_by)
from public.np_pet q, lateral public.np_pet_meal(q.tz, q.last_fed_at) x
where q.space_id = p.space_id and p.last_fed_at is not null and p.last_fed_by is not null and p.care_days >= 2 and p.meals = '{}';

create or replace function public.np_pet_feed()
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare me record; p public.np_pet; x record; newday boolean; uid text := auth.uid()::text; egg boolean; dish text;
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
    update public.np_pet set clean = 100, clean_at = now(), fun = 100, fun_at = now() where space_id = me.sp;
    perform public.np_pet_bump(me.sp, 30, 3, me.uname || ' hat das Ei gewärmt (+3 Münzen)');
  else
    dish := case x.m when 'm' then 'Frühstück' when 'n' then 'Mittagessen' else 'Abendessen' end;
    perform public.np_pet_bump(me.sp, 15, 2, me.uname || ' hat ' || dish || ' serviert (+2 Münzen)');
  end if;
  return public.np_pet_row(me.sp);
end $function$;

-- Admin: "fed_today" heißt jetzt: aktuelle Mahlzeit gegeben (Rest unverändert)
create or replace function public.np_admin_pet_save(p jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  sp uuid := public.np_require_owner();
  cur public.np_pet;
  v_name text; v_owned text[]; v_worn jsonb := '{}'; v_log jsonb := '[]'; v_meals jsonb; v_fed date; v_care int; x record;
  k text; v text; e jsonb; n int := 0; t timestamptz;
begin
  select * into cur from public.np_pet where space_id = sp for update;
  if not found then raise exception 'pet_missing'; end if;
  select * into x from public.np_pet_meal(cur.tz);

  v_name := btrim(coalesce(p->>'name', cur.name, ''));
  if length(v_name) > 16 then raise exception 'pet_bad_name'; end if;
  if coalesce(p->>'species', cur.species) not in ('mond', 'cheesecake') then raise exception 'pet_bad_species'; end if;
  v_care := greatest(0, least(999, coalesce((p->>'care_days')::int, cur.care_days)));

  -- Futter
  v_fed := cur.last_fed_day; v_meals := cur.meals;
  if p ? 'fed_today' then
    if (p->>'fed_today')::boolean then
      v_fed := x.d;
      v_meals := (case when cur.meals ->> 'day' = x.d::text then cur.meals else jsonb_build_object('day', x.d) end) || jsonb_build_object(x.m, auth.uid());
    else
      v_meals := case when cur.meals ->> 'day' = x.d::text and v_care >= 2 then cur.meals - x.m - 'h' else '{}'::jsonb end;
      if cur.last_fed_day >= x.d and not (v_meals ?| array['m', 'n', 'a']) then v_fed := null; end if;
    end if;
  end if;

  -- Besitz: nur bekannte Sachen
  select coalesce(array_agg(distinct i), '{}') into v_owned
  from jsonb_array_elements_text(coalesce(p->'owned', to_jsonb(cur.owned))) i
  where (public.np_pet_item(i)).slot is not null and (public.np_pet_item(i)).slot <> 'snack';

  -- Angezogen: nur was besessen wird und zum Platz passt
  for k, v in select key, value #>> '{}' from jsonb_each(coalesce(p->'worn', cur.worn, '{}')) loop
    if v = any(v_owned) and (public.np_pet_item(v)).slot = k then v_worn := v_worn || jsonb_build_object(k, v); end if;
  end loop;

  -- Tagebuch: höchstens 20 Einträge, Text bis 160 Zeichen
  for e in select value from jsonb_array_elements(coalesce(p->'log', cur.log, '[]')) loop
    exit when n >= 20;
    continue when jsonb_typeof(e) <> 'object' or btrim(coalesce(e->>'txt', '')) = '';
    begin t := (e->>'at')::timestamptz; exception when others then t := now(); end;
    v_log := v_log || jsonb_build_array(jsonb_build_object('at', coalesce(t, now()), 'txt', left(btrim(e->>'txt'), 160)));
    n := n + 1;
  end loop;

  update public.np_pet set
    name = v_name,
    species = coalesce(p->>'species', species),
    care_days = v_care,
    coins = greatest(0, least(99999, coalesce((p->>'coins')::int, coins))),
    streak = greatest(0, least(999, coalesce((p->>'streak')::int, streak))),
    happy = case when p ? 'happy' then greatest(0, least(100, (p->>'happy')::int)) else happy end,
    happy_at = case when p ? 'happy' then now() else happy_at end,
    last_fed_day = v_fed, meals = v_meals,
    owned = v_owned, worn = v_worn, log = v_log,
    msg = case when coalesce((p->>'clear_msg')::boolean, false) then null else msg end,
    msg_from = case when coalesce((p->>'clear_msg')::boolean, false) then null else msg_from end,
    updated_at = now()
  where space_id = sp;
  return public.np_pet_row(sp);
end $function$;
