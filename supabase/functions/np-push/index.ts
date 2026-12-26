// Push-Erinnerungen für Unser Planer.
// action "key":  öffentlicher VAPID-Schlüssel (legt die Schlüssel beim ersten Aufruf selbst an)
// action "test": Test-Nachricht an alle Geräte des angemeldeten Nutzers
// action "run":  vom Cron-Job (alle 15 Min): fällige Erinnerungen verschicken
// action "msg":  von der Datenbank bei jeder neuen Nachricht (Trigger np_message_push)
// action "pet":  Haustier-Nachricht an den Partner ("hat gefüttert", "neue Botschaft")
import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "jsr:@negrel/webpush@0.5.0";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const APP_URL = "https://milohdd.github.io/notizen-planer/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

let cfgCache: { vapid: webpush.ExportedVapidKeys; cron_token: string } | null = null;
async function config() {
  if (cfgCache) return cfgCache;
  let { data } = await db.from("np_push_config").select("vapid,cron_token").eq("id", 1).single();
  if (!data?.vapid) {
    const keys = await webpush.exportVapidKeys(await webpush.generateVapidKeys({ extractable: true }));
    await db.from("np_push_config").update({ vapid: keys }).eq("id", 1).is("vapid", null);
    ({ data } = await db.from("np_push_config").select("vapid,cron_token").eq("id", 1).single());
  }
  cfgCache = data as typeof cfgCache;
  return cfgCache!;
}
async function vapidKeys() { return await webpush.importVapidKeys((await config()).vapid); }

type Sub = { id: string; user_id: string; space_id: string; endpoint: string; p256dh: string; auth: string; tz: string; hour: number; leads: number[]; kinds: string[] };
type Msg = { title: string; body: string; tag: string; url: string };

// Apple und Google nehmen höchstens 4 KB pro Nachricht an
const cut = (s: string, n: number) => { const c = Array.from(s); return c.length > n ? c.slice(0, n - 1).join("") + "…" : s; };
async function send(sub: Sub, msg: Msg): Promise<boolean> { return await deliver(sub, msg) === "ok"; }
// "later": Apple/Google gerade gestört oder nicht erreichbar, beim nächsten Lauf noch mal versuchen
async function deliver(sub: Sub, msg: Msg): Promise<"ok" | "gone" | "later" | "failed"> {
  const server = await webpush.ApplicationServer.new({ contactInformation: APP_URL, vapidKeys: await vapidKeys() });
  try {
    await server.subscribe({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } })
      .pushTextMessage(JSON.stringify({ ...msg, title: cut(msg.title, 120), body: cut(msg.body, 500) }), { ttl: 6 * 3600, urgency: webpush.Urgency.High });
    return "ok";
  } catch (e) {
    const st = (e as webpush.PushMessageError)?.response?.status;
    console.error("push failed", st, String(e));
    if (st === 404 || st === 410) { await db.from("np_push_subs").delete().eq("id", sub.id); return "gone"; } // Gerät abgemeldet
    return !st || st === 429 || st >= 500 ? "later" : "failed";
  }
}

/* ---------- Datum in der Zeitzone des Geräts ---------- */
function localNow(tz: string) {
  let parts: Intl.DateTimeFormatPart[];
  try { parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); }
  catch { return localNow("Europe/Berlin"); }
  const g = (t: string) => Number(parts.find(p => p.type === t)!.value);
  return { day: Date.UTC(g("year"), g("month") - 1, g("day")), hour: g("hour") };
}
const DAY = 864e5;
const parseDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
function nextYearly(due: string, today: number) {
  const [, m, d] = due.split("-").map(Number);
  let y = new Date(today).getUTCFullYear();
  const at = (yy: number) => { const t = Date.UTC(yy, m - 1, d); return new Date(t).getUTCMonth() === m - 1 ? t : Date.UTC(yy, m - 1, 28); }; // 29.2. → 28.2.
  if (at(y) < today) y++;
  return at(y);
}
const fmtDate = (t: number) => new Date(t).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const when = (n: number) => n === 0 ? "Heute" : n === 1 ? "Morgen" : n === 7 ? "In einer Woche" : `In ${n} Tagen`;

