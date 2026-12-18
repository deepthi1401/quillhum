import { parseBook, parseText, scanImages, splitSentences } from './parser.js';
import { VOICES } from './voices.js';
import { WORM, moveWorm, wormSays, SOUNDS, makeSound, confetti, CARDS, quoteCard } from './fun.js';
const $ = id => document.getElementById(id);
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const audio = $('audio');
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>';

/* ---------- Storage on the phone ---------- */
const db = new Promise((ok, no) => {
  const r = indexedDB.open('bookworm', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'id' }); r.result.createObjectStore('text'); r.result.createObjectStore('marks', { keyPath: 'id' }).createIndex('book', 'book'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const tx = async (stores, mode, fn) => {
  const t = (await db).transaction(stores, mode), req = fn(t);
  return new Promise((ok, no) => { t.oncomplete = () => ok(req?.result); t.onerror = t.onabort = () => no(t.error); });
};
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return d; } };
const prefs = load('prefs', { voice: VOICES[0].id, speed: 1, size: 19, lead: 1.6, font: 'serif', theme: 'auto', words: true, sound: 'none', soundVol: 0.5, goal: 20, stars: [], shelves: [], says: [] });
const stats = load('stats', { days: {}, finished: 0, night: false, quotes: 0, goalDay: '', got: [] });
const savePrefs = () => localStorage.setItem('prefs', JSON.stringify(prefs)), saveStats = () => localStorage.setItem('stats', JSON.stringify(stats));
let toastTimer; const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600); };

/* ---------- Library ---------- */
function fmtTime(s) { const m = Math.round(s / 60); return m < 1 ? 'under a minute' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
const coverOf = b => { let c; if (b.cover) { c = new Image(); c.src = b.cover; c.alt = ''; } else c = el('div', '', b.title[0].toUpperCase()); c.className = 'cover'; return c; };
const progressOf = b => b.finished ? 'Finished' : b.progress ? `${Math.max(1, Math.round(b.progress * 100))}% read` : 'Not started';
const updateMeta = async (id, change) => {
  if (book?.id === id) { Object.assign(book, change); savePos(); await 0; return showLibrary(); }
  const m = await tx(['meta'], 'readonly', t => t.objectStore('meta').get(id)); await tx(['meta'], 'readwrite', t => t.objectStore('meta').put({ ...m, ...change })); showLibrary();
};
let shelf = 'All';
async function showLibrary() {
  const all = (await tx(['meta'], 'readonly', t => t.objectStore('meta').getAll())).sort((a, b) => b.opened - a.opened);
  $('empty').hidden = all.length > 0;
  const now = all.find(b => b.progress > 0 && !b.finished); $('continue').replaceChildren();
  if (now) {
    const hero = el('div', 'hero'), open = el('button', 'open'), m = el('div', 'meta'), go = el('button', 'round'); go.innerHTML = PLAY; go.setAttribute('aria-label', 'Continue ' + now.title);
    m.append(el('b', '', now.title), el('span', '', progressOf(now)), el('span', '', fmtTime((1 - now.progress) * (now.chars || 0) / 15 / prefs.speed) + ' left'));
    open.append(coverOf(now), m); open.onclick = () => openBook(now.id); go.onclick = () => openBook(now.id, true); hero.append(open, go); $('continue').append(hero);
  }
  const names = ['All', 'Reading', 'Finished', ...prefs.shelves]; if (!names.includes(shelf)) shelf = 'All';
  $('shelves').hidden = all.length < 2;
  $('shelves').replaceChildren(...names.map(n => { const b = el('button', n === shelf ? 'sel' : '', n); b.onclick = () => { shelf = n; showLibrary(); }; return b; }));
  const list = all.filter(b => shelf === 'All' || (shelf === 'Reading' ? b.progress > 0 && !b.finished : shelf === 'Finished' ? b.finished : b.shelf === shelf));
  $('books').replaceChildren(...list.map(b => {
    const li = el('li'), open = el('button', 'book'), m = el('div', 'meta'), more = el('button', 'icon', '⋯');
    m.append(el('b', '', b.title), el('span', '', b.author || ''), el('span', '', progressOf(b))); open.append(coverOf(b), m); open.onclick = () => openBook(b.id);
    more.setAttribute('aria-label', 'Options for ' + b.title); more.onclick = () => bookMenu(b); li.append(open, more); return li;
  }));
  if (all.length && !list.length) $('books').append(el('p', 'dim', 'Nothing here yet.'));
}
const bookMenu = b => sheet(b.title, body => {
  row(body, 'Put in a collection', b.shelf || 'None', false, () => sheet('Collection', s => {
    row(s, 'None', '', !b.shelf, () => { closeSheet(); updateMeta(b.id, { shelf: '' }); });
    prefs.shelves.forEach(n => row(s, n, '', b.shelf === n, () => { closeSheet(); updateMeta(b.id, { shelf: n }); }));
    ask1(s, 'New collection name', 'Create', n => { if (!prefs.shelves.includes(n)) prefs.shelves.push(n); savePrefs(); closeSheet(); updateMeta(b.id, { shelf: n }); });
  }));
  row(body, 'Rename', '', false, () => sheet('Rename', s => ask1(s, 'Title', 'Save', n => { closeSheet(); updateMeta(b.id, { title: n }); }, b.title)));
  row(body, b.finished ? 'Mark as not finished' : 'Mark as finished', '', false, () => { closeSheet(); updateMeta(b.id, { finished: !b.finished }); });
  row(body, 'Remove from Quillhum', 'Your notes in it go too. The original file is not touched.', false, () => sheet('Remove this book?', s => {
    s.append(el('p', '', `“${b.title}”, its bookmarks and its highlights will be removed from this phone.`));
    button(s, 'Remove', async () => {
      if (book?.id === b.id) { pause(); book = null; reset(); mini(); }
      await tx(['meta', 'text', 'marks'], 'readwrite', x => { x.objectStore('meta').delete(b.id); x.objectStore('text').delete(b.id); const q = x.objectStore('marks').index('book').openKeyCursor(b.id); q.onsuccess = () => { const c = q.result; if (c) { x.objectStore('marks').delete(c.primaryKey); c.continue(); } }; });
      closeSheet(); showLibrary();
    });
  }));
});
async function addBook(label, fn) {
  $('busy').hidden = false; $('busyText').textContent = label; $('busyBar').value = 0; $('add').disabled = true;
  try {
    const b = await fn((v, t) => { $('busyBar').value = v; if (t) $('busyText').textContent = t; }), id = crypto.randomUUID();
    const chars = b.sections.reduce((n, s) => n + s.paras.reduce((m, p) => m + p.length, 0), 0);
    await tx(['meta', 'text'], 'readwrite', t => { t.objectStore('text').put(b.sections, id); t.objectStore('meta').put({ id, title: b.title, author: b.author || '', cover: b.cover || null, chars, pos: [0, 0], progress: 0, opened: Date.now() }); });
    navigator.storage?.persist?.(); return id;
  } finally { $('busy').hidden = true; $('add').disabled = false; showLibrary(); }
}
const showErrors = list => { $('error').hidden = !list.length; $('error').firstElementChild.textContent = list.join(' '); };
const addSheet = () => sheet('Add something to read', b => {
  row(b, 'Book from my files', 'EPUB or PDF', false, () => { closeSheet(); $('file').click(); });
  row(b, 'Scan pages', 'Take a photo of a page, or choose photos', false, () => { closeSheet(); $('photos').click(); });
  row(b, 'Paste text', 'An article, a message, anything', false, () => sheet('Paste text', s => {
    const t = el('input'); t.type = 'text'; t.placeholder = 'Title'; t.setAttribute('aria-label', 'Title'); const a = el('textarea'); a.placeholder = 'Paste your text here'; a.setAttribute('aria-label', 'Text'); s.append(t, a);
    button(s, 'Add to library', async () => { if (a.value.trim().length < 2) return a.focus(); closeSheet(); showErrors([]); try { openBook(await addBook('Adding text', () => parseText(t.value, a.value))); } catch (e) { showErrors([e.message]); } });
  }));
});
$('add').onclick = $('add2').onclick = addSheet;
$('file').onchange = async e => {
  const files = [...e.target.files], bad = []; e.target.value = ''; showErrors([]);
  for (const f of files) try { await addBook(`Opening ${f.name}`, p => parseBook(f, p)); } catch (err) { console.error(err); bad.push(`${f.name}: ${err.message}`); }
  showErrors(bad);
};
$('photos').onchange = async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return; showErrors([]);
  try { openBook(await addBook('Reading the page', p => scanImages(files, p))); } catch (err) { console.error(err); showErrors([err.message]); }
};

