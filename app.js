{
const SUPABASE_URL = 'https://msbdquvnucydyktlonks.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xoDRFdeWfV8X1_vBJKNrIg_fVQUcwnD';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const CATS = [
  { id: 'notiz', label: 'Notizen', short: 'Notizen', neu: 'Neue Notiz', color: 'var(--notiz)', empty: 'Noch keine Notizen', hint: 'Alles, was ihr euch merken wollt.', date: true, dateLabel: 'Datum (optional)' },
  { id: 'date', label: 'Date-Ideen', short: 'Dates', neu: 'Neue Date-Idee', color: 'var(--date)', empty: 'Noch keine Date-Ideen', hint: 'Restaurant, Ausflug, Film … sammelt hier eure Ideen.', date: true, dateLabel: 'Wann (optional)' },
  { id: 'todo', label: 'To-dos', short: 'To-dos', neu: 'Neues To-do', color: 'var(--todo)', empty: 'Nichts zu tun', hint: 'Einkaufen, Geschenke, Erledigungen.', date: true, dateLabel: 'Fällig am (optional)' },
  { id: 'watch', label: 'Watchlist', short: 'Watchlist', neu: 'Film oder Serie', color: 'var(--watch)', empty: 'Noch nichts auf der Watchlist', hint: 'Filme, Serien und Dokus, die ihr zusammen schauen wollt.', date: true, dateLabel: 'Wann schauen? (optional)' },
  { id: 'sonstiges', label: 'Sonstiges', short: 'Sonstiges', neu: 'Neuer Eintrag', color: 'var(--sonst)', empty: 'Noch nichts hier', hint: 'Für alles andere.', date: true, dateLabel: 'Datum (optional)' },
];
const svg = d => `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
const ICONS = {
  notiz: svg('M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 1.5V8h4.5L14 3.5ZM8 12v2h8v-2H8Zm0 4v2h5v-2H8Z'),
  date: svg('M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.5.7-1.4 2.2-2.5 4.3-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21Z'),
  todo: svg('M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-8.6 14L6 12.6l1.4-1.4 3 3 6.2-6.2L18 9.4 10.4 17Z'),
  sonstiges: svg('M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'),
  watch: svg('M21 6h-7.6l3.3-3.3-.7-.7L12 5.3 8 1.3l-.7.7L10.6 6H3a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Zm0 13H3V8h18v11ZM10 10v7l6-3.5-6-3.5Z'),
  cal: svg('M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V9h14v11ZM7 11h5v5H7v-5Z'),
};
const DEFAULTS = { title: 'Unser Planer', labels: Object.fromEntries(CATS.map(c => [c.id, c.label])), shorts: Object.fromEntries(CATS.map(c => [c.id, c.short])),
  colors: { notiz: '#e2483d', date: '#c2367a', todo: '#2f7d6d', watch: '#0e8fa8', sonstiges: '#6b5bd6', accent: '#e2483d' } };
const COLOR_VAR = { notiz: '--notiz', date: '--date', todo: '--todo', watch: '--watch', sonstiges: '--sonst', accent: '--space-accent' };
function applySettings(st) {
  st = st || {};
  const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  for (const k in COLOR_VAR) document.documentElement.style.setProperty(COLOR_VAR[k], hex(st.colors?.[k]) ? st.colors[k] : DEFAULTS.colors[k]);
  for (const c of CATS) {
    const l = typeof st.labels?.[c.id] === 'string' && st.labels[c.id].trim() ? st.labels[c.id].trim().slice(0, 24) : '';
    c.label = l || DEFAULTS.labels[c.id]; c.short = l || DEFAULTS.shorts[c.id];
  }
  const t = typeof st.title === 'string' && st.title.trim() ? st.title.trim().slice(0, 40) : DEFAULTS.title;
  for (const el of document.querySelectorAll('.app-title')) el.textContent = t;
  document.title = t;
  window.npLook?.meta();
  $('e-cat').innerHTML = CATS.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('') + '<option value="event">📅 Kalender-Ereignis</option>';
}
const EVENT = { id: 'event', label: 'Ereignis', short: 'Ereignis', neu: 'Neues Ereignis', color: 'var(--event)', date: true, dateLabel: 'Datum' };
const EVENT_TYPES = {
  geburtstag: { label: 'Geburtstag', icon: '🎂', yearly: true, ph: 'Wer hat Geburtstag? z. B. Oma' },
  jahrestag: { label: 'Jahrestag', icon: '💞', yearly: true, ph: 'z. B. Unser Jahrestag' },
  termin: { label: 'Termin', icon: '📌', yearly: false, ph: 'z. B. Zahnarzt, Konzert' },
  feiertag: { label: 'Feiertag', icon: '🎉', yearly: true, ph: 'z. B. Silvester' },
  sonstiges: { label: 'Sonstiges', icon: '⭐', yearly: false, ph: 'Was steht an?' },
};
function typeOf(k) {
  if (EVENT_TYPES[k]) return EVENT_TYPES[k];
  const c = typeof k === 'string' && k.startsWith('c:') && (state.evTypes || []).find(t => 'c:' + t.id === k);
  return c ? { label: c.label, icon: c.icon, yearly: c.yearly, ph: 'Was steht an?', custom: true } : EVENT_TYPES.sonstiges;
}
const evOf = e => typeOf(e.event_type);
const WATCH_KINDS = { film: { label: 'Film', icon: '🎬' }, serie: { label: 'Serie', icon: '📺' }, doku: { label: 'Doku', icon: '🎞️' }, anime: { label: 'Anime', icon: '🍥' }, sonstiges: { label: 'Sonstiges', icon: '🍿' } };
const kindOf = e => WATCH_KINDS[e.watch_kind] || WATCH_KINDS.film;
const starsTxt = r => '★'.repeat(r) + '☆'.repeat(5 - r);
const catOf = id => id === 'event' ? EVENT : CATS.find(c => c.id === id) || CATS[0];

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('np_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('np_' + k, JSON.stringify(v)); } catch {} },
};

const state = { user: null, me: null, space: null, members: [], entries: [], tab: store.get('tab', 'notiz'), q: '', hideDone: store.get('hideDone', false), onlyMe: store.get('onlyMe', false), channel: null, editing: null };

function show(view) {
  for (const v of ['v-auth', 'v-setup', 'v-main', 'v-admin']) $(v).hidden = v !== view;
  scrollTo(0, 0);
}
let toastT;
function toast(msg, undo) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  if (undo) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Rückgängig';
    b.onclick = () => { b.disabled = true; undo(); }; t.append(b);
  }
  // Als Popover, damit der Hinweis auch über offenen Fenstern liegt und nicht dahinter verschwindet
  if (t.showPopover) { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); }
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; if (t.hidePopover && t.matches(':popover-open')) t.hidePopover(); }, undo ? 6000 : 2600);
}
function setMsg(el, text, err) { el.textContent = text || ''; el.classList.toggle('err', !!err); }

const ERR = {
  'Invalid login credentials': 'E-Mail oder Passwort stimmt nicht.',
  'Email not confirmed': 'Bitte bestätige zuerst deine E-Mail (Link im Postfach).',
  'User already registered': 'Diese E-Mail ist schon registriert. Bitte einloggen.',
  'invalid code': 'Diesen Code gibt es nicht. Bitte nochmal prüfen.',
  'space full': 'Dieser Bereich hat schon zwei Personen.',
  'already member': 'Du bist schon in einem Bereich.',
  'not admin': 'Nur der Admin darf das.',
  'invalid backup': 'Das ist keine gültige Backup-Datei.',
  'backup too large': 'Das Backup ist zu groß.',
  'invalid email': 'Bitte eine gültige E-Mail eingeben.',
  'cannot remove yourself': 'Du kannst dich nicht selbst entfernen.',
  'space exists': 'Es gibt schon einen gemeinsamen Bereich. Bitte tritt mit dem Code bei.',
  'Database error saving new user': 'Die Registrierung ist geschlossen. Diese App ist privat.',
  'Registrierung ist geschlossen': 'Die Registrierung ist geschlossen. Diese App ist privat.',
};
const errText = e => {
  const m = e?.message || String(e);
  for (const k in ERR) if (m.includes(k)) return ERR[k];
  if (/rate limit/i.test(m)) return 'Zu viele Versuche. Bitte kurz warten und nochmal probieren.';
  if (/Password should be/i.test(m)) return 'Das Passwort muss mindestens 6 Zeichen haben.';
  if (/fetch|network/i.test(m)) return 'Keine Verbindung. Bist du online?';
  return m;
};

/* ---------- Auth ---------- */
let signup = false;
$('a-toggle').onclick = () => {
  signup = !signup;
  $('a-submit').textContent = signup ? 'Registrieren' : 'Einloggen';
  $('a-toggle').textContent = signup ? 'Schon ein Konto? Einloggen' : 'Noch kein Konto? Registrieren';
  $('a-pass').autocomplete = signup ? 'new-password' : 'current-password';
  setMsg($('a-msg'), '');
};
$('f-auth').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('a-email').value.trim(), password = $('a-pass').value;
  const btn = $('a-submit'); btn.disabled = true; setMsg($('a-msg'), 'Einen Moment …');
  try {
    if (signup) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      if (!data.session) {
        signup = true; $('a-toggle').click(); // zurück zum Einloggen (leert die Meldung, darum erst danach setzen)
        setMsg($('a-msg'), 'Fast fertig: Wir haben dir eine E-Mail geschickt. Klick auf den Link darin und logge dich danach hier ein.');
        return;
      }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
    setMsg($('a-msg'), '');
  } catch (err) {
    setMsg($('a-msg'), errText(err), true);
  } finally { btn.disabled = false; }
});

async function logout() {
  if (state.channel) { sb.removeChannel(state.channel); state.channel = null; }
  await sb.auth.signOut();
  $('d-set').open && $('d-set').close();
}
$('s-logout').onclick = logout;
$('st-logout').onclick = logout;

/* ---------- Setup ---------- */
$('s-create').onclick = async () => {
  const name = $('s-name').value.trim();
  if (!name) return setMsg($('s-msg'), 'Bitte gib zuerst deinen Namen ein.', true);
  $('s-create').disabled = true;
  const { error } = await sb.rpc('np_create_space', { p_name: name });
  $('s-create').disabled = false;
  if (error) return setMsg($('s-msg'), errText(error), true);
  await loadSpace();
  openSettings();
  toast('Bereich angelegt. Schick deiner Freundin den Code!');
};
$('s-join').onclick = async () => {
  const name = $('s-name').value.trim(), code = $('s-code').value.trim();
  if (!name) return setMsg($('s-msg'), 'Bitte gib zuerst deinen Namen ein.', true);
  if (!code) return setMsg($('s-msg'), 'Bitte gib den Einladungscode ein.', true);
  $('s-join').disabled = true;
  const { error } = await sb.rpc('np_join_space', { p_code: code, p_name: name });
  $('s-join').disabled = false;
  if (error) return setMsg($('s-msg'), errText(error), true);
  await loadSpace();
  toast('Willkommen! Ihr seid jetzt verbunden.');
};

/* ---------- Data ---------- */
async function loadSpace() {
  const { data: me, error } = await sb.from('np_members').select('user_id,space_id,display_name').eq('user_id', state.user.id).maybeSingle();
  if (error) { toast(errText(error)); return; }
  if (!me) { state.me = null; show('v-setup'); return; }
  state.me = me;
  const [{ data: space }, { data: members }] = await Promise.all([
    sb.from('np_spaces').select('id,invite_code,owner_id,settings').eq('id', me.space_id).single(),
    sb.from('np_members').select('user_id,display_name').eq('space_id', me.space_id),
  ]);
  state.space = space; state.members = members || [];
  applySettings(space?.settings);
  $('st-admin').hidden = !(space && space.owner_id === state.user.id);
  sb.rpc('np_auto_backup').then(() => {}, () => {});
  renderWho();
  show('v-main');
  renderTabs();
  await loadEntries();
  subscribe();
  document.dispatchEvent(new Event('np:ready'));
}

async function loadEntries() {
  sb.from('np_members').select('user_id,display_name').eq('space_id', state.me.space_id).then(({ data }) => { if (data) { state.members = data; renderWho(); } });
  const { data, error } = await sb.from('np_entries').select('*').eq('space_id', state.me.space_id).order('created_at', { ascending: false });
  if (error) { toast(errText(error)); return; }
  state.entries = data || [];
  await loadTypes();
  render();
}

const live = { hold: 0, late: false };
function subscribe() {
  if (state.channel) sb.removeChannel(state.channel);
  state.channel = sb.channel('np-' + state.me.space_id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'np_entries', filter: 'space_id=eq.' + state.me.space_id }, p => {
      if (p.eventType === 'DELETE') state.entries = state.entries.filter(x => x.id !== p.old.id);
      else upsertLocal(p.new);
      if (live.hold) live.late = true; else render();
    })
    .subscribe();
}
function upsertLocal(row) {
  const i = state.entries.findIndex(x => x.id === row.id);
  if (i >= 0) state.entries[i] = row; else state.entries.unshift(row);
}
// Refresh when the app comes back to the foreground (phones pause sockets).
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.me) loadEntries(); });

/* ---------- Render ---------- */
function renderWho() {
  const others = state.members.filter(m => m.user_id !== state.user.id).map(m => m.display_name);
  $('who').textContent = others.length ? `${state.me.display_name} & ${others.join(', ')}` : `${state.me.display_name} · warte auf deine Freundin`;
}
function renderTabs() {
  if (state.tab !== 'cal' && state.tab !== 'pet' && !CATS.some(c => c.id === state.tab)) state.tab = 'notiz';
  const today = todayStr(), evToday = state.entries.filter(e => e.category === 'event' && e.due_date && onDay(e, today)).length;
  $('tabs').innerHTML = CATS.map(c => {
    const n = state.entries.filter(e => e.category === c.id && !e.done).length;
    return `<button class="tab" role="tab" type="button" data-cat="${c.id}" style="--c:${c.color}" aria-selected="${c.id === state.tab}">${ICONS[c.id]}<span class="lbl">${esc(c.label)}</span><span class="short">${esc(c.short)}</span>${n ? `<span class="n">${n}</span>` : ''}</button>`;
  }).join('') + `<button class="tab" role="tab" type="button" data-cat="cal" style="--c:var(--cal)" aria-selected="${state.tab === 'cal'}">${ICONS.cal}<span class="lbl">Kalender</span><span class="short">Kalender</span>${evToday ? `<span class="n">${evToday}</span>` : ''}</button>` + (window.NPpet?.tabHtml() || '');
  renderBnav();
  // Gewählten Bereich ins Bild holen (nur beim Wechsel, nicht bei jedem Live-Update)
  const key = state.tab + (state.entries.length ? '+' : '');
  if (state.shownTab !== key) { state.shownTab = key; showSelectedTab(); }
}
function showSelectedTab() {
  const box = $('tabs'), t = box.querySelector('[aria-selected=true]'); if (!t || !box.clientWidth) return;
  const l = t.offsetLeft - box.offsetLeft, pad = 32;
  if (l - pad < box.scrollLeft) box.scrollLeft = l - pad;
  else if (l + t.offsetWidth + pad > box.scrollLeft + box.clientWidth) box.scrollLeft = l + t.offsetWidth + pad - box.clientWidth;
}
// Leiste unten auf dem Handy: Listen · Kätzchen · Kalender (die Listen selbst stehen oben als Knöpfe)
const LIST_ICO = svg('M4 5h2v2H4V5Zm4 0h12v2H8V5ZM4 11h2v2H4v-2Zm4 0h12v2H8v-2Zm-4 6h2v2H4v-2Zm4 0h12v2H8v-2Z');
function renderBnav() {
  const b = $('bnav'); if (!b || !state.me) return;
  const todos = state.entries.filter(e => e.category === 'todo' && !e.done).length;
  const evToday = state.entries.filter(e => e.category === 'event' && e.due_date && onDay(e, todayStr())).length;
  const badge = n => n ? `<span class="n">${n}</span>` : '';
  b.innerHTML = `<button type="button" data-go="list" aria-selected="${CATS.some(c => c.id === state.tab)}">${LIST_ICO}<span>Listen</span>${badge(todos)}</button>`
    + `<button type="button" data-go="pet" class="bnav-pet" aria-selected="${state.tab === 'pet'}">${window.NPpet?.bnavHtml() || '<span class="pet-circle"></span><span>Kätzchen</span>'}</button>`
    + `<button type="button" data-go="cal" style="--c:var(--cal)" aria-selected="${state.tab === 'cal'}">${ICONS.cal}<span>Kalender</span>${badge(evToday)}</button>`;
}
$('bnav').addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  const last = store.get('lastList', 'notiz');
  state.tab = b.dataset.go === 'list' ? (CATS.some(c => c.id === last) ? last : 'notiz') : b.dataset.go;
  store.set('tab', state.tab); render(); window.scrollTo({ top: 0 });
});
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('.tab'); if (!b) return;
  state.tab = b.dataset.cat; store.set('tab', state.tab);
  if (CATS.some(c => c.id === state.tab)) store.set('lastList', state.tab);
  render();
});

const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', year: y === new Date().getFullYear() ? undefined : 'numeric' }); };
const fmtWhen = iso => {
  const d = new Date(iso), now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay ? 'heute ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
};

function memberName(id) { const m = state.members.find(x => x.user_id === id); return m ? m.display_name : ''; }
function forWhom(e) {
  if (!e.assigned_to) return '';
  const mine = e.assigned_to === state.user.id;
  return `<span class="pill who${mine ? ' me' : ''}">für ${mine ? 'dich' : esc(memberName(e.assigned_to) || 'jemanden')}</span>`;
}
function evMeta(e, key) {
  const t = evOf(e), n = key && e.repeat_yearly ? +key.slice(0, 4) - +e.due_date.slice(0, 4) : 0;
  const extra = n > 0 && e.event_type === 'geburtstag' ? `wird ${n}` : n > 0 && e.event_type === 'jahrestag' ? `${n} ${n === 1 ? 'Jahr' : 'Jahre'}` : '';
  return { t, extra };
}
const imgAttr = p => { const u = imgUrl(p); return `data-img="${esc(p)}"${u ? ` style="background-image:url('${esc(u)}')"` : ''}`; };
function itemHtml(e, today, dayKey) {
  const cat = catOf(e.category), isEv = e.category === 'event', isW = e.category === 'watch';
  const ev = isEv ? evMeta(e, dayKey || (e.due_date && nextOcc(e, today))) : null;
  const late = e.due_date && !e.done && e.due_date < today && e.category === 'todo';
  const mine = !e.done && e.assigned_to === state.user.id; // für mich: leicht eingefärbt
  const edited = e.updated_at && new Date(e.updated_at) - new Date(e.created_at) > 60000;
  return `<li class="swipe" data-id="${esc(e.id)}">
  ${isEv ? '' : `<div class="acts acts-l"><button type="button" class="act act-done" data-act="done" tabindex="-1"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="m9.5 16.2-4-4 1.4-1.4 2.6 2.6 7.1-7.1 1.4 1.4z"/></svg><span>${isW ? (e.done ? 'Ungesehen' : 'Gesehen') : e.done ? 'Offen' : 'Erledigt'}</span></button></div>`}
  <div class="acts acts-r"><button type="button" class="act act-pin" data-act="pin" tabindex="-1"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="m12 17.3 6.2 3.7-1.6-7 5.4-4.7-7.1-.6L12 2 9.1 8.7 2 9.3l5.4 4.7-1.6 7z"/></svg><span>${e.pinned ? 'Normal' : 'Hervorheben'}</span></button><button type="button" class="act act-move" data-act="move" tabindex="-1"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 4h7l2 2h7v4H4V4Zm0 8h16v8H4v-8Zm9 1v2H8v2h5v2l3-3-3-3Z"/></svg><span>Verschieben</span></button><button type="button" class="act act-del" data-act="del" tabindex="-1"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z"/></svg><span>Löschen</span></button></div>
  <div class="item${e.done ? ' done' : ''}${e.pinned ? ' pinned' : ''}${mine ? ' mine' : ''}${isEv ? ' event' : ''}" style="--c:${cat.color}">
    ${isEv ? `<span class="ev-ico" aria-hidden="true">${esc(ev.t.icon)}</span>` : `<button class="check" type="button" aria-label="${e.done ? 'Als offen markieren' : 'Abhaken'}" aria-pressed="${e.done}"><span>${e.done ? '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="m9.5 16.2-4-4 1.4-1.4 2.6 2.6 7.1-7.1 1.4 1.4z"/></svg>' : ''}</span></button>`}
    <div class="body" role="button" tabindex="0" aria-label="Bearbeiten: ${esc(e.title)}">
      <div class="t">${esc(e.title)}</div>
      ${e.body ? `<div class="d">${esc(e.body)}</div><button type="button" class="d-more" hidden>mehr anzeigen</button>` : ''}
      <div class="meta">
        ${isEv ? `<span class="pill cat ev">${esc(ev.t.label)}${ev.extra ? ` · ${esc(ev.extra)}` : ''}</span>${e.event_time ? `<span class="pill">${esc(e.event_time.slice(0, 5))} Uhr</span>` : ''}${e.repeat_yearly ? '<span class="pill">jährlich</span>' : ''}` : state.tab === 'cal' ? `<span class="pill cat">${esc(cat.label)}</span>` : ''}
        ${e.due_date && state.tab !== 'cal' ? `<span class="pill${late ? ' late' : ''}">${e.due_date === today ? 'Heute' : esc(fmtDate(e.due_date))}</span>` : ''}
        ${isW ? `<span class="pill cat w">${kindOf(e).icon} ${esc(kindOf(e).label)}</span>${e.watch_platform ? `<span class="pill">${esc(e.watch_platform)}</span>` : ''}${e.watch_progress && !e.done ? `<span class="pill">${esc(e.watch_progress)}</span>` : ''}${e.rating ? `<span class="pill stars" aria-label="${e.rating} von 5 Sternen">${starsTxt(e.rating)}</span>` : ''}${e.tmdb?.genres?.[0] ? `<span class="pill">${esc(e.tmdb.genres[0])}</span>` : ''}${e.tmdb?.vote ? `<span class="pill" title="TMDB-Bewertung">TMDB ${esc(String(e.tmdb.vote).replace('.', ','))}</span>` : ''}` : ''}
        ${forWhom(e)}
        <span>von ${esc(e.created_by_name || 'jemandem')} · ${esc(fmtWhen(e.created_at))}${edited ? ' · bearbeitet' : ''}</span>
      </div>
      ${window.NPchat?.karte(e) || ''}
    </div>
    ${e.image_path ? `<button type="button" class="ev-thumb${isW ? ' poster' : ''}" aria-label="Bild ansehen" ${imgAttr(e.image_path)}></button>` : isW && TMDB_IMG(e.tmdb?.poster) ? `<button type="button" class="ev-thumb poster" aria-label="Poster ansehen" style="background-image:url('${esc(TMDB_IMG(e.tmdb.poster))}')"></button>` : ''}
    ${e.pinned ? '<span class="pin-badge" title="Hervorgehoben" aria-label="Hervorgehoben"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="m12 17.3 6.2 3.7-1.6-7 5.4-4.7-7.1-.6L12 2 9.1 8.7 2 9.3l5.4 4.7-1.6 7z"/></svg></span>' : ''}
    <button class="more" type="button" aria-label="Aktionen für ${esc(e.title)}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/></svg></button>
  </div>
  </li>`;
}

// Von außen neu zeichnen, ohne eine laufende Bewegung zu stören
function liveRender() { if (!state.me) return; if (live.hold) live.late = true; else render(); }
function render() {
  renderTabs();
  window.NPchat?.abzeichen();
  const isCal = state.tab === 'cal', isPet = state.tab === 'pet';
  $('cal').hidden = !isCal;
  $('pet').hidden = !isPet;
  $('tools').hidden = isCal || isPet;
  $('list').hidden = isCal || isPet;
  document.body.classList.toggle('on-cal', isCal);
  document.body.classList.toggle('on-pet', isPet);
  if (isPet) { $('empty').hidden = true; return window.NPpet?.paint(); }
  if (isCal) { $('empty').hidden = true; return renderCal(); }
  store.set('lastList', state.tab);
  const cat = catOf(state.tab);
  $('hide-done').nextSibling.textContent = cat.id === 'watch' ? ' Gesehene ausblenden' : ' Erledigte ausblenden';
  const q = state.q.toLowerCase();
  let rows = state.entries.filter(e => e.category === cat.id);
  if (state.hideDone) rows = rows.filter(e => !e.done);
  if (state.onlyMe) rows = rows.filter(e => e.assigned_to === state.user.id);
  if (q) rows = rows.filter(e => (e.title + ' ' + e.body + ' ' + (e.watch_platform || '') + ' ' + (e.tmdb?.genres || []).join(' ')).toLowerCase().includes(q));
  rows.sort(byDue);
  const today = todayStr();
  $('list').innerHTML = rows.map(e => itemHtml(e, today)).join('');
  hydrateImages($('list'));
  markLong($('list'));
  const none = rows.length === 0;
  $('empty').hidden = !none;
  if (none) $('empty').innerHTML = q ? `<b>Nichts gefunden</b>Keine Treffer für „${esc(state.q)}“.` : `<b>${cat.empty}</b>${cat.hint}<br>Tipp auf + für den ersten Eintrag.`;
}
const byDue = (a, b) => (a.done - b.done) || ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || ((a.due_date || '9999') < (b.due_date || '9999') ? -1 : (a.due_date || '9999') > (b.due_date || '9999') ? 1 : 0) || (a.created_at < b.created_at ? 1 : -1);

/* ---------- Calendar ---------- */
const ymd = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
state.calMonth = (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();
state.calDay = todayStr();
const CAT_ORDER = ['event', 'date', 'todo', 'watch', 'notiz', 'sonstiges'];
// Yearly events (birthdays …) repeat on the same day every year from their first date on
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function occIn(e, y) {
  if (!e.due_date) return null;
  if (!e.repeat_yearly) return e.due_date.startsWith(y + '-') ? e.due_date : null;
  if (y < +e.due_date.slice(0, 4)) return null;
  let md = e.due_date.slice(5); if (md === '02-29' && !isLeap(y)) md = '02-28';
  return `${y}-${md}`;
}
function nextOcc(e, from) {
  if (!e.due_date) return null;
  if (!e.repeat_yearly) return e.due_date >= from ? e.due_date : null;
  const y = +from.slice(0, 4), a = occIn(e, y);
  return a && a >= from ? a : occIn(e, y + 1);
}
const onDay = (e, key) => occIn(e, +key.slice(0, 4)) === key;
const byTime = (a, b) => ((a.category === 'event' ? 0 : 1) - (b.category === 'event' ? 0 : 1)) || (a.event_time || '99').localeCompare(b.event_time || '99') || byDue(a, b);
const calLabel = e => (e.category === 'event' ? esc(evOf(e).icon) + ' ' : e.category === 'watch' ? kindOf(e).icon + ' ' : '') + esc(e.title);

function renderCal() {
  const { y, m } = state.calMonth;
  const today = todayStr();
  $('cal-title').textContent = new Date(y, m, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  const byDay = {};
  const monthKey = ymd(y, m, 1).slice(0, 7);
  for (const e of state.entries) { const k = occIn(e, y); if (k && k.startsWith(monthKey)) (byDay[k] ||= []).push(e); }
  const first = (new Date(y, m, 1).getDay() + 6) % 7; // Monday = 0
  const days = new Date(y, m + 1, 0).getDate();
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span class="day pad" aria-hidden="true"></span>';
  for (let d = 1; d <= days; d++) {
    const key = ymd(y, m, d), list = byDay[key] || [];
    const cats = CAT_ORDER.filter(c => list.some(e => e.category === c && !e.done));
    const label = new Date(y, m, d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + (list.length ? `, ${list.length} Einträge` : '');
    const pic = list.find(e => e.image_path);
    cells += `<button type="button" class="day${key === today ? ' today' : ''}${key === state.calDay ? ' sel' : ''}${list.length ? ' has' : ''}${pic ? ' pic' : ''}" data-day="${key}" aria-label="${esc(label)}" aria-pressed="${key === state.calDay}">
      ${pic ? `<span class="cell-img" aria-hidden="true" ${imgAttr(pic.image_path)}></span>` : ''}<span class="num">${d}</span><span class="dots">${cats.map(c => `<i style="--c:${catOf(c).color}"></i>`).join('')}</span><span class="lbls">${list.slice().sort(byTime).slice(0, list.length > 3 ? 2 : 3).map(e => `<em class="${e.done ? 'done' : ''}" style="--c:${catOf(e.category).color}">${calLabel(e)}</em>`).join('')}${list.length > 3 ? `<em class="more">+${list.length - 2} mehr</em>` : ''}</span></button>`;
  }
  $('cal-grid').innerHTML = cells;
  // Selected day
  const sel = state.entries.filter(e => onDay(e, state.calDay)).sort(byTime);
  const [sy, sm, sd] = state.calDay.split('-').map(Number);
  $('cal-day-title').textContent = state.calDay === today ? 'Heute' : new Date(sy, sm - 1, sd).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  $('cal-list').innerHTML = sel.map(e => itemHtml(e, today, state.calDay)).join('');
  markLong($('cal-list'));
  $('cal-empty').hidden = sel.length > 0;
  if (!sel.length) $('cal-empty').innerHTML = '<b>Nichts geplant</b>Mit „+ Ereignis“ trägst du einen Geburtstag, Termin oder Jahrestag ein.';
  // Upcoming
  const up = state.entries.filter(e => !e.done).map(e => ({ e, d: nextOcc(e, today) })).filter(x => x.d)
    .sort((a, b) => a.d.localeCompare(b.d) || byTime(a.e, b.e)).slice(0, 6);
  $('cal-next').innerHTML = up.length ? `<h3>Als Nächstes</h3>` + up.map(({ e, d }) => {
    const extra = e.category === 'event' ? evMeta(e, d).extra : '';
    return `<button type="button" class="next" data-day="${esc(d)}" style="--c:${catOf(e.category).color}"><span class="when">${d === today ? 'Heute' : esc(fmtDate(d))}</span><span class="what">${calLabel(e)}${extra ? ` <small>${esc(extra)}</small>` : ''}</span>${e.image_path ? `<span class="next-img" aria-hidden="true" ${imgAttr(e.image_path)}></span>` : ''}</button>`;
  }).join('') : '';
  hydrateImages($('cal'));
}
function calShift(n) {
  let { y, m } = state.calMonth; m += n;
  if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
  state.calMonth = { y, m }; render();
}
$('cal-prev').onclick = () => calShift(-1);
$('cal-next-m').onclick = () => calShift(1);
$('cal-today').onclick = () => { const d = new Date(); state.calMonth = { y: d.getFullYear(), m: d.getMonth() }; state.calDay = todayStr(); render(); };
$('cal').addEventListener('click', e => {
  const b = e.target.closest('[data-day]'); if (!b) return;
  state.calDay = b.dataset.day;
  const [y, m] = state.calDay.split('-').map(Number);
  state.calMonth = { y, m: m - 1 };
  render();
  if (b.classList.contains('next')) $('cal-day-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
});

$('q').addEventListener('input', e => { state.q = e.target.value; render(); });
$('hide-done').checked = state.hideDone;
$('hide-done').addEventListener('change', e => { state.hideDone = e.target.checked; store.set('hideDone', state.hideDone); render(); });
$('only-me').checked = state.onlyMe;
$('only-me').addEventListener('change', e => { state.onlyMe = e.target.checked; store.set('onlyMe', state.onlyMe); render(); });

// Lange Beschreibungen: nach 3 Zeilen abschneiden, "mehr anzeigen" klappt auf
function markLong(root) {
  for (const d of root.querySelectorAll('.d')) { const b = d.nextElementSibling; if (b?.classList.contains('d-more')) b.hidden = !d.classList.contains('open') && d.scrollHeight <= d.clientHeight + 2; }
}
let longT = 0;
addEventListener('resize', () => { clearTimeout(longT); longT = setTimeout(() => { markLong($('list')); markLong($('cal-list')); }, 200); });
function onListClick(e) {
  const li = e.target.closest('.swipe'); if (!li) return;
  if (swipe.justSwiped) { e.preventDefault(); return; }
  const entry = state.entries.find(x => x.id === li.dataset.id); if (!entry) return;
  const act = e.target.closest('.act');
  if (act) { if (act.dataset.act !== 'del') closeSwipe(); return runAction(act.dataset.act, entry, li).then(r => { if (act.dataset.act === 'del' && !r) closeSwipe(); }); }
  if (li.classList.contains('open')) { closeSwipe(); return; }
  if (e.target.closest('.more')) return openActions(entry);
  if (e.target.closest('.ev-thumb')) return showImage(entry);
  const dm = e.target.closest('.d-more');
  if (dm) { const d = dm.previousElementSibling, open = d.classList.toggle('open'); dm.textContent = open ? 'weniger anzeigen' : 'mehr anzeigen'; return; }
  if (e.target.closest('[data-antw]')) return window.NPchat?.oeffnen(entry.id);
  if (e.target.closest('.check')) toggleDone(entry);
  else if (e.target.closest('.body')) openEditor(entry);
}

/* ---------- Swipe actions ---------- */
// Swipe right: Erledigt/Offen, all the way right = done in one go. Swipe left: Hervorheben, Verschieben, Löschen; all the way left = quick delete.
// Touch events (not pointer events) so iOS Safari and Android scroll and swipe smoothly side by side.
const EASE = 'cubic-bezier(.22,1,.36,1)';
const swipe = { li: null, it: null, x0: 0, y0: 0, x: 0, mode: null, base: 0, wl: 0, wr: 0, w: 0, full: false, justSwiped: false, open: null, timer: 0, raf: 0, samples: [] };
function paint(li, x, ms) {
  const it = li.querySelector('.item'), wl = li._wl || 1, wr = li._wr || 1;
  it.style.transition = ms ? `transform ${ms}ms ${EASE}` : 'none';
  it.style.transform = x ? `translate3d(${x}px,0,0)` : '';
  li.classList.toggle('show-l', x > 0); li.classList.toggle('show-r', x < 0);
  // reveal buttons progressively
  const p = x > 0 ? Math.min(1, x / wl) : Math.min(1, -x / wr);
  li.style.setProperty('--p', p.toFixed(3)); li.style.setProperty('--dx', Math.abs(x).toFixed(1) + 'px');
  const acts = li.querySelector(x > 0 ? '.acts-l' : '.acts-r'); if (acts) acts.style.transition = ms ? `opacity ${ms}ms ${EASE}` : 'none';
}
function settle(li, x) {
  const it = li.querySelector('.item');
  const cur = new DOMMatrixReadOnly(getComputedStyle(it).transform).m41 || 0;
  const ms = Math.round(Math.min(420, 180 + Math.abs(x - cur) * 0.8));
  paint(li, x, ms);
  return ms;
}
function closeSwipe() {
  const li = swipe.open; if (!li) return;
  swipe.open = null; li.classList.remove('open', 'full'); settle(li, 0);
}
const entryOf = li => state.entries.find(x => x.id === li.dataset.id);
const btnWidth = (li, sel) => [...li.querySelectorAll(sel + ' .act')].reduce((s, b) => s + b.offsetWidth, 0);
function start(li, cx, cy) {
  if (swipe.open && swipe.open !== li) closeSwipe();
  li._wl = btnWidth(li, '.acts-l'); li._wr = btnWidth(li, '.acts-r');
  const open = li.classList.contains('open');
  Object.assign(swipe, { li, x0: cx, y0: cy, mode: null, full: false, wl: li._wl, wr: li._wr, w: li.offsetWidth,
    base: open ? (li.classList.contains('show-l') ? li._wl : -li._wr) : 0, samples: [[performance.now(), cx]] });
  swipe.x = swipe.base;
  clearTimeout(swipe.timer);
  swipe.timer = setTimeout(() => {
    if (swipe.li === li && !swipe.mode) { swipe.mode = 'long'; navigator.vibrate?.(10); const en = entryOf(li); if (en) openActions(en); }
  }, 520);
}
function move(cx, cy, ev) {
  if (!swipe.li) return;
  const dx = cx - swipe.x0, dy = cy - swipe.y0;
  if (!swipe.mode) {
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    clearTimeout(swipe.timer);
    swipe.mode = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (swipe.mode === 'x') { swipe.li.classList.add('dragging'); swipe.x0 = cx; } // start from here: no jump
    else return;
  }
  if (swipe.mode !== 'x') return;
  ev?.cancelable && ev.preventDefault();
  const d = cx - swipe.x0;
  let x = swipe.base + d;
  // Ereignisse haben rechts keine Aktion, und wer nur die linken Knöpfe schließt, soll nichts abhaken: dort sanft bremsen
  const canDone = swipe.wl > 0 && swipe.base >= 0;
  if (!canDone && x > swipe.wl) x = swipe.wl + (x - swipe.wl) * 0.3;
  x = Math.max(-swipe.w, Math.min(swipe.w, x));
  swipe.x = x;
  swipe.samples.push([performance.now(), cx]); if (swipe.samples.length > 6) swipe.samples.shift();
  const far = b => Math.min(Math.max(b + 40, swipe.w * 0.5), swipe.w * 0.8);
  const full = x < -far(swipe.wr) ? 'del' : canDone && x > far(swipe.wl) ? 'done' : false;
  if (full !== swipe.full) { swipe.full = full; swipe.li.classList.toggle('full', !!full); if (full) navigator.vibrate?.(12); }
  if (!swipe.raf) swipe.raf = requestAnimationFrame(() => { swipe.raf = 0; if (swipe.li) paint(swipe.li, swipe.x, 0); });
}
function end(ev) {
  clearTimeout(swipe.timer);
  const li = swipe.li; if (!li) return;
  // Nach langem Drücken: der Klick beim Loslassen würde sonst das gerade geöffnete Menü treffen (und schließen)
  if (swipe.mode === 'long' && ev?.type === 'touchend' && ev.cancelable) ev.preventDefault();
  cancelAnimationFrame(swipe.raf); swipe.raf = 0;
  li.classList.remove('dragging');
  if (swipe.mode === 'x' || swipe.mode === 'long') { swipe.justSwiped = true; setTimeout(() => (swipe.justSwiped = false), 300); }
  if (swipe.mode === 'x') {
    // flick velocity (px per ms), negative = to the left
    const s = swipe.samples, a = s[0], z = s[s.length - 1];
    const v = z && a && z[0] > a[0] ? (z[1] - a[1]) / (z[0] - a[0]) : 0;
    const x = swipe.x, { wl, wr, w } = swipe;
    const go = swipe.full || (v < -1.0 && x < -wr * 0.8 ? 'del' : v > 1.0 && wl && swipe.base >= 0 && x > wl * 0.8 ? 'done' : false);
    const en = go && entryOf(li);
    if (go === 'done' && en) swipeDone(en, li);
    else if (go) {
      li.classList.add('full'); paint(li, go === 'del' ? -w : w, 220);
      setTimeout(async () => {
        const gone = en && await runAction(go, en, li);
        if (!gone) { li.classList.remove('full', 'open'); settle(li, 0); }
      }, 200);
    } else if (x > 0 && wl && (x > wl * 0.4 || v > 0.5)) { li.classList.add('open'); swipe.open = li; settle(li, wl); }
    else if (x < 0 && (x < -wr * 0.3 || v < -0.5) && !(v > 0.5)) { li.classList.add('open'); swipe.open = li; settle(li, -wr); }
    else { li.classList.remove('open'); if (swipe.open === li) swipe.open = null; settle(li, 0); }
  }
  swipe.li = null; swipe.mode = null;
}
const isTouch = 'ontouchstart' in window;
for (const id of ['list', 'cal-list']) {
  const el = $(id);
  if (isTouch) {
    el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) return;
      const li = e.target.closest('.swipe'); if (!li || e.target.closest('.act')) return;
      start(li, e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener('touchmove', e => move(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
    el.addEventListener('touchend', end, { passive: false });
    el.addEventListener('touchcancel', end);
  } else {
    // pen / touch on hybrid devices without touch events
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.button) return; const li = e.target.closest('.swipe'); if (li && !e.target.closest('.act')) { start(li, e.clientX, e.clientY); } });
    el.addEventListener('pointermove', e => { if (swipe.li && e.pointerType !== 'mouse') move(e.clientX, e.clientY, e); }, { passive: false });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  el.addEventListener('contextmenu', e => { if (isTouch && e.target.closest('.swipe')) e.preventDefault(); });
}
document.addEventListener(isTouch ? 'touchstart' : 'pointerdown', e => { if (swipe.open && !swipe.open.contains(e.target)) closeSwipe(); }, { passive: true });
addEventListener('scroll', () => { if (swipe.open && !swipe.li) closeSwipe(); }, { passive: true });

// Smoothly collapse a row before removing it
function collapse(li) {
  return new Promise(res => {
    if (!li || matchMedia('(prefers-reduced-motion: reduce)').matches) return res();
    const h = li.offsetHeight;
    li.style.height = h + 'px'; li.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      li.style.transition = `height 260ms ${EASE}, opacity 200ms ease, margin 260ms ${EASE}`;
      li.style.height = '0px'; li.style.opacity = '0'; li.style.marginBottom = '-10px';
      setTimeout(res, 270);
    });
  });
}

/* ---------- Actions (from swipe, long-press or the ⋯ button) ---------- */
function openActions(entry) {
  state.acting = entry;
  $('a-title').textContent = entry.title;
  $('a-done').hidden = entry.category === 'event';
  $('a-done').lastElementChild.textContent = entry.category === 'watch' ? (entry.done ? 'Wieder auf die Liste' : 'Als gesehen markieren') : entry.done ? 'Als offen markieren' : 'Als erledigt markieren';
  $('a-pin').lastElementChild.textContent = entry.pinned ? 'Nicht mehr hervorheben' : 'Hervorheben (oben anheften)';
  $('d-actions').showModal();
}
$('d-actions').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (e.target === $('d-actions') || e.target.closest('#a-cancel')) return $('d-actions').close();
  if (!b || !state.acting) return;
  const entry = state.acting; $('d-actions').close();
  if (b.dataset.act === 'edit') return openEditor(entry);
  if (b.dataset.act === 'reply') return window.NPchat?.oeffnen(entry.id);
  runAction(b.dataset.act, entry);
});
function pickCategory(entry) {
  return new Promise(res => {
    const d = $('d-move');
    $('m-list').innerHTML = CATS.filter(c => c.id !== entry.category).map(c => `<button type="button" class="sheet-btn" data-cat="${c.id}" style="--c:${c.color}"><i class="dot"></i><span>${esc(c.label)}</span></button>`).join('');
    const done = v => { d.close(); d.onclick = null; res(v); };
    d.onclick = e => { const b = e.target.closest('[data-cat]'); if (b) done(b.dataset.cat); else if (e.target === d || e.target.closest('#m-cancel')) done(null); };
    d.oncancel = () => done(null);
    d.showModal();
  });
}
async function runAction(act, entry, li) {
  const t = `„${entry.title}“`;
  let patch = null, ok;
  if (act === 'del') {
    if (!(await confirmBox(`${t} wirklich löschen?`, 'Löschen'))) return false;
    const { error } = await sb.from('np_entries').delete().eq('id', entry.id);
    if (error) { toast(errText(error)); return false; }
    await collapse(li || document.querySelector(`.swipe[data-id="${CSS.escape(entry.id)}"]`));
    state.entries = state.entries.filter(x => x.id !== entry.id); render(); toast('Gelöscht'); return true;
  }
  if (act === 'done') {
    ok = entry.category === 'watch'
      ? await confirmBox(entry.done ? `${t} wieder auf die Watchlist setzen?` : `${t} als gesehen markieren?`, entry.done ? 'Wieder auf die Liste' : 'Gesehen', false)
      : await confirmBox(entry.done ? `${t} wieder als offen markieren?` : `${t} als erledigt markieren?`, entry.done ? 'Als offen markieren' : 'Erledigt', false);
    if (ok && await setDone(entry.id, !entry.done)) toast(doneMsg(entry, !entry.done));
    return ok;
  } else if (act === 'pin') {
    ok = await confirmBox(entry.pinned ? `${t} nicht mehr hervorheben?` : `${t} hervorheben? Er steht dann oben und ist markiert.`, entry.pinned ? 'Nicht mehr hervorheben' : 'Hervorheben', false);
    if (ok) patch = { pinned: !entry.pinned };
  } else if (act === 'move') {
    const cat = await pickCategory(entry); if (!cat) return;
    ok = await confirmBox(`${t} nach „${catOf(cat).label}“ verschieben?`, 'Verschieben', false);
    // Ein verschobenes Ereignis ist keins mehr: sonst käme die Notiz jedes Jahr wieder
    if (ok) patch = { category: cat, ...(entry.category === 'event' ? { event_type: null, event_time: null, repeat_yearly: false } : {}) };
  }
  if (!patch) return;
  const { data, error } = await sb.from('np_entries').update(patch).eq('id', entry.id).select().single();
  if (error) return toast(errText(error));
  upsertLocal(data); render();
  toast(act === 'move' ? `Verschoben nach ${catOf(patch.category).label}` : patch.pinned ? 'Hervorgehoben' : 'Nicht mehr hervorgehoben');
  return true;
}
function onListKey(e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('body')) { e.preventDefault(); e.target.click(); }
}
for (const id of ['list', 'cal-list']) { $(id).addEventListener('click', onListClick); $(id).addEventListener('keydown', onListKey); }

/* ---------- Erledigen: Die Karte bleibt die ganze Zeit sichtbar und gleitet an ihren neuen Platz ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Zeichnet die Liste neu und lässt jede Karte von ihrer alten an die neue Stelle gleiten
async function glide(id) {
  const rows = () => [...document.querySelectorAll('#list .swipe,#cal-list .swipe')].filter(l => l.offsetParent);
  const from = new Map(rows().map(l => [l.dataset.id, l.getBoundingClientRect()]));
  render();
  if (calm() || !from.size) return;
  for (const l of rows()) {
    const a = from.get(l.dataset.id), z = l.getBoundingClientRect();
    if (l.dataset.id === id) { l.style.zIndex = 2; setTimeout(() => (l.style.zIndex = ''), 340); }
    if (!a) l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease' });
    else if (a.left !== z.left || a.top !== z.top) l.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' });
  }
  await wait(340);
}
async function setDone(id, done, li) {
  const mark = d => { const e = state.entries.find(x => x.id === id); if (e) upsertLocal({ ...e, done: d }); };
  const save = sb.from('np_entries').update({ done }).eq('id', id).select().single().then(r => r); // sofort speichern, die Bewegung läuft nebenher
  live.hold++; // Live-Meldungen zeichnen die Liste erst nach der Bewegung neu
  try {
    if (li) { li.classList.add('full'); paint(li, li.offsetWidth, calm() ? 0 : 220); await wait(calm() ? 0 : 340); } // Grün läuft einmal ganz durch, wie Rot beim Löschen
    if (li && done && state.hideDone && li.closest('#list')) await collapse(li); // Erledigte sind ausgeblendet: hinaus
    else if (li) {
      const c = li.querySelector('.check span');
      if (c) { c.style.background = done ? 'var(--c)' : 'transparent'; c.innerHTML = done ? '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="m9.5 16.2-4-4 1.4-1.4 2.6 2.6 7.1-7.1 1.4 1.4z"/></svg>' : ''; }
      li.classList.remove('full', 'open'); if (swipe.open === li) swipe.open = null;
      paint(li, 0, calm() ? 0 : 320);
      li.classList.add('show-l'); li.style.setProperty('--p', 1); // Grün bleibt dahinter, bis die Karte wieder da ist
      await wait(calm() ? 0 : 240); // die Bewegung ist da schon praktisch am Ziel
    }
    mark(done); await glide(id);
  } finally { live.hold--; if (live.late && !live.hold) { live.late = false; render(); } }
  const { data, error } = await save;
  if (error) { mark(!done); glide(id); toast(errText(error)); return false; }
  upsertLocal(data); render();
  return true;
}
const doneMsg = (entry, done) => entry.category === 'watch' ? (done ? 'Gesehen' : 'Wieder auf der Watchlist') : done ? 'Erledigt' : 'Wieder offen';
// Ganz durchgewischt: ohne Rückfrage, dafür mit „Rückgängig“ (Milos Wunsch). Löschen fragt immer
async function swipeDone(entry, li) {
  const done = !entry.done;
  if (await setDone(entry.id, done, li)) toast(doneMsg(entry, done), async () => { if (await setDone(entry.id, !done)) toast('Rückgängig gemacht'); });
}
const toggleDone = entry => setDone(entry.id, !entry.done);

/* ---------- Editor ---------- */
applySettings({});
const evType = () => document.querySelector('input[name=evtype]:checked')?.value || 'termin';
const wKind = () => document.querySelector('input[name=wkind]:checked')?.value || 'film';
$('e-wk').innerHTML = Object.entries(WATCH_KINDS).map(([k, t]) => `<label><input type="radio" name="wkind" value="${k}"><span>${t.icon} ${t.label}</span></label>`).join('');
$('e-stars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-r="${n}" aria-label="${n} von 5 Sternen">★</button>`).join('');
function paintStars() { for (const b of $('e-stars').children) b.classList.toggle('on', +b.dataset.r <= (state.rating || 0)); $('e-stars').dataset.r = state.rating || 0; }
$('e-stars').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; state.rating = state.rating === +b.dataset.r ? 0 : +b.dataset.r; paintStars(); });
$('e-wk').addEventListener('change', () => syncDateField());
/* ---------- TMDB search (watchlist) ---------- */
const TMDB_IMG = (p, w = 'w185') => typeof p === 'string' && /^\/[\w.-]+$/.test(p) ? `https://image.tmdb.org/t/p/${w}${p}` : '';
const TMDB_NOTE = 'Daten von TMDB. Diese App nutzt die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert. Streaming-Infos: JustWatch.';
const PLAT_MAP = [[/netflix/i, 'Netflix'], [/amazon|prime video/i, 'Prime Video'], [/disney/i, 'Disney+'], [/apple tv/i, 'Apple TV+'], [/^wow|sky/i, 'WOW'], [/paramount/i, 'Paramount+'], [/joyn/i, 'Joyn'], [/rtl/i, 'RTL+'], [/\bard\b|zdf/i, 'ARD/ZDF Mediathek'], [/crunchyroll/i, 'Crunchyroll'], [/youtube/i, 'YouTube']];
const platName = n => String((PLAT_MAP.find(([r]) => r.test(n)) || [0, n])[1]).slice(0, 30);
const tm = { timer: 0, seq: 0, off: false, results: [] };
async function tmdbCall(body) {
  const { data, error } = await sb.functions.invoke('np-tmdb', { body });
  if (error) { let code = ''; try { code = (await error.context.json()).error; } catch {} throw new Error(code || 'fehler'); }
  return data;
}
function hideSugg() { $('e-sugg').hidden = true; $('e-sugg').innerHTML = ''; tm.results = []; }
async function searchTmdb(q) {
  const my = ++tm.seq;
  try {
    const { results } = await tmdbCall({ action: 'search', q });
    if (my !== tm.seq || $('e-title').value.trim() !== q || $('e-cat').value !== 'watch') return;
    tm.results = results || [];
    if (!tm.results.length) return hideSugg();
    $('e-sugg').innerHTML = tm.results.map((r, i) => {
      const img = TMDB_IMG(r.poster, 'w92');
      const sub = [r.type === 'tv' ? 'Serie' : 'Film', r.year, r.original && r.original !== r.title ? r.original : ''].filter(Boolean).join(' · ');
      return `<button type="button" class="sugg-i" data-i="${i}" role="option">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : '<span class="sugg-noimg" aria-hidden="true">🎬</span>'}<span class="sugg-t"><b>${esc(r.title)}</b><small>${esc(sub)}</small></span></button>`;
    }).join('') + '<p class="sugg-note">Vorschläge von TMDB. Antippen übernimmt Poster, Genre und Streamingdienst.</p>';
    $('e-sugg').hidden = false;
  } catch (err) {
    if (my !== tm.seq) return;
    hideSugg();
    if (err.message === 'not_configured' || err.message === 'unauthorized') tm.off = true;
  }
}
$('e-title').addEventListener('input', () => {
  clearTimeout(tm.timer);
  if ($('e-cat').value !== 'watch' || tm.off) return hideSugg();
  const q = $('e-title').value.trim();
  if (q.length < 2) { tm.seq++; return hideSugg(); }
  tm.timer = setTimeout(() => searchTmdb(q), 350);
});
$('e-title').addEventListener('keydown', e => { if (e.key === 'Escape' && !$('e-sugg').hidden) { e.preventDefault(); e.stopPropagation(); tm.seq++; hideSugg(); } });
$('e-title').addEventListener('focusout', () => setTimeout(() => { if (!$('e-sugg').contains(document.activeElement) && document.activeElement !== $('e-title')) { tm.seq++; hideSugg(); } }, 250));
$('e-sugg').addEventListener('click', async e => {
  const b = e.target.closest('.sugg-i'); if (!b) return;
  const r = tm.results[+b.dataset.i]; if (!r) return;
  clearTimeout(tm.timer); tm.seq++; hideSugg();
  $('e-title').value = r.title;
  const base = { id: r.id, type: r.type, year: r.year, poster: r.poster };
  state.tmdb = base; renderTmdb({ ...base, loading: true });
  const editing = state.editing;
  try {
    const d = await tmdbCall({ action: 'details', type: r.type, id: r.id });
    if (!$('d-edit').open || state.editing !== editing || state.tmdb !== base) return;
    applyTmdb(d);
  } catch { if (state.tmdb === base) { renderTmdb(base); toast('Details von TMDB konnten nicht geladen werden'); } }
});
function applyTmdb(d) {
  const g = d.genre_ids || [];
  const kind = g.includes(99) ? 'doku' : g.includes(16) && (d.country || []).includes('JP') ? 'anime' : d.type === 'tv' ? 'serie' : 'film';
  document.querySelector(`input[name=wkind][value="${kind}"]`).checked = true;
  const flat = (d.providers?.flatrate || []).map(p => platName(p.name)).filter((v, i, a) => v && a.indexOf(v) === i);
  if (flat.length && !$('e-plat').value.trim()) $('e-plat').value = flat[0];
  if (d.overview && !$('e-body').value.trim()) $('e-body').value = d.overview;
  state.tmdb = { id: d.id, type: d.type, year: d.year, poster: d.poster, genres: (d.genres || []).slice(0, 3), vote: d.vote, runtime: d.runtime, seasons: d.seasons,
    providers: flat.slice(0, 6), rent: !!(d.providers?.rent || d.providers?.buy), fetched: d.fetched };
  renderTmdb(state.tmdb); syncDateField();
}
function renderTmdb(t) {
  const box = $('e-tmdb');
  box.hidden = !t || $('e-cat').value !== 'watch';
  if (!t) { box.innerHTML = ''; return; }
  const img = TMDB_IMG(t.poster, 'w154');
  const facts = [t.type === 'tv' ? 'Serie' : 'Film', t.year, ...(t.genres || []), t.runtime ? (t.type === 'tv' ? `ca. ${t.runtime} Min. pro Folge` : `${t.runtime} Min.`) : '', t.seasons ? `${t.seasons} Staffel${t.seasons === 1 ? '' : 'n'}` : ''].filter(Boolean);
  const where = t.loading ? '' : t.providers?.length ? 'Im Abo bei: ' + t.providers.join(', ') : t.rent ? 'Zum Leihen oder Kaufen' : t.fetched ? 'Gerade bei keinem Streamingdienst in Deutschland' : '';
  box.innerHTML = `${img ? `<img src="${esc(img)}" alt="">` : ''}<div class="tmdb-info"><b>${t.loading ? 'Lade Infos von TMDB…' : 'Mit TMDB verknüpft'}</b><small>${esc(facts.join(' · '))}</small>${t.vote ? `<small>TMDB-Bewertung: ${esc(String(t.vote).replace('.', ','))} / 10</small>` : ''}${where ? `<small>${esc(where)}</small>` : ''}<small class="tmdb-note">${TMDB_NOTE}</small></div><button type="button" class="tmdb-x" id="e-tmdb-x" aria-label="Verknüpfung mit TMDB lösen" title="Verknüpfung lösen">✕</button>`;
}
$('e-tmdb').addEventListener('click', e => { if (e.target.closest('#e-tmdb-x')) { state.tmdb = null; renderTmdb(null); } });

