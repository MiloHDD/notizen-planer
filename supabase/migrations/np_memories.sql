-- Erinnerungsalbum (angewendet am 2026-12-23, zuerst in der Test-Datenbank)
-- Ein Buch je Zeile, die Fotos liegen im Bucket np-images unter <space_id>/album/<foto_id>.jpg
-- photos: [{ "id", "path", "text": eure Worte, "say": Satz vom Kätzchen }], das erste ist das Titelbild
create table public.np_memories (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.np_spaces(id) on delete cascade,
  occasion text not null default 'sonst' check (char_length(occasion) <= 20),
  title text not null default '' check (char_length(title) <= 40),
  place text not null default '' check (char_length(place) <= 40),
  note text not null default '' check (char_length(note) <= 240),
  date date not null,
  text text not null default '' check (char_length(text) <= 2000),
  photos jsonb not null check (jsonb_typeof(photos) = 'array' and jsonb_array_length(photos) between 1 and 10 and char_length(photos::text) <= 8000),
  created_by uuid not null default auth.uid(),
  created_by_name text not null default '' check (char_length(created_by_name) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index np_memories_space on public.np_memories (space_id, date desc);
alter table public.np_memories enable row level security;
revoke all on public.np_memories from anon, authenticated;
grant select, insert, update, delete on public.np_memories to authenticated;
create policy "np memories read" on public.np_memories for select to authenticated using (space_id = np_my_space());
create policy "np memories add" on public.np_memories for insert to authenticated with check (space_id = np_my_space() and created_by = auth.uid());
create policy "np memories edit" on public.np_memories for update to authenticated using (space_id = np_my_space()) with check (space_id = np_my_space());
create policy "np memories remove" on public.np_memories for delete to authenticated using (space_id = np_my_space());

-- Wer das Buch gebracht hat, bleibt stehen
create function public.np_memories_keep() returns trigger language plpgsql set search_path to '' as $$
begin
  new.id := old.id; new.space_id := old.space_id;
  new.created_by := old.created_by; new.created_by_name := old.created_by_name; new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $$;
create trigger np_memories_keep before update on public.np_memories for each row execute function public.np_memories_keep();
revoke execute on function public.np_memories_keep() from public, anon, authenticated;

alter publication supabase_realtime add table public.np_memories;
