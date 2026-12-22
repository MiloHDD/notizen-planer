/* ---------- Spielen und Baden: 3 Spiele + Schaumbad ---------- */
{
const { state, $, esc, toast, errText, store } = window.NP;
const P = window.NPpet;
// Testversion (/vorschau/): Rekorde, Sauberkeit und Spielen nur auf diesem Gerät, das echte Kätzchen bleibt unberührt
const { TEST } = P;
const FUN = 50; // so viel füllt ein Spiel auf, wie in np_pet_play
const COINS = 2; // muss zu np_pet_play in der Datenbank passen

const GAMES = [
  { id: 'fang', icon: '🐟', name: 'Leckerli fangen', how: 'Zieh {n} mit dem Finger hin und her und fang 30 Sekunden lang alles Leckere. Vorsicht vor Gurken!', keys: 'Am PC gehen auch die Pfeiltasten ← →.', unit: n => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}` },
  { id: 'versteck', icon: '📦', name: 'Versteckspiel', how: '{n} hüpft in einen Karton, dann wird gemischt. Tipp auf den richtigen Karton. Jede Runde wird schneller!', unit: n => `${n} ${n === 1 ? 'Runde' : 'Runden'}` },
  { id: 'paare', icon: '🃏', name: 'Paare finden', how: 'Deck immer zwei Karten auf und finde alle sechs Paare. Jede Runde kommen andere Tiere. Je weniger Züge, desto besser.', low: true, unit: n => `${n} Züge` },
  { id: 'bad', icon: '🛁', name: 'Schaumbad', how: 'Rubbel alle Flecken weg, bis {n} glänzt.', keys: 'Am PC: mit gedrückter Maustaste rubbeln.', noScore: true },
];
const game = id => GAMES.find(g => g.id === id);
const better = (g, a, b) => b == null || (g.low ? a < b : a > b);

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
const localBest = () => store.get('playTest', {});
function bests(id) {
  const g = game(id), all = TEST ? { [state.user.id]: localBest() } : P.row?.games || {};
  const mine = all[state.user.id]?.[id]?.best ?? null;
  const other = state.members.find(m => m.user_id !== state.user.id);
  const theirs = other ? all[other.user_id]?.[id]?.best ?? null : null;
  return { g, mine, theirs, otherName: other?.display_name || '' };
}
function bestTxt(id) {
  const { g, mine, theirs, otherName } = bests(id);
  const parts = [];
  if (mine != null) parts.push(`Du ${mine}`);
  if (theirs != null) parts.push(`${otherName} ${theirs}`);
  return parts.length ? `🏆 ${parts.join(' · ')}` : 'Noch kein Rekord';
}
async function save(id, score) {
  const g = game(id), { mine } = bests(id), record = !g.noScore && score > 0 && better(g, score, mine);
  if (TEST) {
    const b = localBest(), day = new Date(P.now()).toDateString(), first = b[id]?.day !== day;
    b[id] = { best: record ? score : mine, day };
    store.set('playTest', b);
    const at = new Date(P.now()).toISOString();
    P.testState(g.noScore ? { clean: 100, clean_at: at } : { fun: Math.min(100, P.needs().fun + FUN), fun_at: at });
    return { record, coins: first ? COINS : 0 };
  }
  const before = P.row.coins;
  const row = await P.rpc('np_pet_play', { p_game: id, p_score: score });
  P.setRow(row);
  return { record, coins: Math.max(0, row.coins - before) };
}

/* ---------- Menü ---------- */
function menu() {
  reset();
  const st = P.status(), egg = st.stage.id === 'egg', sick = st.mood === 'sick';
  const hint = egg ? 'Spielen geht, sobald das Ei geschlüpft ist.' : sick ? `${esc(Cap(catName()))} ist zu schlapp zum Spielen. Erst füttern, dann geht’s wieder.` : `${st.bored ? `${esc(Cap(catName()))} will unbedingt spielen!` : 'Ein Spiel am Tag muss sein.'} Jedes bringt dir einmal am Tag 2 Münzen.`;
  body.innerHTML = `
    <div class="pg-top"><div class="shop-preview">${cat(egg || sick ? st.mood : 'happy', 120)}</div><div><h2>Spielen</h2><p class="muted small">${hint}</p></div></div>
    <div class="pg-menu">${GAMES.filter(g => !g.noScore).map(g => `<button type="button" class="pg-card" data-game="${g.id}" ${egg || sick ? 'disabled' : ''}><span class="pg-ico" aria-hidden="true">${g.icon}</span><span><b>${g.name}</b><small>${esc(bestTxt(g.id))}</small></span></button>`).join('')}</div>
    ${TEST ? '<p class="pg-test">Testversion: Rekorde bleiben nur auf diesem Gerät. Münzen und Tagebuch ändern sich durchs Spielen noch nicht.</p>' : ''}`;
}
function intro(id) {
  reset();
  const g = game(id);
  body.innerHTML = `<div class="pg-mid"><span class="pg-big" aria-hidden="true">${g.icon}</span><h2>${g.name}</h2>
    <p>${esc(Cap(g.how.replace('{n}', catName())))}</p>${g.keys && matchMedia('(hover:hover)').matches ? `<p class="muted small">${g.keys}</p>` : ''}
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
  const { mine } = bests(id);
  body.innerHTML = `<div class="pg-mid"><div class="pg-res ${roomCls()}">${cat('happy', 150)}</div>
    <h2>${res.record ? '🏆 Neuer Rekord!' : esc(head)}</h2>
    ${g.noScore ? '' : `<p class="pg-score">${g.unit(score)}</p>`}
    <p class="muted small">${[!g.noScore && !res.record && mine != null ? `Dein Rekord: ${g.unit(mine)}` : '', res.coins ? `+${res.coins} Münzen${TEST ? ' (im Test nicht gutgeschrieben)' : ''}` : ''].filter(Boolean).join(' · ')}</p>
    ${failed ? `<p class="small">Nicht gespeichert: ${esc(failed)}</p>` : ''}
    <div class="pg-btns">${g.noScore ? '<button type="button" class="btn primary" data-close>Fertig</button>' : `<button type="button" class="btn" data-menu>Alle Spiele</button><button type="button" class="btn primary" data-start="${id}">Nochmal</button>`}</div></div>`;
}
function pop(stage, x, y, txt) {
  const s = document.createElement('span');
  s.className = 'pg-pop'; s.textContent = txt; s.style.left = x + 'px'; s.style.top = y + 'px';
  stage.appendChild(s); setTimeout(() => s.remove(), 900);
}
function hop(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------- 1. Leckerli fangen ---------- */
const DROPS = [['🐟', 1], ['🥛', 1], ['🍓', 2], ['🍰', 3], ['🥒', -2]];
function playFang() {
  const r = reset(), g = game('fang'), s = board(g, ['⏱ 30', '0 Punkte'], roomCls() + ' pg-fang');
  s.innerHTML = `<div class="pg-cat" id="pg-cat">${cat('happy', 104)}</div>`;
  const c = $('pg-cat');
  let W = s.clientWidth, H = s.clientHeight, x = W / 2, goal = x, left = 30, score = 0, next = 0.4, last = 0, dir = 0, raf;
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
    left -= dt; next -= dt;
    const hard = 1 - left / 30; // 0 → 1
    if (dir) goal = x + dir * W;
    goal = Math.max(38, Math.min(W - 38, goal));
    x += Math.max(-W * 1.6 * dt, Math.min(W * 1.6 * dt, goal - x));
    c.style.transform = `translate3d(${x - 52}px,0,0)`;
    if (next <= 0 && left > 1) {
      next = rnd(0.55, 0.85) - hard * 0.3;
      const k = Math.random(), d = k < 0.22 ? DROPS[4] : k < 0.28 ? DROPS[3] : k < 0.5 ? DROPS[2] : k < 0.75 ? DROPS[1] : DROPS[0];
      const el = document.createElement('span'); el.className = 'pg-drop'; el.textContent = d[0]; s.appendChild(el);
      items.push({ el, x: rnd(26, W - 26), y: -30, v: H * (rnd(0.34, 0.46) + hard * 0.34), p: d[1], a: rnd(-25, 25) });
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const o = items[i]; o.y += o.v * dt;
      o.el.style.transform = `translate3d(${o.x - 18}px,${o.y - 18}px,0) rotate(${o.a}deg)`;
      const hit = o.y > H - 92 && o.y < H - 26 && Math.abs(o.x - x) < 44;
      if (hit) {
        score = Math.max(0, score + o.p);
        pop(s, o.x, H - 120, o.p > 0 ? '+' + o.p : 'Iih! ' + String(o.p).replace('-', '−'));
        hop(c.firstChild, o.p > 0 ? 'pg-yum' : 'pg-ew');
        $('pg-b').textContent = g.unit(score);
      }
      if (hit || o.y > H + 30) { o.el.remove(); items.splice(i, 1); }
    }
    $('pg-a').textContent = '⏱ ' + Math.max(0, Math.ceil(left));
    if (left <= 0) return finish('fang', score, score >= 25 ? 'Pappsatt!' : score >= 12 ? 'Lecker!' : 'Netter Versuch!');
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
  const r = reset(), g = game('paare'), s = board(g, ['0 Züge', '0 von 6'], 'pg-memo');
  const six = shuffle([...ALL.keys()]).slice(0, 6), cards = shuffle([...six, ...six]);
  s.innerHTML = cards.map((k, i) => `<button type="button" class="pg-memo-c" data-i="${i}" aria-label="Karte ${i + 1}, verdeckt"><span class="in"><span class="bk" aria-hidden="true">🐾</span><span class="fr" style="background:${ALL[k].bg}"></span></span></button>`).join('');
  const els = [...s.children];
  let open = [], moves = 0, found = 0, lock = false;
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
    lock = true; moves++; $('pg-a').textContent = moves === 1 ? '1 Zug' : g.unit(moves);
    const [x, y] = open; open = [];
    if (cards[x] === cards[y]) {
      found++; $('pg-b').textContent = `${found} von 6`;
      await wait(350); if (!alive(r)) return;
      els[x].classList.add('ok'); els[y].classList.add('ok'); lock = false;
      if (found === 6) { await wait(800); if (alive(r)) finish('paare', moves, moves <= 10 ? 'Elefantengedächtnis!' : 'Alle gefunden!'); }
    } else {
      await wait(900); if (!alive(r)) return;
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

/* ---------- Verdrahtung ---------- */
const START = { fang: playFang, versteck: playVersteck, paare: playPaare, bad: playBad };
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
  if (played && state.tab === 'pet') P.cheer(pick(played === 'bad' ? ['Ich dufte nach Erdbeere!', 'So schön sauber!', 'Frisch wie neu! ✨'] : ['Das hat Spaß gemacht!', 'Nochmal, nochmal!', 'Du bist mein Lieblingsmensch!']));
  played = '';
});
}