function syncDateField() {
  const v = $('e-cat').value, c = catOf(v), ev = v === 'event', w = v === 'watch';
  $('e-watch').hidden = !w;
  $('e-tmdb').hidden = !(w && state.tmdb);
  if (!w) hideSugg();
  $('e-prog-l').hidden = !(w && ['serie', 'anime'].includes(wKind()));
  $('e-date-l').hidden = !c.date;
  $('e-date-l').firstChild.textContent = c.dateLabel || 'Datum';
  $('e-date').required = ev;
  for (const id of ['e-ev-l', 'e-ev2']) $(id).hidden = !ev;
  $('e-img-l').hidden = !(ev || w);
  $('e-img-l').firstElementChild.textContent = w ? 'Poster / Bild (optional)' : 'Bild (optional)';
  $('e-title').placeholder = ev ? typeOf(evType()).ph : w ? 'z. B. Dune oder Stranger Things' : '';
  $('e-age-hint').hidden = !(ev && ['geburtstag', 'jahrestag'].includes(evType()));
}
$('e-cat').addEventListener('change', syncDateField);
$('e-ev-l').addEventListener('change', () => { if (!state.yearlyTouched) $('e-yearly').checked = typeOf(evType()).yearly; syncDateField(); });
$('e-yearly').addEventListener('change', () => { state.yearlyTouched = true; });
function renderTypeChips(sel) {
  const all = [...Object.entries(EVENT_TYPES), ...(state.evTypes || []).map(t => ['c:' + t.id, t])];
  if (!all.some(([k]) => k === sel)) sel = 'sonstiges';
  $('e-ev-types').innerHTML = all.map(([k, t]) => `<label><input type="radio" name="evtype" value="${esc(k)}"${k === sel ? ' checked' : ''}><span>${esc(t.icon)} ${esc(t.label)}</span></label>`).join('')
    + '<button type="button" class="type-manage" id="e-types">+ Eigene Art</button>';
}
renderTypeChips('geburtstag');
$('e-ev-l').addEventListener('click', e => { if (e.target.closest('#e-types')) openTypes(); });

