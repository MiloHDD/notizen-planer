/* ---------- Erinnerungsalbum: Fotos für das Kätzchen, es bewahrt sie auf und schreibt etwas dazu ---------- */
{
const { sb, state, $, esc, toast, confirmBox, shrinkImage, store } = window.NP;
const texte = window.NPalbumTexte;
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

const tag = s => new Date(s + 'T12:00:00');
const datum = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => tag(s).toLocaleDateString('de-DE', o);
const heute = () => { const d = new Date(P.now()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const katze = () => P.row?.name || 'Euer Kätzchen';
const titel = m => m.title || (m.place ? m.place : anlass(m).label);
const ich = () => state.me?.display_name || '';
const ausser = name => state.members.find(m => m.display_name !== name)?.display_name || '';

// Die Sätze dazu stehen in album-texte.js
const erzaehle = m => texte.erzaehle(m, { w: datum(m.date, { weekday: 'long' }), m: datum(m.date, { month: 'long' }), i: m.byName, o: ausser(m.byName) }, m.photos.length);

/* ---------- Gemeinsamer Speicher ---------- */
// Ein Buch ist eine Zeile in np_memories, die Fotos liegen im privaten Bucket unter <space>/album/<foto>.jpg
// photos: [{ id, path, text (eure Worte), say (Satz vom Kätzchen, falls text leer ist) }], das erste ist das Titelbild. Neu gewählte haben statt path noch blob
const MAX = 10, BUCKET = 'np-images', WOCHE = 7 * 864e5;
const ausDb = r => ({ id: r.id, occasion: r.occasion, title: r.title, place: r.place, note: r.note, date: r.date, text: r.text, photos: r.photos, byName: r.created_by_name, at: r.created_at });
const zuDb = m => ({ occasion: m.occasion, title: m.title, place: m.place, note: m.note, date: m.date, text: m.text, photos: m.photos.map(({ id, path, text, say }) => ({ id, path, text: text || '', say: say || '' })) });
const ok = ({ data, error }) => { if (error) throw error; return data; };
const speicher = {
  async all() { return ok(await sb.from('np_memories').select('*').eq('space_id', state.me.space_id).order('date', { ascending: false })).map(ausDb); },
  async neu(m) { return ausDb(ok(await sb.from('np_memories').insert({ id: m.id, space_id: state.me.space_id, created_by_name: m.byName, created_at: m.at, ...zuDb(m) }).select().single())); },
  async aendern(m) { return ausDb(ok(await sb.from('np_memories').update(zuDb(m)).eq('id', m.id).select().single())); },
  async weg(m) { ok(await sb.from('np_memories').delete().eq('id', m.id)); this.fotosWeg(m.photos); },
  // Drei Fotos gleichzeitig. upsert: nach einem Abbruch darf derselbe Name noch einmal kommen
  async hoch(photos, melde) {
    const offen = photos.filter(f => !f.path), n = offen.length; let fertig = 0;
    const weiter = async () => {
      for (let f; (f = offen.shift());) {
        const path = `${state.me.space_id}/album/${f.id}.jpg`;
        ok(await sb.storage.from(BUCKET).upload(path, f.blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: true }));
        f.path = path; melde?.(++fertig, n);
      }
    };
    if (n) melde?.(0, n);
    await Promise.all([weiter(), weiter(), weiter()]);
  },
  fotosWeg(photos) { const p = photos.map(f => f.path).filter(Boolean); if (p.length) sb.storage.from(BUCKET).remove(p).catch(e => console.warn('album', e)); },
};
let alle = [], geladen = false, kaputt = false;
const urls = new Map(); // Foto-Id: Adresse, die der Browser anzeigen kann
const url = f => { if (!urls.has(f.id) && f.blob) urls.set(f.id, URL.createObjectURL(f.blob)); return urls.get(f.id) || ''; };
const bild = m => url(m.photos[0]);
function raeumeAuf() { // Bilder freigeben, die in keinem Buch mehr stecken
  const da = new Set(alle.flatMap(m => m.photos.map(f => f.id)));
  for (const [id, u] of urls) if (!da.has(id)) { URL.revokeObjectURL(u); urls.delete(id); }
}
// Die Adressen gelten eine Woche und werden gemerkt, so kommen die Fotos beim nächsten Mal aus dem Browser-Speicher
async function verlinke(buecher) {
  const alt = store.get('albumLinks', {}), neu = {}, fotos = buecher.flatMap(m => m.photos), bald = Date.now() + 864e5, fehlt = [];
  for (const { path } of fotos) if (alt[path]?.exp > bald) neu[path] = alt[path]; else fehlt.push(path);
  for (let i = 0; i < fehlt.length; i += 200) {
    const data = ok(await sb.storage.from(BUCKET).createSignedUrls(fehlt.slice(i, i + 200), WOCHE / 1000));
    for (const d of data || []) if (d.signedUrl) neu[d.path] = { url: d.signedUrl, exp: Date.now() + WOCHE };
  }
  store.set('albumLinks', neu);
  for (const f of fotos) if (neu[f.path] && !urls.get(f.id)?.startsWith('blob:')) urls.set(f.id, neu[f.path].url);
}
const stand = l => JSON.stringify(l.map(m => [m.id, m.byName, zuDb(m)]));
let runde = 0;
async function laden() {
  if (!state.me) return;
  const nr = ++runde;
  try {
    const l = await speicher.all();
    await verlinke(l);
    if (nr !== runde) return;
    const gleich = geladen && stand(l) === stand([...alle].sort((a, b) => l.findIndex(x => x.id === a.id) - l.findIndex(x => x.id === b.id)));
    geladen = true; kaputt = false;
    if (gleich) return;
    alle = l; sortiere(); paint(); wand(); raeumeAuf(); offenesFenster();
  } catch (e) { console.warn('album', e); if (!geladen) { kaputt = true; paint(); } }
}
// Hat der andere etwas geändert, während das Album offen ist: Regal neu zeichnen, eine gelesene Seite in Ruhe lassen
function offenesFenster() {
  if (!dlg.open || entwurf || $('alb-lade')) return;
  const offen = body.querySelector('[data-alb=aendern]')?.dataset.id;
  if (offen && alle.some(m => m.id === offen)) return;
  const y = dlg.scrollTop; zeigeAlle(); dlg.scrollTop = y;
}
let kanal = null, wer = '', kurz = 0;
function verbinde() {
  if (wer !== state.user.id) { wer = state.user.id; alle = []; geladen = false; paint(); wand(); }
  laden(); altesSuchen();
  if (kanal) sb.removeChannel(kanal);
  kanal = sb.channel('np-album-' + state.me.space_id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'np_memories' }, () => { clearTimeout(kurz); kurz = setTimeout(laden, 400); })
    .subscribe();
}

/* ---------- Bücher aus der ersten Testversion ---------- */
// Die lagen nur im Browser (IndexedDB). Übernommen werden sie erst auf Knopfdruck, dort gelöscht wird nichts
let altes = [];
const mitFotos = ({ blob, ...m }) => m.photos ? m : { ...m, photos: [{ id: m.id, blob, text: '', say: '' }] };
async function altesSuchen() {
  try {
    if (!(await indexedDB.databases()).some(d => d.name === 'np-album-test')) return;
    const l = await new Promise((gut, nein) => {
      const q = indexedDB.open('np-album-test', 1);
      q.onerror = () => nein(q.error);
      q.onsuccess = () => { const db = q.result, a = db.transaction('m').objectStore('m').getAll(); a.onsuccess = () => { db.close(); gut(a.result); }; a.onerror = () => { db.close(); nein(a.error); }; };
    });
    const erledigt = store.get('albumUmzug', []);
    altes = l.filter(m => !erledigt.includes(m.id)).map(mitFotos);
    if (altes.length) paint();
  } catch (e) { console.warn('album', e); }
}
const erledigt = ids => store.set('albumUmzug', [...store.get('albumUmzug', []), ...ids]);
async function uebernimm(b) {
  for (const x of b.parentElement.children) x.disabled = true;
  const n = altes.length;
  try {
    while (altes.length) {
      const m = altes[0];
      b.textContent = n > 1 ? `Buch ${n - altes.length + 1} von ${n} …` : 'Einen Moment …';
      const photos = m.photos.map(f => ({ ...f }));
      await speicher.hoch(photos);
      try { await speicher.neu({ ...m, photos }); } catch (e) { if (e.code !== '23505') throw e; } // schon da
      erledigt([m.id]); altes.shift();
    }
    toast(n === 1 ? 'Das Buch steht jetzt im Regal' : `${n} Bücher stehen jetzt im Regal`);
  } catch (e) { console.warn('album', e); toast('Das hat nicht ganz geklappt. Versuch es bitte noch einmal.'); }
  await laden(); paint();
}
const sortiere = () => alle.sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at));

