// The bookworm, background sounds, confetti and quote cards. Everything is made on the phone.
export const WORM = `<svg class="wormsvg" viewBox="0 0 52 40" aria-hidden="true"><g stroke="#1f1c1a" stroke-width="1.700"><g class="seg s1"><circle cx="9" cy="31" r="6.500" fill="#3c7a55"/></g><g class="seg s2"><circle cx="19" cy="29" r="8" fill="#5f9c76"/></g><g class="seg s3"><path d="M30 10c-1-3-3-5-6-6M38 10c1-3 3-5 6-6" fill="none" stroke="var(--feeler)" stroke-linecap="round"/><circle cx="23.500" cy="4" r="1.900" fill="#ff5c9e"/><circle cx="44.500" cy="4" r="1.900" fill="#ff5c9e"/><circle cx="34" cy="21" r="12" fill="#8fc3a0"/><g stroke="none"><circle cx="26.500" cy="24" r="2" fill="#ff5c9e"/><circle cx="42.500" cy="24" r="2" fill="#ff5c9e"/></g><g stroke-width="1.200"><circle cx="30" cy="18.500" r="3.600" fill="#fff8ec"/><circle cx="39" cy="18.500" r="3.600" fill="#fff8ec"/></g><g stroke="none"><circle cx="30.800" cy="19" r="1.800" fill="#1f1c1a"/><circle cx="39.800" cy="19" r="1.800" fill="#1f1c1a"/><ellipse class="mouth" cx="35" cy="27" rx="3.600" ry="1" fill="#1f1c1a"/></g></g></g></svg>`;

export function moveWorm(el, level) { // level 0..1 from the loudness of the voice
  el.querySelector('.mouth')?.setAttribute('ry', (0.9 + level * 3.6).toFixed(1));
  const set = (c, y) => { const s = el.querySelector(c); if (s) s.style.transform = `translateY(${y.toFixed(1)}px)`; };
  set('.s3', -level * 3.5); set('.s2', -level * 1.8);
}
const LINES = {
  start: ['Ooh, a new one. Smells delicious.', 'First bite is the best bite.'],
  early: ['Just getting a taste for this.', 'Nibbling along nicely.', 'Chewy opening. I like it.'],
  mid: ['Right in the juicy middle!', 'No spoilers, I’m eating.', 'This plot is very filling.'],
  late: ['Nearly at the crust!', 'Save me the last page.', 'So full. Can’t stop.'],
  night: ['Past bedtime? One more page.', 'Reading in the dark again, I see.'],
};
export function wormSays(p) {
  const h = new Date().getHours();
  const set = h >= 23 || h < 5 ? LINES.night : p < 0.01 ? LINES.start : p < 0.35 ? LINES.early : p < 0.75 ? LINES.mid : LINES.late;
  return set[Math.floor(Math.random() * set.length)];
}

/* Background sounds: a seamless loop built from noise */
export const SOUNDS = [['none', 'Off'], ['rain', 'Rain'], ['fire', 'Fireplace'], ['sea', 'Ocean'], ['hum', 'Deep hum']];
export function makeSound(kind, volume, toWav) {
  const sr = 22050, len = sr * 16, fade = sr * 2, n = len + fade, a = new Float32Array(n);
  let lo = 0, b = 0, crackle = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'rain') { lo += (w - lo) * 0.45; b += (lo - b) * 0.03; a[i] = (lo - b) * 0.55; if (Math.random() < 0.0012) crackle = 0.5; crackle *= 0.985; a[i] += w * crackle * 0.35; }
    else if (kind === 'fire') { lo += (w - lo) * 0.02; if (Math.random() < 0.0004) crackle = 0.4 + Math.random() * 0.6; crackle *= 0.975; a[i] = lo * 1.9 + w * crackle * 0.7; }
    else if (kind === 'sea') { const swell = 0.35 + 0.65 * Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (sr * 8)), 1.6); lo += (w - lo) * (0.05 + 0.12 * swell); a[i] = lo * swell * 1.6; }
    else { lo += (w - lo) * 0.012; b += (lo - b) * 0.05; a[i] = b * 5; }
  }
  for (let i = 0; i < fade; i++) { const t = i / fade; a[i] = a[i] * Math.sqrt(t) + a[len + i] * Math.sqrt(1 - t); }
  const out = a.subarray(0, len); let sum = 0; for (const x of out) sum += x * x;
  const g = volume * 0.16 / Math.sqrt(sum / len); for (let i = 0; i < len; i++) out[i] *= g;
  return toWav([out], sr);
}

export function confetti(canvas) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  canvas.hidden = false; canvas.width = innerWidth; canvas.height = innerHeight;
  const g = canvas.getContext('2d'), colors = ['#ff5c9e', '#3c7a55', '#dccaa6', '#f1bfc2'];
  const bits = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.55, vx: (Math.random() - 0.5) * 15, vy: -7 - Math.random() * 13, r: Math.random() * 6, c: colors[Math.floor(Math.random() * 4)] }));
  let f = 0;
  (function draw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += 0.42; b.vx *= 0.99; b.r += 0.15; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-5, -3, 10, 6); g.restore(); }
    if (++f < 130) requestAnimationFrame(draw); else canvas.hidden = true;
  })();
}

export const CARDS = [['Paper', '#f3eadd', '#1f1c1a', '#c9266b'], ['Blush', '#f1bfc2', '#1f1c1a', '#a81c57'], ['Forest', '#2f6446', '#fff8ec', '#ffb3cf'], ['Night', '#1b181a', '#f3eadd', '#ff7bb0']];
export async function quoteCard(text, title, author, [, bg, ink, pop]) {
  await Promise.all(['40px Shrikhand', '500 40px "IBM Plex Mono"'].map(x => document.fonts.load(x)));
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(44, 44, 992, 1262); g.lineWidth = 2; g.strokeRect(58, 58, 964, 1234); g.fillStyle = ink; g.textBaseline = 'top';
  const wrap = (t, w) => { const out = []; let l = ''; for (const x of t.split(' ')) { const n = l ? l + ' ' + x : x; if (g.measureText(n).width > w && l) { out.push(l); l = x; } else l = n; } out.push(l); return out; };
  let size = 92, lines;
  do { size -= 4; g.font = `600 ${size}px ui-serif, "New York", Georgia, serif`; lines = wrap(text, 880); } while (lines.length * size * 1.3 > 860 && size > 30);
  lines.forEach((l, i) => g.fillText(l, 100, 120 + i * size * 1.3));
  let ts = 50; do { ts -= 2; g.font = `${ts}px Shrikhand, serif`; } while (g.measureText(title).width > 660 && ts > 28); g.fillStyle = pop; const tl = wrap(title, 660); g.fillText(tl[0] + (tl.length > 1 ? '…' : ''), 100, 1186 - ts); g.fillStyle = ink;
  g.globalAlpha = 0.8; g.font = '500 30px "IBM Plex Mono", monospace'; if (author) g.fillText(wrap(author, 660)[0], 100, 1212); g.globalAlpha = 1;
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(WORM.replace('var(--feeler)', ink).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="182" height="140" ')); await img.decode(); g.drawImage(img, 800, 1130, 182, 140);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
