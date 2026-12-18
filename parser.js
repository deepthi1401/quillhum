// Turns an EPUB or PDF file into {title, author, cover, sections:[{title, paras:[string]}]}
const clean = s => s.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();

export async function parseBook(file, onProgress = () => {}) {
  const buf = await file.arrayBuffer();
  const head = new TextDecoder('latin1').decode(new Uint8Array(buf, 0, Math.min(1024, buf.byteLength)));
  const fallback = file.name.replace(/\.(epub|pdf)$/i, '').replace(/[_]+/g, ' ');
  let book;
  if (head.includes('%PDF')) book = await parsePdf(buf, onProgress);
  else if (head.startsWith('PK')) book = await parseEpub(buf, onProgress);
  else throw new Error('This file is not an EPUB or PDF.');
  book.title = clean(book.title || '') || fallback;
  book.sections = book.sections.filter(s => s.paras.length);
  const chars = book.sections.reduce((n, s) => n + s.paras.reduce((m, p) => m + p.length, 0), 0);
  if (chars < 40) throw new Error(book.pages
    ? 'No words could be read in this PDF.'
    : 'No readable text found in this book.');
  return book;
}

export function parseText(title, text) {
  const paras = text.split(/\n\s*\n|\r?\n/).map(clean).filter(Boolean);
  if (!paras.length) throw new Error('There was no text to read.');
  const sections = []; let cur = null, n = 0;
  for (const p of paras) { if (!cur || n > 12000) { cur = { title: 'Part ' + (sections.length + 1), paras: [] }; sections.push(cur); n = 0; } cur.paras.push(p); n += p.length; }
  title = clean(title) || paras[0].slice(0, 50);
  if (sections.length === 1) sections[0].title = title;
  return { title, author: '', cover: null, sections };
}