/* ---------- Reader ---------- */
let book = null, sections = [], before = [], total = 1, cur = { s: 0, i: 0 }, shown = -1, follow = true, autoScroll = 0, marks = [];
const cache = new Map();
function sentences(s) {
  if (!cache.has(s)) {
    let c = 0;
    cache.set(s, sections[s].paras.flatMap((p, pi) => { const parts = splitSentences(p); return parts.map((text, k) => { const o = { text, p: pi, last: k === parts.length - 1, c }; c += text.length; return o; }); }));
  }
  return cache.get(s);
}
const inReader = () => !$('reader').hidden;
async function openBook(id, start = false) {
  if (book?.id !== id) {
    if (book) { pause(); book = null; reset(); }
    const [m, t, k] = await Promise.all([tx(['meta'], 'readonly', x => x.objectStore('meta').get(id)), tx(['text'], 'readonly', x => x.objectStore('text').get(id)), tx(['marks'], 'readonly', x => x.objectStore('marks').index('book').getAll(id))]);
    sections = t; marks = k; cache.clear(); shown = -1; before = []; total = 0;
    for (const s of sections) { before.push(total); total += s.paras.reduce((n, p) => n + p.length, 0); }
    book = m; book.opened = Date.now(); cur = { s: Math.min(m.pos[0], sections.length - 1), i: m.pos[1] }; cur.i = Math.min(cur.i, Math.max(0, sentences(cur.s).length - 1));
    reset(); savePos(); loadVoice();
  }
  $('home').hidden = true; $('reader').hidden = false; follow = true; $('follow').hidden = true; render();
  if (start && !playing) play();
}
$('back').onclick = () => { savePos(); $('reader').hidden = true; $('home').hidden = false; scrollTo(0, 0); showLibrary(); mini(); };
function mini() { $('mini').hidden = !book; if (book) { $('miniOpen').firstChild.textContent = book.title; $('miniOpen').lastChild.textContent = sections[cur.s].title; $('miniPlay').innerHTML = playing ? PAUSE : PLAY; $('miniPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play'); } }
$('miniOpen').onclick = () => openBook(book.id); $('miniPlay').onclick = () => playing ? pause() : play();