const TYPES: Record<string, { label: string; icon: string }> = {
  geburtstag: { label: "Geburtstag", icon: "🎂" }, jahrestag: { label: "Jahrestag", icon: "💞" }, termin: { label: "Termin", icon: "📌" },
  feiertag: { label: "Feiertag", icon: "🎉" }, sonstiges: { label: "Ereignis", icon: "⭐" },
};
const CAT_ICON: Record<string, string> = { todo: "✅", notiz: "📝", date: "💕", watch: "🎬", sonstiges: "📎" };
const CAT_LABEL: Record<string, string> = { todo: "To-do", notiz: "Notiz", date: "Date-Idee", watch: "Watchlist", sonstiges: "Eintrag" };

type Entry = { id: string; space_id: string; category: string; title: string; body: string | null; due_date: string; done: boolean; assigned_to: string | null; event_type: string | null; event_time: string | null; repeat_yearly: boolean | null };

function reminder(e: Entry, occ: number, n: number, custom: Map<string, { label: string; icon: string }>): Msg {
  const date = fmtDate(occ);
  if (e.category === "event") {
    const t = e.event_type?.startsWith("c:") ? custom.get(e.event_type.slice(2)) ?? TYPES.sonstiges : TYPES[e.event_type ?? ""] ?? TYPES.sonstiges;
    let name = e.title;
    if (e.repeat_yearly && e.event_type === "geburtstag") {
      const age = new Date(occ).getUTCFullYear() - Number(e.due_date.slice(0, 4));
      if (age > 0 && age < 130) name += ` (wird ${age})`;
    }
    const time = e.event_time ? ` · ${e.event_time.slice(0, 5)} Uhr` : "";
    return { title: `${t.icon} ${when(n)}: ${name}`, body: `${t.label} · ${date}${time}`, tag: `e-${e.id}`, url: `./?eintrag=${e.id}` };
  }
  const extra = (e.body || "").replace(/\s+/g, " ").trim().slice(0, 120);
  const what = e.category === "todo" ? `${when(n)} fällig` : when(n);
  return { title: `${CAT_ICON[e.category] ?? "📎"} ${what}: ${e.title}`, body: extra || `${CAT_LABEL[e.category] ?? "Eintrag"} · ${date}`, tag: `e-${e.id}`, url: `./?eintrag=${e.id}` };
}

