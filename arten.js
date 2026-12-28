/* ---------- Haustier: alle Tierarten (Farben, Körper, Ei). Gezeichnet wird in pet.js ----------
   Neue Art = Eintrag hier + in np_pet_species und np_admin_pet_save (Datenbank) erlauben.
   Farben: b Körper, s Rand, l Bauch, i Ohr innen, f Pfoten, w Schnurrhaare, egg Ei; optional o Ohren, t Schwanz, blush Wangen, linie Mund und geschlossene Augen
   Zeichenteile bekommen g (Maße aus pet.js, dazu st = Größe und worn = Kleidung):
   innen im Körper (unter dem Bauch, mit bauchUnten darüber), oben auf dem Kopf, hinten hinter dem Körper, vorn vor dem Körper, ei auf der Eierschale (ei(true) = nur die untere Hälfte).
   Wer keine Katze ist, bringt mit koerper(g) und kopf() (beim Schlüpfen) alles selbst mit, geo sagt, wo Gesicht, Hut und Schal sitzen. */
window.NParten = ({ INK, sparkle, berry, moon, drip, crust, heartPath, uid }) => {
const heart = (x, y, s, c) => `<path transform="translate(${x - 50 * s} ${y - 48 * s}) scale(${s})" d="${heartPath}" fill="${c}"/>`;
const spots = (c, pts, r = 4, k = 0.8) => pts.map(([x, y, q = r]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q * k}" fill="${c}"/>`).join('');
const rund = (n, fn) => Array.from({ length: n }, (_, k) => fn(k * 2 * Math.PI / n)).join('');
const nr = v => v.toFixed(1);
const blossom = (x, y, s, c, rand) => `<g transform="translate(${x} ${y}) scale(${s})">` + rund(5, a => { const p = `${nr(8 * Math.cos(a))} ${nr(8 * Math.sin(a))}`, [px, py] = p.split(' '); return `<ellipse cx="${px}" cy="${py}" rx="7" ry="5" transform="rotate(${Math.round(a * 180 / Math.PI)} ${p})" fill="${c}" stroke="${rand}" stroke-width="1.2"/>`; }) + '<circle r="4" fill="#ffd34d"/></g>';
// Muster sind für die Größe „Kind“ gezeichnet und wachsen mit
const fit = (g, s) => `<g transform="translate(${g.cx} ${g.cy}) scale(${(g.rx / 46).toFixed(3)} ${(g.ry / 54).toFixed(3)}) translate(-100 -124)">${s}</g>`;
const amKopf = (g, s) => g.worn.hat ? '' : `<g transform="translate(${g.cx} ${g.top}) scale(${(g.s / 1.05).toFixed(3)})">${s}</g>`;
const paws = (g, c, dx = g.fr * 1.6) => `<ellipse class="pet-paw l" cx="${100 - dx}" cy="${g.feet}" rx="${g.fr}" ry="${g.fr * 0.55}" fill="${c}"/><ellipse class="pet-paw r" cx="${100 + dx}" cy="${g.feet}" rx="${g.fr}" ry="${g.fr * 0.55}" fill="${c}"/>`;
const verlauf = (id, stops, schraeg) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${schraeg ? 1 : 0}" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const beidseits = fn => fn(-1) + fn(1);

/* Wölkchen */
const puffs = c => c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#8db8e6"/>`).join('') + c.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f9ff"/>`).join('');
const WOLKE = {
  baby: [[100, 128, 32], [72, 140, 22], [128, 140, 22], [100, 152, 24]],
  kind: [[100, 110, 40], [64, 126, 28], [136, 126, 28], [84, 148, 28], [118, 148, 28], [100, 78, 22]],
  gross: [[100, 108, 46], [58, 124, 32], [142, 124, 32], [76, 152, 32], [124, 152, 32], [100, 70, 28], [70, 90, 22], [130, 90, 22]],
};
/* Mini-Drache */
const DR = '#f2685e', DD = '#c94a42', DB = '#ffe2c6', wing = d => `<path d="${d}" fill="#ff9d8c" stroke="${DD}" stroke-width="3" stroke-linejoin="round"/>`;
const DRACHE = {
  baby: { tail: 'M132 160 q30 4 34 -18 q-14 10 -30 6z', wl: 'M64 112 q-26 -10 -30 8 q14 -2 26 10z', wr: 'M136 112 q26 -10 30 8 q-14 -2 -26 10z',
    body: `<ellipse cx="100" cy="132" rx="42" ry="44" fill="${DR}" stroke="${DD}" stroke-width="4"/><ellipse cx="100" cy="150" rx="24" ry="20" fill="${DB}"/>`, horn: 'M82 92l-4-12 12 7z M118 92l4-12-12 7z' },
  kind: { tail: 'M134 158 q40 10 44 -22 l8 -6 -2 12 q-12 28 -50 26z', wl: 'M62 104 q-34 -24 -46 0 q10 -2 14 6 q6 -6 12 2 q8 -4 20 8z', wr: 'M138 104 q34 -24 46 0 q-10 -2 -14 6 q-6 -6 -12 2 q-8 -4 -20 8z',
    body: `<path d="M100 54 C140 54 150 96 148 128 C146 164 126 178 100 178 C74 178 54 164 52 128 C50 96 60 54 100 54Z" fill="${DR}" stroke="${DD}" stroke-width="4"/><ellipse cx="100" cy="148" rx="28" ry="26" fill="${DB}"/><path d="M88 138h24M86 150h28M90 162h20" stroke="#f2c7a0" stroke-width="3" stroke-linecap="round"/>`, horn: 'M76 62l-8-20 18 10z M124 62l8-20-18 10z' },
  gross: { tail: 'M140 160 q46 14 50 -26 l8 -8 0 16 q-12 36 -58 30z', wl: 'M58 100 q-44 -40 -56 -2 q12 -4 16 6 q8 -8 14 2 q10 -6 14 4 q8 -2 16 12z', wr: 'M142 100 q44 -40 56 -2 q-12 -4 -16 6 q-8 -8 -14 2 q-10 -6 -14 4 q-8 -2 -16 12z',
    body: `<path d="M100 44 C146 44 158 92 156 128 C154 168 130 184 100 184 C70 184 46 168 44 128 C42 92 54 44 100 44Z" fill="${DR}" stroke="${DD}" stroke-width="4"/><ellipse cx="100" cy="150" rx="32" ry="30" fill="${DB}"/><path d="M86 138h28M82 152h36M86 166h28" stroke="#f2c7a0" stroke-width="3" stroke-linecap="round"/>`, horn: 'M72 54l-12-26 24 14z M128 54l12-26-24 14z' },
};
/* Pilzling */
const PILZ = {
  baby: { stem: [72, 104, 56, 70, 26], cap: 'M58 112 C56 70 144 70 142 112 Q100 120 58 112Z', dots: [[84, 92, 7], [112, 86, 6], [128, 104, 4]], leaf: '' },
  kind: { stem: [64, 96, 72, 84, 32], cap: 'M38 104 C34 40 166 40 162 104 Q100 116 38 104Z', dots: [[70, 80, 9], [104, 64, 8], [134, 84, 7], [92, 96, 5]], leaf: 'M66 140 q-18 -8 -22 -24 q16 2 24 14z M134 140 q18 -8 22 -24 q-16 2 -24 14z' },
  gross: { stem: [58, 96, 84, 90, 36], cap: 'M22 102 C16 18 184 18 178 102 Q100 118 22 102Z', dots: [[56, 74, 11], [96, 50, 10], [138, 70, 9], [84, 90, 6], [156, 94, 5]], leaf: 'M62 146 q-24 -10 -30 -30 q22 2 32 18z M138 146 q24 -10 30 -30 q-22 2 -32 18z' },
};
/* Kaktusli */
const CG = '#6cc488', CS = '#3d8a55';
const spines = pts => pts.map(([x, y, d]) => `<path d="M${x} ${y} l${d * 5} -4" stroke="#2f6b42" stroke-width="2" stroke-linecap="round"/>`).join('');
const pot = (top, w, h) => `<path d="M${100 - w / 2} ${top} H${100 + w / 2} L${92 + w / 2} ${top + h} H${108 - w / 2}Z" fill="#d97a4a" stroke="#a9552d" stroke-width="4" stroke-linejoin="round"/><rect x="${94 - w / 2}" y="${top - 4}" width="${w + 12}" height="14" rx="5" fill="#e8925f" stroke="#a9552d" stroke-width="4"/>`;
const arm = (d, w) => [[CS, w], [CG, w * 0.58]].map(([c, q]) => `<path d="${d}" stroke="${c}" stroke-width="${q}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const KAKTUS = {
  baby: { body: [76, 90, 48, 66, 24], arms: [], sp: [[82, 104, -1], [118, 104, 1], [84, 140, -1], [116, 142, 1]], pot: [148, 64, 32] },
  kind: { body: [72, 62, 56, 96, 28], arms: [['M128 126 h10 a10 10 0 0 0 10 -10 v-14', 18, 'r']], sp: [[78, 80, -1], [122, 82, 1], [80, 130, -1], [120, 134, 1], [100, 70, 1]], pot: [150, 76, 34] },
  gross: { body: [66, 46, 68, 116, 34], arms: [['M130 122 h14 a12 12 0 0 0 12 -12 v-22', 22, 'r'], ['M70 134 h-14 a12 12 0 0 1 -12 -12 v-16', 22, 'l']], sp: [[72, 70, -1], [128, 72, 1], [72, 140, -1], [128, 142, 1], [90, 58, -1], [112, 60, 1]], pot: [154, 86, 34] },
};
const box = ([x, y, w, h, r], fill, rand) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${rand}" stroke-width="4"/>`;
/* Sternchen */
function star(cy, R, r) {
  const d = 'M' + Array.from({ length: 10 }, (_, k) => { const a = (k * 36 - 90) * Math.PI / 180, q = k % 2 ? r : R; return `${nr(100 + q * Math.cos(a))},${nr(cy + q * Math.sin(a))}`; }).join(' L') + 'Z';
  return `<path d="${d}" fill="#e09a1f" stroke="#e09a1f" stroke-width="18" stroke-linejoin="round"/><path d="${d}" fill="#ffd34d" stroke="#ffd34d" stroke-width="10" stroke-linejoin="round"/>`;
}
/* Mochi-Hase */
const hareEars = (top, len, w, spread) => beidseits(d => { const x = 100 + d * spread; return `<g class="pet-ear ${d < 0 ? 'l' : 'r'}"><ellipse cx="${x}" cy="${top}" rx="${w}" ry="${len}" transform="rotate(${d * 12} ${x} ${top + len})" fill="#fff" stroke="#f0a5b8" stroke-width="4"/><ellipse cx="${x}" cy="${top + 3}" rx="${w * 0.45}" ry="${len * 0.7}" transform="rotate(${d * 12} ${x} ${top + len})" fill="#ffc7d6"/></g>`; });
const HASE = {
  baby: { ears: [90, 20, 9, 14], d: 'M58 150 C58 112 80 104 100 104 C120 104 142 112 142 150 C142 172 124 176 100 176 C76 176 58 172 58 150Z' },
  kind: { ears: [58, 32, 11, 18], d: 'M50 140 C50 92 78 84 100 84 C122 84 150 92 150 140 C150 172 128 180 100 180 C72 180 50 172 50 140Z' },
  gross: { ears: [41, 37, 13, 22], d: 'M40 136 C40 80 74 72 100 72 C126 72 160 80 160 136 C160 176 132 186 100 186 C68 186 40 176 40 136Z' },
};

const KATZE = { gruppe: 'Kätzchen', nase: true, w: '#00000055' };
const TIER = { gruppe: 'Andere Tiere' };
return {
  cheesecake: {
    gruppe: 'Cheesecake-Katzen', name: 'Strawberry-Cheesecake-Katze', kurz: 'Cheesecake', info: 'Erdbeersoße oben, Keksboden unten',
    b: '#fff3d6', s: '#d6ad74', l: '', i: '#ffb3c1', f: '#b97a3e', egg: '#fff3d6', w: '#c9a27a',
    innen: g => drip(g.cy - g.ry + g.ry * 0.42) + crust(g.cy + g.ry * 0.62),
    oben: g => g.worn.hat ? '' : berry(g.cx, g.cy - g.ry - 6, 1.1 * g.s),
    ei: () => crust(146) + spots('#e8455a', [[80, 96], [118, 82], [122, 122], [84, 128], [100, 108]], 6),
  },
  erdbeere: {
    ...KATZE, gruppe: 'Cheesecake-Katzen', name: 'Erdbeer-Katze', kurz: 'Erdbeere', info: 'Erdbeer-Fell mit Cheesecake-Bauch',
    b: '#ff6b81', s: '#c93a52', l: '', i: '#ffd0da', f: '#b97a3e', egg: '#ff8c9d', w: '#7a1f3055', blush: '#ffd0da', augen: 'funkeln',
    innen: g => fit(g, spots('#ffe27a', [[60, 92], [80, 80], [120, 80], [140, 94], [56, 124], [146, 122], [70, 150], [132, 150], [100, 72]], 2, 1.5)
      + '<ellipse cx="100" cy="148" rx="25" ry="23" fill="#fff3d6"/><path d="M75 158 H125 V180 H75Z" fill="#d49a5c"/><path d="M75 158 H125" stroke="#b97a3e" stroke-width="3"/>'),
    oben: g => amKopf(g, '<path d="M-22 6 l6 -16 8 10 8 -14 8 14 8 -10 6 16z" fill="#5fb878" stroke="#3d8a55" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -12 v-10" stroke="#3d8a55" stroke-width="3" stroke-linecap="round"/>'),
    ei: () => spots('#ffe27a', [[76, 88], [104, 78], [126, 98], [70, 122], [98, 112], [124, 134], [84, 150], [108, 158]], 2.6, 1.5) + '<path d="M58 62 q10 6 12 14 q8 -10 16 -8 q6 8 14 16 q8 -8 14 -16 q8 -2 16 8 q2 -8 12 -14 V30 H58Z" fill="#5fb878"/>',
  },
  kuchen: {
    ...KATZE, gruppe: 'Cheesecake-Katzen', name: 'Katze im Cheesecake', kurz: 'Im Kuchen', info: 'sitzt in einem ganzen Cheesecake',
    b: '#fff3d6', s: '#d6ad74', l: '', i: '#ffb3c1', f: '#b97a3e', egg: '#fff3d6', augen: 'zu', ohnePfoten: true,
    geo: {
      baby: { cy: 122, fy: 112, wy: 122, dz: { cy: 108, rx: 36, ry: 22, bis: 128 }, k: 0.75 },
      kind: { cy: 118, fy: 104, wy: 116, feet: 182, dz: { cy: 98, rx: 42, ry: 30, bis: 124 }, k: 0.95 },
      gross: { cy: 118, fy: 98, wy: 111, dz: { cy: 92, rx: 47, ry: 32, bis: 120 }, k: 1.08 },
    },
    innen: g => drip(g.cy - g.ry + g.ry * 0.36),
    vorn: g => `<g transform="translate(100 ${g.feet}) scale(${g.k}) translate(-100 -180)">`
      + '<path d="M20 150 h160 v26 a80 14 0 0 1 -160 0z" fill="#d49a5c" stroke="#a86a32" stroke-width="3"/><path d="M20 136 h160 v18 a80 12 0 0 1 -160 0z" fill="#fff3d6" stroke="#d6ad74" stroke-width="3"/>'
      + '<ellipse cx="100" cy="136" rx="80" ry="12" fill="#e8455a" stroke="#b52a40" stroke-width="3"/><path d="M34 140 q2 10 6 10 q4 0 4 -8 M70 146 q1 12 6 12 q5 0 5 -10 M126 146 q1 10 6 10 q5 0 5 -10 M160 140 q1 8 5 8 q4 0 4 -8" fill="#e8455a" stroke="#e8455a" stroke-width="4" stroke-linecap="round"/>'
      + berry(34, 128, 0.8, -20) + berry(166, 128, 0.8, 20) + berry(64, 134, 0.7, -8) + berry(138, 134, 0.7, 8) + '</g>',
    ei: () => drip(76) + crust(146),
  },
  pastell: {
    ...KATZE, gruppe: 'Cheesecake-Katzen', name: 'Pastell-Cheesecake', kurz: 'Pastell', info: 'rosa, Sahnehäubchen mit Erdbeere',
    def: id => verlauf(id, [[0, '#ffc2cf'], [0.55, '#ffe3e3'], [0.56, '#fff3d6']]), b: '#ffc2cf', s: '#e3a3ae', l: '#fffaf0', i: '#ff9fb3', f: '#c98b4e', egg: '#ffdbe2', augen: 'funkeln',
    innen: g => fit(g, '<path d="M60 170 H140" stroke="#c98b4e" stroke-width="10"/>'),
    oben: g => amKopf(g, '<path d="M-22 4 q-4 -12 8 -14 q0 -12 14 -12 q14 0 14 12 q12 2 8 14z" fill="#fffaf0" stroke="#e8d8c0" stroke-width="2.5"/><path d="M-12 -4 q12 6 24 0" stroke="#e8d8c0" stroke-width="2" fill="none"/>' + berry(0, -26, 1)),
    ei: () => '<path d="M40 128 H160 V180 H40Z" fill="#fff3d6"/>' + crust(156) + [['#e8455a', 78, 92, 20], ['#fff', 112, 78, -30], ['#ffc94a', 126, 108, 40], ['#fff', 88, 116, -10], ['#7cc4a8', 104, 100, 70]].map(([c, x, y, r]) => `<rect x="${x - 5}" y="${y - 2}" width="10" height="4" rx="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  },
  mond: {
    gruppe: 'Kätzchen', name: 'Mondkätzchen', info: 'nachtaktiv, bekommt einen Sternenumhang',
    b: '#9a8ee0', s: '#5d4fb0', l: '#ece8ff', i: '#f7b6d2', f: '#7c6fc9', egg: '#cfc8f5', w: '#5d4fb0',
    hinten: g => g.st !== 'gross' ? '' : '<path d="M58 92 Q100 108 142 92 L176 180 Q100 194 24 180Z" fill="#3f3a8a" opacity=".9"/>' + sparkle(38, 168, 0.6, '#ffd34d') + sparkle(164, 172, 0.6, '#ffd34d') + sparkle(48, 140, 0.4, '#fff'),
    oben: g => moon(g.cx, g.my, g.ms),
    ei: () => moon(100, 92, 1.6) + sparkle(76, 130, 0.8, '#fff') + sparkle(124, 142, 0.6, '#fff') + sparkle(118, 110, 0.5, '#fff'),
  },
  kaffee: {
    ...KATZE, name: 'Milchkaffee', info: 'Milchschaum-Kopf und Herz-Bauch',
    bauchUnten: true, b: '#c99a6e', s: '#8a6240', l: '#fff1df', i: '#f2b7a6', f: '#8a6240', egg: '#d9b48d',
    innen: g => fit(g, '<path d="M40 60 H160 V96 q-10 8 -20 2 q-10 -8 -20 2 q-10 8 -20 0 q-10 -8 -20 0 q-10 8 -20 0 q-10 -6 -20 4Z" fill="#fff8ee"/>' + heart(100, 160, 0.22, '#c99a6e')),
    ei: () => '<path d="M40 30 H160 V88 q-10 8 -20 2 q-10 -8 -20 2 q-10 8 -20 0 q-10 -8 -20 0 q-10 8 -20 0 q-10 -6 -20 4Z" fill="#fff8ee"/>' + heart(100, 132, 0.34, '#fff1df'),
  },
  minz: {
    ...KATZE, name: 'Minz-Schoko', info: 'Minzgrün mit Schokostückchen',
    b: '#a8e6cf', s: '#4f9f80', l: '#fff', i: '#ffc1d0', f: '#4f9f80', egg: '#c3f0df', w: '#2f6b5588', augen: 'funkeln',
    innen: g => fit(g, spots('#5a3a28', [[80, 80], [122, 80], [62, 124], [138, 122], [72, 152], [130, 154], [100, 74]])),
    ei: () => spots('#5a3a28', [[84, 78], [116, 92], [72, 116], [104, 122], [132, 128], [84, 150], [118, 158]], 5),
  },
  pfirsich: {
    ...KATZE, name: 'Pfirsich', info: 'weich, mit Blatt auf dem Kopf',
    b: '#ffc4a3', s: '#e08a63', l: '#fff4ec', i: '#f7b6d2', f: '#e08a63', egg: '#ffd2b8', blush: '#ff7f8f',
    oben: g => amKopf(g, '<path d="M0 0 q-2 -10 -10 -12" stroke="#8a6240" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0 0 q-4 -18 8 -24 q2 14 -8 24z" fill="#7cc47f" stroke="#4f9a55" stroke-width="2"/>'),
    ei: () => '<ellipse cx="128" cy="140" rx="34" ry="42" fill="#ff9f86" opacity=".45"/><path d="M104 40 C84 78 86 140 104 176" stroke="#e08a63" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"/><path d="M100 60 q-2 -20 18 -20 q2 18 -18 20z" fill="#7cc47f" stroke="#4f9a55" stroke-width="2"/>',
  },
  kuerbis: {
    ...KATZE, name: 'Kürbis-Tiger', info: 'orange getigert, perfekt für den Herbst',
    b: '#f4a259', s: '#c06d2a', l: '#fff1dc', i: '#ffd0b0', f: '#c06d2a', egg: '#ffc48a',
    innen: g => fit(g, '<path d="M100 72 v14 M88 74 l2 12 M112 74 l-2 12" stroke="#d47a2a" stroke-width="5" stroke-linecap="round"/>' + [[50, 110], [50, 128], [130, 110], [130, 128], [52, 146], [128, 146]].map(([x, y]) => `<path d="M${x} ${y} q10 4 20 0" stroke="#d47a2a" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')),
    ei: () => '<path d="M100 44 v22 M84 50 l3 18 M116 50 l-3 18 M42 104 q14 6 26 0 M42 126 q14 6 28 0 M46 148 q14 6 26 0 M158 104 q-14 6 -26 0 M158 126 q-14 6 -28 0 M154 148 q-14 6 -26 0" stroke="#d47a2a" stroke-width="7" fill="none" stroke-linecap="round"/>',
  },
  mitternacht: {
    ...KATZE, name: 'Mitternacht', info: 'schwarz mit goldenen Augen',
    b: '#3a3552', s: '#1f1b2e', l: '#575170', i: '#8a7fb0', f: '#1f1b2e', egg: '#4a4468', w: '#ffffff66', blush: '#ff7fa6', augen: 'gold', linie: '#efe9ff',
    hinten: () => sparkle(30, 50, 0.9, '#ffe680') + sparkle(170, 70, 0.6, '#fff') + sparkle(40, 120, 0.5, '#fff'),
    ei: schale => (schale ? [] : [82, 118]).map(x => `<ellipse cx="${x}" cy="112" rx="10" ry="12" fill="#ffd34d"/><ellipse cx="${x}" cy="112" rx="3" ry="9" fill="${INK}"/>`).join('') + sparkle(100, 72, 0.7, '#ffe680') + sparkle(74, 146, 0.6, '#fff') + sparkle(126, 150, 0.5, '#fff'),
  },
  sakura: {
    ...KATZE, name: 'Sakura', info: 'rosa mit Kirschblüte',
    b: '#ffd6e5', s: '#e695b4', l: '#fff', i: '#ff9fc2', f: '#e695b4', egg: '#ffe6ef', augen: 'zu',
    hinten: () => [[30, 60, 30], [170, 90, -20], [160, 40, 50], [36, 150, 10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${r} ${x} ${y})" fill="#ffb3cf"/>`).join(''),
    oben: g => g.worn.hat ? '' : blossom(g.cx - g.rx * 0.65, g.top + 8, g.s, '#ffb3cf', '#e67ea6'),
    ei: () => blossom(82, 96, 1.2, '#ffb3cf', '#e67ea6') + blossom(120, 128, 1.5, '#ffb3cf', '#e67ea6') + blossom(112, 72, 0.7, '#ffb3cf', '#e67ea6') + blossom(78, 148, 0.8, '#ffb3cf', '#e67ea6'),
  },
  galaxie: {
    ...KATZE, name: 'Galaxie', info: 'Sternenhimmel im Fell',
    def: id => verlauf(id, [[0, '#6d5bd0'], [0.55, '#3f63c9'], [1, '#c25fb8']], true), b: '#6d5bd0', t: '#5a62cf', s: '#2c2a6e', l: '#b8b0ff', i: '#ffb3e6', f: '#2c2a6e', egg: '#5a62cf', w: '#ffffff77', augen: 'funkeln', linie: '#f3efff',
    innen: g => fit(g, [[66, 84, 0.5], [130, 96, 0.4], [140, 140, 0.6], [60, 136, 0.35], [110, 74, 0.3]].map(([x, y, s]) => sparkle(x, y, s, '#fff')).join('')),
    ei: () => '<ellipse cx="100" cy="118" rx="62" ry="15" fill="none" stroke="#ffb3e6" stroke-width="6" opacity=".75" transform="rotate(-18 100 118)"/><circle cx="100" cy="118" r="21" fill="#c25fb8"/><path d="M80 124 q20 10 41 -13" stroke="#ffb3e6" stroke-width="6" fill="none" opacity=".9"/>' + sparkle(84, 72, 0.7, '#fff') + sparkle(122, 82, 0.5, '#fff') + sparkle(78, 156, 0.5, '#fff') + sparkle(124, 154, 0.7, '#fff'),
  },
  matcha: {
    ...KATZE, name: 'Matcha-Mochi', info: 'Matcha-grün mit Dango-Spieß',
    b: '#b9d98f', s: '#6f9a45', l: '#f3f8e6', i: '#ffc1d0', f: '#6f9a45', egg: '#d5e9b8', augen: 'zu',
    oben: g => amKopf(g, '<g transform="translate(26 -4)"><path d="M-2 -20 v40" stroke="#c9a46a" stroke-width="3"/><circle cy="-12" r="7" fill="#ffc1d0"/><circle r="7" fill="#fff"/><circle cy="12" r="7" fill="#b9d98f" stroke="#6f9a45" stroke-width="1.5"/></g>'),
    ei: () => '<g transform="rotate(14 100 112)"><path d="M100 60 V170" stroke="#c9a46a" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="84" r="16" fill="#ffc1d0"/><circle cx="100" cy="112" r="16" fill="#fff"/><circle cx="100" cy="140" r="16" fill="#9cc46c" stroke="#6f9a45" stroke-width="2"/></g>',
  },

  wolke: {
    ...TIER, name: 'Wölkchen', info: 'weich, verträumt, schwebt ein bisschen',
    b: '#f4f9ff', s: '#8db8e6', egg: '#dcecfb', schwebt: true,
    geo: {
      baby: { cy: 138, rx: 40, ry: 34, top: 98, fy: 134, s: 0.9, dz: { cy: 136, rx: 44, ry: 30 } },
      kind: { cy: 122, rx: 54, ry: 48, top: 62, fy: 118, s: 1.05, feet: 176, sx: 14, sy: 4, dz: { cy: 122, rx: 56, ry: 38 } },
      gross: { cy: 118, rx: 62, ry: 56, top: 50, fy: 112, s: 1.15, feet: 182, fr: 12, sx: 20, sy: 4, dz: { cy: 118, rx: 66, ry: 46 } },
    },
    hinten: g => g.st !== 'gross' ? '' : '<g opacity=".9">' + ['#ff8a8a', '#ffc46b', '#ffe76b', '#8ee0a1', '#8cc8ff'].map((c, i) => `<path d="M${20 + i * 9} 120 A${80 - i * 9} ${80 - i * 9} 0 0 1 ${180 - i * 9} 120" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('') + '</g>',
    koerper: g => paws(g, '#bcd6f2') + (g.st === 'baby' ? '' : beidseits(d => `<ellipse cx="${100 + d * (g.st === 'kind' ? 62 : 78)}" cy="${g.fy + 8}" rx="9" ry="7" fill="#bcd6f2"/>`)) + puffs(WOLKE[g.st]),
    oben: g => (g.st === 'kind' && !g.worn.hat ? '<path d="M100 40c-6 9-10 14-10 19a10 10 0 0 0 20 0c0-5-4-10-10-19z" fill="#7fb4ee"/>' : '')
      + (g.st === 'gross' && !g.worn.neck ? '<path d="M62 142 Q100 160 138 142 L138 152 Q100 170 62 152Z" fill="#ff8a8a"/><path d="M120 152 l10 22 10-4 -8-20z" fill="#ff8a8a"/>' : ''),
    kopf: () => puffs([[100, 92, 26], [80, 100, 18], [120, 100, 18]]),
    ei: () => spots('#fff', [[82, 128, 13], [96, 122, 16], [112, 130, 11], [122, 88, 8], [131, 92, 6], [84, 156, 9], [94, 153, 11]], 9, 1),
  },
  drache: {
    ...TIER, name: 'Mini-Drache', info: 'frech, verspielt, pustet Herzchen statt Feuer',
    b: DR, s: DD, egg: '#ffb3a6',
    geo: {
      baby: { cy: 132, rx: 42, ry: 44, fy: 124, s: 0.95, feet: 176, fr: 10 },
      kind: { cy: 116, rx: 48, ry: 62, fy: 96, s: 1.05, fr: 12 },
      gross: { cy: 114, rx: 56, ry: 70, fy: 90, s: 1.15, fr: 14 },
    },
    koerper: g => { const D = DRACHE[g.st]; return `<g class="pet-tail"><path d="${D.tail}" fill="${DR}" stroke="${DD}" stroke-width="3" stroke-linejoin="round"/></g><g class="pet-wing l">${wing(D.wl)}</g><g class="pet-wing r">${wing(D.wr)}</g>${D.body}<path d="${D.horn}" fill="${DB}" stroke="${DD}" stroke-width="2.5" stroke-linejoin="round"/>` + paws(g, DD); },
    oben: g => g.st === 'gross' && ['happy', 'ok', 'bliss'].includes(g.mood) ? heart(161, 50, 0.22, '#ff6b8a') + heart(173, 29, 0.14, '#ff9db1') : '',
    kopf: () => `<circle cx="100" cy="94" r="30" fill="${DR}" stroke="${DD}" stroke-width="4"/><path d="M84 66l-4-12 12 8z M116 66l4-12-12 8z" fill="${DB}" stroke="${DD}" stroke-width="2"/>`,
    ei: () => [[70, 110], [90, 96], [112, 112], [128, 140], [78, 150], [104, 146]].map(([x, y]) => `<path d="M${x} ${y}l8 -10 8 10z" fill="#e0574e" opacity=".55"/>`).join(''),
  },
  pilz: {
    ...TIER, name: 'Pilzling', info: 'gemütlich, wächst mit Blümchen auf dem Hut',
    b: '#fff1dc', s: '#d9b98f', egg: '#fff1dc',
    geo: {
      baby: { cy: 126, rx: 38, ry: 46, top: 84, fy: 134, s: 0.85, feet: 176, sx: 20, sy: 2, nw: 26, dz: { cy: 122, rx: 30, ry: 32 }, pf: [80, 100] },
      kind: { cy: 116, rx: 50, ry: 56, top: 60, fy: 134, s: 1, feet: 182, fr: 11, sx: 30, sy: 4, nw: 34, dz: { cy: 108, rx: 38, ry: 42 }, pf: [72, 90] },
      gross: { cy: 110, rx: 62, ry: 66, top: 43, fy: 138, s: 1.15, feet: 188, fr: 12, sx: 40, sy: 6, nw: 40, dz: { cy: 102, rx: 44, ry: 50 }, pf: [62, 84] },
    },
    koerper: g => { const P = PILZ[g.st]; return (P.leaf ? `<path d="${P.leaf}" fill="#7cc47f" stroke="#4f9a55" stroke-width="3" stroke-linejoin="round"/>` : '') + box(P.stem, '#fff1dc', '#d9b98f') + `<path d="${P.cap}" fill="#e2483d" stroke="#a8322b" stroke-width="4" stroke-linejoin="round"/>` + spots('#fff', P.dots) + paws(g, '#d9b98f'); },
    oben: g => g.st === 'gross' && !g.worn.hat ? '<g transform="translate(132 34)">' + rund(5, a => `<circle cx="${nr(8 * Math.cos(a))}" cy="${nr(8 * Math.sin(a))}" r="6" fill="#ffd3e1"/>`) + '<circle r="5" fill="#ffc94a"/></g>' : '',
    kopf: () => '<rect x="76" y="78" width="48" height="50" rx="22" fill="#fff1dc" stroke="#d9b98f" stroke-width="4"/><path d="M70 84 C70 56 130 56 130 84Z" fill="#e2483d" stroke="#a8322b" stroke-width="3"/>' + spots('#fff', [[88, 72, 5], [110, 68, 4]]),
    kopfGesicht: [100, 100, 0.75],
    ei: () => spots('#e8695f', [[80, 100, 9], [116, 84, 7], [122, 132, 10], [84, 146, 7]], 9, 1),
  },
  kaktus: {
    ...TIER, name: 'Kaktusli', info: 'pflegeleicht und stachelig-lieb, blüht wenn es groß ist',
    b: CG, s: CS, egg: '#bfe8c9',
    geo: {
      baby: { cy: 122, rx: 30, ry: 32, top: 92, fy: 118, s: 0.85, sx: 12, sy: 2, nw: 20, dz: { cy: 120, rx: 21, ry: 26, bis: 142 } },
      kind: { cy: 108, rx: 34, ry: 46, top: 64, fy: 100, s: 1, sx: 14, sy: 4, nw: 26, dz: { cy: 106, rx: 25, ry: 40, bis: 142 } },
      gross: { cy: 102, rx: 40, ry: 56, top: 48, fy: 96, s: 1.15, sx: 18, sy: 6, nw: 32, dz: { cy: 98, rx: 31, ry: 48, bis: 144 } },
    },
    koerper: g => { const K = KAKTUS[g.st]; return K.arms.map(([d, w, seite]) => `<g class="pet-wing ${seite}">${arm(d, w)}</g>`).join('') + box(K.body, CG, CS) + spines(K.sp) + pot(...K.pot); },
    oben: g => g.st === 'gross' && !g.worn.hat ? '<g transform="translate(100 40)">' + rund(6, a => { const x = nr(9 * Math.cos(a)), y = nr(9 * Math.sin(a)); return `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" transform="rotate(${Math.round(a * 180 / Math.PI)} ${x} ${y})" fill="#ff7aa8"/>`; }) + '<circle r="6" fill="#ffd34d"/></g>' : '',
    kopf: () => box([76, 66, 48, 66, 24], CG, CS) + spines([[84, 78, -1], [116, 80, 1]]), kopfGesicht: [100, 96, 0.75],
    ei: () => spines([[80, 100, 1], [110, 90, -1], [120, 130, 1], [86, 140, -1], [100, 116, 1], [112, 152, -1]]),
  },
  stern: {
    ...TIER, name: 'Sternchen', info: 'leuchtet, je glücklicher es ist, und zieht Funken hinter sich her',
    b: '#ffd34d', s: '#e09a1f', egg: '#3b4290', eiRand: '#262b66',
    geo: {
      baby: { cy: 134, rx: 30, ry: 36, top: 92, fy: 134, s: 0.8, sx: 10, sy: 6, nw: 24, dz: { cy: 132, rx: 28, ry: 26 } },
      kind: { cy: 124, rx: 40, ry: 50, top: 70, fy: 126, s: 1, fr: 10, sx: 14, sy: 10, nw: 32, dz: { cy: 122, rx: 38, ry: 36 } },
      gross: { cy: 116, rx: 50, ry: 62, top: 50, fy: 120, s: 1.2, fr: 12, sx: 18, sy: 12, nw: 42, dz: { cy: 114, rx: 48, ry: 44 } },
    },
    hinten: g => {
      const an = ['happy', 'bliss', 'wink', 'open', 'chew'].includes(g.mood) ? 1 : ['sad', 'sick', 'sleep'].includes(g.mood) ? 0.25 : 0.65, R = { baby: 56, kind: 74, gross: 92 }[g.st], id = uid();
      const funken = { baby: [], kind: [[40, 70, 0.7, '#ffd34d'], [160, 66, 0.5, '#fff'], [162, 150, 0.6, '#ffd34d']], gross: [[22, 120, 0.9, '#ffd34d'], [176, 58, 0.8, '#fff'], [180, 140, 1, '#ffd34d'], [32, 58, 0.6, '#a9b7ff']] }[g.st];
      return `<defs><radialGradient id="${id}"><stop offset=".35" stop-color="#ffe680" stop-opacity=".9"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient></defs><g opacity="${an}"><circle cx="100" cy="${g.cy}" r="${R}" fill="url(#${id})" opacity=".7"/>`
        + (g.st === 'gross' ? '<path d="M10 150 Q40 120 50 150 Q60 175 80 160" stroke="#a9b7ff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>' : '') + funken.map(f => sparkle(...f)).join('') + '</g>';
    },
    koerper: g => paws(g, '#e09a1f') + star(...{ baby: [130, 44, 23], kind: [120, 60, 31], gross: [112, 76, 40] }[g.st]),
    oben: g => g.st === 'gross' && !g.worn.hat ? '<ellipse cx="100" cy="30" rx="30" ry="8" fill="none" stroke="#ffe680" stroke-width="5"/>' : '',
    kopf: () => star(92, 36, 18), kopfGesicht: [100, 96, 0.7],
    ei: () => sparkle(80, 100, 0.9, '#ffd34d') + sparkle(118, 88, 0.6, '#fff') + sparkle(112, 136, 1, '#ffd34d') + sparkle(84, 148, 0.5, '#fff') + sparkle(100, 66, 0.4, '#fff'),
  },
  hase: {
    ...TIER, name: 'Mochi-Hase', info: 'rund und knuddelig, die Ohren wachsen mit',
    b: '#fff', s: '#f0a5b8', egg: '#ffe1ea',
    geo: {
      baby: { cy: 140, rx: 41, ry: 36, fy: 138, s: 0.9, dz: { cy: 138, rx: 38, ry: 28 } },
      kind: { cy: 132, rx: 49, ry: 48, fy: 122, s: 1.05, dz: { cy: 126, rx: 46, ry: 36 } },
      gross: { cy: 129, rx: 59, ry: 57, fy: 118, s: 1.2, dz: { cy: 122, rx: 54, ry: 42 } },
    },
    koerper: g => { const H = HASE[g.st]; return hareEars(...H.ears) + `<path d="${H.d}" fill="#fff" stroke="#f0a5b8" stroke-width="4"/>` + (g.st === 'baby' ? '' : beidseits(d => `<ellipse cx="${100 + d * (g.st === 'kind' ? 38 : 46)}" cy="150" rx="10" ry="7.5" fill="#ffe1ea"/>`)); },
    oben: g => (g.st === 'gross' && !g.worn.hat ? '<g transform="translate(132 68)"><path d="M0 0 l-14 -9 v18z M0 0 l14 -9 v18z" fill="#ff6b8a"/><circle r="5" fill="#e04a6a"/></g>' : '')
      + (g.st === 'gross' ? '<g transform="translate(150 150) rotate(30)"><path d="M-7 0 L7 0 L0 34Z" fill="#ff9a4a" stroke="#d9702a" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 0 l-6 -12 M0 0 v-14 M4 0 l6 -12" stroke="#6cc488" stroke-width="4" stroke-linecap="round"/></g>' : ''),
    kopf: () => hareEars(62, 18, 8, 12) + '<ellipse cx="100" cy="98" rx="30" ry="26" fill="#fff" stroke="#f0a5b8" stroke-width="4"/>',
    ei: () => spots('#fff', [[80, 96, 8], [118, 86, 6], [122, 130, 9], [86, 146, 7], [102, 118, 5]], 8, 1),
  },
};
};
