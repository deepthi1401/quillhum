// The Dog-Eared Donut: a donut-café game inside Quillhum, made to play while a book is read aloud.
// Everything is drawn as SVG. Progress is saved on the phone (localStorage 'quillGame').
import * as A from './art.js';
const { P, st, line, coin, star, sparkle, heart } = A;

/* ---------------- small helpers ---------------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FONT = { mono: 'IBM Plex Mono', bowl: 'Bowlby One', hand: 'Gochi Hand', shrik: 'Shrikhand' };
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${FONT[o.f || 'mono']}" font-size="${o.s || 13}"${o.w ? ` font-weight="${o.w}"` : ''} fill="${o.c || '#3b2a25'}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.id ? ` id="${o.id}"` : ''}${o.x || ''}>${esc(s)}</text>`;
const btn = (x, y, w, h, label, act, o = {}) => `<g data-act="${act}" transform="translate(${x} ${y})"${o.drop === false ? '' : ' filter="url(#drop)"'}${o.cls ? ` class="${o.cls}"` : ''}><rect width="${w}" height="${h}" rx="${o.r ?? h / 2}" fill="${o.fill || '#ff5c9e'}" ${st(o.sw || 1.8)}/>${o.gloss === false ? '' : `<rect x="3" y="3" width="${w - 6}" height="${h * .34}" rx="${h * .28}" fill="#fff" opacity=".3"/>`}${o.icon || ''}${T(o.tx ?? w / 2, h / 2 + (o.s || 15) * .36, label, { a: 'middle', s: o.s || 15, w: 600, c: o.c || '#3b2a25', f: o.f })}</g>`;
const flameP = 'M0 8C-7 8-9 2-7-3C-6 0-4 1-3 0C-4-5-1-9 2-11C2-7 6-5 7-1C8 4 6 8 0 8Z';
const flames = (n, x, y, k, fill) => Array.from({ length: n }, (_, j) => `<path transform="translate(${x - (n - 1) * 5 * k / .62 + j * 10 * k / .62} ${y}) scale(${k})" d="${flameP}" fill="${fill}" stroke="#3b2a25" stroke-width="1.4"/>`).join('');

/* ---------------- game data ---------------- */
const HARD = {
  3: { name: 'Tricky', col: '#f2c14e', win: 1.6, T: [5, 7], burn: 1.7, cap: [2, 4], pat: 1.4, rushT: 45, rushX: 1.5, strict: .7, fail: [50, 4], stars: [85, 70, 50], boss: [35, 75], gold: 2, tip: .8, band: .12, drR: 13, dip: 2.2 },
  4: { name: 'Hard', col: '#ff5c9e', win: 1.2, T: [6, 9], burn: 1.5, cap: [2, 5], pat: 1, rushT: 60, rushX: 2, strict: 1, fail: [60, 3], stars: [90, 75, 60], boss: [25, 85], gold: 1, tip: 1, band: .08, drR: 10, dip: 1.8 },
  5: { name: 'Brutal', col: '#b52a45', win: .8, T: [6, 9.5], burn: 1.35, cap: [3, 6], pat: .7, rushT: 90, rushX: 2.5, strict: 1.35, fail: [70, 2], stars: [93, 80, 70], boss: [18, 90], gold: 0, tip: 1.5, band: .05, drR: 8, dip: 1.4 },
};
const STORY_NAME = { 3: 'The Fading', 4: 'The Blank', 5: 'Ink and Ash' };
const CUST = {
  mira: { name: 'Mira', pat: 55, fav: 'choc', says: ['Is that a first edition?', 'Smells like chapter one.', 'Extra chocolate, please!'] },
  sunny: { name: 'Sunny', pat: 70, fav: 'gold', says: ['Best café ever!', 'Take your time, friend!', 'I could eat ten.'] },
  duke: { name: 'Duke Rowan', pat: 50, fav: 'rose', says: ['Rather slow, is it not?', 'A gentleman waits. Briefly.', 'Rose glaze, naturally.'] },
  noctis: { name: 'Lady Noctis', pat: 45, fav: 'red', says: ['I will wait… not forever.', 'Red as midnight, darling.', 'Dawn is coming. Hurry.'] },
  critic: { name: 'The Critic', pat: 25, fav: 'choc', says: ['Tick. Tock.', 'Hm.', 'I have seen better.'] },
};
const LOCKED = [['Princess Bramble', 'Chapter 2'], ['Don Vincenzo', 'Chapter 3'], ['Ember', 'Chapter 4']];
const DAYS = [
  { n: 4, gap: 20, glazes: ['rose', 'choc'], drz: 0, tops: ['sprinkles'], count: 0, sides: 0, cast: ['mira', 'sunny'] },
  { n: 5, gap: 18, glazes: ['rose', 'choc'], drz: .5, tops: ['sprinkles'], count: 0, sides: 0, cast: ['mira', 'sunny', 'duke'] },
  { n: 6, gap: 17, glazes: ['rose', 'choc', 'red'], drz: .6, tops: ['sprinkles', 'petals'], count: 1, sides: 0, cast: ['mira', 'sunny', 'duke'] },
  { n: 6, gap: 16, glazes: ['rose', 'choc', 'red'], drz: .6, tops: ['sprinkles', 'petals'], count: 1, sides: .5, cast: ['mira', 'sunny', 'duke'] },
  { n: 7, gap: 15, glazes: ['rose', 'choc', 'red', 'gold'], drz: .7, tops: ['sprinkles', 'petals', 'pearls'], count: 1, sides: .5, cast: ['mira', 'sunny', 'duke', 'noctis'], newcomer: 'noctis' },
  { n: 7, gap: 14, glazes: ['rose', 'choc', 'red', 'gold'], drz: .75, tops: ['sprinkles', 'petals', 'pearls'], count: 1, sides: .6, cast: ['mira', 'sunny', 'duke', 'noctis'] },
  { n: 8, gap: 13, glazes: ['rose', 'choc', 'red', 'gold'], drz: .8, tops: ['sprinkles', 'petals', 'pearls'], count: 1, sides: .7, cast: ['mira', 'sunny', 'duke', 'noctis'] },
  { n: 3, gap: 4, glazes: ['rose', 'choc', 'red', 'gold'], drz: 1, tops: ['sprinkles', 'petals', 'pearls'], count: 1, sides: 1, cast: ['critic'], boss: 1 },
];
const SHOP = [
  ['wall', 'rose', 'Rose damask', 0], ['wall', 'mint', 'Mint stripes', 150], ['wall', 'stars', 'Midnight stars', 300], ['wall', 'velvet', 'Black velvet', 5, 'ink'],
  ['plant', 'roses', 'Rose vase', 0], ['plant', 'cactus', 'Cactus trio', 80], ['plant', 'ivy', 'Hanging ivy', 90], ['plant', 'monstera', 'Monstera', 120], ['plant', 'mushrooms', 'Fae mushrooms', 6, 'ink'],
  ['decor', 'candle', 'Brass candle', 0], ['decor', 'clock', 'Grandfather clock', 220], ['decor', 'gramophone', 'Gramophone', 400], ['decor', 'cat', 'Sleepy cat', 0, 'ribbon'],
  ['light', 'lamp', 'Brass lamp', 0], ['light', 'fairy', 'Fairy lights', 260],
  ['plate', 'porcelain', 'White porcelain', 0], ['plate', 'gold', 'Gold rim', 180], ['plate', 'floral', 'Floral', 220], ['plate', 'lace', 'Black lace', 4, 'ink'],
  ['hat', 'bow', 'Pink bow', 0], ['hat', 'glasses', 'Round glasses', 140], ['hat', 'crown', 'Flower crown', 260], ['hat', 'star', 'Star sparkles', 8, 'ink'],
  ['kit', 'bell', 'Timer bell', 500], ['kit', 'slot5', '5th fryer slot', 800],
];
const SHOP_TABS = [['wall', 'Walls'], ['plant', 'Plants'], ['decor', 'Decor'], ['light', 'Lights'], ['plate', 'Plates'], ['hat', 'Quill'], ['kit', 'Kitchen']];
const KEY = 'quillGame';
const DEF = { coins: 150, ink: 0, owned: ['wall:rose', 'plant:roses', 'decor:candle', 'light:lamp', 'plate:porcelain', 'hat:bow'], placed: { wall: 'rose', plant: 'roses', decor: 'candle', light: 'lamp', plate: 'porcelain', hat: 'bow' }, hard: 4, days: {}, met: [], seen: {}, pick: 1 };
let S;
const load = () => { let o = {}; try { o = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { } S = Object.assign(structuredClone(DEF), o); S.placed = Object.assign({}, DEF.placed, o.placed || {}); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const owns = (slot, id) => S.owned.includes(slot + ':' + id);
const dayRec = d => S.days['1-' + d];
const unlocked = d => d === 1 || (dayRec(d - 1) && dayRec(d - 1).stars > 0);

/* ---------------- the story player bridge (reads the app's mini player, changes nothing in it) ---------------- */
function bookNow() { const m = document.getElementById('mini'), o = document.getElementById('miniOpen'); if (!m || m.hidden || !o) return null;
  return { title: o.firstChild ? o.firstChild.textContent : '', ch: o.lastChild ? o.lastChild.textContent : '', playing: document.getElementById('miniPlay')?.getAttribute('aria-label') === 'Pause' }; }

/* ---------------- drawing cache ---------------- */
const charCache = {};
function charSVG(id, mood = '') { const k = id + '|' + mood; if (!charCache[k]) { const name = id === 'quill' ? 'Quill' : CUST[id] ? CUST[id].name : id; globalThis.MOOD = mood; charCache[k] = A.CH[name][3](); globalThis.MOOD = ''; } return charCache[k]; }
const quill = (x, y, k, mood = '') => `<g transform="translate(${x} ${y}) scale(${k})">${charSVG('quill', mood)}</g>${A.quillExtra(x, y, k, S.placed.hat)}`;
let defsLen = 0;
function flushDefs() { const d = A.takeDefs(); if (d.length !== defsLen) { defsLen = d.length; root.querySelector('#gdefs').innerHTML = d; } }

/* toppings and orders */
const PIECE = {
  sprinkles: (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${[[-5, -3, 20], [4, -5, 80], [0, 3, 140], [-6, 5, 60], [6, 4, 120]].map(([a, b, q], k) => `<rect x="${a - 3.5}" y="${b - 1.3}" width="7" height="2.6" rx="1.3" fill="${['#ff5c9e', '#fff6e0', '#8fbf72', '#f2c14e', '#6f9fd0'][k]}" stroke="#3b2a25" stroke-width=".5" transform="rotate(${q} ${a} ${b})"/>`).join('')}</g>`,
  petals: (x, y, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-7 0C-4-7 6-7 8 0C6 6-4 6-7 0Z" fill="#e8476f" stroke="#3b2a25" stroke-width=".9"/><path transform="translate(${x} ${y}) rotate(${r})" d="M-4 0H5" stroke="#ff9fb3" stroke-width="1"/>`,
  pearls: (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#fffaf2" stroke="#3b2a25" stroke-width=".9"/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.6" fill="#fff"/><circle cx="${x + 1.5}" cy="${y + 1.8}" r="1.6" fill="#e6dccd" opacity=".8"/>`,
};
const SIDE_ANG = { all: [0, 360], right: [-70, 70], left: [110, 250], top: [200, 340], bottom: [20, 160] };
function sidePts(side, n, r) { const [a0, a1] = SIDE_ANG[side], out = []; for (let k = 0; k < n; k++) { const a = (a0 + (a1 - a0) * (k + .5) / n) * Math.PI / 180, q = r * (k % 2 ? .62 : .82); out.push([Math.cos(a) * q, Math.sin(a) * q]); } return out; }
const GUIDE = {
  wave: () => Array.from({ length: 41 }, (_, k) => { const x = -70 + k * 3.5; return [x, 16 * Math.sin(x / 70 * Math.PI * 1.5)]; }),
  zig: () => { const c = [[-70, -18], [-35, 18], [0, -18], [35, 18], [70, -18]], o = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { const t = j / 10; o.push([c[i][0] + (c[i + 1][0] - c[i][0]) * t, c[i][1] + (c[i + 1][1] - c[i][1]) * t]); } o.push(c[4]); return o; },
  ring: () => Array.from({ length: 41 }, (_, k) => [Math.cos(k / 40 * Math.PI * 2) * 62, Math.sin(k / 40 * Math.PI * 2) * 62]),
};
const pathOf = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
function miniOrder(w, r) { // a picture-only order: glaze colour, drizzle shape, toppings on the right side
  let s = A.donut(0, 0, r, { glaze: w.glaze });
  if (w.drizzle) { const k = r / 86; s += `<path d="${pathOf(GUIDE[w.drizzle]())}" transform="scale(${k})" fill="none" stroke="#fff6e0" stroke-width="${7}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (w.top) { const k = r / 86; sidePts(w.top.side, w.top.n, 80).forEach(([x, y], i) => s += `<g transform="scale(${k})">${PIECE[w.top.kind](x, y, i * 50)}</g>`); if (w.top.side !== 'all') { const [a0, a1] = SIDE_ANG[w.top.side], a = (a0 + a1) / 2 * Math.PI / 180; s += `<circle cx="${Math.cos(a) * r * 1.18}" cy="${Math.sin(a) * r * 1.18}" r="${r * .13}" fill="#ff5c9e" stroke="#3b2a25" stroke-width=".8"/>`; } }
  return s; }

/* ---------------- root and layers ---------------- */
let root, svg, mode = 'map', G = null, raf = 0, lastTs = 0, sub = {}, tapStart = null;
const layer = id => svg.querySelector('#L-' + id);
const set = (id, html) => { layer(id).innerHTML = html; flushDefs(); };
export function openGame() {
  if (root) return; load();
  if (!document.querySelector('link[href$="game/game.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'game/game.css'; document.head.append(l); }
  root = document.createElement('div'); root.id = 'game'; root.setAttribute('role', 'application'); root.setAttribute('aria-label', 'The Dog-Eared Donut game');
  root.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="gdefs"></defs></svg><svg class="stage" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid meet">${['bg', 'cust', 'front', 'st', 'hud', 'fx', 'ovl'].map(k => `<g id="L-${k}"></g>`).join('')}</svg>`;
  document.body.append(root); svg = root.querySelector('svg.stage');
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  root.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(loop); goMap();
}
function closeGame() { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); save(); root.remove(); root = null; G = null; }
const onVis = () => { if (document.hidden && mode === 'play' && G && !G.ended) { G.paused = true; pauseMenu(); } };
const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };

/* ---------------- shared top: story mini player and chips ---------------- */
let lastTop = '';
function topBar() { const b = bookNow();
  let s = `<g transform="translate(14 54)" filter="url(#drop)"><rect width="362" height="52" rx="16" fill="#f6cdd0" ${st(1.6)}/><rect x="2" y="2" width="358" height="14" rx="12" fill="#fff" opacity=".3"/></g><g transform="translate(14 54)"><rect x="10" y="7" width="28" height="38" rx="3" fill="#4a1d35" ${st(1.3)}/><path d="M16 17h16M16 23h16" stroke="#e8c26a" stroke-width="2"/>`;
  if (b) { const t = b.title.length > 24 ? b.title.slice(0, 23) + '…' : b.title, c = b.ch.length > 30 ? b.ch.slice(0, 29) + '…' : b.ch;
    s += T(48, 23, t, { w: 600 }) + T(48, 39, c, { s: 11.5, c: '#5b4a40' });
    if (b.playing) s += [6, 12, 17, 9, 14, 7, 11, 16, 8].map((h, k) => `<rect x="${262 + k * 5}" y="${26 - h / 2}" width="3" height="${h}" rx="1.5" fill="#b81d5f"/>`).join('');
    s += `<g data-act="book"><circle cx="334" cy="26" r="18" fill="#3b2a25"/>${b.playing ? '<rect x="328" y="19" width="4" height="14" rx="1" fill="#fffaf2"/><rect x="336" y="19" width="4" height="14" rx="1" fill="#fffaf2"/>' : '<path d="M330 18L342 26L330 34Z" fill="#fffaf2"/>'}<circle cx="334" cy="26" r="24" fill="#fff" opacity="0"/></g>`; }
  else s += T(48, 23, 'No story playing', { w: 600 }) + T(48, 39, 'Open a book in the Library to listen', { s: 11.5, c: '#5b4a40' });
  return s + '</g>'; }
const chip = (x, w, inner, act) => `<g transform="translate(${x} 118)" filter="url(#drop)"${act ? ` data-act="${act}"` : ''}><rect width="${w}" height="30" rx="15" fill="#fffaf2" ${st(1.5)}/>${inner}</g>`;
const inkDrop = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-9C5-2 7 2 7 5C7 9 4 11 0 11C-4 11-7 9-7 5C-7 2-5-2 0-9Z" fill="#6c5ce0" ${st(1.1)}/><path transform="translate(${x} ${y}) scale(${k})" d="M-3 2C-3 0-2-2-1-3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`;
const money = (extra = 0) => chip(14, 92, `${coin(16, 15, 9)}${T(32, 20, (S.coins + extra).toLocaleString('en'), { w: 600, id: 'coinTxt' })}`) + chip(112, 60, `${inkDrop(17, 14)}${T(30, 20, S.ink, { w: 600 })}`);
function refreshTop() { const s = topBar(); if (s !== lastTop) { lastTop = s; const g = svg.querySelector('#topbar'); if (g) { g.innerHTML = s; flushDefs(); } } }

/* ---------------- input ---------------- */
function down(e) { const p = pt(e), el = e.target.closest('[data-act],[data-hold]'); tapStart = { x: p.x, y: p.y, t: performance.now(), el };
  if (el && el.dataset.hold) { e.preventDefault(); hold(el.dataset.hold, true, p); return; }
  if (mode === 'play' && G && !G.paused) stationDown(p, e); }
function move(e) { if (mode === 'play' && G && G.stroke) { const p = pt(e); stationMove(p); } }
function up(e) { const p = pt(e);
  if (G && G.dip) hold('dip', false, p);
  if (G && G.stroke) { G.stroke = null; drawPlate(); }
  if (tapStart && tapStart.el && tapStart.el.dataset.act && Math.hypot(p.x - tapStart.x, p.y - tapStart.y) < 14 && performance.now() - tapStart.t < 700) act(tapStart.el.dataset.act, tapStart.el);
  tapStart = null; }
function act(a, el) { const [k, v] = a.split(':');
  const fn = {
    book: () => { document.getElementById('miniPlay')?.click(); setTimeout(refreshTop, 120); },
    close: closeGame, map: () => { if (G && !G.ended) { G = null; } goMap(); },
    day: () => { S.pick = +v; save(); goMap(); }, hard: () => { S.hard = +v; save(); goMap(); },
    open: () => startDay(S.pick), shop: () => goShop(v || sub.tab || 'wall'), deco: () => goDecor(v || 'plant'), regulars: goRegulars,
    buy: () => buyOrPlace(v, el), tab: () => { G.station = v; G.drawing = false; renderStation(); },
    take: () => takeOrder(+v), sel: () => { G.sel = G.tickets.find(t => t.no === +v) || null; G.drawing = false; renderStation(); },
    dough: addDough, fry: () => tapFry(+v), rack: () => toPlate(+v), trash: trashPlate, bag: () => { if (!plateOf()?.glaze) return say('Glaze it first'); G.drawing = !G.drawing; renderStation(); },
    jar: () => { G.jar = v; renderStation(); }, undo: () => { const p = plateOf(); if (p && p.tops.length) { p.tops.pop(); drawPlate(); } }, clearDrz: () => { const p = plateOf(); if (p) { p.drz = []; drawPlate(); } },
    serve: serveSel, gold: () => { G.useGold = !G.useGold; renderStation(); },
    pause: () => { G.paused = true; pauseMenu(); }, resume: () => { G.paused = false; lastTs = 0; set('ovl', ''); }, restart: () => startDay(G.day, true),
    next: () => { S.pick = Math.min(8, G.day + 1); G = null; goMap(); }, retry: () => startDay(G.day, true),
    story: storyNext, slot: () => { sub.slot = v; drawDecor(); },
  }[k]; if (fn) fn(); }

/* ---------------- map ---------------- */
const LV = [[72, 590], [190, 560], [300, 508], [196, 458], [84, 418], [190, 374], [298, 336], [150, 296]];
const RIB = { 3: '#f2c14e', 4: '#ff5c9e', 5: '#b52a45' };
function goMap() { mode = 'map'; set('cust', ''); set('front', ''); set('st', ''); set('fx', ''); set('ovl', '');
  if (!unlocked(S.pick)) S.pick = 1; const H = HARD[S.hard];
  let s = `<rect width="390" height="844" fill="#f3eadd"/><rect width="390" height="844" fill="#fff" filter="url(#paper)" opacity=".4"/>`;
  s += T(24, 192, 'the dog-eared', { f: 'shrik', s: 34, c: '#ff5c9e', x: ' stroke="#fff8ec" stroke-width="6" paint-order="stroke"' }) + T(24, 226, 'donut', { f: 'shrik', s: 34, c: '#ff5c9e', x: ' stroke="#fff8ec" stroke-width="6" paint-order="stroke"' });
  s += T(150, 224, 'Chapter 1 · ' + STORY_NAME[S.hard], { f: 'hand', s: 18, c: '#6b5f52' });
  s += `<g transform="translate(16 238)" filter="url(#drop)"><rect width="358" height="414" rx="20" fill="#fffaf2" ${st(1.7)}/></g><rect x="16" y="238" width="358" height="414" rx="20" fill="url(#dots)"/>`;
  s += T(195, 264, '❧ THE GRAND REOPENING ❧', { a: 'middle', s: 11, w: 600, c: '#6b5f52' });
  s += `<path d="M${LV.map(([x, y]) => `${x} ${y + 30}`).join(' L')}" fill="none" stroke="#c9b18f" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" opacity=".45"/><path d="M${LV.map(([x, y]) => `${x} ${y + 30}`).join(' L')}" fill="none" stroke="#3b2a25" stroke-width="2.4" stroke-dasharray="1 8" stroke-linecap="round"/>`;
  // The Blank creeps over the days not yet reached
  let reach = 1; while (reach < 8 && unlocked(reach + 1)) reach++;
  if (reach < 8) s += `<g filter="url(#blur12)" opacity="${S.hard === 5 ? .75 : S.hard === 4 ? .55 : .35}" pointer-events="none">${LV.slice(reach).map(([x, y]) => `<ellipse cx="${x}" cy="${y + 30}" rx="60" ry="40" fill="#8d8a93"/>`).join('')}</g>`;
  LV.forEach(([x, y0], i) => { const d = i + 1, y = y0 + 30, rec = dayRec(d), open = unlocked(d), sel = d === S.pick;
    if (d === 8) { s += `<g transform="translate(${x} ${y})" ${open ? `data-act="day:8"` : ''}>${sel ? '<circle r="50" fill="#ff5c9e" opacity=".2"/>' : ''}<g filter="url(#drop)"><rect x="-40" y="-36" width="80" height="78" rx="12" fill="#2c2a35" ${st(1.6)}/></g><svg x="-40" y="-36" width="80" height="58" viewBox="-80 -80 160 116" overflow="hidden"><g transform="translate(0 10) scale(.9)">${charSVG('critic', rec ? 'upset' : '')}</g></svg>${T(0, 36, open ? 'BOSS DAY' : 'DAY 8 BOSS', { a: 'middle', f: 'bowl', s: 11, c: '#f2c14e' })}${rec ? `<path d="M26-40h14l-4 6 4 6H26z" fill="${RIB[rec.lvl]}" ${st(1)}/>` : ''}</g>`;
      if (rec) s += [-16, 0, 16].map((a, k) => star(x + a, y + 52, 7.5, k < rec.stars)).join(''); return; }
    const c = rec ? '#ff5c9e' : open ? '#f2c14e' : '#ece0cc', r = i % 2 ? 4 : -4;
    s += `<g transform="translate(${x} ${y}) rotate(${r})"${open ? ` data-act="day:${d}"` : ''}>${sel ? '<circle r="44" fill="#ff5c9e" opacity=".18"/><circle r="34" fill="#ff5c9e" opacity=".18"/>' : ''}<g filter="url(#drop)"><path d="M-28-22H24C27-22 28-20 28-18V18C28 21 27 22 24 22H-28Z" fill="${c}" ${st(1.8)}/><path d="M-28-22C-31-22-33-20-33-18V18C-33 21-31 22-28 22Z" fill="${!open ? '#d9c8ad' : rec ? '#c23a72' : '#d79a22'}" ${st(1.4)}/></g><path d="M-22-14H20" stroke="#fff" stroke-width="2" opacity=".5"/>${T(0, 9, d, { a: 'middle', f: 'bowl', s: 18, c: open ? '#3b2a25' : '#a89780' })}`
      + (!open ? `<g transform="translate(18 -20)"><rect x="-6" y="-2" width="12" height="10" rx="2" fill="#a89780" ${st(1.1)}/><path d="M-4-2V-5C-4-9 4-9 4-5V-2" fill="none" ${st(1.3)}/></g>` : '') + (rec ? `<path d="M14-26h12l-3 5 3 5H14z" fill="${RIB[rec.lvl]}" ${st(1)}/>` : '') + `<rect x="-40" y="-30" width="80" height="60" fill="#fff" opacity="0"/></g>`;
    if (rec) s += [-16, 0, 16].map((a, k) => star(x + a, y + 36, 7.5, k < rec.stars)).join(''); });
  const q = LV[S.pick - 1]; if (S.pick < 8) s += quill(q[0] + 50, q[1] + 18, .3, 'happy');
  if (!dayRec(5)) s += T(214, 304, 'new customer on day 5!', { f: 'hand', s: 16, c: '#b81d5f', x: ' transform="rotate(-5 214 304)"' });
  s += btn(20, 666, 350, 54, `Open the café · Day ${S.pick}`, 'open', { s: 17 });
  s += T(24, 752, 'HARDNESS', { s: 11, w: 600, c: '#6b5f52' });
  [[3, 'Tricky'], [4, 'Hard'], [5, 'Brutal']].forEach(([n, name], k) => { const x = 98 + k * 92, sel = n === S.hard;
    s += `<g transform="translate(${x} 734)" data-act="hard:${n}"${sel ? ' filter="url(#drop)"' : ''}><rect width="86" height="40" rx="20" fill="${sel ? RIB[n] : '#fffaf2'}" ${st(sel ? 1.8 : 1.3)}/>${sel ? '<rect x="3" y="3" width="80" height="13" rx="10" fill="#fff" opacity=".35"/>' : ''}${flames(n, 43, 14, .62, sel ? '#fffaf2' : '#e8a24a')}${T(43, 33, `${n}/5 ${name}`, { a: 'middle', s: 11, w: 600, c: sel && n === 5 ? '#fffaf2' : '#3b2a25' })}</g>`; });
  s += T(195, 796, `Fail under ${H.fail[0]}% or ${H.fail[1]} walk-outs · tips ×${H.tip}`, { a: 'middle', s: 11, c: '#6b5f52' });
  s += `<g id="topbar">${topBar()}</g>` + money();
  s += btn(178, 118, 64, 30, 'Shop', 'shop', { s: 12, fill: '#fffaf2', sw: 1.5 }) + btn(248, 118, 86, 30, 'Regulars', 'regulars', { s: 12, fill: '#fffaf2', sw: 1.5 });
  s += `<g data-act="close" transform="translate(342 118)" filter="url(#drop)"><circle cx="15" cy="15" r="15" fill="#3b2a25"/><path d="M10 10l10 10M20 10L10 20" stroke="#fffaf2" stroke-width="2.4" stroke-linecap="round"/></g>`;
  lastTop = ''; set('bg', s); set('hud', ''); }

/* ---------------- story panels ---------------- */
let storyQ = null;
const fog = (op, blobs) => `<g filter="url(#blur12)" opacity="${op}">${blobs.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="#77737f"/>`).join('')}</g>`;
const openBook = (x, y, k, glow) => `<g transform="translate(${x} ${y}) scale(${k})">${glow ? '<ellipse cy="-20" rx="90" ry="60" fill="url(#glow)"/>' : ''}${P('M0 0C-20-8-50-10-70-4V36C-50 30-20 32 0 40Z', '#fffaf2', 1.6)}${P('M0 0C20-8 50-10 70-4V36C50 30 20 32 0 40Z', '#fffaf2', 1.6)}<path d="M-60 6C-44 2-24 2-10 8M-60 16C-44 12-24 12-10 18M10 8C24 2 44 2 60 6M10 18C24 12 44 12 60 16" stroke="#cdbfa8" stroke-width="2" fill="none"/>${P('M-70 36C-50 30-20 32 0 40C20 32 50 30 70 36V42C50 36 20 38 0 46C-20 38-50 36-70 42Z', '#b52a45', 1.4)}</g>`;
function panelArt(key, w, h) { const H = S.hard;
  switch (key) {
    case 'shop': return `<rect width="${w}" height="${h}" fill="#2a2338"/><g transform="translate(${w / 2 - 85} ${h - 270}) ">${A.shelfSVG()}</g>${fog(H === 3 ? .4 : .7, [[40, h - 60, 60], [w - 30, h - 120, 50]])}<circle cx="${w - 40}" cy="40" r="18" fill="#fff3c8"/>`;
    case 'fade': return `<rect width="${w}" height="${h}" fill="#3a3346"/>${openBook(w / 2, h / 2, 1.2, false)}${fog(H === 5 ? .95 : .7, [[w / 2 + 30, h / 2, 60], [w / 2 + 60, h / 2 + 30, 40]])}${H === 5 ? `<g fill="#ff7a3d" opacity=".8">${[[w / 2 - 30, h / 2 - 10], [w / 2 + 10, h / 2 - 20], [w / 2 + 40, h / 2]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 8C-6 8-7 2-5-3C-4 0-2 1-1 0C-2-5 1-9 3-11C3-7 6-5 6-1C7 4 5 8 0 8Z"/>`).join('')}</g>` : ''}`;
    case 'door': return `<rect width="${w}" height="${h}" fill="#4a3a52"/>${P(`M${w / 2 - 50} ${h - 10}V${h / 2 - 30}C${w / 2 - 50} ${h / 2 - 90} ${w / 2 + 50} ${h / 2 - 90} ${w / 2 + 50} ${h / 2 - 30}V${h - 10}Z`, '#ffd98a', 1.8)}<ellipse cx="${w / 2}" cy="${h / 2}" rx="90" ry="110" fill="url(#glow)"/>${T(w / 2, h / 2 - 40, 'café', { a: 'middle', f: 'shrik', s: 22, c: '#b52a45' })}${quill(w / 2 - 10, h - 70, .5, '')}`;
    case 'hungry': return `<rect width="${w}" height="${h}" fill="#f3c9c2"/>${openBook(w / 2, h - 50, 1.3, true)}<g transform="translate(${w / 2 - 50} ${h - 130}) scale(.55)">${charSVG('mira', 'happy')}</g><g transform="translate(${w / 2 + 50} ${h - 130}) scale(.55)">${charSVG('sunny', 'happy')}</g>${sparkle(30, 40, 1)}${sparkle(w - 30, 60, .8)}`;
    case 'blankpage': return `<rect width="${w}" height="${h}" fill="#f3eadd"/>${openBook(w / 2, h / 2 + 30, 1.5, false)}${quill(w / 2, h / 2 - 50, .45, 'upset')}`;
    case 'eyes': return `<rect width="${w}" height="${h}" fill="#2b2530"/>${fog(.95, [[w / 2, h / 2, 90], [w / 2 - 60, h / 2 + 40, 60], [w / 2 + 60, h / 2 - 30, 60]])}<ellipse cx="${w / 2 - 22}" cy="${h / 2}" rx="9" ry="4" fill="#fff" opacity=".85"/><ellipse cx="${w / 2 + 22}" cy="${h / 2}" rx="9" ry="4" fill="#fff" opacity=".85"/>`;
    case 'noctis': return `<rect width="${w}" height="${h}" fill="#2e2338"/><circle cx="${w - 50}" cy="50" r="24" fill="#fff3c8"/><g transform="translate(${w / 2} ${h / 2 + 10}) scale(.9)">${charSVG('noctis', '')}</g>`;
    case 'critic': return `<rect width="${w}" height="${h}" fill="#d5e2ee"/><g transform="translate(${w / 2} ${h / 2 + 10}) scale(.95)">${charSVG('critic', '')}</g>`;
    case 'criticWin': return `<rect width="${w}" height="${h}" fill="#f6cdd0"/><g transform="translate(${w / 2} ${h / 2 + 10}) scale(.9)">${charSVG('critic', 'happy')}</g>${[[40, 40], [w - 40, 70], [60, h - 60]].map(([x, y]) => heart(x, y, 1)).join('')}`;
    case 'boarded': return `<rect width="${w}" height="${h}" fill="#5b4a40"/>${[0, 1, 2].map(k => `<rect x="10" y="${h / 2 - 60 + k * 50}" width="${w - 20}" height="26" rx="4" fill="#a66d42" ${st(1.4)} transform="rotate(${k % 2 ? 6 : -6} ${w / 2} ${h / 2 - 47 + k * 50})"/>`).join('')}${quill(w / 2, h - 40, .4, 'upset')}`;
    case 'cafe': return `<rect width="${w}" height="${h}" fill="#f3c9c2"/><g transform="scale(${w / 390})">${A.cafe(S.placed)}</g>${quill(w / 2, h / 2 + 30, .5, 'happy')}`;
  } return ''; }
