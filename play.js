/* ---------- Spielen und Baden: 9 Spiele + Schaumbad ---------- */
{
const { state, $, esc, toast, errText, store } = window.NP;
const P = window.NPpet;
// Testversion (/vorschau/): alles nur auf diesem Gerät (pet.js: testRpc)
const { TEST } = P;

const GAMES = [
  { id: 'fang', icon: '🐟', name: 'Leckerli fangen', how: 'Zieh {n} mit dem Finger hin und her und fang alles Leckere. Jeder Wecker ⏰ gibt 8 Sekunden dazu, aber es fällt immer schneller. Vorsicht vor Gurken!', keys: 'Am PC gehen auch die Pfeiltasten ← →.', unit: n => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}` },
  { id: 'versteck', icon: '📦', name: 'Versteckspiel', how: '{n} hüpft in einen Karton, dann wird gemischt. Tipp auf den richtigen Karton. Jede Runde wird schneller!', unit: n => `${n} ${n === 1 ? 'Runde' : 'Runden'}` },
  // paare2: Früher zählten wenige Züge, jetzt viele Paare. Die alten Rekorde stehen in der Datenbank weiter unter paare
  { id: 'paare2', icon: '🃏', name: 'Paare finden', how: 'Finde Paare, so viele du kannst. Jeder Fehlversuch kostet ein Herz. Sind alle sechs Paare gefunden, gibt es drei Herzen zurück und neue Tiere.', unit: n => `${n} ${n === 1 ? 'Paar' : 'Paare'}` },
  { id: 'turm', icon: '🛏️', name: 'Kissenturm', how: '{n} reitet auf einem Kissen hin und her. Tipp im richtigen Moment, dann landet es auf dem Turm. Was übersteht, fällt ab.', keys: 'Am PC geht auch die Leertaste.', unit: n => `${n} Kissen` },
  // sprung2, wolle2: Beide wurden umgebaut und fangen mit leeren Rekorden an. Die alten stehen in der Datenbank weiter unter sprung und wolle
  { id: 'sprung2', icon: '🌵', name: 'Hindernislauf', how: 'Tippen und {n} springt, zweimal tippen springt höher. Igel rennen dir entgegen, unter Eulen läufst du einfach durch. Fische geben Extrapunkte, nach drei Remplern ist Schluss.', keys: 'Am PC geht auch die Leertaste.', unit: n => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}` },
  { id: 'maus', icon: '🐭', name: 'Mäusejagd', how: 'Tipp auf alle Mäuse, flinke Hamster zählen dreifach. Jeder Wecker ⏰ gibt 8 Sekunden dazu, aber alle werden immer flinker. Und nicht {n} anstupsen!', keys: 'Am PC gehen auch die Tasten 1 bis 9.', unit: n => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}` },
  { id: 'wolle2', icon: '🧶', name: 'Wollknäuel', how: 'Zieh {n} hin und her. Solange du drückst, schießt {n} Herzen und hält das Wollknäuel oben. Es darf nicht herunterfallen, und später kommen noch mehr!', keys: 'Am PC: Pfeiltasten ← → zum Laufen, Leertaste zum Schießen.', unit: n => `${n} Treffer` },
  { id: 'melodie', icon: '🎵', name: 'Katzenmelodie', how: '{n} singt dir eine Melodie vor. Tipp sie in derselben Reihenfolge nach. Jede Runde kommt ein Ton dazu.', keys: 'Am PC gehen auch die Tasten 1 bis 4.', unit: n => `${n} ${n === 1 ? 'Runde' : 'Runden'}` },
  { id: 'fehlt', icon: '🔍', name: 'Wer fehlt?', how: 'Merk dir alle Tiere. Dann zieht {n} den Vorhang zu und eins ist weg. Welches war es?', unit: n => `${n} ${n === 1 ? 'Runde' : 'Runden'}` },
  { id: 'bad', icon: '🛁', name: 'Schaumbad', how: 'Rubbel alle Flecken weg, bis {n} glänzt.', keys: 'Am PC: mit gedrückter Maustaste rubbeln.', noScore: true },
];
const game = id => GAMES.find(g => g.id === id);
const better = (a, b) => b == null || a > b;

const dlg = $('d-pet-play'), body = $('play-body');
let run = 0, stop = null, played = ''; // run: alte Abläufe erkennen und abbrechen
const alive = r => r === run && dlg.open;
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const catName = () => P.row?.name || 'euer Kätzchen';
const Cap = s => s[0].toUpperCase() + s.slice(1);
const cat = (mood, size, dirt = P.status().dirt) => P.catSvg(P.row, mood, { size, dirt });
const roomCls = () => 'room-' + (P.row?.worn?.room || 'nacht');

function reset() { run++; stop?.(); stop = null; return run; }

/* ---------- Rekorde ---------- */
function bests(id) {
  const g = game(id), all = P.row?.games || {};
  const mine = all[state.user.id]?.[id]?.best ?? null;
  const other = state.members.find(m => m.user_id !== state.user.id);
  const theirs = other ? all[other.user_id]?.[id]?.best ?? null : null;
  return { g, mine, theirs, otherName: other?.display_name || '' };
}
// Wer hält den gemeinsamen Rekord? Bei Gleichstand beide
function holder(id) {
  const { mine, theirs } = bests(id);
  return { me: mine != null && !better(theirs ?? mine, mine), them: theirs != null && !better(mine ?? theirs, theirs) };
}
function bestHtml(id) {
  const { mine, theirs, otherName } = bests(id), h = holder(id);
  const line = (name, n, top) => n == null ? '' : `<small${top ? ' class="held"' : ''}><i>${esc(name)}</i> ${n}${top ? ' <span role="img" aria-label="hält den Rekord">🏆</span>' : ''}</small>`;
  return line('Du', mine, h.me) + line(otherName, theirs, h.them) || '<small>Noch kein Rekord</small>';
}
// Pokale über alle Spiele zählen
function cups() {
  const all = GAMES.filter(g => !g.noScore).map(g => holder(g.id)), { otherName } = bests('fang');
  const me = all.filter(h => h.me).length, them = all.filter(h => h.them).length;
  return me + them ? `<p class="pg-cups">🏆 Du ${me}${otherName ? ` · ${esc(otherName)} ${them}` : ''}</p>` : '';
}
async function save(id, score) {
  const g = game(id), { mine } = bests(id), record = !g.noScore && score > 0 && better(score, mine);
  score = Math.min(5000, score);
  const before = P.row.coins;
  const row = await P.rpc('np_pet_play', { p_game: id, p_score: score });
  P.setRow(row);
  return { record, coins: Math.max(0, row.coins - before) };
}

/* ---------- Menü ---------- */
// So viele verschiedene Spiele bringen heute noch Münzen
const payLeft = () => {
  const st = P.status(), mine = P.row?.games?.[state.user.id] || {};
  return Math.max(0, P.rate('game_max') - GAMES.filter(g => !g.noScore && mine[g.id]?.day === st.day).length);
};
function menu() {
  reset();
  const st = P.status(), egg = st.stage.id === 'egg', sick = st.mood === 'sick';
  const hint = egg ? 'Spielen geht, sobald das Ei geschlüpft ist.' : sick ? `${esc(Cap(catName()))} ist zu schlapp zum Spielen. Erst füttern, dann geht’s wieder.` : `${st.bored ? `${esc(Cap(catName()))} will unbedingt spielen!` : 'Ein Spiel am Tag muss sein.'} ${P.rate('game') ? `${payLeft() ? `Heute ${payLeft() === 1 ? 'bringt dir noch ein Spiel' : `bringen dir noch ${payLeft()} verschiedene Spiele`} ${payLeft() === 1 ? '' : 'je '}${P.muenzen(P.rate('game'))}.` : 'Deine Spiel-Münzen für heute hast du schon.'}` : ''}`;
  body.innerHTML = `
    <div class="pg-top"><div class="shop-preview">${cat(egg || sick ? st.mood : 'happy', 120)}</div><div><h2>Spielen</h2><p class="muted small">${hint}</p>${cups()}</div></div>
    <div class="pg-menu">${GAMES.filter(g => !g.noScore).map(g => `<button type="button" class="pg-card" data-game="${g.id}" ${egg || sick ? 'disabled' : ''}><span class="pg-ico" aria-hidden="true">${g.icon}</span><b>${g.name}</b><span>${bestHtml(g.id)}</span></button>`).join('')}</div>
    ${TEST ? '<p class="pg-test">Testversion: Neue Rekorde und Münzen bleiben nur auf diesem Gerät.</p>' : ''}`;
}
function intro(id) {
  reset();
  const g = game(id);
  body.innerHTML = `<div class="pg-mid"><span class="pg-big" aria-hidden="true">${g.icon}</span><h2>${g.name}</h2>
    <p>${esc(Cap(g.how.replaceAll('{n}', catName())))}</p>${g.keys && matchMedia('(hover:hover)').matches ? `<p class="muted small">${g.keys}</p>` : ''}
    <div class="pg-btns"><button type="button" class="btn" ${g.noScore ? 'data-close' : 'data-menu'}>${g.noScore ? 'Abbrechen' : 'Zurück'}</button><button type="button" class="btn primary" data-start="${id}">Los!</button></div></div>`;
  body.querySelector('[data-start]').focus({ preventScroll: true });
}
function board(g, hud, cls = '') {
  body.innerHTML = `<div class="pg-hud"><b>${g.icon} ${g.name}</b><span id="pg-a">${hud[0]}</span><span id="pg-b">${hud[1]}</span></div><div class="pg-stage ${cls}" id="pg-stage" tabindex="-1"></div>`;
  const s = $('pg-stage');
  dlg.scrollTop = 0;
  s.focus({ preventScroll: true });
  return s;
}
async function finish(id, score, head) {
  const r = reset(), g = game(id);
  let res = { record: false, coins: 0 }, failed = '';
  if (score > 0) { try { res = await save(id, score); played = id; } catch (e) { failed = errText(e); } }
  if (!alive(r)) return;
  const { mine, theirs, otherName } = bests(id), h = holder(id);
  // Rekord knacken heißt: besser als ihr beide. Sonst ist es ein persönlicher Rekord
  const title = !res.record ? head : h.me && !h.them ? '🏆 Neuer Rekord!' : 'Dein bester Versuch!';
  const best = g.noScore ? '' : h.them && !h.me ? `Den Rekord hält ${otherName}: ${g.unit(theirs)} 🏆` : h.them ? `Gleichstand mit ${otherName}: ${g.unit(theirs)} 🏆` : !res.record && mine != null ? `Du hältst den Rekord: ${g.unit(mine)} 🏆` : '';
  body.innerHTML = `<div class="pg-mid"><div class="pg-res ${roomCls()}">${cat('happy', 150)}</div>
    <h2>${esc(title)}</h2>
    ${g.noScore ? '' : `<p class="pg-score">${g.unit(score)}</p>`}
    ${best ? `<p class="small">${esc(best)}</p>` : ''}
    <p class="muted small">${[!g.noScore && !res.record && !h.me && mine != null ? `Dein bester Versuch: ${g.unit(mine)}` : '', res.coins ? `+${res.coins} ${res.coins === 1 ? 'Münze' : 'Münzen'}` : ''].filter(Boolean).join(' · ')}</p>
    ${failed ? `<p class="small">Nicht gespeichert: ${esc(failed)}</p>` : ''}
    <div class="pg-btns">${g.noScore ? '<button type="button" class="btn primary" data-close>Fertig</button>' : `<button type="button" class="btn" data-menu>Alle Spiele</button><button type="button" class="btn primary" data-start="${id}">Nochmal</button>`}</div></div>`;
}
function pop(stage, x, y, txt) {
  const s = document.createElement('span');
  s.className = 'pg-pop'; s.textContent = txt; s.style.left = x + 'px'; s.style.top = y + 'px';
  stage.appendChild(s); setTimeout(() => s.remove(), 900);
}
function hop(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

// Fangen und Mäusejagd: Alle 8 Sekunden kommt ein Wecker mit 8 Sekunden. Wer keinen verpasst, spielt weiter,
// und weil es immer schneller wird, gibt es keine höchste mögliche Punktzahl
const CLOCK = 8, FULL = 30;

/* ---------- 1. Leckerli fangen ---------- */
const DROPS = [['🐟', 1], ['🥛', 1], ['🍓', 2], ['🍰', 3], ['🥒', -2], ['⏰', 0]];
function playFang() {
  const r = reset(), g = game('fang'), s = board(g, ['⏱ 30', '0 Punkte'], roomCls() + ' pg-fang');
  s.innerHTML = `<div class="pg-cat" id="pg-cat">${cat('happy', 104)}</div>`;
  const c = $('pg-cat');
  let W = s.clientWidth, H = s.clientHeight, x = W / 2, goal = x, left = FULL, t0 = 0, clock = CLOCK, score = 0, next = 0.4, last = 0, dir = 0, raf;
  const items = [];
  const point = e => { goal = e.clientX - s.getBoundingClientRect().left; };
  s.onpointerdown = e => { point(e); try { s.setPointerCapture(e.pointerId); } catch {} };
  s.onpointermove = point;
  const key = e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
    e.preventDefault(); if (e.type === 'keydown') dir = d; else if (dir === d) dir = 0;
  };
  const size = () => { const o = W; W = s.clientWidth; H = s.clientHeight; if (o) { goal *= W / o; x *= W / o; for (const i of items) i.x *= W / o; } };
  document.addEventListener('keydown', key); document.addEventListener('keyup', key); addEventListener('resize', size);
  stop = () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); document.removeEventListener('keyup', key); removeEventListener('resize', size); };
  const tick = t => {
    if (!alive(r)) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    left -= dt; next -= dt; clock -= dt; t0 += dt;
    const hard = t0 / FULL; // wächst ohne Grenze
    if (dir) goal = x + dir * W;
    goal = Math.max(38, Math.min(W - 38, goal));
    x += Math.max(-W * 1.6 * dt, Math.min(W * 1.6 * dt, goal - x));
    c.style.transform = `translate3d(${x - 52}px,0,0)`;
    if (next <= 0 && left > 1) {
      next = rnd(0.55, 0.85) - Math.min(1, hard) * 0.3;
      const alarm = clock <= 0; if (alarm) clock += CLOCK;
      const k = Math.random(), d = alarm ? DROPS[5] : k < 0.22 ? DROPS[4] : k < 0.28 ? DROPS[3] : k < 0.5 ? DROPS[2] : k < 0.75 ? DROPS[1] : DROPS[0];
      const el = document.createElement('span'); el.className = 'pg-drop'; el.textContent = d[0]; s.appendChild(el);
      items.push({ el, x: rnd(26, W - 26), y: -30, v: H * (rnd(0.34, 0.46) + hard * 0.34 + Math.max(0, hard - 1) ** 2 * 0.2), p: d[1], a: rnd(-25, 25) });
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const o = items[i]; o.y += o.v * dt;
      o.el.style.transform = `translate3d(${o.x - 18}px,${o.y - 18}px,0) rotate(${o.a}deg)`;
      const hit = o.y > H - 92 && o.y < H - 26 && Math.abs(o.x - x) < 44;
      if (hit) {
        score = Math.max(0, score + o.p);
        if (!o.p) left = Math.min(FULL, left + CLOCK);
        pop(s, o.x, H - 120, !o.p ? `+${CLOCK} s` : o.p > 0 ? '+' + o.p : 'Iih! ' + String(o.p).replace('-', '−'));
        hop(c.firstChild, o.p >= 0 ? 'pg-yum' : 'pg-ew');
        $('pg-b').textContent = g.unit(score);
      }
      if (hit || o.y > H + 30) { o.el.remove(); items.splice(i, 1); }
    }
    $('pg-a').textContent = '⏱ ' + Math.max(0, Math.ceil(left));
    if (left <= 0) return finish('fang', score, score >= 80 ? 'Pappsatt!' : score >= 25 ? 'Lecker!' : 'Netter Versuch!');
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

/* ---------- 2. Versteckspiel ---------- */
const BOX = '<svg viewBox="0 0 100 84" aria-hidden="true"><path d="M8 22 L0 4 L44 10 L50 22Z M92 22 L100 4 L56 10 L50 22Z" fill="#e3b173" stroke="#8f5f2b" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="22" width="88" height="58" rx="5" fill="#cf9550" stroke="#8f5f2b" stroke-width="3"/><path d="M42 22h16v18H42z" fill="#f0d3a4"/><g fill="#8f5f2b"><ellipse cx="50" cy="64" rx="9" ry="7"/><circle cx="38" cy="55" r="4"/><circle cx="46" cy="49" r="4"/><circle cx="55" cy="49" r="4"/><circle cx="62" cy="55" r="4"/></g></svg>';
async function playVersteck() {
  const r = reset(), g = game('versteck'), s = board(g, ['Runde 1', ''], roomCls() + ' pg-hide');
  let round = 0;
  while (alive(r)) {
    const n = round < 4 ? 3 : 4, slots = [...Array(n).keys()]; // slots[Karton] = Platz
    const left = i => `${(i + 0.5) / n * 100}%`;
    const home = Math.floor(Math.random() * n);
    $('pg-a').textContent = `Runde ${round + 1}`;
    s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Gut aufpassen …</p><div class="pg-peek up" id="pg-peek" style="left:${left(home)}">${cat('happy', 110)}</div>`
      + slots.map(i => `<button type="button" class="pg-box" data-i="${i}" style="left:${left(i)}" disabled aria-label="Karton ${i + 1}">${BOX}</button>`).join('');
    const boxes = [...s.querySelectorAll('.pg-box')], peek = $('pg-peek'), line = $('pg-line');
    await wait(1100); if (!alive(r)) return;
    peek.classList.remove('up');
    await wait(500); if (!alive(r)) return;
    peek.hidden = true;
    const ms = Math.max(190, 520 - round * 45), swaps = Math.min(12, 3 + round);
    s.style.setProperty('--ms', ms + 'ms');
    let lastPair = '';
    for (let k = 0; k < swaps; k++) {
      let a, b;
      do { a = Math.floor(Math.random() * n); b = Math.floor(Math.random() * n); } while (a === b || [a, b].sort().join() === lastPair);
      lastPair = [a, b].sort().join();
      [slots[a], slots[b]] = [slots[b], slots[a]];
      boxes[a].classList.add('front'); boxes[b].classList.add('back');
      boxes[a].style.left = left(slots[a]); boxes[b].style.left = left(slots[b]);
      await wait(ms / 2); if (!alive(r)) return;
      boxes[a].classList.remove('front'); boxes[b].classList.remove('back');
      await wait(ms / 2 + 60); if (!alive(r)) return;
    }
    line.textContent = `Wo ist ${catName()}?`;
    boxes.forEach((b, i) => { b.setAttribute('aria-label', `Karton an Platz ${slots[i] + 1}`); b.disabled = false; });
    // Reihenfolge für Tastatur/Screenreader an die Plätze anpassen
    [...boxes].sort((a, b) => slots[a.dataset.i] - slots[b.dataset.i]).forEach(b => s.appendChild(b));
    const choice = await new Promise(res => { stop = () => res(null); boxes.forEach((b, i) => { b.onclick = () => res(i); }); });
    stop = null;
    if (!alive(r) || choice === null) return;
    boxes.forEach(b => { b.disabled = true; });
    const ok = choice === home;
    if (!ok) { boxes[choice].classList.add('empty'); line.textContent = 'Leer! Hier bin ich …'; await wait(650); if (!alive(r)) return; }
    peek.style.left = left(slots[home]); peek.hidden = false; void peek.offsetWidth; peek.classList.add('up');
    if (ok) line.textContent = pick(['Gefunden!', 'Hihi, erwischt!', 'Du bist gut!', 'Miau! Da bin ich!']);
    await wait(ok ? 1200 : 1500); if (!alive(r)) return;
    if (!ok) return finish('versteck', round, round >= 5 ? 'Adlerauge!' : round ? 'Gut gesucht!' : 'Fast!');
    round++;
  }
}