/* ---------- Custom event types ---------- */
const EMOJIS = ['🎓', '💍', '👶', '🏖️', '✈️', '🎄', '🐣', '🎃', '🐶', '🏥', '💼', '🎵', '⚽', '🍽️', '🎁', '🏠', '❤️', '🌸', '🎮', '🚗'];
async function loadTypes() {
  if (!state.me) return;
  const { data, error } = await sb.from('np_event_types').select('id,label,icon,yearly,created_at').eq('space_id', state.me.space_id).order('created_at');
  if (!error && data) state.evTypes = [...data];
}
function refreshChips() {
  const clean = $('d-edit').open && editSnap() === state.editSnap;
  renderTypeChips(evType()); syncDateField();
  if (clean) state.editSnap = editSnap();
}
function renderTypeList() {
  const used = k => state.entries.filter(e => e.event_type === k).length;
  $('t-list').innerHTML = (state.evTypes || []).map(t => { const n = used('c:' + t.id); return `<li><span class="ti">${esc(t.icon)}</span><span class="tl">${esc(t.label)}<small>Eigene Art${t.yearly ? ' · jährlich' : ''}${n ? ` · ${n} ${n === 1 ? 'Ereignis' : 'Ereignisse'}` : ''}</small></span><button type="button" class="btn small-btn t-del" data-del="${esc(t.id)}">Löschen</button></li>`; }).join('')
    + Object.values(EVENT_TYPES).map(t => `<li><span class="ti">${t.icon}</span><span class="tl">${esc(t.label)}<small>Standard${t.yearly ? ' · jährlich' : ''}</small></span></li>`).join('');
}
async function openTypes() {
  renderTypeList();
  $('t-label').value = ''; $('t-icon').value = '🎓'; $('t-yearly').checked = false;
  $('t-emojis').innerHTML = EMOJIS.map(x => `<button type="button" data-emoji="${x}" aria-label="${x}">${x}</button>`).join('');
  $('d-types').showModal();
  await loadTypes(); renderTypeList();
}
$('t-emojis').addEventListener('click', e => { const b = e.target.closest('[data-emoji]'); if (b) { $('t-icon').value = b.dataset.emoji; $('t-label').focus(); } });
$('t-close').onclick = () => $('d-types').close();
$('f-type').addEventListener('submit', async e => {
  e.preventDefault();
  const label = $('t-label').value.trim().slice(0, 24); if (!label) return $('t-label').focus();
  let icon = $('t-icon').value.trim() || '⭐';
  if (window.Intl?.Segmenter) icon = [...new Intl.Segmenter().segment(icon)][0]?.segment || '⭐';
  const all = [...Object.values(EVENT_TYPES), ...(state.evTypes || [])];
  if (all.some(t => t.label.toLowerCase() === label.toLowerCase())) return toast('Diese Art gibt es schon');
  $('t-add').disabled = true;
  const { data, error } = await sb.from('np_event_types').insert({ label, icon, yearly: $('t-yearly').checked, space_id: state.me.space_id }).select('id,label,icon,yearly,created_at').single();
  $('t-add').disabled = false;
  if (error) return toast(errText(error));
  (state.evTypes ||= []).push(data);
  $('t-label').value = ''; renderTypeList();
  if ($('d-edit').open) {
    renderTypeChips('c:' + data.id); if (!state.yearlyTouched) $('e-yearly').checked = data.yearly; syncDateField();
    $('d-types').close();
  }
  toast(`„${label}“ hinzugefügt`);
});
$('t-list').addEventListener('click', async e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  const t = (state.evTypes || []).find(x => x.id === b.dataset.del); if (!t) return;
  const k = 'c:' + t.id, n = state.entries.filter(x => x.event_type === k).length;
  const ok = await confirmBox(n ? `„${t.label}“ löschen? ${n === 1 ? 'Ein Ereignis wird' : `${n} Ereignisse werden`} dann zu „Sonstiges“.` : `„${t.label}“ löschen?`);
  if (!ok) return;
  const { error } = await sb.from('np_event_types').delete().eq('id', t.id);
  if (error) return toast(errText(error));
  state.evTypes = state.evTypes.filter(x => x.id !== t.id);
  for (const x of state.entries) if (x.event_type === k) x.event_type = 'sonstiges';
  renderTypeList(); if ($('d-edit').open) refreshChips(); render();
  toast('Gelöscht');
});
$('st-types').onclick = () => openTypes();

