// Quillhum café game: drawing library (generated from design/game). Everything is SVG text.
// Shared drawing code for the game screens and characters
const L = '#3b2a25', st = (w = 1.6) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let defs = `<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .18  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="drop" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#3b2a25" flood-opacity=".25"/></filter>
<radialGradient id="cheek"><stop offset="0" stop-color="#ff8fa6" stop-opacity=".75"/><stop offset="1" stop-color="#ff8fa6" stop-opacity="0"/></radialGradient>`;
let gid = 0;
const lin = (a, b, x2 = 0, y2 = 1) => { const id = 'g' + gid++; defs += `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; return `url(#${id})`; };
const rad = (a, b, c) => { const id = 'g' + gid++; defs += `<radialGradient id="${id}" cx=".5" cy=".35"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`; return `url(#${id})`; };
const P = (d, fill, w = 1.6, extra = '') => `<path d="${d}" fill="${fill}" ${st(w)} ${extra}/>`;
const line = (d, c, w = 1.4, o = .7) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
/* ---------- shared face ---------- */
function face(skin, o = {}) {
  if (globalThis.MOOD === 'happy') o = { ...o, eyes: 'happy', mouth: o.mouth === 'grin' ? 'grin' : 'open' };
  if (globalThis.MOOD === 'upset') o = { ...o, eyes: o.eyes === 'happy' ? undefined : o.eyes, mouth: 'frown', upset: 1 };
  const sk = lin(skin[0], skin[1]); let v = '';
  v += P('M-10 52C-10 60-10 66-12 72C-4 76 4 76 12 72C10 66 10 60 10 52Z', sk, 1.3);
  if (o.ears === 'elf') v += P('M-48 0C-60-6-74-22-78-36C-66-30-56-28-50-22ZM48 0C60-6 74-22 78-36C66-30 56-28 50-22Z', sk, 1.5);
  if (o.ears === 'round') v += P('M-50 6C-60 2-62 16-52 20ZM50 6C60 2 62 16 52 20Z', sk, 1.4);
  v += P('M-52 4C-52-34-28-56 0-56C28-56 52-34 52 4C52 36 28 58 0 58C-28 58-52 36-52 4Z', sk, 1.7);
  v += `<ellipse cx="-32" cy="24" rx="13" ry="8" fill="url(#cheek)"/><ellipse cx="32" cy="24" rx="13" ry="8" fill="url(#cheek)"/>`;
  if (o.freckles) v += [[-36, 18], [-30, 22], [-38, 25], [30, 18], [36, 22], [32, 26]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.3" fill="${o.freckles}"/>`).join('');
  else v += line('M-37 22l3-3M-32 23l3-3M-27 22l3-3M27 22l3-3M32 23l3-3M37 22l3-3', '#f07b96', 1.1, .7);
  const iris = o.iris ? rad(...o.iris) : "", lash = o.lash || '#2a1820';
  for (const sx of [-1, 1]) { const ex = sx * 21;
    if (o.eyes === 'happy') v += line(`M${ex - 11} 10C${ex - 6} 0 ${ex + 6} 0 ${ex + 11} 10`, lash, 3.4, 1);
    else if (o.eyes === 'wink' && sx === 1) v += line(`M${ex - 11} 8C${ex - 6} 2 ${ex + 6} 2 ${ex + 11} 8`, lash, 3.4, 1);
    else { const half = o.eyes === 'cool';
      v += `<g transform="translate(${ex} 8)"><path d="M-12 0C-12-10-6-15 0-15C6-15 12-10 12 0C12 10 6 15 0 15C-6 15-12 10-12 0Z" fill="#fffaf6"/><path d="M-10.5 1C-10.5-8-5.5-13 0-13C5.5-13 10.5-8 10.5 1C10.5 10 5.5 14 0 14C-5.5 14-10.5 10-10.5 1Z" fill="${iris}"/>
      <ellipse cy="3" rx="5" ry="6" fill="${o.pupil || '#1d1216'}"/><path d="M${-5 * sx} -6C${-5 * sx} -10 ${-1 * sx} -10 ${-1 * sx} -6C${-1 * sx} -2 ${-5 * sx} -2 ${-5 * sx} -6Z" fill="#fff"/><circle cx="${4 * sx}" cy="7" r="2" fill="#fff" opacity=".9"/>
      ${half ? `<path d="M-13 -2C-8-6 8-6 13-2V-16H-13Z" fill="${sk}"/>` : ''}<path d="${half ? 'M-13 -2C-8 -6 8 -6 13 -2' : 'M-13 -3C-10-14 10-15 13-4'}" fill="none" stroke="${lash}" stroke-width="3.4" stroke-linecap="round"/>${o.lashes !== false ? `<path d="M${13 * sx} ${half ? -2 : -4}C${16 * sx} -6 ${18 * sx} -9 ${18 * sx} -12" fill="none" stroke="${lash}" stroke-width="2" stroke-linecap="round"/>` : ''}</g>`; }
    v += line(`M${sx * 12} ${o.brow || -16}C${sx * 18} ${(o.brow || -16) - 4} ${sx * 26} ${(o.brow || -16) - 4} ${sx * 30} ${o.brow || -16}`, o.browC || lash, 1.9, .75); }
  const M = { smile: 'M-7 30C-3 35 3 35 7 30', grin: 'M-10 28C-6 38 6 38 10 28C4 31-4 31-10 28Z', cat: 'M-6 30C-4 34-1 34 0 31C1 34 4 34 6 30', smirk: 'M-6 32C-1 34 4 33 8 28', frown: 'M-7 34C-3 29 3 29 7 34', open: 'M-6 29C-6 38 6 38 6 29C2 31-2 31-6 29Z' }[o.mouth || 'smile'];
  v += o.mouth === 'grin' || o.mouth === 'open' ? P(M, '#a8364c', 1.5) + (o.mouth === 'grin' ? `<path d="M-6 30.5C-2 32 2 32 6 30.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : '') : line(M, '#7a2034', 1.9, 1);
  if (o.fangs) v += `<path d="M-5 31.5C-4.6 34-4 35.6-3.4 36C-3 34.6-2.8 33-3 31.4M3 31.4C3.4 34 4 35.6 4.6 36C5 34.6 5.2 33 5 31.4" fill="#fff" stroke="${L}" stroke-width=".9"/>`;
  if (o.upset) v += `<path d="M-34 -6C-30 -14-26 -14-24 -10" fill="none" stroke="#3b2a25" stroke-width="0"/><path d="M40 -30C36 -22 36 -16 40 -14C44 -16 44 -22 40 -30Z" fill="#bfe6ef" stroke="#3b2a25" stroke-width="1.2"/>` + line('M-30 -20L-12 -14M30 -20L12 -14', '#2a1820', 2.2, .9);
  return v;
}
const body = (fill, o = {}) => P(o.d || 'M-60 140C-62 104-46 74 0 70C46 74 62 104 60 140Z', fill, 1.7);
const hands = (skin, sleeve, k = .78) => `<g transform="translate(0 74) scale(${k})"><path d="M-46 30C-34 22-26 16-18 12M46 30C34 22 26 16 18 12" fill="none" stroke="${sleeve}" stroke-width="15" stroke-linecap="round"/>${P('M-16 6C-18-4-8-10 0-6C8-10 18-4 16 6C14 16 6 20 0 18C-6 20-14 16-16 6Z', skin, 1.4)}${line('M-6 -4C-7 2-7 8-5 12M0 -6V14M6 -4C7 2 7 8 5 12', '#d9a596', 1.1, .9)}</g>`;
/* ---------- the customers ---------- */
const C = [];
// Lady Noctis, vampire
C.push(['Lady Noctis', 'Vampire romance', '#f6cdd0', () => { const H = lin('#3a2b40', '#140d17'), hair = d => P(d, H, 1.6), col = lin('#e5465f', '#8f1d33', 1, 1);
  let v = hair('M-58 -6C-74 40-70 86-84 118C-90 132-74 142-64 132C-58 150-34 150-30 134C-14 146 14 146 30 134C34 150 58 150 64 132C74 142 90 132 84 118C70 86 74 40 58 -6C40 -40-40 -40-58 -6Z');
  v += P('M-30 72C-50 64-74 40-78 18C-66 30-52 34-44 30C-52 48-44 62-30 72Z', col, 1.5) + P('M30 72C50 64 74 40 78 18C66 30 52 34 44 30C52 48 44 62 30 72Z', col, 1.5);
  v += body(lin('#3b2433', '#1c1119')) + P('M-14 70C-6 76 6 76 14 70C18 78 16 86 10 88C16 94 10 102 0 100C-10 102-16 94-10 88C-16 86-18 78-14 70Z', '#fffaf2', 1.3) + P('M0 100C4 102 6 106 0 112C-6 106-4 102 0 100Z', '#d43a55', 1.1);
  v += face(['#fff4ee', '#f6dcd3'], { iris: ['#d44a5e', '#8f1d33', '#3a0f1a'], mouth: 'cat', fangs: 0 }) + `<path d="M2.5 32.5C3 35 3.6 36.5 4.2 37C4.6 35.6 4.8 34 4.6 32" fill="#fff" stroke="${L}" stroke-width=".9"/>`;
  v += hair('M-50 -12C-60 18-58 52-48 74C-44 82-34 82-36 72C-40 60-38 40-34 26C-34 10-40-4-50-12Z') + hair('M50 -12C60 18 58 52 48 74C44 82 34 82 36 72C40 60 38 40 34 26C34 10 40-4 50-12Z') + hair('M-54 -4C-58-40-30-66 0-66C30-66 58-40 54-4C46-20 30-30 0-30C-30-30-46-20-54-4Z');
  const lock = (x0, x1, tx, ty, b) => P(`M${x0} -40C${x0 - b} -26 ${tx - b} ${ty - 10} ${tx} ${ty}C${tx + b * .4} ${ty - 14} ${x1} -24 ${x1} -40Z`, H, 1.5);
  v += lock(-46, -22, -44, -4, 4) + lock(26, 48, 44, -6, -4) + lock(-30, -4, -22, -10, 3) + lock(6, 32, 24, -12, -3) + lock(-12, 14, 2, -16, 2) + line('M-34 -52C-20 -60 10 -62 30 -52', '#8d7a99', 2.6, .5);
  v += `<path d="M-2 -64C-6 -78 4 -86 12 -80C18 -76 14 -68 8 -70" fill="none" stroke="#221827" stroke-width="4.5" stroke-linecap="round"/>`;
  v += `<g transform="translate(38 -40) rotate(18)">${P('M0 0C-4-6-12-8-16-4C-12-4-12 0-14 2C-10 0-6 2-4 4C-2 2 2 2 4 4C6 2 10 0 14 2C12 0 12-4 16-4C12-8 4-6 0 0Z', '#c4314b', 1.1)}</g>`;
  return v + hands('#fbe3da', '#2c1a26'); }]);
// Don Vincenzo, mafia
C.push(['Don Vincenzo', 'Mafia romance', '#d7e2cf', () => { const H = lin('#3a302c', '#16110f'), suit = lin('#3a3840', '#1f1e24');
  let v = body(suit, { d: 'M-66 140C-66 100-48 72 0 70C48 72 66 100 66 140Z' });
  v += line('M-40 90C-42 110-44 126-46 140M-20 84C-22 104-22 124-22 140M20 84C22 104 22 124 22 140M40 90C42 110 44 126 46 140', '#56545e', 1.2, .8);
  v += P('M-20 72C-10 92-6 110 0 122C6 110 10 92 20 72C10 76-10 76-20 72Z', '#fffaf2', 1.4) + P('M0 80C-5 80-6 86-3 88C-6 100-4 112 0 118C4 112 6 100 3 88C6 86 5 80 0 80Z', '#ff5c9e', 1.2);
  v += P('M-20 72C-30 86-34 100-30 120L-20 100L-10 104C-14 92-18 82-20 72ZM20 72C30 86 34 100 30 120L20 100L10 104C14 92 18 82 20 72Z', '#2a292f', 1.3);
  v += `<g transform="translate(-40 96)">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-4" rx="4" ry="5" fill="#e8476f" ${st(.8)} transform="rotate(${r})"/>`).join('')}<circle r="2.4" fill="#b81d5f"/></g>`;
  v += face(['#e7b48f', '#cf9670'], { iris: ['#8a6a4a', '#4a3020', '#1d1210'], mouth: 'smirk', lash: '#241816', lashes: false, brow: -20 });
  v += P('M-52 -14C-56 0-54 14-48 22C-46 12-44 2-42 -8ZM52 -14C56 0 54 14 48 22C46 12 44 2 42 -8Z', H, 1.3);
  v += P('M-24 30C-18 22-8 22 0 28C8 22 18 22 24 30C20 34 14 32 12 30C8 34 4 32 0 30C-4 32-8 34-12 30C-14 32-20 34-24 30Z', H, 1.3);
  v += P('M-52 -2C-56-34-34-54 0-54C34-54 56-34 52-2C44-14 30-24 14-26C22-18 24-8 22 0C14-14 0-22-20-22C-34-20-46-12-52-2Z', H, 1.6) + line('M-30 -40C-14 -46 10 -46 28 -36', '#6d6460', 2.4, .6);
  v += P('M-74 -32C-40-46 40-46 74-32C78-24 62-20 50-22C30-26-30-26-50-22C-62-20-78-24-74-32Z', '#2f2d34', 1.6) + P('M-44 -34C-46-58-28-74 0-74C28-74 46-58 44-34C24-30-24-30-44-34Z', '#2f2d34', 1.6);
  v += P('M-45 -40C-20-34 20-34 45-40C45-36 45-32 44-30C24-26-24-26-44-30C-45-32-45-36-45-40Z', '#ff5c9e', 1.2) + line('M-30 -66C-14 -72 10 -72 26 -64', '#5c5a64', 2.4, .7);
  return v; }]);
// Princess Bramble, fae
C.push(['Princess Bramble', 'Fae fantasy', '#e6dccd', () => { const H = lin('#ffb3cf', '#f27aa5'), wing = lin('#e8fbff', '#bfe6ef');
  let v = P('M-30 60C-70 10-120 20-108 64C-100 90-60 92-30 76Z', wing, 1.5, 'opacity=".92"') + P('M30 60C70 10 120 20 108 64C100 90 60 92 30 76Z', wing, 1.5, 'opacity=".92"');
  v += P('M-32 86C-64 100-90 128-74 140C-56 146-38 116-30 96ZM32 86C64 100 90 128 74 140C56 146 38 116 30 96Z', wing, 1.3, 'opacity=".9"') + line('M-40 66C-64 50-88 46-100 56M40 66C64 50 88 46 100 56', '#9ccfdc', 1.3, .9);
  v += P('M-60 -4C-76 20-80 48-66 62C-60 72-46 68-48 56C-56 40-52 18-44 4Z', H, 1.6) + P('M60 -4C76 20 80 48 66 62C60 72 46 68 48 56C56 40 52 18 44 4Z', H, 1.6);
  v += body(lin('#c9ddb8', '#8fb07c'), { d: 'M-58 140C-60 104-44 74 0 70C44 74 60 104 58 140C46 132 40 140 28 134C18 142 8 134 0 140C-8 134-18 142-28 134C-40 140-46 132-58 140Z' });
  v += [[-30, 100, -30], [0, 92, 0], [30, 100, 30], [-14, 120, -10], [16, 120, 10]].map(([a, b, r]) => `<g transform="translate(${a} ${b}) rotate(${r})">${P('M0-10C6-6 6 6 0 10C-6 6-6-6 0-10Z', '#6f9a5e', 1)}</g>`).join('');
  v += face(['#fde6d6', '#f4cdb8'], { iris: ['#9be0c8', '#3f9a7e', '#174a3a'], ears: 'elf', mouth: 'open', freckles: '#e59a7a' });
  v += P('M-56 6C-62-34-34-62 0-62C34-62 62-34 56 6C48-10 40-16 30-18C34-8 30 2 26 6C22-8 12-18 0-20C-12-18-22-8-26 6C-30 2-34-8-30-18C-40-16-48-10-56 6Z', H, 1.6);
  v += line('M-36 -46C-20 -56 14 -58 32 -46', '#ffe2ee', 2.6, .8);
  v += [[-40, -46, '#fff'], [-22, -56, '#ffd1e3'], [0, -60, '#fff'], [22, -56, '#ffd1e3'], [40, -46, '#fff']].map(([a, b, c], k) => `<g transform="translate(${a} ${b}) rotate(${k * 30})">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-4.5" rx="4" ry="5.4" fill="${c}" ${st(.8)} transform="rotate(${r})"/>`).join('')}<circle r="2.4" fill="#f2c14e" ${st(.6)}/></g>`).join('');
  v += [[-80, -20], [86, -6], [-92, 30], [74, -40]].map(([a, b]) => `<path transform="translate(${a} ${b})" d="M0-8C1-2 2-1 8 0C2 1 1 2 0 8C-1 2-2 1-8 0C-2-1-1-2 0-8Z" fill="#fff3b0" ${st(.9)}/>`).join('');
  return v + hands('#fde6d6', '#a9c597'); }]);
// Duke Rowan, regency
C.push(['Duke Rowan', 'Regency romance', '#d5e2ee', () => { const H = lin('#7a4a2e', '#3f2416'), coat = lin('#3a4d7a', '#22304f');
  let v = body(coat, { d: 'M-66 140C-66 100-48 72 0 70C48 72 66 100 66 140Z' });
  v += P('M-64 96C-60 86-50 80-40 80C-44 86-46 92-44 98C-52 96-58 96-64 96ZM64 96C60 86 50 80 40 80C44 86 46 92 44 98C52 96 58 96 64 96Z', '#e8c26a', 1.3) + line('M-58 92C-54 88-48 86-44 86M58 92C54 88 48 86 44 86', '#fff1c4', 1.4, .9);
  v += P('M-16 72C-6 80 6 80 16 72C18 82 12 90 6 92C10 100 6 108 0 108C-6 108-10 100-6 92C-12 90-18 82-16 72Z', '#fffaf2', 1.3) + `<circle cx="0" cy="92" r="3.4" fill="#6f9fd0" ${st(1)}/>`;
  v += [[-28, 104], [-28, 122], [28, 104], [28, 122]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.6" fill="#f2c14e" ${st(1.1)}/>`).join('');
  v += face(['#f4d2b6', '#e7b693'], { iris: ['#8cc0e8', '#3d6fa6', '#16304d'], mouth: 'smile', lash: '#2b1a12', lashes: false, ears: 'round' });
  v += P('M-54 4C-60-36-32-62 0-62C34-62 60-36 52 4C46-6 40-12 32-14C30-6 24 0 18 2C20-8 16-16 10-20C4-10-10-2-26 0C-20-6-18-12-18-18C-30-12-44-4-54 4Z', H, 1.6);
  v += P('M48 -4C58 10 60 28 52 44C50 32 46 24 40 18C46 12 48 4 48 -4Z', H, 1.4) + line('M-30 -48C-14 -56 14 -56 30 -46', '#b17b54', 2.6, .7);
  v += P('M8 -60C18 -74 36 -70 34 -58C30 -64 22 -64 18 -58Z', H, 1.3);
  return v; }]);