/* ---------- 3. Paare finden ---------- */
const DECK = [
  { name: 'Mondkätzchen', species: 'mond', worn: {}, bg: '#cfc8f5' },
  { name: 'Cheesecake-Katze', species: 'cheesecake', worn: {}, bg: '#ffd0d8' },
  { name: 'Mondkätzchen mit Krone', species: 'mond', worn: { hat: 'krone' }, bg: '#fff0b3' },
  { name: 'Cheesecake-Katze mit Herzbrille', species: 'cheesecake', worn: { eyes: 'herzbrille' }, bg: '#bfe6d2' },
  { name: 'Mondkätzchen mit Weihnachtsmütze', species: 'mond', worn: { hat: 'muetze', neck: 'schal' }, bg: '#cfe8ff' },
  { name: 'Cheesecake-Katze mit Zauberhut', species: 'cheesecake', worn: { hat: 'zauberhut' }, bg: '#ffd9ae' },
];
// Die sechs Verkleidungen oben plus alle Tier-Ideen (tiere.js); jede Runde sechs zufällige davon
const ALL = [...DECK, ...(window.NPtiere || [])];
const cardSvg = d => d.svg ? `<svg class="pet-svg" viewBox="0 0 200 200" aria-hidden="true">${d.svg}</svg>` : P.catSvg({ care_days: 12, species: d.species, worn: d.worn }, 'happy', { size: 100 });
function playPaare() {
  const r = reset(), g = game('paare2'), s = board(g, ['', '0 Paare'], 'pg-memo');
  let hearts = 10, found = 0, open = [], lock = false, six = [], cards, els;
  const hud = () => { $('pg-a').textContent = `❤️ ${hearts}`; $('pg-b').textContent = g.unit(found); };
  const deal = () => {
    six = shuffle([...ALL.keys()].filter(k => !six.includes(k))).slice(0, 6); cards = shuffle([...six, ...six]);
    s.innerHTML = cards.map((k, i) => `<button type="button" class="pg-memo-c" data-i="${i}" aria-label="Karte ${i + 1}, verdeckt"><span class="in"><span class="bk" aria-hidden="true">🐾</span><span class="fr" style="background:${ALL[k].bg}"></span></span></button>`).join('');
    els = [...s.children]; hud();
  };
  deal();
  const flip = (i, on) => {
    const d = ALL[cards[i]];
    // Bild erst beim Aufdecken einsetzen, sonst sieht man es im Quelltext der Seite
    if (on) els[i].querySelector('.fr').innerHTML = cardSvg(d);
    els[i].classList.toggle('on', on);
    els[i].setAttribute('aria-label', `Karte ${i + 1}, ${on ? d.name : 'verdeckt'}`);
  };
  s.onclick = async e => {
    const b = e.target.closest('.pg-memo-c'); if (!b || lock || b.classList.contains('on')) return;
    const i = +b.dataset.i; flip(i, true); open.push(i);
    if (open.length < 2) return;
    lock = true;
    const [x, y] = open; open = [];
    if (cards[x] === cards[y]) {
      found++; hud();
      await wait(350); if (!alive(r)) return;
      els[x].classList.add('ok'); els[y].classList.add('ok');
      if (found % 6 === 0) {
        await wait(500); if (!alive(r)) return;
        hearts += 3; hud(); pop(s, s.clientWidth / 2, s.clientHeight / 2, '+3 ❤️');
        await wait(850); if (!alive(r)) return;
        deal();
      }
      lock = false;
    } else {
      hearts--; hud();
      await wait(900); if (!alive(r)) return;
      if (!hearts) return finish('paare2', found, found >= 30 ? 'Elefantengedächtnis!' : found >= 12 ? 'Gut gemerkt!' : 'Netter Versuch!');
      flip(x, false); flip(y, false); lock = false;
    }
  };
}