const STORIES = {
  intro: () => [['shop', 'The old bookshop was dying.'], ['fade', { 3: 'Forgotten books grow dim…', 4: 'Forgotten books fade to blank…', 5: 'Forgotten books burn to ash…' }[S.hard]], ['door', 'Then Quill found a hidden café.'], ['hungry', '…and the characters came out HUNGRY!']],
  mid: () => [['blankpage', 'The last page of Quill’s own book… is blank.'], ['eyes', S.hard === 5 ? 'It speaks: “Forget them.”' : S.hard === 4 ? 'Something is eating the stories.' : 'Something dims the stories.']],
  noctis: () => [['noctis', 'A new customer: Lady Noctis.'], ['cafe', 'She does not like to wait.']],
  boss: () => [['critic', 'The Critic. His review decides if the café survives.'], ['cafe', S.hard === 5 ? 'Three donuts. No mistakes.' : 'Three donuts. Make them perfect.']],
  win: () => [['criticWin', S.hard === 3 ? '“Delightful.” He smiles. Dawn comes.' : S.hard === 4 ? '“Hm. Edible.” The Blank pulls back… for now.' : '“…Not bad.” He doesn’t trust you yet.'], ['blankpage', 'Chapter 1 complete! Chapter 2 is coming soon.']],
  lose: () => [['boarded', 'The Critic hated it. The café is boarded up.'], ['cafe', 'Quill won’t give up. Try again.']],
};
function showStory(key, then) { storyQ = { pages: STORIES[key](), i: 0, then }; mode = 'story'; drawStory(); }
function drawStory() { const pg = storyQ.pages, n = pg.length; let s = `<rect width="390" height="844" fill="#3b2a25"/><rect width="390" height="844" fill="#fff" filter="url(#paper)" opacity=".08"/>`;
  const boxes = n === 4 ? [[16, 60, 175, 330], [199, 60, 175, 330], [16, 400, 175, 330], [199, 400, 175, 330]] : [[16, 70, 358, 320], [16, 404, 358, 320]];
  pg.forEach(([art, cap], i) => { if (i > storyQ.i) return; const [x, y, w, h] = boxes[i], id = 'cp' + i;
    s += `<g transform="translate(${x} ${y})"><g class="pop"><clipPath id="${id}"><rect width="${w}" height="${h}" rx="14"/></clipPath><g clip-path="url(#${id})">${panelArt(art, w, h)}</g><rect width="${w}" height="${h}" rx="14" fill="none" stroke="#fffaf2" stroke-width="4"/>
    <g transform="translate(10 10)"><rect width="${w - 20}" height="${wrap(cap, w < 200 ? 17 : 36).length * 20 + 16}" rx="8" fill="#fffaf2" ${st(1.4)}/>${wrap(cap, w < 200 ? 17 : 36).map((l, k) => T(10, 23 + k * 20, l, { f: 'hand', s: 17 })).join('')}</g></g></g>`; });
  s += T(195, 790, storyQ.i < n - 1 ? 'tap to continue' : 'tap to start', { a: 'middle', s: 13, w: 600, c: '#f3eadd' }) + `<rect width="390" height="844" fill="#fff" opacity="0" data-act="story"/>`;
  set('bg', s); set('cust', ''); set('front', ''); set('st', ''); set('hud', ''); set('fx', ''); set('ovl', ''); }