// Ember, dragon shifter
C.push(['Ember', 'Dragon shifter', '#f6cdd0', () => { const H = lin('#ff6a3d', '#c42a1f'), horn = lin('#fff5e2', '#d9c3a0');
  let v = P('M60 120C96 120 112 96 104 74C118 82 122 104 108 122C94 140 68 140 56 132Z', lin('#e25a3a', '#9e2a1d'), 1.5) + P('M104 74C112 68 118 70 120 78C114 76 110 78 108 82Z', '#ffcf6b', 1.2);
  v += body(lin('#4a3530', '#2a1c19'), { d: 'M-64 140C-64 100-46 72 0 70C46 72 64 100 64 140Z' });
  v += P('M-18 72C-24 90-26 112-26 140M18 72C24 90 26 112 26 140', 'none', 1.4) + P('M-18 72L0 100L18 72C10 76-10 76-18 72Z', '#f4c9a0', 1.3);
  v += [[-40, 110], [40, 110]].map(([a, b]) => `<rect x="${a - 6}" y="${b - 3}" width="12" height="6" rx="2" fill="#b0a7a2" ${st(1)}/>`).join('');
  v += face(['#e9a57c', '#cf855d'], { iris: ['#ffd76a', '#f08a1a', '#7a3a08'], mouth: 'grin', fangs: 1, pupil: '#2a0a06', brow: -18, browC: '#a3271b' });
  v += line('M-44 22C-42 18-38 18-36 22M-40 28C-38 24-34 24-32 28M36 22C38 18 42 18 44 22', '#a85a3a', 1.3, .9);
  v += P('M-30 -50C-44 -72-38-94-22-100C-30-84-24-70-16-62Z', horn, 1.5) + P('M30 -50C44 -72 38 -94 22 -100C30 -84 24 -70 16 -62Z', horn, 1.5) + line('M-32 -76C-28-74-24-74-22-76M32 -76C28 -74 24 -74 22 -76', '#c9b28d', 1.2, .9);
  v += P('M-56 6C-64-26-50-48-36-54C-40-62-34-70-24-68C-20-78-6-80 0-72C8-80 22-76 24-66C36-70 44-60 40-52C54-46 64-26 56 6C50-6 44-12 36-14C38-6 34 2 30 4C28-6 20-14 10-16C8-8 2-2-4 0C-6-8-10-14-18-16C-22-8-28-2-34 0C-32-8-34-12-38-14C-46-12-52-4-56 6Z', H, 1.6);
  v += line('M-24 -48C-10 -56 12 -56 26 -46', '#ffb08a', 2.4, .7);
  return v; }]);