/* ---------- Images on events ---------- */
const IMG_BUCKET = 'np-images';
const imgCache = new Map();
const imgUrl = p => (imgCache.get(p)?.exp > Date.now() + 60000 ? imgCache.get(p).url : '');
async function imgUrls(paths) {
  const need = [...new Set(paths)].filter(p => p && !imgUrl(p));
  if (!need.length) return;
  const { data } = await sb.storage.from(IMG_BUCKET).createSignedUrls(need, 3600);
  for (const d of data || []) if (d.signedUrl) imgCache.set(d.path, { url: d.signedUrl, exp: Date.now() + 3600e3 });
}
function hydrateImages(root) {
  const els = [...root.querySelectorAll('[data-img]')].filter(el => !el.style.backgroundImage);
  if (!els.length) return;
  imgUrls(els.map(el => el.dataset.img)).then(() => {
    for (const el of els) { const u = imgUrl(el.dataset.img); if (u) el.style.backgroundImage = `url('${u}')`; }
  }).catch(() => {});
}
async function shrinkImage(file, max = 1600) {
  let src = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!src) src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, max / Math.max(src.width, src.height));
  const c = document.createElement('canvas'); c.width = Math.round(src.width * s); c.height = Math.round(src.height * s);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
}
function setImgPreview(url) {
  $('e-img-prev').hidden = !url; if (url) $('e-img-prev').src = url; else $('e-img-prev').removeAttribute('src');
  $('e-img-rm').hidden = !url; $('e-img-pick').lastElementChild.textContent = url ? 'Anderes Bild' : 'Bild auswählen';
}
$('e-img').addEventListener('change', async e => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(f.name)) return toast('Bitte ein Bild auswählen');
  try {
    const blob = await shrinkImage(f);
    if (!blob) throw new Error('no blob');
    state.imgNew = blob; state.imgRemove = false; setImgPreview(URL.createObjectURL(blob));
  } catch { toast('Dieses Bild kann ich leider nicht öffnen'); }
});
$('e-img-rm').onclick = () => { state.imgNew = null; state.imgRemove = true; setImgPreview(''); };
async function showImage(entry) {
  if (entry.image_path) await imgUrls([entry.image_path]).catch(() => {});
  const u = entry.image_path ? imgUrl(entry.image_path) : TMDB_IMG(entry.tmdb?.poster, 'w780'); if (!u) return toast('Bild konnte nicht geladen werden');
  $('img-full').src = u; $('img-full').alt = entry.title; $('img-cap').textContent = entry.title; $('d-img').showModal();
}
$('d-img').onclick = () => $('d-img').close();

