/* ---------- Haustier: Mondkätzchen / Strawberry-Cheesecake-Katze ---------- */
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
];
// Belohnungen, müssen zu den np_pet_*-Funktionen in der Datenbank passen
const PAY = { meal: 1, pat: 1, game: 1 };
const SLOTS = [['snack', 'Snacks'], ['hat', 'Kopf'], ['eyes', 'Brillen'], ['neck', 'Hals'], ['room', 'Zimmer']];
const STAGES = [
  { id: 'egg', label: 'Ei', from: 0 },
  { id: 'baby', label: 'Baby', from: 2 },
  { id: 'kind', label: 'Kind', from: 9 },
  { id: 'gross', label: 'Groß', from: 29 },
];
const stageOf = days => [...STAGES].reverse().find(s => days >= s.from);

/* ---------- Zeichnen ---------- */
const INK = '#2a1a1d';
// Arten: Farben und Besonderheiten. Neue Art = Eintrag hier + in np_pet_species erlauben
const SPECIES = {
  mond: { name: 'Mondkätzchen', b: '#9a8ee0', s: '#5d4fb0', l: '#ece8ff', i: '#f7b6d2', f: '#7c6fc9', egg: '#cfc8f5', w: '#5d4fb0' },
  cheesecake: { name: 'Strawberry-Cheesecake-Katze', b: '#fff3d6', s: '#d6ad74', l: '', i: '#ffb3c1', f: '#b97a3e', egg: '#fff3d6', w: '#c9a27a' },
};
let SP = 'mond', KB, KS, KL, KI, KF, KW;
function usePal(sp) { SP = SPECIES[sp] ? sp : 'mond'; ({ b: KB, s: KS, l: KL, i: KI, f: KF, w: KW } = SPECIES[SP]); }
usePal('mond');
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