/* ---------- Bücher: jede Erinnerung ist eins ---------- */
const FARBE = { date: '#c94f79', ausflug: '#44875d', essen: '#bd5f2b', film: '#4a4f9e', feier: '#9c7417', reise: '#25809d', zuhause: '#8455a3', sonst: '#a8506a' };
const farbe = m => FARBE[m.occasion] || FARBE.sonst;
const hash = t => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const jahr = m => m.date.slice(0, 4);
// Dicke und Höhe hängen an der Erinnerung, damit jedes Buch immer gleich aussieht
function buch(m, neu) {
  const h = hash(m.id);
  return `<button type="button" class="rg-buch${m.id === neu ? ' neu' : ''}" data-mem="${esc(m.id)}" style="--c:${farbe(m)};--h:${(84 + h % 17) / 100};--b:${38 + (h >> 5) % 11 + Math.min(m.photos.length - 1, 6) * 2}px" aria-label="Buch „${esc(titel(m))}“, ${esc(datum(m.date))}, aufschlagen"><span>${esc(titel(m))}</span><i aria-hidden="true">${anlass(m).icon}</i></button>`;
}
const regal = (liste, neu) => { let j = ''; return liste.map(m => { const n = jahr(m) !== j; j = jahr(m); return `<span class="rg-fach">${n ? `<span class="rg-jahr">${esc(j)}</span>` : ''}${buch(m, neu)}</span>`; }).join(''); };
const polaroid = m => `<button type="button" class="alb-pola" data-mem="${esc(m.id)}"><img src="${esc(bild(m))}" alt="">${m.photos.length > 1 ? `<b aria-label="${m.photos.length} Fotos">+${m.photos.length - 1}</b>` : ''}<span>${esc(titel(m))}</span></button>`;
function paint() {
  $('pet-photo-btn').textContent = `📸 Fotos für ${P.row?.name || 'das Kätzchen'}`;
  const umzug = altes.length ? `<div class="alb-umzug"><p>Auf diesem Gerät ${altes.length === 1 ? 'liegt noch ein Buch' : `liegen noch ${altes.length} Bücher`} aus der Testversion. Ins gemeinsame Regal stellen?</p><div><button class="btn small-btn primary" data-alb="uebernehmen" type="button">Übernehmen</button><button class="btn small-btn" data-alb="lassen" type="button">Nein, danke</button></div></div>` : '';
  $('pet-album').innerHTML = `<div class="pet-log-head"><h3>Erinnerungen${alle.length ? ` <small>${alle.length}</small>` : ''}</h3>${alle.length ? '<button class="link" data-alb="alle" type="button">Regal öffnen</button>' : ''}</div>`
    + (alle.length ? `<div class="rg rg-eins">${regal(alle.slice(0, 12))}</div>`
      : !geladen ? `<p class="alb-leer">${kaputt ? 'Eure Erinnerungen konnten gerade nicht geladen werden. <button class="link" data-alb="nochmal" type="button">Noch einmal versuchen</button>' : 'Eure Erinnerungen werden geladen …'}</p>`
      : `<p class="alb-leer">Schickt ${esc(P.row?.name || 'eurem Kätzchen')} Fotos von eurem Treffen. ${esc(katze())} macht ein kleines Buch daraus, stellt es ins Regal und schreibt euch etwas Liebes dazu.</p>`) + umzug;
}

