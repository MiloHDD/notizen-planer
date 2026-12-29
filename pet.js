/* ---------- Haustier (die Tierarten stehen in arten.js) ---------- */
{
const { sb, state, $, esc, toast, errText, confirmBox } = window.NP;

/* ---------- Katalog (muss zu np_pet_item in der Datenbank passen) ---------- */
const ITEMS = [
  { id: 'milch', slot: 'snack', price: 6, icon: '🥛', name: 'Milch', note: '+ Laune' },
  { id: 'fisch', slot: 'snack', price: 10, icon: '🐟', name: 'Fisch-Snack', note: '++ Laune' },
  { id: 'torte', slot: 'snack', price: 20, icon: '🍰', name: 'Törtchen', note: '+++ Laune' },
  { id: 'blume', slot: 'hat', price: 40, icon: '🌸', name: 'Blume' },
  { id: 'schleife', slot: 'hat', price: 50, icon: '🎀', name: 'Schleife' },
  { id: 'muetze', slot: 'hat', price: 50, icon: '🎅', name: 'Weihnachtsmütze' },
  { id: 'zauberhut', slot: 'hat', price: 160, icon: '🔮', name: 'Zauberhut' },
  { id: 'krone', slot: 'hat', price: 300, icon: '👑', name: 'Krone' },
  { id: 'sonnenbrille', slot: 'eyes', price: 110, icon: '🕶️', name: 'Sonnenbrille' },
  { id: 'herzbrille', slot: 'eyes', price: 120, icon: '💖', name: 'Herzbrille' },
  { id: 'fliege', slot: 'neck', price: 50, icon: '🎩', name: 'Fliege' },
  { id: 'schal', slot: 'neck', price: 70, icon: '🧣', name: 'Schal' },
  { id: 'winter', slot: 'room', price: 130, icon: '❄️', name: 'Winterzimmer' },
  { id: 'garten', slot: 'room', price: 160, icon: '🌷', name: 'Garten' },
  { id: 'strand', slot: 'room', price: 190, icon: '🏖️', name: 'Strand' },
  // Deko für eure Fotos, passt in jedes Zimmer (gezeichnet in album.js). Das Bücherregal hat jeder, weggeräumt steht worn.regal auf 'aus'
  { id: 'kette', slot: 'deko', price: 120, icon: '💡', name: 'Lichterkette', note: 'Fotos zwischen Lämpchen' },
  { id: 'baum', slot: 'deko', price: 180, icon: '🌸', name: 'Erinnerungsbaum', note: 'Wächst mit jedem Foto' },
  { id: 'sterne', slot: 'deko', price: 220, icon: '⭐', name: 'Sternenhimmel', note: '24 Fotos werden ein Herz' },
];
// Münzwerte: [id, Name, Standard, Zusatz]. Standard muss zu np_pet_rate in der Datenbank passen, Geändertes steht in np_pet.rates
const RATES = [
  ['Einträge', [
    ['new', 'Neuer Eintrag', 1],
    ['done_notiz', c => `${c} abgeschlossen`, 0], ['done_todo', c => `${c} erledigt`, 3], ['done_date', c => `${c} erledigt`, 3],
    ['done_watch', 'Film oder Serie gesehen', 3], ['done_sonstiges', c => `${c} erledigt`, 3],
    ['day_max', 'Höchstens am Tag', 15, 'für alle Einträge zusammen'],
  ]],
  ['Kätzchen', [
    ['meal', 'Mahlzeit', 1, 'jede der drei am Tag'], ['pat', 'Streicheln', 1, 'einmal am Tag für jeden'],
    ['game', 'Spiel', 1, 'jedes Spiel einmal am Tag für jeden'], ['game_max', 'Spiele mit Münzen', 3, 'so viele verschiedene am Tag für jeden'], ['bath', 'Schaumbad', 1, 'einmal am Tag für jeden'],
    ['photo', 'Erinnerungsbuch', 1, 'das erste am Tag für jeden'], ['egg', 'Ei wärmen', 1, 'einmal am Tag, nur solange es ein Ei ist'],
  ]],
  ['Gemeinsam', [['both', 'Beide am selben Tag da', 3]]],
];
const STD = Object.fromEntries(RATES.flatMap(([, l]) => l.map(r => [r[0], r[2]])));
const rate = k => pet.row?.rates?.[k] ?? STD[k];
const muenzen = n => `${n} ${n === 1 ? 'Münze' : 'Münzen'}`;
const plus = n => n > 0 ? ` (+${muenzen(n)})` : '';
const rateName = ([id, name]) => typeof name === 'function' ? name(window.NP.catOf(id.slice(5)).label) : name;
const SLOTS = [['snack', 'Snacks'], ['hat', 'Kopf'], ['eyes', 'Brillen'], ['neck', 'Hals'], ['room', 'Zimmer'], ['deko', 'Deko']];
// Was ohne Kauf da ist
const FREI = { room: { id: 'nacht', slot: 'room', price: 0, icon: '🌙', name: 'Nachtzimmer', free: true }, deko: { id: 'regal', slot: 'deko', price: 0, icon: '📚', name: 'Bücherregal', note: 'Kostenlos dabei', free: true } };
const slotOf = id => [...ITEMS, ...Object.values(FREI)].find(i => i.id === id)?.slot;
const STAGES = [
  { id: 'egg', label: 'Ei', from: 0 },
  { id: 'baby', label: 'Baby', from: 2 },
  { id: 'kind', label: 'Kind', from: 9 },
  { id: 'gross', label: 'Groß', from: 29 },
];
const stageOf = days => [...STAGES].reverse().find(s => days >= s.from);

/* ---------- Zeichnen ---------- */
const INK = '#2a1a1d';
let clipN = 0;
// Erdbeersoße (läuft über die Kopfkante) und Keksboden, werden in den Körper geschnitten
const drip = y => `<path d="M0 0 H200 V${y} q-8 0 -10 8 q-2 10 -8 10 q-6 0 -6 -10 q-2 -8 -12 -8 q-8 0 -10 14 q-2 12 -9 12 q-7 0 -8 -12 q-2 -14 -12 -14 q-10 0 -12 8 q-2 8 -8 8 q-6 0 -8 -8 q-2 -8 -12 -8 q-10 0 -11 16 q-1 10 -8 10 q-7 0 -8 -10 q-1 -16 -12 -16 q-8 0 -9 6 q-2 8 -8 8 q-6 0 -7 -8 q-1 -6 -6 -6 H0Z" fill="#e8455a"/><path d="M150 ${y - 14} q6 -4 10 2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>`;
const crust = (y, h = 40) => `<rect x="0" y="${y}" width="200" height="${h}" fill="#d49a5c"/><path d="M0 ${y} H200" stroke="#b97a3e" stroke-width="3"/>` + Array.from({ length: 17 }, (_, k) => { const x = 30 + k * 9; return `<circle cx="${x}" cy="${y + 8 + (x * 7) % 13}" r="${1.5 + (x % 3) * 0.5}" fill="#a86a32" opacity=".7"/>`; }).join('');
function berry(x, y, s = 1, rot = 0) {
  const seeds = [[-5, -2], [4, -3], [0, 4], [-6, 6], [6, 5], [0, -8]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.3" ry="2" fill="#ffe680"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 16 C-14 8 -14 -8 -9 -11 C-4 -14 4 -14 9 -11 C14 -8 14 8 0 16Z" fill="#e8455a" stroke="#b52a40" stroke-width="2" stroke-linejoin="round"/>${seeds}<path d="M-8 -11 l3 -6 4 4 1 -6 3 6 4 -4 1 6z" fill="#5fb878" stroke="#3d8a55" stroke-width="1.5" stroke-linejoin="round"/></g>`;
}
const sparkle = (x, y, s = 1, c = '#ffc94a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${c}"/>`;
const moon = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M2 -9a9 9 0 1 0 7 15a7 7 0 1 1 -7 -15z" fill="#ffd34d"/>`;
const heartPath = 'M50 92C50 92 4 64 4 32 4 15 17 4 31 4c9 0 16 5 19 12 3-7 10-12 19-12 14 0 27 11 27 28 0 32-46 60-46 60z';

// Alle Arten aus arten.js. usePal wählt die, die gerade gezeichnet wird
const SPECIES = window.NParten({ INK, sparkle, berry, moon, drip, crust, heartPath, uid: () => 'pa' + (++clipN) });
const speciesOf = sp => SPECIES[sp] ? sp : 'mond';
const isCat = sp => !SPECIES[speciesOf(sp)].koerper;
let A, KB, KS, KL, KI, KF, KW, LINE;
function usePal(sp) { A = SPECIES[speciesOf(sp)]; ({ b: KB, s: KS, l: KL, i: KI, f: KF, w: KW } = A); LINE = A.linie || INK; }
usePal('mond');

// Außen (pet-look) folgt der Blick dem Finger, innen (pet-eyes) wird geblinzelt
const EYE = {
  gold: (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.1}" fill="#ffd34d" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.3}" ry="${r * 0.85}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.28}" fill="#fff"/>`,
  funkeln: (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.95}" ry="${r * 1.15}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.38}" fill="#fff"/><circle cx="${x - r * 0.35}" cy="${y + r * 0.45}" r="${r * 0.18}" fill="#fff"/>`,
  normal: (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.85}" ry="${r}" fill="${INK}"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.35}" fill="#fff"/>`,
};
const eyeBalls = (xs, cy, r) => `<g class="pet-look"><g class="pet-eyes">` + xs.map(x => (EYE[A.augen] || EYE.normal)(x, cy, r)).join('') + '</g></g>';
function eyes(cx, cy, gap, r, mood) {
  const xs = [cx - gap, cx + gap];
  if (mood === 'sleep') return xs.map(x => `<path d="M${x - r} ${cy} q${r} ${r * 0.9} ${2 * r} 0" stroke="${LINE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
  if (mood === 'sick') return xs.map(x => `<path d="M${x - r} ${cy} h${2 * r}" stroke="${LINE}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x - r * 0.8} ${cy} a${r * 0.8} ${r * 0.7} 0 0 0 ${r * 1.6} 0z" fill="${LINE}"/>`).join('');
  // Manche lachen immer mit den Augen (Sakura, Matcha-Mochi)
  if (mood === 'yawn' || mood === 'bliss' || (A.augen === 'zu' && (mood === 'happy' || mood === 'ok'))) return xs.map(x => `<path d="M${x - r} ${cy + r * 0.3} q${r} -${r * 0.9} ${2 * r} 0" stroke="${LINE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
  if (mood === 'wink') { const x = xs[1]; xs.length = 1; return eyeBalls(xs, cy, r) + `<path d="M${x - r} ${cy + r * 0.3} q${r} -${r * 0.9} ${2 * r} 0" stroke="${LINE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`; }
  let s = eyeBalls(xs, cy, r);
  if (mood === 'sad') s += xs.map((x, i) => `<path d="M${x - r} ${cy - r * 1.7} l${2 * r} ${(i ? 1 : -1) * r * 0.6}" transform="rotate(${i ? 0 : 0})" stroke="${LINE}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  return s;
}
function mouth(cx, cy, w, mood) {
  if (mood === 'open' || mood === 'yawn') return `<ellipse cx="${cx}" cy="${cy + w * 0.7}" rx="${w * 0.95}" ry="${w * 1.15}" fill="#b8323f"/><ellipse cx="${cx}" cy="${cy + w * 1.25}" rx="${w * 0.6}" ry="${w * 0.5}" fill="#ff8fa3"/>`;
  if (mood === 'chew') return `<path d="M${cx - w * 0.7} ${cy + w * 0.4} q${w * 0.35} ${w * 0.6} ${w * 0.7} 0 q${w * 0.35} ${w * 0.6} ${w * 0.7} 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (mood === 'lick') return `<path d="M${cx - w} ${cy} q${w} ${w} ${2 * w} 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/><path class="pet-tongue" d="M${cx} ${cy + w * 0.4} q${w * 0.1} ${w * 1.3} ${w * 0.6} ${w * 1.1} q${w * 0.6} -${w * 0.3} ${w * 0.2} -${w * 1.3}z" fill="#ff8fa3" stroke="#d8566d" stroke-width="1.5"/>`;
  if (mood === 'happy' || mood === 'bliss' || mood === 'wink') return `<path d="M${cx - w} ${cy} q${w} ${w * 1.5} ${2 * w} 0z" fill="#b8323f"/>`;
  if (mood === 'hungry') return `<ellipse cx="${cx}" cy="${cy + w * 0.4}" rx="${w * 0.45}" ry="${w * 0.6}" fill="#b8323f"/><path d="M${cx + w * 0.5} ${cy + w * 0.9} q${w * 0.3} ${w * 0.8} 0 ${w * 1.1} q-${w * 0.3} -${w * 0.3} 0 -${w * 1.1}z" fill="#9fd3ff"/>`;
  if (mood === 'sad' || mood === 'sick') return `<path d="M${cx - w} ${cy + w * 0.8} q${w} -${w} ${2 * w} 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (mood === 'sleep') return `<ellipse cx="${cx}" cy="${cy + w * 0.3}" rx="${w * 0.35}" ry="${w * 0.3}" fill="#b8323f"/>`;
  if (A.nase) return `<path d="M${cx - w} ${cy + 1} q${w / 2} ${w * 0.6} ${w} 0 q${w / 2} ${w * 0.6} ${w} 0" stroke="${LINE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<path d="M${cx - w} ${cy} q${w} ${w} ${2 * w} 0" stroke="${LINE}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function face(cx, cy, s, mood) {
  let f = eyes(cx, cy, 14 * s, 7 * s, mood);
  f += '<g class="pet-cheeks">' + [cx - 24 * s, cx + 24 * s].map(x => `<ellipse cx="${x}" cy="${cy + 11 * s}" rx="${6 * s}" ry="${3.6 * s}" fill="${A.blush || '#ff9aa8'}" opacity="${mood === 'sick' ? 0.3 : 0.75}"/>`).join('') + '</g>';
  if (A.nase) f += `<path d="M${cx - 2.5 * s} ${cy + 6.5 * s} h${5 * s} l-${2.5 * s} ${2.5 * s}z" fill="#ff8a9b"/>`;
  f += `<g class="pet-mouth">${mouth(cx, cy + 10 * s, 6 * s, mood)}</g>`;
  if (mood === 'sad') f += `<path d="M${cx - 16 * s} ${cy + 8 * s} q-3 6 0 9 q3 -3 0 -9z" fill="#7fc4ff"/>`;
  return f;
}
const whisk = (cx, cy, s) => [-1, 1].flatMap(d => [-1, 1].map(k => `<path d="M${cx + d * 20 * s} ${cy} l${d * 14 * s} ${k * 4 * s}" stroke="${KW}" stroke-width="2" stroke-linecap="round"/>`)).join('');

const GEO = {
  baby: { cx: 100, cy: 136, rx: 40, ry: 38, ear: 16, fy: 128, s: 0.9, wy: 138, my: 108, ms: 0.8, feet: 174, fr: 9,
    tail: 'M134 160 q30 -4 26 -34', tw: 13 },
  kind: { cx: 100, cy: 124, rx: 46, ry: 54, ear: 22, fy: 110, s: 1.05, wy: 122, my: 86, ms: 1, feet: 180, fr: 11,
    tail: 'M140 166 q40 -6 32 -56 q-2 -10 6 -14', tw: 14 },
  gross: { cx: 100, cy: 124, rx: 52, ry: 60, ear: 26, fy: 106, s: 1.15, wy: 120, my: 80, ms: 1.3, feet: 186, fr: 13,
    tail: 'M144 170 q50 -6 40 -70 q-2 -14 8 -18', tw: 16 },
};
// Maße einer Größe, Arten mit anderer Form überschreiben sie. top = Hutrand
function geoOf(stage, sp) {
  const st = GEO[stage] ? stage : 'baby', g = { ...GEO[st], ...SPECIES[speciesOf(sp)].geo?.[st] };
  return { ...g, st, top: g.top ?? g.cy - g.ry };
}
function catBody(g) {
  const { cx, cy, rx, ry, ear } = g;
  const tail = `<path d="${g.tail}" stroke="${KS}" stroke-width="${g.tw}" fill="none" stroke-linecap="round"/><path d="${g.tail}" stroke="${A.t || KB}" stroke-width="${g.tw / 2}" fill="none" stroke-linecap="round"/>`;
  const ears = [-1, 1].map(d => `<g class="pet-ear ${d < 0 ? 'l' : 'r'}"><path d="M${cx + d * rx * 0.75} ${cy - ry * 0.55} L${cx + d * rx * 0.7} ${cy - ry - ear} L${cx + d * rx * 0.15} ${cy - ry * 0.85}Z" fill="${KB}" stroke="${KS}" stroke-width="4" stroke-linejoin="round"/><path d="M${cx + d * rx * 0.62} ${cy - ry * 0.7} L${cx + d * rx * 0.62} ${cy - ry - ear * 0.6} L${cx + d * rx * 0.3} ${cy - ry * 0.85}Z" fill="${KI}"/></g>`).join('');
  const id = 'pc' + (++clipN), form = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`;
  const body = (A.def?.(id + 'v') || '') + `${form} fill="${A.def ? `url(#${id}v)` : KB}"/>`, line = `${form} fill="none" stroke="${KS}" stroke-width="4"/>`;
  const belly = KL ? `<ellipse cx="${cx}" cy="${cy + ry * 0.45}" rx="${rx * 0.55}" ry="${ry * 0.42}" fill="${KL}"/>` : '', muster = A.innen?.(g) || '';
  // Bauch über das Muster, nur das Herz vom Milchkaffee liegt obenauf
  const inside = muster ? `<clipPath id="${id}">${form}/></clipPath><g clip-path="url(#${id})">${A.bauchUnten ? belly + muster : muster + belly}</g>` : belly;
  return `<g class="pet-tail">${tail}</g>` + ears + body + inside + line;
}

/* Zubehör */
function wearHat(id, g) {
  const { cx, s, top } = g;
  if (id === 'muetze') return `<path d="M${cx - 30 * s} ${top + 6 * s} C${cx - 24 * s} ${top - 30 * s} ${cx + 10 * s} ${top - 44 * s} ${cx + 42 * s} ${top - 22 * s} C${cx + 22 * s} ${top - 22 * s} ${cx + 22 * s} ${top - 4 * s} ${cx + 30 * s} ${top + 6 * s}Z" fill="#e2483d" stroke="#a8322b" stroke-width="3" stroke-linejoin="round"/><rect x="${cx - 34 * s}" y="${top - 2 * s}" width="${68 * s}" height="${13 * s}" rx="${6.5 * s}" fill="#fff" stroke="#e5d6d6" stroke-width="2"/><circle cx="${cx + 44 * s}" cy="${top - 22 * s}" r="${8 * s}" fill="#fff" stroke="#e5d6d6" stroke-width="2"/>`;
  if (id === 'krone') return `<path d="M${cx - 26 * s} ${top + 6 * s} L${cx - 30 * s} ${top - 22 * s} L${cx - 14 * s} ${top - 8 * s} L${cx} ${top - 30 * s} L${cx + 14 * s} ${top - 8 * s} L${cx + 30 * s} ${top - 22 * s} L${cx + 26 * s} ${top + 6 * s}Z" fill="#ffd34d" stroke="#d99a1f" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx}" cy="${top - 4 * s}" r="${4.5 * s}" fill="#e2483d"/><circle cx="${cx - 18 * s}" cy="${top - 1 * s}" r="${3 * s}" fill="#4fb0ff"/><circle cx="${cx + 18 * s}" cy="${top - 1 * s}" r="${3 * s}" fill="#4fb0ff"/>`;
  if (id === 'zauberhut') return `<ellipse cx="${cx}" cy="${top + 4 * s}" rx="${38 * s}" ry="${8 * s}" fill="#3f3a8a"/><path d="M${cx - 24 * s} ${top + 4 * s} L${cx + 8 * s} ${top - 50 * s} L${cx + 24 * s} ${top + 4 * s}Z" fill="#4b44a6" stroke="#2c2770" stroke-width="3" stroke-linejoin="round"/>` + sparkle(cx + 2 * s, top - 18 * s, 0.8 * s) + sparkle(cx - 10 * s, top - 2 * s, 0.5 * s, '#fff');
  if (id === 'schleife') { const x = cx + (g.sx ?? g.rx * 0.45), y = top + 10 * s + (g.sy || 0); return `<g transform="translate(${x} ${y}) rotate(-15) scale(${s})"><path d="M0 0 l-16 -11 v22z M0 0 l16 -11 v22z" fill="#ff6b8a" stroke="#e04a6a" stroke-width="2" stroke-linejoin="round"/><circle r="5.5" fill="#e04a6a"/></g>`; }
  if (id === 'blume') { const x = cx - (g.sx ?? g.rx * 0.5), y = top + 10 * s + (g.sy || 0); return `<g transform="translate(${x} ${y}) scale(${s})">` + [0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return `<circle cx="${(9 * Math.cos(a)).toFixed(1)}" cy="${(9 * Math.sin(a)).toFixed(1)}" r="7" fill="#ffd3e1" stroke="#f2a3bf" stroke-width="1.5"/>`; }).join('') + '<circle r="5.5" fill="#ffc94a"/></g>'; }
  return '';
}
function wearEyes(id, g) {
  const s = g.s, y = g.fy, xs = [g.cx - 14 * s, g.cx + 14 * s];
  if (id === 'sonnenbrille') return xs.map(x => `<rect x="${x - 11 * s}" y="${y - 8 * s}" width="${22 * s}" height="${15 * s}" rx="${6 * s}" fill="#1f1a2e"/><path d="M${x - 6 * s} ${y - 4 * s} l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('') + `<path d="M${xs[0] + 11 * s} ${y - 2 * s} h${6 * s}" stroke="#1f1a2e" stroke-width="3"/>`;
  if (id === 'herzbrille') return xs.map(x => `<path transform="translate(${x - 12 * s} ${y - 11 * s}) scale(${0.24 * s})" d="${heartPath}" fill="#ff4f7b" stroke="#c9284f" stroke-width="8" opacity=".95"/>`).join('') + `<path d="M${xs[0] + 11 * s} ${y - 3 * s} h${6 * s}" stroke="#c9284f" stroke-width="3"/>`;
  return '';
}
function wearNeck(id, g) {
  const s = g.s, y = g.fy + 25 * s, cx = g.cx, w = g.nw ?? g.rx * 0.78;
  if (id === 'schal') return `<path d="M${cx - w} ${y - 4} Q${cx} ${y + 12 * s} ${cx + w} ${y - 4} L${cx + w} ${y + 7 * s} Q${cx} ${y + 22 * s} ${cx - w} ${y + 7 * s}Z" fill="#e2483d" stroke="#a8322b" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx + w * 0.45} ${y + 8 * s} l${4 * s} ${22 * s} l${11 * s} -${3 * s} l-${5 * s} -${20 * s}z" fill="#e2483d" stroke="#a8322b" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx - w * 0.5} ${y + 4 * s} l${6 * s} ${2 * s} M${cx} ${y + 8 * s} l${6 * s} 0" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  if (id === 'fliege') return `<g transform="translate(${cx} ${y + 4 * s}) scale(${s})"><path d="M0 0 l-15 -9 v18z M0 0 l15 -9 v18z" fill="#2a1a1d" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><circle r="4.5" fill="#e2483d"/></g>`;
  return '';
}

const EGG = 'M100 38C134 38 154 92 154 124C154 158 130 176 100 176C70 176 46 158 46 124C46 92 66 38 100 38Z';
const shadow = w => `<ellipse cx="100" cy="184" rx="${w}" ry="7" fill="#000" opacity=".12"/>`;
function eggSvg(p, mood) {
  const cold = mood === 'sad' || mood === 'sick', rand = A.eiRand || KS;
  let cracks = '';
  if (p.care_days >= 1) cracks = `<path d="M72 92 l10 8 -6 8 10 6" stroke="${A.eiRand || A.linie ? '#fff' : KS}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const frost = cold ? `<g opacity=".9"><path d="M118 70 v24 M106 82 h24 M110 74 l16 16 M126 74 l-16 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>` : '';
  const id = 'pe' + (++clipN);
  return shadow(44) + `<g class="pet-egg"><path d="${EGG}" fill="${cold ? '#c9d6f2' : A.egg}"/><clipPath id="${id}"><path d="${EGG}"/></clipPath><g clip-path="url(#${id})">${A.ei()}</g><path d="${EGG}" fill="none" stroke="${rand}" stroke-width="4"/>`
    + `<path d="M76 70c-8 10-12 22-12 32" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>` + cracks + frost + '</g>';
}
const ZIG = 'M46 118 L58 108 L70 120 L82 106 L94 120 L106 106 L118 120 L130 106 L142 120 L154 110';
function hatchSvg(sp) {
  usePal(sp);
  const g = { ...geoOf('baby', sp), cx: 100, cy: 94, rx: 28, ry: 28, top: 66, s: 0.72, my: 76, ms: 0.8, st: 'baby', worn: {}, mood: 'happy' }, id = 'ph' + (++clipN), rand = A.eiRand || KS;
  const kopf = () => `<path d="M78 82 L76 56 L94 70Z M122 82 L124 56 L106 70Z" fill="${KB}" stroke="${KS}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="100" cy="94" r="28" fill="${KB}"/><clipPath id="${id}k"><circle cx="100" cy="94" r="28"/></clipPath><g clip-path="url(#${id}k)">${A.innen?.(g) || ''}</g><circle cx="100" cy="94" r="28" fill="none" stroke="${KS}" stroke-width="4"/>`;
  const head = (A.kopf || kopf)() + face(...(A.kopfGesicht || [100, 98, 0.8]), 'happy') + (A.koerper ? '' : A.oben?.(g) || '');
  const unten = `${ZIG} C156 150 132 176 100 176 C68 176 44 152 46 118Z`;
  const bottom = `<path d="${unten}" fill="${A.egg}"/><clipPath id="${id}"><path d="${unten}"/></clipPath><g clip-path="url(#${id})">${A.ei(true)}</g><path d="${unten}" fill="none" stroke="${rand}" stroke-width="4" stroke-linejoin="round"/>`;
  const cap = `<g transform="rotate(-18 100 60) translate(0 -14)"><path d="M70 64 L80 52 L90 62 L100 50 L110 62 L120 52 L130 64 C128 40 116 28 100 28 C84 28 72 40 70 64Z" fill="${A.egg}" stroke="${rand}" stroke-width="4" stroke-linejoin="round"/></g>`;
  return shadow(48) + head + bottom + cap + sparkle(36, 70) + sparkle(166, 82) + sparkle(150, 40);
}
// Matschflecken: feste Plätze je Größe (Augen und Wannenrand bleiben frei), Reihenfolge = zuerst sichtbar
const DIRT_MAX = 11;
const dirtCache = {};
function dirtSpots(stage, sp = pet.row?.species) {
  const key = stage + speciesOf(sp);
  if (dirtCache[key]) return dirtCache[key];
  // dz: wo Flecken hindürfen, wenn der Körper keine Ellipse ist. Auf kleinen Flächen werden sie kleiner
  const g = geoOf(stage, sp), z = { cx: g.cx, cy: g.cy, rx: g.rx, ry: g.ry, bis: 152, ...g.dz }, k = Math.min(1, Math.sqrt(z.rx * z.ry / 1520)), out = [];
  const ohren = isCat(sp) ? 2 : 0;
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
  for (let t = 0; t < 2000 && out.length < DIRT_MAX - ohren; t++) {
    const a = rnd(0, Math.PI * 2), q = Math.sqrt(rnd(0.05, 0.72)), x = z.cx + Math.cos(a) * z.rx * q, y = z.cy + Math.sin(a) * z.ry * q, r = rnd(5.5, 8) * k;
    if (y > z.bis || [-1, 1].some(d => Math.hypot(x - g.cx - d * 14 * g.s, y - g.fy) < 12) || out.some(o => Math.hypot(o.x - x, o.y - y) < 13 * k)) continue;
    out.push({ x, y, r });
  }
  if (ohren) for (const d of [-1, 1]) out.push({ x: g.cx + d * g.rx * 0.62, y: g.cy - g.ry * 0.98, r: 5 });
  return (dirtCache[key] = out);
}
const dirtBlob = (o, i) => `<g data-s="${i}" fill="#7a4e2d" stroke="#5b371d" stroke-width="1"><ellipse cx="${o.x.toFixed(1)}" cy="${o.y.toFixed(1)}" rx="${(o.r * 1.15).toFixed(1)}" ry="${o.r.toFixed(1)}"/><circle cx="${(o.x + o.r).toFixed(1)}" cy="${(o.y + o.r * 0.8).toFixed(1)}" r="${(o.r * 0.4).toFixed(1)}"/></g>`;
const dirtCount = clean => clean >= 60 ? 0 : clean >= 40 ? 2 : clean >= 20 ? 5 : clean > 0 ? 8 : DIRT_MAX;
function catSvg(p, mood, { size = 200, cls = '', dirt = 0 } = {}) {
  usePal(p.species);
  const st = stageOf(p.care_days).id;
  let inner;
  if (st === 'egg') inner = eggSvg(p, mood);
  else {
    const worn = p.worn || {}, g = { ...geoOf(st, p.species), worn, mood };
    const paw = d => `<ellipse class="pet-paw ${d < 0 ? 'l' : 'r'}" cx="${100 + d * g.fr * 1.6}" cy="${g.feet}" rx="${g.fr}" ry="${g.fr * 0.55}" fill="${KF}"/>`;
    const body = A.koerper ? A.koerper(g) : catBody(g) + (A.ohnePfoten ? '' : paw(-1) + paw(1));
    const [px, py] = g.pf || [g.cx + g.rx * 0.35, g.cy - g.ry * 0.62];
    const sick = mood === 'sick' ? `<g transform="translate(${px} ${py}) rotate(30)"><rect x="-13" y="-5" width="26" height="10" rx="5" fill="#ffd7b5" stroke="#d9a77d" stroke-width="1.5"/><path d="M-3 -2v4M3 -2v4" stroke="#d9a77d" stroke-width="1.5"/></g>` : '';
    inner = shadow(g.rx + 4) + (A.hinten?.(g) || '') + `<g class="pet-body${A.schwebt ? ' schwebt' : ''}">` + body + dirtSpots(st, p.species).slice(0, dirt).map(dirtBlob).join('') + face(g.cx, g.fy, g.s, mood)
      + (A.koerper ? '' : whisk(g.cx, g.wy, g.s)) + (A.oben?.(g) || '') + sick + (A.vorn?.(g) || '') + wearNeck(worn.neck, g) + wearEyes(worn.eyes, g) + wearHat(worn.hat, g) + '</g>';
  }
  return `<svg class="pet-svg ${cls} mood-${mood}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}

/* ---------- Zustand ---------- */
const pet = { row: null, channel: null, busy: false, wakeUntil: 0, until: 0, nextAt: 0, fresh: true, act: '', lastStage: null, shopSlot: 'snack', ready: false };
const myTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Berlin'; } catch { return 'Europe/Berlin'; } };
// Testversion (/vorschau/): Essen, Sauberkeit, Spielen, Rekorde und die Uhr zum Vorspulen liegen nur auf diesem Gerät
const TEST = document.documentElement.dataset.test === '1';
const now = () => Date.now() + (TEST ? (window.NP.store.get('petTest3', null)?.shift || 0) * 36e5 : 0);
function localParts(tz) {
  try {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(now()));
    const g = t => f.find(x => x.type === t).value;
    return { day: `${g('year')}-${g('month')}-${g('day')}`, hour: +g('hour') };
  } catch { const d = new Date(now()); return { day: d.toISOString().slice(0, 10), hour: d.getHours() }; }
}
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const CLEAN_H = 72, FUN_H = 36, NEED = 40; // Stunden von 100 auf 0; unter NEED meldet sich das Kätzchen
const TEST_KEYS = ['coins', 'happy', 'happy_at', 'owned', 'worn', 'log', 'pats', 'games', 'clean', 'clean_at', 'fun', 'fun_at', 'meals', 'last_fed_day', 'last_fed_by', 'last_fed_at'];
function testState(change) {
  const { store } = window.NP;
  let n = store.get('petTest3', null);
  if (!n) { n = { shift: 0, meals: {}, games: {} }; for (const k of TEST_KEYS) if (pet.row[k] !== undefined) n[k] = pet.row[k]; store.set('petTest3', n); }
  if (change) { n = { ...n, ...change }; store.set('petTest3', n); }
  return n;
}
const view = () => TEST && pet.row ? { ...pet.row, ...testState() } : pet.row;
function needs(p = view()) {
  const lvl = (v, at, h) => v == null ? 100 : Math.max(0, Math.min(100, Math.round(v - Math.max(0, now() - new Date(at).getTime()) / 36e5 / h * 100)));
  return { clean: lvl(p.clean, p.clean_at, CLEAN_H), fun: lvl(p.fun, p.fun_at, FUN_H) };
}
// Mahlzeiten: wie np_pet_meal in der Datenbank. Vor 7 Uhr zählt noch das Abendessen vom Vortag
const MEALS = [{ id: 'm', from: 7, icon: '🥐', name: 'Frühstück' }, { id: 'n', from: 12, icon: '🍲', name: 'Mittagessen' }, { id: 'a', from: 18, icon: '🍝', name: 'Abendessen' }];
function mealNow(day, hour) {
  if (hour < MEALS[0].from) return { mday: new Date((dayNum(day) - 1) * 864e5).toISOString().slice(0, 10), meal: MEALS[2] };
  return { mday: day, meal: [...MEALS].reverse().find(m => hour >= m.from) };
}
function status(p = view()) {
  const { day, hour } = localParts(p.tz);
  const { mday, meal } = mealNow(day, hour);
  const unfed = p.last_fed_day ? Math.max(0, dayNum(mday) - dayNum(p.last_fed_day)) : 1; // Tage ganz ohne Futter
  const eaten = p.meals?.day === mday ? p.meals : {};
  // Ein Ei wird nur einmal am Tag gewärmt
  const fed = p.care_days < 2 || !p.meals ? unfed === 0 : !!eaten[meal.id];
  const mins = (now() - new Date(p.happy_at).getTime()) / 60000;
  let happy = Math.max(0, Math.min(100, p.happy - Math.floor(mins / 40) - Math.max(0, unfed - 1) * 15));
  const egg = p.care_days < 2, { clean, fun } = egg ? { clean: 100, fun: 100 } : needs(p);
  const dirty = clean < NEED, bored = fun < NEED;
  // Schmutzig oder gelangweilt: richtig glücklich geht dann nicht
  happy = Math.min(happy, dirty && bored ? 40 : dirty || bored ? 60 : 100);
  const night = (hour >= 22 || hour < 7) && Date.now() > pet.wakeUntil;
  let mood = unfed >= 3 ? 'sick' : unfed >= 2 || happy < 25 ? 'sad' : !fed ? 'hungry' : happy >= 70 ? 'happy' : 'ok';
  if ((!clean || !fun) && mood !== 'sick') mood = 'sad'; // ganz vergessen
  if (night && mood !== 'sick') mood = 'sleep';
  const stage = stageOf(p.care_days), next = STAGES[STAGES.indexOf(stage) + 1];
  return { day, hour, unfed, happy, mood, night, stage, next, clean, fun, dirty, bored, dirt: egg ? 0 : dirtCount(clean), fed, meal, eaten };
}
const petName = p => p.name || (p.care_days < 2 ? 'Euer Ei' : `Euer ${isCat(p.species) ? 'Kätzchen' : 'Tierchen'}`);
const memberName = id => state.members.find(m => m.user_id === id)?.display_name || 'jemand';

const { T: TXT, aus, spruch } = window.NPsprueche;
const partner = () => state.members.find(m => m.user_id !== state.user.id)?.display_name || '';
const names = (x = {}) => ({ i: memberName(state.user.id), o: partner(), ...x });
// need = Zustand hat sich gerade geändert: dann zuerst sagen, was fehlt
function nextLine(st, need) {
  const p = view(), next = MEALS[(MEALS.indexOf(st.meal) + 1) % 3];
  return spruch({
    st, p, need, next: next.name, nextIn: (next.from - st.hour + 24) % 24, now: new Date(now()), day: st.day, me: memberName(state.user.id), other: partner(), entries: state.entries,
    fedByMe: p.last_fed_by === state.user.id, justFed: !!p.last_fed_at && now() - new Date(p.last_fed_at) < 3 * 3600e3,
  });
}
/* Rhythmus: ein Spruch, genug Zeit zum Lesen, dann Pause. Niemand redet dazwischen, nur Antworten auf euch dürfen sofort kommen */
const PAUSE = 11000, PAUSE_SLEEP = 20000;
const readMs = t => Math.max(4500, Math.min(9000, 2500 + t.length * 75));
function say(t, hold = 0, answer = true) {
  const el = $('pet-say');
  pet.until = Date.now() + Math.max(hold, readMs(t));
  pet.nextAt = pet.until + PAUSE;
  el.classList.remove('still');
  if (el.textContent === t) return;
  el.setAttribute('aria-live', answer ? 'polite' : 'off'); // nur Antworten vorlesen lassen, nicht jeden Spruch
  el.textContent = t; replay(el, 'neu');
}
function hush() { pet.until = 0; pet.nextAt = Date.now() + PAUSE; $('pet-say').classList.add('still'); }
const talking = () => Date.now() < pet.until;
// Von allein reden. Passt der Spruch zu einem Bedürfnis, zeigt es das auch (Bauch knurrt, Fliege, Wollknäuel)
function chat(st, need) {
  // Ab und zu denkt es an eure Fotos, aber nur wenn ihm gerade nichts fehlt
  const gut = !need && st.fed && !st.dirty && !st.bored && ['happy', 'ok'].includes(st.mood);
  const album = gut && Math.random() < 0.2 && window.NPalbum?.spruch();
  if (album) { pet.act = ''; return say(album, 0, false); }
  const { text, art } = nextLine(st, need);
  say(text, 0, false);
  if (st.mood === 'sleep') pet.nextAt = pet.until + PAUSE_SLEEP;
  pet.act = art;
}
// Beim Reinkommen und sobald sich etwas ändert (hungrig, schmutzig, gelangweilt …) sagt es das zuerst
function checkNeed(st) {
  const key = [st.mood, st.fed, st.dirty, st.bored, st.happy < 50, st.stage.id].join();
  if (!pet.fresh && pet.lineKey === key) return;
  const fresh = pet.fresh; pet.lineKey = key; pet.fresh = false;
  if (meal.on || (talking() && !fresh)) return;
  const ok = st.fed && !st.dirty && !st.bored && st.happy >= 50 && !['sleep', 'sick', 'sad'].includes(st.mood) && st.stage.id !== 'egg';
  if (fresh && ok) say(aus(TXT.komm, names()), 0, false); else chat(st, true);
}
const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

/* ---------- Laden & Live-Updates ---------- */
// Nur Testversion: spielt die Datenbank-Funktionen auf diesem Gerät nach, das echte Kätzchen bleibt unberührt
const TEST_RPC = {
  np_pet_feed(p, st) {
    if (st.fed) throw new Error('pet_already_fed');
    const { mday, meal } = mealNow(st.day, st.hour);
    return [{ last_fed_day: mday, last_fed_by: state.user.id, last_fed_at: new Date(now()).toISOString(), meals: { ...st.eaten, day: mday, [meal.id]: state.user.id } }, 4, rate('meal'), `hat ${meal.name} serviert${plus(rate('meal'))}`];
  },
  np_pet_pat(p, st) {
    const first = p.pats?.[state.user.id] !== st.day;
    return [{ pats: { ...p.pats, [state.user.id]: st.day } }, 3, first ? rate('pat') : 0, first && `hat gestreichelt${plus(rate('pat'))}`];
  },
  np_pet_buy(p, st, { p_item }) {
    const it = ITEMS.find(i => i.id === p_item), snack = it.slot === 'snack';
    if (!snack && p.owned?.includes(p_item)) throw new Error('pet_owned');
    if (p.coins < it.price) throw new Error('pet_coins');
    return [snack ? {} : { owned: [...(p.owned || []), p_item], worn: { ...p.worn, [it.slot]: p_item } }, { milch: 3, fisch: 5, torte: 9 }[p_item] || 0, -it.price, snack ? 'hat einen Snack spendiert' : 'hat etwas im Shop gekauft'];
  },
  np_pet_wear(p, st, { p_item, p_on }) {
    const worn = { ...p.worn }, slot = slotOf(p_item);
    if (p_item === 'regal') { if (p_on) delete worn.regal; else worn.regal = 'aus'; }
    else if (p_on) worn[slot] = p_item; else delete worn[slot];
    return [{ worn }, 0, 0, ''];
  },
  np_pet_photo(p, st) {
    const mine = p.games?.[state.user.id] || {}, first = mine.foto?.day !== st.day;
    return [{ games: { ...p.games, [state.user.id]: { ...mine, foto: { day: st.day } } } }, first ? 8 : 2, first ? rate('photo') : 0, `hat eine Erinnerung gebracht${first ? plus(rate('photo')) : ''}`];
  },
  np_pet_play(p, st, { p_game, p_score }) {
    const mine = p.games?.[state.user.id] || {}, old = mine[p_game], bath = p_game === 'bad', at = new Date(now()).toISOString(), first = old?.day !== st.day;
    const played = Object.entries(mine).filter(([k, v]) => k !== 'bad' && k !== 'foto' && v.day === st.day).length;
    const n = !first ? 0 : bath ? rate('bath') : played < rate('game_max') ? rate('game') : 0;
    const best = bath ? null : old?.best == null ? p_score : Math.max(old.best, p_score);
    return [{ games: { ...p.games, [state.user.id]: { ...mine, [p_game]: { best, day: st.day } } }, ...(bath ? { clean: 100, clean_at: at } : { fun: Math.min(100, st.fun + 50), fun_at: at }) },
      first ? 6 : 2, n, first && (bath ? 'hat gebadet: alles wieder sauber' : 'hat gespielt') + plus(n)];
  },
};
function testRpc(fn, args) {
  const p = view(), [change, joy, coins, txt] = TEST_RPC[fn](p, status(), args), at = new Date(now()).toISOString();
  const cur = Math.max(0, p.happy - Math.floor((now() - new Date(p.happy_at)) / 24e5));
  testState({ ...change, coins: p.coins + coins, happy: Math.min(100, cur + joy), happy_at: at, ...(txt ? { log: [{ at, txt: `${memberName(state.user.id)} ${txt}` }, ...(p.log || [])].slice(0, 20) } : {}) });
  return view();
}
async function rpc(fn, args) {
  if (TEST && TEST_RPC[fn] && pet.row.care_days >= 2) return testRpc(fn, args);
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw error;
  return data;
}
const PET_ERR = { pet_already_fed: 'Diese Mahlzeit gab es schon. Bis zur nächsten!', pet_coins: 'Dafür reichen die Münzen noch nicht.', pet_owned: 'Das habt ihr schon.', pet_egg: 'Snacks gibt es erst, wenn das Kätzchen geschlüpft ist.', pet_bad_name: 'Der Name darf 1 bis 16 Zeichen haben.', pet_bad_msg: 'Die Botschaft darf bis zu 140 Zeichen haben.', pet_bad_species: 'Dieses Tier gibt es nicht.', pet_bad_rate: 'Bitte nur ganze Zahlen eintragen, höchstens 99 (am Tag höchstens 999).' };
const petErr = e => { const m = String(e?.message || ''); const k = Object.keys(PET_ERR).find(k => m.includes(k)); return k ? PET_ERR[k] : errText(e); };

function setRow(r) {
  if (!r) return;
  if (!r.shift && r.shift !== 0) pet.row = r; // r mit shift = Teststand, die echte Zeile bleibt
  window.NPsprueche.tier({ katze: isCat(pet.row.species), kuchen: SPECIES[speciesOf(pet.row.species)].gruppe === 'Cheesecake-Katzen' });
  const st = status();
  // Schlüpfen / Wachsen einmal pro Gerät feiern
  const key = 'petStage_' + r.space_id, seen = window.NP.store.get(key, '');
  if (seen && seen !== st.stage.id) celebrate(seen, st.stage.id);
  window.NP.store.set(key, st.stage.id);
  paint();
}
async function load() {
  if (!state.me) return;
  try { setRow(await rpc('np_pet_visit', { p_tz: myTz() })); } catch (e) { console.warn('pet', e); return; }
  if (pet.channel) sb.removeChannel(pet.channel);
  pet.channel = sb.channel('np-pet-' + state.me.space_id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'np_pet', filter: 'space_id=eq.' + state.me.space_id }, ev => {
      if (ev.new && ev.new.space_id) setRow({ ...pet.row, ...ev.new });
    }).subscribe();
  pet.ready = true;
}
document.addEventListener('np:ready', load);
if (state.me) load(); // App war schneller fertig als dieses Skript
document.addEventListener('visibilitychange', () => { if (!document.hidden && state.me) load(); });
setInterval(() => { if (pet.row && !document.hidden) paint(); }, 60000);

/* ---------- Anzeige ---------- */
function tabHtml() {
  const label = pet.row ? esc(petName(pet.row).replace(/^Euer /, '')) : 'Kätzchen';
  const st = pet.row && status();
  const alert = st && (!st.fed || st.dirty || st.bored || (pet.row.msg && !pet.row.msg_read && pet.row.msg_from !== state.user.id));
  const ico = `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 12c-3.3 0-7 2.6-7 6.1C5 20 6.4 21 8.2 21c1.6 0 2.4-.8 3.8-.8s2.2.8 3.8.8c1.8 0 3.2-1 3.2-2.9C19 14.6 15.3 12 12 12ZM5.5 11.5a2.2 2.6 0 1 0 0-.1Zm13 0a2.2 2.6 0 1 0 0-.1ZM9 7.5a2.2 2.7 0 1 0 0-.1Zm6 0a2.2 2.7 0 1 0 0-.1Z"/></svg>`;
  return `<button class="tab" role="tab" type="button" data-cat="pet" style="--c:var(--pet)" aria-selected="${state.tab === 'pet'}">${ico}<span class="lbl">${label}</span><span class="short">${label}</span>${alert ? '<span class="n">!</span>' : ''}</button>`;
}

function bnavHtml() {
  if (!pet.row) return '';
  const p = pet.row, st = status();
  const unread = p.msg && !p.msg_read && p.msg_from !== state.user.id;
  const badge = unread ? '💌' : st.mood === 'sleep' ? '💤' : !st.fed ? (st.stage.id === 'egg' ? '🔥' : '🍽️') : st.dirty ? '🧼' : st.bored ? '🧶' : '';
  return `<span class="pet-circle">${catSvg(p, st.mood, { size: 62, dirt: st.dirt })}</span>${badge ? `<span class="pet-badge">${badge}</span>` : ''}<span>${esc(petName(p).replace(/^Euer /, ''))}</span>`;
}
function paintBuddy(st) {
  const b = $('pet-buddy'); if (!b) return;
  b.hidden = false;
  const p = pet.row;
  const unread = p.msg && !p.msg_read && p.msg_from !== state.user.id;
  const badge = unread ? '💌' : st.mood === 'sleep' ? '💤' : st.stage.id === 'egg' && !st.fed ? '🔥' : !st.fed ? '🍽️' : st.dirty ? '🧼' : st.bored ? '🧶' : st.mood === 'happy' ? '💜' : '';
  b.innerHTML = catSvg(p, st.mood, { size: 44, dirt: st.dirt }) + (badge ? `<span class="pet-badge">${badge}</span>` : '');
  b.setAttribute('aria-label', `${petName(p)} öffnen`);
}
function bar(v, cls) { return `<span class="pet-bar ${cls}"><span style="width:${Math.round(v)}%"></span></span>`; }

function paint() {
  if (!pet.row) return;
  const p = view(), st = status();
  paintBuddy(st);
  window.NP.renderBnav?.();
  const t = document.querySelector('.tab[data-cat=pet]');
  if (t) t.outerHTML = tabHtml(); else if (state.me && $('tabs').children.length) $('tabs').insertAdjacentHTML('beforeend', tabHtml());
  if (state.tab !== 'pet') return;
  const room = $('pet-room');
  room.className = 'pet-room room-' + (p.worn?.room || 'nacht') + (st.night ? ' is-night' : '') + (meal.on ? ' essen' : '');
  window.NPalbum?.raum(p.worn?.room || 'nacht', st.hour >= 17 || st.hour < 8, p.worn?.deko || '', p.worn?.regal !== 'aus');
  $('pet-name').textContent = petName(p);
  $('pet-stage-lbl').textContent = st.stage.id === 'egg' ? `Ei · Tag ${p.care_days + 1}` : `${st.stage.label} · ${p.care_days} ${p.care_days === 1 ? 'Tag' : 'Tage'} umsorgt`;
  if ($('pet-coins').textContent !== String(p.coins)) { $('pet-coins').textContent = p.coins; replay($('pet-coins').parentNode, 'plus'); }
  $('pet-streak').textContent = p.streak || 0;
  $('pet-streak-w').title = 'Tage in Folge, an denen ihr beide reingeschaut habt';
  const stageEl = $('pet-cat');
  if (!pet.anim && !pet.face) stageEl.innerHTML = catSvg(p, st.mood, { size: 220, cls: 'big', dirt: st.dirt });
  $('pet-zzz').hidden = st.mood !== 'sleep';
  const unread = p.msg && !p.msg_read && p.msg_from !== state.user.id;
  checkNeed(st);
  // Werte
  const egg = st.stage.id === 'egg';
  const who = id => id === state.user.id ? 'du' : esc(memberName(id));
  const nextMeal = MEALS[(MEALS.indexOf(st.meal) + 1) % 3];
  const hungerTxt = egg ? (st.fed ? `Warm 🔥 · heute von ${p.last_fed_by === state.user.id ? 'dir' : esc(memberName(p.last_fed_by))}` : 'Will gewärmt werden')
    : st.unfed >= 3 ? 'Sehr hungrig 🤒' : st.unfed >= 2 ? 'Hungrig seit gestern 🥺' : st.fed ? `Satt 😋 bis ${nextMeal.from} Uhr` : `Will ${st.meal.name} ${st.meal.icon}`;
  // Jede Mahlzeit füllt den Balken ein Stück, voll ist er erst nach allen dreien
  const eaten = MEALS.filter(m => st.eaten[m.id]).length;
  const food = egg || !p.meals ? (st.fed ? 100 : st.unfed ? Math.max(5, 35 - (st.unfed - 1) * 15) : 45) : st.fed ? 40 + eaten * 20 : st.unfed >= 2 ? Math.max(5, 25 - (st.unfed - 1) * 10) : 25 + eaten * 20;
  const mealList = egg ? '' : `<div class="pet-meals">${MEALS.map(m => `<span class="${st.eaten[m.id] ? 'ok' : m === st.meal ? 'now' : ''}">${m.icon} ${st.eaten[m.id] ? '✓ ' + who(st.eaten[m.id]) : m === st.meal ? 'jetzt' : MEALS.indexOf(m) < MEALS.indexOf(st.meal) ? 'verpasst' : `ab ${m.from}`}</span>`).join('')}</div>`;
  const grow = st.next ? `Noch ${st.next.from - p.care_days} ${st.next.from - p.care_days === 1 ? 'Tag' : 'Tage'} Pflege bis „${st.next.id === 'baby' ? 'Schlüpfen' : st.next.label}“` : 'Ausgewachsen ✨';
  const alt = [...document.querySelectorAll('#pet-stats .pet-bar>span')].map(b => b.style.width);
  $('pet-stats').innerHTML = `
    <div class="pet-stat"><span>${egg ? 'Wärme' : 'Futter'}</span>${bar(food, st.fed ? 'ok' : st.unfed ? 'warn' : 'mid')}<small>${hungerTxt}</small>${mealList}</div>
${st.stage.id === 'egg' ? '' : `
    <div class="pet-stat"><span>Sauber</span>${bar(st.clean, st.clean >= 60 ? 'ok' : st.clean >= NEED ? 'mid' : 'warn')}<small>${st.clean >= 60 ? 'Blitzblank ✨' : st.clean >= NEED ? 'Ein paar Flecken' : st.clean ? 'Muss gebadet werden 🧼' : 'Total verdreckt 🥺'}</small></div>
    <div class="pet-stat"><span>Spielen</span>${bar(st.fun, st.fun >= 60 ? 'ok' : st.fun >= NEED ? 'mid' : 'warn')}<small>${st.fun >= 60 ? 'Ausgetobt 😸' : st.fun >= NEED ? 'Hätte bald wieder Lust' : st.fun ? 'Will spielen 🧶' : 'Furchtbar gelangweilt 🥺'}</small></div>`}
    <div class="pet-stat"><span>Laune</span>${bar(st.happy, st.happy >= 50 ? 'ok' : st.happy >= 25 ? 'mid' : 'warn')}<small>${st.dirty && st.bored ? 'Will baden und spielen' : st.dirty ? 'Erst baden, dann geht’s besser' : st.bored ? 'Erst spielen, dann geht’s besser' : st.happy >= 70 ? 'Super glücklich' : st.happy >= 50 ? 'Zufrieden' : st.happy >= 25 ? 'Geht so' : 'Traurig'}</small></div>
    <div class="pet-stat"><span>Wachsen</span>${bar(st.next ? (p.care_days - st.stage.from) / (st.next.from - st.stage.from) * 100 : 100, 'grow')}<small>${grow}</small></div>`;
  // Balken gleiten vom alten zum neuen Wert
  const bars = [...document.querySelectorAll('#pet-stats .pet-bar>span')], neu = bars.map(b => b.style.width);
  if (alt.length === neu.length && alt.some((w, i) => w !== neu[i])) {
    bars.forEach((b, i) => { b.style.width = alt[i]; }); void $('pet-stats').offsetWidth; bars.forEach((b, i) => { b.style.width = neu[i]; });
  }
  // Hat inzwischen jemand anderes gefüttert, wird das Essen weggeräumt
  if (meal.on && !meal.snack && st.fed && !pet.busy) { closeMeal(); say(aus(TXT.sattVon, names())); }
  // Knöpfe
  const feed = $('pet-feed');
  feed.innerHTML = egg ? '🔥 Wärmen' : meal.on ? '✕ Aufhören' : '🍽️ Füttern';
  feed.disabled = (st.fed && !meal.on) || pet.busy;
  feed.title = !st.fed ? '' : egg ? 'Heute schon erledigt' : `Satt bis ${nextMeal.from} Uhr`;
  $('pet-pat').innerHTML = st.stage.id === 'egg' ? '🤲 Kuscheln' : '🤚 Streicheln';
  $('pet-bath-btn').disabled = $('pet-play-btn').disabled = egg;
  $('pet-bath-btn').title = $('pet-play-btn').title = egg ? 'Geht, sobald das Ei geschlüpft ist' : '';
  $('pet-bath-btn').classList.toggle('need', st.dirty);
  $('pet-play-btn').classList.toggle('need', st.bored);
  $('pet-test').hidden = !TEST || egg;
  $('pet-test-now').textContent = `Uhr im Test: ${new Date(now()).toLocaleString('de-DE', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}`;
  $('pet-test-reset').hidden = !(TEST && testState().shift);
  // Botschaft
  const box = $('pet-msg');
  if (p.msg) {
    const mine = p.msg_from === state.user.id;
    box.hidden = false;
    box.innerHTML = mine
      ? `<b>Deine Botschaft</b><p>${esc(p.msg)}</p><small>${p.msg_read ? '✓ gelesen' : `${esc(petName(p))} richtet sie aus, sobald ${esc(memberName(state.members.find(m => m.user_id !== state.user.id)?.user_id))} reinschaut.`}</small>`
      : `<b>💌 Botschaft von ${esc(memberName(p.msg_from))}</b><p>${esc(p.msg)}</p>${unread ? '<button class="btn small-btn" id="pet-msg-ok" type="button">Gelesen 💜</button>' : '<small>✓ gelesen</small>'}`;
    box.classList.toggle('unread', !!unread);
  } else box.hidden = true;
  // Tagebuch
  $('pet-log').innerHTML = (p.log || []).slice(0, 10).map(l => `<li><span>${esc(l.txt)}</span><time>${esc(window.NP.fmtWhen(l.at))}</time></li>`).join('') || '<li class="muted">Noch nichts passiert.</li>';
}

/* ---------- Aktionen ---------- */
function fx(emoji, n = 5) {
  const box = $('pet-fx'); if (!box) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = emoji; s.style.left = (35 + Math.random() * 30) + '%'; s.style.animationDelay = (i * 0.12) + 's';
    box.appendChild(s); setTimeout(() => s.remove(), 1800);
  }
}
let bounceT;
function bounce(cls, ms = 900) { const c = $('pet-cat'); clearTimeout(bounceT); c.className = 'pet-cat'; void c.offsetWidth; c.classList.add(cls); bounceT = setTimeout(() => c.classList.remove(cls), ms); }
function notifyPartner(what) { sb.functions.invoke('np-push', { body: { action: 'pet', what } }).catch(() => {}); }

/* Füttern: Essen aussuchen und zum Mund ziehen (oder antippen), drei Happen */
// Jeden Tag stehen je Mahlzeit drei andere Sachen zur Wahl, auf eine davon hat es heute besonders Lust
const DISHES = {
  m: [['🥐', 'Croissant', 'etwas Knuspriges, das wie ein Mond aussieht'], ['🥞', 'Pfannkuchen', 'etwas, das man stapeln kann'], ['🥣', 'Müsli', 'etwas zum Löffeln'], ['🍓', 'Erdbeeren', 'etwas Rotes mit Pünktchen'], ['🧇', 'Waffeln', 'etwas mit lauter kleinen Quadraten'], ['🍌', 'Banane', 'etwas Gelbes, das krumm ist']],
  n: [['🍲', 'Eintopf', 'etwas Warmes aus dem Topf'], ['🍣', 'Sushi', 'etwas Kleines mit Reis'], ['🥪', 'Sandwich', 'etwas zwischen zwei Broten'], ['🍕', 'Pizza', 'etwas Dreieckiges mit Käse'], ['🥟', 'Teigtaschen', 'etwas mit einer Überraschung drin'], ['🌽', 'Maiskolben', 'etwas Gelbes zum Abknabbern']],
  a: [['🍝', 'Spaghetti', 'etwas Langes zum Schlürfen'], ['🍤', 'Garnele', 'etwas Knuspriges aus dem Meer'], ['🐟', 'Fisch', 'etwas mit Flossen'], ['🍜', 'Nudelsuppe', 'etwas Heißes mit Brühe'], ['🧀', 'Käse', 'etwas mit Löchern'], ['🍔', 'Burger', 'etwas Rundes mit vielen Schichten']],
};
const BITES = 3;
const meal = { on: false, snack: null, items: [], wish: null, bites: 0, el: null, face: '', busy: false };
function dishesFor(day, m) {
  let seed = dayNum(day) * 3 + 'mna'.indexOf(m) + 11;
  const rnd = n => { seed = (seed * 16807 + 12345) % 2147483647; return seed % n; };
  const all = [...DISHES[m]], out = [];
  while (out.length < 3) out.push(all.splice(rnd(all.length), 1)[0]);
  return { items: out, wish: out[rnd(3)] };
}
function setFace(mood, force) {
  if (meal.face === mood && !force) return;
  meal.face = mood;
  $('pet-cat').innerHTML = catSvg(view(), mood, { size: 220, cls: 'big', dirt: status().dirt });
}
function openMeal(snack) {
  const st = status(), d = snack ? { items: [[snack.icon, snack.name, '']], wish: null } : dishesFor(st.day, st.meal.id);
  stopAct();
  Object.assign(meal, { on: true, snack: snack || null, ...d, bites: 0, el: null, busy: false });
  pet.anim = true; pet.wakeUntil = Date.now() + 300000;
  $('pet-dishes').innerHTML = d.items.map(([ico, name], i) => `<button type="button" class="pet-dish" data-i="${i}" aria-label="${esc(name)} geben"><span class="pet-food">${ico}</span><small>${esc(name)}</small></button>`).join('');
  $('pet-tray').hidden = false;
  setFace('hungry', true);
  say(snack ? `Oh, ${snack.name}! Gib her, gib her!` : aus(TXT.wunsch, { h: d.wish[2] }), 60000);
  paint();
  $('pet-tray').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
}
function closeMeal() {
  Object.assign(meal, { on: false, snack: null, el: null, face: '', busy: false });
  $('pet-tray').hidden = true; $('pet-dishes').innerHTML = ''; look(0, 0);
  pet.anim = false; hush();
}
// Mitte des Mundes auf dem Bildschirm
function mouthPos() {
  const b = $('pet-cat').querySelector('svg').getBoundingClientRect(), g = geoOf(stageOf(view().care_days).id, view().species);
  return { x: b.left + b.width * g.cx / 200, y: b.top + b.height * (g.fy + 14 * g.s) / 200, r: b.width * 0.2 };
}
function crumbs(n = 7) {
  if (calm()) return;
  const room = $('pet-room').getBoundingClientRect(), m = mouthPos(), box = $('pet-fx');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'pet-crumb'; s.style.left = m.x - room.left + 'px'; s.style.top = m.y - room.top + 'px';
    s.style.setProperty('--x', (Math.random() * 90 - 45).toFixed() + 'px'); s.style.setProperty('--y', (40 + Math.random() * 50).toFixed() + 'px');
    s.style.background = ['#d49a5c', '#ffd98a', '#e8455a', '#fff1dc'][i % 4];
    box.appendChild(s); setTimeout(() => s.remove(), 900);
  }
}
const wait = ms => new Promise(ok => setTimeout(ok, ms));
// Eins ausgesucht: die anderen Teller verschwinden
function choose(el) {
  if (meal.el) return;
  meal.el = el;
  for (const o of document.querySelectorAll('.pet-dish')) if (o !== el) { o.classList.add('weg'); o.disabled = true; }
}
async function bite(el) {
  if (meal.busy || !meal.on) return;
  choose(el);
  if (meal.el !== el) return;
  meal.busy = true;
  meal.bites++;
  el.dataset.bites = meal.bites;
  setFace('chew'); bounce('nom', 420); crumbs(); if (meal.bites === 1) say(aus(TXT.biss), 60000);
  try { navigator.vibrate?.(15); } catch { /* egal */ }
  await wait(700);
  if (!meal.on || meal.el !== el) return;
  meal.busy = false;
  if (meal.bites >= BITES) return finishMeal(meal.items[+el.dataset.i]);
  setFace('open');
}
async function finishMeal(dish) {
  const { snack, wish } = meal, st = status(), hit = wish === dish;
  if (snack) {
    closeMeal(); paint(); grimace('lick', 1300); bounce('hop', 900); fx(snack.icon, 4); say(aus(TXT.snack)); return;
  }
  pet.busy = true;
  closeMeal(); paint(); grimace(hit ? 'bliss' : 'lick', 1500); // Fenster sofort zu, nicht erst wenn das Speichern durch ist
  try {
    setRow(await rpc('np_pet_feed'));
    if (!pet.anim) { // sonst wird gerade das Wachsen gefeiert
      bounce(hit ? 'spin' : 'hop', 1000); fx(hit ? '💖' : '💜', hit ? 9 : 5);
      say(`${hit ? aus(TXT.treffer) : aus(TXT.daneben, { g: wish[1] })}${plus(rate('meal'))}`);
    }
    if (!TEST) notifyPartner('fed');
  } catch (e) { toast(petErr(e)); } finally { pet.busy = false; paint(); }
}
// Ziehen mit Finger oder Maus: der Blick folgt dem Essen, nah am Mund wird abgebissen
{
  const box = $('pet-dishes'); let d = null, restT;
  const drop = () => {
    if (!d) return;
    const { el, moved } = d; d = null;
    el.classList.remove('zieht'); el.firstElementChild.style.transform = '';
    if (moved) {
      el.dataset.moved = '1'; setTimeout(() => delete el.dataset.moved, 60);
      if (meal.on && !meal.busy) setFace('hungry');
      // Angebissenes bleibt nicht liegen: kurz warten, dann holt es sich den Rest selbst
      clearTimeout(restT); restT = setTimeout(() => { if (!d && meal.on && meal.bites && el.isConnected) fly(el); }, 1200);
    }
    look(0, 0);
  };
  box.addEventListener('pointerdown', e => {
    const el = e.target.closest('.pet-dish'); if (el?.classList.contains('fliegt')) return;
    if (d && !d.el.isConnected) d = null;
    if (!el || el.disabled || d || e.button > 0) return;
    d = { el, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    try { el.setPointerCapture(e.pointerId); } catch { /* egal */ }
  });
  box.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 7) return;
    if (!d.moved) { d.moved = true; d.el.classList.add('zieht'); }
    d.el.firstElementChild.style.transform = `translate(${dx}px,${dy}px) scale(1.15)`;
    const f = d.el.firstElementChild.getBoundingClientRect(), m = mouthPos();
    const x = f.left + f.width / 2 - m.x, y = f.top + f.height / 2 - m.y, far = Math.hypot(x, y);
    look(x / 60, y / 60);
    if (meal.busy) return;
    if (far < m.r + 14) bite(d.el); else setFace(far < m.r + 90 ? 'open' : 'hungry');
  });
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  // Festhalten vor dem Mund: es isst weiter, auch ohne Bewegung
  setInterval(() => {
    if (!d?.moved || meal.busy || !meal.on) return;
    const f = d.el.firstElementChild.getBoundingClientRect(), m = mouthPos();
    if (Math.hypot(f.left + f.width / 2 - m.x, f.top + f.height / 2 - m.y) < m.r + 14) bite(d.el);
  }, 150);
  // Antippen oder Tastatur: das Essen fliegt zum Mund und wird ganz aufgegessen
  async function fly(el) {
    if (!meal.on || el.classList.contains('fliegt') || (meal.el && meal.el !== el)) return;
    const food = el.firstElementChild, f = food.getBoundingClientRect(), m = mouthPos();
    choose(el); el.classList.add('fliegt'); if (!meal.busy) setFace('open'); look(0, 1);
    food.style.transform = `translate(${m.x - f.left - f.width / 2}px,${m.y - f.top - f.height / 2 + 6}px)`;
    await wait(calm() ? 60 : 420);
    while (meal.on && el.isConnected && meal.bites < BITES) { await bite(el); await wait(120); }
  }
  box.addEventListener('click', e => {
    const el = e.target.closest('.pet-dish');
    if (el && !el.disabled && !el.dataset.moved) fly(el);
  });
}