// Mira, bookish heroine
C.push(['Mira', 'Bookish heroine', '#d7e2cf', () => { const H = lin('#4a2e22', '#24140e');
  let v = '';
  for (const [a, b, r] of [[-56, -10, 22], [-62, 16, 20], [-58, 40, 18], [56, -10, 22], [62, 16, 20], [58, 40, 18], [-44, -40, 22], [-18, -58, 22], [12, -60, 22], [40, -44, 22], [-30, 58, 16], [30, 58, 16]]) v += `<circle cx="${a}" cy="${b}" r="${r}" fill="${H}" ${st(1.6)}/>`;
  v += body(lin('#7cb08a', '#4f8250'));
  v += line('M-30 86C-32 104-32 122-30 140M30 86C32 104 32 122 30 140', '#3d6b3a', 1.4, .8) + [100, 116, 132].map(b => `<circle cx="-24" cy="${b}" r="3" fill="#fffaf2" ${st(.9)}/>`).join('');
  v += face(['#b07a56', '#91603f'], { iris: ['#c58b55', '#6b3a18', '#2a1408'], mouth: 'smile', lash: '#1d1210' });
  v += `<g fill="none" ${st(2.2)}><path d="M-34 8C-34-4-8-4-8 8C-8 20-34 20-34 8ZM8 8C8-4 34-4 34 8C34 20 8 20 8 8Z" fill="#fff" fill-opacity=".18"/><path d="M-8 6C-4 2 4 2 8 6"/></g>` + line('M-28 0C-24 -2-20 -2-18 0M14 0C18 -2 22 -2 24 0', '#fff', 2, .8);
  v += P('M-48 -10C-50-40-28-58 0-58C28-58 50-40 48-10C40-24 26-32 12-30C6-36-6-36-12-30C-26-32-40-24-48-10Z', H, 1.6);
  v += P('M-46 -24C-30-40 30-40 46-24C46-20 46-16 44-14C28-30-28-30-44-14C-46-16-46-20-46-24Z', '#f2c14e', 1.3) + P('M38 -28C48-40 60-34 54-24C52-30 46-30 40-24Z', '#f2c14e', 1.2);
  v += `<g transform="translate(0 112) rotate(-6)">${P('M-34-22H30C34-22 36-20 36-16V20C36 24 34 26 30 26H-34Z', '#b52a45', 1.5)}${P('M-34-22C-38-22-40-18-40-14V22C-40 26-38 28-34 26V-22Z', '#8f1d33', 1.3)}<rect x="-24" y="-12" width="46" height="8" rx="2" fill="#f2c14e"/><path d="M-20 6H18M-20 14H10" stroke="#f2c14e" stroke-width="2" stroke-linecap="round"/></g>`;
  v += `<g transform="translate(0 104)">${P('M-44 -2C-38-10-28-10-24 0C-28 8-38 10-44-2ZM44 -2C38-10 28-10 24 0C28 8 38 10 44-2Z', '#a7714e', 1.3)}</g>`;
  return v; }]);
// Sunny, golden retriever hero
C.push(['Sunny', 'Golden retriever hero', '#e6dccd', () => { const H = lin('#ffd57a', '#e2a63a');
  let v = body(lin('#ffd36b', '#efa83e'), { d: 'M-64 140C-64 100-46 72 0 70C46 72 64 100 64 140Z' });
  v += line('M-40 92C-44 108-46 124-46 140M40 92C44 108 46 124 46 140', '#d18b2a', 1.4, .8) + P('M-22 72C-10 82 10 82 22 72C22 80 14 86 0 86C-14 86-22 80-22 72Z', '#fffaf2', 1.3);
  v += `<g transform="translate(0 112)">${P('M0 8C-10 0-14-8-8-12C-4-14 0-10 0-8C0-10 4-14 8-12C14-8 10 0 0 8Z', '#ff5c9e', 1.2)}</g>`;
  v += face(['#ffe1c4', '#f3c29c'], { eyes: 'happy', mouth: 'grin', lash: '#5a3416', brow: -20, browC: '#c98a2a' });
  v += P('M-58 -6C-70 6-72 26-62 40C-58 28-52 18-48 12Z', H, 1.5) + P('M58 -6C70 6 72 26 62 40C58 28 52 18 48 12Z', H, 1.5);
  v += P('M-56 4C-64-30-40-62 0-62C40-62 64-30 56 4C50-8 44-12 36-12C40-4 38 4 34 8C30-4 22-12 12-14C14-6 12 2 8 6C4-6-6-14-18-14C-16-6-18 0-22 4C-26-4-32-10-40-10C-48-8-52-2-56 4Z', H, 1.6);
  v += P('M-6 -60C-12 -76 2 -84 8 -74C12 -82 24 -78 20 -66C16 -70 10 -70 6 -64Z', H, 1.3) + line('M-34 -44C-18 -54 16 -54 34 -42', '#fff0c4', 2.6, .8);
  return v; }]);
// The Critic, raven
C.push(['The Critic', 'Food critic, boss', '#d5e2ee', () => { const F = lin('#4a465a', '#24212e');
  let v = P('M-62 140C-66 96-50 60 0 56C50 60 66 96 62 140Z', F, 1.7) + P('M-62 104C-80 96-88 76-80 64C-70 78-62 82-54 84Z', F, 1.5) + P('M62 104C80 96 88 76 80 64C70 78 62 82 54 84Z', F, 1.5);
  v += P('M-30 70C-18 82 18 82 30 70C30 100 16 120 0 124C-16 120-30 100-30 70Z', '#5d5870', 1.3) + line('M-14 96C-6 100 6 100 14 96M-10 108C-4 111 4 111 10 108', '#77718a', 1.3, .9);
  v += P('M-16 66C-10 72-4 72 0 68C4 72 10 72 16 66C16 76 6 78 0 72C-6 78-16 76-16 66Z', '#3c7a55', 1.2);
  v += P('M-54 4C-54-36-28-60 0-60C28-60 54-36 54 4C54 40 28 62 0 62C-28 62-54 40-54 4Z', F, 1.7);
  v += P('M-10 -58C-18-76-8-86 2-80C2-90 16-90 16-78C24-82 30-74 22-64Z', F, 1.4);
  for (const sx of [-1, 1]) { const ex = sx * 20; v += `<g transform="translate(${ex} 2)"><path d="M-12 0C-12-10-6-14 0-14C6-14 12-10 12 0C12 10 6 14 0 14C-6 14-12 10-12 0Z" fill="#fffaf6" ${st(1.2)}/><ellipse cy="2" rx="6" ry="7" fill="#1d1216"/><circle cx="${-2 * sx}" cy="-2" r="2.4" fill="#fff"/><path d="M-12 -6C-6-12 6-12 12-6" fill="none" stroke="#14111a" stroke-width="3.2" stroke-linecap="round"/></g>`; }
  v += line('M8 -16C16 -22 26 -22 34 -18M-8 -16C-16 -20-26 -20-34 -16', '#14111a', 2.6, 1);
  v += `<circle cx="20" cy="2" r="16" fill="#fff" fill-opacity=".15" ${st(2)}/>` + line('M36 4C44 20 42 40 36 56', '#e8c26a', 1.6, 1);
  v += P('M-14 16C-8 12 8 12 14 16C10 28 4 34 0 36C-4 34-10 28-14 16Z', lin('#ffd57a', '#e2a63a'), 1.5) + line('M-14 16C-6 22 6 22 14 16', '#b47a12', 1.2, .9);
  v += `<ellipse cx="-34" cy="24" rx="10" ry="6" fill="url(#cheek)" opacity=".6"/><ellipse cx="34" cy="24" rx="10" ry="6" fill="url(#cheek)" opacity=".6"/>`;
  v += `<g transform="translate(-44 110) rotate(-10)">${P('M-18-22H18V22H-18Z', '#fffaf2', 1.4)}<path d="M-12-12H12M-12-4H10M-12 4H12M-12 12H6" stroke="#b9ab98" stroke-width="1.6" stroke-linecap="round"/>${P('M-20-24H20V-18H-20Z', '#b52a45', 1.2)}</g>`;
  return v; }]);
// Quill, the chef
C.push(['Quill', 'Chef of the café', '#f6cdd0', () => { const g = (a, b) => lin(a, b), feel = line('M-34 -44C-56 -56-62 -78-50 -88M40 -44C62 -56 68 -78 56 -88', '#3b2a25', 2.2, 1) + `<circle cx="-50" cy="-90" r="6" fill="#ff5c9e" ${st(1.2)}/><circle cx="56" cy="-90" r="6" fill="#ff5c9e" ${st(1.2)}/>`;
  let v = feel + `<g transform="translate(22 -26)">${P('M-70 96C-84 96-90 112-80 122C-70 132-54 126-52 114C-52 104-60 96-70 96Z', g('#5f9c76', '#3c7a55'), 1.7) + P('M-44 80C-62 80-70 100-60 116C-50 130-28 128-22 110C-18 94-28 80-44 80Z', g('#7fb592', '#5f9c76'), 1.7)}</g>`;
  v += P('M-48 20C-52-22-26-48 4-48C34-48 58-24 54 18C52 58 30 82 2 82C-28 82-46 56-48 20Z', g('#a8d6b6', '#7fb592'), 1.8) + line('M-30 -30C-20 -38-6 -42 6 -42', '#d6f0dc', 3, .7);
  v += `<g transform="translate(2 70)">${P('M0 0C-6-8-18-10-18 0C-18 10-6 8 0 0C6 8 18 10 18 0C18-10 6-8 0 0Z', '#ff5c9e', 1.4)}<circle r="4" fill="#ff5c9e" ${st(1.2)}/></g>`;
  
  v += P('M-30 -46C-40 -54-38 -72-24 -74C-22 -90 2 -94 8 -80C16 -94 40 -88 36 -72C50 -70 50 -52 38 -46C20 -40-14 -40-30 -46Z', '#fffaf2', 1.6) + P('M-30 -46C-12 -40 20 -40 38 -46V-34C20 -28-12 -28-30 -34Z', '#fffaf2', 1.5) + line('M-24 -58C-20 -62-14 -64-8 -62M10 -70C14 -74 20 -74 24 -70', '#e2d4c2', 1.4, 1);
  v += face(['#a8d6b6', '#8fc8a2'], { iris: ['#5a4a3a', '#2a1c14', '#120a06'], mouth: 'cat', brow: -18 }).replace(/M-10 52C-10 60-10 66-12 72C-4 76 4 76 12 72C10 66 10 60 10 52Z/, 'M0 0').replace(/M-52 4C-52-34-28-56 0-56C28-56 52-34 52 4C52 36 28 58 0 58C-28 58-52 36-52 4Z/, 'M0 0');
  return v; }]);

const CH = Object.fromEntries(C.map(c => [c[0], c]));