/* ---------- Das Zimmer: Bücherregal, dazu Lichterkette, Baum oder Sternenherz aus dem Shop ---------- */
let zimmer = 'nacht', abend = false, probe = 0; // probe (nur Testversion): so sieht es mit so vielen Fotos aus
const MUSTER = ['#f7a8b8,#7b6ad6', '#ffd08a,#d9573f', '#9fdcf5,#3f8f86'].map((f, i) => {
  const [a, b] = f.split(',');
  return { id: '', occasion: 'sonst', title: 'Beispiel', date: '2026-01-01', url: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g${i})"/><path d="M50 74C20 54 26 32 40 32c6 0 9 4 10 8 1-4 4-8 10-8 14 0 20 22-10 42z" fill="#fff"/></svg>`)}` };
});
function menge() { // nach dem Tag des Aufhebens, die älteste zuerst
  const echt = [...alle].sort((a, b) => a.at.localeCompare(b.at));
  if (!probe) return echt;
  const q = echt.length ? echt : MUSTER;
  return Array.from({ length: probe }, (_, i) => q[(i + q.length - probe % q.length) % q.length]);
}
// Das neueste Foto ist immer dabei, die anderen wechseln jeden Tag
function auswahl(l, n) {
  const neu = l[l.length - 1], h = heute();
  return neu ? [neu, ...l.slice(0, -1).map((m, i) => [hash(h + m.id + i), m]).sort((a, b) => a[0] - b[0]).slice(0, n - 1).map(x => x[1])] : [];
}
const quelle = m => esc(m.url || bild(m));
const knopf = m => m.id ? `data-mem="${esc(m.id)}" role="button" tabindex="0" aria-label="Erinnerung „${esc(titel(m))}“ ansehen"` : '';
const zufall = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// Polaroid in einer SVG-Szene, hängt an (x, y)
const haengt = (m, x, y, w, r, neu, faden = 0) => `<g transform="translate(${x} ${y})">${faden ? `<path d="M0 ${-faden}V0" stroke="#7a5238" stroke-width="1.400"/>` : ''}<g class="sz-foto${m.id && m.id === neu ? ' neu' : ''}" style="--r:${r}deg" ${knopf(m)}><rect x="${-w / 2 + 1}" y="3" width="${w}" height="${w * 1.12}" rx="2" opacity=".2"/><rect x="${-w / 2}" width="${w}" height="${w * 1.12}" rx="2" fill="#fff"/><image href="${quelle(m)}" x="${-w * 0.43}" y="${w * 0.07}" width="${w * 0.86}" height="${w * 0.86}" preserveAspectRatio="xMidYMid slice"/><rect x="-2.500" y="-6" width="5" height="12" rx="1.500" fill="#d9a566"/></g></g>`;