async function feed() {
  if (pet.busy || !pet.row) return;
  if (meal.on) { const snack = meal.snack; closeMeal(); paint(); say(aus(snack ? TXT.snack : TXT.weg)); return; }
  if (status().stage.id !== 'egg') return openMeal();
  pet.busy = true; pet.wakeUntil = Date.now() + 120000; paint();
  try {
    setRow(await rpc('np_pet_feed'));
    if (stageOf(pet.row.care_days).id === 'egg') { bounce('wobble', 1200); fx('🔥', 4); say(`Ahh, schön warm!${plus(rate('egg'))}`); }
    if (!TEST) notifyPartner('fed');
  } catch (e) { toast(petErr(e)); } finally { pet.busy = false; paint(); }
}

/* Leben im Zimmer: kleine Aktionen von allein, je nach Stimmung */
const calmQ = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => calmQ.matches;
const petOpen = () => state.tab === 'pet' && !document.hidden && !!pet.row && !document.querySelector('dialog[open]') && !$('v-main').hidden;
function look(x, y) { const c = $('pet-cat').style; c.setProperty('--lx', Math.max(-3, Math.min(3, x)).toFixed(2) + 'px'); c.setProperty('--ly', Math.max(-2.5, Math.min(2.5, y)).toFixed(2) + 'px'); }
let faceT;
// Kurz ein anderes Gesicht machen
function grimace(mood, ms) {
  if (pet.anim) return;
  $('pet-cat').innerHTML = catSvg(view(), mood, { size: 220, cls: 'big', dirt: status().dirt });
  pet.face = true; clearTimeout(faceT);
  faceT = setTimeout(() => { pet.face = false; if (!pet.anim) paint(); }, ms);
}
let actRaf = 0;
function stopAct() { cancelAnimationFrame(actRaf); actRaf = 0; $('pet-prop').hidden = true; clearTimeout(faceT); pet.face = false; look(0, 0); }
// Etwas bewegt sich durchs Zimmer, die Augen schauen hinterher. path(t 0..1) => [x %, y %, Drehung]
function prop(emoji, ms, path, end) {
  const el = $('pet-prop'), room = $('pet-room'), t0 = performance.now(), w = room.clientWidth, h = room.clientHeight, m = mouthPos(), rb = room.getBoundingClientRect();
  const mx = m.x - rb.left, my = m.y - rb.top;
  cancelAnimationFrame(actRaf);
  el.textContent = emoji; el.hidden = false;
  const step = t => {
    const q = Math.min(1, (t - t0) / ms), [x, y, rot = 0] = path(q);
    el.style.transform = `translate(${(x * w / 100).toFixed(1)}px,${(y * h / 100).toFixed(1)}px) rotate(${rot.toFixed()}deg)`;
    look((x * w / 100 - mx) / 40, (y * h / 100 - my) / 40);
    if (q < 1 && petOpen()) actRaf = requestAnimationFrame(step);
    else { el.hidden = true; actRaf = 0; look(0, 0); end?.(); }
  };
  actRaf = requestAnimationFrame(step);
}
const ACTS = {
  hop: () => bounce('hop', 900),
  hops: () => bounce('hops', 1500),
  tilt: () => bounce('tilt', 1500),
  dance: () => { bounce('dance', 2400); fx('🎵', 4); },
  stretch: () => { grimace('yawn', 1500); bounce('stretch', 1500); },
  yawn: () => grimace('yawn', 1300),
  lick: () => grimace('lick', 1300),
  wink: () => grimace('wink', 900),
  walk: () => bounce('walk', 4200),
  spin: () => bounce('spin', 1000),
  look: () => { look(-3, 0); setTimeout(() => look(3, 0), 900); setTimeout(() => look(0, 0), 1800); },
  sneeze: () => { grimace('yawn', 500); setTimeout(() => { if (!petOpen() || meal.on) return; bounce('shake', 600); fx('💨', 2); }, 500); },
  butterfly: () => prop('🦋', 6000, q => [q * 112 - 6, 34 + Math.sin(q * 14) * 11, Math.sin(q * 30) * 14], () => bounce('hop', 900)),
  yarn: () => { prop('🧶', 3200, q => [q * 112 - 8, 88, q * 900]); setTimeout(() => { if (petOpen() && !meal.on) bounce('hop', 900); }, 1300); },
  mouse: () => prop('🐁', 2600, q => [108 - q * 118, 89, Math.sin(q * 40) * 4], () => bounce('hops', 1500)),
  star: () => prop('🌟', 1500, q => [q * 80 + 8, 8 + q * 26, q * 200]),
  bee: () => prop('🐝', 5000, q => [106 - q * 114, 38 + Math.sin(q * 20) * 8, 0]),
  bird: () => prop('🐦', 4200, q => [q * 112 - 6, 26 + Math.sin(q * 9) * 5, 0]),
  crab: () => prop('🦀', 5600, q => [q * 112 - 6, 90 + Math.sin(q * 60), Math.sin(q * 50) * 8]),
  snowman: () => { fx('❄️', 6); bounce('shiver', 1200); },
  rumble: () => { bounce('shiver', 900); fx('🍽️', 1); },
  dream: () => fx(['🐟', '🍓', '🧶', '🦋', '🍰', '⭐'][Math.floor(Math.random() * 6)], 1),
  roll: () => bounce('tilt', 1500),
  flies: () => prop('🪰', 5200, q => [50 + Math.cos(q * 19) * 24, 52 + Math.sin(q * 27) * 12, 0], () => bounce('shake', 600)),
  scratch: () => bounce('shake', 700),
  sigh: () => { bounce('sigh', 1800); fx('💧', 1); },
  shiver: () => bounce('shiver', 1200),
  wobble: () => bounce('wobble', 1200),
  heart: () => { grimace('bliss', 1300); fx('💜', 3); },
};
const ACT_ROOM = { garten: ['butterfly', 'bee', 'bird', 'butterfly'], strand: ['crab', 'bird', 'crab'], winter: ['snowman', 'bird', 'snowman'], nacht: ['star', 'mouse', 'star'] };
function actsFor(st) {
  if (st.stage.id === 'egg') return ['wobble', 'wobble', 'hop', 'shiver'];
  if (st.mood === 'sleep') return ['dream', 'dream', 'roll'];
  if (st.mood === 'sick') return ['shiver', 'sneeze', 'sigh'];
  if (st.mood === 'sad') return ['sigh', 'sigh', 'look', 'yawn'];
  const out = ['hop', 'tilt', 'look', 'lick', 'wink', 'walk', 'stretch', 'sneeze', ...ACT_ROOM[view().worn?.room || 'nacht']];
  if (!st.fed) out.push('rumble', 'lick', 'rumble', 'look');
  if (st.dirty) out.push('flies', 'scratch', 'flies');
  if (st.bored) out.push('yarn', 'yawn', 'yarn', 'mouse');
  if (st.happy >= 70) out.push('dance', 'hops', 'heart', 'spin', 'walk', 'butterfly', 'yarn');
  return out;
}
let actAt = Date.now() + 4000, lastAct = '';
document.addEventListener('visibilitychange', () => { if (document.hidden) pet.fresh = true; });
setInterval(() => {
  if (!petOpen()) { if (!document.querySelector('dialog[open]')) pet.fresh = true; return; }
  const t = Date.now(), st = status(), free = !meal.on && !pet.anim && !pet.busy && !pet.face && !actRaf;
  if (!talking()) $('pet-say').classList.add('still');
  if (free && t > pet.nextAt) { chat(st); if (pet.act) actAt = t + 700; }
  if (free && t > actAt && !calm()) {
    actAt = t + 5000 + Math.random() * 5000;
    const list = actsFor(st).filter(a => a !== lastAct);
    ACTS[lastAct = pet.act || list[Math.floor(Math.random() * list.length)]]();
    pet.act = '';
  }
}, 500);
// Maus: die Augen folgen dem Zeiger
$('pet-room').addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || meal.on || actRaf || !pet.row || stageOf(view().care_days).id === 'egg') return;
  const m = mouthPos(); look((e.clientX - m.x) / 50, (e.clientY - m.y) / 50);
});
$('pet-room').addEventListener('pointerleave', () => { if (!meal.on && !actRaf) look(0, 0); });
// Nach dem Umziehen zeigt es sich
$('d-pet-shop').addEventListener('close', () => {
  if (!pet.dressed) return;
  const deko = pet.dressed === 'deko'; pet.dressed = false; tryOn = {};
  setTimeout(() => { if (!petOpen() || meal.on) return; bounce(deko ? 'hops' : 'spin', deko ? 1500 : 1000); fx('✨', 6); say(aus(deko ? TXT.deko : TXT.huelle)); }, 250);
});

