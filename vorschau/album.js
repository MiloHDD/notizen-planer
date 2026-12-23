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
const ENDE = ['Ich passe gut darauf auf. Versprochen.', 'Wenn ihr mal traurig seid, zeige ich es euch wieder.', 'Danke, {i}, dass du es mir gebracht hast.', 'Macht ihr bald wieder so etwas Schönes? Im Regal ist noch Platz.', 'Das Buch stelle ich ganz vorne ins Regal.', 'Ich habe einen Pfotenabdruck daruntergesetzt, damit jeder weiß: Das ist wichtig.', 'Heute Nacht träume ich davon.'];
const ENDE2 = ['{i} und {o}, ihr seid mein Lieblingsbild.', 'So will ich euch immer sehen, {i} und {o}.'];
const DANKE = ['Oh! Ein Foto von euch? Daraus mache ich ein Buch!', 'Für mich? Das kommt sofort ins Regal!', 'Wie schön! Warte, ich schreibe etwas dazu …', 'Das ist ja wunderschön! Ich hole schnell meinen Stift.'];
const DENK = ['Weißt du noch? „{t}“, am {d}.', 'Ich habe gerade in einem Buch geblättert. „{t}“ ist so ein schönes Foto!', 'Bei „{t}“ muss ich jedes Mal lächeln.', 'Ich habe von „{t}“ geträumt.', 'Schaust du dir mit mir noch mal „{t}“ an?'];
const LEER = ['In meinem Regal ist noch ganz viel Platz.', 'Bringst du mir mal ein Foto von euch mit?'];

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

