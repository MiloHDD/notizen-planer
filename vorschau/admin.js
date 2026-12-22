{
const { sb, state, CATS, DEFAULTS, $, esc, toast, errText, confirmBox, applySettings, loadEntries, show, BUILD } = window.NP;
const REPO = 'MiloHDD/notizen-planer';
const KIND = { manual: 'Manuell', auto: 'Automatisch', 'before-restore': 'Vor Wiederherstellung' };

const fmt = iso => new Date(iso).toLocaleString('de-DE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const isAdmin = () => state.space && state.space.owner_id === state.user?.id;

async function openAdmin() {
  if (!isAdmin()) return toast('Nur der Admin darf das.');
  $('d-set').close();
  show('v-admin');
  history.replaceState(null, '', '#admin');
  renderGeneral();
  await Promise.all([loadMembers(), loadBackups()]);
  loadVersions();
  window.NPpet?.adminLoad();
}
function closeAdmin() {
  show('v-main');
  history.replaceState(null, '', location.pathname);
}
$('st-admin').onclick = openAdmin;
$('ad-back').onclick = closeAdmin;
$('ad-nav').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  e.preventDefault();
  document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- General: name, labels, colors ---------- */
function renderGeneral(st = state.space?.settings || {}) {
  $('ad-title').value = st.title || '';
  $('ad-cats').innerHTML = CATS.map(c => `
    <div class="cat-row">
      <input type="color" id="ad-col-${c.id}" value="${esc(st.colors?.[c.id] || DEFAULTS.colors[c.id])}" aria-label="Farbe für ${esc(DEFAULTS.labels[c.id])}">
      <label>Name für „${esc(DEFAULTS.labels[c.id])}“<input id="ad-lbl-${c.id}" maxlength="24" placeholder="${esc(DEFAULTS.labels[c.id])}" value="${esc(st.labels?.[c.id] || '')}"></label>
    </div>`).join('');
  $('ad-col-accent').value = st.colors?.accent || DEFAULTS.colors.accent;
}
function readGeneral() {
  const colors = {}, labels = {};
  for (const c of CATS) {
    const col = $('ad-col-' + c.id).value; if (col.toLowerCase() !== DEFAULTS.colors[c.id]) colors[c.id] = col;
    const l = $('ad-lbl-' + c.id).value.trim(); if (l) labels[c.id] = l;
  }
  const acc = $('ad-col-accent').value; if (acc.toLowerCase() !== DEFAULTS.colors.accent) colors.accent = acc;
  const out = { colors, labels };
  const t = $('ad-title').value.trim(); if (t) out.title = t;
  return out;
}
$('ad-cats').addEventListener('input', () => applySettings(readGeneral()));
$('ad-col-accent').addEventListener('input', () => applySettings(readGeneral()));
$('ad-title').addEventListener('input', () => applySettings(readGeneral()));
$('ad-reset').onclick = () => { renderGeneral({}); applySettings({}); toast('Zurückgesetzt. Zum Übernehmen auf Speichern tippen.'); };
$('ad-save').onclick = async () => {
  const st = readGeneral();
  const { error } = await sb.rpc('np_admin_save_settings', { p_settings: st });
  if (error) return toast(errText(error));
  state.space.settings = st; applySettings(st); toast('Gespeichert');
};

/* ---------- Members, invite code, sign-up ---------- */
async function loadMembers() {
  const [{ data: members }, { data: info, error }] = await Promise.all([
    sb.from('np_members').select('user_id,display_name,created_at').eq('space_id', state.me.space_id).order('created_at'),
    sb.rpc('np_admin_info'),
  ]);
  if (error) return toast(errText(error));
  state.members = members || [];
  $('ad-member-list').innerHTML = state.members.map(m => `
    <li data-user="${esc(m.user_id)}">
      <input class="name-in" value="${esc(m.display_name)}" maxlength="40" aria-label="Name">
      <span class="muted small">${m.user_id === state.space.owner_id ? 'Admin' : (m.created_at ? 'seit ' + esc(fmt(m.created_at)) : 'Mitglied')}</span>
      <span class="grow"></span>
      <button class="btn" data-act="rename" type="button">Umbenennen</button>
      ${m.user_id === state.user.id ? '' : '<button class="btn danger" data-act="remove" type="button">Entfernen</button>'}
    </li>`).join('');
  $('ad-code').textContent = state.space.invite_code;
  const acc = info.accounts;
  $('ad-reg-status').textContent = acc >= 2
    ? `Registrierung geschlossen (${acc} Konten). Neue Konten nur für freigeschaltete E-Mails:`
    : `Noch ${2 - acc} freier Platz für ein neues Konto. Danach ist die Registrierung zu, außer für diese E-Mails:`;
  $('ad-allow-list').innerHTML = info.allowed.length
    ? info.allowed.map(e => `<li data-email="${esc(e)}"><span>${esc(e)}</span><span class="grow"></span><button class="btn" data-act="unallow" type="button">Entfernen</button></li>`).join('')
    : '<li class="muted small">Keine freigeschalteten E-Mails.</li>';
}
$('ad-member-list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const li = b.closest('li'), id = li.dataset.user;
  if (b.dataset.act === 'rename') {
    const name = li.querySelector('.name-in').value.trim();
    const { error } = await sb.rpc('np_admin_rename_member', { p_user: id, p_name: name });
    if (error) return toast(errText(error));
    if (id === state.user.id) state.me.display_name = name;
    const m = state.members.find(x => x.user_id === id); if (m) m.display_name = name;
    toast('Name gespeichert'); window.NP.renderWho();
  } else if (b.dataset.act === 'remove') {
    const name = li.querySelector('.name-in').value;
    if (!(await confirmBox(`${name} aus eurem Bereich entfernen? Die Person sieht dann keine Einträge mehr. Ihre Einträge bleiben erhalten.`, 'Entfernen'))) return;
    const { error } = await sb.rpc('np_admin_remove_member', { p_user: id });
    if (error) return toast(errText(error));
    toast('Entfernt'); await loadMembers(); window.NP.renderWho();
  }
});
$('ad-newcode').onclick = async () => {
  if (!(await confirmBox('Neuen Einladungscode erstellen? Der alte funktioniert dann nicht mehr.', 'Neuer Code', false))) return;
  const { data, error } = await sb.rpc('np_admin_new_code');
  if (error) return toast(errText(error));
  state.space.invite_code = data; $('ad-code').textContent = data; $('st-code').textContent = data; toast('Neuer Code erstellt');
};
$('ad-allow-add').onclick = async () => {
  const email = $('ad-allow-email').value.trim(); if (!email) return;
  const { error } = await sb.rpc('np_admin_allow_email', { p_email: email, p_allow: true });
  if (error) return toast(errText(error));
  $('ad-allow-email').value = ''; toast('Freigeschaltet'); loadMembers();
};
$('ad-allow-list').addEventListener('click', async e => {
  const b = e.target.closest('button[data-act=unallow]'); if (!b) return;
  const { error } = await sb.rpc('np_admin_allow_email', { p_email: b.closest('li').dataset.email, p_allow: false });
  if (error) return toast(errText(error));
  loadMembers();
});

/* ---------- Backups ---------- */
async function loadBackups() {
  const { data, error } = await sb.from('np_backups').select('id,created_at,kind,label,entry_count').eq('space_id', state.me.space_id).order('created_at', { ascending: false }).limit(60);
  if (error) return toast(errText(error));
  $('ad-bk-list').innerHTML = (data || []).length ? data.map(b => `
    <li data-id="${esc(b.id)}" data-when="${esc(fmt(b.created_at))}">
      <div class="bk-info"><b>${esc(fmt(b.created_at))}</b><span class="muted small">${esc(KIND[b.kind] || b.kind)}${b.label && b.label !== 'Automatisch' && b.label !== 'Vor Wiederherstellung' ? ' · ' + esc(b.label) : ''} · ${b.entry_count} Einträge</span></div>
      <span class="grow"></span>
      <button class="btn" data-act="restore" type="button">Wiederherstellen</button>
      <button class="btn" data-act="download" type="button">Herunterladen</button>
      <button class="btn danger" data-act="delete" type="button" aria-label="Backup löschen">Löschen</button>
    </li>`).join('') : '<li class="muted small">Noch keine Backups gespeichert.</li>';
}
function downloadJson(obj, name) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}`; };

$('ad-bk-create').onclick = async () => {
  const { error } = await sb.rpc('np_admin_backup_create', { p_label: '' });
  if (error) return toast(errText(error));
  toast('Backup gespeichert'); loadBackups();
};
$('ad-bk-download').onclick = async () => {
  const [{ data, error }, types] = await Promise.all([
    sb.from('np_entries').select('*').eq('space_id', state.me.space_id).order('created_at'),
    sb.from('np_event_types').select('id,label,icon,yearly').eq('space_id', state.me.space_id).order('created_at'),
  ]);
  if (error || types.error) return toast(errText(error || types.error));
  const entries = data.map(({ space_id, ...e }) => e);
  downloadJson({ app: 'unser-planer', version: 1, exported_at: new Date().toISOString(), settings: state.space.settings || {}, event_types: types.data, entries }, `planer-backup_${stamp()}.json`);
};

function askRestore(info) {
  return new Promise(res => {
    const d = $('d-restore');
    $('r-info').textContent = info;
    d.querySelector('input[value=replace]').checked = true;
    const done = v => { d.close(); $('r-yes').onclick = $('r-no').onclick = null; res(v); };
    $('r-yes').onclick = () => done(d.querySelector('input[name=r-mode]:checked').value);
    $('r-no').onclick = () => done(null);
    d.oncancel = () => done(null);
    d.showModal();
  });
}
async function afterRestore(n) {
  toast(`${n} Einträge wiederhergestellt`);
  const { data } = await sb.from('np_spaces').select('id,invite_code,owner_id,settings').eq('id', state.me.space_id).single();
  if (data) { state.space = data; applySettings(data.settings); renderGeneral(); }
  await loadEntries(); loadBackups();
}

$('ad-bk-list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const li = b.closest('li'), id = li.dataset.id, when = li.dataset.when;
  if (b.dataset.act === 'restore') {
    const mode = await askRestore(`Backup vom ${when}. Der aktuelle Stand wird vorher automatisch gesichert.`);
    if (!mode) return;
    const { data, error } = await sb.rpc('np_admin_restore_backup', { p_id: id, p_mode: mode });
    if (error) return toast(errText(error));
    afterRestore(data);
  } else if (b.dataset.act === 'download') {
    const { data, error } = await sb.from('np_backups').select('data,created_at').eq('id', id).single();
    if (error) return toast(errText(error));
    downloadJson(data.data, `planer-backup_${data.created_at.slice(0, 16).replace(/[T:]/g, '-')}.json`);
  } else if (b.dataset.act === 'delete') {
    if (!(await confirmBox(`Backup vom ${when} löschen?`))) return;
    const { error } = await sb.rpc('np_admin_backup_delete', { p_id: id });
    if (error) return toast(errText(error));
    loadBackups();
  }
});

$('ad-bk-file').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return toast('Die Datei ist zu groß.');
  let data;
  try { data = JSON.parse(await file.text()); } catch { return toast('Das ist keine gültige Backup-Datei.'); }
  if (!data || !Array.isArray(data.entries)) return toast('Das ist keine gültige Backup-Datei.');
  const when = data.exported_at ? ' vom ' + fmt(data.exported_at) : '';
  const mode = await askRestore(`Datei „${file.name}“${when} mit ${data.entries.length} Einträgen. Der aktuelle Stand wird vorher automatisch gesichert.`);
  if (!mode) return;
  const { data: n, error } = await sb.rpc('np_admin_restore', { p_data: data, p_mode: mode });
  if (error) return toast(errText(error));
  afterRestore(n);
});

/* ---------- Website versions (public GitHub history) ---------- */
async function loadVersions() {
  $('ad-app-version').textContent = 'Diese Version: ' + BUILD;
  const list = $('ad-ver-list');
  list.innerHTML = '<li class="muted small">Lade Versionen …</li>';
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/commits?per_page=10`);
    if (!r.ok) throw new Error(r.status);
    const commits = await r.json();
    list.innerHTML = commits.map((c, i) => `
      <li><div class="bk-info"><b>${esc(fmt(c.commit.author.date))}${i === 0 ? ' · aktuell' : ''}</b><span class="muted small">${esc(c.commit.message.split('\n')[0])}</span></div>
      <span class="grow"></span><a class="btn" href="https://github.com/${REPO}/commit/${esc(c.sha)}" target="_blank" rel="noopener">Details</a></li>`).join('');
  } catch {
    list.innerHTML = `<li class="muted small">Versionen konnten nicht geladen werden. <a href="https://github.com/${REPO}/commits/main" target="_blank" rel="noopener">Auf GitHub ansehen</a></li>`;
  }
}

// Open admin directly via #admin once the space is loaded
document.addEventListener('np:ready', () => { if (location.hash === '#admin' && isAdmin()) openAdmin(); });
}