function wrap(t, n) { const out = []; let l = ''; for (const w of t.split(' ')) { if ((l + ' ' + w).trim().length > n) { out.push(l); l = w; } else l = (l + ' ' + w).trim(); } if (l) out.push(l); return out; }
function storyNext() { if (storyQ.i < storyQ.pages.length - 1) { storyQ.i++; drawStory(); } else { const f = storyQ.then; storyQ = null; f(); } }

/* ---------------- starting a day ---------------- */
function startDay(d, again) {
  const pre = [];
  if (d === 1 && !S.seen.intro) pre.push('intro'); if (d === 5 && !S.seen.noctis) pre.push('noctis'); if (d === 8) pre.push('boss');
  if (!again && pre.length) { const k = pre.shift(); S.seen[k] = 1; save(); return showStory(k, () => startDay(d, true)); }
  const cfg = DAYS[d - 1], H = HARD[S.hard];
  G = { day: d, cfg, H, t: 0, spawned: 0, nextSpawn: 1.5, cust: [], tickets: [], fry: Array.from({ length: S.owned.includes('kit:slot5') ? 5 : 4 }, () => ({ on: false })), rack: [], sel: null, station: 'order', scores: [], walk: 0, blank: 0, streak: 0, rush: null, rushDone: false,
    golden: 0, goldenGot: 0, earned: 0, inkEarned: 0, paused: false, ended: false, lastCh: bookNow()?.ch, chk: 0, no: 0, jar: cfg.tops[0], drawing: false, useGold: false, story: 0,
    cap: cfg.boss ? 1 : Math.round(H.cap[0] + (H.cap[1] - H.cap[0]) * (d - 1) / 6), win: H.win * (1 - (d - 1) * .03) };
  mode = 'play'; lastTs = 0; set('ovl', ''); set('fx', ''); renderStation(); }