function openEditor(entry) {
  state.editing = entry || null;
  const inCal = !entry && state.tab === 'cal';
  const c = catOf(entry ? entry.category : inCal ? 'event' : state.tab);
  $('e-head').textContent = entry ? 'Bearbeiten' : c.neu;
  $('e-cat').value = c.id;
  $('e-title').value = entry?.title || '';
  $('e-body').value = entry?.body || '';
  $('e-date').value = entry?.due_date || (inCal ? state.calDay : '');
  $('e-del').hidden = !entry;
  $('e-who').innerHTML = '<option value="">Beide / egal</option>' + state.members.map(m => `<option value="${esc(m.user_id)}">${esc(m.display_name)}${m.user_id === state.user.id ? ' (ich)' : ''}</option>`).join('');
  $('e-who').value = entry?.assigned_to || '';
  const et = entry?.event_type || 'geburtstag';
  renderTypeChips(et);
  $('e-time').value = entry?.event_time ? entry.event_time.slice(0, 5) : '';
  $('e-yearly').checked = entry?.category === 'event' ? !!entry.repeat_yearly : typeOf(et).yearly;
  state.yearlyTouched = entry?.category === 'event';
  state.imgNew = null; state.imgRemove = false; setImgPreview('');
  const wk = entry?.watch_kind || 'film';
  document.querySelector(`input[name=wkind][value="${wk}"]`).checked = true;
  $('e-plat').value = entry?.watch_platform || ''; $('e-prog').value = entry?.watch_progress || '';
  state.rating = entry?.rating || 0; paintStars();
  state.tmdb = entry?.tmdb || null; tm.off = false; tm.seq++; hideSugg(); renderTmdb(state.tmdb);
  if (entry?.image_path) imgUrls([entry.image_path]).then(() => { if (state.editing === entry && !state.imgNew && !state.imgRemove) setImgPreview(imgUrl(entry.image_path)); }).catch(() => {});
  syncDateField();
  $('d-edit').showModal();
  state.editSnap = editSnap();
  loadTypes().then(refreshChips);
  if (!entry) setTimeout(() => $('e-title').focus(), 50);
}
$('b-add').onclick = $('b-add2').onclick = () => openEditor(null);
$('cal-add').onclick = () => openEditor(null);
// Desktop shortcut: N = new entry, / = search
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('v-main').hidden || document.querySelector('dialog[open]')) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openEditor(null); }
  else if (e.key === '/' && CATS.some(c => c.id === state.tab)) { e.preventDefault(); $('q').focus(); }
});
$('e-cancel').onclick = () => $('d-edit').close();