let words = null;
function clearWords() { if (words) { words.span.textContent = words.text; words = null; } }
function paintMarks() { $('text').querySelectorAll('[data-mark]').forEach(x => delete x.dataset.mark); for (const m of marks) if (m.s === shown && m.kind === 'highlight') { const x = $('text').querySelector(`[data-i="${m.i}"]`); if (x) x.dataset.mark = m.color; } }
function render() {
  if (!book) return;
  if (!inReader()) { mini(); return; }
  if (shown !== cur.s) {
    words = null; shown = cur.s; const nodes = []; let para = null, at = -1;
    sentences(cur.s).forEach((x, i) => { if (x.p !== at) { para = el('p'); nodes.push(para); at = x.p; } const sp = el('span', '', x.text); sp.dataset.i = i; para.append(sp, ' '); });
    const same = sections[cur.s].paras[0]?.toLowerCase() === sections[cur.s].title.toLowerCase();
    $('text').replaceChildren(...(same ? nodes : [el('h2', '', sections[cur.s].title), ...nodes])); $('chapterName').textContent = sections[cur.s].title; paintMarks();
    if (cur.i === 0) { autoScroll = Date.now(); scrollTo(0, 0); }
  }
  const on = $('text').querySelector(`[data-i="${cur.i}"]`), was = $('text').querySelector('.on');
  if (was !== on) { clearWords(); was?.classList.remove('on'); on?.classList.add('on'); }
  if (follow && on && !document.hidden) {
    const r = on.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 260) { autoScroll = Date.now(); scrollTo({ top: scrollY + r.top - innerHeight * 0.25, behavior: Math.abs(r.top) > 3000 ? 'auto' : 'smooth' }); }
  }
  const done = charsDone(), p = done / total; $('seek').value = p * 1000; $('worm').style.left = `calc(8px + (100% - 16px) * ${p})`;
  $('pct').textContent = `${Math.round(p * 100)}%`; $('left').textContent = fmtTime((total - done) / 15 / prefs.speed) + ' left';
}
const charsDone = () => before[cur.s] + (sentences(cur.s)[cur.i]?.c || 0);
function savePos() { if (!book) return; book.pos = [cur.s, cur.i]; book.progress = charsDone() / total; const copy = { ...book }; tx(['meta'], 'readwrite', t => t.objectStore('meta').put(copy)).catch(console.error); }
addEventListener('scroll', () => {
  if (!inReader() || Date.now() - autoScroll < 900) return;
  const r = $('text').querySelector('.on')?.getBoundingClientRect(), away = !r || r.bottom < 60 || r.top > innerHeight - 230; follow = !away; $('follow').hidden = !away;
}, { passive: true });
$('follow').onclick = () => { follow = true; $('follow').hidden = true; render(); };

// Tap a sentence to hear it, press and hold for more
let press = null, held = false;
$('text').onpointerdown = e => { const s = e.target.closest('[data-i]'); held = false; if (!s) return; press = { x: e.clientX, y: e.clientY, t: setTimeout(() => { held = true; press = null; sentenceMenu(cur.s, +s.dataset.i); }, 450) }; };
const endPress = () => { clearTimeout(press?.t); press = null; };
$('text').onpointermove = e => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) endPress(); };
$('text').onpointerup = $('text').onpointercancel = endPress; $('text').oncontextmenu = e => e.preventDefault();
$('text').onclick = e => { const s = e.target.closest('[data-i]'); if (s && !held) jump(cur.s, +s.dataset.i, true); held = false; };

async function putMark(s, i, change) {
  let m = marks.find(x => x.s === s && x.i === i && x.kind === change.kind);
  if (m) Object.assign(m, change); else { m = { id: crypto.randomUUID(), book: book.id, s, i, text: sentences(s)[i].text.trim(), at: Date.now(), ...change }; marks.push(m); }
  await tx(['marks'], 'readwrite', t => t.objectStore('marks').put(m)); paintMarks();
}
async function dropMark(m) { marks = marks.filter(x => x !== m); await tx(['marks'], 'readwrite', t => t.objectStore('marks').delete(m.id)); paintMarks(); }
const sentenceMenu = (s, i) => sheet('This sentence', b => {
  const text = sentences(s)[i].text.trim(), hi = marks.find(m => m.s === s && m.i === i && m.kind === 'highlight'), bm = marks.find(m => m.s === s && m.i === i && m.kind === 'bookmark');
  b.append(el('blockquote', '', text.length > 180 ? text.slice(0, 180) + '…' : text)); b.append(el('h3', '', 'Highlight'));
  grid(b, [['Green', 'leaf'], ['Red', 'apple'], ['Blue', 'sky'], ['None', '']], x => x === (hi?.color || ''), async x => { if (x) await putMark(s, i, { kind: 'highlight', color: x }); else if (hi) await dropMark(hi); closeSheet(); });
  row(b, 'Make a quote card', 'A picture you can share', false, () => cardSheet(text));
  row(b, hi?.note ? 'Edit note' : 'Add a note', hi?.note || '', false, () => sheet('Note', n => { const a = el('textarea'); a.value = hi?.note || ''; a.setAttribute('aria-label', 'Note'); n.append(a); button(n, 'Save note', async () => { await putMark(s, i, { kind: 'highlight', color: hi?.color || 'leaf', note: a.value.trim() }); closeSheet(); toast('Note saved'); }); a.focus(); }));
  row(b, bm ? 'Remove bookmark' : 'Bookmark', '', false, async () => { if (bm) await dropMark(bm); else await putMark(s, i, { kind: 'bookmark' }); closeSheet(); toast(bm ? 'Bookmark removed' : 'Bookmarked'); });
  row(b, 'Copy text', '', false, async () => { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Could not copy'); } closeSheet(); });
});
const cardSheet = text => sheet('Quote card', b => {
  const img = new Image(); img.alt = 'Quote card preview'; let blob = null, url = null;
  const draw = async c => { blob = await quoteCard(text, book.title, book.author, c); if (url) URL.revokeObjectURL(url); img.src = url = URL.createObjectURL(blob); };
  b.append(img); grid(b, CARDS.map(c => [c[0], c]), c => c === CARDS[0], draw); draw(CARDS[0]);
  button(b, 'Share or save', async () => {
    if (!blob) return; const f = new File([blob], 'quote.png', { type: 'image/png' });
    try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = el('a'); a.href = url; a.download = 'quote.png'; a.click(); } stats.quotes++; saveStats(); badgesCheck(); } catch (e) { if (e.name !== 'AbortError') toast('Could not share the card'); }
  });
});
$('notesBtn').onclick = () => sheet('Saved in this book', b => {
  const here = marks.find(m => m.kind === 'bookmark' && m.s === cur.s && m.i === cur.i);
  if (!here) button(b, 'Bookmark this spot', async () => { await putMark(cur.s, cur.i, { kind: 'bookmark' }); closeSheet(); toast('Bookmarked'); });
  if (!marks.length) b.append(el('p', 'dim', 'Press and hold any sentence to highlight it, add a note or make a quote card.'));
  [...marks].sort((a, z) => a.s - z.s || a.i - z.i).forEach(m => row(b, m.text.slice(0, 110), `${m.kind === 'bookmark' ? 'Bookmark' : 'Highlight'} in ${sections[m.s].title}${m.note ? '. Note: ' + m.note : ''}`, false, () => { closeSheet(); jump(m.s, m.i); }));
});
$('searchBtn').onclick = () => sheet('Search', b => {
  const q = el('input'), out = el('div'); q.type = 'search'; q.placeholder = 'Find a word or phrase'; q.setAttribute('aria-label', 'Find in book'); b.append(q, out); let t;
  q.oninput = () => { clearTimeout(t); t = setTimeout(() => {
    const k = q.value.trim().toLowerCase(); out.replaceChildren(); if (k.length < 2) return; let n = 0;
    for (let s = 0; s < sections.length && n < 80; s++) sections[s].paras.forEach((p, pi) => {
      const at = p.toLowerCase().indexOf(k); if (at < 0 || n >= 80) return; n++;
      row(out, (at > 40 ? '…' : '') + p.slice(Math.max(0, at - 40), at + 80), sections[s].title, false, () => { closeSheet(); const list = sentences(s); let i = list.findIndex(x => x.p === pi && x.text.toLowerCase().includes(k)); if (i < 0) i = list.findIndex(x => x.p === pi); jump(s, i); });
    });
    if (!n) out.append(el('p', 'dim', 'No matches in this book.'));
  }, 200); }; q.focus();
});