/* ---------- Haustier ---------- */
type Pet = { space_id: string; name: string; care_days: number; last_fed_day: string | null; last_fed_by: string | null; last_fed_at: string | null; msg_from: string | null; msg_at: string | null; created_at: string; clean?: number; clean_at?: string; fun?: number; fun_at?: string; tz: string; meals?: Record<string, string> };
const PET_HOUR = 19; // höchstens eine Erinnerung am Tag: eine Stunde nach Beginn der Abendessen-Zeit
// Mahlzeit zu einem Zeitpunkt, wie np_pet_meal in der Datenbank
const MEAL_NAMES: Record<string, string> = { m: "Frühstück", n: "Mittagessen", a: "Abendessen" };
const mealAt = (at: string, tz: string) => { let h = 12; try { h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(new Date(at))); } catch { /* Mittag */ } return h < 7 || h >= 18 ? "a" : h < 12 ? "m" : "n"; };
const petName = (p: Pet) => p.name || (p.care_days < 2 ? "Euer Ei" : "Euer Kätzchen");
// Jeden Tag ein anderer Text (am selben Tag auf allen Geräten derselbe)
const daily = (texts: string[]) => texts[Math.floor(Date.now() / DAY) % texts.length];
// Schon satt, aber schmutzig oder gelangweilt? Gleiche Werte wie in pet.js (72 h / 36 h, Grenze 40)
function petNeeds(p: Pet): Msg | null {
  if (p.care_days < 2 || p.clean == null || p.fun == null) return null;
  const lvl = (v: number, at: string, h: number) => v - (Date.now() - new Date(at).getTime()) / 36e5 / h * 100;
  const dirty = lvl(p.clean, p.clean_at!, 72) < 40, bored = lvl(p.fun, p.fun_at!, 36) < 40;
  const n = petName(p), url = "./?tab=pet";
  if (dirty && bored) return { title: `🧼 ${n} braucht euch`, body: daily(["Ich bin ganz schmutzig und langweilig ist mir auch. Baden und spielen?", "Erst in die Wanne, dann eine Runde spielen? Das wäre mein Traumabend.", "Matsch im Fell und keiner zum Spielen. Rettet mich jemand?", "Schaumbad und Leckerli fangen, bitte. Die Reihenfolge ist mir egal."]), tag: "pet", url };
  if (dirty) return { title: `🧼 ${n} ist schmutzig`, body: daily(["Überall Matsch! Badet mich heute jemand?", "Ich klebe ein bisschen. Lässt du mir ein Schaumbad ein?", "Eine Fliege will mit mir befreundet sein. Ich glaube, ich muss in die Wanne.", "Das Quietscheentchen wartet schon auf mich.", "Mein Fell hat Punkte, die da nicht hingehören. Schrubbst du mich?"]), tag: "pet", url };
  if (bored) return { title: `🧶 ${n} ist langweilig`, body: daily(["Heute hat noch keiner mit mir gespielt. Hast du kurz Zeit?", "Mein Wollknäuel rollt nicht von alleine. Kommst du?", "Ich wette, ich gewinne beim Paarefinden!", "Nur eine Runde Verstecken. Ich zähle auch ganz langsam.", "Schlägst du heute deinen Rekord? Ich feuere dich an."]), tag: "pet", url };
  return null;
}
function petHunger(p: Pet, today: number): Msg | null {
  const last = p.last_fed_day ? parseDay(p.last_fed_day) : null;
  if (last === today) {
    if (p.care_days < 2 || !p.meals || (p.meals.day === p.last_fed_day && p.meals.a)) return petNeeds(p);
    return { title: `🍝 ${petName(p)} wartet aufs Abendessen`, body: daily(["Tagsüber gab es schon was, aber jetzt knurrt der Bauch wieder. Miau?", "Der Tisch ist gedeckt, nur das Essen fehlt noch.", "Heute habe ich auf etwas Bestimmtes Lust. Errätst du es?", "War das ein Gewitter? Nein, mein Bauch.", "Essen wir heute Abend zusammen?", "Ein kleines Abendbrot, dann schlafe ich wie ein Stein."]), tag: "pet", url: "./?tab=pet" };
  }
  const days = last === null ? 1 : Math.round((today - last) / DAY);
  const n = petName(p);
  const url = "./?tab=pet";
  if (p.care_days < 2) return { title: `🥚 ${n} wird kalt`, body: daily(["Heute hat es noch keiner gewärmt. Schaust du kurz vorbei?", "Tock, tock. Hier drin wird es frisch. Wärmst du mich?", "Eine warme Hand wäre jetzt schön."]), tag: "pet", url };
  if (days >= 3) return { title: `🤒 ${n} fühlt sich nicht gut`, body: `Seit ${days} Tagen hat niemand gefüttert. Ein bisschen Futter hilft sofort.`, tag: "pet", url };
  if (days >= 2) return { title: `🥺 ${n} ist traurig`, body: daily(["Gestern gab es nichts zu essen. Bitte füttere mich heute.", "Ich habe an der Tür gewartet. Bringst du mir etwas zu essen?", "Mein Napf ist seit gestern leer. Ich vermisse euch."]), tag: "pet", url };
  return { title: `🌙 ${n} hat Hunger`, body: daily(["Heute hat mich noch keiner gefüttert. Miau?", "Ich starre den Napf an, aber er füllt sich nicht.", "Mein Bauch knurrt so laut, hörst du das auch?", "Nur ein kleiner Happen. Oder drei.", "Wenn du mich fütterst, schnurre ich extra laut."]), tag: "pet", url };
}
const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);