/* ---------- 4. Schaumbad ---------- */
const TUB = '<svg class="pg-tub" viewBox="0 0 260 90" aria-hidden="true"><g fill="#fff">' + [18, 44, 72, 102, 132, 162, 190, 218, 242].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 18 : 23}" r="${i % 2 ? 17 : 14}" stroke="#d9e9f5" stroke-width="2"/>`).join('') + '</g><path d="M8 28 H252 Q250 78 214 80 H46 Q10 78 8 28Z" fill="#ff9db0" stroke="#d96b83" stroke-width="4" stroke-linejoin="round"/><rect x="2" y="22" width="256" height="13" rx="6.5" fill="#ffb9c7" stroke="#d96b83" stroke-width="4"/><path d="M30 46 Q32 64 48 69" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
function playBad() {
  const r = reset(), g = game('bad'), s = board(g, ['', ''], roomCls() + ' pg-bath');
  const stage = P.status().stage.id;
  // Auch ein sauberes Kätzchen darf baden: dann sind es nur ein paar Stäubchen
  const spots = P.dirtSpots(stage).slice(0, Math.max(3, P.status().dirt)).map(o => ({ ...o, d: 1 })), total = spots.length;
  s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Schrubb mich!</p><div class="pg-bather ${stage}" id="pg-bather">${cat('ok', 200, 0)}<svg class="pg-dirt" viewBox="0 0 200 200" aria-hidden="true">${spots.map(P.dirtBlob).join('')}</svg></div>${TUB}<span class="pg-sponge" id="pg-sponge" aria-hidden="true">🧽</span>`;
  const dirt = s.querySelector('.pg-dirt'), sponge = $('pg-sponge'), bather = $('pg-bather');
  const hud = () => { const n = spots.filter(o => o.d > 0).length; $('pg-a').textContent = n ? `Noch ${n} ${n === 1 ? 'Fleck' : 'Flecken'}` : 'Sauber!'; $('pg-b').textContent = ''; };
  hud();
  let down = false, px = 0, py = 0, bub = 0, done = false;
  const bubble = (x, y) => { const b = document.createElement('span'); b.className = 'pg-bub'; const z = rnd(10, 24); b.style.cssText = `left:${x + rnd(-14, 14)}px;top:${y + rnd(-14, 14)}px;width:${z}px;height:${z}px`; s.appendChild(b); setTimeout(() => b.remove(), 1500); };
  const clean = i => {
    const o = spots[i]; if (!o || o.gone) return;
    o.gone = true; o.d = 0; dirt.querySelector(`[data-s="${i}"]`).remove(); hud();
    const n = spots.filter(q => q.d > 0).length;
    if (n === Math.floor(total / 2)) $('pg-line').textContent = pick(['Hihi, das kitzelt!', 'Prrrr …', 'Mehr Schaum!']);
    if (!n && !done) end();
  };
  const rub = (cx, cy, dist) => {
    const b = dirt.getBoundingClientRect(), k = 200 / b.width, x = (cx - b.left) * k, y = (cy - b.top) * k;
    spots.forEach((o, i) => {
      if (o.d <= 0 || Math.hypot(o.x - x, o.y - y) > o.r + 11) return;
      o.d -= dist * k / 60;
      if (o.d <= 0) clean(i); else dirt.querySelector(`[data-s="${i}"]`).setAttribute('opacity', (0.15 + 0.85 * o.d).toFixed(2));
    });
  };
  const place = e => { const b = s.getBoundingClientRect(); sponge.style.transform = `translate3d(${e.clientX - b.left - 22}px,${e.clientY - b.top - 22}px,0)`; };
  s.onpointerdown = e => { if (done) return; down = true; px = e.clientX; py = e.clientY; place(e); sponge.classList.add('on'); try { s.setPointerCapture(e.pointerId); } catch {} rub(px, py, 8); };
  s.onpointermove = e => {
    if (!down || done) return;
    const d = Math.hypot(e.clientX - px, e.clientY - py), n = Math.max(1, Math.ceil(d / 10));
    // Zwischenpunkte, damit schnelle Bewegungen keine Flecken überspringen
    for (let i = 1; i <= n; i++) rub(px + (e.clientX - px) * i / n, py + (e.clientY - py) * i / n, d / n);
    px = e.clientX; py = e.clientY; place(e);
    bub += d; if (bub > 45) { bub = 0; const b = s.getBoundingClientRect(); bubble(px - b.left, py - b.top); }
  };
  s.onpointerup = s.onpointercancel = () => { down = false; sponge.classList.remove('on'); };
  s.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) clean(spots.findIndex(o => o.d > 0)); };
  async function end() {
    done = true; sponge.classList.remove('on');
    bather.querySelector('.pet-svg').outerHTML = cat('happy', 200, 0);
    $('pg-line').textContent = 'Ich glänze! ✨'; hop(bather, 'pg-shake');
    const w = s.clientWidth, h = s.clientHeight;
    for (let i = 0; i < 14; i++) bubble(rnd(w * 0.25, w * 0.75), rnd(h * 0.3, h * 0.7));
    await wait(1700); if (alive(r)) finish('bad', 1, 'Blitzblank!');
  }
}

/* ---------- Helfer für die Spiele mit Tippen und Zeitschleife ---------- */
// Tippen, Mausklick oder Leertaste/Enter auf der Spielfläche
function onTap(s, fn) {
  s.onpointerdown = e => { const b = s.getBoundingClientRect(); fn(e.clientX - b.left, e.clientY - b.top); };
  s.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) fn(null, null); };
}
// Ruft tick(Sekunden seit dem letzten Bild) auf, bis das Spiel vorbei ist oder tick false liefert
function loop(r, tick) {
  let raf, last = 0;
  const step = t => {
    if (!alive(r)) return;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (tick(dt) !== false) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  stop = () => cancelAnimationFrame(raf);
}
const span = (s, cls, txt = '') => { const e = document.createElement('span'); e.className = cls; e.textContent = txt; s.appendChild(e); return e; };

/* ---------- 5. Kissenturm ---------- */
function playTurm() {
  const r = reset(), g = game('turm'), s = board(g, ['0 Kissen', ''], roomCls() + ' pg-turm');
  s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Tippen legt das Kissen ab</p><div class="pg-world" id="pg-world"></div>`;
  const world = $('pg-world'), TH = 28, FLOOR = 10; // Kissenhöhe, Abstand zum Boden
  const base = () => Math.min(180, s.clientWidth * 0.5);
  let n = 0, w = base(), at = 0, x = 0, dir = 1, cam = 0, perfect = 0, over = false, drop = 0;
  const pillow = (px, pw, i) => { const e = span(world, 'pg-pillow'); e.style.cssText = `width:${pw}px;margin-left:${-pw / 2}px;--h:${(265 + i * 23) % 360}`; put(e, px, i); return e; };
  const put = (e, px, i, up = 0) => { e.style.transform = `translate3d(${px}px,${-(FLOOR + i * TH + up)}px,0)`; };
  pillow(0, w, 0);
  const kitty = span(world, 'pg-rider'); kitty.innerHTML = cat('happy', 76);
  let cur = pillow(0, w, 1);
  const edge = () => s.clientWidth / 2 - w * 0.35;
  x = -edge();
  onTap(s, () => {
    if (over || drop > 0) return;
    const off = x - at, left = w - Math.abs(off);
    if (left < 8) { // daneben
      over = true; cur.classList.add('fall'); hop(kitty.firstChild, 'pg-ew');
      $('pg-line').textContent = 'Huch! Weich gelandet.';
      setTimeout(() => { if (alive(r)) finish('turm', n, n >= 20 ? 'Bis zu den Sternen!' : n >= 10 ? 'Ganz schön hoch!' : n ? 'Kuschelig!' : 'Fast!'); }, 1100);
      return;
    }
    n++;
    const mid = s.clientWidth / 2, topY = s.clientHeight - FLOOR - (n + 1) * TH + cam;
    if (Math.abs(off) <= 6) { // genau getroffen
      perfect++; x = at;
      if (perfect % 3 === 0) w = Math.min(base(), w + 18);
      pop(s, mid + at, topY, perfect >= 3 ? 'Perfekt! ×' + perfect : 'Perfekt!');
    } else {
      perfect = 0;
      const lost = Math.abs(off), side = Math.sign(off), bit = pillow(at + side * (w / 2 + lost / 2), lost, n);
      bit.classList.add('fall'); setTimeout(() => bit.remove(), 900);
      w = left; at += off / 2;
    }
    cur.style.width = w + 'px'; cur.style.marginLeft = -w / 2 + 'px'; put(cur, at, n);
    hop(kitty.firstChild, 'pg-yum');
    $('pg-line').hidden = true; $('pg-a').textContent = g.unit(n);
    // unsichtbare Kissen ganz unten braucht niemand mehr
    if (n > 24) world.querySelector('.pg-pillow:not(.fall)').remove();
    drop = 0.18; x = at;
  });
  loop(r, dt => {
    const goal = Math.max(0, (n + 2) * TH + FLOOR - s.clientHeight * 0.5);
    cam += (goal - cam) * Math.min(1, dt * 6);
    world.style.transform = `translate3d(0,${cam}px,0)`;
    if (over) return;
    if (drop > 0) { drop -= dt; if (drop <= 0) { dir = n % 2 ? -1 : 1; x = -dir * edge(); cur = pillow(x, w, n + 1); } }
    else {
      const e = edge(), v = Math.min(2.3, 0.85 + n * 0.045) * e;
      x += dir * v * dt;
      if (Math.abs(x) > e) { x = Math.sign(x) * e; dir = -Math.sign(x); }
      put(cur, x, n + 1);
    }
    put(kitty, drop > 0 ? at : x, drop > 0 ? n + 1 : n + 2);
  });
}

