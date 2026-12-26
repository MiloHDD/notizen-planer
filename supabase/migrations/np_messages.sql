-- Chat und Antworten auf Einträge
-- Eine Tabelle für beides: entry_id leer = Chat, sonst Antwort auf diesen Eintrag.
-- entry_id hat absichtlich keinen Fremdschlüssel: Ein Backup „ersetzen“ löscht alle Einträge und legt sie mit derselben id neu an,
-- die Antworten sollen das überleben. Antworten auf gelöschte Einträge blendet die App aus.
create table public.np_messages (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.np_spaces(id) on delete cascade,
  entry_id uuid,
  reply_to uuid references public.np_messages(id) on delete set null,
  body text not null,
  reactions jsonb not null default '{}',
  deleted boolean not null default false,
  read_at timestamptz,
  created_by uuid not null,
  created_by_name text not null default '',
  created_at timestamptz not null default now(),
  constraint np_messages_body check (deleted or char_length(btrim(body)) between 1 and 2000)
);
create index np_messages_space on public.np_messages (space_id, created_at desc);
create index np_messages_reply on public.np_messages (reply_to) where reply_to is not null;

alter table public.np_messages enable row level security;
revoke all on public.np_messages from anon, authenticated;
grant select, insert (id, space_id, entry_id, reply_to, body) on public.np_messages to authenticated;
create policy "np messages read" on public.np_messages for select to authenticated using (space_id = (select public.np_my_space()));
create policy "np messages add" on public.np_messages for insert to authenticated with check (space_id = (select public.np_my_space()) and created_by = (select auth.uid()));
-- Ändern und Löschen geht nur über die Funktionen unten

create function public.np_message_new() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  new.created_by := auth.uid();
  new.created_by_name := coalesce((select display_name from public.np_members where user_id = auth.uid()), '');
  new.created_at := now(); new.read_at := null; new.reactions := '{}'; new.deleted := false;
  new.body := btrim(new.body);
  if new.entry_id is not null and not exists (select 1 from public.np_entries e where e.id = new.entry_id and e.space_id = new.space_id) then
    raise exception 'entry gone';
  end if;
  if new.reply_to is not null and not exists (select 1 from public.np_messages m where m.id = new.reply_to and m.space_id = new.space_id and m.entry_id is not distinct from new.entry_id) then
    raise exception 'bad reply';
  end if;
  return new;
end $$;
create trigger np_message_new before insert on public.np_messages for each row execute function public.np_message_new();
revoke execute on function public.np_message_new() from public, anon, authenticated;

-- Push an die andere Person. Läuft in der Datenbank, damit es auch klappt, wenn die App gleich nach dem Senden zugeht.
create function public.np_message_push() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  begin
    perform net.http_post(
      url := 'https://msbdquvnucydyktlonks.supabase.co/functions/v1/np-push',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-token', (select cron_token from public.np_push_config where id = 1)),
      body := jsonb_build_object('action', 'msg', 'id', new.id),
      timeout_milliseconds := 30000);
  exception when others then null; -- eine Nachricht darf nie an der Benachrichtigung scheitern
  end;
  return null;
end $$;
create trigger np_message_push after insert on public.np_messages for each row execute function public.np_message_push();
revoke execute on function public.np_message_push() from public, anon, authenticated;

-- Gelesen: alles von der anderen Person in diesem Verlauf
create function public.np_msg_read(p_entry uuid default null) returns integer language plpgsql security definer set search_path to '' as $$
declare n int;
begin
  update public.np_messages set read_at = now()
   where space_id = public.np_my_space() and entry_id is not distinct from p_entry and created_by <> auth.uid() and read_at is null;
  get diagnostics n = row_count;
  return n;
end $$;

create function public.np_msg_react(p_id uuid, p_emoji text default null) returns setof public.np_messages language plpgsql security definer set search_path to '' as $$
begin
  if p_emoji is not null and p_emoji not in ('❤️', '😂', '👍', '😮', '😢') then raise exception 'bad reaction'; end if;
  return query update public.np_messages
    set reactions = case when p_emoji is null then reactions - auth.uid()::text else reactions || jsonb_build_object(auth.uid()::text, p_emoji) end
    where id = p_id and space_id = public.np_my_space() and not deleted returning *;
end $$;

-- Eigene Nachricht löschen: Der Text ist weg, es bleibt „Nachricht gelöscht“ stehen
create function public.np_msg_delete(p_id uuid) returns setof public.np_messages language plpgsql security definer set search_path to '' as $$
begin
  return query update public.np_messages set body = '', reactions = '{}', deleted = true
    where id = p_id and space_id = public.np_my_space() and created_by = auth.uid() returning *;
end $$;
revoke execute on function public.np_msg_read(uuid), public.np_msg_react(uuid, text), public.np_msg_delete(uuid) from public, anon;
grant execute on function public.np_msg_read(uuid), public.np_msg_react(uuid, text), public.np_msg_delete(uuid) to authenticated;

alter publication supabase_realtime add table public.np_messages;

-- Benachrichtigungen: neue Art „chat“, auf schon angemeldeten Geräten gleich an
create or replace function public.np_push_register(p_endpoint text, p_p256dh text, p_auth text, p_tz text, p_hour integer, p_leads integer[], p_kinds text[])
 returns void language plpgsql security definer set search_path to '' as $$
declare sp uuid := public.np_my_space();
begin
  if auth.uid() is null or sp is null then raise exception 'not allowed'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 then raise exception 'bad endpoint'; end if;
  if p_hour < 0 or p_hour > 23 then raise exception 'bad hour'; end if;
  if p_leads is null or not (p_leads <@ array[0,1,2,3,7]) then raise exception 'bad leads'; end if;
  if p_kinds is null or not (p_kinds <@ array['event','todo','other','pet','chat']) then raise exception 'bad kinds'; end if;
  delete from public.np_push_subs where endpoint = p_endpoint and user_id <> auth.uid();
  insert into public.np_push_subs (user_id, space_id, endpoint, p256dh, auth, tz, hour, leads, kinds)
  values (auth.uid(), sp, p_endpoint, p_p256dh, p_auth, coalesce(nullif(left(p_tz, 64), ''), 'Europe/Berlin'), p_hour, p_leads::smallint[], p_kinds)
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz, hour = excluded.hour,
    leads = excluded.leads, kinds = excluded.kinds, space_id = excluded.space_id, updated_at = now();
end $$;
update public.np_push_subs set kinds = kinds || 'chat'::text where not kinds @> array['chat'];