function spawn() { const c = G.cfg, present = G.cust.filter(x => x.state !== 'gone').map(x => x.who);
  let who = c.newcomer && G.spawned === 0 ? c.newcomer : pick(c.cast.filter(x => !present.includes(x)).length ? c.cast.filter(x => !present.includes(x)) : c.cast);
  const base = c.boss ? G.H.boss[0] : CUST[who].pat * G.H.pat * (who === 'noctis' && S.placed.wall === 'velvet' ? 1.1 : 1);
  G.cust.push({ id: ++G.no, who, pat: base, left: base, state: 'order', anim: 'walkin', born: G.t, say: G.t + rnd(6, 14) });
  if (!S.met.includes(who)) { S.met.push(who); save(); }
  G.spawned++; drawCust(); }
function makeOrder(who) { const c = G.cfg, fav = CUST[who].fav;
  const glaze = c.glazes.includes(fav) && Math.random() < .4 ? fav : pick(c.glazes);
  const drizzle = Math.random() < c.drz ? pick(G.day < 4 ? ['wave', 'zig'] : ['wave', 'zig', 'ring']) : null;
  const kind = pick(c.tops), n = c.count ? Math.floor(rnd(3, c.boss ? 7 : 6.99)) : 3, side = Math.random() < c.sides ? pick(['left', 'right', 'top', 'bottom']) : 'all';
  return { glaze, drizzle, top: { kind, n, side } }; }
function takeOrder(id) { const c = G.cust.find(x => x.id === id); if (!c || c.state !== 'order') return;
  c.state = 'wait'; c.think = G.t + 2.6; const tk = { no: id, cid: id, who: c.who, want: makeOrder(c.who), plate: null }; c.ticket = tk; G.tickets.push(tk); if (!G.sel) G.sel = tk;
  if (G.cfg.boss) c.left = c.pat; drawCust(); hud(); }

/* ---------------- frying ---------------- */
function addDough() { const i = G.fry.findIndex(f => !f.on); if (i < 0) return say('The fryer is full');
  if (G.rack.length + G.fry.filter(f => f.on).length >= 6) return say('The rack is full: glaze some first');
  const [a, b] = G.H.T; G.fry[i] = { on: true, side: 0, t: 0, T: [rnd(a, b), rnd(a, b)], sc: [0, 0], err: [0, 0], burnt: false, vis: -1 }; renderStation(); }
function sideScore(t, T) { const d = Math.abs(t - T), h = G.win / 2; return d <= h ? 100 : Math.max(0, Math.round(100 - (d - h) / (1.4 / G.H.strict) * 100)); }
function tapFry(i) { const f = G.fry[i]; if (!f.on) return addDough();
  f.sc[f.side] = f.burnt ? 0 : sideScore(f.t, f.T[f.side]); f.err[f.side] = f.t - f.T[f.side];
  if (f.side === 0 && !f.burnt) { f.side = 1; f.t = 0; floatTxt(FRY_XY(i)[0], FRY_XY(i)[1] - 50, f.sc[0] >= 90 ? 'Perfect!' : f.sc[0] >= 60 ? 'Good' : f.err[0] < 0 ? 'Too early' : 'Too late', f.sc[0] >= 90 ? '#3c7a55' : '#b52a45'); renderStation(); return; }
  const fry = Math.round((f.sc[0] + f.sc[1]) / 2), over = f.burnt || Math.max(f.err[0], f.err[1]) > G.win / 2 + .6, under = Math.min(f.err[0], f.err[1]) < -(G.win / 2 + .6);
  G.rack.push({ fry, vis: over ? 3 : under ? 1 : 2 }); G.fry[i] = { on: false };
  floatTxt(FRY_XY(i)[0], FRY_XY(i)[1] - 50, f.burnt ? 'Burnt!' : 'Fry ' + fry + '%', fry >= 85 ? '#3c7a55' : '#b52a45'); renderStation(); }
const FRY_XY = i => { const n = G.fry.length; if (n === 5) return [[105, 380], [195, 380], [285, 380], [150, 496], [240, 496]][i]; return [[121, 382], [269, 382], [121, 498], [269, 498]][i]; };

/* ---------------- plate: glaze, drizzle, toppings ---------------- */
const PX = 195, PY = 444, PR = 82;
const plateOf = () => G.sel && G.sel.plate;
function toPlate(i) { if (!G.sel) return say('Pick a ticket first'); if (G.sel.plate) return say('This order already has a donut'); const d = G.rack.splice(i, 1)[0]; G.sel.plate = { fry: d.fry, vis: d.vis, glaze: null, drz: [], tops: [] }; renderStation(); }
function trashPlate() { if (!plateOf()) return; G.sel.plate = null; say('Donut thrown away'); renderStation(); }
function hold(k, on, p) { if (k.startsWith('dip')) {
  if (on) { const pl = plateOf(); if (!pl) return say(G.sel ? 'Put a donut on the plate first' : 'Pick a ticket first'); if (pl.glaze) return say('Already glazed'); G.dip = { kind: k.split(':')[1], t0: performance.now() }; renderStation(); }
  else if (G.dip) { const f = (performance.now() - G.dip.t0) / 1000 / G.H.dip; plateOf().glaze = { kind: G.dip.kind, f }; const sc = dipScore(f); floatTxt(PX, PY - 110, sc >= 90 ? 'Perfect dip!' : sc >= 60 ? 'Good dip' : f < .72 ? 'Too thin' : 'Too thick', sc >= 90 ? '#3c7a55' : '#b52a45'); G.dip = null; renderStation(); } } }
const dipScore = f => { const d = Math.abs(f - .72), w = G.H.band; return d <= w ? 100 : Math.max(0, Math.round(100 - (d - w) * 350 * G.H.strict)); };
function stationDown(p) { const pl = plateOf(); if (!pl) return; const x = p.x - PX, y = p.y - PY, r = Math.hypot(x, y);
  if (G.station === 'glaze' && G.drawing && r < PR + 20) { G.stroke = [[x, y]]; pl.drz.push(G.stroke); drawPlate(); }
  else if (G.station === 'top' && r > PR * .38 && r < PR + 4) { if (pl.tops.length >= 14) return say('That’s plenty'); pl.tops.push({ kind: G.jar, x, y, r: Math.floor(rnd(0, 360)) }); drawPlate(); } }