/* ---------- 6. Hindernislauf ---------- */
// lead/after: zusätzliche Zeit davor und danach, damit jede Folge zu schaffen ist
const HURDLES = {
  eins: { from: 0 },
  zwei: { from: 5, after: 0.1 },             // zwei direkt hintereinander
  igel: { from: 11, lead: 0.3, pace: 1.35 }, // rennt entgegen
  turm: { from: 17, after: 0.15 },           // doppelt hoch
  eule: { from: 24, lead: 0.3, after: 0.3 }, // fliegt: unten durch, nicht springen
};
function playSprung() {
  const r = reset(), g = game('sprung2'), s = board(g, ['❤️❤️❤️', '0 Punkte'], roomCls() + ' pg-run');
  s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Tippen zum Springen</p><div class="pg-road" id="pg-road"></div><div class="pg-cat" id="pg-cat">${cat('happy', 84)}</div>`;
  const c = $('pg-cat'), road = $('pg-road'), things = [];
  let y = 0, vy = 0, jumps = 0, run_ = 0, dist = 0, score = 0, hearts = 3, safe = 0, next = 1, kind = 'eins', over = false, t = 0;
  const cx = () => Math.max(52, Math.min(110, s.clientWidth * 0.17));
  const high = () => Math.min(130, s.clientHeight * 0.42); // Sprunghöhe
  const G = () => 8 * high() / 0.64 ** 2;                  // ein Sprung dauert 0,64 s
  onTap(s, () => {
    if (over || jumps >= 2) return;
    vy = G() * 0.32 * (jumps ? 0.8 : 1); jumps++; $('pg-line').hidden = true;
  });
  const points = n => { score += n; $('pg-b').textContent = g.unit(score); };
  const put = (txt, x, o = {}) => things.push({ el: span(s, 'pg-thing', txt), x, y: 0, tall: 26, pace: 1, ...o });
  const spawn = (W, v) => {
    const x = W + 30, box = () => pick(['🌵', '📦', '🪴', '🧺', '🌵']);
    if (kind === 'turm') { put('📦', x, { tall: 66 }); things.at(-1).el.classList.add('hoch'); span(things.at(-1).el, 'oben', pick(['📦', '🪴', '🧺'])); }
    else if (kind === 'igel') put('🦔', x, { pace: HURDLES.igel.pace });
    else if (kind === 'eule') put('🦉', x, { y: 92, fly: true });
    else { put(box(), x); if (kind === 'zwei') put(box(), x + 40); }
    const now_ = HURDLES[kind], hard = Math.min(1, t / 60);
    const open = Object.keys(HURDLES).filter(k => k !== 'eins' && t >= HURDLES[k].from);
    kind = open.length && Math.random() < 0.4 + hard * 0.4 ? pick(open) : 'eins';
    next = Math.max(0.78, rnd(0.95, 1.6) - hard * 0.5) + (now_.after || 0) + (HURDLES[kind].lead || 0);
    if (now_ !== HURDLES.eule && kind !== 'eule' && Math.random() < 0.3) put(pick(['🐟', '🐟', '🍰']), x + v * next * 0.5, { y: high() * rnd(0.55, 0.95), snack: true });
  };
  loop(r, dt => {
    t += dt;
    const v = Math.min(560, 255 + t * 5), W = s.clientWidth, X = cx();
    dist += v * dt; road.style.transform = `translate3d(${-(dist % 56)}px,0,0)`;
    vy -= G() * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; jumps = 0; }
    run_ += dt * v / 22;
    safe = Math.max(0, safe - dt);
    c.style.transform = `translate3d(${X - 42}px,${-y - (y ? 0 : Math.abs(Math.sin(run_)) * 6)}px,0) rotate(${y ? -8 : Math.sin(run_) * 4}deg)`;
    c.style.opacity = safe && Math.floor(safe * 8) % 2 ? 0.35 : 1;
    if ((next -= dt) <= 0) spawn(W, v);
    for (let i = things.length - 1; i >= 0; i--) {
      const o = things[i]; o.x -= v * o.pace * dt;
      o.el.style.transform = `translate3d(${o.x - 21}px,${-o.y - (o.fly ? Math.sin(t * 9) * 4 : 0)}px,0)`;
      const dx = Math.abs(o.x - X);
      if (o.snack) {
        if (dx < 42 && Math.abs(o.y - y - 18) < 46) { points(2); pop(s, X + 20, s.clientHeight - 130 - y, '+2'); hop(c.firstChild, 'pg-yum'); o.x = -99; }
      } else if (!o.hit && !safe && dx < 27 && (o.fly ? y > 24 && y < o.y + 30 : y < o.tall)) {
        o.hit = true; hearts--; safe = 1.1; $('pg-a').textContent = '❤️'.repeat(hearts) || '💔';
        hop(c.firstChild, 'pg-ew'); pop(s, X + 24, s.clientHeight - 130, 'Autsch!');
        if (!hearts) { over = true; setTimeout(() => { if (alive(r)) finish('sprung2', score, score >= 60 ? 'Was für ein Lauf!' : score >= 25 ? 'Gut gesprungen!' : 'Netter Versuch!'); }, 700); return false; }
      } else if (!o.hit && !o.done && o.x < X - 30) { o.done = true; points(1); }
      if (o.x < -40) { o.el.remove(); things.splice(i, 1); }
    }
  });
}

/* ---------- 7. Mäusejagd ---------- */
function playMaus() {
  const r = reset(), g = game('maus'), s = board(g, ['⏱ 30', '0 Punkte'], roomCls() + ' pg-maus');
  s.innerHTML = [...Array(9).keys()].map(i => `<button type="button" class="pg-hole" data-i="${i}" aria-label="Loch ${i + 1}, leer"><span class="up"></span></button>`).join('');
  const holes = [...s.children].map(el => ({ el, up: el.firstChild, kind: null, left: 0 }));
  const me = cat('happy', 100);
  let left = FULL, t0 = 0, clock = CLOCK, next = 0.5, score = 0;
  const KIND = { maus: ['🐭', 1, 'Maus'], gold: ['🐹', 3, 'Hamster'], zeit: ['⏰', 0, 'Wecker'], ich: ['', -2, 'Strawlina'] };
  const show = (h, k) => { h.kind = k; h.up.innerHTML = k === 'ich' ? me : KIND[k][0]; h.el.classList.add('on'); h.el.setAttribute('aria-label', `Loch ${+h.el.dataset.i + 1}, ${k === 'ich' ? catName() : KIND[k][2]}`); };
  const hide = h => { h.kind = null; h.el.classList.remove('on'); h.wait = 0.25; h.el.setAttribute('aria-label', `Loch ${+h.el.dataset.i + 1}, leer`); };
  const hit = h => {
    if (!h.kind || left <= 0) return;
    const p = KIND[h.kind][1]; score = Math.max(0, score + p);
    if (h.kind === 'zeit') left = Math.min(FULL, left + CLOCK);
    pop(s, h.el.offsetLeft + h.el.offsetWidth / 2, h.el.offsetTop + 6, !p ? `+${CLOCK} s` : p > 0 ? '🐾 +' + p : 'Hey, ich bin’s! −2');
    hop(h.el, p >= 0 ? 'bonk' : 'oops'); $('pg-b').textContent = g.unit(score); hide(h);
  };
  s.onpointerdown = e => { const b = e.target.closest('.pg-hole'); if (b) hit(holes[b.dataset.i]); };
  // Enter/Leertaste auf einem Loch; Zeigerklicks sind oben schon erledigt
  s.onclick = e => { const b = e.target.closest('.pg-hole'); if (b && !e.detail) hit(holes[b.dataset.i]); };
  s.onkeydown = e => { if (/^[1-9]$/.test(e.key) && !e.repeat) hit(holes[e.key - 1]); };
  loop(r, dt => {
    left -= dt; next -= dt; clock -= dt; t0 += dt;
    const hard = t0 / FULL; // wächst ohne Grenze
    for (const h of holes) {
      if (h.kind && (h.left -= dt) <= 0) hide(h);
      else if (!h.kind && h.wait > 0) h.wait -= dt;
    }
    const free = holes.filter(h => !h.kind && !(h.wait > 0));
    if (next <= 0 && left > 0.8 && free.length) {
      next = rnd(0.5, 0.8) - Math.min(1.3, hard) * 0.28;
      const alarm = clock <= 0; if (alarm) clock += CLOCK;
      const h = pick(free), k = Math.random();
      show(h, alarm ? 'zeit' : k < 0.18 && !holes.some(o => o.kind === 'ich') ? 'ich' : k < 0.28 ? 'gold' : 'maus');
      h.left = Math.max(0.3, (h.kind === 'gold' ? 0.95 : 1.35) - hard * 0.4);
    }
    $('pg-a').textContent = '⏱ ' + Math.max(0, Math.ceil(left));
    if (left <= 0) { finish('maus', score, score >= 80 ? 'Flinke Pfoten!' : score >= 25 ? 'Gut gejagt!' : 'Die Mäuse lachen!'); return false; }
  });
}

/* ---------- 8. Wollknäuel ---------- */
const YARN = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="#ff8fab" stroke="#d45c80" stroke-width="4"/><g fill="none" stroke="#d45c80" stroke-width="3.5" stroke-linecap="round"><path d="M12 28 Q38 12 66 30M8 42 Q38 24 72 44M12 56 Q36 38 68 58"/><path d="M28 10 Q18 40 34 72M46 8 Q34 40 52 71"/></g><path d="M22 24 Q28 17 36 15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
function playWolle() {
  const r = reset(), g = game('wolle2'), s = board(g, ['0 Treffer', ''], roomCls() + ' pg-wolle');
  s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Halten und ziehen!</p><div class="pg-cat" id="pg-cat">${cat('happy', 92)}</div>`;
  const c = $('pg-cat'), R = 30, balls = [], shots = [];
  let W = s.clientWidth, H = s.clientHeight, x = W / 2, goal = x, dir = 0, fire = false, load = 0, n = 0, over = false;
  const ball = bx => { const el = span(s, 'pg-yarn'); el.innerHTML = YARN; balls.push({ el, x: bx, y: H * 0.3, vx: 0, vy: 0, a: 0, idle: true }); };
  ball(W / 2);
  const point = e => { goal = e.clientX - s.getBoundingClientRect().left; };
  s.onpointerdown = e => { point(e); fire = true; try { s.setPointerCapture(e.pointerId); } catch {} };
  s.onpointermove = point;
  s.onpointerup = s.onpointercancel = () => { fire = false; };
  s.onkeydown = s.onkeyup = e => {
    const on = e.type === 'keydown', d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); if (on) dir = d; else if (dir === d) { dir = 0; goal = x; } }
    else if (e.key === ' ') { e.preventDefault(); fire = on; }
  };
  s.onblur = () => { dir = 0; fire = false; };
  const hit = b => {
    n++; $('pg-line').hidden = true; $('pg-a').textContent = g.unit(n); b.idle = false;
    b.vy = -H * 0.66;
    if (n % 10 === 0) pop(s, b.x, Math.max(30, b.y - 40), n + '!');
    hop(b.el.firstChild, 'pg-yum');
    if (n === 30 || n === 80) { ball(rnd(W * 0.25, W * 0.75)); pop(s, W / 2, H * 0.45, 'Noch ein Knäuel!'); }
  };
  loop(r, dt => {
    const w = s.clientWidth, h = s.clientHeight;
    if (w !== W || h !== H) { // Handy gedreht
      for (const o of [...balls, ...shots]) { o.x *= w / W; o.y *= h / H; }
      x *= w / W; goal *= w / W; W = w; H = h;
    }
    const hard = Math.min(1, n / 90), top = H - 96;
    if (dir) goal = x + dir * W;
    goal = Math.max(40, Math.min(W - 40, goal));
    const step = Math.max(-W * 1.7 * dt, Math.min(W * 1.7 * dt, goal - x));
    if (!over) x += step;
    c.style.transform = `translate3d(${x - 46}px,0,0) rotate(${Math.max(-9, Math.min(9, step * 1.6))}deg)`;
    load -= dt;
    if (fire && load <= 0 && !over) { load = 0.3; shots.push({ el: span(s, 'pg-shot', '💗'), x, y: top }); hop(c.firstChild, 'pg-yum'); }
    for (let i = shots.length - 1; i >= 0; i--) {
      const o = shots[i]; o.y -= H * 1.5 * dt;
      const b = balls.find(q => Math.hypot(q.x - o.x, q.y - o.y) < R + 16);
      if (b && !over) {
        // seitlich getroffen fliegt es zur anderen Seite weg, ganz gerade bleibt es nie
        b.vx = Math.max(-1, Math.min(1, b.vx / W * 0.4 + (b.x - o.x) / R * 0.5 + rnd(0.06, 0.24 + hard * 0.4) * (Math.random() < 0.5 ? -1 : 1))) * W;
        hit(b);
      }
      if (b || o.y < -20) { o.el.remove(); shots.splice(i, 1); } else o.el.style.transform = `translate3d(${o.x - 13}px,${o.y - 13}px,0)`;
    }
    for (const b of balls) {
      if (!b.idle && !over) { b.vy += H * (0.8 + hard * 1) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt * 1.6; }
      else if (b.idle && n) b.idle = (b.t = (b.t || 0) + dt) < 1.5; // weitere Knäuel fallen nach kurzer Schonzeit
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.9; } else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * 0.9; }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * 0.7; } // prallt an der Decke ab
      b.el.style.transform = `translate3d(${b.x - R}px,${b.y - R}px,0) rotate(${b.a}deg)`;
      if (!over && b.y > H - R - 6) {
        over = true; hop(c.firstChild, 'pg-ew'); pop(s, b.x, H - 90, 'Plumps!');
        setTimeout(() => { if (alive(r)) finish('wolle2', n, n >= 80 ? 'Meisterschuss!' : n >= 30 ? 'Schön hochgehalten!' : 'Heruntergerollt!'); }, 900);
      }
    }
  });
}

