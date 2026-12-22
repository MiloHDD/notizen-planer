/* ---------- Erinnerungsalbum: Fotos für das Kätzchen, es bewahrt sie auf und schreibt etwas dazu ---------- */
{
const { state, $, esc, toast, confirmBox, shrinkImage } = window.NP;
const { aus } = window.NPsprueche;
const P = window.NPpet;

const ANLASS = {
  date: { icon: '💞', label: 'Date', deko: ['💞', '🌹', '✨'] },
  ausflug: { icon: '🗺️', label: 'Ausflug', deko: ['🌿', '☀️', '👣'] },
  essen: { icon: '🍝', label: 'Essen', deko: ['🍓', '🍰', '🍴'] },
  film: { icon: '🎬', label: 'Filmabend', deko: ['🍿', '🌙', '⭐'] },
  feier: { icon: '🎉', label: 'Feier', deko: ['🎈', '🎉', '✨'] },
  reise: { icon: '✈️', label: 'Reise', deko: ['✈️', '🌍', '📍'] },
  zuhause: { icon: '🏡', label: 'Zuhause', deko: ['🧸', '☕', '💜'] },
  sonst: { icon: '✨', label: 'Einfach so', deko: ['✨', '🌸', '💜'] },
};
const anlass = m => ANLASS[m.occasion] || ANLASS.sonst;

/* ---------- Was das Kätzchen dazu schreibt ---------- */
// {w} Wochentag, {m} Monat, {d} Datum, {p} Ort, {n} schönster Moment, {i} wer das Foto geschickt hat, {o} der andere
const W = {
  date: ['Ihr zwei auf einem Date! Ich habe mir das Foto ganz nah vor die Nase gehalten und geschnurrt.', 'Ein Date an einem {w}. Mein Herz hat beim Anschauen einen kleinen Hüpfer gemacht.', 'So sieht also Verliebtsein aus. Ich habe es gleich erkannt.', 'Ich wette, ihr habt euch an diesem {w} ganz oft angelächelt.'],
  ausflug: ['Ihr wart unterwegs, und ich durfte mit dem Foto ein bisschen mitkommen.', 'Ein Abenteuer an einem {w}! Meine Pfoten haben beim Anschauen gekribbelt.', 'Ich habe an dem Foto geschnuppert. Es riecht nach frischer Luft und nach euch.', 'So viel zu sehen da draußen! Am längsten habe ich aber euch angeschaut.'],
  essen: ['Mmmh! Ich habe kurz an dem Foto geleckt. Nur ganz kurz.', 'Zusammen essen ist das Schönste. Das weiß ich, weil ihr mich auch füttert.', 'Ein voller Bauch und ihr zwei an einem Tisch. Besser wird ein {w} nicht.', 'Ich hoffe, ihr habt geteilt. Und beim nächsten Mal bitte auch mit mir!'],
  film: ['Ein Filmabend! Ich habe mir vorgestellt, ich liege zwischen euch auf der Decke.', 'Licht aus, Film an, ihr zwei nebeneinander. Genau so mag ich euch.', 'Welcher Film es war, vergesse ich vielleicht. Dass ihr zusammen wart, nicht.', 'Ein gemütlicher {w}. Beim Anschauen bin ich fast eingeschnurrt.'],
  feier: ['Ein Fest! Ich habe mir für das Foto extra das Fell gekämmt.', 'Konfetti, Lachen und ihr mittendrin. Das bekommt einen Ehrenplatz.', 'So eine Feier darf man nie vergessen. Zum Glück habt ihr ja mich.', 'An diesem {w} habt ihr bestimmt bis zum Schluss getanzt. Ich auch, hier im Zimmer.'],
  reise: ['So weit weg wart ihr! Und trotzdem habt ihr an mich gedacht.', 'Beim nächsten Mal passe ich in den Koffer. Ich mache mich ganz klein.', 'Die Welt ist groß, aber am schönsten ist sie da, wo ihr zusammen seid.', 'Ich habe das Foto schon dreimal angeschaut und jedes Mal ein bisschen Fernweh bekommen.'],
  zuhause: ['Nichts Großes, einfach ihr zwei zu Hause. Das sind die besten Tage.', 'So sieht Geborgenheit aus. Ich habe mich gleich dazugekuschelt.', 'Ein ganz normaler {w}. Und genau deshalb hebe ich ihn auf.', 'Zuhause ist, wo ihr seid. Das habe ich auf die Rückseite geschrieben.'],
  sonst: ['Dieses Foto habe ich sofort in mein Lieblingsfach gelegt.', 'Ich weiß gar nicht, wohin ich zuerst gucken soll. Es ist alles schön!', 'Es war ein {w} im {m}, und jetzt gehört er für immer euch.', 'Manche Momente sind klein und trotzdem riesig. So wie dieser.'],
};
const ORT = ['„{p}“ hat auf meiner Landkarte jetzt ein Herzchen.', 'Bei „{p}“ muss ich ab heute immer an euch denken.', '„{p}“: Den Namen habe ich mir extra aufgeschrieben.', 'Nehmt ihr mich auch mal mit? „{p}“ klingt nach einem guten Ort für Pfoten.'];
const MOMENT = ['Das Schönste war: „{n}“ Das habe ich gleich zweimal gelesen.', '„{n}“ Genau so soll es hier stehen bleiben.', 'Und dann steht da noch: „{n}“ Da musste ich ganz doll schnurren.', '„{n}“ Das ist jetzt auch mein Lieblingsmoment.'];
const MOMENT_LANG = ['Euren schönsten Moment habe ich ganz in Ruhe gelesen und dick unterstrichen.', 'Was ihr dazu geschrieben habt, hebe ich genauso gut auf wie das Foto.'];
const ZEIT = [['Draußen war Winter, aber auf dem Foto ist es ganz warm.', 'Ein kalter {m} und zwei warme Herzen.'], ['Der Frühling steht euch gut.', 'Überall hat es geblüht, und ihr auch ein bisschen.'], ['Ein Sommertag zum Einrahmen.', 'Ich spüre die Sommersonne bis in die Schnurrhaare.'], ['Der Herbst war bunt, aber ihr wart bunter.', 'Ein {m} zum Einkuscheln.']];
const ENDE = ['Ich passe gut darauf auf. Versprochen.', 'Wenn ihr mal traurig seid, zeige ich es euch wieder.', 'Danke, {i}, dass du es mir gebracht hast.', 'Macht ihr bald wieder so etwas Schönes? Ich habe noch viele leere Seiten.', 'Das kommt ganz vorne ins Album.', 'Ich habe einen Pfotenabdruck daruntergesetzt, damit jeder weiß: Das ist wichtig.', 'Heute Nacht träume ich davon.'];
const ENDE2 = ['{i} und {o}, ihr seid mein Lieblingsbild.', 'So will ich euch immer sehen, {i} und {o}.'];
const DANKE = ['Oh! Ein Foto von euch? Das hebe ich gut auf!', 'Für mich? Das kommt sofort ins Album!', 'Wie schön! Warte, ich schreibe etwas dazu …', 'Das ist ja wunderschön! Ich hole schnell meinen Stift.'];
const DENK = ['Weißt du noch? „{t}“, am {d}.', 'Ich habe gerade im Album geblättert. „{t}“ ist so ein schönes Foto!', 'Bei „{t}“ muss ich jedes Mal lächeln.', 'Ich habe von „{t}“ geträumt.', 'Schaust du dir mit mir noch mal „{t}“ an?'];
const LEER = ['Mein Album hat noch ganz viele leere Seiten.', 'Bringst du mir mal ein Foto von euch mit?'];

const tag = s => new Date(s + 'T12:00:00');
const datum = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => tag(s).toLocaleDateString('de-DE', o);
const heute = () => { const d = new Date(P.now()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const satz = s => /[.!?…]$/.test(s) ? s : s + '.';
const katze = () => P.row?.name || 'Euer Kätzchen';
const titel = m => m.title || (m.place ? m.place : anlass(m).label);
const ich = () => state.members.find(m => m.user_id === state.user.id)?.display_name || '';

function erzaehle(m) {
  const other = state.members.find(x => x.user_id !== m.by)?.display_name || '';
  const v = { w: datum(m.date, { weekday: 'long' }), m: datum(m.date, { month: 'long' }), p: m.place, n: satz(m.note || ''), i: m.byName, o: other };
  const teile = [aus(W[m.occasion] || W.sonst, v)];
  if (m.place) teile.push(aus(ORT, v));
  if (m.note) teile.push(m.note.length <= 90 ? aus(MOMENT, v) : aus(MOMENT_LANG));
  if (teile.length < 3) teile.push(aus(ZEIT[Math.floor((tag(m.date).getMonth() + 1) % 12 / 3)], v));
  teile.push(aus(other && Math.random() < 0.3 ? ENDE2 : ENDE, v));
  return teile.join(' ');
}

/* ---------- Speicher ---------- */
// Testversion: Fotos und Texte liegen nur in diesem Browser (IndexedDB). Der gemeinsame Speicher kommt mit der Veröffentlichung.
const speicher = {
  open: () => new Promise((ok, no) => {
    const r = indexedDB.open('np-album-test', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }),
  async run(mode, fn) {
    const db = await this.open();
    try {
      return await new Promise((ok, no) => { const t = db.transaction('m', mode), q = fn(t.objectStore('m')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
    } finally { db.close(); }
  },
  all() { return this.run('readonly', s => s.getAll()); },
  put(m) { return this.run('readwrite', s => s.put(m)); },
  del(id) { return this.run('readwrite', s => s.delete(id)); },
};
let alle = [];
const urls = new Map();
const bild = m => { if (!urls.has(m.id)) urls.set(m.id, URL.createObjectURL(m.blob)); return urls.get(m.id); };
const sortiere = () => alle.sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at));

/* ---------- Anzeige ---------- */
const polaroid = (m, tagName = 'button') => `<${tagName} ${tagName === 'button' ? 'type="button"' : ''} class="alb-pola" data-mem="${esc(m.id)}"><img src="${esc(bild(m))}" alt=""><span>${esc(titel(m))}</span></${tagName}>`;
function paint() {
  const name = katze();
  $('pet-photo-btn').textContent = `📸 Foto für ${P.row?.name || 'das Kätzchen'}`;
  $('pet-album').innerHTML = `<div class="pet-log-head"><h3>Erinnerungen${alle.length ? ` <small>${alle.length}</small>` : ''}</h3>${alle.length ? '<button class="link" data-alb="alle" type="button">Album öffnen</button>' : ''}</div>`
    + (alle.length ? `<div class="alb-strip">${alle.slice(0, 3).map(m => polaroid(m)).join('')}</div>`
      : `<p class="alb-leer">Schickt ${esc(P.row?.name || 'eurem Kätzchen')} ein Foto von eurem Treffen. ${esc(name)} hebt es im Album auf und schreibt euch etwas Liebes dazu.</p>`);
}
// Vier Fotos hängen im Zimmer hinter dem Kätzchen: das neueste immer, die anderen wechseln jeden Tag
function wand(neu) {
  const mische = s => { let h = 7; for (const c of heute() + s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const neuestes = alle.reduce((a, m) => !a || m.at > a.at ? m : a, null);
  const vier = neuestes ? [neuestes, ...alle.filter(m => m !== neuestes).sort((a, b) => mische(a.id) - mische(b.id)).slice(0, 3)] : [];
  const foto = m => m ? `<button type="button" data-mem="${esc(m.id)}" class="${m.id === neu ? 'neu' : ''}" aria-label="Erinnerung „${esc(titel(m))}“ ansehen"><img src="${esc(bild(m))}" alt=""></button>` : '<i></i>';
  const schnur = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 60 100 1" vector-effect="non-scaling-stroke"/></svg>';
  $('pet-wand').hidden = !vier.length;
  $('pet-wand').innerHTML = [vier.slice(0, 2), vier.slice(2)].filter(r => r.length).map(r => `<div>${schnur}${foto(r[0])}${foto(r[1])}</div>`).join('');
}
const dlg = $('d-pet-album'), body = $('alb-body');
let entwurf = null; // neues oder geändertes Erinnerungsstück im Formular
function zeige(html) { body.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }

function zeigeAlle() {
  entwurf = null;
  let monat = '';
  const teile = alle.map(m => { const k = datum(m.date, { month: 'long', year: 'numeric' }), neu = k !== monat; monat = k; return (neu ? `<h3>${esc(k)}</h3>` : '') + polaroid(m); }).join('');
  zeige(`<h2>📖 Unser Album</h2><p class="muted small">Testversion: Diese Fotos bleiben nur auf diesem Gerät.</p>
    ${alle.length ? `<div class="alb-grid">${teile}</div>` : '<p class="alb-leer">Noch keine Fotos im Album.</p>'}
    <div class="row"><span class="grow"></span><button class="btn primary" data-alb="neu" type="button">📸 Foto schicken</button></div>`);
}
function zeigeSeite(m, frisch) {
  entwurf = null;
  const i = alle.indexOf(m), a = anlass(m), p = P.row;
  zeige(`<div class="alb-nav"><button class="link" data-alb="alle" type="button">‹ Album</button><span class="grow"></span>
      <button class="alb-pfeil" data-alb="geh" data-to="${i - 1}" type="button" aria-label="Neuere Erinnerung" ${i > 0 ? '' : 'disabled'}>‹</button><small>${i + 1} von ${alle.length}</small><button class="alb-pfeil" data-alb="geh" data-to="${i + 1}" type="button" aria-label="Ältere Erinnerung" ${i < alle.length - 1 ? '' : 'disabled'}>›</button></div>
    <article class="alb-seite${frisch ? ' frisch' : ''}">
      <div class="alb-foto"><i class="alb-tape" aria-hidden="true"></i><img src="${esc(bild(m))}" alt="${esc(titel(m))}">
        ${a.deko.map((d, k) => `<span class="alb-deko d${k}" aria-hidden="true">${d}</span>`).join('')}</div>
      <h2>${esc(titel(m))}</h2>
      <p class="alb-wann">${a.icon} ${esc(datum(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${m.place && m.title ? ` · ${esc(m.place)}` : ''}</p>
      ${m.note && m.note.length > 90 ? `<blockquote>${esc(m.note)}</blockquote>` : ''}
      <div class="alb-brief"><p>${esc(m.text)}</p><div class="alb-sig"><span>${esc(katze())} 🐾</span>${p ? P.catSvg(p, 'happy', { size: 84 }) : ''}</div></div>
    </article>
    <div class="alb-tun"><button class="btn" data-alb="anders" data-id="${esc(m.id)}" type="button">✨ Anders erzählen</button><button class="btn" data-alb="aendern" data-id="${esc(m.id)}" type="button">✏️ Ändern</button><button class="btn danger" data-alb="weg" data-id="${esc(m.id)}" type="button">Löschen</button></div>
    <p class="muted small">Foto von ${esc(m.byName)}</p>`);
}
function zeigeFormular() {
  const m = entwurf;
  zeige(`<h2>${m.neu ? `Ein Foto für ${esc(P.row?.name || 'euer Kätzchen')}` : 'Erinnerung ändern'}</h2>
    <form id="alb-form">
      <div class="alb-wahl"><img src="${esc(m.url)}" alt="Ausgewähltes Foto"><button class="link" data-alb="tausch" type="button">Anderes Foto</button></div>
      <div class="alb-chips" role="radiogroup" aria-label="Was war das?">${Object.entries(ANLASS).map(([id, a]) => `<button type="button" class="chip${m.occasion === id ? ' on' : ''}" role="radio" aria-checked="${m.occasion === id}" data-anlass="${id}">${a.icon} ${a.label}</button>`).join('')}</div>
      <label>Überschrift (optional)<input id="alb-title" maxlength="40" autocomplete="off" placeholder="z. B. Glühwein zu zweit" value="${esc(m.title)}"></label>
      <div class="alb-zwei"><label>Wann war das?<input id="alb-date" type="date" required max="${heute()}" value="${esc(m.date)}"></label>
      <label>Wo? (optional)<input id="alb-place" maxlength="40" autocomplete="off" placeholder="z. B. Weihnachtsmarkt" value="${esc(m.place)}"></label></div>
      <label>Was war das Schönste? (optional)<textarea id="alb-note" maxlength="240" rows="2" placeholder="z. B. Wir haben so viel gelacht">${esc(m.note)}</textarea></label>
      <div class="row"><span class="grow"></span><button class="btn primary" id="alb-ok" type="submit">${m.neu ? `💜 ${esc(P.row?.name || 'Dem Kätzchen')} geben` : 'Speichern'}</button></div>
    </form>`);
}
function lies() { for (const k of ['title', 'date', 'place', 'note']) entwurf[k] = $('alb-' + k).value.trim(); }

/* ---------- Foto wählen ---------- */
// Aufnahmetag aus dem Foto lesen (EXIF DateTimeOriginal), damit das Datum meistens schon stimmt
async function aufnahmetag(file) {
  try {
    const v = new DataView(await file.slice(0, 262144).arrayBuffer());
    if (v.getUint16(0) !== 0xFFD8) return '';
    let o = 2;
    while (v.getUint16(o) !== 0xFFE1 || v.getUint32(o + 4) !== 0x45786966) { if (v.getUint8(o) !== 0xFF || v.getUint16(o) === 0xFFDA) return ''; o += 2 + v.getUint16(o + 2); }
    const t = o + 10, le = v.getUint16(t) === 0x4949, u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le);
    const find = (ifd, id) => { for (let i = 0, n = u16(ifd); i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === id) return t + u32(e + 8); } return 0; };
    const exif = find(t + u32(t + 4), 0x8769), at = exif && find(exif, 0x9003);
    if (!at) return '';
    const s = String.fromCharCode(...new Uint8Array(v.buffer, at, 10)).replace(/:/g, '-');
    return /^(19|20)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s) && s <= heute() ? s : '';
  } catch { return ''; }
}
const waehle = () => $('alb-file').click();
$('alb-file').addEventListener('change', async e => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  try {
    const [blob, am] = await Promise.all([shrinkImage(f), aufnahmetag(f)]);
    if (!blob) throw new Error('no blob');
    if (entwurf) lies();
    else entwurf = { neu: true, id: crypto.randomUUID(), occasion: 'date', title: '', place: '', note: '', date: am || heute() };
    if (entwurf.blob && entwurf.neu) URL.revokeObjectURL(entwurf.url);
    Object.assign(entwurf, { blob, url: URL.createObjectURL(blob), getauscht: true });
    zeigeFormular();
  } catch { toast('Dieses Bild kann ich leider nicht öffnen'); }
});

async function speichere() {
  lies();
  const { neu, url, getauscht, ...m } = entwurf, b = $('alb-ok');
  if (!m.date) return $('alb-date').focus();
  b.disabled = true;
  if (neu) Object.assign(m, { by: state.user.id, byName: ich(), at: new Date().toISOString() });
  m.text = erzaehle(m);
  try { await speicher.put(m); } catch (err) { console.warn('album', err); b.disabled = false; return toast('Das Foto konnte nicht gespeichert werden.'); }
  alle = alle.filter(x => x.id !== m.id).concat(m); sortiere();
  if (getauscht) urls.set(m.id, url);
  entwurf = null; paint();
  if (!neu) { wand(); return zeigeSeite(m); }
  dlg.close();
  await P.nimmFoto(url, aus(DANKE), () => wand(m.id));
  // Inzwischen woanders hingetippt? Dann nicht dazwischenplatzen
  if (state.tab === 'pet' && !document.querySelector('dialog[open]')) zeigeSeite(m, true);
}

/* ---------- Knöpfe ---------- */
async function klick(e) {
  const pola = e.target.closest('[data-mem]'); if (pola) return zeigeSeite(alle.find(m => m.id === pola.dataset.mem));
  const an = e.target.closest('[data-anlass]');
  if (an) { lies(); entwurf.occasion = an.dataset.anlass; for (const c of body.querySelectorAll('[data-anlass]')) { const on = c === an; c.classList.toggle('on', on); c.setAttribute('aria-checked', on); } return; }
  const b = e.target.closest('[data-alb]'); if (!b) return;
  const m = alle.find(x => x.id === b.dataset.id);
  switch (b.dataset.alb) {
    case 'alle': return zeigeAlle();
    case 'neu': case 'tausch': return waehle();
    case 'geh': return zeigeSeite(alle[+b.dataset.to]);
    case 'aendern': entwurf = { ...m, url: bild(m) }; return zeigeFormular();
    case 'anders': {
      const text = erzaehle(m);
      try { await speicher.put({ ...m, text }); } catch { return toast('Das ging gerade nicht.'); }
      m.text = text; const p = body.querySelector('.alb-brief p'); if (p) { p.textContent = text; p.classList.remove('neu'); void p.offsetWidth; p.classList.add('neu'); }
      return;
    }
    case 'weg':
      if (!(await confirmBox(`„${titel(m)}“ aus dem Album löschen? Das Foto ist dann weg.`))) return;
      try { await speicher.del(m.id); } catch { return toast('Das ging gerade nicht.'); }
      alle = alle.filter(x => x !== m); URL.revokeObjectURL(bild(m)); urls.delete(m.id);
      paint(); wand(); zeigeAlle(); toast('Gelöscht');
  }
}
body.addEventListener('click', klick);
$('pet-album').addEventListener('click', klick);
$('pet-wand').addEventListener('click', klick);
$('pet-photo-btn').onclick = waehle;
body.addEventListener('submit', e => { e.preventDefault(); speichere(); });
dlg.addEventListener('cancel', async e => {
  if (e.target !== dlg || !entwurf) return;
  e.preventDefault();
  if (await confirmBox(entwurf.neu ? 'Foto doch nicht schicken?' : 'Änderungen verwerfen?', 'Verwerfen')) { entwurf = null; dlg.close(); }
});

/* ---------- Das Kätzchen erinnert sich ---------- */
function spruch() {
  if (!alle.length) return Math.random() < 0.3 ? aus(LEER) : '';
  const h = heute(), jahrestag = alle.find(m => m.date < h && m.date.slice(5) === h.slice(5));
  if (jahrestag && Math.random() < 0.6) { const n = +h.slice(0, 4) - +jahrestag.date.slice(0, 4); return `Heute vor ${n === 1 ? 'einem Jahr' : n + ' Jahren'}: „${titel(jahrestag)}“. Weißt du noch?`; }
  const m = alle[Math.floor(Math.random() * alle.length)];
  return aus(DENK, { t: titel(m), d: datum(m.date, { day: 'numeric', month: 'long' }) });
}

window.NPalbum = { paint, spruch };
paint();
speicher.all().then(r => { alle = r; sortiere(); paint(); wand(); }).catch(e => console.warn('album', e));
}