function stationMove(p) { const s = G.stroke, x = p.x - PX, y = p.y - PY, l = s[s.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > 3) { s.push([x, y]); drawPlate(); } }
function plateSVG(pl, scale = 1) { if (!pl) return '';
  let s = A.donut(0, 0, PR, { fry: pl.vis, glaze: pl.glaze ? pl.glaze.kind : null });
  if (pl.glaze && pl.glaze.f < .55) s = A.donut(0, 0, PR, { fry: pl.vis }) + `<g opacity=".5">${A.donut(0, 0, PR, { fry: pl.vis, glaze: pl.glaze.kind })}</g>`;
  if (pl.glaze && pl.glaze.f > .95) s += [[-50, 60], [10, 78], [60, 52]].map(([x, y]) => `<path d="M${x - 7} ${y - 6}C${x - 7} ${y + 10} ${x + 7} ${y + 10} ${x + 7} ${y - 6}Z" fill="${A.glazeG[pl.glaze.kind]}" stroke="#3b2a25" stroke-width="1"/>`).join('');
  for (const d of pl.drz) if (d.length > 1) s += `<path d="${pathOf(d)}" fill="none" stroke="#3b2a25" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/><path d="${pathOf(d)}" fill="none" stroke="#fff6e0" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const t of pl.tops) s += PIECE[t.kind](t.x, t.y, t.r);
  return `<g transform="scale(${scale})">${s}</g>`; }
function drawPlate() { const g = svg.querySelector('#plate'); if (!g) return; const pl = plateOf(), w = G.sel?.want;
  let s = plateSVG(pl);
  if (pl && G.station === 'glaze' && w && w.drizzle && pl.glaze) s += `<path d="${pathOf(GUIDE[w.drizzle]())}" fill="none" stroke="#3b2a25" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity="${G.drawing ? .7 : .35}"/>`;
  if (!pl) s += T(0, 6, G.sel ? (G.station === 'glaze' ? 'tap a fried donut' : 'glaze a donut first') : 'pick a ticket above', { a: 'middle', f: 'hand', s: 18, c: '#8a7a6d' });
  g.innerHTML = s; flushDefs(); }

/* ---------------- grading and serving ---------------- */
function drizzleScore(strokes, kind) { const g = GUIDE[kind](), pts = strokes.flat(); if (pts.length < 5) return 0; const R = G.H.drR;
  const cover = g.filter(([a, b]) => pts.some(([x, y]) => Math.hypot(x - a, y - b) <= R)).length / g.length;
  const acc = pts.filter(([x, y]) => g.some(([a, b]) => Math.hypot(x - a, y - b) <= R * 1.7)).length / pts.length;
  return Math.round(100 * cover * (.4 + .6 * acc)); }
function topScore(tops, w) { const ok = tops.filter(t => t.kind === w.kind), wrong = tops.length - ok.length, s = G.H.strict;
  const count = Math.max(0, 1 - Math.abs(ok.length - w.n) * .25 * s - wrong * .2);
  let side; if (w.side === 'all') { const q = new Set(ok.map(t => (t.x > 0 ? 1 : 0) + (t.y > 0 ? 2 : 0))); side = Math.min(1, q.size / Math.min(4, w.n)); }
  else { const [a0, a1] = SIDE_ANG[w.side]; side = ok.length ? ok.filter(t => { let a = Math.atan2(t.y, t.x) * 180 / Math.PI; if (a < a0 - 1) a += 360; return a >= a0 - 15 && a <= a1 + 15; }).length / ok.length : 0; }
  return Math.round(100 * count * side); }
function grade(tk, c) { const p = tk.plate, w = tk.want;
  const parts = { wait: Math.round(clamp(c.left / c.pat * 150, 0, 100)), fry: p.fry, glaze: 0, top: topScore(p.tops, w.top) };
  const dip = !p.glaze || p.glaze.kind !== w.glaze ? 0 : dipScore(p.glaze.f);
  parts.glaze = Math.round(w.drizzle ? dip * .6 + drizzleScore(p.drz, w.drizzle) * .4 : dip * (p.drz.length ? .85 : 1));
  if (G.useGold && G.golden > 0) { const k = Object.keys(parts).reduce((a, b) => parts[a] <= parts[b] ? a : b); parts[k] = Math.min(100, parts[k] + 20); G.golden--; G.useGold = false; }
  return { parts, total: Math.round(parts.wait * .2 + parts.fry * .3 + parts.glaze * .25 + parts.top * .25) }; }
function serveSel() { const tk = G.sel; if (!tk || !tk.plate) return say('Nothing on the plate'); if (!tk.plate.glaze) return say('It still needs glaze');
  const c = G.cust.find(x => x.id === tk.cid), g = grade(tk, c), b = bookNow();
  let tip = (5 + (g.total / 100) ** 2 * 40) * G.H.tip; if (G.streak >= 5) tip *= 1.25; const story = b && b.playing; if (story) tip *= 1.15; tip = Math.round(tip);
  G.scores.push(g.total); G.earned += tip; G.streak = g.total >= 95 ? G.streak + 1 : 0; G.blank = clamp(G.blank + (g.total < 50 ? .15 : g.total >= 95 ? -.1 : 0), 0, .8);
  c.state = g.total >= G.H.stars[1] ? 'happy' : 'upset'; c.gone = G.t + 1.6; c.say = 0; c.line = g.total >= 95 ? 'Divine!' : g.total >= 80 ? 'Lovely.' : g.total >= 60 ? 'It’ll do.' : 'Ugh.';
  G.tickets = G.tickets.filter(t => t !== tk); G.sel = G.tickets[0] || null; G.drawing = false;
  showCard(g, tip, story); drawCust(); renderStation(); }
function showCard(g, tip, story) { const stars = g.total >= G.H.stars[0] ? 3 : g.total >= G.H.stars[1] ? 2 : g.total >= G.H.stars[2] ? 1 : 0;
  let s = `<g transform="translate(24 230)"><g class="pop"><g filter="url(#drop)"><rect width="342" height="250" rx="22" fill="#fffaf2" ${st(1.8)}/></g>${T(171, 40, g.total >= 95 ? 'PERFECT!' : g.total >= 85 ? 'ALMOST PERFECT' : g.total >= 60 ? 'NOT BAD' : 'OH NO…', { a: 'middle', f: 'bowl', s: 22 })}${[0, 1, 2].map(k => star(131 + k * 40, 72, 16, k < stars)).join('')}`;
  [['Waiting', g.parts.wait], ['Frying', g.parts.fry], ['Glaze', g.parts.glaze], ['Toppings', g.parts.top]].forEach(([n, v], k) => { const y = 112 + k * 26;
    s += T(22, y + 4, n, { w: 600, s: 12.5 }) + `<rect x="116" y="${y - 7}" width="160" height="14" rx="7" fill="#efe3cf" ${st(1.3)}/><rect x="118" y="${y - 5}" width="${Math.max(0, 156 * v / 100)}" height="10" rx="5" fill="${v > 89 ? '#5f9c76' : v > 59 ? '#f2c14e' : '#e2506a'}"/>` + T(320, y + 4, v + '%', { a: 'end', w: 600, s: 12.5 }); });
  s += `${coin(34, 222, 10)}${T(52, 227, '+' + tip + ' tip', { w: 600 })}${story ? T(150, 227, '+ story bonus ♡', { w: 600, c: '#b81d5f' }) : ''}${T(320, 227, g.total + '%', { a: 'end', f: 'bowl', s: 18 })}</g></g>`;
  set('ovl', s); clearTimeout(G.cardT); G.cardT = setTimeout(() => { if (G && !G.paused && mode === 'play' && !G.ended) set('ovl', ''); }, 2200); }

/* ---------------- one frame of the day ---------------- */
function loop(ts) { raf = requestAnimationFrame(loop); const dt = lastTs ? Math.min(.1, (ts - lastTs) / 1000) : 0; lastTs = ts;
  if ((mode === 'map' || mode === 'play') && Math.floor(ts / 1000) !== Math.floor((ts - dt * 1000) / 1000)) refreshTop();
  if (mode !== 'play' || !G || G.paused || G.ended) return; step(dt); paint(); }
function step(dt) { G.t += dt; const c = G.cfg;
  if (!c.boss && !G.rushDone && !G.rush && G.spawned >= Math.ceil(c.n / 2)) { G.rush = G.t + G.H.rushT; say('RUSH HOUR!'); }
  if (G.rush && G.t > G.rush) { G.rush = null; G.rushDone = true; }
  const present = G.cust.filter(x => x.state === 'order' || x.state === 'wait').length, gap = c.gap / (G.rush ? G.H.rushX : 1);
  if (G.spawned < c.n && present < G.cap && (G.t >= G.nextSpawn || present === 0 && G.t >= G.nextSpawn - gap + 2.5)) { spawn(); G.nextSpawn = G.t + gap * rnd(.8, 1.2); }
  for (const x of G.cust) {
    if (x.state === 'order' || x.state === 'wait') { x.left -= dt; if (x.left <= 0) { x.state = 'upset'; x.line = 'I’m leaving!'; x.gone = G.t + 1.6; G.walk++; G.scores.push(0); G.streak = 0; G.blank = clamp(G.blank + .3, 0, .8); G.tickets = G.tickets.filter(t => t.cid !== x.id); if (G.sel && G.sel.cid === x.id) G.sel = G.tickets[0] || null; drawCust(); if (G.station !== 'order' && G.station !== 'fry') renderStation(); else hud(); }
      else if (G.t > x.say) { x.line = pick(CUST[x.who].says); x.lineT = G.t + 3; x.say = G.t + rnd(12, 22); if (G.station === 'order') drawCust(); } }
    if (x.anim === 'walkin' && G.t - x.born > .8) x.anim = '';
    if ((x.state === 'happy' || x.state === 'upset') && G.t > x.gone) { x.state = 'gone'; drawCust(); } }
  if (G.station === 'order' && G.cust.some(x => x.lineT && G.t > x.lineT)) { G.cust.forEach(x => { if (x.lineT && G.t > x.lineT) x.lineT = 0; }); drawCust(); }
  for (const f of G.fry) if (f.on) { f.t += dt; if (!f.burnt && f.t > f.T[f.side] * G.H.burn) { f.burnt = true; if (G.station === 'fry') renderStation(); } }
  if ((G.chk += dt) > 1) { G.chk = 0; const b = bookNow(); if (b && b.playing && G.lastCh && b.ch !== G.lastCh && G.goldenGot < G.H.gold) { G.golden++; G.goldenGot++; say('Chapter finished! +1 golden sugar'); } if (b) G.lastCh = b.ch; }
  if (G.spawned >= c.n && !G.cust.some(x => x.state !== 'gone')) endDay(); }
function paint() {
  for (const x of G.cust) { const bar = svg.querySelector('#pb' + x.id); if (bar && (x.state === 'order' || x.state === 'wait')) { const f = clamp(x.left / x.pat, 0, 1); bar.setAttribute('width', (54 * f).toFixed(1)); bar.setAttribute('fill', f > .5 ? '#5f9c76' : f > .25 ? '#f2c14e' : '#e2506a'); } }
  for (const t of G.tickets) { const bar = svg.querySelector('#tb' + t.no), c = G.cust.find(x => x.id === t.cid); if (bar && c) { const f = clamp(c.left / c.pat, 0, 1); bar.setAttribute('width', (56 * f).toFixed(1)); bar.setAttribute('fill', f > .5 ? '#5f9c76' : f > .25 ? '#f2c14e' : '#e2506a'); } }
  if (G.station === 'fry') G.fry.forEach((f, i) => { if (!f.on) return; const ring = svg.querySelector('#fr' + i); if (!ring) return; const T0 = f.T[f.side], p = f.t / T0, gold = Math.abs(f.t - T0) <= G.win / 2;
    ring.setAttribute('stroke-dasharray', `${(Math.min(p, 1) * 352).toFixed(1)} 352`); ring.setAttribute('stroke', f.burnt || f.t > T0 + G.win / 2 ? '#a3271b' : gold ? '#f2c14e' : '#5f9c76');
    const vis = f.burnt ? 3 : p < .55 ? 0 : p < .9 ? 1 : 2; if (vis !== f.vis) { f.vis = vis; const d = svg.querySelector('#fd' + i); if (d) { d.innerHTML = A.donut(0, 0, G.fry.length === 5 ? 36 : 44, { fry: f.side === 1 ? Math.max(vis, 1) : vis }); flushDefs(); } }
    const tag = svg.querySelector('#ft' + i); if (tag) tag.setAttribute('opacity', S.owned.includes('kit:bell') && gold ? 1 : 0);
    const smoke = svg.querySelector('#fs' + i); if (smoke) smoke.setAttribute('opacity', f.burnt ? .6 : 0); });
  if (G.dip) { const f = (performance.now() - G.dip.t0) / 1000 / G.H.dip, m = svg.querySelector('#dipFill'); if (m) { const h = clamp(f, 0, 1.15) * 150; m.setAttribute('height', h.toFixed(1)); m.setAttribute('y', (150 - h).toFixed(1)); } }
  const fryAlert = G.fry.some(f => f.on && (f.burnt || Math.abs(f.t - f.T[f.side]) <= G.win / 2 + .3)), dot = svg.querySelector('#dot-fry'); if (dot) dot.setAttribute('opacity', fryAlert && G.station !== 'fry' ? 1 : 0);
  const rush = svg.querySelector('#rushT'); if (rush) rush.textContent = G.rush ? `RUSH ${Math.ceil(G.rush - G.t)}s` : `DAY ${G.day} · ${G.scores.length} OF ${G.cfg.n}`;
  const bl = svg.querySelector('#blankV'); if (bl) bl.setAttribute('opacity', G.blank.toFixed(2)); }

/* ---------------- stations ---------------- */
function hud() { if (!G) return; const H = G.H, nOrder = G.cust.filter(x => x.state === 'order').length;
  let s = `<rect width="390" height="844" fill="url(#blank)" id="blankV" opacity="${G.blank}" pointer-events="none"/><g id="topbar">${topBar()}</g>` + chip(14, 92, `${coin(16, 15, 9)}${T(32, 20, (S.coins + G.earned).toLocaleString('en'), { w: 600 })}`);
  s += chip(112, 62, `${flames(Math.min(S.hard, 3), 22, 13, .5, RIB[S.hard])}${T(37, 20, S.hard + '/5', { w: 600, s: 11 })}`);
  if (G.golden) s += chip(112, 62, '') + `<g transform="translate(112 118)">${sparkle(16, 15, .8, '#f2c14e')}${T(34, 20, '×' + G.golden, { w: 600 })}</g>`;
  s += `<g transform="translate(180 118)" filter="url(#drop)"><rect width="150" height="30" rx="15" fill="${G.rush ? '#b52a45' : '#3b2a25'}"/>${T(75, 20, '', { a: 'middle', w: 600, s: 12, c: '#fffaf2', id: 'rushT' })}</g>`;
  s += `<g data-act="pause" transform="translate(338 118)" filter="url(#drop)"><circle cx="15" cy="15" r="15" fill="#fffaf2" ${st(1.5)}/><rect x="10" y="9" width="3.6" height="12" rx="1" fill="#3b2a25"/><rect x="16.4" y="9" width="3.6" height="12" rx="1" fill="#3b2a25"/></g>`;
  if (G.streak >= 5) s += T(195, 176, `✦ ${G.streak} perfect in a row · tips up ✦`, { a: 'middle', s: 12, w: 600, c: '#b81d5f' });
  const IC = { order: '<path d="M7 4h12v17l-3-2-3 2-3-2-3 2z"/><path d="M10 9h6M10 13h6"/>', fry: '<path d="M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M20 13h3M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4"/>', glaze: '<circle cx="12" cy="14" r="7"/><circle cx="12" cy="14" r="2.5"/><path d="M6 11q6-6 12 0"/>', top: '<path d="M9 3h6l1 5H8z"/><path d="M8 8h8v4H8z"/><path d="M10 16l-1 2M13 17v2M15 15l1 2"/>', serve: '<path d="M3 17h18M5 17a7 7 0 0 1 14 0M12 8V6"/>' };
  s += `<g transform="translate(12 742)" filter="url(#drop)"><rect width="366" height="76" rx="22" fill="#fffaf2" ${st(1.6)}/></g>`;
  Object.entries(IC).forEach(([n, d], k) => { const on = n === G.station; s += `<g transform="translate(${12 + k * 73.2} 742)" data-act="tab:${n}"><rect x="6" y="7" width="61" height="62" rx="16" fill="${on ? '#ff5c9e' : '#fff'}" opacity="${on ? 1 : 0}" ${on ? st(1.5) : ''}/><g transform="translate(23 12)" fill="none" stroke="#3b2a25" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</g>${T(36.6, 58, n[0].toUpperCase() + n.slice(1), { a: 'middle', s: 11, w: 600, c: on ? '#3b2a25' : '#7a6a5d' })}`
    + (n === 'order' && nOrder ? `<circle cx="54" cy="14" r="9" fill="#ff5c9e" ${st(1.2)}/>${T(54, 18, nOrder, { a: 'middle', s: 11, w: 600 })}` : '') + (n === 'fry' ? `<circle id="dot-fry" cx="54" cy="14" r="6" fill="#f2c14e" ${st(1.2)} opacity="0"/>` : '') + '</g>'; });
  lastTop = ''; set('hud', s); paint(); }
function rail() { let s = ''; const step = Math.min(74, 362 / Math.max(1, G.tickets.length)); G.tickets.forEach((t, i) => { const x = 14 + i * step, sel = t === G.sel;
  s += `<g transform="translate(${x} ${sel ? 156 : 162})" data-act="sel:${t.no}"${sel ? ' filter="url(#drop)"' : ''}><path d="M0 0h68v74l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-8-4z" fill="url(#ticketG)" stroke="${sel ? '#ff5c9e' : '#3b2a25'}" stroke-width="${sel ? 2.6 : 1.3}"/><g transform="translate(34 32)">${miniOrder(t.want, 20)}</g><rect x="6" y="58" width="56" height="7" rx="3.5" fill="#efe3cf"/><rect id="tb${t.no}" x="6" y="58" width="56" height="7" rx="3.5" fill="#5f9c76"/>${t.plate ? `<circle cx="60" cy="8" r="6" fill="#5f9c76" ${st(1)}/>` : ''}</g>`; });
  if (!G.tickets.length) s += T(195, 196, 'No orders yet. Take one at the counter.', { a: 'middle', f: 'hand', s: 17, c: '#6b5f52' });
  return s; }
function renderStation() { if (!G) return; const k = G.station, dec = S.placed;
  if (k === 'order') { set('bg', A.cafe(dec)); set('front', A.cafeFront(dec) + quill(68, 664, .42, G.blank > .4 ? 'upset' : 'happy') + `<g transform="translate(110 610)" filter="url(#drop)"><path d="M0 0h122v40H30l-14 12 3-12H0z" fill="#fffaf2" ${st(1.4)}/>${T(61, 26, G.cust.some(x => x.state === 'order') ? 'tap to take orders!' : 'fry, glaze, serve!', { a: 'middle', f: 'hand', s: 16 })}</g>`); drawCust(); set('st', ''); }
  else { set('cust', ''); set('front', '');
    if (k === 'fry') { set('bg', `<rect width="390" height="844" fill="url(#tiles)"/><rect width="390" height="844" fill="#fff" opacity=".12"/>`); set('st', fryUI()); }
    else { set('bg', `<rect width="390" height="844" fill="url(#gingham)"/><rect width="390" height="844" fill="#fff" opacity=".18"/>`); set('st', plateUI(k)); drawPlate(); } }
  hud(); }
function fryUI() { const big = G.fry.length === 4, r = big ? 44 : 36;
  let s = `<g transform="translate(195 440)"><ellipse cy="150" rx="170" ry="14" fill="#3b2a25" opacity=".18" filter="url(#blur6)"/><rect x="-168" y="-130" width="336" height="250" rx="44" fill="url(#copper)" ${st(2.2)}/><rect x="-168" y="-130" width="336" height="250" rx="44" fill="#000" filter="url(#grain)" opacity=".25"/><rect x="-148" y="-112" width="296" height="214" rx="30" fill="url(#oil)" ${st(1.8)}/>${Array.from({ length: 22 }, (_, k) => `<circle cx="${-130 + (k * 53) % 260}" cy="${-96 + (k * 37) % 190}" r="${1.5 + k % 4}" fill="#fff8d8" fill-opacity=".25" stroke="#fff3c4" stroke-width="1.2" class="bub" style="animation-delay:${(k % 7) * .27}s"/>`).join('')}</g>`;
  G.fry.forEach((f, i) => { const [x, y] = FRY_XY(i), R = r + 12, C = 2 * Math.PI * R;
    s += `<g transform="translate(${x} ${y})" data-act="fry:${i}"><ellipse rx="${R}" ry="${R}" fill="#fff3c4" opacity=".22"/>`;
    if (f.on) s += `<g id="fd${i}">${A.donut(0, 0, r, { fry: 0 })}</g><circle r="${R}" fill="none" stroke="#fffaf2" stroke-width="7" opacity=".7"/><circle id="fr${i}" r="${R}" fill="none" stroke="#5f9c76" stroke-width="7" stroke-dasharray="0 352" transform="rotate(-90)" stroke-linecap="round" pathLength="352"/>
      ${T(0, R + 18, f.side ? 'side 2' : 'side 1', { a: 'middle', s: 10.5, w: 600, c: '#5b3a1e' })}<g id="ft${i}" opacity="0"><rect x="-30" y="${-R - 30}" width="60" height="24" rx="12" fill="#ff5c9e" ${st(1.4)}/>${T(0, -R - 13, 'FLIP!', { a: 'middle', f: 'bowl', s: 12 })}</g><path id="fs${i}" opacity="0" d="M-12-${R}C-20-${R + 10}-6-${R + 18}-14-${R + 30}M6-${R}C-2-${R + 10} 12-${R + 18} 4-${R + 30}" fill="none" stroke="#6b625a" stroke-width="4" stroke-linecap="round"/>`;
    else s += `<circle r="${r * .8}" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="4 6" opacity=".8"/>${T(0, 5, '+ dough', { a: 'middle', s: 11, w: 600, c: '#7a4e1e' })}`;
    s += `<circle r="${R + 6}" fill="#fff" opacity="0"/></g>`; });
  s += T(195, 232, 'Tap to flip when the ring turns gold. Tap again to lift.', { a: 'middle', s: 11.5, w: 600, c: '#3b2a25' });
  s += `<g transform="translate(20 614)" data-act="dough"><g filter="url(#drop)"><rect width="230" height="108" rx="20" fill="#c9905e" ${st(1.7)}/></g><rect width="230" height="108" rx="20" fill="#000" filter="url(#grain)" opacity=".5"/>${T(16, 26, 'TAP FOR DOUGH', { s: 11, w: 600, c: '#fffaf2' })}${[0, 1, 2].map(k => A.donut(46 + k * 68, 68, 24, { fry: 0 })).join('')}</g>`;
  s += `<g transform="translate(258 614)"><g filter="url(#drop)"><rect width="112" height="108" rx="20" fill="#fffaf2" ${st(1.6)}/></g>${T(56, 24, 'RACK ' + G.rack.length + '/6', { a: 'middle', s: 11, w: 600 })}${G.rack.slice(0, 6).map((d, k) => A.donut(22 + (k % 3) * 34, 52 + Math.floor(k / 3) * 34, 14, { fry: d.vis })).join('')}</g>`;
  return s; }
function plateUI(k) { const pl = plateOf(), w = G.sel?.want, dec = S.placed;
  let s = rail() + `<g transform="translate(${PX} ${PY})">${A.plate(dec.plate)}<g id="plate"></g></g>`;
  if (k === 'glaze') {
    s += `<g transform="translate(14 244)">${T(0, 12, 'RACK', { s: 11, w: 600, c: '#6b5f52' })}${G.rack.map((d, i) => `<g transform="translate(${66 + i * 50} 6)" data-act="rack:${i}">${A.donut(0, 0, 20, { fry: d.vis })}<circle r="24" fill="#fff" opacity="0"/></g>`).join('') || T(46, 12, 'empty: fry some donuts', { s: 11, c: '#8a7a6d' })}</g>`;
    s += `<g transform="translate(346 318)"><rect x="-12" y="0" width="24" height="150" rx="12" fill="#fffaf2" ${st(1.4)}/><rect x="-12" y="${150 - (.72 + G.H.band) * 150}" width="24" height="${G.H.band * 2 * 150}" fill="#5f9c76" opacity=".35"/><rect id="dipFill" x="-9" y="150" width="18" height="0" rx="8" fill="${A.glazeG[G.dip?.kind || 'rose']}"/><path d="M-16 ${150 - .72 * 150}H16" ${st(2)}/>${T(0, 168, 'dip', { a: 'middle', s: 10.5, w: 600 })}</g>`;
    s += `<g transform="translate(14 560)" filter="url(#drop)"><rect width="362" height="88" rx="20" fill="#fffaf2" ${st(1.6)}/></g>${T(30, 582, 'HOLD A GLAZE TO DIP · LET GO ON THE LINE', { s: 10.5, w: 600, c: '#6b5f52' })}`;
    G.cfg.glazes.forEach((g, i) => { const x = 50 + i * 72; s += `<g transform="translate(${x} 620)" data-hold="dip:${g}"><ellipse cy="12" rx="28" ry="6" fill="#3b2a25" opacity=".18"/>${P('M-28-4C-28 14-14 20 0 20C14 20 28 14 28-4Z', 'url(#porcelain)', 1.5)}<ellipse cy="-4" rx="28" ry="10" fill="${A.glazeG[g]}" ${st(1.5)}/><path d="M-14-7C-6-10 4-10 10-8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><rect x="-32" y="-24" width="64" height="50" fill="#fff" opacity="0"/></g>`; });
    s += `<g transform="translate(320 660)" data-act="bag"><g${G.drawing ? ' class="pulse"' : ''}><g filter="url(#drop)"><rect x="-44" y="0" width="88" height="38" rx="19" fill="${G.drawing ? '#ff5c9e' : '#fffaf2'}" ${st(1.5)}/></g>${T(0, 24, G.drawing ? 'drawing…' : 'drizzle', { a: 'middle', s: 12, w: 600 })}</g></g>`;
    if (pl && pl.drz.length) s += btn(212, 660, 92, 38, 'redo drizzle', 'clearDrz', { s: 11, fill: '#fffaf2', sw: 1.4 });
    s += btn(14, 660, 92, 38, 'trash', 'trash', { s: 12, fill: '#fffaf2', sw: 1.4, c: '#b52a45' });
    if (w && w.drizzle && pl && pl.glaze && !pl.drz.length) s += T(195, 548, G.drawing ? 'trace the dotted line' : 'tap drizzle, then trace the line', { a: 'middle', f: 'hand', s: 17, c: '#b81d5f' });
  } else if (k === 'top') {
    s += `<g transform="translate(14 600)" filter="url(#drop)"><rect width="362" height="104" rx="20" fill="#fffaf2" ${st(1.6)}/></g>${T(30, 622, 'PICK A JAR · TAP THE DONUT TO PLACE', { s: 10.5, w: 600, c: '#6b5f52' })}`;
    G.cfg.tops.forEach((n, i) => { const x = 60 + i * 80, on = G.jar === n; s += `<g transform="translate(${x} 664)" data-act="jar:${n}">${on ? `<rect x="-30" y="-34" width="60" height="64" rx="14" fill="#ffe3ec" stroke="#ff5c9e" stroke-width="2.4"/>` : ''}${P('M-16-18H16V12C16 16 13 18 9 18H-9C-13 18-16 16-16 12Z', 'url(#glass)', 1.4)}${Array.from({ length: 6 }, (_, j) => PIECE[n](-8 + (j % 3) * 8, -6 + Math.floor(j / 3) * 12, j * 60).replace(/scale\([^)]*\)/, '')).join('')}${P('M-18-26H18V-18H-18Z', '#9b6a43', 1.3)}${T(0, 30, n, { a: 'middle', s: 10, w: 600 })}<rect x="-30" y="-34" width="60" height="68" fill="#fff" opacity="0"/></g>`; });
    s += btn(290, 642, 76, 40, 'undo', 'undo', { s: 13, fill: '#fffaf2', sw: 1.4 });
    if (pl) s += T(195, 572, `${pl.tops.length} placed`, { a: 'middle', f: 'hand', s: 17, c: '#6b5f52' });
  } else if (k === 'serve') {
    if (w) s += `<g transform="translate(300 270)" filter="url(#drop)"><circle r="44" fill="#fffaf2" ${st(1.5)}/></g><g transform="translate(300 270)">${miniOrder(w, 32)}${T(0, 58, 'the order', { a: 'middle', s: 10.5, w: 600, c: '#6b5f52' })}</g>`;
    if (G.golden) s += btn(20, 600, 160, 40, G.useGold ? '✦ golden: on' : '✦ use golden sugar', 'gold', { s: 12, fill: G.useGold ? '#f2c14e' : '#fffaf2', sw: 1.4 });
    s += btn(20, 656, 350, 56, pl ? 'Serve' : 'Nothing to serve yet', 'serve', { s: 18, fill: pl && pl.glaze ? '#ff5c9e' : '#e9dcc7' });
  }
  return s; }