/* ---------- Reading pictures of pages (runs on the phone) ---------- */
async function openScanner() {
  const { default: T } = await import('./vendor/ocr/tesseract.esm.min.js');
  const dir = new URL('./vendor/ocr/', import.meta.url).href;
  return T.createWorker('eng', 1, { workerPath: dir + 'worker.min.js', corePath: dir, langPath: dir, workerBlobURL: false, gzip: true });
}
async function scanPage(scanner, picture) {
  const { data } = await scanner.recognize(picture);
  if (data.confidence < 35) return [];
  return data.text.split(/\n\s*\n/).map(p => p.split('\n').map(clean).filter(Boolean).reduce((a, l) => a ? joinLine(a, l) : l, '')).filter(p => /[A-Za-z]{2}/.test(p));
}
export async function scanImages(files, onProgress) {
  const scanner = await openScanner(), sections = [];
  try {
    for (const [n, f] of files.entries()) {
      onProgress(n / files.length, files.length > 1 ? `Reading page ${n + 1} of ${files.length}` : 'Reading the page');
      const img = await createImageBitmap(f), k = Math.min(1, 2200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close();
      const paras = await scanPage(scanner, c); if (paras.length) sections.push({ title: 'Page ' + (n + 1), paras });
    }
  } finally { scanner.terminate(); }
  if (!sections.length) throw new Error('No words could be read in that picture. Try again with more light and the page flat.');
  return { title: 'Scanned ' + new Date().toLocaleDateString('en', { day: 'numeric', month: 'long' }), author: '', cover: await shrink(files[0]), sections };
}

/* ---------- EPUB ---------- */
const BLOCK = new Set('p,div,h1,h2,h3,h4,h5,h6,li,ul,ol,dl,dt,dd,blockquote,section,article,aside,header,footer,main,figure,figcaption,table,tr,td,th,pre,hr,body,nav'.split(','));
const SKIP = new Set('script,style,svg,head,math,audio,video,iframe,object,template'.split(','));

function parseMarkup(text) {
  const x = new DOMParser().parseFromString(text, 'application/xhtml+xml');
  return x.getElementsByTagName('parsererror').length ? new DOMParser().parseFromString(text, 'text/html') : x;
}
const tags = (node, name) => [...node.getElementsByTagNameNS('*', name)];
function resolve(base, href) {
  const [p, hash = ''] = href.split('#');
  const parts = p ? base.split('/').slice(0, -1) : base.split('/');
  if (p) for (const seg of p.split('/')) { if (seg === '..') parts.pop(); else if (seg && seg !== '.') parts.push(seg); }
  const safe = s => { try { return decodeURIComponent(s); } catch { return s; } };
  return { path: safe(parts.join('/')), hash: safe(hash) };
}

async function parseEpub(buf, onProgress) {
  let zip;
  try { zip = await JSZip.loadAsync(buf); } catch { throw new Error('This EPUB file is damaged and could not be opened.'); }
  const read = async p => {
    const f = zip.file(p) || zip.file(new RegExp('^' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'))[0];
    return f ? f.async('string') : null;
  };
  const enc = await read('META-INF/encryption.xml');
  if (enc && /URI="[^"]+\.x?html?"/i.test(enc)) throw new Error('This book is copy-protected (DRM), so the app cannot open it.');
  const container = await read('META-INF/container.xml');
  if (!container) throw new Error('This does not look like an EPUB book.');
  const opfPath = tags(new DOMParser().parseFromString(container, 'application/xml'), 'rootfile')[0]?.getAttribute('full-path');
  const opfText = opfPath && await read(opfPath);
  if (!opfText) throw new Error('This EPUB is missing its contents list.');
  const opf = new DOMParser().parseFromString(opfText, 'application/xml');
  const items = new Map(tags(opf, 'item').map(i => [i.getAttribute('id'), {
    path: resolve(opfPath, i.getAttribute('href') || '').path, type: i.getAttribute('media-type') || '', props: i.getAttribute('properties') || '' }]));

  // Table of contents -> chapter names by file and anchor
  const toc = new Map();
  const addToc = (base, href, label) => {
    label = clean(label || ''); if (!href || !label) return;
    const { path, hash } = resolve(base, href);
    if (!toc.has(path)) toc.set(path, new Map());
    if (!toc.get(path).has(hash)) toc.get(path).set(hash, label);
  };
  const navItem = [...items.values()].find(i => i.props.split(/\s+/).includes('nav'));
  const ncxItem = items.get(tags(opf, 'spine')[0]?.getAttribute('toc')) || [...items.values()].find(i => i.type.includes('dtbncx'));
  if (navItem) {
    const t = await read(navItem.path);
    if (t) {
      const navs = tags(parseMarkup(t), 'nav');
      const nav = navs.find(n => /toc/.test(n.getAttribute('epub:type') || n.getAttribute('role') || '')) || navs[0];
      if (nav) tags(nav, 'a').forEach(a => addToc(navItem.path, a.getAttribute('href'), a.textContent));
    }
  }
  if (!toc.size && ncxItem) {
    const t = await read(ncxItem.path);
    if (t) tags(new DOMParser().parseFromString(t, 'application/xml'), 'navPoint').forEach(n =>
      addToc(ncxItem.path, tags(n, 'content')[0]?.getAttribute('src'), tags(n, 'text')[0]?.textContent));
  }

  const sections = [];
  const spine = tags(opf, 'itemref').filter(r => r.getAttribute('linear') !== 'no').map(r => items.get(r.getAttribute('idref'))).filter(Boolean);
  for (const [n, item] of spine.entries()) {
    onProgress((n + 1) / spine.length);
    if (item === navItem || !/html|xml/.test(item.type)) continue;
    const text = await read(item.path);
    if (!text) continue;
    const doc = parseMarkup(text);
    const body = tags(doc, 'body')[0];
    if (!body) continue;
    const names = toc.get(item.path) || new Map();
    const heading = ['h1', 'h2', 'h3'].map(h => tags(body, h)[0]).find(Boolean);
    const fileTitle = names.get('') || (names.size ? '' : clean(heading?.textContent || '').slice(0, 90));
    let cur = (fileTitle || !sections.length) ? { title: fileTitle || 'Beginning', paras: [] } : sections.at(-1);
    if (cur !== sections.at(-1)) sections.push(cur);
    let line = '';
    const flush = () => { const t = clean(line); line = ''; if (t) cur.paras.push(t); };
    const walk = el => {
      for (const c of el.childNodes) {
        if (c.nodeType === 3 || c.nodeType === 4) { line += c.nodeValue; continue; }
        if (c.nodeType !== 1) continue;
        const tag = c.localName.toLowerCase();
        const id = c.getAttribute('id') || c.getAttribute('name');
        if (id && names.has(id)) { flush(); cur = { title: names.get(id), paras: [] }; sections.push(cur); }
        if (SKIP.has(tag) || c.hasAttribute('hidden')) continue;
        const kind = `${c.getAttribute('epub:type') || ''} ${c.getAttribute('role') || ''} ${c.getAttribute('class') || ''}`;
        if (/pagebreak|pagenum|noteref/i.test(kind)) continue;
        if (tag === 'sup' && /^[\s\d*†‡\[\]]+$/.test(c.textContent)) continue;
        if (tag === 'br') { line += ' '; continue; }
        if (BLOCK.has(tag)) { flush(); walk(c); flush(); } else walk(c);
      }
    };
    walk(body); flush();
  }

  // Cover picture
  let cover = null;
  const coverId = tags(opf, 'meta').find(m => m.getAttribute('name') === 'cover')?.getAttribute('content');
  const ci = [...items.values()].find(i => i.props.includes('cover-image')) || items.get(coverId);
  if (ci && ci.type.startsWith('image/')) {
    const f = zip.file(ci.path);
    if (f) cover = await shrink(new Blob([await f.async('arraybuffer')], { type: ci.type }));
  }
  return { title: tags(opf, 'title')[0]?.textContent, author: clean(tags(opf, 'creator')[0]?.textContent || ''), cover, sections };
}

async function shrink(source) {
  try {
    const url = URL.createObjectURL(source);
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 400 / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    return c.toDataURL('image/jpeg', 0.82);
  } catch { return null; }
}

/* ---------- PDF ---------- */
const median = a => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : 0;
const ENDS = /[.!?…:]["'”’)\]]*$/;

async function parsePdf(buf, onProgress) {
  const pdfjs = await import('./vendor/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.mjs', import.meta.url).href;
  let pdf;
  const task = pdfjs.getDocument({ data: new Uint8Array(buf) });
  try { pdf = await task.promise; } catch (e) {
    throw new Error(e.name === 'PasswordException' ? 'This PDF is locked with a password.' : 'This PDF could not be opened.');
  }
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const { items } = await page.getTextContent();
    const lines = []; let cur = null;
    for (const it of items) {
      if (it.str === undefined) continue;
      const x = it.transform[4], y = it.transform[5], h = it.height || Math.abs(it.transform[3]) || 0;
      if (!it.str.trim()) { if (cur && it.str) cur.text += ' '; if (it.hasEOL) cur = null; continue; }
      if (cur && Math.abs(y - cur.y) > Math.max(h, cur.h) * 0.6) cur = null;
      if (!cur) { cur = { text: '', x, y, h, right: x }; lines.push(cur); }
      else if (x - cur.right > h * 0.2 && !cur.text.endsWith(' ')) cur.text += ' ';
      cur.text += it.str; cur.right = Math.max(cur.right, x + it.width); cur.h = Math.max(cur.h, h);
      if (it.hasEOL) cur = null;
    }
    pages.push(lines.map(l => ({ ...l, text: clean(l.text) })).filter(l => l.text));
    page.cleanup();
    onProgress(n / pdf.numPages);
  }

  // Drop page numbers and headers/footers that repeat from page to page
  const key = l => l.text.replace(/\d+/g, '#').toLowerCase();
  const edge = p => [...new Set([p[0], p[1], p.at(-2), p.at(-1)].filter(Boolean))];
  const seen = new Map();
  pages.forEach(p => new Set(edge(p).map(key)).forEach(k => seen.set(k, (seen.get(k) || 0) + 1)));
  const limit = Math.max(3, pages.length * 0.15);
  const isNumber = t => /^[-–—\s]*(page\s+)?(\d{1,4}|[ivxlc]{1,7})(\s*(of|\/)\s*\d+)?[-–—\s]*$/i.test(t);
  const body = pages.map(p => { const e = new Set(edge(p)); return p.filter(l => !(e.has(l) && (isNumber(l.text) || seen.get(key(l)) >= limit))); });

  const pageParas = body.map(lines => {
    const gaps = []; lines.forEach((l, i) => { if (i) { const g = lines[i - 1].y - l.y; if (g > 0) gaps.push(g); } });
    const gap = median(gaps), left = median(lines.map(l => l.x)), right = Math.max(0, ...lines.map(l => l.right)), size = median(lines.map(l => l.h));
    const paras = []; let prev = null;
    for (const l of lines) {
      const g = prev ? prev.y - l.y : 0;
      const brk = !prev || g > gap * 1.45 || Math.abs(l.h - prev.h) > size * 0.2 ||
        (ENDS.test(prev.text) && (l.x - left > size * 0.8 || prev.right < left + (right - left) * 0.82));
      if (brk) paras.push(l.text); else paras[paras.length - 1] = joinLine(paras.at(-1), l.text);
      prev = l;
    }
    return paras;
  });

  // A PDF made of pictures: read the words from each page instead
  if (pageParas.flat().join('').length < pages.length * 20) {
    const scanner = await openScanner();
    try {
      for (let n = 1; n <= pdf.numPages; n++) {
        onProgress((n - 1) / pdf.numPages, `Reading scanned page ${n} of ${pdf.numPages}`);
        const page = await pdf.getPage(n), v = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 1500 / v.width }), c = document.createElement('canvas');
        c.width = vp.width; c.height = vp.height; await page.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise;
        pageParas[n - 1] = (await scanPage(scanner, c)).filter(t => !isNumber(t)); c.width = c.height = 0; page.cleanup();
      }
    } finally { scanner.terminate(); }
  }

  // Chapters from the PDF's own outline, otherwise groups of ten pages
  const starts = [];
  try {
    for (const o of (await pdf.getOutline()) || []) {
      const dest = typeof o.dest === 'string' ? await pdf.getDestination(o.dest) : o.dest;
      if (!dest) continue;
      const i = typeof dest[0] === 'number' ? dest[0] : await pdf.getPageIndex(dest[0]);
      if (!starts.length || i > starts.at(-1).page) starts.push({ page: i, title: clean(o.title) || `Page ${i + 1}` });
    }
  } catch { starts.length = 0; }
  if (starts.length < 2) {
    starts.length = 0;
    for (let i = 0; i < pages.length; i += 10) starts.push({ page: i, title: pages.length > 1 ? `Pages ${i + 1}–${Math.min(i + 10, pages.length)}` : 'Page 1' });
  } else if (starts[0].page > 0) starts.unshift({ page: 0, title: 'Beginning' });
  const sections = starts.map((s, i) => {
    const paras = [];
    for (let p = s.page; p < (starts[i + 1]?.page ?? pages.length); p++) pageParas[p].forEach((t, j) => {
      if (j === 0 && paras.length && !ENDS.test(paras.at(-1)) && /^[a-z]/.test(t)) paras[paras.length - 1] = joinLine(paras.at(-1), t);
      else paras.push(t);
    });
    return { title: s.title, paras };
  });

  const info = (await pdf.getMetadata().catch(() => null))?.info || {};
  let cover = null;
  try {
    const page = await pdf.getPage(1), v = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 400 / v.width }), c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height;
    await page.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise;
    cover = c.toDataURL('image/jpeg', 0.82);
  } catch {}
  task.destroy();
  const title = info.Title && !/^(untitled|microsoft word|about:blank)|\.(docx?|pdf|indd|html?)$/i.test(info.Title) ? info.Title : '';
  return { title, author: clean(info.Author || ''), cover, sections, pages: pages.length };
}
function joinLine(a, b) {
  if (/[a-z]-$/.test(a) && /^[a-z]/.test(b)) return a.slice(0, -1) + b;
  return a + ' ' + b;
}

/* ---------- Sentences ---------- */
const ABBR = /(?:^|[\s("“])(?:mr|mrs|ms|dr|prof|st|sr|jr|vs|no|vol|fig|capt|col|gen|lt|rev|hon|[a-z])\.$/i;
export function splitSentences(text) {
  let raw;
  if (globalThis.Intl?.Segmenter) raw = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)].map(s => s.segment);
  else raw = text.match(/[^.!?]+(?:[.!?]+["'”’)]*\s*|$)/g) || [text];
  const out = [];
  for (const s of raw) {
    if (out.length && ABBR.test(out.at(-1).trimEnd())) out[out.length - 1] += s; else out.push(s);
  }
  // Very long sentences are cut at natural pauses, so audio is ready sooner
  return out.flatMap(s => {
    const parts = [];
    while (s.length > 320) {
      const w = s.slice(0, 300);
      let i = Math.max(w.lastIndexOf('; '), w.lastIndexOf(': '), w.lastIndexOf('— '), w.lastIndexOf(', '));
      if (i < 100) i = w.lastIndexOf(' ');
      if (i < 1) i = 299;
      parts.push(s.slice(0, i + 1)); s = s.slice(i + 1);
    }
    return [...parts, s];
  }).filter(s => s.trim());
}