defs += `
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .32" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .13  0 0 0 0 .06  0 0 0 .9 -.25"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter><filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
<linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#a8742a"/><stop offset=".45" stop-color="#f6d27a"/><stop offset="1" stop-color="#9a6a22"/></linearGradient>
<linearGradient id="copper" x1="0" x2="1"><stop offset="0" stop-color="#8a4a2a"/><stop offset=".4" stop-color="#e09a6a"/><stop offset=".7" stop-color="#b8693e"/><stop offset="1" stop-color="#7a3e22"/></linearGradient>
<radialGradient id="oil" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe8a0"/><stop offset=".6" stop-color="#e8b04a"/><stop offset="1" stop-color="#b9781f"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#3b2a25" stop-opacity="0"/><stop offset="1" stop-color="#3b2a25" stop-opacity=".32"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
<linearGradient id="ticketG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e6cf"/></linearGradient>
<linearGradient id="porcelain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#e9dfd0"/></linearGradient>
<linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#e6f4f8" stop-opacity=".9"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#cfe6ee" stop-opacity=".9"/></linearGradient>
<pattern id="gingham" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#fbe6e6"/><rect width="12" height="24" fill="#f4b9c2" opacity=".55"/><rect width="24" height="12" fill="#f4b9c2" opacity=".55"/></pattern>
<pattern id="tiles" width="32" height="24" patternUnits="userSpaceOnUse"><rect width="32" height="24" fill="#dfe9d8"/><rect x="1" y="1" width="30" height="10" rx="2" fill="#e9f1e3" stroke="#bccbb4" stroke-width="1"/><rect x="-15" y="13" width="30" height="10" rx="2" fill="#e9f1e3" stroke="#bccbb4" stroke-width="1"/><rect x="17" y="13" width="30" height="10" rx="2" fill="#e9f1e3" stroke="#bccbb4" stroke-width="1"/></pattern>
<pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".9" fill="#d9cbb4"/></pattern>`;
const GL = { rose: ['#f8b3cc', '#ff5c9e', '#c23a72'], choc: ['#8a5038', '#5a2e1e', '#3a1a10'], red: ['#e2506a', '#b52a45', '#7e1830'], matcha: ['#c4e0a6', '#8fbf72', '#5e8f48'], gold: ['#ffe08a', '#f2c14e', '#c48a1e'] };
const glazeG = {}; for (const [k, [a, b, c]] of Object.entries(GL)) glazeG[k] = rad(a, b, c);
const doughG = [rad('#fbecd0', '#f1d6a8', '#dcb67e'), rad('#f6d095', '#e6ad5e', '#c98a3c'), rad('#f0bf7a', '#d48d43', '#a9662c'), rad('#b07a48', '#7d4a24', '#4a2810')];
/* a donut with soft shading: fry 0 raw .. 2 golden .. 3 burnt */
function donut(x, y, r, o = {}) {
  let v = `<g transform="translate(${x} ${y})"><ellipse cy="${r * .18}" rx="${r * 1.02}" ry="${r * .9}" fill="#3b2a25" opacity=".18" filter="url(#blur2)"/>`;
  const hole = `M${r * .32} 0a${r * .32} ${r * .32} 0 1 0 ${-r * .64} 0a${r * .32} ${r * .32} 0 1 0 ${r * .64} 0z`;
  v += `<path fill-rule="evenodd" d="M${r} 0a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0z${hole}" fill="${doughG[o.fry ?? 2]}" ${st(1.6)}/>`;
  if ((o.fry ?? 2) === 3) v += `<path fill-rule="evenodd" d="M${r * .9} 0a${r * .9} ${r * .9} 0 1 0 ${-1.8 * r} 0a${r * .9} ${r * .9} 0 1 0 ${1.8 * r} 0z${hole}" fill="#2a1408" opacity=".25"/>`;
  if (o.glaze) { const n = 26, pts = Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, q = r * (.86 + (k % 3 === 0 ? .1 : k % 2 ? -.04 : .02)); return [Math.cos(a) * q, Math.sin(a) * q]; });
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let k = 0; k < n; k++) { const p = pts[k], q = pts[(k + 1) % n]; d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }
    v += `<path fill-rule="evenodd" d="${d}Z M${r * .4} 0a${r * .4} ${r * .4} 0 1 0 ${-r * .8} 0a${r * .4} ${r * .4} 0 1 0 ${r * .8} 0z" fill="${glazeG[o.glaze]}" ${st(1.3)}/>`;
    v += `<path d="M${-r * .62} ${-r * .38}C${-r * .5} ${-r * .62} ${-r * .2} ${-r * .74} ${r * .06} ${-r * .72}" fill="none" stroke="#fff" stroke-width="${r * .08}" stroke-linecap="round" opacity=".6"/><circle cx="${r * .42}" cy="${-r * .52}" r="${r * .05}" fill="#fff" opacity=".7"/>`; }
  else v += `<path d="M${-r * .7} ${-r * .3}C${-r * .6} ${-r * .6} ${-r * .3} ${-r * .78} 0 ${-r * .78}" fill="none" stroke="#fff6e0" stroke-width="${r * .07}" stroke-linecap="round" opacity=".55"/>`;
  if (o.drizzle) v += `<path d="M${-r * .78} ${-r * .1}C${-r * .6} ${-r * .6} ${-r * .45} ${r * .5} ${-r * .2} ${-r * .05}S${r * .1} ${-r * .62} ${r * .3} ${-r * .1} ${r * .62} ${r * .4} ${r * .76} ${-r * .2}" fill="none" stroke="#fff6e0" stroke-width="${r * .11}" stroke-linecap="round"/><path d="M${-r * .78} ${-r * .1}C${-r * .6} ${-r * .6} ${-r * .45} ${r * .5} ${-r * .2} ${-r * .05}S${r * .1} ${-r * .62} ${r * .3} ${-r * .1} ${r * .62} ${r * .4} ${r * .76} ${-r * .2}" fill="none" stroke="#e8d6b4" stroke-width="${r * .03}" stroke-linecap="round" transform="translate(0 ${r * .04})" opacity=".8"/>`;
  if (o.petals) for (let k = 0; k < 7; k++) { const a = k * .9 + .4, d = r * (.58 + (k % 2) * .16); v += `<path d="M0 0C${r * .06} -${r * .12} ${r * .22} -${r * .12} ${r * .22} 0S${r * .06} ${r * .12} 0 0Z" fill="#e8476f" stroke="${L}" stroke-width=".8" transform="translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${k * 51})"/>`; }
  if (o.sprinkles) for (let k = 0; k < 24; k++) { const a = k * 2.4, d = r * (.5 + (k * 37 % 36) / 100); v += `<rect x="${-r * .07}" y="${-r * .025}" width="${r * .14}" height="${r * .05}" rx="${r * .025}" fill="${['#ff5c9e', '#fff6e0', '#8fbf72', '#f2c14e', '#6f9fd0'][k % 5]}" transform="translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${k * 47})"/>`; }
  return v + '</g>';
}
const leaf = (x, y, a, k = 1, c = '#5e8f5a') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0C4-8 14-10 18-4C14 4 6 6 0 0Z" fill="${c}" ${st(1)}/><path d="M2 0C8-2 12-3 16-4" fill="none" stroke="#2f5a34" stroke-width=".9"/></g>`;
const vine = (pts, k = 1) => pts.map(([x, y, a], i) => leaf(x, y, a, k, i % 2 ? '#6fa063' : '#4f8250')).join('');
const sparkle = (x, y, k = 1, c = '#fff3b0') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-8C1-2 2-1 8 0C2 1 1 2 0 8C-1 2-2 1-8 0C-2-1-1-2 0-8Z" fill="${c}" ${st(.9)}/>`;
const heart = (x, y, k = 1, c = '#ff5c9e') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 6C-10-2-12-10-6-12C-3-13 0-10 0-8C0-10 3-13 6-12C12-10 10-2 0 6Z" fill="${c}" ${st(1.2)}/>`;
const coin = (x, y, r = 11) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#brass)" ${st(1.3)}/><circle r="${r * .66}" fill="none" stroke="#c48a1e" stroke-width="1.4"/><path d="M${-r * .25} ${-r * .3}C${-r * .1} ${-r * .45} ${r * .2} ${-r * .4} ${r * .2} ${-r * .15}" stroke="#fff6d0" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
const star = (x, y, r, on = true) => `<path transform="translate(${x} ${y})" d="${Array.from({ length: 10 }, (_, k) => { const t = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .48 : r; return `${k ? 'L' : 'M'}${(Math.cos(t) * q).toFixed(1)} ${(Math.sin(t) * q).toFixed(1)}`; }).join('')}Z" fill="${on ? 'url(#brass)' : '#e9dcc7'}" ${st(1.4)} stroke-linejoin="round"/>`;
const ch = (name, x, y, k, mood) => { globalThis.MOOD = mood; const s = `<g transform="translate(${x} ${y}) scale(${k})">${CH[name][3]()}</g>`; globalThis.MOOD = ''; return s; };