$('f-edit').addEventListener('submit', async e => {
  e.preventDefault();
  const title = $('e-title').value.trim();
  if (!title) return $('e-title').focus();
  const category = $('e-cat').value;
  const row = { category, title, body: $('e-body').value.trim(), due_date: catOf(category).date && $('e-date').value ? $('e-date').value : null, assigned_to: $('e-who').value || null };
  const isEv = category === 'event', isW = category === 'watch';
  if (isEv && !row.due_date) return $('e-date').focus();
  Object.assign(row, { watch_kind: isW ? wKind() : null, watch_platform: isW && $('e-plat').value.trim() ? $('e-plat').value.trim().slice(0, 30) : null,
    watch_progress: isW && ['serie', 'anime'].includes(wKind()) && $('e-prog').value.trim() ? $('e-prog').value.trim().slice(0, 20) : null, rating: isW && state.rating ? state.rating : null, tmdb: isW && state.tmdb ? state.tmdb : null });
  Object.assign(row, { event_type: isEv ? evType() : null, event_time: isEv && $('e-time').value ? $('e-time').value : null, repeat_yearly: isEv && $('e-yearly').checked });
  $('e-save').disabled = true;
  if ((isEv || isW) && state.imgNew) {
    $('e-save').textContent = 'Lädt Bild…';
    const path = `${state.me.space_id}/${crypto.randomUUID()}.jpg`;
    const up = await sb.storage.from(IMG_BUCKET).upload(path, state.imgNew, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
    $('e-save').textContent = 'Speichern';
    if (up.error) { $('e-save').disabled = false; return toast('Bild-Upload fehlgeschlagen: ' + errText(up.error)); }
    row.image_path = path;
  } else if ((isEv || isW) && state.imgRemove) row.image_path = null;
  let res;
  if (state.editing) res = await sb.from('np_entries').update(row).eq('id', state.editing.id).select().single();
  else res = await sb.from('np_entries').insert({ ...row, space_id: state.me.space_id }).select().single();
  $('e-save').disabled = false;
  if (res.error) return toast(errText(res.error));
  upsertLocal(res.data);
  if (category !== state.tab && state.tab !== 'cal') { state.tab = category; store.set('tab', category); }
  if (state.tab === 'cal' && row.due_date) state.calDay = row.due_date;
  render();
  $('d-edit').close();
  toast(state.editing ? 'Gespeichert' : 'Hinzugefügt');
});

function confirmBox(text, yes = 'Löschen', danger = true) {
  return new Promise(res => {
    $('c-text').textContent = text;
    $('c-yes').textContent = yes; $('c-yes').className = 'btn ' + (danger ? 'danger' : 'primary');
    const d = $('d-confirm');
    const done = v => { d.close(); $('c-yes').onclick = $('c-no').onclick = null; res(v); };
    $('c-yes').onclick = () => done(true);
    $('c-no').onclick = () => done(false);
    d.oncancel = () => done(false);
    d.showModal();
  });
}
$('e-del').onclick = async () => {
  const entry = state.editing; if (!entry) return;
  if (!(await confirmBox(`„${entry.title}“ löschen?`))) return;
  const { error } = await sb.from('np_entries').delete().eq('id', entry.id);
  if (error) return toast(errText(error));
  state.entries = state.entries.filter(x => x.id !== entry.id);
  render(); $('d-edit').close(); toast('Gelöscht');
};

/* ---------- Settings ---------- */
async function openSettings() {
  const { data } = await sb.from('np_members').select('user_id,display_name').eq('space_id', state.me.space_id);
  if (data) state.members = data;
  renderWho();
  renderLook();
  $('st-code').textContent = state.space?.invite_code || '';
  const names = state.members.map(m => m.display_name).join(' & ');
  $('st-members').textContent = state.members.length > 1 ? `Verbunden: ${names}` : 'Noch allein hier. Sobald deine Freundin den Code eingibt, seid ihr verbunden.';
  $('st-name').value = state.me.display_name;
  $('d-set').showModal();
}
$('b-settings').onclick = openSettings;

/* ---------- Darstellung (pro Person) ---------- */
function renderLook() {
  const L = window.npLook; if (!L) return;
  const cur = L.get();
  $('st-mode').innerHTML = L.MODES.map(m => `<button type="button" role="radio" data-mode="${m.id}" aria-checked="${m.id === cur.mode}">${m.icon} ${esc(m.label)}</button>`).join('');
  $('st-themes').innerHTML = L.THEMES.map(t => `<button type="button" class="theme-btn" role="radio" data-theme="${t.id}" aria-checked="${t.id === cur.theme}"><span class="theme-prev"><i></i><i></i><b></b></span>${esc(t.label)}</button>`).join('');
}
let lookTimer = null;
function setLook(patch) {
  const L = window.npLook; if (!L) return;
  const look = L.set({ ...L.get(), ...patch });
  renderLook();
  clearTimeout(lookTimer);
  lookTimer = setTimeout(async () => {
    if (!state.user || L.same(state.user.user_metadata?.np_look, look)) return;
    const { data, error } = await sb.auth.updateUser({ data: { np_look: look } });
    if (error) toast('Darstellung nur auf diesem Gerät gespeichert.');
    else if (data?.user) state.user = data.user;
  }, 500);
}
$('st-mode').onclick = e => { const b = e.target.closest('button[data-mode]'); if (b) setLook({ mode: b.dataset.mode }); };
$('st-themes').onclick = e => { const b = e.target.closest('button[data-theme]'); if (b) setLook({ theme: b.dataset.theme }); };
// Beim Anmelden: die gespeicherte Wahl der Person übernehmen (gilt dann auf allen ihren Geräten)
function syncLookFromUser(user) {
  const L = window.npLook, saved = user?.user_metadata?.np_look;
  if (!L || !saved) return;
  const look = L.clean(saved);
  if (!L.same(look, L.get())) L.set(look);
}
$('st-close').onclick = () => $('d-set').close();
$('st-copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('st-code').textContent); toast('Code kopiert'); }
  catch { toast('Kopieren ging nicht. Bitte abschreiben.'); }
};
$('st-save').onclick = async () => {
  const name = $('st-name').value.trim();
  if (!name) return;
  const { error } = await sb.from('np_members').update({ display_name: name }).eq('user_id', state.user.id);
  if (error) return toast(errText(error));
  state.me.display_name = name;
  const m = state.members.find(x => x.user_id === state.user.id); if (m) m.display_name = name;
  renderWho(); $('d-set').close(); toast('Gespeichert');
};

/* ---------- Boot ---------- */
let bootedFor = null;
sb.auth.onAuthStateChange((event, session) => {
  const uid = session?.user?.id || null;
  state.user = session?.user || null;
  if (!uid) { bootedFor = null; state.me = null; state.entries = []; window.NPchat?.reset(); show('v-auth'); return; }
  if (bootedFor === uid) return;
  bootedFor = uid;
  syncLookFromUser(session.user);
  setTimeout(loadSpace, 0);
});

/* ---------- What's new after an update ---------- */
const BUILD = '2026-12-26.2'; // must match the newest version in changelog.json
let changelog = null;
async function fetchChangelog() {
  try {
    const r = await fetch('changelog.json?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) changelog = await r.json();
  } catch {}
  return changelog;
}
const fmtDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }); };
function showNews(list, { kicker = 'Update', reload = false } = {}) {
  if (!list?.length) return;
  $('n-kicker').textContent = kicker;
  $('n-title').textContent = list.length === 1 ? list[0].title : 'Das ist neu';
  $('n-body').innerHTML = list.map(v => `<section>${list.length > 1 ? `<h3>${esc(v.title)}</h3>` : ''}<p class="muted small">${esc(fmtDay(v.date))}</p><ul>${(v.items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>`).join('');
  $('n-reload').hidden = !reload;
  $('n-ok').textContent = reload ? 'Später' : 'Alles klar';
  if (!$('d-news').open && !document.querySelector('dialog[open]')) $('d-news').showModal();
}
$('n-ok').onclick = () => $('d-news').close();
$('n-reload').onclick = () => location.reload();
$('st-news').onclick = async () => {
  $('d-set').close();
  const log = changelog || await fetchChangelog();
  if (log) showNews(log.slice(0, 6), { kicker: 'Was ist neu' }); else toast('Konnte die Neuigkeiten nicht laden.');
};
async function checkNews() {
  const log = await fetchChangelog(); if (!log?.length) return;
  const latest = log[0].version;
  if (latest > BUILD) {
    // A newer version was published while this one is open
    if (store.get('offered', '') !== latest) { store.set('offered', latest); showNews([log[0]], { kicker: 'Neue Version verfügbar', reload: true }); }
    return;
  }
  const seen = store.get('seenVersion', '');
  if (seen >= BUILD) return;
  const unseen = seen ? log.filter(v => v.version > seen && v.version <= BUILD) : log.filter(v => v.version === BUILD);
  store.set('seenVersion', BUILD);
  showNews(unseen.slice(0, 5));
}
document.addEventListener('np:ready', () => setTimeout(checkNews, 600));
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !state.me) return;
  checkNews();
  navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => {});
});