function drawCust() { if (!G || G.station !== 'order') return; const list = G.cust.filter(x => x.state !== 'gone'), n = list.length, k = n <= 3 ? .74 : .58, y = n <= 3 ? 372 : 386;
  let s = ''; list.forEach((c, i) => { const x = n === 1 ? 200 : 64 + i * (262 / Math.max(1, n - 1)), mood = c.state === 'happy' ? 'happy' : c.state === 'upset' ? 'upset' : '';
    s += `<g transform="translate(${x.toFixed(0)} ${y})"${c.state === 'order' ? ` data-act="take:${c.id}"` : ''}><g class="${c.state === 'happy' || c.state === 'upset' ? 'leave' : c.anim || 'bob'}" style="${c.state === 'happy' || c.state === 'upset' ? 'animation-delay:.7s' : ''}"><g transform="scale(${k})">${charSVG(c.who, mood)}</g>`;
    if (c.state === 'order' || c.state === 'wait') s += `<g transform="translate(-36 ${-82 * k - 18})">${heart(0, 3, .6)}<rect x="10" y="-3" width="54" height="9" rx="4.5" fill="#fffaf2" ${st(1.2)}/><rect id="pb${c.id}" x="10" y="-3" width="54" height="9" rx="4.5" fill="#5f9c76"/></g>`;
    if (c.state === 'order') s += `<g transform="translate(${30 * k + 14} ${-60 * k - 20})"><g class="pulse"><circle r="15" fill="#ff5c9e" ${st(1.5)}/>${T(0, 6, '!', { a: 'middle', f: 'bowl', s: 17 })}</g></g><rect x="-60" y="${-100 * k}" width="120" height="${220 * k}" fill="#fff" opacity="0"/>`;
    else if (c.think && G.t < c.think && c.ticket) s += `<g transform="translate(${40 * k + 30} ${-80 * k - 30})"><g class="pop"><circle r="34" fill="#fffaf2" ${st(1.4)}/><circle cx="-26" cy="34" r="6" fill="#fffaf2" ${st(1.2)}/>${miniOrder(c.ticket.want, 22)}</g></g>`;
    else if (c.line && (c.lineT ? G.t < c.lineT : c.state === 'happy' || c.state === 'upset')) { const w = Math.max(70, c.line.length * 7.4 + 20); s += `<g transform="translate(${-w / 2} ${-90 * k - 64})"><g class="pop"><rect width="${w}" height="30" rx="12" fill="#fffaf2" ${st(1.3)}/>${T(w / 2, 20, c.line, { a: 'middle', f: 'hand', s: 15 })}</g></g>`; }
    s += '</g></g>'; });
  set('cust', s); paint(); }