/* ---------- Voice ---------- */
let worker = null, callId = 0, voiceReady = ''; const calls = new Map();
function getWorker() {
  if (worker) return worker;
  worker = new Worker('./tts-worker.js', { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') { setStatus(`Downloading voice, one time only: ${Math.round(data.value * 100)}%`); return; }
    const c = calls.get(data.id); calls.delete(data.id); if (c) data.error ? c.no(new Error(data.error)) : c.ok(data);
  };
  worker.onerror = e => { e.preventDefault?.(); worker?.terminate(); worker = null; voiceReady = ''; const p = [...calls.values()]; calls.clear(); p.forEach(c => c.no(new Error('The voice stopped working: ' + (e.message || 'unknown')))); };
  return worker;
}
const ask = msg => new Promise((ok, no) => { const id = ++callId, w = getWorker(); calls.set(id, { ok, no }); w.postMessage({ voice: prefs.voice, ...msg, id }); });
async function loadVoice() {
  const v = prefs.voice; try { await ask({ type: 'load' }); if (v !== prefs.voice) return; voiceReady = v; setStatus(waiting ? 'Preparing the voice' : ''); make(); } catch (e) { voiceError(e); }
}
function voiceError(e) { console.error(e); setStatus(navigator.onLine ? 'The voice could not load. Tap play to try again.' : 'You are offline. Connect once to download this voice.', true); }
function setStatus(t, bad = false) { $('status').textContent = t; $('status').classList.toggle('bad', bad); }
const sayAs = t => { for (const [a, z] of prefs.says) t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'giu'), () => z); return t; };

/* ---------- Player ----------
   Sentences are joined into short clips and made several minutes ahead,
   so the phone can keep playing after the screen locks. */