// Astspitzen für den großen Baum, der kleine steht noch rechts neben dem Kätzchen
const AESTE = [[-90, -170, 0.6], [92, -174, 0.62], [-136, -112, 0.3], [136, -116, 0.32], [-46, -226, 0.85], [48, -230, 0.88]];
function baum(l, neu) {
  const n = l.length, klein = n < 4, g = klein ? 0.42 + n * 0.03 : Math.min(1, 0.8 + (n - 4) * 0.025), cx = klein ? 291 : 175, by = klein ? 282 : 320;
  const aeste = klein ? AESTE.slice(0, 2) : AESTE.slice(0, n < 10 ? 4 : 6), z = zufall(11), wolken = [];
  for (const [x, y] of [...aeste, [0, klein ? -200 : -225]]) for (let k = 0; k < 5; k++) wolken.push([x + (z() - 0.5) * 70, y - 6 + (z() - 0.5) * 46, 22 + z() * 15]);
  const kreis = (x, y, r, f) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${f}"/>`;
  const beere = ([x, y]) => `<g transform="translate(${(x + 6).toFixed(1)} ${(y + 4).toFixed(1)}) scale(.55)"><path d="M0 15C-13 8-13-7-8-10-4-13 4-13 8-10 13-7 13 8 0 15z" fill="#e8455a"/><path d="M-7-10l3-5 4 3 1-5 3 5 4-3-1 6z" fill="#5fb878"/></g>`;
  let o = `<ellipse cx="${cx}" cy="${by + 2}" rx="${70 * g}" ry="${8 * g}" opacity=".15"/><g transform="translate(${cx} ${by}) scale(${g})"><g class="sz-krone">`;
  o += wolken.map(([x, y, r]) => kreis(x, y + 5, r, '#ef91af')).join('');
  o += '<path d="M-15 0C-9-45-10-90-5-140L-2-215H3L7-140C10-90 10-45 18 0Q2-7-15 0z" fill="#8a5a3c"/>';
  o += aeste.map(([x, y, t]) => `<path d="M0 ${-62 - t * 100}Q${x * 0.35} ${y * 0.75 - 14} ${x} ${y}" stroke="#8a5a3c" stroke-width="${9 - t * 4}" fill="none" stroke-linecap="round"/>`).join('');
  o += wolken.map(([x, y, r]) => kreis(x, y - 6, r * 0.72, '#ffb9cf')).join('') + wolken.filter((_, k) => k % 2).map(([x, y, r]) => kreis(x - 4, y - 13, r * 0.4, '#ffd6e2')).join('');
  o += Array.from({ length: Math.min(n, 18) }, (_, k) => beere(wolken[k * 7 % wolken.length])).join('') + '</g></g>';
  return o + auswahl(l, aeste.length).map((m, k) => haengt(m, cx + aeste[k][0] * g * (klein ? 0.92 : 1), by + aeste[k][1] * g + 12, klein ? 44 : 50, k % 2 ? 4 : -4, neu, 12)).join('');
}
// 24 Punkte in gleichem Abstand auf einem Herz, unten beginnend
const HERZ = (() => {
  const N = 1200, f = t => [16 * Math.sin(t) ** 3, 5 * Math.cos(2 * t) + 2 * Math.cos(3 * t) + Math.cos(4 * t) - 13 * Math.cos(t)];
  const q = Array.from({ length: N + 1 }, (_, i) => f(Math.PI * 2 * i / N + Math.PI)), l = [0];
  for (let i = 1; i <= N; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  return Array.from({ length: 24 }, (_, k) => q[l.findIndex(v => v >= l[N] * k / 24)]).map(([x, y]) => [175 + x * 8.6, 127 + y * 4.95]);
})();
function himmel(l, neu) {
  const fertig = Math.max(0, Math.floor((l.length - 1) / 24)), jetzt = l.slice(fertig * 24), n = jetzt.length, voll = n === 24;
  const weg = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
  let o = Array.from({ length: fertig }, (_, i) => `<path class="sz-herz" d="M0 7C-11 0-8-8-3-8-1-8 0-6 0-5 0-6 1-8 3-8 8-8 11 0 0 7z" transform="translate(${20 + i % 6 * 20} ${72 + Math.floor(i / 6) * 18})" fill="#ff9fc0"/>`).join('');
  o += `<path class="sz-umriss" d="${weg(HERZ)}Z" fill="${voll ? '#ff9fc02b' : 'none'}" stroke="#fff" stroke-dasharray="1 7" opacity="${voll ? 1 : 0.35}"/><path class="sz-linie" d="${n ? weg(HERZ.slice(0, n)) : ''}${voll ? 'Z' : ''}" fill="none" stroke="#ffe9a8" stroke-width="1.600" opacity=".7" stroke-linejoin="round"/>`;
  const [zx, zy] = HERZ[n - 1] || HERZ[0];
  if (n) o += `<path class="sz-linie" d="M175 104L${zx.toFixed(1)} ${zy.toFixed(1)}" stroke="#ffe9a8" stroke-dasharray="2 5" opacity=".6"/>`;
  o += HERZ.map(([x, y], i) => {
    if (i >= n) return `<circle class="sz-punkt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.800" fill="#fff" opacity=".45"/>`;
    const m = jetzt[i], s = i === n - 1 ? 1.3 : 0.85 + i * 5 % 3 * 0.12;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" class="sz-stern${m.id && m.id === neu ? ' neu' : ''}" ${knopf(m)}><circle r="${14 / s}" fill="#ffe28a" opacity=".16"/><circle r="8" fill="#ffe28a" opacity=".25"/><path style="--n:${i % 5}" d="M0-9l2.500 6.500L9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500z" fill="#fff4c2"/></g>`;
  }).join('');
  return o + (n ? haengt(jetzt[n - 1], 175, 104, 58, -4, neu) : '');
}
function kette(l, neu) {
  const vier = auswahl(l, 4);
  const foto = m => m ? `<button type="button" ${m.id ? `data-mem="${esc(m.id)}"` : 'tabindex="-1"'} class="${m.id && m.id === neu ? 'neu' : ''}" aria-label="Erinnerung „${esc(titel(m))}“ ansehen"><img src="${quelle(m)}" alt=""></button>` : '<i></i>';
  const schnur = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 60 100 1" vector-effect="non-scaling-stroke"/></svg>';
  const lampen = [0.02, 0.27, 0.35, 0.43, 0.5, 0.57, 0.65, 0.73, 0.98].map((t, i) => `<b style="left:${t * 100}%;top:${(1 + 118 * t * (1 - t)).toFixed(1)}px;--n:${i % 4}" aria-hidden="true"></b>`).join('');
  return [vier.slice(0, 2), vier.slice(2)].map(r => `<div class="kette">${schnur}${lampen}${foto(r[0])}${foto(r[1])}</div>`).join('');
}
// Kleines Regal neben dem Kätzchen, zeigt die neuesten zwölf Bücher
function regalKlein(l, neu) {
  const b = l.slice(-12).reverse().map((m, i) => { const h = hash(m.id + i); return `<i class="${m.id && m.id === neu ? 'neu' : ''}" style="--c:${farbe(m)};--h:${66 + h % 34}%;--b:${8 + h % 4}"></i>`; });
  return `<button type="button" class="pet-regal" data-alb="alle" aria-label="Bücherregal mit ${alle.length} ${alle.length === 1 ? 'Erinnerung' : 'Erinnerungen'} öffnen"><span>${b.slice(0, 6).join('')}</span><span>${b.slice(6).join('')}</span></button>`;
}
// Deko gibt es im Shop (pet.js: ITEMS, Platz „deko“), das Regal hat jeder und kann es dort wegräumen
const SZENEN = { baum, sterne: himmel };
const hinten = (id, l, neu) => SZENEN[id] ? `<svg class="szene" viewBox="0 0 350 380" preserveAspectRatio="xMidY${id === 'sterne' ? 'Mid' : 'Max'} meet">${SZENEN[id](l, neu)}</svg>` : id === 'kette' ? kette(l, neu) : '';
let deko = '', mitRegal = true;
function wand(neu) {
  const l = menge(), el = $('pet-wand');
  el.className = 'pet-wand' + (abend ? ' abend' : '');
  el.innerHTML = hinten(deko, l, neu) + (mitRegal ? regalKlein(l, neu) : '');
}
// pet.js meldet bei jedem Zeichnen Zimmer, Uhrzeit, Deko und ob das Regal steht
function raum(id, dunkel, d, r) { if (id === zimmer && dunkel === abend && d === deko && r === mitRegal) return; zimmer = id; abend = dunkel; deko = d; mitRegal = r; wand(); }
// Kleines Bild für den Shop, mit euren Fotos oder Beispielen
function vorschau(id, regalAn) {
  const l = menge(), voll = Array.from({ length: Math.max(l.length, 11) }, (_, i, q = l.length ? l : MUSTER) => q[i % q.length]);
  return `<div class="shop-deko" inert><div class="pet-wand abend">${hinten(id, voll)}${regalAn ? regalKlein(voll) : ''}</div></div>`;
}

const dlg = $('d-pet-album'), body = $('alb-body');
let zug = 0; // zählt jede neue Ansicht, damit ein spätes Umblättern nichts überschreibt
let entwurf = null; // neues oder geändertes Erinnerungsstück im Formular
function zeige(html) { zug++; body.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }

let ansicht = 'regal';
function zeigeAlle() {
  entwurf = null;
  let monat = '';
  const fotos = () => alle.map(m => { const k = datum(m.date, { month: 'long', year: 'numeric' }), neu = k !== monat; monat = k; return (neu ? `<h3>${esc(k)}</h3>` : '') + polaroid(m); }).join('');
  zeige(`<h2>Unser Bücherregal</h2>${P.TEST ? '<p class="muted small">Testversion: Diese Bücher gehören nur zu den Testdaten.</p>' : ''}
    ${!alle.length ? '<p class="alb-leer">Noch steht kein Buch im Regal.</p>' : `<div class="rg-wahl">${[['regal', '📚 Bücher'], ['fotos', '🖼️ Fotos']].map(([id, t]) => `<button type="button" class="chip${ansicht === id ? ' on' : ''}" data-alb="ansicht" data-id="${id}" aria-pressed="${ansicht === id}">${t}</button>`).join('')}</div>
    ${ansicht === 'fotos' ? `<div class="alb-grid">${fotos()}</div>` : `<div class="rg-kopf" aria-hidden="true">${P.row ? P.catSvg(P.row, 'happy', { size: 92 }) : ''}<span>Welches lesen wir?</span></div><div class="rg rg-gross">${regal(alle)}</div>`}`}
    <div class="row"><span class="grow"></span><button class="btn primary" data-alb="neu" type="button">📸 Fotos schicken</button></div>`);
}
// Seite 0 ist das Titelbild, Seite 1 der Brief, danach hat jedes weitere Foto seine eigene Seite. Alle Seiten sind gleich groß (style.css: .alb-seite)
const seiten = m => m.photos.length + 1;
// wie: 'auf' schlägt das Buch auf, 'vor' und 'zurueck' blättern
function zeigeSeite(m, frisch, wie = 'auf', s = 0) {
  entwurf = null;
  s = Math.min(s, seiten(m) - 1);
  const i = alle.findIndex(x => x.id === m.id), a = anlass(m), p = P.row, n = seiten(m), k = Math.max(0, s - 1), f = m.photos[k];
  // Am Ende eines Buches geht es im nächsten weiter
  const pfeil = (dir, w, zeichen) => {
    const drin = s + dir >= 0 && s + dir < n, b = drin ? i : i + dir, da = !!alle[b];
    return `<button class="alb-pfeil" data-alb="geh" data-to="${esc(alle[b]?.id || '')}" data-s="${drin ? s + dir : dir < 0 && da ? seiten(alle[b]) - 1 : 0}" data-wie="${w}" type="button" aria-label="${drin ? (dir < 0 ? 'Seite zurück' : 'Seite vor') : (dir < 0 ? 'Neuere Erinnerung' : 'Ältere Erinnerung')}" ${da ? '' : 'disabled'}>${zeichen}</button>`;
  };
  const foto = () => `<div class="alb-foto${k % 2 ? ' andersrum' : ''}"><i class="alb-tape" aria-hidden="true"></i><img src="${esc(url(f))}" alt="${esc(f.text || titel(m))}">${f.text ? `<p class="alb-worte">${esc(f.text)}</p>` : ''}
        ${(k ? [a.deko[k % 3]] : a.deko).map((d, j) => `<span class="alb-deko d${k ? k % 3 : j}" aria-hidden="true">${d}</span>`).join('')}</div>`;
  const brief = t => `<div class="alb-brief"><p>${esc(t)}</p><div class="alb-sig"><span>${esc(katze())} 🐾</span>${p ? P.catSvg(p, 'happy', { size: 84 }) : ''}</div></div>`;
  const kopf = `<p class="alb-wann oben">${a.icon} ${esc(titel(m))}</p>`;
  const inhalt = s > 1 ? kopf + foto() + (f.text ? '' : brief(f.say.replace('{s}', s + 1)))
    : s ? `${kopf}${m.note && m.note.length > 90 ? `<blockquote>${esc(m.note)}</blockquote>` : ''}${brief(m.text)}`
    : `${foto()}
      <h2>${esc(titel(m))}</h2>
      <p class="alb-wann">${a.icon} ${esc(datum(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${m.place && m.title ? ` · ${esc(m.place)}` : ''}</p>
      ${m.photos.length > 1 ? `<div class="alb-mehr">${m.photos.slice(1).map((x, j) => `<button type="button" data-alb="geh" data-to="${esc(m.id)}" data-s="${j + 2}" data-wie="vor" aria-label="Foto ${j + 2} von ${m.photos.length} ansehen"><img src="${esc(url(x))}" alt=""></button>`).join('')}</div>` : ''}
      <button class="alb-post" data-alb="geh" data-to="${esc(m.id)}" data-s="1" data-wie="vor" type="button">💌 ${esc(katze())} hat euch geschrieben</button>`;
  const html = `<div class="alb-nav"><button class="link" data-alb="alle" type="button">‹ Regal</button><span class="grow"></span>
      ${pfeil(-1, 'zurueck', '‹')}<small>Seite ${s + 1} von ${n}</small>${pfeil(1, 'vor', '›')}</div>
    <div class="buch ${wie}" style="--c:${farbe(m)}"><div class="buch-deckel" aria-hidden="true">${wie === 'auf' ? `<i>${a.icon}</i><b>${esc(titel(m))}</b><small>${esc(jahr(m))}</small>` : ''}</div>
    <article class="alb-seite${frisch ? ' frisch' : ''}"><div class="alb-blatt${s === 1 ? ' nurbrief' : ''}">${inhalt}</div></article></div>
    <div class="alb-fuss"><small>${m.photos.length > 1 ? 'Fotos' : 'Foto'} von ${esc(m.byName)}</small>${s === 1 || (s && !f.text) ? `<button class="link" data-alb="anders" data-id="${esc(m.id)}" data-s="${k}" type="button">✨ Anders erzählen</button>` : ''}</div>
    <div class="alb-tun"><button class="btn" data-alb="aendern" data-id="${esc(m.id)}" type="button">✏️ Ändern</button><button class="btn danger" data-alb="weg" data-id="${esc(m.id)}" type="button">Löschen</button></div>`;
  if ((wie === 'vor' || wie === 'zurueck') && body.querySelector('.buch')) return blaettereUm(html, wie === 'vor');
  for (const f of m.photos) new Image().src = url(f); // zum Blättern bereitlegen
  zeige(html); passeEin(); body.querySelector('.alb-foto img')?.addEventListener('load', passeEin, { once: true });
}
// Das Buch bleibt stehen, nur das Blatt bewegt sich: vorwärts klappt die alte Seite weg, rückwärts legt sich die neue darüber
let fertig = null; // beendet das laufende Umblättern sofort
async function blaettereUm(html, vor) {
  const nr = ++zug, neu = document.createElement('div'); neu.innerHTML = html;
  const seite = neu.querySelector('.alb-seite');
  await Promise.race([Promise.all([...seite.querySelectorAll('img')].map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 1500))]); // erst blättern, wenn die Fotos bereit sind
  if (nr !== zug) return;
  fertig?.();
  const b = body.querySelector('.buch'), alt = b.querySelector('.alb-seite'), fokus = [...body.querySelectorAll('.alb-pfeil')].indexOf(document.activeElement);
  b.querySelector('.buch-deckel')?.remove();
  b.style.setProperty('--c', neu.querySelector('.buch').style.getPropertyValue('--c'));
  alt.classList.add('alt'); alt.inert = true; alt.after(seite);
  for (const k of ['.alb-nav', '.alb-fuss', '.alb-tun']) { const x = body.querySelector(k), y = neu.querySelector(k); if (!x.isEqualNode(y)) x.replaceWith(y); }
  if (fokus >= 0) body.querySelectorAll('.alb-pfeil')[fokus].focus({ preventScroll: true });
  passeEin(); const gross = seite.querySelector('.alb-foto img'); if (gross && !gross.complete) gross.addEventListener('load', passeEin, { once: true });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return alt.remove();
  const blatt = vor ? alt : seite, schatten = document.createElement('i'), o = { duration: 520, easing: 'ease-in-out', direction: vor ? 'normal' : 'reverse', fill: 'both' };
  schatten.className = 'alb-schatten'; blatt.append(schatten); blatt.classList.add('dreht');
  const a = blatt.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-92deg)' }], o);
  schatten.animate([{ opacity: 0 }, { opacity: 1 }], o);
  a.onfinish = fertig = () => { fertig = null; alt.remove(); schatten.remove(); seite.classList.remove('dreht'); a.cancel(); };
}
// Die Seite wächst nie mit. Ist zu viel darauf, werden Schrift und Foto etwas kleiner
function passeEin() {
  const b = body.querySelector('.alb-seite:not(.alt) .alb-blatt'); if (!b) return;
  for (let z = 1; z >= 0.4; z -= 0.04) { b.style.setProperty('--z', z.toFixed(2)); if (b.scrollHeight <= b.clientHeight + 1) return; }
}
function zeigeFormular() {
  const m = entwurf, n = m.photos.length, name = esc(P.row?.name || 'euer Kätzchen');
  zeige(`<h2>${m.neu ? `Fotos für ${name}` : 'Erinnerung ändern'}</h2>
    <form id="alb-form">
      <ul class="alb-liste">${m.photos.map((f, i) => `<li><img src="${esc(url(f))}" alt="Foto ${i + 1}"><div>
        <input data-worte="${esc(f.id)}" maxlength="120" autocomplete="off" enterkeyhint="done" aria-label="Kleiner Text zu Foto ${i + 1}" placeholder="Kleiner Text dazu" value="${esc(f.text)}">
        <div class="alb-listentun">${i ? `<button class="link" data-alb="titelbild" data-foto="${esc(f.id)}" type="button">Als Titelbild</button>` : '<span>⭐ Titelbild</span>'}<span class="grow"></span>${n > 1 ? `<button class="link" data-alb="raus" data-foto="${esc(f.id)}" type="button" aria-label="Foto ${i + 1} entfernen">Entfernen</button>` : ''}</div></div></li>`).join('')}</ul>
      ${n < MAX ? '<button class="btn alb-dazu" data-alb="dazu" type="button">＋ Fotos hinzufügen</button>' : ''}
      <p class="muted small">${n < MAX ? `Bis zu ${MAX} Fotos in einem Buch. ` : `Das Buch ist mit ${MAX} Fotos voll. `}Wo ihr nichts dazuschreibt, fällt ${name} etwas ein.</p>
      <div class="alb-chips" role="radiogroup" aria-label="Was war das?">${Object.entries(ANLASS).map(([id, a]) => `<button type="button" class="chip${m.occasion === id ? ' on' : ''}" role="radio" aria-checked="${m.occasion === id}" data-anlass="${id}">${a.icon} ${a.label}</button>`).join('')}</div>
      <label>Überschrift (optional)<input id="alb-title" maxlength="40" autocomplete="off" placeholder="z. B. Glühwein zu zweit" value="${esc(m.title)}"></label>
      <div class="alb-zwei"><label>Wann war das?<input id="alb-date" type="date" required max="${heute()}" value="${esc(m.date)}"></label>
      <label>Wo? (optional)<input id="alb-place" maxlength="40" autocomplete="off" placeholder="z. B. Weihnachtsmarkt" value="${esc(m.place)}"></label></div>
      <label>Was war das Schönste? (optional)<textarea id="alb-note" maxlength="240" rows="2" placeholder="z. B. Wir haben so viel gelacht">${esc(m.note)}</textarea></label>
      <div class="row"><span class="grow"></span><button class="btn primary" id="alb-ok" type="submit">${m.neu ? `💜 ${esc(P.row?.name || 'Dem Kätzchen')} geben` : 'Speichern'}</button></div>
    </form>`);
}
function lies() {
  for (const k of ['title', 'date', 'place', 'note']) entwurf[k] = $('alb-' + k).value.trim();
  for (const f of entwurf.photos) f.text = body.querySelector(`[data-worte="${f.id}"]`)?.value.trim() || '';
}
// Neu zeichnen, ohne dass die Ansicht nach oben springt
function listeNeu() { const y = dlg.scrollTop; zeigeFormular(); dlg.scrollTop = y; }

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
  const ziel = entwurf, platz = MAX - (ziel ? ziel.photos.length : 0), wahl = [...e.target.files]; e.target.value = '';
  const files = wahl.slice(0, platz); if (!files.length) return;
  if (!ziel) zeige('<h2>Einen Moment …</h2><p class="alb-leer" id="alb-lade" role="status"></p>');
  const stand = ziel ? body.querySelector('.alb-dazu') : $('alb-lade'), ok = $('alb-ok');
  if (ziel) stand.disabled = ok.disabled = true;
  const fotos = []; let am = '';
  for (const [i, f] of files.entries()) { // nacheinander, viele große Bilder auf einmal schafft nicht jedes Handy
    stand.textContent = `Foto ${i + 1} von ${files.length} wird vorbereitet …`;
    try {
      const blob = await shrinkImage(f); if (!blob) throw new Error('no blob');
      fotos.push({ id: crypto.randomUUID(), blob, text: '', say: '' });
      am ||= await aufnahmetag(f);
    } catch { /* unten gemeldet */ }
  }
  if (!dlg.open || !stand.isConnected) return; // inzwischen geschlossen
  const kaputt = files.length - fotos.length;
  if (kaputt) toast(kaputt === 1 ? 'Ein Bild kann ich leider nicht öffnen' : `${kaputt} Bilder kann ich leider nicht öffnen`);
  else if (wahl.length > platz) toast(`In ein Buch passen ${MAX} Fotos`);
  if (ziel) { lies(); ziel.photos.push(...fotos); return listeNeu(); }
  if (!fotos.length) return dlg.close();
  entwurf = { neu: true, id: crypto.randomUUID(), occasion: 'date', title: '', place: '', note: '', date: am || heute(), photos: fotos };
  zeigeFormular();
});

