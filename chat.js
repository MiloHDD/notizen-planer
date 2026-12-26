// Chat zu zweit und Antworten auf Einträge. Beides sind Zeilen in np_messages: ohne entry_id = Chat, mit entry_id = Antwort auf den Eintrag.
{
const { sb, state, $, esc, toast, errText, confirmBox, store, catOf } = window.NP;
const SEITE = 60, REAKTIONEN = ['❤️', '😂', '👍', '😮', '😢'];
// offen: eigene Nachrichten, die noch nicht in der Datenbank sind (überleben auch das Schließen der App)
const chat = { chat: [], antw: [], offen: [], mehr: false, da: false, channel: null, auf: false, eintrag: null, zitat: null, menue: null, entwurf: new Map(), liest: false, sendet: false, ladeNr: 0 };

const ich = () => state.user?.id;
const partner = () => state.members.find(m => m.user_id !== ich())?.display_name || '';
const neu = m => m.created_by !== ich() && !m.read_at && !m.deleted;
const nachZeit = (a, b) => a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0;
const verlauf = id => (id ? chat.antw.filter(m => m.entry_id === id) : chat.chat).concat(chat.offen.filter(m => (m.entry_id || null) === (id || null)));
const zeit = iso => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
function tag(iso) {
  const d = new Date(iso), h = new Date(), g = new Date(); g.setDate(g.getDate() - 1);
  if (d.toDateString() === h.toDateString()) return 'Heute';
  if (d.toDateString() === g.toDateString()) return 'Gestern';
  return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === h.getFullYear() ? undefined : 'numeric' });
}
// Text sicher ausgeben, Links antippbar. Satzzeichen am Ende gehören nicht zum Link.
const text = s => s.split(/(https?:\/\/[^\s<>"]+)/g).map((t, i) => {
  if (i % 2 === 0) return esc(t);
  const ende = t.match(/[.,;:!?)]*$/)[0], u = t.slice(0, t.length - ende.length);
  return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>${esc(ende)}`;
}).join('');
const nurEmoji = s => /^(?:\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*\s*){1,6}$/u.test(s) && [...new Intl.Segmenter().segment(s.replace(/\s/g, ''))].length <= 3;
const kurz = (s, n = 90) => { const t = s.replace(/\s+/g, ' ').trim(), c = Array.from(t); return c.length > n ? c.slice(0, n - 1).join('') + '…' : t; };
const FEHLER = { 'entry gone': 'Diesen Eintrag gibt es nicht mehr.', 'bad reply': 'Die Nachricht, auf die du antwortest, gibt es nicht mehr.' };
const fehler = e => { const m = e?.message || ''; for (const k in FEHLER) if (m.includes(k)) return FEHLER[k]; return errText(e); };

/* ---------- Laden und live halten ---------- */
const abfrage = () => sb.from('np_messages').select('*').eq('space_id', state.me.space_id);
async function laden() {
  if (!state.me) return;
  const nr = ++chat.ladeNr, uid = ich(), n = Math.min(1000, Math.max(SEITE, chat.chat.length));
  const [c, a] = await Promise.all([
    abfrage().is('entry_id', null).order('created_at', { ascending: false }).limit(n),
    abfrage().not('entry_id', 'is', null).order('created_at', { ascending: false }).limit(1000),
  ]);
  if (nr !== chat.ladeNr || uid !== ich()) return;
  if (c.error || a.error) { if (chat.auf) toast(errText(c.error || a.error)); return; }
  // Was während des Ladens live dazukam, bleibt stehen
  const dazu = (frisch, alt) => { const ids = new Set(frisch.map(m => m.id)), letzte = frisch[0]?.created_at || ''; return [...frisch, ...alt.filter(m => !ids.has(m.id) && m.created_at > letzte)].sort(nachZeit); };
  chat.chat = dazu(c.data, chat.chat); chat.antw = dazu(a.data, chat.antw);
  chat.mehr = c.data.length === n; chat.da = true;
  const da = new Set([...chat.chat, ...chat.antw].map(m => m.id));
  chat.offen = chat.offen.filter(m => !da.has(m.id)); merken();
  alles();
}
function abo() {
  if (chat.channel) sb.removeChannel(chat.channel);
  let erstes = true;
  chat.channel = sb.channel('np-chat-' + state.me.space_id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'np_messages', filter: 'space_id=eq.' + state.me.space_id }, p => { if (p.new?.id) nimm(p.new); })
    .subscribe(st => { if (st === 'SUBSCRIBED') { if (!erstes) laden(); erstes = false; } }); // nach einer Unterbrechung Verpasstes holen
}
function nimm(m) {
  const l = m.entry_id ? chat.antw : chat.chat, i = l.findIndex(x => x.id === m.id);
  const fremd = i < 0 && m.created_by !== ich();
  if (i >= 0) l[i] = m; else { l.push(m); l.sort(nachZeit); }
  if (chat.offen.some(x => x.id === m.id)) { chat.offen = chat.offen.filter(x => x.id !== m.id); merken(); }
  alles(fremd ? m : null, !!m.entry_id);
}
function alles(frisch, karten = true) {
  abzeichen();
  if (karten) window.NP.liveRender();
  if (chat.auf) { malen(frisch); lesen(); }
}
function start() {
  chat.offen = store.get('chatOffen', []).filter(m => m.created_by === ich()).map(m => ({ ...m, kaputt: true }));
  abo(); laden().then(() => { if (chat.offen.length) nachsenden(); });
}
function reset() {
  if (chat.channel) sb.removeChannel(chat.channel);
  if ($('d-chat').open) $('d-chat').close();
  chat.ladeNr++;
  Object.assign(chat, { chat: [], antw: [], offen: [], mehr: false, da: false, channel: null, zitat: null, menue: null });
  chat.entwurf.clear(); abzeichen();
}
document.addEventListener('np:ready', start);
if (state.me) start();
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.me) laden(); });
addEventListener('online', () => { if (state.me) nachsenden(); });

/* ---------- Senden ---------- */
const merken = () => store.set('chatOffen', chat.offen.map(({ kaputt, ...m }) => m));
function senden() {
  const f = $('ch-text'), body = f.value.trim();
  if (!body || !state.me) return;
  chat.offen.push({ id: crypto.randomUUID(), space_id: state.me.space_id, entry_id: chat.eintrag, reply_to: chat.zitat, body, reactions: {}, created_by: ich(), created_at: new Date().toISOString() });
  merken();
  f.value = ''; chat.entwurf.delete(chat.eintrag); chat.zitat = null; wachse(); zitatZeigen();
  malen(null, true); f.focus();
  nachsenden();
}
// Der Reihe nach, damit nichts durcheinanderkommt. Die id steht schon fest: Zweimal senden ergibt nie zwei Nachrichten.
async function nachsenden() {
  if (chat.sendet) return;
  chat.sendet = true;
  try {
    for (const m of chat.offen) m.kaputt = false;
    let m;
    while (state.me && (m = chat.offen.find(x => !x.kaputt))) {
      if (chat.auf) malen();
      const { id, space_id, entry_id, reply_to, body } = m;
      const { data, error } = await sb.from('np_messages').insert({ id, space_id, entry_id, reply_to, body }).select().single();
      if (!error) nimm(data);
      else if (error.code === '23505') { // war schon angekommen, nur die Antwort ging verloren
        chat.offen = chat.offen.filter(x => x.id !== id); merken(); await laden();
      } else { m.kaputt = true; if (chat.auf) { malen(); toast(fehler(error)); } }
    }
  } finally { chat.sendet = false; }
}

/* ---------- Gelesen ---------- */
async function lesen() {
  if (chat.liest || !chat.auf || document.hidden) return;
  const id = chat.eintrag, l = verlauf(id).filter(neu); if (!l.length) return;
  chat.liest = true;
  const { error } = await sb.rpc('np_msg_read', { p_entry: id });
  chat.liest = false;
  if (error) return; // beim nächsten Öffnen noch mal
  for (const m of l) m.read_at ||= new Date().toISOString();
  abzeichen(); if (id) window.NP.liveRender();
  lesen(); // falls inzwischen noch etwas kam
}
const ungelesen = () => {
  const da = new Set(state.entries.map(e => e.id));
  return { chat: chat.chat.filter(neu).length, antw: chat.antw.filter(m => neu(m) && da.has(m.entry_id)) };
};
function abzeichen() {
  const u = ungelesen(), n = u.chat + u.antw.length, b = $('b-chat');
  b.querySelector('.n').hidden = !n; b.querySelector('.n').textContent = n > 99 ? '99+' : n;
  b.setAttribute('aria-label', n ? `Chat öffnen, ${n} neu` : 'Chat öffnen');
}

/* ---------- Auf den Karten ---------- */
const BLASE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7.6L6 21.2V17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"/></svg>';
function karte(e) {
  const l = chat.antw.filter(m => m.entry_id === e.id && !m.deleted), n = l.filter(neu).length, z = l[l.length - 1];
  if (!z) return `<button type="button" class="antw leer" data-antw>${BLASE}<span>Antworten</span></button>`;
  return `<button type="button" class="antw${n ? ' neu' : ''}" data-antw aria-label="${l.length} ${l.length === 1 ? 'Antwort' : 'Antworten'}${n ? `, ${n} neu` : ''}">${BLASE}<span><b>${l.length}</b> · ${esc(z.created_by === ich() ? 'Du' : z.created_by_name)}: ${esc(kurz(z.body))}</span>${n ? '<i>neu</i>' : ''}</button>`;
}

/* ---------- Fenster ---------- */
const box = $('ch-liste'), dlg = $('d-chat');
const unten = () => box.scrollHeight - box.scrollTop - box.clientHeight < 80;
function oeffnen(id = null) {
  if (dlg.open) entwurfMerken();
  Object.assign(chat, { auf: true, eintrag: id, zitat: null, menue: null });
  $('ch-text').value = chat.entwurf.get(id) || '';
  kopf(); zitatZeigen();
  if (!dlg.open) dlg.showModal();
  platz(); wachse(); malen(null, true); lesen();
  // Am Handy nur bei einer leeren Antwort gleich die Tastatur zeigen, sonst verdeckt sie den Verlauf
  if (!('ontouchstart' in window) || (id && !verlauf(id).length)) $('ch-text').focus(); else dlg.focus();
}
const entwurfMerken = () => { const t = $('ch-text').value; if (t.trim()) chat.entwurf.set(chat.eintrag, t); else chat.entwurf.delete(chat.eintrag); };
dlg.addEventListener('close', () => { if (chat.auf) entwurfMerken(); chat.auf = false; });
function kopf() {
  const e = chat.eintrag && state.entries.find(x => x.id === chat.eintrag);
  $('ch-zurueck').hidden = !chat.eintrag;
  dlg.style.setProperty('--c', e ? catOf(e.category).color : 'var(--accent)');
  $('ch-titel').textContent = e ? e.title : partner() || 'Chat';
  $('ch-unter').textContent = e ? `Antworten · ${catOf(e.category).label}` : partner() ? 'Euer Chat' : 'Sobald deine Freundin dabei ist, könnt ihr hier schreiben.';
  $('ch-text').placeholder = e ? 'Antwort schreiben …' : 'Nachricht schreiben …';
}
function zitatHtml(m) {
  return `<b>${esc(m.created_by === ich() ? 'Du' : m.created_by_name)}</b><span>${m.deleted ? 'Nachricht gelöscht' : esc(kurz(m.body))}</span>`;
}
function zitatZeigen() {
  const m = chat.zitat && verlauf(chat.eintrag).find(x => x.id === chat.zitat);
  $('ch-zitat').hidden = !m; $('ch-zitat-txt').innerHTML = m ? zitatHtml(m) : '';
}
function blase(m, l) {
  const mein = m.created_by === ich(), lose = chat.offen.includes(m), z = m.reply_to && l.find(x => x.id === m.reply_to);
  if (m.deleted) return `<li class="ch-m weg${mein ? ' mein' : ''}"><div class="ch-b">Nachricht gelöscht</div></li>`;
  const r = [...new Set(Object.values(m.reactions || {}))].filter(x => REAKTIONEN.includes(x));
  const stand = lose ? (m.kaputt ? '' : '<span aria-label="wird gesendet">🕓</span>') : mein ? `<span class="ch-ok${m.read_at ? ' da' : ''}" aria-label="${m.read_at ? 'gelesen' : 'gesendet'}">${m.read_at ? '✓✓' : '✓'}</span>` : '';
  const auf = chat.menue === m.id;
  const tun = !auf ? '' : lose
    ? (m.kaputt ? '<div class="ch-tun"><button type="button" data-tun="nochmal">Nochmal senden</button><button type="button" data-tun="verwerfen">Verwerfen</button></div>' : '')
    : `<div class="ch-tun">${REAKTIONEN.map(x => `<button type="button" class="re${m.reactions?.[ich()] === x ? ' an' : ''}" data-re="${x}" aria-label="Mit ${x} reagieren" aria-pressed="${m.reactions?.[ich()] === x}">${x}</button>`).join('')}<button type="button" data-tun="zitat">Antworten</button><button type="button" data-tun="kopie">Kopieren</button>${mein ? '<button type="button" class="rot" data-tun="weg">Löschen</button>' : ''}</div>`;
  return `<li class="ch-m${mein ? ' mein' : ''}${r.length ? ' mit-re' : ''}" data-m="${esc(m.id)}"><div class="ch-b${nurEmoji(m.body) ? ' gross' : ''}" tabindex="0" role="group" aria-label="${esc(mein ? 'Du' : m.created_by_name)}, ${esc(zeit(m.created_at))}. Enter öffnet Aktionen">${m.reply_to ? `<button type="button" class="ch-z" data-zu="${esc(m.reply_to)}">${z ? zitatHtml(z) : '<span>Ältere Nachricht</span>'}</button>` : ''}<span class="ch-t">${text(m.body)}</span><small>${esc(zeit(m.created_at))} ${stand}</small>${r.length ? `<span class="ch-re">${r.join('')}</span>` : ''}</div>${m.kaputt ? '<p class="ch-nein">Nicht gesendet. Antippen für mehr</p>' : ''}${tun}</li>`;
}
function malen(frisch, runter) {
  const l = verlauf(chat.eintrag), war = runter || unten(), alt = box.scrollTop;
  let h = '', d = '';
  if (!chat.eintrag) {
    const je = new Map(); for (const m of ungelesen().antw) je.set(m.entry_id, (je.get(m.entry_id) || 0) + 1);
    $('ch-neu').innerHTML = [...je].map(([id, n]) => { const e = state.entries.find(x => x.id === id); return `<button type="button" data-eintrag="${esc(id)}" style="--c:${catOf(e.category).color}">${BLASE}<span>${n === 1 ? 'Neue Antwort' : `${n} neue Antworten`} auf <b>${esc(e.title)}</b></span></button>`; }).join('');
    if (chat.mehr) h += '<li class="ch-mehr"><button type="button" class="btn small-btn" data-mehr>Ältere Nachrichten</button></li>';
  } else {
    $('ch-neu').innerHTML = '';
    const e = state.entries.find(x => x.id === chat.eintrag);
    if (e?.body) h += `<li class="ch-eintrag">${text(e.body.length > 300 ? e.body.slice(0, 299) + '…' : e.body)}</li>`;
  }
  for (const m of l) { const t = tag(m.created_at); if (t !== d) { d = t; h += `<li class="ch-tag"><span>${esc(t)}</span></li>`; } h += blase(m, l); }
  if (!l.length) h += `<li class="ch-leer">${!chat.da ? 'Lädt …' : chat.eintrag ? 'Noch keine Antworten. Schreib die erste!' : 'Noch keine Nachrichten. Sag doch mal Hallo 👋'}</li>`;
  box.innerHTML = h;
  if (war) box.scrollTop = box.scrollHeight; else box.scrollTop = alt;
  if (war) $('ch-runter').hidden = true; else if (frisch && (frisch.entry_id || null) === chat.eintrag) $('ch-runter').hidden = false;
}
box.addEventListener('scroll', () => { if (unten()) $('ch-runter').hidden = true; }, { passive: true });
$('ch-runter').onclick = () => box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });

async function aeltere() {
  const erste = chat.chat[0]; if (!erste) return;
  const { data, error } = await abfrage().is('entry_id', null).lt('created_at', erste.created_at).order('created_at', { ascending: false }).limit(SEITE);
  if (error) return toast(errText(error));
  const ids = new Set(chat.chat.map(m => m.id));
  chat.chat = [...data.filter(m => !ids.has(m.id)), ...chat.chat].sort(nachZeit); chat.mehr = data.length === SEITE;
  const h = box.scrollHeight - box.scrollTop; malen(); box.scrollTop = box.scrollHeight - h;
}
async function aendern(name, args) {
  const { data, error } = await sb.rpc(name, args);
  if (error) return toast(fehler(error));
  if (data?.[0]) nimm(data[0]);
}
box.addEventListener('click', async e => {
  if (e.target.closest('a')) return;
  if (e.target.closest('[data-mehr]')) { e.target.disabled = true; return aeltere(); }
  const zu = e.target.closest('[data-zu]');
  if (zu) { const li = box.querySelector(`[data-m="${CSS.escape(zu.dataset.zu)}"]`); if (!li) return toast('Die Nachricht liegt weiter oben. Lade erst ältere Nachrichten.'); li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.remove('blink'); void li.offsetWidth; li.classList.add('blink'); return; }
  const li = e.target.closest('[data-m]'); if (!li) return;
  const m = verlauf(chat.eintrag).find(x => x.id === li.dataset.m); if (!m) return;
  const re = e.target.closest('[data-re]'), tun = e.target.closest('[data-tun]')?.dataset.tun;
  if (!re && !tun) {
    if (!e.target.closest('.ch-b') || String(getSelection())) return;
    chat.menue = chat.menue === m.id ? null : m.id; malen();
    return box.querySelector('.ch-tun')?.scrollIntoView({ block: 'nearest' });
  }
  chat.menue = null;
  if (re) { malen(); return aendern('np_msg_react', { p_id: m.id, p_emoji: m.reactions?.[ich()] === re.dataset.re ? null : re.dataset.re }); }
  if (tun === 'zitat') { chat.zitat = m.id; zitatZeigen(); malen(); $('ch-text').focus(); }
  else if (tun === 'kopie') { malen(); try { await navigator.clipboard.writeText(m.body); toast('Kopiert'); } catch { toast('Kopieren ging nicht.'); } }
  else if (tun === 'nochmal') { malen(); nachsenden(); }
  else if (tun === 'verwerfen') { chat.offen = chat.offen.filter(x => x.id !== m.id); merken(); malen(); }
  else if (tun === 'weg') { malen(); if (await confirmBox('Diese Nachricht für euch beide löschen?')) aendern('np_msg_delete', { p_id: m.id }); }
});
box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('ch-b')) { e.preventDefault(); e.target.click(); } });
$('ch-neu').onclick = e => { const b = e.target.closest('[data-eintrag]'); if (b) oeffnen(b.dataset.eintrag); };
$('ch-zurueck').onclick = () => oeffnen();
$('ch-zitat-x').onclick = () => { chat.zitat = null; zitatZeigen(); $('ch-text').focus(); };
$('b-chat').onclick = () => oeffnen();
$('f-chat').addEventListener('submit', e => { e.preventDefault(); senden(); });
// Knopf nicht den Fokus nehmen lassen, sonst klappt am Handy nach jeder Nachricht die Tastatur zu
$('ch-senden').addEventListener('pointerdown', e => e.preventDefault());
$('ch-text').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover) and (pointer:fine)').matches) { e.preventDefault(); senden(); } });
function wachse() { const f = $('ch-text'); f.style.height = 'auto'; f.style.height = Math.min(f.scrollHeight + 3, 140) + 'px'; $('ch-senden').disabled = !f.value.trim(); }
$('ch-text').addEventListener('input', wachse);
// Handy-Tastatur: Das Fenster füllt genau den Platz, der über ihr frei ist
function platz() {
  const v = window.visualViewport; if (!v || !dlg.open) return;
  const war = unten();
  dlg.style.setProperty('--vh', v.height + 'px'); dlg.style.setProperty('--vo', v.offsetTop + 'px');
  if (war) box.scrollTop = box.scrollHeight;
}
window.visualViewport?.addEventListener('resize', platz);
window.visualViewport?.addEventListener('scroll', platz);

window.NPchat = { karte, oeffnen, reset, abzeichen };
if (state.me) window.NP.liveRender();
}