/* ---------- Bücher: jede Erinnerung ist eins ---------- */
const FARBE = { date: '#c94f79', ausflug: '#44875d', essen: '#bd5f2b', film: '#4a4f9e', feier: '#9c7417', reise: '#25809d', zuhause: '#8455a3', sonst: '#a8506a' };
const farbe = m => FARBE[m.occasion] || FARBE.sonst;
const hash = t => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const jahr = m => m.date.slice(0, 4);
// Dicke und Höhe hängen an der Erinnerung, damit jedes Buch immer gleich aussieht
function buch(m, neu) {
  const h = hash(m.id);
  return `<button type="button" class="rg-buch${m.id === neu ? ' neu' : ''}" data-mem="${esc(m.id)}" style="--c:${farbe(m)};--h:${(84 + h % 17) / 100};--b:${38 + (h >> 5) % 11}px" aria-label="Buch „${esc(titel(m))}“, ${esc(datum(m.date))}, aufschlagen"><span>${esc(titel(m))}</span><i aria-hidden="true">${anlass(m).icon}</i></button>`;
}
const regal = (liste, neu) => { let j = ''; return liste.map(m => { const n = jahr(m) !== j; j = jahr(m); return `<span class="rg-fach">${n ? `<span class="rg-jahr">${esc(j)}</span>` : ''}${buch(m, neu)}</span>`; }).join(''); };
const polaroid = m => `<button type="button" class="alb-pola" data-mem="${esc(m.id)}"><img src="${esc(bild(m))}" alt=""><span>${esc(titel(m))}</span></button>`;
function paint() {
  $('pet-photo-btn').textContent = `📸 Foto für ${P.row?.name || 'das Kätzchen'}`;
  $('pet-album').innerHTML = `<div class="pet-log-head"><h3>Erinnerungen${alle.length ? ` <small>${alle.length}</small>` : ''}</h3>${alle.length ? '<button class="link" data-alb="alle" type="button">Regal öffnen</button>' : ''}</div>`
    + (alle.length ? `<div class="rg rg-eins">${regal(alle.slice(0, 12))}</div>`
      : `<p class="alb-leer">Schickt ${esc(P.row?.name || 'eurem Kätzchen')} ein Foto von eurem Treffen. ${esc(katze())} macht ein kleines Buch daraus, stellt es ins Regal und schreibt euch etwas Liebes dazu.</p>`);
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
let entwurf = null; // neues oder geändertes Erinnerungsstück im Formular
function zeige(html) { body.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }

let ansicht = 'regal';
function zeigeAlle() {
  entwurf = null;
  let monat = '';
  const fotos = () => alle.map(m => { const k = datum(m.date, { month: 'long', year: 'numeric' }), neu = k !== monat; monat = k; return (neu ? `<h3>${esc(k)}</h3>` : '') + polaroid(m); }).join('');
  zeige(`<h2>Unser Bücherregal</h2><p class="muted small">Testversion: Diese Fotos bleiben nur auf diesem Gerät.</p>
    ${!alle.length ? '<p class="alb-leer">Noch steht kein Buch im Regal.</p>' : `<div class="rg-wahl">${[['regal', '📚 Bücher'], ['fotos', '🖼️ Fotos']].map(([id, t]) => `<button type="button" class="chip${ansicht === id ? ' on' : ''}" data-alb="ansicht" data-id="${id}" aria-pressed="${ansicht === id}">${t}</button>`).join('')}</div>
    ${ansicht === 'fotos' ? `<div class="alb-grid">${fotos()}</div>` : `<div class="rg-kopf" aria-hidden="true">${P.row ? P.catSvg(P.row, 'happy', { size: 92 }) : ''}<span>Welches lesen wir?</span></div><div class="rg rg-gross">${regal(alle)}</div>`}`}
    <div class="row"><span class="grow"></span><button class="btn primary" data-alb="neu" type="button">📸 Foto schicken</button></div>`);
}
// wie: 'auf' schlägt das Buch auf, 'vor' und 'zurueck' blättern
function zeigeSeite(m, frisch, wie = 'auf') {
  entwurf = null;
  const i = alle.indexOf(m), a = anlass(m), p = P.row;
  zeige(`<div class="alb-nav"><button class="link" data-alb="alle" type="button">‹ Regal</button><span class="grow"></span>
      <button class="alb-pfeil" data-alb="geh" data-to="${i - 1}" data-wie="zurueck" type="button" aria-label="Neuere Erinnerung" ${i > 0 ? '' : 'disabled'}>‹</button><small>${i + 1} von ${alle.length}</small><button class="alb-pfeil" data-alb="geh" data-to="${i + 1}" data-wie="vor" type="button" aria-label="Ältere Erinnerung" ${i < alle.length - 1 ? '' : 'disabled'}>›</button></div>
    <div class="buch ${wie}" style="--c:${farbe(m)}"><div class="buch-deckel" aria-hidden="true">${wie === 'auf' ? `<i>${a.icon}</i><b>${esc(titel(m))}</b><small>${esc(jahr(m))}</small>` : ''}</div>
    <article class="alb-seite${frisch ? ' frisch' : ''}">
      <div class="alb-foto"><i class="alb-tape" aria-hidden="true"></i><img src="${esc(bild(m))}" alt="${esc(titel(m))}">
        ${a.deko.map((d, k) => `<span class="alb-deko d${k}" aria-hidden="true">${d}</span>`).join('')}</div>
      <h2>${esc(titel(m))}</h2>
      <p class="alb-wann">${a.icon} ${esc(datum(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${m.place && m.title ? ` · ${esc(m.place)}` : ''}</p>
      ${m.note && m.note.length > 90 ? `<blockquote>${esc(m.note)}</blockquote>` : ''}
      <div class="alb-brief"><p>${esc(m.text)}</p><div class="alb-sig"><span>${esc(katze())} 🐾</span>${p ? P.catSvg(p, 'happy', { size: 84 }) : ''}</div></div>
    </article></div>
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
  if (!neu) { wand(); return zeigeSeite(m, false, ''); }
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
    case 'geh': return zeigeSeite(alle[+b.dataset.to], false, b.dataset.wie);
    case 'ansicht': ansicht = b.dataset.id; return zeigeAlle();
    case 'aendern': entwurf = { ...m, url: bild(m) }; return zeigeFormular();
    case 'anders': {
      const text = erzaehle(m);
      try { await speicher.put({ ...m, text }); } catch { return toast('Das ging gerade nicht.'); }
      m.text = text; const p = body.querySelector('.alb-brief p'); if (p) { p.textContent = text; p.classList.remove('neu'); void p.offsetWidth; p.classList.add('neu'); }
      return;
    }
    case 'weg':
      if (!(await confirmBox(`„${titel(m)}“ aus dem Regal nehmen und löschen? Das Foto ist dann weg.`))) return;
      try { await speicher.del(m.id); } catch { return toast('Das ging gerade nicht.'); }
      alle = alle.filter(x => x !== m); URL.revokeObjectURL(bild(m)); urls.delete(m.id);
      paint(); wand(); zeigeAlle(); toast('Gelöscht');
  }
}
body.addEventListener('click', klick);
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

window.NPalbum = { paint, spruch, raum, vorschau };
paint(); wand(); if (state.tab === 'pet') P.paint();
speicher.all().then(r => { alle = r; sortiere(); paint(); wand(); }).catch(e => console.warn('album', e));
}