let patT = 0, patSay = 0;
async function pat() {
  if (!pet.row) return;
  pet.wakeUntil = Date.now() + 120000;
  const egg = stageOf(pet.row.care_days).id === 'egg';
  if (meal.on) return; // beim Essen nicht stören
  const asleep = $('pet-cat').querySelector('.mood-sleep');
  stopAct(); actAt = Date.now() + 5000;
  const answer = Date.now() > patSay; // schnelles Tippen: erst zu Ende lesen lassen
  if (answer) { const t = aus(egg ? TXT.patEi : asleep ? TXT.weck : TXT.pat); say(t); patSay = Date.now() + 3500; }
  if (egg) bounce('wobble', 1100);
  else { grimace('bliss', 900); const c = ['squish', 'squish', 'hop', 'tilt', 'purr'][Math.floor(Math.random() * 5)]; bounce(c, 900); }
  fx(egg ? '✨' : '💜', 3);
  if (Date.now() - patT < 1500) return; // nicht jedes Antippen speichern
  patT = Date.now();
  try { const before = view().coins, r = await rpc('np_pet_pat'); setRow(r); if (r.coins > before) toast(`+${muenzen(r.coins - before)} fürs Streicheln`); } catch (e) { console.warn(e); }
}

/* Foto fürs Album: fliegt zum Kätzchen, das freut sich. Fertig, wenn es zu Ende geschaut hat */
async function nimmFoto(url, text, aufhaengen) {
  if (meal.on) closeMeal();
  pet.wakeUntil = Date.now() + 120000; pet.fresh = false;
  paint(); stopAct(); hush(); actAt = Date.now() + 9000;
  const room = $('pet-room'), ruhig = calm();
  room.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  if (!ruhig) {
    const el = document.createElement('img'), rb = room.getBoundingClientRect(), m = mouthPos();
    el.src = url; el.alt = ''; el.className = 'pet-foto'; room.appendChild(el);
    const x = m.x - rb.left, y = m.y - rb.top;
    look(0, 2.5);
    await el.animate([
      { transform: `translate(${x}px,${rb.height + 60}px) translate(-50%,-50%) rotate(-14deg)`, opacity: 1 },
      { transform: `translate(${x}px,${y + 50}px) translate(-50%,-50%) rotate(5deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${x}px,${y + 50}px) translate(-50%,-50%) rotate(-3deg)`, opacity: 1, offset: 0.85 },
      { transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.1)`, opacity: 0 },
    ], { duration: 1900, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
    el.remove(); look(0, 0);
  }
  if (view().care_days >= 2) {
    try { const vor = view().coins, r = await rpc('np_pet_photo'); setRow(r); if (r.coins > vor) toast(`+${muenzen(r.coins - vor)} für die Erinnerung`); } catch (e) { console.warn('photo', e); }
  }
  aufhaengen?.();
  say(text); fx('💜', 6);
  if (!ruhig) { grimace('bliss', 1800); bounce('hops', 1500); }
  await new Promise(r => setTimeout(r, 2300));
}

/* Shop */
// Anprobe: { Platz: Sache }, nur in der Vorschau, kostet nichts und wird nicht gespeichert
let tryOn = {};
function renderShop() {
  const p = view();
  $('shop-coins').textContent = p.coins;
  $('shop-tabs').innerHTML = SLOTS.map(([id, l]) => `<button type="button" class="chip${pet.shopSlot === id ? ' on' : ''}" data-slot="${id}">${l}</button>`).join('');
  const egg = p.care_days < 2;
  $('shop-list').innerHTML = [FREI[pet.shopSlot]].filter(Boolean).concat(ITEMS.filter(i => i.slot === pet.shopSlot)).map(i => {
    const owned = i.free || p.owned?.includes(i.id), worn = i.id === 'regal' ? p.worn?.regal !== 'aus' : (p.worn?.[i.slot] || (i.slot === 'room' ? 'nacht' : '')) === i.id;
    const kleid = !['room', 'deko'].includes(i.slot);
    let btn;
    if (i.slot === 'snack') btn = `<button type="button" class="btn small-btn primary" data-buy="${i.id}" ${p.coins < i.price || egg ? 'disabled' : ''}>🪙 ${i.price}</button>`;
    else if (owned) btn = `<button type="button" class="btn small-btn${worn ? '' : ' primary'}" data-wear="${i.id}" data-on="${worn ? 0 : 1}">${worn ? (i.slot === 'room' ? 'Aktiv' : kleid ? 'Ausziehen' : 'Wegräumen') : (i.slot === 'room' ? 'Einrichten' : kleid ? 'Anziehen' : 'Aufstellen')}</button>`;
    else btn = `<button type="button" class="btn small-btn primary" data-buy="${i.id}" ${p.coins < i.price ? 'disabled' : ''}>🪙 ${i.price}</button>`;
    return `<li class="shop-item${worn ? ' worn' : ''}"><span class="shop-ico">${i.icon}</span><span class="shop-name">${esc(i.name)}${i.note ? `<small>${i.note}</small>` : ''}${owned && i.slot !== 'snack' ? '<small>gehört euch</small>' : i.slot !== 'snack' ? `<button type="button" class="shop-try" data-try="${i.id}" aria-pressed="${tryOn[i.slot] === i.id}">${tryOn[i.slot] === i.id ? (kleid ? '✓ Anprobiert' : '✓ Wird gezeigt') : (kleid ? '👀 Anprobieren' : '👀 Ansehen')}</button>` : ''}</span>${btn}</li>`;
  }).join('');
  $('shop-note').textContent = egg && pet.shopSlot === 'snack' ? 'Snacks gibt es, sobald das Kätzchen geschlüpft ist. Sachen zum Anziehen könnt ihr schon kaufen.' : 'Wofür es wie viele Münzen gibt, steht beim Kätzchen unter „Wie funktioniert das?“.';
  const trying = Object.keys(tryOn).length > 0, look = { ...p.worn, ...tryOn };
  const deko = pet.shopSlot === 'deko' || tryOn.deko ? window.NPalbum?.vorschau(look.deko, look.regal !== 'aus') : '';
  $('shop-preview').className = 'shop-preview room-' + (look.room || 'nacht') + (deko ? ' mit-deko' : '');
  // Als Ei kann man nichts anziehen: dann zeigt die Anprobe es schon geschlüpft
  $('shop-preview').innerHTML = (deko || '') + catSvg({ ...p, care_days: trying ? Math.max(2, p.care_days) : p.care_days, worn: look }, 'happy', { size: 120 });
  $('shop-try-off').hidden = !trying;
}
async function shopClick(e) {
  const t = e.target.closest('[data-slot]'); if (t) { pet.shopSlot = t.dataset.slot; return renderShop(); }
  const tr = e.target.closest('[data-try]');
  if (tr) {
    const { id, slot } = ITEMS.find(i => i.id === tr.dataset.try);
    if (tryOn[slot] === id) delete tryOn[slot]; else tryOn[slot] = id;
    renderShop();
    document.querySelector(`[data-try="${id}"]`)?.focus({ preventScroll: true });
    return;
  }
  const b = e.target.closest('[data-buy]'), w = e.target.closest('[data-wear]');
  try {
    if (b) {
      const it = ITEMS.find(i => i.id === b.dataset.buy);
      b.disabled = true;
      setRow(await rpc('np_pet_buy', { p_item: it.id }));
      delete tryOn[it.slot];
      if (it.slot === 'snack') { $('d-pet-shop').close(); openMeal(it); }
      else { pet.dressed = it.slot; toast(`${it.name} gekauft`); }
    } else if (w) {
      if (w.dataset.wear !== 'regal') delete tryOn[slotOf(w.dataset.wear)];
      if (w.dataset.wear === 'nacht') { const cur = view().worn?.room; if (cur) setRow(await rpc('np_pet_wear', { p_item: cur, p_on: false })); }
      else setRow(await rpc('np_pet_wear', { p_item: w.dataset.wear, p_on: w.dataset.on === '1' }));
      pet.dressed = w.dataset.on === '1' && slotOf(w.dataset.wear);
    }
  } catch (err) { toast(petErr(err)); }
  if ($('d-pet-shop').open) renderShop();
}

/* Name & Botschaft */
function openName() {
  $('pn-input').value = pet.row.name || '';
  $('pn-tier').innerHTML = `${catSvg({ ...view(), care_days: Math.max(pet.row.care_days, 2) }, 'happy', { size: 64 })}<span>${esc(SPECIES[speciesOf(pet.row.species)].name)}</span><b>Tier wechseln</b>`;
  $('d-pet-name').showModal();
}

/* Milo, 29.12.: Tier wechseln gibt es nur in der Testversion (make-demo.py setzt NP_TEST), nicht live */
const TIERWAHL = window.NP_TEST === true;
const ALTE_ARTEN = ['mond', 'cheesecake']; // im Admin-Bereich live wählbar, wie vor den neuen Tieren
/* Tier wechseln: oben die Vorschau mit allen Größen, darunter alle Arten. Gewechselt wird erst mit dem Knopf */
const GRUPPEN = ['Cheesecake-Katzen', 'Kätzchen', 'Andere Tiere'];
let wahl = '';
function renderTier() {
  const jetzt = speciesOf(pet.row.species), A2 = SPECIES[wahl], stufe = stageOf(pet.row.care_days).id;
  $('pt-preview').innerHTML = STAGES.map(s => `<figure class="${s.id === stufe ? 'on' : ''}">${catSvg({ ...pet.row, species: wahl, care_days: s.from, worn: {} }, 'happy', { size: 84 })}<figcaption>${s.label}</figcaption></figure>`).join('');
  $('pt-name').textContent = A2.name; $('pt-info').textContent = A2.info;
  const btn = $('pt-ok'); btn.disabled = wahl === jetzt; btn.textContent = wahl === jetzt ? 'Euer Tier' : 'Wechseln';
  for (const b of $('pt-list').querySelectorAll('[data-sp]')) { b.classList.toggle('on', b.dataset.sp === wahl); b.setAttribute('aria-pressed', b.dataset.sp === wahl); }
}
function openTier() {
  if (!TIERWAHL) return;
  $('d-pet-name').close();
  wahl = speciesOf(pet.row.species);
  $('pt-list').innerHTML = GRUPPEN.map(gr => `<h3>${gr}</h3><div class="pt-grid">${Object.entries(SPECIES).filter(([, a]) => a.gruppe === gr).map(([id, a]) =>
    `<button type="button" class="pn-sp" data-sp="${id}">${catSvg({ species: id, care_days: 12, worn: {} }, 'happy', { size: 84 })}<span>${esc(a.kurz || a.name)}</span></button>`).join('')}</div>`).join('');
  renderTier();
  $('d-pet-tier').showModal();
  $('d-pet-tier').scrollTop = 0;
}
async function saveTier() {
  const btn = $('pt-ok'); btn.disabled = true;
  try {
    setRow(await rpc('np_pet_species', { p_species: wahl }));
    $('d-pet-tier').close();
    toast(`Euer Tier ist jetzt: ${SPECIES[wahl].name}`);
    if (state.tab === 'pet') { bounce('pop', 700); fx('✨', 7); say(aus(TXT.huelle)); }
  } catch (e) { toast(petErr(e)); renderTier(); }
}
async function saveName() {
  try { setRow(await rpc('np_pet_name', { p_name: $('pn-input').value })); $('d-pet-name').close(); toast('Name gespeichert'); }
  catch (e) { toast(petErr(e)); }
}
function openMsg() {
  const other = state.members.find(m => m.user_id !== state.user.id);
  $('pm-hint').textContent = other ? `${petName(pet.row)} richtet es ${other.display_name} beim nächsten Öffnen aus.` : 'Sobald deine Freundin verbunden ist, richtet das Kätzchen es aus.';
  $('pm-input').value = '';
  $('d-pet-msg').showModal();
}
async function sendMsg() {
  try { setRow(await rpc('np_pet_msg', { p_text: $('pm-input').value })); $('d-pet-msg').close(); say('Mach ich! 💌'); bounce('hop', 900); fx('💌', 3); notifyPartner('msg'); }
  catch (e) { toast(petErr(e)); }
}

/* Schlüpfen / Wachsen feiern */
function celebrate(from, to) {
  const order = STAGES.map(s => s.id);
  if (order.indexOf(to) <= order.indexOf(from)) return;
  if (state.tab !== 'pet') { toast(to === 'baby' ? '🐣 Das Ei ist geschlüpft! Schau mal rein.' : `✨ ${petName(pet.row)} ist gewachsen!`); return; }
  stopAct();
  pet.anim = true;
  const c = $('pet-cat');
  if (to === 'baby') {
    c.innerHTML = catSvg({ ...pet.row, care_days: 1 }, 'ok', { size: 220, cls: 'big' });
    bounce('wobble', 1200);
    setTimeout(() => { c.innerHTML = `<svg class="pet-svg big" viewBox="0 0 200 200" width="220" height="220">${hatchSvg(pet.row.species)}</svg>`; bounce('pop', 700); fx('✨', 6); }, 1300);
    setTimeout(() => { pet.anim = false; paint(); bounce('pop', 700); fx('💜', 6); say('Hallo! Ich bin da! 💜'); if (!pet.row.name) setTimeout(openName, 1200); }, 3000);
  } else {
    bounce('pop', 700); fx('✨', 8);
    setTimeout(() => { pet.anim = false; paint(); bounce('pop', 700); say(`Ich bin gewachsen! ✨`); }, 600);
  }
}

/* ---------- Verdrahtung ---------- */
$('pet-feed').onclick = feed;
$('pet-pat').onclick = pat;
$('pet-cat').onclick = pat;
$('shop-try-off').onclick = () => { tryOn = {}; renderShop(); };
$('pet-shop-btn').onclick = () => { tryOn = {}; renderShop(); $('d-pet-shop').showModal(); };
$('pet-msg-btn').onclick = openMsg;
$('pet-name-btn').onclick = openName;
$('shop-list').addEventListener('click', shopClick);
$('shop-tabs').addEventListener('click', shopClick);
$('pn-save').onclick = saveName;
for (const id of ['pet-tier-btn', 'pn-tier', 'help-tier']) $(id).hidden = !TIERWAHL;
$('pet-tier-btn').onclick = $('pn-tier').onclick = openTier;
$('pt-ok').onclick = saveTier;
$('pt-list').addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (b) { wahl = b.dataset.sp; renderTier(); } });
$('pn-input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveName(); } });
$('pm-send').onclick = sendMsg;
$('pet-msg').addEventListener('click', async e => {
  if (e.target.id !== 'pet-msg-ok') return;
  try { setRow(await rpc('np_pet_msg_seen')); fx('💜', 4); } catch (err) { toast(petErr(err)); }
});
$('pet-buddy').onclick = () => { state.tab = 'pet'; window.NP.store?.set('tab', 'pet'); window.NP.render(); window.scrollTo({ top: 0 }); };
$('pet-help-btn').onclick = () => { helpCoins(); $('d-pet-help').showModal(); };

$('pet-test-ff').onclick = () => { testState({ shift: testState().shift + 6 }); if (meal.on) closeMeal(); pet.lineKey = ''; pet.until = 0; paint(); };
// Testversion: alle Aktionen der Reihe nach ansehen
let testAct = 0;
$('pet-test-act').onclick = () => {
  if (meal.on || pet.anim) return;
  const ids = Object.keys(ACTS), id = ids[testAct++ % ids.length];
  stopAct(); actAt = Date.now() + 8000; $('pet-test-act').textContent = `🎬 Animation ${(testAct - 1) % ids.length + 1}/${ids.length}`;
  $('pet-room').scrollIntoView({ block: 'nearest' }); ACTS[id]();
};
$('pet-test-reset').onclick = () => { window.NP.store.set('petTest3', null); pet.lineKey = ''; pet.until = 0; paint(); };

// Hilfe: zeigt immer die Werte, die gerade gelten. Was nichts gibt, steht nicht da
function helpCoins() {
  const list = ids => ids.filter(([k]) => rate(k)).map(([k, t]) => `${t} +${rate(k)}`).join(', ');
  const all = Object.fromEntries(RATES[0][1].map(r => [r[0], rateName(r)]));
  const cat = list([['meal', 'jede Mahlzeit'], ['pat', 'Streicheln'], ['game', 'jedes Spiel'], ['bath', 'Schaumbad'], ['photo', 'Erinnerungsbuch']]);
  const ent = rate('day_max') ? list(Object.keys(all).filter(k => k !== 'day_max').map(k => [k, all[k]])) : '';
  $('help-coins').textContent = [
    cat && `Beim Kätzchen: ${cat} (Streicheln, Baden, Erinnerungsbuch und jedes Spiel zählen einmal am Tag für jeden${rate('game') ? `, höchstens ${rate('game_max')} ${rate('game_max') === 1 ? 'Spiel' : 'Spiele'} am Tag` : ''}).`,
    ent && `Einträge: ${ent} (zusammen höchstens ${rate('day_max')} am Tag).`,
    rate('both') && `Ihr beide am selben Tag da: +${rate('both')}.`,
  ].filter(Boolean).join(' ') || 'Gerade gibt es für nichts Münzen.';
}

/* ---------- Admin: Kätzchen bearbeiten (nur Admin, im Admin-Bereich) ---------- */
const ad = { row: null, log: [] };
const STAGE_DAYS = { egg: 0, baby: 2, kind: 9, gross: 29 };
async function adminLoad() {
  const box = $('ad-pet-form');
  if (!box) return;
  box.innerHTML = '<p class="muted small">Lade Kätzchen …</p>';
  try { ad.row = await rpc('np_admin_pet'); } catch (e) { box.innerHTML = `<p class="muted small">${esc(petErr(e))}</p>`; return; }
  ratesRender(ad.row?.rates);
  if (!ad.row) { box.innerHTML = '<p class="muted small">Noch kein Kätzchen da. Es entsteht, sobald jemand den Kätzchen-Tab öffnet.</p>'; return; }
  adminRender(ad.row);
}
function adminRender(r) {
  ad.log = (r.log || []).map(l => ({ at: l.at, txt: l.txt }));
  const st = status(r), worn = r.worn || {}, owned = r.owned || [];
  const wear = ITEMS.filter(i => i.slot !== 'snack');
  $('ad-pet-form').innerHTML = `
    <div class="adp-top"><div class="adp-prev" id="adp-prev"></div><div><b id="adp-title"></b><p class="muted small" id="adp-sub"></p></div></div>
    <div class="adp-grid">
      <label>Name<input id="adp-name" maxlength="16" placeholder="(noch kein Name)" value="${esc(r.name || '')}"></label>
      <label>Art<select id="adp-species">${Object.entries(SPECIES).filter(([k]) => TIERWAHL || ALTE_ARTEN.includes(k) || k === r.species).map(([k, v]) => `<option value="${k}"${k === r.species ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
      <label>Wachstum<select id="adp-stage">${STAGES.map(s => `<option value="${s.id}"${s.id === st.stage.id ? ' selected' : ''}>${s.label}</option>`).join('')}</select></label>
      <label>Umsorgte Tage<input id="adp-days" type="number" min="0" max="999" inputmode="numeric" value="${r.care_days}"></label>
      <label>Münzen 🪙<input id="adp-coins" type="number" min="0" max="99999" inputmode="numeric" value="${r.coins}"></label>
      <label>Tage am Stück 🔥<input id="adp-streak" type="number" min="0" max="999" inputmode="numeric" value="${r.streak}"></label>
    </div>
    <label>Laune: <b id="adp-happy-v">${r.happy_now}</b> von 100<input id="adp-happy" type="range" min="0" max="100" value="${r.happy_now}"></label>
    <label class="chk adp-check"><input type="checkbox" id="adp-fed"${st.fed ? ' checked' : ''} data-was="${st.fed ? 1 : 0}"> ${st.stage.id === 'egg' ? 'Heute schon gewärmt' : 'Gerade satt (aktuelle Mahlzeit gegeben)'}</label>
    ${r.msg ? `<div class="adp-msg"><span>💌 Botschaft: „${esc(r.msg)}“</span><label class="chk adp-check"><input type="checkbox" id="adp-clearmsg"> löschen</label></div>` : ''}
    <h3>Shop-Sachen</h3>
    <p class="muted small">Haken = gekauft. Stern = trägt es gerade.</p>
    <ul class="ad-list adp-items">${wear.map(i => `
      <li data-id="${i.id}" data-slot="${i.slot}"><label class="chk"><input type="checkbox" class="adp-own"${owned.includes(i.id) ? ' checked' : ''}><span>${i.icon} ${esc(i.name)}</span></label><span class="grow"></span>
      <button type="button" class="adp-wear${worn[i.slot] === i.id ? ' on' : ''}" aria-pressed="${worn[i.slot] === i.id}" title="trägt es gerade">★</button></li>`).join('')}</ul>
    <h3>Tagebuch</h3>
    <p class="muted small">Text antippen zum Ändern, ✕ löscht. Höchstens 20 Einträge, der oberste ist der neueste.</p>
    <ul class="ad-list adp-log" id="adp-log"></ul>
    <button class="btn" id="adp-log-add" type="button">+ Eintrag hinzufügen</button>
    <div class="row adp-actions"><button class="btn danger" id="adp-reset" type="button">Auf frisches Ei zurücksetzen</button><span class="grow"></span><button class="btn primary" id="adp-save" type="button">Speichern</button></div>
    <p class="muted small">Änderungen sieht ihr beide sofort.</p>`;
  adminLog();
  adminPreview();
}
function adminLog() {
  $('adp-log').innerHTML = ad.log.map((l, i) => `
    <li data-i="${i}"><div class="adp-le"><span class="muted small">${esc(window.NP.fmtWhen(l.at))}</span><button class="adp-del" data-act="del" type="button" aria-label="Eintrag löschen">✕</button></div>
    <textarea class="adp-txt" maxlength="160" rows="2" aria-label="Eintrag">${esc(l.txt)}</textarea></li>`).join('') || '<li class="muted small">Tagebuch ist leer.</li>';
}
function adminRead() {
  const v = id => $(id).value;
  const owned = [...document.querySelectorAll('.adp-items li')].filter(li => li.querySelector('.adp-own').checked).map(li => li.dataset.id);
  const worn = ad.row.worn?.regal ? { regal: ad.row.worn.regal } : {}; // weggeräumtes Regal behalten
  document.querySelectorAll('.adp-items li').forEach(li => { if (li.querySelector('.adp-wear.on') && owned.includes(li.dataset.id)) worn[li.dataset.slot] = li.dataset.id; });
  return {
    name: v('adp-name').trim(), species: v('adp-species'),
    care_days: +v('adp-days') || 0, coins: +v('adp-coins') || 0, streak: +v('adp-streak') || 0,
    happy: +v('adp-happy'), ...($('adp-fed').checked === ($('adp-fed').dataset.was === '1') ? {} : { fed_today: $('adp-fed').checked }), clear_msg: !!$('adp-clearmsg')?.checked,
    owned, worn, log: ad.log.filter(l => l.txt.trim()),
  };
}
function adminPreview() {
  const d = adminRead(), p = { ...ad.row, ...d, happy_now: d.happy, ...('fed_today' in d ? { last_fed_day: d.fed_today ? ad.row.today : null, meals: undefined } : {}) };
  const st = status(p);
  $('adp-prev').innerHTML = catSvg(p, d.happy >= 60 ? 'happy' : d.happy < 30 ? 'sad' : 'ok', { size: 90 });
  $('adp-title').textContent = petName(p);
  $('adp-sub').textContent = `${SPECIES[p.species].name} · ${st.stage.label} · ${p.care_days} ${p.care_days === 1 ? 'Tag' : 'Tage'}`;
  $('adp-happy-v').textContent = d.happy;
}
async function adminSave(data, msg) {
  try { const r = await rpc('np_admin_pet_save', { p: data }); ad.row = r; setRow({ ...r }); adminRender(r); toast(msg); }
  catch (e) { toast(petErr(e)); }
}
document.addEventListener('input', e => {
  const t = e.target; if (!t.closest?.('#ad-pet-form')) return;
  if (t.classList.contains('adp-txt')) { ad.log[+t.closest('li').dataset.i].txt = t.value; return; }
  if (t.id === 'adp-stage') $('adp-days').value = Math.max(STAGE_DAYS[t.value], Math.min(+$('adp-days').value || 0, (STAGES[STAGES.findIndex(s => s.id === t.value) + 1]?.from ?? 1000) - 1));
  if (t.id === 'adp-days') $('adp-stage').value = stageOf(+t.value || 0).id;
  adminPreview();
});
document.addEventListener('change', e => { if (e.target.closest?.('#ad-pet-form')) adminPreview(); });
document.addEventListener('click', async e => {
  const b = e.target.closest?.('#ad-pet-form button'); if (!b) return;
  if (b.classList.contains('adp-wear')) {
    const li = b.closest('li'), on = !b.classList.contains('on');
    document.querySelectorAll(`.adp-items li[data-slot="${li.dataset.slot}"] .adp-wear`).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
    if (on) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); li.querySelector('.adp-own').checked = true; }
    adminPreview();
  } else if (b.dataset.act === 'del') {
    ad.log.splice(+b.closest('li').dataset.i, 1); adminLog();
  } else if (b.id === 'adp-log-add') {
    if (ad.log.length >= 20) return toast('Höchstens 20 Einträge.');
    ad.log.unshift({ at: new Date().toISOString(), txt: '' }); adminLog();
    document.querySelector('#adp-log .adp-txt')?.focus();
  } else if (b.id === 'adp-save') {
    if (!(await confirmBox('Änderungen am Kätzchen speichern? Ihr seht sie beide sofort.', 'Speichern', false))) return;
    adminSave(adminRead(), 'Kätzchen gespeichert');
  } else if (b.id === 'adp-reset') {
    if (!(await confirmBox('Kätzchen auf ein frisches Ei zurücksetzen? Name, Münzen, Wachstum, Shop-Sachen und Tagebuch gehen verloren. Die Art bleibt.', 'Zurücksetzen'))) return;
    adminSave({ name: '', care_days: 0, coins: 25, streak: 0, happy: 60, fed_today: false, clear_msg: true, owned: [], worn: {}, log: [] }, 'Zurückgesetzt: frisches Ei');
  }
});

/* ---------- Admin: Münzwerte ---------- */
function ratesRender(r = {}) {
  $('ad-rates').innerHTML = RATES.map(([title, rows]) => `<h3>${title}</h3><ul class="ad-list rate-list">${rows.map(row => {
    const [id, , std, note] = row;
    return `<li><label for="rt-${id}">${esc(rateName(row))}<small>${note ? note + ' · ' : ''}Standard ${std}</small></label>
      <span class="rate-num"><button type="button" class="btn" data-step="-1" aria-label="weniger">−</button><input id="rt-${id}" data-rate="${id}" type="number" min="0" max="${id === 'day_max' ? 999 : 99}" step="1" inputmode="numeric" value="${r[id] ?? std}"><button type="button" class="btn" data-step="1" aria-label="mehr">+</button></span></li>`;
  }).join('')}</ul>`).join('');
}
$('ad-rates').addEventListener('click', e => {
  const b = e.target.closest('[data-step]'); if (!b) return;
  const i = b.parentNode.querySelector('input');
  i.value = Math.max(0, Math.min(+i.max, (parseInt(i.value, 10) || 0) + +b.dataset.step));
});
$('ad-rates-std').onclick = () => { ratesRender(); toast('Standardwerte eingetragen. Zum Übernehmen auf Speichern tippen.'); };
$('ad-rates-save').onclick = async () => {
  const p = {};
  for (const i of document.querySelectorAll('[data-rate]')) {
    const n = Number(i.value);
    if (i.value.trim() === '' || !Number.isInteger(n) || n < 0 || n > +i.max) { i.focus(); return toast(`Bitte eine ganze Zahl von 0 bis ${i.max} eintragen.`); }
    p[i.dataset.rate] = n;
  }
  try { const r = await rpc('np_admin_rates_save', { p }); setRow({ ...r }); if (ad.row) ad.row.rates = r.rates; ratesRender(r.rates); toast('Münzwerte gespeichert, sie gelten ab sofort'); }
  catch (e) { toast(petErr(e)); }
};

window.NPpet = {
  tabHtml, bnavHtml, paint, catSvg, adminLoad, get row() { return view(); }, rate, muenzen,
  // für play.js
  TEST, now, status, rpc, setRow, needs, testState, dirtSpots, dirtBlob, dirtCount,
  wake() { pet.wakeUntil = Date.now() + 120000; paint(); },
  nimmFoto,
  // nach Schaumbad oder Spiel
  cheer(bath) { paint(); bounce(bath ? 'shake' : 'hops', bath ? 700 : 1500); fx(bath ? '✨' : '💜', 6); say(aus(bath ? TXT.bad : TXT.spiel)); },
};
}