async function petNotify(uid: string, what: string) {
  const { data: me } = await db.from("np_members").select("space_id,display_name").eq("user_id", uid).maybeSingle();
  if (!me) return { sent: 0 };
  const { data: p } = await db.from("np_pet").select("*").eq("space_id", me.space_id).maybeSingle();
  if (!p) return { sent: 0 };
  const recent = (t: string | null) => !!t && Date.now() - new Date(t).getTime() < 3 * 60e3;
  let msg: Msg, key: string;
  const n = petName(p as Pet), who = me.display_name || "Jemand";
  if (what === "fed" && p.last_fed_by === uid && recent(p.last_fed_at)) {
    const meal = mealAt(p.last_fed_at!, p.tz);
    // h = Mahlzeit, mit der es geschlüpft ist (das letzte Wärmen)
    const egg = p.care_days < 2 || (p.meals?.day === p.last_fed_day && p.meals?.h === meal);
    msg = { title: egg ? `🥚 ${who} hat das Ei gewärmt` : `🍽️ ${who} hat ${n} gefüttert`, body: egg ? "Es tut sich was … schau mal rein!" : `Das ${MEAL_NAMES[meal]} ist erledigt. ${daily(["Streicheln geht immer.", "Der Bauch ist kugelrund.", "Es gab Schmatzgeräusche.", "Jetzt fehlt nur noch Kuscheln.", "Kein Krümel ist übrig."])}`, tag: "pet-fed", url: "./?tab=pet" };
    key = `petfed|${p.last_fed_day}|${meal}`;
  } else if (what === "msg" && p.msg_from === uid && recent(p.msg_at)) {
    msg = { title: `💌 ${n} hat eine Botschaft von ${who}`, body: "Öffne die App, um sie zu lesen.", tag: "pet-msg", url: "./?tab=pet" };
    key = `petmsg|${p.msg_at}`;
  } else return { sent: 0 };
  const { data: subs } = await db.from("np_push_subs").select("*").eq("space_id", me.space_id).neq("user_id", uid).contains("kinds", ["pet"]);
  let sent = 0;
  for (const s of (subs ?? []) as Sub[]) {
    const { error } = await db.from("np_push_sent").insert({ sub_id: s.id, key });
    if (error) continue; // schon geschickt
    if (await send(s, msg)) sent++;
  }
  return { sent };
}

/* ---------- Chat und Antworten ---------- */
type ChatMsg = { id: string; space_id: string; entry_id: string | null; body: string; deleted: boolean; read_at: string | null; created_by: string; created_by_name: string; created_at: string };
async function msgNotify(id: string) {
  // Kurz warten: Wer den Chat gerade offen hat, liest sofort mit und braucht keine Benachrichtigung
  await new Promise(r => setTimeout(r, 3000));
  const { data: m } = await db.from("np_messages").select("*").eq("id", id).maybeSingle() as { data: ChatMsg | null };
  if (!m || m.deleted || m.read_at) return { sent: 0 };
  let q = db.from("np_messages").select("*").eq("space_id", m.space_id).eq("created_by", m.created_by).eq("deleted", false).is("read_at", null);
  q = m.entry_id ? q.eq("entry_id", m.entry_id) : q.is("entry_id", null);
  const { data: open } = await q.order("created_at", { ascending: false }).limit(3) as { data: ChatMsg[] | null };
  if (open?.length && open[0].id !== m.id) return { sent: 0 }; // es kam schon eine neuere, die meldet alle zusammen
  const who = m.created_by_name || "Neue Nachricht";
  let title = `💬 ${who}`, url = "./?chat=1", tag = "chat";
  if (m.entry_id) {
    const { data: e } = await db.from("np_entries").select("title").eq("id", m.entry_id).maybeSingle();
    if (!e) return { sent: 0 };
    title = `💬 ${who} zu „${cut(e.title, 50)}“`; url = `./?antwort=${m.entry_id}`; tag = `antw-${m.entry_id}`;
  }
  const body = (open?.length ? open : [m]).slice().reverse().map(x => cut(x.body.replace(/\s+/g, " "), 160)).join("\n");
  const { data: subs } = await db.from("np_push_subs").select("*").eq("space_id", m.space_id).neq("user_id", m.created_by).contains("kinds", ["chat"]);
  let sent = 0;
  for (const s of (subs ?? []) as Sub[]) {
    const { error } = await db.from("np_push_sent").insert({ sub_id: s.id, key: `msg|${m.id}` });
    if (error) continue; // schon geschickt
    if (await send(s, { title, body, tag, url })) sent++;
  }
  return { sent };
}