async function speichere() {
  lies();
  const { neu, ...m } = entwurf, b = $('alb-ok'), alt = alle.find(x => x.id === m.id);
  if (!m.date) return $('alb-date').focus();
  b.disabled = true;
  if (neu) Object.assign(m, { byName: ich(), at: new Date().toISOString() });
  m.photos.forEach((f, i) => { if (i && !f.text && !f.say) f.say = texte.foto(); });
  // Den Brief nur neu schreiben, wenn er nicht mehr stimmt
  const n = alt?.photos.length;
  if (neu || ['occasion', 'date', 'place', 'note'].some(k => m[k] !== alt[k]) || (n !== m.photos.length && m.text.includes(`${n} Bilder`))) m.text = erzaehle(m);
  const text = b.textContent;
  let fertig;
  try {
    await speicher.hoch(m.photos, (i, von) => { b.textContent = `Foto ${Math.min(i + 1, von)} von ${von} …`; });
    fertig = await (neu ? speicher.neu(m) : speicher.aendern(m));
  } catch (err) { console.warn('album', err); b.disabled = false; b.textContent = text; return toast('Die Fotos konnten nicht gespeichert werden. Bist du online?'); }
  if (alt) speicher.fotosWeg(alt.photos.filter(f => !fertig.photos.some(x => x.id === f.id)));
  m.photos.forEach(url);
  alle = alle.filter(x => x.id !== m.id).concat(fertig); sortiere();
  entwurf = null; paint();
  if (!neu) { wand(); if (dlg.open) zeigeSeite(fertig, false, ''); return raeumeAuf(); }
  dlg.close(); raeumeAuf();
  await P.nimmFoto(bild(fertig), texte.danke({ i: ich() }), () => wand(m.id));
  // Inzwischen woanders hingetippt? Dann nicht dazwischenplatzen
  if (state.tab === 'pet' && !document.querySelector('dialog[open]')) zeigeSeite(fertig, true);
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
    case 'neu': case 'dazu': return waehle();
    case 'nochmal': kaputt = false; paint(); return laden();
    case 'uebernehmen': return uebernimm(b);
    case 'lassen': erledigt(altes.map(x => x.id)); altes = []; return paint();
    case 'geh': { const x = alle.find(m => m.id === b.dataset.to); return x ? zeigeSeite(x, false, b.dataset.wie, +b.dataset.s) : zeigeAlle(); }
    case 'titelbild': case 'raus': {
      lies();
      const l = entwurf.photos, [f] = l.splice(l.findIndex(x => x.id === b.dataset.foto), 1);
      if (b.dataset.alb === 'titelbild') l.unshift(f);
      return listeNeu();
    }
    case 'ansicht': ansicht = b.dataset.id; return zeigeAlle();
    case 'aendern': entwurf = { ...m, photos: m.photos.map(f => ({ ...f })) }; return zeigeFormular();
    case 'anders': {
      const s = +b.dataset.s, neu = s ? { ...m, photos: m.photos.map((f, k) => k === s ? { ...f, say: texte.foto() } : f) } : { ...m, text: erzaehle(m) };
      try { await speicher.aendern(neu); } catch { return toast('Das ging gerade nicht.'); }
      Object.assign(m, neu); const p = body.querySelector('.alb-seite:not(.alt) .alb-brief p'); if (p) { p.textContent = s ? neu.photos[s].say.replace('{s}', s + 2) : neu.text; passeEin(); p.classList.remove('neu'); void p.offsetWidth; p.classList.add('neu'); }
      return;
    }
    case 'weg':
      if (!(await confirmBox(`„${titel(m)}“ aus dem Regal nehmen und löschen? ${m.photos.length > 1 ? `Alle ${m.photos.length} Fotos sind` : 'Das Foto ist'} dann weg.`))) return;
      try { await speicher.weg(m); } catch { return toast('Das ging gerade nicht.'); }
      alle = alle.filter(x => x !== m);
      paint(); wand(); zeigeAlle(); raeumeAuf(); toast('Gelöscht');
  }
}
body.addEventListener('click', klick);
// Blättern: mit dem Finger wischen oder mit den Pfeiltasten
const blaettere = dir => body.querySelectorAll('.alb-pfeil')[dir > 0 ? 1 : 0]?.click();
let start = null;
body.addEventListener('touchstart', e => { start = e.touches.length === 1 && e.target.closest('.buch') ? e.touches[0] : null; }, { passive: true });
body.addEventListener('touchend', e => {
  if (!start) return;
  const t = e.changedTouches[0], x = t.clientX - start.clientX, y = t.clientY - start.clientY; start = null;
  if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 2) blaettere(-x);
}, { passive: true });
document.addEventListener('keydown', e => { if (dlg.open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) blaettere(e.key === 'ArrowRight' ? 1 : -1); });
$('pet-album').addEventListener('click', klick);
$('pet-wand').addEventListener('click', klick);
$('pet-wand').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('g[data-mem]')) { e.preventDefault(); klick(e); } });
// Testversion: durch die Zimmer gehen und schauen, wie es mit mehr Fotos wächst. Gilt nur auf diesem Gerät
if (P.TEST) {
  const RAEUME = ['nacht', 'garten', 'winter', 'strand'], NAMEN = { nacht: 'Nacht', garten: 'Garten', winter: 'Winter', strand: 'Strand' }, ZAHL = [0, 2, 8, 17, 24, 30];
  $('pet-test-raum').onclick = () => {
    const neu = RAEUME[(RAEUME.indexOf(zimmer) + 1) % 4], worn = { ...P.testState().worn };
    if (neu === 'nacht') delete worn.room; else worn.room = neu;
    P.testState({ worn }); P.paint(); $('pet-test-raum').textContent = `🏡 Zimmer: ${NAMEN[neu]}`;
  };
  $('pet-test-menge').onclick = () => { probe = ZAHL[(ZAHL.indexOf(probe) + 1) % ZAHL.length]; wand(); $('pet-test-menge').textContent = `🌱 Fotos: ${probe || 'echt'}`; };
  $('pet-test-geld').onclick = () => { P.testState({ coins: P.row.coins + 200 }); P.paint(); };
}
$('pet-photo-btn').onclick = waehle;
body.addEventListener('submit', e => { e.preventDefault(); speichere(); });
dlg.addEventListener('cancel', async e => {
  if (e.target !== dlg || !entwurf) return;
  e.preventDefault();
  if (await confirmBox(entwurf.neu ? 'Fotos doch nicht schicken?' : 'Änderungen verwerfen?', 'Verwerfen')) { entwurf = null; dlg.close(); raeumeAuf(); }
});

