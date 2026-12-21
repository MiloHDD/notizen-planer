// Push-Erinnerungen für Unser Planer.
// action "key":  öffentlicher VAPID-Schlüssel (legt die Schlüssel beim ersten Aufruf selbst an)
// action "test": Test-Nachricht an alle Geräte des angemeldeten Nutzers
// action "run":  vom Cron-Job (alle 15 Min): fällige Erinnerungen verschicken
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

async function send(sub: Sub, msg: Msg): Promise<boolean> {
  const server = await webpush.ApplicationServer.new({ contactInformation: APP_URL, vapidKeys: await vapidKeys() });
  try {
    await server.subscribe({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } })
      .pushTextMessage(JSON.stringify(msg), { ttl: 6 * 3600, urgency: webpush.Urgency.High });
    return true;
  } catch (e) {
    const st = (e as webpush.PushMessageError)?.response?.status;
    if (st === 404 || st === 410) await db.from("np_push_subs").delete().eq("id", sub.id); // Gerät abgemeldet
    console.error("push failed", st, String(e));
    return false;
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

async function run() {
  const { data: subs } = await db.from("np_push_subs").select("*");
  if (!subs?.length) return { subs: 0, sent: 0 };
  const spaces = [...new Set(subs.map((s: Sub) => s.space_id))];
  const [{ data: entries }, { data: types }] = await Promise.all([
    db.from("np_entries").select("id,space_id,category,title,body,due_date,done,assigned_to,event_type,event_time,repeat_yearly").in("space_id", spaces).not("due_date", "is", null).eq("done", false),
    db.from("np_event_types").select("id,label,icon").in("space_id", spaces),
  ]);
  const custom = new Map((types ?? []).map((t: { id: string; label: string; icon: string }) => [t.id, t]));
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
    if (!due.length) continue;
    const { data: done } = await db.from("np_push_sent").select("key").eq("sub_id", sub.id).in("key", due.map(d => d.key));
    const seen = new Set((done ?? []).map((d: { key: string }) => d.key));
    const todo = due.filter(d => !seen.has(d.key));
    if (!todo.length) continue;
    // erst merken, dann senden: lieber einmal verpasst als doppelt
    const { error } = await db.from("np_push_sent").insert(todo.map(d => ({ sub_id: sub.id, key: d.key })));
    if (error) { console.error("log failed", error.message); continue; }
    const msgs = todo.length <= 3 ? todo.map(d => d.msg) : [{
      title: `🔔 ${todo.length} Erinnerungen`, body: todo.map(d => d.msg.title).join("\n"), tag: "sammel", url: "./?tab=cal",
    }];
    for (const m of msgs) if (await send(sub, m)) sent++;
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
