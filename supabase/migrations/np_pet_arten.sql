-- Erlaubte Tierarten an einer Stelle (Zeichnungen in arten.js). Neue Art: hier ergänzen
create or replace function public.np_pet_art_ok(p_art text)
returns boolean language sql immutable set search_path to '' as $$
  select coalesce(p_art in (
    'cheesecake', 'erdbeere', 'kuchen', 'pastell',
    'mond', 'kaffee', 'minz', 'pfirsich', 'kuerbis', 'mitternacht', 'sakura', 'galaxie', 'matcha',
    'wolke', 'drache', 'pilz', 'kaktus', 'stern', 'hase'), false)
$$;
revoke all on function public.np_pet_art_ok(text) from public, anon;
grant execute on function public.np_pet_art_ok(text) to authenticated;

-- np_pet_species und np_admin_pet_save: nur die Prüfung der Art austauschen, der Rest bleibt wie er ist
do $do$
declare d text; neu text;
begin
  d := pg_get_functiondef('public.np_pet_species(text)'::regprocedure);
  neu := replace(d, $q$p_species not in ('mond', 'cheesecake')$q$, 'not public.np_pet_art_ok(p_species)');
  if neu = d then raise exception 'np_pet_species: Prüfung nicht gefunden'; end if;
  execute neu;
  d := pg_get_functiondef('public.np_admin_pet_save(jsonb)'::regprocedure);
  neu := replace(d, $q$coalesce(p->>'species', cur.species) not in ('mond', 'cheesecake')$q$, $q$not public.np_pet_art_ok(coalesce(p->>'species', cur.species))$q$);
  if neu = d then raise exception 'np_admin_pet_save: Prüfung nicht gefunden'; end if;
  execute neu;
end $do$;