/* ---------- 9. Katzenmelodie ---------- */
const PADS = [['🐟', 'Fisch', '#6fb7ff', 392], ['🥛', 'Milch', '#ffd76a', 494], ['🍓', 'Erdbeere', '#ff9db0', 587], ['🧶', 'Wolle', '#a994ff', 784]];
let audio = null, quiet = store.get('petQuiet', false);
function tone(hz, ms) {
  if (quiet) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime, o = audio.createOscillator(), v = audio.createGain();
    o.type = 'triangle'; o.frequency.value = hz;
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(0.16, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
  } catch { /* ohne Ton geht es auch */ }
}
async function playMelodie() {
  const r = reset(), g = game('melodie'), s = board(g, ['Runde 1', ''], 'pg-mel ' + roomCls());
  s.innerHTML = PADS.map(([icon, name, col], i) => `<button type="button" class="pg-pad" data-i="${i}" style="--c:${col}" aria-label="${name}" disabled>${icon}</button>`).join('')
    + `<div class="pg-singer" id="pg-singer">${cat('happy', 92)}</div><button type="button" class="pg-snd" id="pg-snd"></button><p class="pg-line" id="pg-line" aria-live="polite">Hör gut zu …</p>`;
  const pads = [...s.querySelectorAll('.pg-pad')], line = $('pg-line'), snd = $('pg-snd'), seq = [];
  const label = () => { snd.textContent = quiet ? '🔇' : '🔊'; snd.setAttribute('aria-label', quiet ? 'Ton einschalten' : 'Ton ausschalten'); };
  label(); snd.onclick = () => { quiet = !quiet; store.set('petQuiet', quiet); label(); };
  const light = (i, ms) => {
    pads[i].classList.add('lit'); tone(PADS[i][3], ms + 120); hop($('pg-singer').firstElementChild, 'pg-yum');
    setTimeout(() => pads[i].classList.remove('lit'), ms);
  };
  let tap = null;
  const press = i => { if (tap && !pads[i].disabled) { light(i, 180); tap(i); } };
  s.onpointerdown = e => { const b = e.target.closest('.pg-pad'); if (b) press(+b.dataset.i); };
  s.onclick = e => { const b = e.target.closest('.pg-pad'); if (b && !e.detail) press(+b.dataset.i); };
  s.onkeydown = e => { if (/^[1-4]$/.test(e.key) && !e.repeat) press(e.key - 1); };
  await wait(700);
  for (let round = 0; alive(r); round++) {
    seq.push(Math.floor(Math.random() * 4));
    if (!round) seq.push(Math.floor(Math.random() * 4)); // gleich mit zwei Tönen anfangen
    $('pg-a').textContent = `Runde ${round + 1}`; line.textContent = 'Hör gut zu …';
    pads.forEach(b => { b.disabled = true; });
    const ms = Math.max(190, 460 - round * 22);
    for (const i of seq) { light(i, ms); await wait(ms + 130); if (!alive(r)) return; }
    line.textContent = 'Jetzt du!';
    pads.forEach(b => { b.disabled = false; });
    const good = await new Promise(res => {
      let k = 0;
      stop = () => res(null);
      tap = i => { if (i !== seq[k]) res(false); else if (++k === seq.length) res(true); };
    });
    tap = null; stop = null;
    if (!alive(r) || good === null) return;
    pads.forEach(b => { b.disabled = true; });
    if (!good) {
      line.textContent = 'Miau! Schiefer Ton.'; tone(160, 420); hop($('pg-singer').firstElementChild, 'pg-ew');
      await wait(1100); if (alive(r)) finish('melodie', round, round >= 8 ? 'Absolutes Gehör!' : round >= 4 ? 'Schön gesungen!' : 'Klingt ausbaufähig!');
      return;
    }
    line.textContent = pick(['Schön!', 'Prrrr!', 'Genau so!', 'Zugabe!']);
    await wait(850);
  }
}