/* ---------- Platform: install hints (iOS / Android / desktop), shortcuts ---------- */
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
document.documentElement.classList.add(isIOS ? 'ios' : isAndroid ? 'android' : 'desktop');
if (standalone) document.documentElement.classList.add('standalone');
let installEvt = null;
function showInstall(hint, canPrompt) {
  if (standalone || store.get('installDismissed', 0) > Date.now()) return;
  $('install-hint').textContent = hint;
  $('install-go').hidden = !canPrompt;
  $('install').hidden = false;
}
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e;
  showInstall(isAndroid ? 'Dann startet sie wie eine normale App vom Startbildschirm.' : 'Dann öffnet sie sich in einem eigenen Fenster.', true);
});
$('install-go').onclick = async () => {
  if (!installEvt) return;
  installEvt.prompt();
  const { outcome } = await installEvt.userChoice;
  installEvt = null; $('install').hidden = true;
  if (outcome === 'accepted') toast('Installiert');
};
$('install-x').onclick = () => { $('install').hidden = true; store.set('installDismissed', Date.now() + 30 * 864e5); };
addEventListener('appinstalled', () => { $('install').hidden = true; });
if (isIOS && !standalone) {
  const safari = !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  showInstall(safari ? 'Tippe unten auf Teilen und dann auf „Zum Home-Bildschirm“.' : 'Öffne die Seite in Safari, dann Teilen und „Zum Home-Bildschirm“.', false);
}

// App shortcuts (long-press the icon on Android / right-click on desktop): ?neu=todo
const neu = new URLSearchParams(location.search).get('neu');
if (neu) document.addEventListener('np:ready', () => {
  if (CATS.some(c => c.id === neu)) { state.tab = neu; render(); openEditor(null); }
  else if (neu === 'event') { state.tab = 'cal'; render(); openEditor(null); }
  history.replaceState(null, '', location.pathname);
}, { once: true });
/* ---------- Push-Erinnerungen ---------- */
const VAPID_KEY = 'BALhbZ9f3RjTFgpu65UBlp10P9UmN_vF5yge61o5yNgK32mXwVzXRK0c_GfGDzijfQpzSJyXQKHg3gAh4w_4fNM';
const pushOk = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const push = { sub: null, on: false, busy: false, err: '' };
// Manche Browser antworten hier nie (Samsung Internet): nach einer Weile abbrechen statt still zu hängen
const within = (p, ms, name) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(name + ': keine Antwort')), ms))]);
const isSamsung = /SamsungBrowser/.test(navigator.userAgent);
const pushHelp = () => isSamsung
  ? (standalone
    ? `So geht es: Öffne den Samsung Browser selbst (nicht diese App), gib dort ${location.host}${location.pathname.replace(/\/$/, '')} ein und schalte die Erinnerungen dort ein. Danach diese App ganz schließen und neu öffnen.`
    : `So geht es: 1. Handy-Einstellungen → Benachrichtigungen → „Samsung Browser“ einschalten. 2. Links neben der Adresse auf das Symbol tippen und Benachrichtigungen für ${location.host} erlauben. 3. Seite neu laden und hier noch mal einschalten.`)
  : isIOS ? 'So geht es: iPhone-Einstellungen → Mitteilungen → diese App → „Mitteilungen erlauben“. Danach hier noch mal einschalten.'
  : 'So geht es: In den Geräte-Einstellungen unter Benachrichtigungen den Browser und diese App erlauben. Danach die App neu öffnen und hier noch mal einschalten.';