/* ---------- small item drawings for the shop ---------- */
const pot = (c = '#d98a5f') => P('M-18 6H18L14 30C13 34 10 36 6 36H-6C-10 36-13 34-14 30Z', c, 1.4) + P('M-21 0H21V8H-21Z', c, 1.3) + '<path d="M-12 14H12" stroke="#fff" stroke-width="2" opacity=".4"/>';
const ITEMS = {
  monstera: () => pot('#e8d7c3') + [[-14, -14, -40, 1.3], [12, -20, 30, 1.4], [0, -30, -5, 1.5], [-22, -2, -70, 1.1], [22, -6, 60, 1.1]].map(([x, y, a, k]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${P('M0 10C-14 4-14-16 0-20C14-16 14 4 0 10Z', '#4f8250', 1.2)}<path d="M0 10V-18M0-6L-8-10M0-6L8-10M0 2L-8-2M0 2L8-2" stroke="#2f5a34" stroke-width="1.1" fill="none"/></g>`).join(''),
  ivy: () => `<path d="M0-40V6" stroke="#9b6a43" stroke-width="1.6"/>${P('M-16 -4H16L12 18C11 22 8 24 4 24H-4C-8 24-11 22-12 18Z', '#f4ede2', 1.4)}<path d="M-14 4H14" stroke="#ff9fb3" stroke-width="2.4"/>` + vine([[-14, 16, 100], [-18, 26, 120], [-16, 36, 80], [14, 16, 80], [18, 28, 60], [12, 40, 100], [0, 24, 90]], 1),
  cactus: () => [-16, 0, 16].map((x, k) => `<g transform="translate(${x} 0)">${P('M-9 10H9L7 26C7 28 5 30 3 30H-3C-5 30-7 28-7 26Z', ['#6f9fd0', '#ff9fb3', '#f2c14e'][k], 1.2)}${P(k === 1 ? 'M-6 10C-8-10-4-26 0-26C4-26 8-10 6 10Z' : 'M-6 10C-8-2-4-12 0-12C4-12 8-2 6 10Z', '#6fa063', 1.2)}${k === 1 ? `<circle cy="-26" r="3.4" fill="#ff5c9e" ${st(.9)}/>` : ''}</g>`).join(''),
  mushrooms: () => `<ellipse cx="0" cy="30" rx="26" ry="6" fill="#6fa063" ${st(1.2)}/>` + [[-12, 0, 1], [10, 8, .8], [0, -10, .6]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-6" r="22" fill="#bfe6ef" opacity=".35"/>${P('M-5 0H5V26H-5Z', '#fffaf2', 1.3)}${P('M-20 2C-20-18 20-18 20 2C10 6-10 6-20 2Z', '#8ad8e8', 1.4)}<circle cx="-8" cy="-6" r="2.6" fill="#fff"/><circle cx="6" cy="-9" r="2" fill="#fff"/></g>`).join(''),
  lamp: () => `<path d="M0-40V-10" stroke="#3b2a25" stroke-width="1.4"/><circle cy="6" r="22" fill="url(#glow)"/>${P('M-22 6C-20-6-12-12 0-12C12-12 20-6 22 6Z', 'url(#brass)', 1.5)}<ellipse cy="8" rx="8" ry="4" fill="#fff6d0"/>`,
  clock: () => `${P('M-14-36H14V30H-14Z', '#9b6a43', 1.5)}<circle cy="-18" r="11" fill="#fffaf2" ${st(1.3)}/><path d="M0-18V-25M0-18L5-15" stroke="#3b2a25" stroke-width="1.5" stroke-linecap="round"/>${P('M-6 0H6V22H-6Z', '#7a4e2e', 1.1)}<circle cy="16" r="4.5" fill="url(#brass)" ${st(1)}/>`,
  cat: () => `${P('M-26 24C-30 6-14-6 4-6C22-6 30 8 28 24Z', '#3b3540', 1.6)}${P('M-24 6C-30-14-14-20-6-12L-2-22L4-10C10-10 12 0 6 8C-4 14-18 14-24 6Z', '#3b3540', 1.5)}${line('M-18 2C-16 0-14 0-12 2M-6 2C-4 0-2 0 0 2', '#f2c14e', 2, 1)}<path d="M28 18C40 16 42 6 36 2" fill="none" stroke="#3b3540" stroke-width="5" stroke-linecap="round"/>`,
  gramophone: () => `${P('M-18 12H18V30H-18Z', '#7a4e2e', 1.4)}<path d="M4 12C4 0 0-10-4-14" stroke="url(#brass)" stroke-width="4" fill="none"/>${P('M-4-14C-24-20-34-40-24-44C-10-42 4-30 6-14Z', 'url(#brass)', 1.4)}<ellipse cx="0" cy="12" rx="14" ry="3" fill="#1d1216"/>`,
  plates: () => [[-14, 10], [10, 4]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="22" ry="10" fill="url(#porcelain)" ${st(1.3)}/><ellipse rx="22" ry="10" fill="none" stroke="#e8c26a" stroke-width="2.4" transform="scale(.86)"/><ellipse rx="12" ry="5" fill="none" stroke="#e2d6c4"/></g>`).join('') + `<g transform="translate(-30 -16) rotate(-20)">${P('M0-20C4-20 5-14 2-10V18H-2V-10C-5-14-4-20 0-20Z', '#f2c9cf', 1.2)}</g><g transform="translate(32 -16) rotate(18)"><path d="M0-20V18" stroke="#3b2a25" stroke-width="4.6" stroke-linecap="round"/><path d="M0-20V18" stroke="#f2c9cf" stroke-width="2.4" stroke-linecap="round"/><path d="M-5-20V-10M0-20V-10M5-20V-10M-5-10C-5-6 5-6 5-10" fill="none" stroke="#3b2a25" stroke-width="1.2"/></g>`,
  teacup: () => `${P('M-26 18C-26 22 26 22 26 18C26 14-26 14-26 18Z', 'url(#porcelain)', 1.3)}${P('M-16-6H16C16 10 8 16 0 16C-8 16-16 10-16-6Z', 'url(#porcelain)', 1.4)}<path d="M16-2C26-2 26 10 14 10" fill="none" ${st(2.2)}/>${[[-8, 4], [6, 6]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.5)">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-5" rx="4" ry="5" fill="#ff7fa8" transform="rotate(${r})"/>`).join('')}</g>`).join('')}<path d="M-6-14C-8-20-2-22-4-28M4-14C2-20 8-22 6-28" fill="none" stroke="#b9ab98" stroke-width="1.4" opacity=".7"/>`,
  fairylights: () => `<path d="M-40-20C-20 0 20 0 40-20" fill="none" stroke="#3b2a25" stroke-width="1.2"/>${[-30, -15, 0, 15, 30].map((x, k) => { const y = -20 + 20 * (1 - (x / 40) ** 2) * .95; return `<circle cx="${x}" cy="${y + 8}" r="9" fill="url(#glow)"/><ellipse cx="${x}" cy="${y + 6}" rx="3.4" ry="4.6" fill="${['#ffe08a', '#ff9fb3', '#bfe6ef'][k % 3]}" ${st(.9)}/>`; }).join('')}<path d="M-40 6C-20 26 20 26 40 6" fill="none" stroke="#3b2a25" stroke-width="1.2"/>${[-24, -8, 8, 24].map((x, k) => `<circle cx="${x}" cy="${6 + 20 * (1 - (x / 40) ** 2) * .95 + 8}" r="9" fill="url(#glow)"/><ellipse cx="${x}" cy="${6 + 20 * (1 - (x / 40) ** 2) * .95 + 6}" rx="3.4" ry="4.6" fill="${['#ffe08a', '#bfe6ef', '#ff9fb3'][k % 3]}" ${st(.9)}/>`).join('')}`,
};
/* ---------- detailed shop items ---------- */
const terra = lin('#f0a77a', '#b8653c', 1, 0), terraD = lin('#d98a5f', '#9a4e2c', 1, 0), glazeBlue = lin('#9cc7e8', '#4f86b8', 1, 0), glazePink = lin('#ffc2d4', '#e57a9c', 1, 0), glazeYel = lin('#ffe39a', '#e2a63a', 1, 0), cream = lin('#fffaf0', '#e8dcc6', 1, 0);
const leafG = lin('#7fbf6e', '#3f7a45', 0, 1), leafG2 = lin('#9fd18a', '#4f8a4e', 0, 1), leafDark = lin('#5e9a55', '#2f5f36', 0, 1);
const shadowE = (y, rx) => `<ellipse cy="${y}" rx="${rx}" ry="${rx * .18}" fill="#3b2a25" opacity=".22" filter="url(#blur2)"/>`;
const potT = (w = 22, h = 28, y = 8, fill = terra, band = '') => { const t = -w, b = w * .74;
  return shadowE(y + h + 2, w * 1.05) + P(`M${t} ${y}H${w}L${b} ${y + h - 4}C${b - 1} ${y + h} ${b - 4} ${y + h + 2} ${b - 8} ${y + h + 2}H${-b + 8}C${-b + 4} ${y + h + 2} ${-b + 1} ${y + h} ${-b} ${y + h - 4}Z`, fill, 1.5)
    + `<path d="M${-w * .62} ${y + 6}L${-w * .5} ${y + h - 4}" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>` + band
    + P(`M${-w - 4} ${y - 8}H${w + 4}C${w + 6} ${y - 8} ${w + 6} ${y + 2} ${w + 4} ${y + 2}H${-w - 4}C${-w - 6} ${y + 2} ${-w - 6} ${y - 8} ${-w - 4} ${y - 8}Z`, fill, 1.4)
    + `<path d="M${-w} ${y - 5}H${w - 4}" stroke="#fff" stroke-width="1.8" opacity=".45" stroke-linecap="round"/>`
    + `<ellipse cy="${y - 8}" rx="${w + 1}" ry="3.6" fill="#5a3a26" ${st(1)}/><circle cx="${-w * .3}" cy="${y - 8.5}" r="1" fill="#8a6446"/><circle cx="${w * .35}" cy="${y - 7.6}" r="1.2" fill="#8a6446"/>`; };
const monLeaf = (k = 1, g = leafG) => `<g transform="scale(${k})"><path fill-rule="evenodd" d="M0 0C-4-8-22-10-26-26C-28-36-20-46-8-48C-2-49 2-46 4-42C8-48 18-48 22-40C28-28 20-10 0 0Z M-17-30C-15-32-12-30-14-27C-15-25-18-27-17-30Z M-13-18C-11-20-7-19-8-16C-9-13-13-15-13-18Z M12-30C14-32 17-30 15-27C14-25 11-27 12-30Z M8-18C10-20 14-19 13-16C12-13 8-15 8-18Z" fill="${g}" ${st(1.3)}/>
  <path d="M0 0C0-14 2-30 4-42M1-12L-14-22M2-22L-16-36M2-14L14-24M3-26L16-36" fill="none" stroke="#2f5a34" stroke-width="1" stroke-linecap="round" opacity=".75"/><path d="M-20-34C-16-42-8-44-4-44" fill="none" stroke="#e8f6d8" stroke-width="2" stroke-linecap="round" opacity=".55"/></g>`;
const hLeaf = (x, y, a, k = 1, g = leafG2) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0C-3-3-8-3-8 2C-8 7-2 10 0 13C2 10 8 7 8 2C8-3 3-3 0 0Z" fill="${g}" ${st(.9)}/><path d="M0 1V11" stroke="#2f5a34" stroke-width=".7"/><path d="M-5 2C-4 0-3 0-2 1" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></g>`;
Object.assign(ITEMS, {
  monstera: () => '<g transform="translate(0 8) scale(.8)">' + potT(20, 26, 10, terra, `<path d="M-17 18H17" stroke="#fff3e0" stroke-width="3"/>${[-12, -4, 4, 12].map(x => `<path transform="translate(${x} 24)" d="M0 3C-4 0-4-3-2-3.6C-1-4 0-3 0-2.4C0-3 1-4 2-3.6C4-3 4 0 0 3Z" fill="#fff3e0"/>`).join('')}`)
    + `<path d="M0 2C-2-10-6-20-14-26M0 2C2-12 6-24 16-32M0 2C0-14 0-26-2-40M0 2C-6-6-16-10-26-10" fill="none" stroke="#4f7a3e" stroke-width="2.4" stroke-linecap="round"/>`
    + `<g transform="translate(-14 -24) rotate(-40)">${monLeaf(.62, leafDark)}</g><g transform="translate(-26 -10) rotate(-82)">${monLeaf(.5, leafG)}</g><g transform="translate(16 -32) rotate(34)">${monLeaf(.66, leafG)}</g><g transform="translate(-2 -38) rotate(-4)">${monLeaf(.6, leafG2)}</g></g>`,
  ivy: () => { let v = '<g transform="translate(0 -2) scale(.84)">' + `<path d="M0-46V-38" stroke="#9b6a43" stroke-width="2"/><circle cy="-48" r="3" fill="none" stroke="url(#brass)" stroke-width="2"/>`;
    v += [-1, 1].map(s => `<path d="M0-38C${s * 6}-26 ${s * 14}-14 ${s * 18}-2" fill="none" stroke="#e8d4b0" stroke-width="2.2"/><path d="M0-38C${s * 6}-26 ${s * 14}-14 ${s * 18}-2" fill="none" stroke="#b9996a" stroke-width="2.2" stroke-dasharray="1.4 2.2"/>`).join('') + `<path d="M0-38V-2" fill="none" stroke="#e8d4b0" stroke-width="2.2"/><path d="M0-38V-2" fill="none" stroke="#b9996a" stroke-width="2.2" stroke-dasharray="1.4 2.2"/>`;
    v += [[-9, -22], [9, -22], [0, -24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2" fill="#e8d4b0" ${st(.7)}/>`).join('');
    const vines = [[-16, 6, -30, 22, -26, 44], [-6, 14, -10, 30, -10, 46], [8, 14, 14, 30, 10, 42], [16, 6, 30, 18, 30, 36]];
    vines.forEach(([x0, y0, x1, y1, x2, y2], k) => { v += `<path d="M${x0} ${y0}C${x1} ${y1} ${x2 - 6} ${y2 - 10} ${x2} ${y2}" fill="none" stroke="#4f7a3e" stroke-width="1.4"/>`;
      for (let j = 2; j <= 5; j++) { const t = j / 5.2, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2; v += hLeaf(x, y, (j % 2 ? -30 : 30) + k * 5, .78 + j * .06, j % 2 ? leafG2 : leafG); } });
    v += '';
    v += P('M-20-4H20C20 12 12 20 0 20C-12 20-20 12-20-4Z', glazePink, 1.5) + `<path d="M-20-4C-14 2-8-2-4 4C0 10 6 0 10 4C14 8 18 2 20-4Z" fill="#fffaf2" ${st(1)}/><path d="M-14 8C-12 13-8 16-4 17" stroke="#fff" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/><ellipse cy="-4" rx="20" ry="3" fill="#5a3a26" ${st(1)}/>`;
    return v + '</g>'; },
  cactus: () => { let v = shadowE(36, 46) + `<path d="M-44 34C-30 30 30 30 44 34" fill="none"/>`;
    const pots = [[-24, glazeBlue, 'w'], [0, glazePink, 'd'], [24, glazeYel, 's']];
    const plants = [
      `<path d="M-8 4C-10-12-6-22 0-22C6-22 10-12 8 4Z" fill="${leafG}" ${st(1.3)}/><path d="M-3 2C-4-10-2-18 0-20M3 2C4-10 2-18 0-20" stroke="#2f5a34" stroke-width=".9" fill="none"/><path d="M-8-6C-14-8-16-16-12-20C-10-16-8-14-6-12Z" fill="${leafG}" ${st(1.1)}/>`,
      `<path d="M-9 4C-12-20-6-38 0-38C6-38 12-20 9 4Z" fill="${leafG2}" ${st(1.3)}/><path d="M-4 2C-5-16-3-30 0-36M4 2C5-16 3-30 0-36" stroke="#2f5a34" stroke-width=".9" fill="none"/><path d="M-6-28C-4-34-2-36 0-37" stroke="#e8f6d8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`
        + `<g transform="translate(0 -40)">${[0, 60, 120, 180, 240, 300].map(r => `<ellipse cy="-4.5" rx="3" ry="5" fill="#ff7fa8" ${st(.8)} transform="rotate(${r})"/>`).join('')}<circle r="2.4" fill="#f2c14e" ${st(.7)}/></g>`,
      `<ellipse cy="-6" rx="11" ry="11" fill="${leafDark}" ${st(1.3)}/><path d="M-6-14C-8-8-8-2-6 2M0-17V4M6-14C8-8 8-2 6 2" stroke="#9fd18a" stroke-width=".9" fill="none"/><ellipse cx="-4" cy="-12" rx="3" ry="2" fill="#fff" opacity=".35"/>`];
    pots.forEach(([x, g, p], k) => { const sp = Array.from({ length: 10 }, (_, j) => `<circle cx="${-7 + (j * 37) % 14}" cy="${-4 - (j * 23) % (k === 1 ? 32 : 16)}" r=".7" fill="#fffaf2"/>`).join('');
      v += `<g transform="translate(${x} 6)">${plants[k]}${sp}${P('M-11 4H11L9 24C9 27 7 28 4 28H-4C-7 28-9 27-9 24Z', g, 1.3)}${P('M-12 1H12V6H-12Z', g, 1.2)}`
        + (p === 'w' ? '<path d="M-9 14C-6 11-3 17 0 14S6 11 9 14" stroke="#fffaf2" stroke-width="1.6" fill="none"/>' : p === 'd' ? [[-5, 12], [3, 10], [-1, 19], [6, 20], [-6, 22]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.4" fill="#fffaf2"/>`).join('') : '<path d="M-9 12H9M-8 18H8M-7 24H7" stroke="#fffaf2" stroke-width="1.4"/>')
        + `<path d="M-7 8L-6 24" stroke="#fff" stroke-width="1.8" opacity=".35" stroke-linecap="round"/></g>`; });
    v += [[-38, 33, 3], [36, 34, 2.4], [-12, 35, 2], [12, 35, 2.4]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="${r * 1.4}" ry="${r}" fill="#d9cbb4" ${st(.8)}/>`).join('');
    return v; },
  mushrooms: () => { let v = `<circle cy="-4" r="46" fill="url(#glow)" opacity=".7"/>` + shadowE(34, 40);
    v += P('M-40 32C-40 18-24 10 0 10C24 10 40 18 40 32Z', lin('#8fc17a', '#4f8250'), 1.5) + Array.from({ length: 16 }, (_, k) => { const x = -36 + k * 4.8; return `<path d="M${x} ${16 + Math.abs(x) * .3}C${x + 1} ${10 + Math.abs(x) * .3} ${x + 2} ${8 + Math.abs(x) * .3} ${x + 3} ${6 + Math.abs(x) * .3}" stroke="#3f7a45" stroke-width="1.1" fill="none"/>`; }).join('') + `<path d="M-30 18C-20 14-8 13 0 13" stroke="#cfe9b8" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>`;
    const cap = lin('#bff2ff', '#4fb4cf');
    [[-14, 10, 1.05], [14, 14, .8], [2, 16, .55]].forEach(([x, y, k]) => { v += `<g transform="translate(${x} ${y}) scale(${k})">${P('M-6 0C-7-10-5-20-4-24H4C5-20 7-10 6 0C2 2-2 2-6 0Z', cream, 1.3)}<path d="M-2-6V-20" stroke="#fff" stroke-width="1.6" opacity=".7"/>
      ${P('M-24-20C-26-38-12-46 0-46C12-46 26-38 24-20C14-16-14-16-24-20Z', cap, 1.5)}<path d="M-22-20C-12-24 12-24 22-20C14-17-14-17-22-20Z" fill="#e8d6f0" ${st(.9)}/>${[-14, -8, -2, 4, 10, 16].map(a => `<path d="M${a} -20.5L${a * .4} -18" stroke="#b9a8c9" stroke-width=".7"/>`).join('')}
      <ellipse cx="-10" cy="-34" rx="4" ry="3" fill="#fff"/><ellipse cx="4" cy="-40" rx="3" ry="2.2" fill="#fff"/><ellipse cx="12" cy="-30" rx="3.4" ry="2.4" fill="#fff"/><ellipse cx="-2" cy="-28" rx="2" ry="1.5" fill="#fff"/><path d="M-16-36C-14-42-8-44-4-44" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/></g>`; });
    v += [[-34, -22], [30, -34], [36, -6], [-26, -42]].map(([a, b], k) => `<circle cx="${a}" cy="${b}" r="5" fill="url(#glow)"/><circle cx="${a}" cy="${b}" r="1.6" fill="#fff6b0"/>`).join('') + sparkle(-36, 0, .5, '#fff3b0') + sparkle(26, -18, .4, '#fff3b0');
    v += [[-30, 26], [24, 28]].map(([a, b]) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-2.4" rx="1.8" ry="2.6" fill="#fff" ${st(.5)} transform="rotate(${r})"/>`).join('')}<circle r="1.2" fill="#f2c14e"/></g>`).join('');
    return v; },
  lamp: () => { let v = `<path d="M0-48V-26" stroke="#3b2a25" stroke-width="1"/>` + Array.from({ length: 5 }, (_, k) => `<ellipse cy="${-46 + k * 5}" rx="1.6" ry="2.6" fill="none" stroke="url(#brass)" stroke-width="1.4"/>`).join('');
    v += `<path d="M-30 46L-14 6H14L30 46Z" fill="#ffe7a8" opacity=".22"/><circle cy="10" r="28" fill="url(#glow)"/>`;
    v += P('M-6-26H6L8-20H-8Z', 'url(#brass)', 1.2) + P('M-26 6C-26-8-16-20 0-20C16-20 26-8 26 6Z', 'url(#brass)', 1.6);
    v += [-18, -10, -2, 6, 14].map(x => `<path d="M${x + 2}-17C${x * 1.3}-8 ${x * 1.4} 0 ${x * 1.42 + 1} 6" stroke="#9a6a22" stroke-width="1" fill="none" opacity=".7"/>`).join('') + `<path d="M-18-6C-14-14-8-17-2-18" stroke="#fff6d0" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`;
    v += P('M-27 5H27V9H-27Z', '#c48a1e', 1.2) + `<ellipse cy="10" rx="9" ry="5" fill="#fffbe6" ${st(1)}/><ellipse cy="10" rx="5" ry="2.6" fill="#fff"/>` + `<circle cx="0" cy="-23" r="2.4" fill="#f6d27a" ${st(.8)}/>`;
    return v; },
  cat: () => { const fur = lin('#5a5266', '#2c2734'), vel = lin('#c94a6c', '#8a2546');
    let v = shadowE(36, 44) + P('M-42 26C-44 12-30 6 0 6C30 6 44 12 42 26C40 36 24 38 0 38C-24 38-40 36-42 26Z', vel, 1.6) + `<path d="M-30 16C-16 12 16 12 30 16" stroke="#e88aa4" stroke-width="2" fill="none" opacity=".6"/>`;
    v += [[-42, 24], [42, 24]].map(([a, b]) => `<g transform="translate(${a} ${b})"><circle r="3" fill="#f2c14e" ${st(.8)}/><path d="M-3 2L-5 12H5L3 2Z" fill="#f2c14e" ${st(.8)}/><path d="M-2 4V11M0 4V11M2 4V11" stroke="#c48a1e" stroke-width=".6"/></g>`).join('');
    v += `<path d="M30 14C44 12 44 -2 32 -6C26 -8 22 -2 26 2" fill="none" stroke="#3b2a25" stroke-width="7.4" stroke-linecap="round"/><path d="M30 14C44 12 44 -2 32 -6C26 -8 22 -2 26 2" fill="none" stroke="${'#4a4356'}" stroke-width="5" stroke-linecap="round"/>`;
    v += P('M-30 16C-34 0-18-14 4-14C24-14 34-2 32 14C20 20-20 20-30 16Z', fur, 1.6) + `<path d="M0-12C2-6 2 0 0 4M10-11C12-6 12-2 10 2M-10-10C-8-4-8 0-10 4" stroke="#24202b" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
    v += P('M-36 10C-40-6-30-18-16-18L-20-30L-8-20C-2-22 6-22 10-18L16-28L18-14C22-8 20 4 12 10C0 16-26 16-36 10Z', fur, 1.6);
    v += P('M-18-20L-19-26L-12-21Z', '#f6a3bf', .8) + P('M14-16L15-23L10-18Z', '#f6a3bf', .8);
    v += line('M-20-2C-17-5-13-5-10-2M0-2C3-5 7-5 10-2', '#1d1216', 1.8, 1) + `<path d="M-4 2L-6 0H-2Z" fill="#f6a3bf"/><path d="M-4 3C-5 5-7 5-8 4M-4 3C-3 5-1 5 0 4" stroke="#1d1216" stroke-width="1" fill="none"/>`;
    v += line('M-24 2L-34 0M-24 4L-34 6M14 2L24 0M14 4L24 6', '#c9c2d4', .9, .9) + `<ellipse cx="-22" cy="2" rx="5" ry="3" fill="url(#cheek)"/><ellipse cx="12" cy="2" rx="5" ry="3" fill="url(#cheek)"/>`;
    v += `<path d="M-28-12C-24-16-18-18-12-18" stroke="#8a8296" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
    v += `<path d="M-10 8C-6 10 2 10 6 8" stroke="#3b2a25" stroke-width="1" fill="none"/><circle cx="-2" cy="11" r="3" fill="url(#brass)" ${st(.8)}/>`;
    v += `<path d="M20-34H27L20-27H27M31-43H36L31-38H36" fill="none" stroke="#6c5ce0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    return v; },
});
const roses = () => { let v = shadowE(40, 24) + P('M-18 8C-28 30-18 42 0 42C18 42 28 30 18 8Z', 'url(#porcelain)', 1.5) + `<path d="M-20 20C-10 26 10 26 20 20" stroke="#6f9fd0" stroke-width="2.2" fill="none"/><path d="M-12 30C-4 33 4 33 12 30" stroke="#6f9fd0" stroke-width="1.4" fill="none"/><path d="M-12 14L-10 34" stroke="#fff" stroke-width="2.6" opacity=".7" stroke-linecap="round"/>` + P('M-12 6H12V10H-12Z', 'url(#porcelain)', 1.2);
  v += vine([[-22, 4, 200], [20, 2, -20], [-18, -22, 230], [22, -18, -40]], 1);
  [[-14, -6, 1], [11, -10, 1.1], [-1, -24, .95], [16, -28, .7]].forEach(([a, b, k]) => { v += `<g transform="translate(${a} ${b}) scale(${k})"><circle r="10" fill="${lin('#ff8fb0', '#c4314b')}" ${st(1.2)}/><path d="M-7 2C-7-6 6-8 7 0C6 6-4 8-7 2Z" fill="none" stroke="#8f1d33" stroke-width="1"/><path d="M-3 0C-3-4 3-4 3 0C3 3-2 4-3 0Z" fill="none" stroke="#8f1d33" stroke-width="1"/><path d="M-6-6C-4-8-1-9 2-8" stroke="#ffd1de" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`; });
  return v; };
const WP = {
  'rose damask': (w, h) => `<rect width="${w}" height="${h}" fill="#f6cdd0"/>${Array.from({ length: 12 }, (_, k) => `<path transform="translate(${(k % 4) * 26 + (Math.floor(k / 4) % 2) * 13} ${Math.floor(k / 4) * 30 + 6})" d="M0-8C6-4 6 4 0 10C-6 4-6-4 0-8Z" fill="#e9a9b2"/>`).join('')}`,
  'mint stripes': (w, h) => `<rect width="${w}" height="${h}" fill="#dfeedd"/>${Array.from({ length: 8 }, (_, k) => `<rect x="${k * 14}" width="7" height="${h}" fill="#b9d9b8"/>`).join('')}`,
  'midnight stars': (w, h) => `<rect width="${w}" height="${h}" fill="#2a3456"/>${Array.from({ length: 14 }, (_, k) => sparkle((k * 37) % w, (k * 23) % h, .45, '#f6d27a')).join('')}`,
  'black velvet': (w, h) => `<rect width="${w}" height="${h}" fill="#2a1d26"/>${Array.from({ length: 12 }, (_, k) => `<path transform="translate(${(k % 4) * 26 + (Math.floor(k / 4) % 2) * 13} ${Math.floor(k / 4) * 30 + 6})" d="M0-8C6-4 6 4 0 10C-6 4-6-4 0-8Z" fill="none" stroke="#c99a3a" stroke-width="1.2"/>`).join('')}`,
};

/* ---------- the café scene, with swappable decor ---------- */
defs += `<filter id="soft"><feGaussianBlur stdDeviation="6"/></filter><filter id="blur12"><feGaussianBlur stdDeviation="14"/></filter>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c9c2"/><stop offset=".7" stop-color="#ecbcb4"/><stop offset="1" stop-color="#d9a29a"/></linearGradient>
<linearGradient id="wallMint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f0df"/><stop offset="1" stop-color="#bcd6b8"/></linearGradient>
<linearGradient id="wallNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3a62"/><stop offset="1" stop-color="#1e2644"/></linearGradient>
<linearGradient id="wallVelvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2432"/><stop offset="1" stop-color="#1f141c"/></linearGradient>
<linearGradient id="woodTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a06a"/><stop offset=".35" stop-color="#c48552"/><stop offset="1" stop-color="#8e5733"/></linearGradient>
<linearGradient id="woodFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5634"/><stop offset=".5" stop-color="#9c6640"/><stop offset="1" stop-color="#6e4026"/></linearGradient>
<linearGradient id="shelf" x1="0" x2="1"><stop offset="0" stop-color="#7a4b2e"/><stop offset=".5" stop-color="#946038"/><stop offset="1" stop-color="#6a3f25"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a52"/><stop offset=".7" stop-color="#3b4f86"/><stop offset="1" stop-color="#6c79b0"/></linearGradient>
<radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
<radialGradient id="candleGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset=".4" stop-color="#ffc35a" stop-opacity=".3"/><stop offset="1" stop-color="#ffc35a" stop-opacity="0"/></radialGradient>
<radialGradient id="blank" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#8d8a93" stop-opacity="0"/><stop offset="1" stop-color="#6b6873" stop-opacity=".85"/></radialGradient>
<clipPath id="win"><circle cx="312" cy="238" r="56"/></clipPath>
<pattern id="damask" width="34" height="44" patternUnits="userSpaceOnUse"><path d="M17 6c5 6 9 8 9 14s-5 10-9 16c-4-6-9-10-9-16s4-8 9-14z" fill="#fff1ec" opacity=".35"/><circle cx="0" cy="0" r="2" fill="#fff1ec" opacity=".35"/><circle cx="34" cy="44" r="2" fill="#fff1ec" opacity=".35"/></pattern>
<pattern id="damaskGold" width="34" height="44" patternUnits="userSpaceOnUse"><path d="M17 6c5 6 9 8 9 14s-5 10-9 16c-4-6-9-10-9-16s4-8 9-14z" fill="none" stroke="#c99a3a" stroke-width="1.2" opacity=".7"/><circle cx="0" cy="0" r="2" fill="#c99a3a" opacity=".6"/><circle cx="34" cy="44" r="2" fill="#c99a3a" opacity=".6"/></pattern>
<pattern id="stripes" width="28" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#fff" opacity=".35"/><rect x="14" width="1.5" height="10" fill="#8fb98c" opacity=".5"/></pattern>
<pattern id="starry" width="60" height="60" patternUnits="userSpaceOnUse"><path transform="translate(14 16) scale(.5)" d="M0-8C1-2 2-1 8 0C2 1 1 2 0 8C-1 2-2 1-8 0C-2-1-1-2 0-8Z" fill="#f6d27a"/><circle cx="44" cy="40" r="1.4" fill="#fff6d6"/><circle cx="40" cy="10" r="1" fill="#fff6d6"/><path transform="translate(30 48) scale(.32)" d="M0-8C1-2 2-1 8 0C2 1 1 2 0 8C-1 2-2 1-8 0C-2-1-1-2 0-8Z" fill="#f6d27a"/></pattern>`;
const rndS = seed => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
function wallpaper(kind) {
  const base = { rose: 'url(#wall)', mint: 'url(#wallMint)', stars: 'url(#wallNight)', velvet: 'url(#wallVelvet)' }[kind] || 'url(#wall)';
  const pat = { rose: 'url(#damask)', mint: 'url(#stripes)', stars: 'url(#starry)', velvet: 'url(#damaskGold)' }[kind] || 'url(#damask)';
  const trim = { rose: ['#b9837a', '#c98e86'], mint: ['#7fa27c', '#9cbf98'], stars: ['#141a33', '#28325a'], velvet: ['#120b10', '#2c1a26'] }[kind] || ['#b9837a', '#c98e86'];
  let s = `<rect width="390" height="844" fill="${base}"/><rect width="390" height="470" fill="${pat}"/>`;
  if (kind === 'rose') for (let k = 0; k < 14; k++) s += `<rect x="${k * 30 + 9}" y="0" width="12" height="470" fill="#fff4ef" opacity=".22"/>`;
  return s + `<rect y="406" width="390" height="10" fill="${trim[0]}" opacity=".7"/><rect y="414" width="390" height="56" fill="${trim[1]}" opacity=".6"/>`;
}
function shelfSVG() {
  const rnd = rndS(7); let s = `<g filter="url(#drop)"><rect x="10" y="168" width="150" height="250" rx="4" fill="url(#shelf)" ${st(1.8)}/><rect x="10" y="168" width="150" height="250" fill="#000" filter="url(#grain)" opacity=".7"/>`;
  const cols = ['#7d2a3a', '#2f4a6b', '#3c6b4f', '#c4974a', '#5b2f52', '#a33f4f', '#e3c9a1', '#305a52', '#8c5a2e', '#b0505f'];
  for (let r = 0; r < 3; r++) { let x = 18; const top = 176 + r * 80; s += `<rect x="16" y="${top}" width="138" height="70" fill="#3a2117"/>`;
    while (x < 146) { const w = 9 + Math.floor(rnd() * 8), h = 50 + Math.floor(rnd() * 16), c = cols[Math.floor(rnd() * cols.length)], lean = x > 132 && rnd() > .3; if (x + w > 152) break; const y = top + 70 - h;
      s += `<g ${lean ? `transform="rotate(8 ${x} ${top + 70})"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}" ${st(1)}/><rect x="${x}" y="${y}" width="${w * .35}" height="${h}" fill="#fff" opacity=".12"/><rect x="${x + 1}" y="${y + 6}" width="${w - 2}" height="2" fill="#e8c26a"/><rect x="${x + 1}" y="${y + h - 10}" width="${w - 2}" height="2" fill="#e8c26a"/></g>`; x += w + 1; }
    s += `<rect x="12" y="${top + 70}" width="146" height="9" fill="#a66d42" ${st(1.2)}/><rect x="12" y="${top + 70}" width="146" height="3" fill="#d39a66" opacity=".7"/>`; }
  s += `</g><g><path d="M20 168c-4 30 6 52-2 84M44 168c4 22-6 40 0 64M138 170c6 28-2 50 4 80" fill="none" stroke="#3d6b3a" stroke-width="2"/>`;
  [[20, 182, 130], [16, 200, 60], [22, 220, 150], [14, 238, 40], [44, 184, 120], [46, 204, 40], [42, 222, 140], [138, 186, 30], [142, 206, 150], [140, 230, 20], [144, 248, 160]].forEach(([x, y, a], i) => s += leaf(x, y, a, .9, i % 2 ? '#6fa063' : '#4f8250'));
  s += `<path d="M2 170h166" stroke="#6a3f25" stroke-width="6" stroke-linecap="round"/><ellipse cx="118" cy="162" rx="18" ry="7" fill="#b8664a" ${st(1.4)}/><path d="M100 162q18 20 36 0" fill="#c97a5a" ${st(1.4)}/>`;
  [[104, 156, -40], [110, 150, -70], [120, 150, -100], [130, 154, -130], [136, 160, -160]].forEach(([x, y, a]) => s += leaf(x, y, a, 1.1));
  return s + '</g>';
}
function windowSVG() {
  const rnd = rndS(11); let s = `<g filter="url(#drop)"><circle cx="312" cy="238" r="64" fill="#7a4b2e" ${st(1.8)}/><circle cx="312" cy="238" r="64" fill="#000" filter="url(#grain)" opacity=".6"/></g><g clip-path="url(#win)"><rect x="250" y="176" width="130" height="130" fill="url(#sky)"/>`;
  for (let k = 0; k < 26; k++) s += `<circle cx="${258 + rnd() * 110}" cy="${184 + rnd() * 70}" r="${rnd() * 1.2 + .4}" fill="#fff6d6" opacity="${.5 + rnd() * .5}"/>`;
  s += `<circle cx="334" cy="208" r="20" fill="#fff6d6" opacity=".18" filter="url(#blur2)"/><path id="moon" d="M336 196a13 13 0 1 0 8 22 11 11 0 1 1-8-22z" fill="#fff3c8"/>
<path d="M250 306v-34l10-4v-10l6-8 6 8v14l12-6v-16l5-10 5 10v18l14 4v-22l7-12 7 12v24l10-6 8 6v-8l6-8 6 8v40z" fill="#26203d"/>
${[[266, 276], [287, 284], [313, 272], [339, 284], [356, 290]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="5" rx="1" fill="#ffd27a"/>`).join('')}
<path d="M250 300q40-12 70 0t70-4v20h-140z" fill="#1c1830"/></g><circle cx="312" cy="238" r="56" fill="none" ${st(2)}/><path d="M312 182v112M256 238h112" stroke="#7a4b2e" stroke-width="5"/><path d="M268 200q20-18 48-20" fill="none" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>`;
  return s;
}
function lightSVG(kind) {
  if (kind === 'fairy') { let s = ''; for (const [y0, sag] of [[150, 40], [176, 30]]) { s += `<path d="M0 ${y0}Q195 ${y0 + sag * 2} 390 ${y0}" fill="none" stroke="#3b2a25" stroke-width="1.2"/>`;
      for (let k = 1; k < 13; k++) { const t = k / 13, x = t * 390, y = y0 + sag * 2 * 2 * t * (1 - t); s += `<circle cx="${x}" cy="${y + 7}" r="12" fill="url(#glow)"/><ellipse cx="${x}" cy="${y + 6}" rx="3.6" ry="5" fill="${['#ffe08a', '#ff9fb3', '#bfe6ef'][k % 3]}" ${st(.9)}/>`; } }
    return `<ellipse cx="200" cy="300" rx="170" ry="150" fill="url(#lampGlow)" opacity=".7"/>` + s; }
  return `<ellipse cx="200" cy="300" rx="130" ry="150" fill="url(#lampGlow)"/><path d="M200 150v34" stroke="#3b2a25" stroke-width="1.6"/><path d="M178 186q22-10 44 0l10 20h-64z" fill="url(#brass)" ${st(1.6)}/><ellipse cx="200" cy="206" rx="32" ry="5" fill="#ffefb8" ${st(1.2)}/><circle cx="200" cy="184" r="3" fill="url(#brass)" ${st(1)}/>`;
}
const candle = () => `<ellipse cx="0" cy="-46" rx="70" ry="78" fill="url(#candleGlow)"/><ellipse cx="0" cy="4" rx="18" ry="5" fill="url(#brass)" ${st(1.3)}/><path d="M-4 4v-6h8v6" fill="url(#brass)" ${st(1.1)}/><ellipse cx="0" cy="-2" rx="11" ry="3.4" fill="url(#brass)" ${st(1.1)}/><rect x="-6" y="-40" width="12" height="38" rx="2" fill="#fff6e6" ${st(1.3)}/><path d="M6 -36q4 8 0 14" fill="#fff6e6" ${st(1)}/><path d="M0 -40v-5" stroke="#3b2a25" stroke-width="1.4"/><path class="flame" d="M0 -60q-7 9 0 15 7-6 0-15z" fill="#ffd25a" ${st(1)}/><path d="M0 -55q-3 5 0 8 3-3 0-8z" fill="#fff6c8"/>`;
const PLANT = { roses: () => roses(), monstera: () => ITEMS.monstera(), ivy: () => ITEMS.ivy(), cactus: () => ITEMS.cactus(), mushrooms: () => ITEMS.mushrooms() };
const DECOR = { candle: () => candle(), clock: () => `<g transform="translate(0 -30) scale(1.1)">${ITEMS.clock()}</g>`, gramophone: () => `<g transform="translate(0 -26) scale(1.1)">${ITEMS.gramophone()}</g>`, cat: () => `<g transform="translate(-8 -30) scale(.9)">${ITEMS.cat()}</g>` };
function cafe(dec = {}) {
  let s = wallpaper(dec.wall) + shelfSVG() + windowSVG() + lightSVG(dec.light);
  s += `<g filter="url(#drop)"><rect x="-4" y="456" width="398" height="30" rx="4" fill="url(#woodTop)" ${st(1.8)}/><rect x="-4" y="456" width="398" height="30" fill="#000" filter="url(#grain)" opacity=".55"/><rect x="-4" y="458" width="398" height="4" fill="#f0c18c" opacity=".6"/></g>`;
  return s;
}
function cafeFront(dec = {}) {
  let s = `<g transform="translate(196 470)"><path d="M-70 -6h140l-6 18q-6 10-14 4-8 12-18 4-8 12-18 4-10 12-20 2-10 10-20-2-10 8-18-4-10 8-18-4-8 6-14-4z" fill="#fffaf2" ${st(1.3)}/>${Array.from({ length: 13 }, (_, k) => `<circle cx="${-60 + k * 10}" cy="4" r="2.4" fill="none" stroke="#d9cdbd" stroke-width="1"/>`).join('')}</g>`;
  s += `<g transform="translate(58 ${dec.plant === 'ivy' ? 414 : 418}) scale(${dec.plant === 'roses' || !dec.plant ? 1 : .86})">${(PLANT[dec.plant] || PLANT.roses)()}</g>`;
  s += `<g transform="translate(352 450)">${(DECOR[dec.decor] || DECOR.candle)()}</g>`;
  s += `<rect x="-4" y="486" width="398" height="360" fill="url(#woodFront)" ${st(1.8)}/><rect x="-4" y="486" width="398" height="360" fill="#000" filter="url(#grain)"/>`;
  for (const x of [18, 140, 262]) s += `<rect x="${x}" y="506" width="110" height="120" rx="6" fill="none" stroke="#5e351f" stroke-width="2.4"/><rect x="${x + 2}" y="508" width="106" height="2" fill="#c08458" opacity=".5"/>`;
  return s + `<rect x="-4" y="486" width="398" height="8" fill="#000" opacity=".22"/>`;
}
const PLATES = { porcelain: ['#e2d6c4', null], gold: ['#e8c26a', '#c48a1e'], floral: ['#f6a3bf', '#8fbf72'], lace: ['#3b2a25', '#c99a3a'] };
function plate(kind, rx = 134, ry = 108) { const [rim, dots] = PLATES[kind] || PLATES.porcelain;
  let s = `<ellipse cy="14" rx="${rx + 4}" ry="${ry + 4}" fill="#3b2a25" opacity=".2" filter="url(#blur6)"/><ellipse rx="${rx}" ry="${ry}" fill="url(#porcelain)" ${st(1.8)}/>`;
  if (kind === 'lace') s += `<ellipse rx="${rx - 6}" ry="${ry - 6}" fill="none" stroke="#3b2a25" stroke-width="5" stroke-dasharray="2 5"/>`;
  s += `<ellipse rx="${rx * .78}" ry="${ry * .76}" fill="none" stroke="${rim}" stroke-width="${kind === 'gold' ? 4 : 2}"/>`;
  if (dots) s += Array.from({ length: 18 }, (_, k) => { const a = k / 18 * Math.PI * 2; return `<circle cx="${Math.cos(a) * rx * .9}" cy="${Math.sin(a) * ry * .89}" r="${k % 3 ? 3 : 5}" fill="${k % 3 ? dots : rim}" ${st(.8)}/>`; }).join('');
  return s; }
function quillExtra(x, y, k, hat) {
  if (hat === 'glasses') return `<g transform="translate(${x} ${y}) scale(${k})"><g fill="none" ${st(2.2)}><path d="M-34 8C-34-4-8-4-8 8C-8 20-34 20-34 8ZM8 8C8-4 34-4 34 8C34 20 8 20 8 8Z" fill="#fff" fill-opacity=".2"/><path d="M-8 6C-4 2 4 2 8 6"/></g></g>`;
  if (hat === 'crown') return `<g transform="translate(${x} ${y}) scale(${k})">${[-22, -8, 8, 22].map((a, i) => `<g transform="translate(${a} ${-86 + Math.abs(a) * .3}) rotate(${a})">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-4" rx="3.6" ry="5" fill="${i % 2 ? '#fff' : '#ff9fb3'}" ${st(.7)} transform="rotate(${r})"/>`).join('')}<circle r="2" fill="#f2c14e"/></g>`).join('')}</g>`;
  if (hat === 'star') return `<g transform="translate(${x} ${y}) scale(${k})">${sparkle(30, -84, 1.3, '#f2c14e')}${sparkle(-30, -88, .9, '#fff3b0')}</g>`;
  return '';
}

const takeDefs = () => defs;
export { candle, PLANT, DECOR, wallpaper, shelfSVG, L, st, P, line, lin, rad, CH, donut, glazeG, GL, leaf, vine, sparkle, heart, coin, star, ITEMS, WP, roses, cafe, cafeFront, plate, quillExtra, takeDefs, shadowE };