/* ---------- Das Kätzchen erinnert sich ---------- */
function spruch() {
  if (!alle.length) return Math.random() < 0.3 ? texte.leer() : '';
  const h = heute(), jahrestag = alle.find(m => m.date < h && m.date.slice(5) === h.slice(5));
  if (jahrestag && Math.random() < 0.6) { const n = +h.slice(0, 4) - +jahrestag.date.slice(0, 4); return texte.jahrestag({ j: n === 1 ? 'einem Jahr' : n + ' Jahren', t: titel(jahrestag) }); }
  const m = alle[Math.floor(Math.random() * alle.length)];
  return texte.denk({ t: titel(m), d: datum(m.date, { day: 'numeric', month: 'long' }), o: ausser(ich()) });
}

window.NPalbum = { paint, spruch, raum, vorschau };
paint(); wand(); if (state.tab === 'pet') P.paint();
if (state.me) verbinde(); // App war schneller fertig als dieses Skript
document.addEventListener('np:ready', verbinde);
document.addEventListener('visibilitychange', () => { if (!document.hidden) laden(); });
// Abgemeldet: nichts von den Fotos auf dem Gerät lassen
sb.auth.onAuthStateChange(e => { if (e === 'SIGNED_OUT') { store.set('albumLinks', {}); wer = ''; alle = []; geladen = false; raeumeAuf(); paint(); wand(); if (dlg.open) dlg.close(); } });
}