/* ---------- 10. Wer fehlt? ---------- */
async function playFehlt() {
  const r = reset(), g = game('fehlt'), s = board(g, ['Runde 1', ''], roomCls() + ' pg-fehlt');
  for (let round = 0; alive(r); round++) {
    const n = Math.min(8, 4 + Math.floor(round / 2)), nOpt = round < 4 ? 3 : 4;
    const mix = shuffle([...ALL.keys()]), show = mix.slice(0, n), gone = pick(show);
    const opts = shuffle([gone, ...mix.slice(n, n + nOpt - 1)]);
    const card = k => `<span class="pg-tier" role="img" aria-label="${esc(ALL[k].name)}" style="background:${ALL[k].bg}">${cardSvg(ALL[k])}</span>`;
    $('pg-a').textContent = `Runde ${round + 1}`;
    s.innerHTML = `<p class="pg-line" id="pg-line" aria-live="polite">Merk dir alle ${n}!</p><div class="pg-tiere" id="pg-tiere">${show.map(card).join('')}</div><div class="pg-opts" id="pg-opts"></div><div class="pg-curtain" id="pg-curtain">${cat('happy', 110)}</div>`;
    const cols = n <= 4 ? 2 : Math.ceil(n / 2), wide = s.clientWidth > s.clientHeight * 1.5;
    s.style.setProperty('--cols', wide ? (n <= 5 ? n : Math.ceil(n / 2)) : cols);
    s.style.setProperty('--rows', wide && n <= 5 ? 1 : 2);
    const curtain = $('pg-curtain'), line = $('pg-line');
    await wait(Math.max(1700, 1100 + n * 520 - round * 130)); if (!alive(r)) return;
    curtain.classList.add('zu'); line.textContent = 'Hihi, einer versteckt sich …';
    await wait(1100); if (!alive(r)) return;
    $('pg-tiere').innerHTML = shuffle(show.filter(k => k !== gone)).map(card).join('');
    $('pg-opts').innerHTML = opts.map(k => `<button type="button" class="pg-tier" data-k="${k}" aria-label="${esc(ALL[k].name)}" style="background:${ALL[k].bg}">${cardSvg(ALL[k])}</button>`).join('');
    curtain.classList.remove('zu'); line.textContent = 'Wer fehlt?';
    const choice = await new Promise(res => { stop = () => res(null); $('pg-opts').onclick = e => { const b = e.target.closest('[data-k]'); if (b) res(+b.dataset.k); }; });
    stop = null;
    if (!alive(r) || choice === null) return;
    const right = choice === gone;
    for (const b of $('pg-opts').children) { b.disabled = true; b.classList.add(+b.dataset.k === gone ? 'ok' : 'no'); }
    line.textContent = right ? pick(['Richtig!', 'Genau!', 'Dir entgeht nichts!', 'Gefunden!']) : `Es war: ${ALL[gone].name}`;
    await wait(right ? 1000 : 1900); if (!alive(r)) return;
    if (!right) return finish('fehlt', round, round >= 8 ? 'Dir entgeht nichts!' : round >= 4 ? 'Gut gemerkt!' : 'Knapp vorbei!');
  }
}

/* ---------- Verdrahtung ---------- */
const START = { fang: playFang, versteck: playVersteck, paare2: playPaare, bad: playBad, turm: playTurm, sprung2: playSprung, maus: playMaus, wolle2: playWolle, melodie: playMelodie, fehlt: playFehlt };
const openDlg = view => { if (!P.row) return; P.wake(); played = ''; dlg.showModal(); view(); };
$('pet-play-btn').onclick = () => openDlg(menu);
$('pet-bath-btn').onclick = () => openDlg(() => intro('bad'));
body.addEventListener('click', e => {
  const c = e.target.closest('[data-game]'), st = e.target.closest('[data-start]');
  if (c) intro(c.dataset.game);
  else if (st) { P.wake(); START[st.dataset.start](); }
  else if (e.target.closest('[data-menu]')) menu();
  else if (e.target.closest('[data-close]')) dlg.close();
});
dlg.addEventListener('close', () => {
  reset(); body.innerHTML = '';
  if (played && state.tab === 'pet') P.cheer(played === 'bad');
  played = '';
});
}