/* ---------------- end of day ---------------- */
function endDay() { G.ended = true; const H = G.H, avg = G.scores.length ? Math.round(G.scores.reduce((a, b) => a + b, 0) / G.scores.length) : 0;
  let stars = avg >= H.stars[0] ? 3 : avg >= H.stars[1] ? 2 : avg >= H.stars[2] ? 1 : 0, fail = avg < H.fail[0] || G.walk >= H.fail[1];
  if (G.cfg.boss) fail = avg < H.boss[1] || G.walk > 0; if (fail) stars = 0;
  const key = '1-' + G.day, old = S.days[key]; let ink = 0;
  if (!fail) { if (!old || stars > old.stars || S.hard > old.lvl) S.days[key] = { stars: Math.max(stars, old?.stars || 0), lvl: Math.max(S.hard, old?.lvl || 0) };
    if (G.scores.every(x => x >= 95) && !G.walk) ink += 2; if (stars === 3 && !(old && old.stars === 3)) ink += 1; if (G.cfg.boss) ink += 3;
    if (G.cfg.boss && S.hard === 5 && !S.owned.includes('decor:cat')) S.owned.push('decor:cat'); }
  S.coins += G.earned; S.ink += ink; save();
  let s = `<rect width="390" height="844" fill="#3b2a25" opacity=".55"/><g transform="translate(24 180)"><g class="pop"><g filter="url(#drop)"><rect width="342" height="430" rx="24" fill="#fffaf2" ${st(2)}/></g>`;
  s += T(171, 46, fail ? (G.cfg.boss ? 'THE CRITIC SAYS NO' : 'DAY FAILED') : G.cfg.boss ? 'BOSS DEFEATED!' : `DAY ${G.day} DONE!`, { a: 'middle', f: 'bowl', s: 22 }) + [0, 1, 2].map(k => star(131 + k * 40, 88, 18, k < stars)).join('') + `<path d="M252 60h22l-5 8 5 8h-22z" fill="${RIB[S.hard]}" ${st(1.2)}/>`;
  const rows = [['Average', avg + '%'], ['Served', `${G.scores.length - G.walk} of ${G.cfg.n}`], ['Walk-outs', G.walk + (fail && G.walk >= H.fail[1] ? ' (too many)' : '')], ['Tips earned', '+' + G.earned], ['Ink drops', '+' + ink]];
  rows.forEach(([a, b], k) => s += T(36, 150 + k * 32, a, { w: 600 }) + T(306, 150 + k * 32, b, { a: 'end', w: 600, c: k === 0 && avg < H.fail[0] ? '#b52a45' : '#3b2a25' }));
  s += T(171, 322, fail ? (G.cfg.boss ? `Needs ${H.boss[1]}% and no walk-outs` : `Needs ${H.fail[0]}% and fewer than ${H.fail[1]} walk-outs`) : stars === 3 ? 'Wonderful!' : 'Can you get 3 stars?', { a: 'middle', f: 'hand', s: 18, c: fail ? '#b52a45' : '#3c7a55' });
  s += btn(20, 344, 140, 50, 'Map', 'map', { fill: '#fffaf2', s: 15 }) + btn(182, 344, 140, 50, fail ? 'Try again' : G.day < 8 ? 'Next day' : 'Finish', fail ? 'retry' : G.day < 8 ? 'next' : 'map', { s: 15 }) + '</g></g>';
  set('ovl', s);
  if (G.day === 4 && !fail && !S.seen.mid) { S.seen.mid = 1; save(); setTimeout(() => { if (mode === 'play' && G && G.ended) showStory('mid', () => { G = null; goMap(); }); }, 1800); }
  if (G.cfg.boss) setTimeout(() => (mode === 'play' && G && G.ended) && showStory(fail ? 'lose' : 'win', () => { G = null; goMap(); }), 2200); }
function pauseMenu() { set('ovl', `<rect width="390" height="844" fill="#3b2a25" opacity=".55"/><g transform="translate(45 280)"><g class="pop"><g filter="url(#drop)"><rect width="300" height="270" rx="24" fill="#fffaf2" ${st(2)}/></g>${T(150, 46, 'PAUSED', { a: 'middle', f: 'bowl', s: 22 })}${T(150, 72, 'The story keeps playing.', { a: 'middle', f: 'hand', s: 16, c: '#6b5f52' })}${btn(30, 92, 240, 46, 'Resume', 'resume')}${btn(30, 148, 240, 42, 'Restart day', 'restart', { fill: '#fffaf2', s: 14 })}${btn(30, 200, 240, 42, 'Quit to map', 'map', { fill: '#fffaf2', s: 14 })}</g></g>`); }