function eyes(cx, cy, gap, r, mood) {
  const xs = [cx - gap, cx + gap];
  if (mood === 'sleep') return xs.map(x => `<path d="M${x - r} ${cy} q${r} ${r * 0.9} ${2 * r} 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('');
  if (mood === 'sick') return xs.map(x => `<path d="M${x - r} ${cy} h${2 * r}" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x - r * 0.8} ${cy} a${r * 0.8} ${r * 0.7} 0 0 0 ${r * 1.6} 0z" fill="${INK}"/>`).join('');
  let s = `<g class="pet-eyes">` + xs.map(x => `<ellipse cx="${x}" cy="${cy}" rx="${r * 0.85}" ry="${r}" fill="${INK}"/><circle cx="${x + r * 0.3}" cy="${cy - r * 0.4}" r="${r * 0.35}" fill="#fff"/>`).join('') + '</g>';
  if (mood === 'sad') s += xs.map((x, i) => `<path d="M${x - r} ${cy - r * 1.7} l${2 * r} ${(i ? 1 : -1) * r * 0.6}" transform="rotate(${i ? 0 : 0})" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  return s;
}
function mouth(cx, cy, w, mood) {
  if (mood === 'happy') return `<path d="M${cx - w} ${cy} q${w} ${w * 1.5} ${2 * w} 0z" fill="#b8323f"/>`;
  if (mood === 'hungry') return `<ellipse cx="${cx}" cy="${cy + w * 0.4}" rx="${w * 0.45}" ry="${w * 0.6}" fill="#b8323f"/><path d="M${cx + w * 0.5} ${cy + w * 0.9} q${w * 0.3} ${w * 0.8} 0 ${w * 1.1} q-${w * 0.3} -${w * 0.3} 0 -${w * 1.1}z" fill="#9fd3ff"/>`;
  if (mood === 'sad' || mood === 'sick') return `<path d="M${cx - w} ${cy + w * 0.8} q${w} -${w} ${2 * w} 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (mood === 'sleep') return `<ellipse cx="${cx}" cy="${cy + w * 0.3}" rx="${w * 0.35}" ry="${w * 0.3}" fill="#b8323f"/>`;
  return `<path d="M${cx - w} ${cy} q${w} ${w} ${2 * w} 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function face(cx, cy, s, mood) {
  let f = eyes(cx, cy, 14 * s, 7 * s, mood);
  f += [cx - 24 * s, cx + 24 * s].map(x => `<ellipse cx="${x}" cy="${cy + 11 * s}" rx="${6 * s}" ry="${3.6 * s}" fill="#ff9aa8" opacity="${mood === 'sick' ? 0.3 : 0.75}"/>`).join('');
  f += mouth(cx, cy + 10 * s, 6 * s, mood);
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
function catBody(g) {
  const { cx, cy, rx, ry, ear } = g;
  const tail = `<path d="${g.tail}" stroke="${KS}" stroke-width="${g.tw}" fill="none" stroke-linecap="round"/><path d="${g.tail}" stroke="${KB}" stroke-width="${g.tw / 2}" fill="none" stroke-linecap="round"/>`;
  const ears = `<path d="M${cx - rx * 0.75} ${cy - ry * 0.55} L${cx - rx * 0.7} ${cy - ry - ear} L${cx - rx * 0.15} ${cy - ry * 0.85}Z M${cx + rx * 0.75} ${cy - ry * 0.55} L${cx + rx * 0.7} ${cy - ry - ear} L${cx + rx * 0.15} ${cy - ry * 0.85}Z" fill="${KB}" stroke="${KS}" stroke-width="4" stroke-linejoin="round"/>`
    + `<path d="M${cx - rx * 0.62} ${cy - ry * 0.7} L${cx - rx * 0.62} ${cy - ry - ear * 0.6} L${cx - rx * 0.3} ${cy - ry * 0.85}Z M${cx + rx * 0.62} ${cy - ry * 0.7} L${cx + rx * 0.62} ${cy - ry - ear * 0.6} L${cx + rx * 0.3} ${cy - ry * 0.85}Z" fill="${KI}"/>`;
  const body = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${KB}"/>`, line = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${KS}" stroke-width="4"/>`;
  let inside = KL ? `<ellipse cx="${cx}" cy="${cy + ry * 0.45}" rx="${rx * 0.55}" ry="${ry * 0.42}" fill="${KL}"/>` : '';
  if (SP === 'cheesecake') { const id = 'pc' + (++clipN); inside = `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#${id})">${drip(cy - ry + ry * 0.42)}${crust(cy + ry * 0.62)}</g>`; }
  return `<g class="pet-tail">${tail}</g>` + ears + body + inside + line;
}

/* Zubehör */
function wearHat(id, g) {
  const { cx } = g, s = g.s, top = g.cy - g.ry;
  if (id === 'muetze') return `<path d="M${cx - 30 * s} ${top + 6 * s} C${cx - 24 * s} ${top - 30 * s} ${cx + 10 * s} ${top - 44 * s} ${cx + 42 * s} ${top - 22 * s} C${cx + 22 * s} ${top - 22 * s} ${cx + 22 * s} ${top - 4 * s} ${cx + 30 * s} ${top + 6 * s}Z" fill="#e2483d" stroke="#a8322b" stroke-width="3" stroke-linejoin="round"/><rect x="${cx - 34 * s}" y="${top - 2 * s}" width="${68 * s}" height="${13 * s}" rx="${6.5 * s}" fill="#fff" stroke="#e5d6d6" stroke-width="2"/><circle cx="${cx + 44 * s}" cy="${top - 22 * s}" r="${8 * s}" fill="#fff" stroke="#e5d6d6" stroke-width="2"/>`;
  if (id === 'krone') return `<path d="M${cx - 26 * s} ${top + 6 * s} L${cx - 30 * s} ${top - 22 * s} L${cx - 14 * s} ${top - 8 * s} L${cx} ${top - 30 * s} L${cx + 14 * s} ${top - 8 * s} L${cx + 30 * s} ${top - 22 * s} L${cx + 26 * s} ${top + 6 * s}Z" fill="#ffd34d" stroke="#d99a1f" stroke-width="3" stroke-linejoin="round"/><circle cx="${cx}" cy="${top - 4 * s}" r="${4.5 * s}" fill="#e2483d"/><circle cx="${cx - 18 * s}" cy="${top - 1 * s}" r="${3 * s}" fill="#4fb0ff"/><circle cx="${cx + 18 * s}" cy="${top - 1 * s}" r="${3 * s}" fill="#4fb0ff"/>`;
  if (id === 'zauberhut') return `<ellipse cx="${cx}" cy="${top + 4 * s}" rx="${38 * s}" ry="${8 * s}" fill="#3f3a8a"/><path d="M${cx - 24 * s} ${top + 4 * s} L${cx + 8 * s} ${top - 50 * s} L${cx + 24 * s} ${top + 4 * s}Z" fill="#4b44a6" stroke="#2c2770" stroke-width="3" stroke-linejoin="round"/>` + sparkle(cx + 2 * s, top - 18 * s, 0.8 * s) + sparkle(cx - 10 * s, top - 2 * s, 0.5 * s, '#fff');
  if (id === 'schleife') { const x = cx + g.rx * 0.45, y = top + 10 * s; return `<g transform="translate(${x} ${y}) rotate(-15) scale(${s})"><path d="M0 0 l-16 -11 v22z M0 0 l16 -11 v22z" fill="#ff6b8a" stroke="#e04a6a" stroke-width="2" stroke-linejoin="round"/><circle r="5.5" fill="#e04a6a"/></g>`; }
  if (id === 'blume') { const x = cx - g.rx * 0.5, y = top + 10 * s; return `<g transform="translate(${x} ${y}) scale(${s})">` + [0, 1, 2, 3, 4].map(k => { const a = k * 1.2566; return `<circle cx="${(9 * Math.cos(a)).toFixed(1)}" cy="${(9 * Math.sin(a)).toFixed(1)}" r="7" fill="#ffd3e1" stroke="#f2a3bf" stroke-width="1.5"/>`; }).join('') + '<circle r="5.5" fill="#ffc94a"/></g>'; }
  return '';
}
function wearEyes(id, g) {
  const s = g.s, y = g.fy, xs = [g.cx - 14 * s, g.cx + 14 * s];
  if (id === 'sonnenbrille') return xs.map(x => `<rect x="${x - 11 * s}" y="${y - 8 * s}" width="${22 * s}" height="${15 * s}" rx="${6 * s}" fill="#1f1a2e"/><path d="M${x - 6 * s} ${y - 4 * s} l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('') + `<path d="M${xs[0] + 11 * s} ${y - 2 * s} h${6 * s}" stroke="#1f1a2e" stroke-width="3"/>`;
  if (id === 'herzbrille') return xs.map(x => `<path transform="translate(${x - 12 * s} ${y - 11 * s}) scale(${0.24 * s})" d="${heartPath}" fill="#ff4f7b" stroke="#c9284f" stroke-width="8" opacity=".95"/>`).join('') + `<path d="M${xs[0] + 11 * s} ${y - 3 * s} h${6 * s}" stroke="#c9284f" stroke-width="3"/>`;
  return '';
}
function wearNeck(id, g) {
  const s = g.s, y = g.fy + 25 * s, cx = g.cx, w = g.rx * 0.78;
  if (id === 'schal') return `<path d="M${cx - w} ${y - 4} Q${cx} ${y + 12 * s} ${cx + w} ${y - 4} L${cx + w} ${y + 7 * s} Q${cx} ${y + 22 * s} ${cx - w} ${y + 7 * s}Z" fill="#e2483d" stroke="#a8322b" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx + w * 0.45} ${y + 8 * s} l${4 * s} ${22 * s} l${11 * s} -${3 * s} l-${5 * s} -${20 * s}z" fill="#e2483d" stroke="#a8322b" stroke-width="2.5" stroke-linejoin="round"/><path d="M${cx - w * 0.5} ${y + 4 * s} l${6 * s} ${2 * s} M${cx} ${y + 8 * s} l${6 * s} 0" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  if (id === 'fliege') return `<g transform="translate(${cx} ${y + 4 * s}) scale(${s})"><path d="M0 0 l-15 -9 v18z M0 0 l15 -9 v18z" fill="#2a1a1d" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><circle r="4.5" fill="#e2483d"/></g>`;
  return '';
}

const EGG = 'M100 38C134 38 154 92 154 124C154 158 130 176 100 176C70 176 46 158 46 124C46 92 66 38 100 38Z';
const shadow = w => `<ellipse cx="100" cy="184" rx="${w}" ry="7" fill="#000" opacity=".12"/>`;
function eggSvg(p, mood) {
  const cold = mood === 'sad' || mood === 'sick';
  const fill = cold ? '#c9d6f2' : SPECIES[SP].egg;
  let cracks = '';
  if (p.care_days >= 1) cracks = `<path d="M72 92 l10 8 -6 8 10 6" stroke="${KS}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const frost = cold ? `<g opacity=".9"><path d="M118 70 v24 M106 82 h24 M110 74 l16 16 M126 74 l-16 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>` : '';
  const id = 'pe' + (++clipN);
  const deco = SP === 'cheesecake'
    ? `<clipPath id="${id}"><path d="${EGG}"/></clipPath><g clip-path="url(#${id})">${crust(146)}${[[80, 96], [118, 82], [122, 122], [84, 128], [100, 108]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.8" fill="#e8455a"/>`).join('')}</g><path d="${EGG}" fill="none" stroke="${KS}" stroke-width="4"/>`
    : moon(100, 92, 1.6) + sparkle(76, 130, 0.8, '#fff') + sparkle(124, 142, 0.6, '#fff') + sparkle(118, 110, 0.5, '#fff');
  return shadow(44) + `<g class="pet-egg"><path d="${EGG}" fill="${fill}" stroke="${KS}" stroke-width="4"/>` + deco
    + `<path d="M76 70c-8 10-12 22-12 32" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>` + cracks + frost + '</g>';
}
const ZIG = 'M46 118 L58 108 L70 120 L82 106 L94 120 L106 106 L118 120 L130 106 L142 120 L154 110';
function hatchSvg(sp) {
  usePal(sp);
  const head = `<path d="M78 82 L76 56 L94 70Z M122 82 L124 56 L106 70Z" fill="${KB}" stroke="${KS}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="100" cy="94" r="28" fill="${KB}" stroke="${KS}" stroke-width="4"/>` + (SP === 'cheesecake' ? (() => { const id = 'ph' + (++clipN); return `<clipPath id="${id}"><circle cx="100" cy="94" r="28"/></clipPath><g clip-path="url(#${id})">${drip(80)}</g><circle cx="100" cy="94" r="28" fill="none" stroke="${KS}" stroke-width="4"/>`; })() : '') + face(100, 98, 0.8, 'happy') + (SP === 'mond' ? moon(100, 76, 0.8) : '');
  const bottom = `<path d="${ZIG} C156 150 132 176 100 176 C68 176 44 152 46 118Z" fill="${SPECIES[SP].egg}" stroke="${KS}" stroke-width="4" stroke-linejoin="round"/>`;
  const cap = `<g transform="rotate(-18 100 60)"><path d="M70 64 L80 52 L90 62 L100 50 L110 62 L120 52 L130 64 C128 40 116 28 100 28 C84 28 72 40 70 64Z" fill="${SPECIES[SP].egg}" stroke="${KS}" stroke-width="4" stroke-linejoin="round"/></g>`;
  return shadow(48) + head + bottom + cap + sparkle(36, 70) + sparkle(166, 82) + sparkle(150, 40);
}
// Matschflecken: feste Plätze je Größe (Augen und Wannenrand bleiben frei), Reihenfolge = zuerst sichtbar
const DIRT_MAX = 11;
const dirtCache = {};
function dirtSpots(stage) {
  if (dirtCache[stage]) return dirtCache[stage];
  const g = GEO[stage] || GEO.baby, out = [];
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
  for (let t = 0; t < 2000 && out.length < DIRT_MAX - 2; t++) {
    const a = rnd(0, Math.PI * 2), q = Math.sqrt(rnd(0.05, 0.72)), x = g.cx + Math.cos(a) * g.rx * q, y = g.cy + Math.sin(a) * g.ry * q, r = rnd(5.5, 8);
    if (y > 152 || [-1, 1].some(d => Math.hypot(x - g.cx - d * 14 * g.s, y - g.fy) < 12) || out.some(o => Math.hypot(o.x - x, o.y - y) < 13)) continue;
    out.push({ x, y, r });
  }
  for (const d of [-1, 1]) out.push({ x: g.cx + d * g.rx * 0.62, y: g.cy - g.ry * 0.98, r: 5 });
  return (dirtCache[stage] = out);
}
const dirtBlob = (o, i) => `<g data-s="${i}" fill="#7a4e2d" stroke="#5b371d" stroke-width="1"><ellipse cx="${o.x.toFixed(1)}" cy="${o.y.toFixed(1)}" rx="${(o.r * 1.15).toFixed(1)}" ry="${o.r.toFixed(1)}"/><circle cx="${(o.x + o.r).toFixed(1)}" cy="${(o.y + o.r * 0.8).toFixed(1)}" r="${(o.r * 0.4).toFixed(1)}"/></g>`;
const dirtCount = clean => clean >= 60 ? 0 : clean >= 40 ? 2 : clean >= 20 ? 5 : clean > 0 ? 8 : DIRT_MAX;
function catSvg(p, mood, { size = 200, cls = '', dirt = 0 } = {}) {
  usePal(p.species);
  const st = stageOf(p.care_days).id;
  let inner;
  if (st === 'egg') inner = eggSvg(p, mood);
  else {
    const g = GEO[st], worn = p.worn || {};
    const cape = st === 'gross' && SP === 'mond' ? `<path d="M58 92 Q100 108 142 92 L176 180 Q100 194 24 180Z" fill="#3f3a8a" opacity=".9"/>` + sparkle(38, 168, 0.6, '#ffd34d') + sparkle(164, 172, 0.6, '#ffd34d') + sparkle(48, 140, 0.4, '#fff') : '';
    const feet = `<ellipse cx="${100 - g.fr * 1.6}" cy="${g.feet}" rx="${g.fr}" ry="${g.fr * 0.55}" fill="${KF}"/><ellipse cx="${100 + g.fr * 1.6}" cy="${g.feet}" rx="${g.fr}" ry="${g.fr * 0.55}" fill="${KF}"/>`;
    const deco = SP === 'mond' ? moon(g.cx, g.my, g.ms) : !worn.hat ? berry(g.cx, g.cy - g.ry - 6, 1.1 * g.s) : '';
    const sick = mood === 'sick' ? `<g transform="translate(${g.cx + g.rx * 0.35} ${g.cy - g.ry * 0.62}) rotate(30)"><rect x="-13" y="-5" width="26" height="10" rx="5" fill="#ffd7b5" stroke="#d9a77d" stroke-width="1.5"/><path d="M-3 -2v4M3 -2v4" stroke="#d9a77d" stroke-width="1.5"/></g>` : '';
    inner = shadow(g.rx + 4) + cape + `<g class="pet-body">` + catBody(g) + feet + dirtSpots(st).slice(0, dirt).map(dirtBlob).join('') + face(g.cx, g.fy, g.s, mood) + whisk(g.cx, g.wy, g.s) + deco + sick
      + wearNeck(worn.neck, g) + wearEyes(worn.eyes, g) + wearHat(worn.hat, g) + '</g>';
  }
  return `<svg class="pet-svg ${cls} mood-${mood}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}

/* ---------- Zustand ---------- */
const pet = { row: null, channel: null, busy: false, wakeUntil: 0, said: '', lastStage: null, shopSlot: 'snack', ready: false };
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
const petName = p => p.name || (p.care_days < 2 ? 'Euer Ei' : 'Euer Kätzchen');
const memberName = id => state.members.find(m => m.user_id === id)?.display_name || 'jemand';

const LINES = {
  egg: ['*wackel wackel*', 'Hier drin ist es kuschelig.', '*tock tock*', 'Bald bin ich da!'],
  happy: ['Ich hab euch lieb!', 'Schnurr …', 'Was machen wir heute?', 'Heute ist ein schöner Tag!', 'Ihr seid die Besten!'],
  ok: ['Miau?', 'Ein Leckerli wär schön.', 'Streichelst du mich?', 'Habt ihr heute schon was abgehakt?'],
  hungry: ['Ich hab Hunger …', 'Gibt es bald was zu essen?', 'Mein Bauch knurrt!'],
  dirty: ['Ich bin ganz klebrig …', 'Kann mich jemand baden?', 'Iih, überall Matsch!'],
  bored: ['Spielst du mit mir?', 'Mir ist langweilig …', 'Wollen wir was spielen?'],
  sad: ['Mir ist so langweilig …', 'Habt ihr mich vergessen?', 'Ich vermisse euch …'],
  sick: ['Mir geht es nicht gut …', 'Etwas Futter würde helfen …'],
  sleep: ['Zzz …', '*schnarch*', 'Zzz … Fischli … Zzz'],
};
function sayLine(st) {
  const p = view();
  if (st.stage.id === 'egg') return p.care_days >= 1 && !st.fed ? 'Wärm mich nochmal, dann schlüpfe ich!' : st.fed ? (p.care_days >= 1 ? 'Morgen nochmal wärmen, dann geht’s los!' : 'Schön warm hier!') : 'Bitte wärm mich!';
  const awake = st.mood !== 'sleep' && st.mood !== 'sick';
  // Bedürfnisse zuerst, bei mehreren abwechselnd (jede Minute)
  const want = awake ? [!st.fed && [`Zeit fürs ${st.meal.name}!`, ...LINES.hungry], st.dirty && LINES.dirty, st.bored && LINES.bored].filter(Boolean) : [];
  const min = Math.floor(Date.now() / 60000);
  if (want.length) { const l = want[min % want.length]; return l[Math.floor(min / want.length) % l.length]; }
  if (st.fed && p.last_fed_at && now() - new Date(p.last_fed_at) < 3 * 3600e3 && st.mood !== 'sleep') {
    return p.last_fed_by === state.user.id ? 'Danke fürs Futter! Mmmh!' : `${memberName(p.last_fed_by)} hat mich gefüttert!`;
  }
  const arr = LINES[st.mood] || LINES.ok;
  return arr[Math.floor(Date.now() / 60000) % arr.length];
}

/* ---------- Laden & Live-Updates ---------- */
// Nur Testversion: spielt die Datenbank-Funktionen auf diesem Gerät nach, das echte Kätzchen bleibt unberührt
const TEST_RPC = {
  np_pet_feed(p, st) {
    if (st.fed) throw new Error('pet_already_fed');
    const { mday, meal } = mealNow(st.day, st.hour);
    return [{ last_fed_day: mday, last_fed_by: state.user.id, last_fed_at: new Date(now()).toISOString(), meals: { ...st.eaten, day: mday, [meal.id]: state.user.id } }, 15, PAY.meal, `hat ${meal.name} serviert (+1 Münze)`];
  },
  np_pet_pat(p, st) {
    const first = p.pats?.[state.user.id] !== st.day;
    return [{ pats: { ...p.pats, [state.user.id]: st.day } }, 3, first ? PAY.pat : 0, first && 'hat gestreichelt (+1 Münze)'];
  },
  np_pet_buy(p, st, { p_item }) {
    const it = ITEMS.find(i => i.id === p_item), snack = it.slot === 'snack';
    if (!snack && p.owned?.includes(p_item)) throw new Error('pet_owned');
    if (p.coins < it.price) throw new Error('pet_coins');
    return [snack ? {} : { owned: [...(p.owned || []), p_item], worn: { ...p.worn, [it.slot]: p_item } }, { milch: 8, fisch: 12, torte: 22 }[p_item] || 0, -it.price, snack ? 'hat einen Snack spendiert' : 'hat etwas im Shop gekauft'];
  },
  np_pet_wear(p, st, { p_item, p_on }) {
    const worn = { ...p.worn }, { slot } = ITEMS.find(i => i.id === p_item);
    if (p_on) worn[slot] = p_item; else delete worn[slot];
    return [{ worn }, 0, 0, ''];
  },
  np_pet_play(p, st, { p_game, p_score }) {
    const mine = p.games?.[state.user.id] || {}, old = mine[p_game], bath = p_game === 'bad', at = new Date(now()).toISOString(), first = old?.day !== st.day;
    const best = bath ? null : old?.best == null ? p_score : Math[p_game === 'paare' ? 'min' : 'max'](old.best, p_score);
    return [{ games: { ...p.games, [state.user.id]: { ...mine, [p_game]: { best, day: st.day } } }, ...(bath ? { clean: 100, clean_at: at } : { fun: Math.min(100, st.fun + 50), fun_at: at }) },
      first ? 6 : 2, first ? PAY.game : 0, first && (bath ? 'hat gebadet: alles wieder sauber (+1 Münze)' : 'hat gespielt (+1 Münze)')];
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
const PET_ERR = { pet_already_fed: 'Diese Mahlzeit gab es schon. Bis zur nächsten!', pet_coins: 'Dafür reichen die Münzen noch nicht.', pet_owned: 'Das habt ihr schon.', pet_egg: 'Snacks gibt es erst, wenn das Kätzchen geschlüpft ist.', pet_bad_name: 'Der Name darf 1 bis 16 Zeichen haben.', pet_bad_msg: 'Die Botschaft darf bis zu 140 Zeichen haben.', pet_bad_species: 'Diese Katze gibt es nicht.' };
const petErr = e => { const m = String(e?.message || ''); const k = Object.keys(PET_ERR).find(k => m.includes(k)); return k ? PET_ERR[k] : errText(e); };

function setRow(r) {
  if (!r) return;
  if (!r.shift && r.shift !== 0) pet.row = r; // r mit shift = Teststand, die echte Zeile bleibt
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
  room.className = 'pet-room room-' + (p.worn?.room || 'nacht') + (st.night ? ' is-night' : '');
  $('pet-name').textContent = petName(p);
  $('pet-stage-lbl').textContent = st.stage.id === 'egg' ? `Ei · Tag ${p.care_days + 1}` : `${st.stage.label} · ${p.care_days} ${p.care_days === 1 ? 'Tag' : 'Tage'} umsorgt`;
  $('pet-coins').textContent = p.coins;
  $('pet-streak').textContent = p.streak || 0;
  $('pet-streak-w').title = 'Tage in Folge, an denen ihr beide reingeschaut habt';
  const stageEl = $('pet-cat');
  if (!pet.anim) stageEl.innerHTML = catSvg(p, st.mood, { size: 220, cls: 'big', dirt: st.dirt });
  $('pet-zzz').hidden = st.mood !== 'sleep';
  const unread = p.msg && !p.msg_read && p.msg_from !== state.user.id;
  const line = pet.said || sayLine(st);
  $('pet-say').textContent = line;
  // Werte
  const egg = st.stage.id === 'egg';
  const who = id => id === state.user.id ? 'du' : esc(memberName(id));
  const nextMeal = MEALS[(MEALS.indexOf(st.meal) + 1) % 3];
  const hungerTxt = egg ? (st.fed ? `Warm 🔥 · heute von ${p.last_fed_by === state.user.id ? 'dir' : esc(memberName(p.last_fed_by))}` : 'Will gewärmt werden')
    : st.unfed >= 3 ? 'Sehr hungrig 🤒' : st.unfed >= 2 ? 'Hungrig seit gestern 🥺' : st.fed ? `Satt 😋 bis ${nextMeal.from} Uhr` : `Will ${st.meal.name} ${st.meal.icon}`;
  const mealList = egg ? '' : `<div class="pet-meals">${MEALS.map(m => `<span class="${st.eaten[m.id] ? 'ok' : m === st.meal ? 'now' : ''}">${m.icon} ${st.eaten[m.id] ? '✓ ' + who(st.eaten[m.id]) : m === st.meal ? 'jetzt' : MEALS.indexOf(m) < MEALS.indexOf(st.meal) ? 'verpasst' : `ab ${m.from}`}</span>`).join('')}</div>`;
  const grow = st.next ? `Noch ${st.next.from - p.care_days} ${st.next.from - p.care_days === 1 ? 'Tag' : 'Tage'} Pflege bis „${st.next.id === 'baby' ? 'Schlüpfen' : st.next.label}“` : 'Ausgewachsen ✨';
  $('pet-stats').innerHTML = `
    <div class="pet-stat"><span>${egg ? 'Wärme' : 'Futter'}</span>${bar(st.fed ? 100 : st.unfed ? Math.max(5, 35 - (st.unfed - 1) * 15) : 45, st.fed ? 'ok' : st.unfed ? 'warn' : 'mid')}<small>${hungerTxt}</small>${mealList}</div>
${st.stage.id === 'egg' ? '' : `
    <div class="pet-stat"><span>Sauber</span>${bar(st.clean, st.clean >= 60 ? 'ok' : st.clean >= NEED ? 'mid' : 'warn')}<small>${st.clean >= 60 ? 'Blitzblank ✨' : st.clean >= NEED ? 'Ein paar Flecken' : st.clean ? 'Muss gebadet werden 🧼' : 'Total verdreckt 🥺'}</small></div>
    <div class="pet-stat"><span>Spielen</span>${bar(st.fun, st.fun >= 60 ? 'ok' : st.fun >= NEED ? 'mid' : 'warn')}<small>${st.fun >= 60 ? 'Ausgetobt 😸' : st.fun >= NEED ? 'Hätte bald wieder Lust' : st.fun ? 'Will spielen 🧶' : 'Furchtbar gelangweilt 🥺'}</small></div>`}
    <div class="pet-stat"><span>Laune</span>${bar(st.happy, st.happy >= 50 ? 'ok' : st.happy >= 25 ? 'mid' : 'warn')}<small>${st.dirty && st.bored ? 'Will baden und spielen' : st.dirty ? 'Erst baden, dann geht’s besser' : st.bored ? 'Erst spielen, dann geht’s besser' : st.happy >= 70 ? 'Super glücklich' : st.happy >= 50 ? 'Zufrieden' : st.happy >= 25 ? 'Geht so' : 'Traurig'}</small></div>
    <div class="pet-stat"><span>Wachsen</span>${bar(st.next ? (p.care_days - st.stage.from) / (st.next.from - st.stage.from) * 100 : 100, 'grow')}<small>${grow}</small></div>`;
  // Knöpfe
  const feed = $('pet-feed');
  feed.innerHTML = egg ? '🔥 Wärmen' : '🍽️ Füttern';
  feed.disabled = st.fed || pet.busy;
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
function bounce(cls, ms = 900) { const c = $('pet-cat'); c.classList.remove(cls); void c.offsetWidth; c.classList.add(cls); setTimeout(() => c.classList.remove(cls), ms); }
function say(t, ms = 4000) { pet.said = t; $('pet-say').textContent = t; clearTimeout(pet.sayT); pet.sayT = setTimeout(() => { pet.said = ''; paint(); }, ms); }
function notifyPartner(what) { sb.functions.invoke('np-push', { body: { action: 'pet', what } }).catch(() => {}); }

async function feed() {
  if (pet.busy || !pet.row) return;
  const st = status(), egg = st.stage.id === 'egg';
  pet.busy = true; pet.wakeUntil = Date.now() + 120000; paint();
  try {
    setRow(await rpc('np_pet_feed'));
    if (egg && stageOf(pet.row.care_days).id === 'egg') { bounce('wobble', 1200); fx('🔥', 4); say('Ahh, schön warm! (+1 Münze)'); }
    else if (!egg) { $('pet-bowl').textContent = st.meal.icon; $('pet-bowl').hidden = false; bounce('chomp', 1400); fx('💜', 5); say(`Mmmh, ${st.meal.name}! Danke! (+1 Münze)`); setTimeout(() => { $('pet-bowl').hidden = true; }, 1500); }
    if (!TEST) notifyPartner('fed');
  } catch (e) { toast(petErr(e)); } finally { pet.busy = false; paint(); }
}
let patT = 0;
async function pat() {
  if (!pet.row) return;
  pet.wakeUntil = Date.now() + 120000;
  const egg = stageOf(pet.row.care_days).id === 'egg';
  bounce(egg ? 'wobble' : 'squish', 700); fx(egg ? '✨' : '💜', 3);
  if (!egg) say(['Schnurr …', 'Mehr!', 'Hihi, das kitzelt!', 'Prrrr …'][Math.floor(Math.random() * 4)], 2500);
  if (Date.now() - patT < 1500) return; // nicht jedes Antippen speichern
  patT = Date.now();
  try { const before = view().coins, r = await rpc('np_pet_pat'); setRow(r); if (r.coins > before) toast('+1 Münze fürs Streicheln'); } catch (e) { console.warn(e); }
}

/* Shop */
// Anprobe: { Platz: Sache }, nur in der Vorschau, kostet nichts und wird nicht gespeichert
let tryOn = {};
function renderShop() {
  const p = view();
  $('shop-coins').textContent = p.coins;
  $('shop-tabs').innerHTML = SLOTS.map(([id, l]) => `<button type="button" class="chip${pet.shopSlot === id ? ' on' : ''}" data-slot="${id}">${l}</button>`).join('');
  const egg = p.care_days < 2;
  $('shop-list').innerHTML = (pet.shopSlot === 'room' ? [{ id: 'nacht', slot: 'room', price: 0, icon: '🌙', name: 'Nachtzimmer', free: true }] : []).concat(ITEMS.filter(i => i.slot === pet.shopSlot)).map(i => {
    const owned = i.free || p.owned?.includes(i.id), worn = (p.worn?.[i.slot] || (i.slot === 'room' ? 'nacht' : '')) === i.id;
    let btn;
    if (i.slot === 'snack') btn = `<button type="button" class="btn small-btn primary" data-buy="${i.id}" ${p.coins < i.price || egg ? 'disabled' : ''}>🪙 ${i.price}</button>`;
    else if (owned) btn = `<button type="button" class="btn small-btn${worn ? '' : ' primary'}" data-wear="${i.id}" data-on="${worn ? 0 : 1}">${worn ? (i.slot === 'room' ? 'Aktiv' : 'Ausziehen') : (i.slot === 'room' ? 'Einrichten' : 'Anziehen')}</button>`;
    else btn = `<button type="button" class="btn small-btn primary" data-buy="${i.id}" ${p.coins < i.price ? 'disabled' : ''}>🪙 ${i.price}</button>`;
    return `<li class="shop-item${worn ? ' worn' : ''}"><span class="shop-ico">${i.icon}</span><span class="shop-name">${esc(i.name)}${i.note ? `<small>${i.note}</small>` : ''}${owned && i.slot !== 'snack' ? '<small>gehört euch</small>' : i.slot !== 'snack' ? `<button type="button" class="shop-try" data-try="${i.id}" aria-pressed="${tryOn[i.slot] === i.id}">${tryOn[i.slot] === i.id ? (i.slot === 'room' ? '✓ Wird gezeigt' : '✓ Anprobiert') : (i.slot === 'room' ? '👀 Ansehen' : '👀 Anprobieren')}</button>` : ''}</span>${btn}</li>`;
  }).join('');
  $('shop-note').textContent = egg && pet.shopSlot === 'snack' ? 'Snacks gibt es, sobald das Kätzchen geschlüpft ist. Sachen zum Anziehen könnt ihr schon kaufen.' : 'Münzen gibt es fürs Füttern, Streicheln, Spielen, abgehakte To-dos, neue Einträge und wenn ihr beide am selben Tag reinschaut.';
  const trying = Object.keys(tryOn).length > 0, look = { ...p.worn, ...tryOn };
  $('shop-preview').className = 'shop-preview room-' + (look.room || 'nacht');
  // Als Ei kann man nichts anziehen: dann zeigt die Anprobe es schon geschlüpft
  $('shop-preview').innerHTML = catSvg({ ...p, care_days: trying ? Math.max(2, p.care_days) : p.care_days, worn: look }, 'happy', { size: 120 });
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
      if (it.slot === 'snack') { $('d-pet-shop').close(); bounce('chomp', 1400); fx(it.icon, 4); say(`${it.name}! Danke! 💜`); }
      else toast(`${it.name} gekauft`);
    } else if (w) {
      delete tryOn[ITEMS.find(i => i.id === w.dataset.wear)?.slot || 'room'];
      if (w.dataset.wear === 'nacht') { const cur = view().worn?.room; if (cur) setRow(await rpc('np_pet_wear', { p_item: cur, p_on: false })); }
      else setRow(await rpc('np_pet_wear', { p_item: w.dataset.wear, p_on: w.dataset.on === '1' }));
    }
  } catch (err) { toast(petErr(err)); }
  if ($('d-pet-shop').open) renderShop();
}

/* Name & Botschaft */
function renderSpecies() {
  const grown = { ...pet.row, care_days: Math.max(pet.row.care_days, 9) };
  $('pn-species').innerHTML = Object.entries(SPECIES).map(([id, sp]) => `<button type="button" class="pn-sp${(pet.row.species || 'mond') === id ? ' on' : ''}" data-sp="${id}">${catSvg({ ...grown, species: id, worn: {} }, 'happy', { size: 90 })}<span>${esc(sp.name)}</span></button>`).join('');
  $('pn-preview').innerHTML = catSvg({ ...pet.row, care_days: Math.max(pet.row.care_days, 2) }, 'happy', { size: 110 });
}
function openName() {
  $('pn-input').value = pet.row.name || '';
  renderSpecies();
  $('d-pet-name').showModal();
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
  try { setRow(await rpc('np_pet_msg', { p_text: $('pm-input').value })); $('d-pet-msg').close(); say('Mach ich! 💌'); fx('💌', 3); notifyPartner('msg'); }
  catch (e) { toast(petErr(e)); }
}

/* Schlüpfen / Wachsen feiern */
function celebrate(from, to) {
  const order = STAGES.map(s => s.id);
  if (order.indexOf(to) <= order.indexOf(from)) return;
  if (state.tab !== 'pet') { toast(to === 'baby' ? '🐣 Das Ei ist geschlüpft! Schau mal rein.' : `✨ ${petName(pet.row)} ist gewachsen!`); return; }
  pet.anim = true;
  const c = $('pet-cat');
  if (to === 'baby') {
    c.innerHTML = catSvg({ ...pet.row, care_days: 1 }, 'ok', { size: 220, cls: 'big' });
    bounce('wobble', 1200);
    setTimeout(() => { c.innerHTML = `<svg class="pet-svg big" viewBox="0 0 200 200" width="220" height="220">${hatchSvg(pet.row.species)}</svg>`; bounce('pop', 700); fx('✨', 6); }, 1300);
    setTimeout(() => { pet.anim = false; paint(); bounce('pop', 700); fx('💜', 6); say('Hallo! Ich bin da! 💜', 6000); if (!pet.row.name) setTimeout(openName, 1200); }, 3000);
  } else {
    bounce('pop', 700); fx('✨', 8);
    setTimeout(() => { pet.anim = false; paint(); bounce('pop', 700); say(`Ich bin gewachsen! ✨`, 6000); }, 600);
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
$('pn-species').addEventListener('click', async e => {
  const b = e.target.closest('[data-sp]'); if (!b || b.classList.contains('on')) return;
  try { setRow(await rpc('np_pet_species', { p_species: b.dataset.sp })); renderSpecies(); } catch (err) { toast(petErr(err)); }
});
$('pn-input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveName(); } });
$('pm-send').onclick = sendMsg;
$('pet-msg').addEventListener('click', async e => {
  if (e.target.id !== 'pet-msg-ok') return;
  try { setRow(await rpc('np_pet_msg_seen')); fx('💜', 4); } catch (err) { toast(petErr(err)); }
});
$('pet-buddy').onclick = () => { state.tab = 'pet'; window.NP.store?.set('tab', 'pet'); window.NP.render(); window.scrollTo({ top: 0 }); };
$('pet-help-btn').onclick = () => $('d-pet-help').showModal();

$('pet-test-ff').onclick = () => { testState({ shift: testState().shift + 6 }); pet.said = ''; paint(); };
$('pet-test-reset').onclick = () => { window.NP.store.set('petTest3', null); pet.said = ''; paint(); };

/* ---------- Admin: Kätzchen bearbeiten (nur Admin, im Admin-Bereich) ---------- */
const ad = { row: null, log: [] };
const STAGE_DAYS = { egg: 0, baby: 2, kind: 9, gross: 29 };
async function adminLoad() {
  const box = $('ad-pet-form');
  if (!box) return;
  box.innerHTML = '<p class="muted small">Lade Kätzchen …</p>';
  try { ad.row = await rpc('np_admin_pet'); } catch (e) { box.innerHTML = `<p class="muted small">${esc(petErr(e))}</p>`; return; }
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
      <label>Art<select id="adp-species">${Object.entries(SPECIES).map(([k, v]) => `<option value="${k}"${k === r.species ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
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
  const worn = {};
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

window.NPpet = {
  tabHtml, bnavHtml, paint, catSvg, adminLoad, get row() { return view(); }, PAY,
  // für play.js
  TEST, now, status, rpc, setRow, needs, testState, dirtSpots, dirtBlob, dirtCount,
  wake() { pet.wakeUntil = Date.now() + 120000; paint(); },
  cheer(t) { paint(); bounce('squish', 700); fx('💜', 5); say(t); },
};
}