async function run() {
  const { data: subs } = await db.from("np_push_subs").select("*");
  if (!subs?.length) return { subs: 0, sent: 0 };
  const spaces = [...new Set(subs.map((s: Sub) => s.space_id))];
  const [{ data: entries }, { data: types }] = await Promise.all([
    db.from("np_entries").select("id,space_id,category,title,body,due_date,done,assigned_to,event_type,event_time,repeat_yearly").in("space_id", spaces).not("due_date", "is", null).eq("done", false),
    db.from("np_event_types").select("id,label,icon").in("space_id", spaces),
  ]);
  const custom = new Map((types ?? []).map((t: { id: string; label: string; icon: string }) => [t.id, t]));
  const petSpaces = [...new Set((subs as Sub[]).filter(s => s.kinds.includes("pet")).map(s => s.space_id))];
  const { data: pets } = petSpaces.length ? await db.from("np_pet").select("*").in("space_id", petSpaces) : { data: [] };
  let sent = 0;
  for (const sub of subs as Sub[]) {
    const { day: today, hour } = localNow(sub.tz);
    if (hour < sub.hour) continue;
    const due: { key: string; msg: Msg }[] = [];
    for (const e of (entries ?? []) as Entry[]) {
      if (e.space_id !== sub.space_id) continue;
      if (e.assigned_to && e.assigned_to !== sub.user_id) continue;
      const kind = e.category === "event" ? "event" : e.category === "todo" ? "todo" : "other";
      if (!sub.kinds.includes(kind)) continue;
      const occ = e.category === "event" && e.repeat_yearly ? nextYearly(e.due_date, today) : parseDay(e.due_date);
      const n = Math.round((occ - today) / DAY);
      if (!sub.leads.includes(n)) continue;
      due.push({ key: `${e.id}|${new Date(occ).toISOString().slice(0, 10)}|${n}`, msg: reminder(e, occ, n, custom) });
    }
    if (sub.kinds.includes("pet") && hour >= PET_HOUR) {
      const p = (pets ?? []).find((x: Pet) => x.space_id === sub.space_id) as Pet | undefined;
      const m = p && petHunger(p, today);
      if (m) due.push({ key: `pet|${isoDay(today)}`, msg: m });
    }
    if (!due.length) continue;
    const { data: done } = await db.from("np_push_sent").select("key").eq("sub_id", sub.id).in("key", due.map(d => d.key));
    const seen = new Set((done ?? []).map((d: { key: string }) => d.key));
    const todo = due.filter(d => !seen.has(d.key));
    if (!todo.length) continue;
    // erst merken, dann senden: lieber einmal verpasst als doppelt
    const { error } = await db.from("np_push_sent").insert(todo.map(d => ({ sub_id: sub.id, key: d.key })));
    if (error) { console.error("log failed", error.message); continue; }
    const msgs = todo.length <= 3 ? todo.map(d => ({ msg: d.msg, keys: [d.key] })) : [{
      msg: {
        title: `🔔 ${todo.length} Erinnerungen`, tag: "sammel", url: "./?tab=cal",
        body: todo.slice(0, 6).map(d => cut(d.msg.title, 60)).join("\n") + (todo.length > 6 ? `\n… und ${todo.length - 6} weitere` : ""),
      },
      keys: todo.map(d => d.key),
    }];
    for (const m of msgs) {
      const res = await deliver(sub, m.msg);
      if (res === "ok") sent++;
      else if (res === "later") await db.from("np_push_sent").delete().eq("sub_id", sub.id).in("key", m.keys);
    }
  }
  await db.from("np_push_sent").delete().lt("sent_at", new Date(Date.now() - 400 * DAY).toISOString());
  return { subs: subs.length, sent };
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let body: { action?: string } = {};
  try { body = await req.json(); } catch { /* leer */ }
  try {
    if (body.action === "key") {
      return json({ key: await webpush.exportApplicationServerKey(await vapidKeys()) });
    }
    if (body.action === "run") {
      const token = req.headers.get("x-cron-token");
      if (!token || token !== (await config()).cron_token) return json({ error: "forbidden" }, 403);
      return json(await run());
    }
    if (body.action === "msg") {
      const token = req.headers.get("x-cron-token");
      if (!token || token !== (await config()).cron_token) return json({ error: "forbidden" }, 403);
      return json(await msgNotify(String((body as { id?: string }).id || "")));
    }
    if (body.action === "pet") {
      const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await db.auth.getUser(jwt);
      if (!u?.user) return json({ error: "not logged in" }, 401);
      return json(await petNotify(u.user.id, String((body as { what?: string }).what || "")));
    }
    if (body.action === "test") {
      const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: u } = await db.auth.getUser(jwt);
      if (!u?.user) return json({ error: "not logged in" }, 401);
      const { data: subs } = await db.from("np_push_subs").select("*").eq("user_id", u.user.id);
      let sent = 0;
      for (const s of (subs ?? []) as Sub[]) if (await send(s, { title: "🔔 Test geklappt", body: "So sehen eure Erinnerungen aus.", tag: "test", url: "./" })) sent++;
      return json({ devices: subs?.length ?? 0, sent });
    }
    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