/* ---------------- small notes on screen ---------------- */
function floatTxt(x, y, t, c = '#3b2a25') { const g = svg.querySelector('#L-fx'); const e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<g class="float">${T(x, y, t, { a: 'middle', f: 'bowl', s: 16, c, x: ' stroke="#fffaf2" stroke-width="4" paint-order="stroke"' })}</g>`; g.append(e); setTimeout(() => e.remove(), 1300); }
function say(t) { floatTxt(195, 220, t, '#b81d5f'); }

/* ---------------- shop ---------------- */
const FRAME_WP = { rose: 'rose damask', mint: 'mint stripes', stars: 'midnight stars', velvet: 'black velvet' };
function thumb(slot, id) { switch (slot) {
  case 'wall': return `<g transform="translate(-40 -36)"><clipPath id="cw${id}"><rect width="80" height="70" rx="6"/></clipPath><g clip-path="url(#cw${id})">${A.WP[FRAME_WP[id]](80, 70)}</g><rect width="80" height="70" rx="6" fill="none" stroke="url(#brass)" stroke-width="5"/><rect width="80" height="70" rx="6" fill="none" ${st(1.3)}/></g>`;
  case 'plant': return `<g transform="translate(0 ${id === 'roses' ? -2 : 0}) scale(${id === 'roses' ? .9 : 1})">${A.PLANT[id]()}</g>`;
  case 'decor': return id === 'candle' ? `<g transform="translate(0 34)">${A.candle()}</g>` : A.ITEMS[id]();
  case 'light': return id === 'lamp' ? A.ITEMS.lamp() : A.ITEMS.fairylights();
  case 'plate': return `<g transform="translate(0 6)">${A.plate(id, 56, 34)}${A.donut(0, -4, 22, { glaze: 'rose' })}</g>`;
  case 'hat': return `<g transform="translate(0 16) scale(.5)">${charSVG('quill', 'happy')}</g>${A.quillExtra(0, 16, .5, id)}`;
  case 'kit': return id === 'bell' ? `<g transform="translate(0 10) scale(1.4)"><ellipse cx="0" cy="6" rx="26" ry="6" fill="#5e351f"/><path d="M-20 4q0-26 20-26t20 26z" fill="url(#brass)" ${st(1.4)}/><rect x="-24" y="2" width="48" height="6" rx="3" fill="url(#brass)" ${st(1.3)}/><circle cy="-24" r="4" fill="url(#brass)" ${st(1.2)}/><path d="M-10 -10q2-8 8-10" stroke="#fff6d0" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`
    : `<g transform="scale(.9)"><rect x="-50" y="-34" width="100" height="70" rx="16" fill="url(#copper)" ${st(1.6)}/><rect x="-42" y="-26" width="84" height="54" rx="10" fill="url(#oil)" ${st(1.2)}/>${[[-24, -10], [0, -10], [24, -10], [-12, 12], [12, 12]].map(([x, y]) => A.donut(x, y, 9, { fry: 2 })).join('')}</g>`;
} return ''; }
function goShop(tab) { mode = 'shop'; sub.tab = tab; set('cust', ''); set('front', ''); set('st', ''); set('fx', ''); set('ovl', ''); set('hud', '');
  let s = `<rect width="390" height="844" fill="#f3eadd"/><rect width="390" height="844" fill="#fff" filter="url(#paper)" opacity=".4"/><g id="topbar">${topBar()}</g>${money()}`;
  s += btn(250, 118, 120, 30, '✦ Decorate', 'deco', { s: 12.5, fill: '#3b2a25', c: '#fffaf2', sw: 1.4 });
  s += `<g transform="translate(0 158)">${Array.from({ length: 9 }, (_, k) => `<path d="M${k * 44 - 4} 0H${k * 44 + 40}V20C${k * 44 + 40} 32 ${k * 44 - 4} 32 ${k * 44 - 4} 20Z" fill="${k % 2 ? '#fffaf2' : '#ff5c9e'}" ${st(1.5)}/>`).join('')}</g>`;
  s += T(22, 226, 'the shop', { f: 'shrik', s: 30, c: '#ff5c9e', x: ' stroke="#fff8ec" stroke-width="6" paint-order="stroke"' }) + btn(300, 200, 72, 32, 'Back', 'map', { s: 13, fill: '#fffaf2', sw: 1.4 });
  let x = 16, y = 240; SHOP_TABS.forEach(([k, n], i) => { const w = n.length * 7.4 + 22; if (x + w > 376) { x = 16; y += 36; } const on = k === tab;
    s += `<g transform="translate(${x} ${y})" data-act="shop:${k}"><rect width="${w}" height="30" rx="15" fill="${on ? '#3b2a25' : '#fffaf2'}" ${st(1.4)}/>${T(w / 2, 20, n, { a: 'middle', s: 12, w: 600, c: on ? '#fffaf2' : '#3b2a25' })}</g>`; x += w + 6; });
  const items = SHOP.filter(i => i[0] === tab), bgs = ['#d7e2cf', '#e6dccd', '#f6cdd0', '#d5e2ee'];
  items.slice(0, 6).forEach(([slot, id, name, price, cur], i) => { const cx = 16 + (i % 2) * 182, cy = y + 44 + Math.floor(i / 2) * 146, own = owns(slot, id), placed = slot === 'kit' ? own : S.placed[slot] === id;
    s += `<g transform="translate(${cx} ${cy})" data-act="buy:${slot}.${id}"><g filter="url(#drop)"><rect width="176" height="138" rx="18" fill="${bgs[i % 4]}" ${st(placed ? 2.6 : 1.6)}/></g><rect width="176" height="138" rx="18" fill="url(#dots)" opacity=".6"/><ellipse cx="88" cy="46" rx="70" ry="44" fill="#fff" opacity=".35"/><g transform="translate(88 50)">${thumb(slot, id)}</g><path d="M0 96H176" ${st(1.4)}/>${T(12, 114, name, { s: 12.5, w: 600 })}`;
    if (placed) s += T(12, 130, slot === 'kit' ? '✓ Installed' : '✓ In the café', { s: 11, c: '#3c7a55' });
    else if (own) s += T(12, 130, 'Owned · tap to place', { s: 11, c: '#5b4a40' });
    else if (cur === 'ribbon') s += `<path d="M12 122h18l-4 5 4 5H12z" fill="#b52a45" ${st(1)}/>${T(36, 131, 'Chapter 1 on 5/5', { s: 10.5, c: '#5b4a40' })}<rect width="176" height="96" rx="18" fill="#f3eadd" opacity=".45"/>`;
    else s += (cur === 'ink' ? inkDrop(22, 125) + T(34, 130, price, { w: 600, s: 12.5 }) : coin(22, 125, 8) + T(35, 130, price, { w: 600, s: 12.5 })) + `<g transform="translate(118 112)"><rect width="48" height="22" rx="11" fill="${(cur === 'ink' ? S.ink : S.coins) >= price ? '#ff5c9e' : '#e9dcc7'}" ${st(1.3)}/>${T(24, 15, 'Buy', { a: 'middle', s: 11, w: 600 })}</g>`;
    s += `<rect width="176" height="138" rx="18" fill="#fff" opacity="0"/></g>`; });
  lastTop = ''; set('bg', s); }
function buyOrPlace(v, el) { const [slot, id] = v.split('.'), it = SHOP.find(i => i[0] === slot && i[1] === id); if (!it) return; const [, , name, price, cur] = it;
  if (!owns(slot, id)) { if (cur === 'ribbon') return say('Win it: clear Chapter 1 on 5/5');
    const have = cur === 'ink' ? S.ink : S.coins; if (have < price) { const fc = el?.firstElementChild; fc?.classList.add('shake'); setTimeout(() => fc?.classList.remove('shake'), 900); return say(cur === 'ink' ? 'Not enough ink drops' : 'Not enough coins'); }
    if (cur === 'ink') S.ink -= price; else S.coins -= price; S.owned.push(slot + ':' + id); say('Bought: ' + name); }
  if (slot !== 'kit') S.placed[slot] = id; save();
  mode === 'decor' ? drawDecor() : goShop(sub.tab); }

/* ---------------- decorate ---------------- */
function goDecor(slot) { mode = 'decor'; sub.slot = slot; set('st', ''); set('fx', ''); set('ovl', ''); set('hud', ''); drawDecor(); }
function drawDecor() { const dec = S.placed;
  set('bg', A.cafe(dec)); set('front', A.cafeFront(dec)); set('cust', quill(266, 440, .34, 'happy'));
  const spot = (x, y, rx, ry, label, slot) => { const on = sub.slot === slot; return `<g data-act="slot:${slot}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${on ? '#fff6d0' : '#fff'}" fill-opacity="${on ? .22 : .08}" stroke="${on ? '#f2c14e' : '#fffaf2'}" stroke-width="${on ? 3 : 2}" stroke-dasharray="${on ? '' : '6 6'}"/><g transform="translate(${x} ${y})"><rect x="-40" y="-11" width="80" height="22" rx="11" fill="${on ? '#f2c14e' : '#3b2a25'}" opacity=".9"/>${T(0, 4, label, { a: 'middle', s: 11, w: 600, c: on ? '#3b2a25' : '#fffaf2' })}</g></g>`; };
  let s = `<rect width="390" height="844" fill="#2b2028" opacity=".32" pointer-events="none"/>`;
  s += spot(200, 196, 52, 30, 'Lights', 'light') + spot(60, 430, 44, 40, 'Plant', 'plant') + spot(348, 430, 34, 42, 'Decor', 'decor') + spot(266, 428, 34, 40, 'Quill', 'hat');
  s += ['wall:Wallpaper', 'plate:Plates'].map((p, k) => { const [sl, n] = p.split(':'), on = sub.slot === sl; return `<g transform="translate(${180 + k * 100} 540)" data-act="slot:${sl}" filter="url(#drop)"><rect width="92" height="32" rx="16" fill="${on ? '#f2c14e' : '#fffaf2'}" ${st(1.4)}/>${T(46, 21, n, { a: 'middle', s: 12, w: 600 })}</g>`; }).join('');
  s += `<g transform="translate(14 54)" filter="url(#drop)"><rect width="362" height="52" rx="16" fill="#fffaf2" ${st(1.6)}/></g>${T(30, 86, 'DECORATE', { f: 'bowl', s: 17 })}${T(132, 86, 'tap a glowing spot', { s: 11.5, c: '#5b4a40' })}${btn(300, 64, 64, 32, 'Done', 'shop', { s: 13, fill: '#5f9c76', c: '#fffaf2', sw: 1.4 })}`;
  s += `<g transform="translate(0 610)" filter="url(#drop)"><path d="M0 24C0 10 10 0 24 0H366C380 0 390 10 390 24V234H0Z" fill="#fffaf2" ${st(1.8)}/></g>`;
  const items = SHOP.filter(i => i[0] === sub.slot), name = SHOP_TABS.find(t => t[0] === sub.slot)[1];
  s += T(20, 642, name.toUpperCase(), { f: 'bowl', s: 15 }) + T(110, 642, `${items.filter(i => owns(i[0], i[1])).length} owned · ${items.length} in all`, { s: 11.5, c: '#5b4a40' });
  items.forEach(([slot, id, nm, price, cur], k) => { const x = 14 + k * 74, own = owns(slot, id), on = S.placed[slot] === id;
    s += `<g transform="translate(${x} 656)" data-act="buy:${slot}.${id}"><rect width="68" height="96" rx="16" fill="${on ? '#ffe3ec' : '#f3eadd'}" stroke="${on ? '#ff5c9e' : '#3b2a25'}" stroke-width="${on ? 2.6 : 1.3}"/><svg width="68" height="70" viewBox="-60 -56 120 116" overflow="hidden">${thumb(slot, id)}</svg>`
      + (on ? T(34, 86, '✓ placed', { a: 'middle', s: 10.5, c: '#b81d5f' }) : own ? T(34, 86, 'owned', { a: 'middle', s: 10.5, c: '#5b4a40' }) : cur === 'ribbon' ? `<path d="M22 78h16l-3 5 3 5H22z" fill="#b52a45"/>` : (cur === 'ink' ? inkDrop(22, 82, .8) : coin(22, 82, 7)) + T(32, 86, price, { s: 10.5, w: 600 })) + `<rect width="68" height="96" rx="16" fill="#fff" opacity="0"/></g>`; });
  set('hud', s); }

/* ---------------- regulars ---------------- */
function goRegulars() { mode = 'reg'; set('cust', ''); set('front', ''); set('st', ''); set('ovl', ''); set('hud', '');
  let s = `<rect width="390" height="844" fill="#f3eadd"/><rect width="390" height="844" fill="#fff" filter="url(#paper)" opacity=".4"/><g id="topbar">${topBar()}</g>${T(22, 150, 'REGULARS', { f: 'bowl', s: 26 })}${T(22, 172, 'They step out of their books, hungry.', { s: 12.5, c: '#6b5f52' })}${btn(298, 128, 74, 34, 'Back', 'map', { s: 13, fill: '#fffaf2', sw: 1.4 })}`;
  const list = [...['mira', 'sunny', 'duke', 'noctis', 'critic'].map(id => [id, CUST[id].name, { mira: 'Bookish heroine', sunny: 'Golden retriever hero', duke: 'Regency romance', noctis: 'Vampire romance', critic: 'Food critic, boss' }[id], S.met.includes(id)]), ...LOCKED.map(([n, c]) => [null, n, c, false])];
  const bgs = ['#d7e2cf', '#e6dccd', '#d5e2ee', '#f6cdd0'];
  list.forEach(([id, name, from, met], i) => { const x = 16 + (i % 2) * 182, y = 186 + Math.floor(i / 2) * 136;
    s += `<g transform="translate(${x} ${y})"><g filter="url(#drop)"><rect width="176" height="128" rx="18" fill="${met ? bgs[i % 4] : '#ece0cc'}" ${st(1.6)}/></g><svg width="176" height="92" viewBox="-88 -52 176 92" overflow="hidden">${met ? `<g transform="scale(.56)">${charSVG(id, i % 2 ? '' : 'happy')}</g>` : `${T(0, 4, '?', { a: 'middle', f: 'bowl', s: 34, c: '#a89780' })}`}</svg><path d="M0 92H176" ${st(1.5)}/>${T(12, 109, met ? name : id ? 'Not met yet' : 'Locked', { s: 12, w: 600 })}${T(12, 122, met ? from : from, { s: 9.5, c: '#5b4a40' })}</g>`; });
  lastTop = ''; set('bg', s); }
globalThis.__quillGame = () => ({ G, S, mode });