async function swReg() {
  return (await navigator.serviceWorker.getRegistration()) || navigator.serviceWorker.register('sw.js');
}
(() => { const h = $('p-hour'); for (let i = 5; i <= 22; i++) h.add(new Option(`${i}:00 Uhr`, i)); })();
function pushPrefs() {
  const vals = id => [...$(id).querySelectorAll('input:checked')].map(i => i.value);
  return { hour: Number($('p-hour').value), leads: vals('p-leads').map(Number), kinds: vals('p-kinds') };
}
function setPushPrefs(p) {
  $('p-hour').value = String(p.hour ?? 9);
  for (const i of $('p-leads').querySelectorAll('input')) i.checked = (p.leads ?? [1, 0]).includes(Number(i.value));
  for (const i of $('p-kinds').querySelectorAll('input')) i.checked = (p.kinds ?? ['event', 'todo', 'other', 'chat', 'pet']).includes(i.value);
}
async function savePush(p = pushPrefs()) {
  const j = push.sub.toJSON();
  let tz = 'Europe/Berlin'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch {}
  const { error } = await sb.rpc('np_push_register', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_tz: tz, p_hour: p.hour, p_leads: p.leads, p_kinds: p.kinds });
  if (error) throw error;
  store.set('push', p);
}
const pushSubscribe = reg => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_KEY) });
// Handys erneuern oder verlieren die Anmeldung ab und zu von selbst. Beim Öffnen prüfen und still wieder anmelden.
async function syncPush() {
  if (!pushOk || Notification.permission !== 'granted') return;
  try {
    const reg = await swReg();
    let sub = await reg.pushManager.getSubscription();
    if (sub) {
      const { data, error } = await sb.from('np_push_subs').select('hour,leads,kinds').eq('endpoint', sub.endpoint).maybeSingle();
      if (error) return;
      if (data) return store.set('push', data);
    }
    const saved = store.get('push', null);
    if (!saved) return; // auf diesem Gerät nie eingeschaltet oder bewusst ausgeschaltet
    push.sub = sub || await pushSubscribe(reg);
    await savePush(saved);
  } catch {}
}
document.addEventListener('np:ready', syncPush);
function renderPush() {
  const st = $('p-status'), on = $('p-on');
  $('p-opts').hidden = !push.on; on.hidden = push.on; on.disabled = push.busy;
  on.textContent = push.busy ? 'Moment …' : push.err ? 'Noch mal versuchen' : 'Erinnerungen einschalten';
  $('p-err').textContent = push.err; $('p-err').hidden = !push.err;
  if (!pushOk) {
    on.hidden = true;
    st.textContent = isIOS && !standalone
      ? 'Auf dem iPhone klappt das nur in der installierten App: In Safari auf Teilen → „Zum Home-Bildschirm“ tippen, die App dann vom Home-Bildschirm öffnen und hier einschalten.'
      : 'Dieser Browser kann leider keine Push-Nachrichten empfangen.';
  } else if (Notification.permission === 'denied') {
    on.hidden = true;
    st.textContent = 'Mitteilungen sind für diese App blockiert. ' + pushHelp();
    $('p-err').hidden = true;
  } else if (push.on) {
    st.textContent = 'An auf diesem Gerät. Änderungen werden sofort gespeichert.';
  } else {
    st.textContent = 'Das Handy meldet sich vor Geburtstagen, Terminen und fälligen To-dos, zum Beispiel einen Tag vorher, und bei neuen Nachrichten. Gilt nur für dieses Gerät, jede/r schaltet es auf dem eigenen Handy ein.';
  }
}
async function openPush() {
  $('d-set').close();
  push.on = false; push.sub = null; push.err = ''; setPushPrefs({});
  if (pushOk) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      push.sub = reg && await within(reg.pushManager.getSubscription(), 4000, 'Abfrage') || null;
      if (push.sub && Notification.permission === 'granted') {
        const { data } = await sb.from('np_push_subs').select('hour,leads,kinds').eq('endpoint', push.sub.endpoint).maybeSingle();
        if (data) { push.on = true; setPushPrefs(data); }
      }
    } catch {}
  }
  renderPush();
  $('d-push').showModal();
}
$('st-push').onclick = openPush;
$('p-close').onclick = () => $('d-push').close();
$('p-on').onclick = async () => {
  push.busy = true; push.err = ''; renderPush();
  let step = 'Erlaubnis';
  const wait = setTimeout(() => { // die Frage vom Handy ist nicht zu sehen
    if (step === 'Erlaubnis') { push.err = 'Das Handy hat noch nicht geantwortet. Siehst du oben oder unten eine Frage, tippe auf „Zulassen“. Wenn nicht: ' + pushHelp(); push.busy = false; renderPush(); }
  }, 8000);
  try {
    const perm = await Notification.requestPermission(); // muss direkt nach dem Tippen kommen (iPhone)
    clearTimeout(wait);
    if (perm !== 'granted') { push.err = `Das Handy hat Mitteilungen nicht erlaubt. ${pushHelp()} (${perm})`; return; }
    push.err = ''; push.busy = true; renderPush();
    step = 'Dienst';
    await swReg();
    const reg = await within(navigator.serviceWorker.ready, 15000, step); // erst wenn der Dienst läuft, klappt die Anmeldung
    step = 'Abfrage';
    let sub = await within(reg.pushManager.getSubscription(), 10000, step).catch(() => null);
    const key = b64u(VAPID_KEY);
    const old = sub?.options?.applicationServerKey;
    if (sub && old && new Uint8Array(old).join() !== key.join()) { await sub.unsubscribe(); sub = null; }
    step = 'Anmeldung';
    push.sub = sub || await within(pushSubscribe(reg), 25000, step).catch(async () => { // Push-Dienst zickt manchmal beim ersten Mal
      await new Promise(r => setTimeout(r, 1500));
      return within(pushSubscribe(reg), 25000, step);
    });
    step = 'Speichern';
    await savePush();
    push.on = true; toast('Erinnerungen sind an');
  } catch (e) {
    push.err = `Einschalten ging nicht (${step}: ${[e?.name, e?.message].filter(Boolean).join(', ') || 'unbekannt'}). ${step === 'Anmeldung' ? pushHelp() : 'Prüfe die Internetverbindung und versuch es noch mal.'}`;
  } finally { clearTimeout(wait); push.busy = false; renderPush(); }
};
let pushSaveT = 0;
for (const id of ['p-leads', 'p-kinds', 'p-hour']) $(id).addEventListener('change', () => {
  clearTimeout(pushSaveT);
  pushSaveT = setTimeout(async () => {
    const p = pushPrefs();
    if (!p.leads.length || !p.kinds.length) return toast(!p.leads.length ? 'Wähle mindestens einen Zeitpunkt.' : 'Wähle mindestens eine Art.');
    try { await savePush(); toast('Gespeichert'); } catch (e) { toast(errText(e)); }
  }, 400);
});
$('p-off').onclick = async () => {
  if (!(await confirmBox('Erinnerungen auf diesem Gerät ausschalten?', 'Ausschalten'))) return;
  const ep = push.sub?.endpoint;
  store.set('push', null);
  try { await push.sub?.unsubscribe(); } catch {}
  if (ep) await sb.from('np_push_subs').delete().eq('endpoint', ep);
  push.on = false; push.sub = null; renderPush(); toast('Erinnerungen sind aus');
};
$('p-test').onclick = async () => {
  $('p-test').disabled = true;
  try {
    const { data, error } = await sb.functions.invoke('np-push', { body: { action: 'test' } });
    if (error || !data?.sent) throw error || new Error('nicht zugestellt');
    toast('Test ist unterwegs. Kommt gleich an.');
  } catch { toast('Test ging nicht raus. Schalte die Erinnerungen aus und wieder ein.'); }
  finally { $('p-test').disabled = false; }
};
// Tippen auf eine Erinnerung: Eintrag öffnen
async function openFromLink(url) {
  const q = new URL(url, location.href).searchParams;
  const antw = q.get('antwort');
  if (q.get('chat') || antw) {
    if (antw && !state.entries.some(x => x.id === antw)) await loadEntries();
    return window.NPchat?.oeffnen(antw && state.entries.some(x => x.id === antw) ? antw : null);
  }
  const id = q.get('eintrag');
  const find = () => id && state.entries.find(x => x.id === id);
  if (id && !find()) await loadEntries(); // gerade erst angelegt, die App hat es noch nicht geladen
  const e = find();
  if (e) {
    state.tab = e.category === 'event' ? 'cal' : e.category;
    if (e.category === 'event' && e.due_date) {
      const day = nextOcc(e, todayStr()) || e.due_date;
      state.calDay = day; state.calMonth = { y: +day.slice(0, 4), m: +day.slice(5, 7) - 1 };
    }
    render(); openEditor(e);
  } else if (q.get('tab') === 'pet') { state.tab = 'pet'; render(); }
  else if (q.get('tab') === 'cal' || id) { state.tab = 'cal'; render(); }
}
// Der Service Worker merkt sich beim Antippen das Ziel. Wer es löscht, öffnet es, so passiert das nur einmal.
async function takeTarget() {
  try {
    const c = await caches.open('planer-ziel'), r = await c.match('ziel');
    if (!r) return null;
    const z = await r.json();
    return (await c.delete('ziel')) && Date.now() - z.t < 120000 ? z.url : null;
  } catch { return null; }
}
async function openTarget() {
  if (!state.me) return; // startet noch, np:ready holt es nach
  const url = await takeTarget();
  if (!url) return;
  const ed = $('d-edit');
  if (ed.open && editSnap() !== state.editSnap && !(await confirmBox('Änderungen verwerfen und die Erinnerung öffnen?', 'Verwerfen'))) return;
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  openFromLink(url);
}
document.addEventListener('np:ready', async () => {
  if (!/[?&](eintrag|tab|chat|antwort)=/.test(location.search)) return openTarget();
  const url = location.href;
  history.replaceState(null, '', location.pathname);
  await takeTarget();
  openFromLink(url);
}, { once: true });
navigator.serviceWorker?.addEventListener('message', ev => { if (ev.data?.type === 'open') openTarget(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) openTarget(); });
/* ---------- Dialogs: X top right, tap outside closes ---------- */
function requestClose(d) { if (d.open && d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); }
for (const d of document.querySelectorAll('dialog')) {
  const w = document.createElement('div'); w.className = 'x-wrap';
  w.innerHTML = '<button type="button" class="x-close" aria-label="Schließen"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg></button>';
  d.prepend(w);
  w.firstChild.addEventListener('click', e => { e.stopPropagation(); requestClose(d); });
  const outside = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  let downOut = false;
  d.addEventListener('pointerdown', e => { downOut = e.target === d && outside(e); });
  d.addEventListener('click', e => { if (downOut && e.target === d && outside(e)) requestClose(d); downOut = false; });
}
// Editor: ask before throwing away typed text
const editSnap = () => [...$('f-edit').querySelectorAll('input,textarea,select')].map(el => el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.type === 'file' ? '' : el.value).join('\u0001') + (state.imgNew ? '|img' : '') + (state.imgRemove ? '|rm' : '') + '|r' + (state.rating || 0) + '|t' + (state.tmdb?.id || '');
$('d-edit').addEventListener('cancel', async e => {
  if (editSnap() === state.editSnap) return;
  e.preventDefault();
  if (await confirmBox('Änderungen verwerfen?', 'Verwerfen')) $('d-edit').close();
});

window.NP = { sb, state, CATS, EVENT, DEFAULTS, $, esc, toast, errText, confirmBox, applySettings, loadEntries, render, liveRender, renderWho, show, catOf, fmtWhen, store, renderBnav, shrinkImage, BUILD };

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