const AHEAD = 300, READY = 20;
let rate = 0.4; // seconds of work per second of speech, measured on this device
let playing = false, run = 0, queue = [], clip = null, making = false, genPos = null, waiting = false, reserve = 0, sleepAt = 0, sleepMin = 0, sleepChapter = false;
const queued = () => queue.reduce((a, c) => a + c.dur, 0);
const buffered = () => (queued() + (clip && !audio.loop ? Math.max(0, clip.dur - audio.currentTime) : 0)) / prefs.speed; // seconds until we run out
// Safe to start once the next sentence will be finished before the prepared audio ends
const canStart = () => queue.length > 0 && (!genPos || queued() >= AHEAD || (queued() >= reserve && buffered() >= sentences(genPos.s)[genPos.i].text.length / 14 * rate * 1.3));
function wav(chunks, sr) {
  const n = chunks.reduce((a, c) => a + c.length, 0), b = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); str(36, 'data'); b.setUint32(40, n * 2, true);
  const out = new Int16Array(b.buffer, 44); let o = 0; for (const c of chunks) for (let i = 0; i < c.length; i++) out[o++] = Math.max(-1, Math.min(1, c[i])) * 32767;
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
}
function loudness(chunks, sr) { // 20 values a second, for the worm
  const out = [], step = Math.round(sr / 20); let sum = 0, n = 0;
  for (const c of chunks) for (let i = 0; i < c.length; i++) { sum += c[i] * c[i]; if (++n === step) { out.push(Math.min(1, Math.sqrt(sum / n) * 6)); sum = n = 0; } } return out;
}
const SILENCE = wav([new Float32Array(44100)], 22050);
function step(p, d = 1) { let { s, i } = p; i += d; while (i >= sentences(s).length) { if (++s >= sections.length) return null; i = 0; } while (i < 0) { if (--s < 0) return null; i = sentences(s).length - 1; } return { s, i }; }
async function make() {
  if (making || !book) return;
  making = true; const my = run;
  try {
    while (my === run && genPos && queued() < (playing ? AHEAD : READY)) {
      const s = genPos.s, list = [], chunks = []; let t = 0, sr = 22050; const want = Math.min(25, Math.max(2, buffered() / rate * 0.4)); // first words fast, longer clips later
      while (genPos && genPos.s === s && t < want) {
        const x = sentences(s)[genPos.i], t0 = performance.now(), r = await ask({ type: 'speak', text: sayAs(x.text) }); if (my !== run) return;
        if (voiceReady === prefs.voice && r.audio.length > r.sr) rate = rate * 0.7 + (performance.now() - t0) / 1000 / (r.audio.length / r.sr) * 0.3;
        sr = r.sr; list.push({ i: genPos.i, t, d: r.audio.length / sr }); const gap = new Float32Array(Math.round(sr * (x.last ? 0.5 : 0.22))); chunks.push(r.audio, gap); t += (r.audio.length + gap.length) / sr; genPos = step(genPos);
      }
      queue.push({ s, marks: list, dur: t, url: wav(chunks, sr), loud: loudness(chunks, sr), end: !genPos });
      if (waiting && canStart()) { reserve = 0; nextClip(); }
    }
  } catch (e) { if (my === run) { const bad = playing; reset(); if (bad) pause(); voiceError(e); } } finally { making = false; if (my !== run) make(); }
}
function nextClip() {
  const old = clip; clip = queue.shift() || null; if (old) setTimeout(() => URL.revokeObjectURL(old.url), 1000);
  if (!clip) {
    if (old?.end) { finish(); return; }
    waiting = true; reserve = 15 * prefs.speed; setStatus('Preparing the voice'); hold(); make(); return; // ran out: build a reserve so it doesn't stutter
  }
  if (sleepChapter && old && old.s !== clip.s) { sleepChapter = false; labels(); cur = { s: clip.s, i: clip.marks[0].i }; render(); reset(); pause(); setStatus('Stopped at the end of the chapter.'); return; }
  waiting = false; setStatus(''); audio.loop = false; audio.src = clip.url; audio.playbackRate = audio.defaultPlaybackRate = prefs.speed; audio.preservesPitch = true;
  const mine = clip; audio.play().catch(() => { if (playing && clip === mine) pause(); });
  cur = { s: clip.s, i: clip.marks[0].i }; render(); savePos(); mediaInfo(); make();
}
// A silent loop keeps the iPhone's audio session open while the first words are made
function hold() { if (audio.loop && !audio.paused) return; audio.loop = true; audio.src = SILENCE; audio.play().catch(() => {}); }
function reset() { run++; queue.forEach(c => URL.revokeObjectURL(c.url)); queue = []; if (clip) URL.revokeObjectURL(clip.url); clip = null; waiting = false; reserve = 0; genPos = book ? { ...cur } : null; }
function icon() { $('play').innerHTML = playing ? PAUSE : PLAY; $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play'); mini(); if (navigator.mediaSession) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; }
function play() {
  if (!book || playing) return;
  $('sample').pause(); playing = true; icon(); setStatus('');
  if (clip) { audio.playbackRate = prefs.speed; audio.play().catch(() => pause()); make(); } else if (canStart()) nextClip(); else { waiting = true; setStatus('Preparing the voice'); hold(); mediaInfo(); make(); }
  ambient(); animate();
}
function pause() { playing = false; audio.pause(); $('ambient').pause(); if (waiting) { waiting = false; setStatus(''); } icon(); savePos(); saveStats(); moveWorm($('worm'), 0); }
function finish() {
  const first = !book.finished; reset(); pause(); book.finished = true; book.progress = 1; if (first) stats.finished++; saveStats(); savePos(); setStatus('The end. What a feast!'); confetti($('confetti')); badgesCheck(); cur = { s: 0, i: 0 }; genPos = { ...cur };
}
function jump(s, i, start = playing) {
  cur = { s, i }; follow = true; $('follow').hidden = true;
  const m = clip && clip.s === s && clip.marks.find(x => x.i === i); // already prepared: move inside the clip
  if (m) { audio.currentTime = m.t + 0.01; render(); savePos(); if (start && !playing) play(); return; }
  playing = false; audio.pause(); reset(); render(); savePos(); setStatus(''); if (start) play(); else { icon(); make(); }
}
audio.onended = () => { if (playing && !audio.loop) nextClip(); };
// Paused by a phone call, headphones being unplugged, or the lock screen
audio.onpause = () => { if (playing && clip && !audio.loop && !audio.ended && audio.src === clip.url && audio.currentTime < (audio.duration || 1e9) - 0.3) pause(); };
let lastTick = 0;
audio.ontimeupdate = () => {
  if (!clip || audio.loop) return; const now = Date.now(); if (playing && now - lastTick < 1500) listened((now - lastTick) / 1000); lastTick = now;
  if (sleepAt && now > sleepAt) { sleepAt = sleepMin = 0; labels(); pause(); setStatus('Sleep timer ended. Good night!'); return; }
  let i = clip.marks[0].i; for (const m of clip.marks) if (m.t <= audio.currentTime + 0.03) i = m.i;
  if (i !== cur.i || clip.s !== cur.s) { cur = { s: clip.s, i }; render(); savePos(); }
};
let raf = 0;
function animate() { // word highlight and the worm, only while the screen is on
  cancelAnimationFrame(raf); if (!playing || document.hidden) return; raf = requestAnimationFrame(animate);
  if (!clip || audio.loop || !inReader()) return; const t = audio.currentTime; moveWorm($('worm'), clip.loud[Math.floor(t * 20)] || 0);
  if (!prefs.words) return; const m = clip.marks.find(x => x.i === cur.i), span = $('text').querySelector('.on'); if (!m || !span || shown !== clip.s) return;
  if (words?.span !== span) {
    clearWords(); const text = span.textContent; let c = 0; const list = []; span.replaceChildren(...text.split(/(\s+)/).filter(Boolean).map(w => { if (/^\s/.test(w)) return w; const x = el('i', '', w); list.push({ x, c }); c += w.length + 1.5 + (/[,;:.!?]["”’)]*$/.test(w) ? 4 : 0); return x; })); words = { span, text, list, n: c, at: -1 };
  }
  const at = (t - m.t) / m.d * words.n; let k = -1; for (let j = 0; j < words.list.length; j++) if (words.list[j].c <= at + 0.5) k = j;
  if (k !== words.at) { words.list[words.at]?.x.classList.remove('w'); words.list[k]?.x.classList.add('w'); words.at = k; }
}
const hop = d => { const p = step(cur, d); if (p) jump(p.s, p.i); }, hopCh = d => { const s = d < 0 && cur.i > 2 ? cur.s : cur.s + d; if (s >= 0 && s < sections.length) jump(s, 0); };
$('play').onclick = () => playing ? pause() : play(); $('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1); $('prevCh').onclick = () => hopCh(-1); $('nextCh').onclick = () => hopCh(1);
$('seek').onchange = e => { const goal = e.target.value / 1000 * total, last = (a, f) => { let k = 0; a.forEach((x, n) => { if (f(x)) k = n; }); return k; }, s = last(before, b => b <= goal); jump(s, last(sentences(s), x => x.c <= goal - before[s])); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { savePos(); saveStats(); return; } if (!book) return; render(); if (playing) { make(); animate(); if (audio.paused && clip) audio.play().catch(() => pause()); } });
function mediaInfo() {
  if (!navigator.mediaSession || !book) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: sections[cur.s].title, artist: book.author || 'Quillhum', album: book.title, artwork: book.cover ? [{ src: book.cover, type: 'image/jpeg' }] : [{ src: new URL('icon-512.png', location).href, sizes: '512x512', type: 'image/png' }] });
}
for (const [k, f] of Object.entries({ play, pause, previoustrack: () => hop(-1), nexttrack: () => hop(1) })) { try { navigator.mediaSession?.setActionHandler(k, f); } catch {} }

/* ---------- Worm, sounds ---------- */
$('worm').innerHTML = WORM; document.querySelectorAll('.bigworm').forEach(x => { x.innerHTML = WORM; });
let bubbleTimer; $('worm').onclick = () => { $('bubble').textContent = wormSays(charsDone() / total); $('bubble').hidden = false; $('worm').classList.remove('hop'); void $('worm').offsetWidth; $('worm').classList.add('hop'); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { $('bubble').hidden = true; }, 2800); };
let ambientKey = '';
function ambient() {
  const a = $('ambient'); if (prefs.sound === 'none' || !playing) { a.pause(); return; } const key = prefs.sound + prefs.soundVol;
  if (key !== ambientKey) { if (a.src) URL.revokeObjectURL(a.src); a.src = makeSound(prefs.sound, prefs.soundVol, wav); ambientKey = key; } a.play().catch(() => {});
}

/* ---------- Progress ---------- */
const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let unsaved = 0;
function listened(s) {
  const k = dayKey(); stats.days[k] = (stats.days[k] || 0) + s; const h = new Date().getHours(); if (h >= 23 || h < 4) stats.night = true;
  if (stats.days[k] >= prefs.goal * 60 && stats.goalDay !== k) { stats.goalDay = k; saveStats(); if (!document.hidden) { confetti($('confetti')); toast('Daily goal reached!'); } }
  if ((unsaved += s) > 10) { unsaved = 0; saveStats(); badgesCheck(); }
}
function streak() { let n = 0, d = (stats.days[dayKey()] || 0) >= 60 ? 0 : 1; while ((stats.days[dayKey(d)] || 0) >= 60) { n++; d++; } return n; }
const totalTime = () => Object.values(stats.days).reduce((a, b) => a + b, 0);
const BADGES = [['10m', 'First nibble', () => totalTime() >= 600], ['1h', 'One hour', () => totalTime() >= 3600], ['10h', 'Ten hours', () => totalTime() >= 36000], ['3', 'Three days running', () => streak() >= 3], ['7', 'Full week', () => streak() >= 7], ['30', 'Full month', () => streak() >= 30], ['1', 'First book', () => stats.finished >= 1], ['5', 'Five books', () => stats.finished >= 5], ['zz', 'Night reader', () => stats.night]];
function badgesCheck() { for (const [, n, f] of BADGES) if (!stats.got.includes(n) && f()) { stats.got.push(n); saveStats(); if (!document.hidden) toast(`Badge earned: ${n}`); } }
function showProgress() {
  badgesCheck(); const box = $('progress'), today = (stats.days[dayKey()] || 0) / 60, p = Math.min(1, today / prefs.goal), n = streak(); box.replaceChildren();
  const ring = el('div', 'ring'); ring.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" stroke="var(--line)" stroke-width="12"/><circle cx="60" cy="60" r="50" stroke="var(--accent)" stroke-width="12" stroke-dasharray="${p * 314} 314" ${p ? '' : 'opacity="0"'} transform="rotate(-90 60 60)"/><g transform="translate(34 40)"><svg width="52" height="40" style="stroke:none" viewBox="0 0 52 40">${WORM.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g></svg>`;
  const d = el('div'); d.append(el('h2', '', `${Math.floor(today)} of ${prefs.goal} min`), el('p', 'dim', p >= 1 ? 'Goal reached today. I’m stuffed!' : 'listened today'), el('p', '', n ? `${n}-day streak` : 'Listen for a minute to start a streak')); ring.append(d); box.append(ring);
  box.append(el('h3', '', 'This week')); const week = el('div', 'week'), vals = [6, 5, 4, 3, 2, 1, 0].map(b => [b, (stats.days[dayKey(b)] || 0) / 60]), max = Math.max(prefs.goal, ...vals.map(v => v[1]));
  vals.forEach(([b, v]) => { const c = el('div'), bar = el('i'), day = new Date(); day.setDate(day.getDate() - b); bar.style.height = v / max * 90 + 'px'; c.append(bar, b ? day.toLocaleDateString('en', { weekday: 'short' }) : 'Today'); c.title = `${Math.round(v)} min`; week.append(c); }); box.append(week);
  box.append(el('h3', '', 'Daily goal')); grid(box, [10, 20, 30, 60].map(x => [x + ' min', x]), x => x === prefs.goal, x => { prefs.goal = x; savePrefs(); showProgress(); });
  row(box, 'Total listening', fmtTime(totalTime()), false, () => {}); row(box, 'Books finished', String(stats.finished), false, () => {});
  const h = el('h3', '', 'Badges'); h.style.marginTop = '24px'; const g = el('div', 'badges'); BADGES.forEach(([i, name]) => { const b = el('div', stats.got.includes(name) ? 'got' : ''); b.append(el('i', '', i), name); g.append(b); }); box.append(h, g);
}

/* ---------- Voices ---------- */
let filter = 'All';
function sample(v) { const a = $('sample'); if (!a.paused && a.dataset.id === v.id) { a.pause(); return; } if (playing) pause(); a.dataset.id = v.id; a.src = `previews/${v.id}.mp3`; a.play().catch(() => toast('Connect to the internet to hear this preview')); }
$('sample').onplay = $('sample').onpause = () => document.querySelectorAll('.face').forEach(f => { f.innerHTML = !$('sample').paused && f.dataset.id === $('sample').dataset.id ? PAUSE : PLAY; });
function pickVoice(v) { if (v.id === prefs.voice) return; const was = playing; prefs.voice = v.id; savePrefs(); labels(); $('sample').pause(); if (book) { pause(); reset(); if (was) play(); } loadVoice(); }
function voiceList(list, done) {
  const starred = v => prefs.stars.includes(v.id);
  list.replaceChildren(...VOICES.filter(v => filter === 'All' || (filter === 'Favourites' ? starred(v) : filter === 'More accents' ? !['American', 'British'].includes(v.accent) : v.who === filter || v.accent === filter)).map(v => {
    const li = el('li'), f = el('button', 'face'), w = el('button', 'who' + (v.id === prefs.voice ? ' sel' : '')), s = el('button', 'icon star' + (starred(v) ? ' sel' : ''));
    f.dataset.id = v.id; f.innerHTML = PLAY; f.setAttribute('aria-label', 'Hear ' + v.name); f.onclick = () => sample(v); w.append(el('b', '', v.name), el('small', '', `${v.who}, ${v.accent}`)); w.onclick = () => { pickVoice(v); done(); };
    s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/></svg>'; s.setAttribute('aria-label', `Favourite ${v.name}`); s.setAttribute('aria-pressed', starred(v)); s.onclick = () => { prefs.stars = starred(v) ? prefs.stars.filter(x => x !== v.id) : [...prefs.stars, v.id]; savePrefs(); voiceList(list, done); }; li.append(f, w, s); return li;
  })); if (!list.children.length) list.append(el('p', 'dim', 'Tap the heart next to a voice to keep it here.'));
}
function showVoices() { $('voiceFilter').replaceChildren(...['All', 'Favourites', 'Woman', 'Man', 'American', 'British', 'More accents'].map(n => { const b = el('button', n === filter ? 'sel' : '', { Woman: 'Women', Man: 'Men' }[n] || n); b.onclick = () => { filter = n; showVoices(); }; return b; })); voiceList($('voices'), showVoices); }
$('says').onclick = function open() { sheet('Pronunciations', b => {
  prefs.says.forEach((p, n) => row(b, `${p[0]} sounds like ${p[1]}`, 'Tap to remove', false, () => { prefs.says.splice(n, 1); savePrefs(); reset(); open(); }));
  const a = el('input'), z = el('input'); a.type = z.type = 'text'; a.placeholder = 'Word, for example Hermione'; z.placeholder = 'Say it like, for example her my oh nee'; a.setAttribute('aria-label', 'Word'); z.setAttribute('aria-label', 'Say it like'); b.append(a, z);
  button(b, 'Add', () => { if (!a.value.trim() || !z.value.trim()) return; prefs.says.push([a.value.trim(), z.value.trim()]); savePrefs(); if (!playing) reset(); open(); });
}); };

$('credits').onclick = () => sheet('Credits', b => ['Voices run on Piper, free open-source speech software.', 'Mia, Noah, Zoe, Harper, Oliver, Lily, Jack, Sophie, Finn, Priya, Ethan and Erin come from the VCTK Corpus, University of Edinburgh (CC BY 4.0). The names are made up for this app.', 'Clara and Henry come from the Hi-Fi-CAPTAIN corpus (CC BY-NC-SA 4.0). Ryan is licensed CC BY-NC-SA 4.0. These three are for non-commercial use only.', 'Page scanning uses Tesseract. PDF reading uses PDF.js.'].forEach(t => { const p = el('p', '', t); p.style.margin = '0 0 12px'; b.append(p); }));

/* ---------- Sheets and settings ---------- */
const closeSheet = () => $('sheet').close();
function sheet(title, build) { $('sheet').querySelector('h2').textContent = title; $('sheetBody').replaceChildren(); if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; build($('sheetBody')); $('sheetBody').querySelector('.row.sel')?.scrollIntoView({ block: 'center' }); }
function row(body, text, small, sel, fn) { const b = el('button', 'row' + (sel ? ' sel' : '')), d = el('span', '', text); if (small) d.append(el('small', '', small)); b.append(d); b.onclick = fn; body.append(b); }
function button(body, text, fn) { const b = el('button', 'primary wide', text); b.onclick = fn; body.append(b); }
function ask1(body, label, action, fn, value = '') { const i = el('input'); i.type = 'text'; i.placeholder = label; i.value = value; i.setAttribute('aria-label', label); body.append(i); button(body, action, () => i.value.trim() ? fn(i.value.trim()) : i.focus()); }
function grid(body, items, isSel, fn) { const g = el('div', 'grid'); for (const [label, val] of items) { const b = el('button', isSel(val) ? 'sel' : '', label); b.onclick = () => { [...g.children].forEach(x => x.classList.toggle('sel', x === b)); fn(val); }; g.append(b); } body.append(g); return g; }
function slider(body, label, min, max, st, value, show, fn) { const d = el('div', 'slide'), i = el('input'), v = el('b', '', show(value)); i.type = 'range'; i.min = min; i.max = max; i.step = st; i.value = value; i.setAttribute('aria-label', label); i.oninput = () => { v.textContent = show(+i.value); fn(+i.value); }; d.append(i, v); body.append(d); return x => { i.value = x; v.textContent = show(x); }; }
$('closeSheet').onclick = closeSheet; $('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };
$('sheet').onclose = () => { if ($('sample').dataset.id) $('sample').pause(); };
$('chapterBtn').onclick = () => sheet('Chapters', b => sections.forEach((s, i) => row(b, s.title, fmtTime(s.paras.reduce((n, p) => n + p.length, 0) / 15 / prefs.speed), i === cur.s, () => { closeSheet(); jump(i, 0); })));
$('voiceBtn').onclick = () => sheet('Voice', b => { const ul = el('ul'); ul.id = 'voices'; filter = 'All'; b.append(ul); voiceList(ul, closeSheet); });
$('speedBtn').onclick = () => sheet('Speed', b => {
  const set = x => { prefs.speed = x; savePrefs(); audio.playbackRate = audio.defaultPlaybackRate = x; if (audio.loop) audio.playbackRate = 1; labels(); render(); }; let g;
  const move = slider(b, 'Speed', 0.5, 3, 0.05, prefs.speed, x => x.toFixed(2).replace(/0$/, '') + '×', x => { set(x); [...g.children].forEach(c => c.classList.toggle('sel', parseFloat(c.textContent) === x)); });
  g = grid(b, [0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3].map(x => [x + '×', x]), x => x === prefs.speed, x => { set(x); move(x); });
});
$('timerBtn').onclick = () => sheet('Sleep timer', b => { const list = [['Off', 0], ['5 min', 5], ['10 min', 10], ['15 min', 15], ['30 min', 30], ['45 min', 45], ['1 hour', 60], ['Chapter', -1]]; grid(b, list, x => x === (sleepChapter ? -1 : sleepMin), x => { sleepChapter = x === -1; sleepMin = Math.max(0, x); sleepAt = x > 0 ? Date.now() + x * 60000 : 0; labels(); closeSheet(); }); b.append(el('p', 'dim', '“Chapter” stops at the end of this chapter.')); });
$('soundBtn').onclick = () => sheet('Background sounds', b => { SOUNDS.forEach(([id, n]) => row(b, n, '', id === prefs.sound, () => { prefs.sound = id; savePrefs(); labels(); ambient(); $('soundBtn').onclick(); })); if (prefs.sound !== 'none') { b.append(el('h3', '', 'Volume')); grid(b, [['Soft', 0.25], ['Medium', 0.5], ['Loud', 1]], x => x === prefs.soundVol, x => { prefs.soundVol = x; savePrefs(); ambient(); }); } if (!playing) b.append(el('p', 'dim', 'Plays together with your book.')); });
$('textBtn').onclick = () => sheet('Text and theme', b => {
  const set = (k, x) => { prefs[k] = x; savePrefs(); labels(); if (k === 'words') clearWords(); };
  b.append(el('h3', '', 'Theme')); grid(b, [['Auto', 'auto'], ['Light', 'light'], ['Sepia', 'sepia'], ['Night', 'night']], x => x === prefs.theme, x => set('theme', x));
  b.append(el('h3', '', 'Font')); grid(b, [['Serif', 'serif'], ['Sans', 'sans'], ['Rounded', 'round'], ['Easy read', 'easy']], x => x === prefs.font, x => set('font', x));
  b.append(el('h3', '', 'Size')); slider(b, 'Text size', 14, 34, 1, prefs.size, x => String(x), x => set('size', x));
  b.append(el('h3', '', 'Line spacing')); grid(b, [['Tight', 1.4], ['Normal', 1.6], ['Airy', 1.9]], x => x === prefs.lead, x => set('lead', x));
  b.append(el('h3', '', 'Highlight')); grid(b, [['Each word', true], ['Sentence', false]], x => x === prefs.words, x => set('words', x));
});
const dark = matchMedia('(prefers-color-scheme: dark)'); dark.onchange = () => labels();
function labels() {
  const r = document.documentElement; r.dataset.theme = prefs.theme === 'auto' ? (dark.matches ? 'night' : 'light') : prefs.theme; r.dataset.font = prefs.font; r.style.setProperty('--size', prefs.size + 'px'); r.style.setProperty('--lead', prefs.lead);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(r).getPropertyValue('--bg').trim();
  $('speedBtn').firstChild.textContent = prefs.speed + '×'; $('voiceBtn').firstChild.textContent = (VOICES.find(v => v.id === prefs.voice) || VOICES[0]).name; $('soundBtn').firstChild.textContent = SOUNDS.find(s => s[0] === prefs.sound)[1]; $('timerBtn').firstChild.textContent = sleepChapter ? 'Chapter' : sleepMin ? sleepMin + ' min' : 'Off';
}
document.querySelectorAll('#tabs button').forEach(b => { b.onclick = () => { document.querySelectorAll('#tabs button').forEach(x => x === b ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); for (const t of ['library', 'voices', 'progress']) $('tab-' + t).hidden = t !== b.dataset.tab; scrollTo(0, 0); ({ library: showLibrary, voices: () => { filter = 'All'; showVoices(); }, progress: showProgress })[b.dataset.tab](); }; });

if (!VOICES.some(v => v.id === prefs.voice)) prefs.voice = VOICES[0].id;
labels(); icon(); showLibrary();
$('install').hidden = !(/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
window.__state = () => ({ playing, waiting, queue: queue.length, ahead: queued(), rate, cur, t: audio.currentTime, loop: audio.loop, speed: audio.playbackRate, ready: voiceReady });
window.__speak = async (voice, text) => { const r = await ask({ type: 'speak', voice, text }); return { sr: r.sr, pcm: Array.from(r.audio, x => Math.round(x * 32767)) }; };
