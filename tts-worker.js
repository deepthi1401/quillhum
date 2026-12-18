// Runs the voice on the phone itself. No text ever leaves the device.
import { phonemize } from './vendor/phonemizer.js';
import { VOICES } from './voices.js';
// Two engines. "simple" (onnxruntime-web 1.17.3) uses one core and no shared memory, which iPhones can refuse or hang on.
// The other (1.20.1) uses two cores and is about 1.7 times faster where the browser allows it. Do not upgrade either: newer ones are reported to fail on iPhones.
const options = new URL(location.href).searchParams, twoCores = self.crossOriginIsolated && options.get('cores') === '2', plain = options.get('plain') === '1';
const stage = text => postMessage({ type: 'stage', text }), vendor = f => new URL('./vendor/' + f, import.meta.url).href;
let ort = null;
async function engine() {
  if (ort) return;
  stage('getting the voice engine');
  const name = twoCores ? 'ort-wasm' : 'ort-simple', o = await import(twoCores ? './vendor/ort.wasm.min.mjs' : './vendor/ort-simple.mjs');
  // Each engine is stored as two files because of an upload size limit
  const all = new Blob(await Promise.all([0, 1].map(async n => { const r = await fetch(vendor(`${name}.part${n}`)); if (!r.ok) throw new Error('Voice engine download failed (' + r.status + ')'); return r.blob(); })), { type: 'application/wasm' });
  o.env.wasm.numThreads = twoCores ? 2 : 1;
  if (twoCores) { o.env.wasm.wasmPaths = vendor(''); o.env.wasm.wasmBinary = await all.arrayBuffer(); } else { o.env.wasm.proxy = false; o.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': URL.createObjectURL(all) }; }
  ort = o;
}
// A failure nobody is waiting for would otherwise look like endless loading
addEventListener('unhandledrejection', e => postMessage({ type: 'crash', error: String(e.reason?.message || e.reason) }));
const CACHE = 'voices-v1';
let session = null, cfg = null, loaded = null;

const coming = new Map(); // two requests for the same voice share one download
function getFile(url, report, quiet) {
  if (!coming.has(url)) coming.set(url, download(url, report, quiet).finally(() => coming.delete(url)));
  return coming.get(url);
}
async function download(url, report, quiet) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(url);
  if (hit) { const saved = await hit.arrayBuffer(), size = VOICES.find(v => v.url === url)?.size; if (!size || saved.byteLength === size) return saved; await cache.delete(url); } // damaged copy: download it again
  const res = await fetch(url).catch(e => { throw new Error('Voice download failed: ' + e.message); });
  if (!res.ok) throw new Error('Voice download failed (' + res.status + ')');
  const total = +res.headers.get('content-length') || 0, parts = [];
  let got = 0;
  for (const rd = res.body.getReader(); ;) {
    const { done, value } = await rd.read().catch(e => { throw new Error('Voice download was cut off: ' + e.message); });
    if (done) break;
    parts.push(value); got += value.length;
    if (report && total) postMessage({ type: 'progress', quiet, value: got / total });
  }
  if (total && got < total) throw new Error('Voice download was cut off');
  const blob = new Blob(parts);
  await cache.put(url, new Response(blob)).catch(() => {}); // a full phone can still read, it just downloads again next time
  return blob.arrayBuffer();
}

let speaker = 0;
async function load(id) {
  const voice = VOICES.find(v => v.id === id) || VOICES[0];
  const pick = () => { speaker = voice.speaker ? cfg.speaker_id_map[voice.speaker] : 0; };
  if (loaded === voice.url) return pick(); // several voices share one download
  stage('opening the voice file');
  const json = JSON.parse(new TextDecoder().decode(await getFile(voice.url + '.json')));
  const model = await getFile(voice.url, true);
  if (session) { await session.release(); session = null; loaded = null; }
  await engine(); stage('starting the voice engine');
  session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'], ...(plain ? { graphOptimizationLevel: 'disabled', enableMemPattern: false, enableCpuMemArena: false } : {}) });
  stage('making the first words');
  cfg = json; loaded = voice.url; pick();
}

const TITLES = { 'Mr': 'Mister', 'Mrs': 'Missus', 'Ms': 'Miz', 'Dr': 'Doctor', 'Prof': 'Professor', 'St': 'Saint', 'vs': 'versus', 'etc': 'et cetera' };
function normal(t) {
  return t.replace(/[‘’]/g, "'").replace(/[“”«»]/g, '"').replace(/\b(Mr|Mrs|Ms|Dr|Prof|St|vs)\./g, (_, a) => TITLES[a])
    .replace(/\betc\.(?=\s+[a-z,])/g, 'et cetera').replace(/\b(https?:\/\/|www\.)\S+/gi, 'link')
    .replace(/\s*--+\s*|\s+[–—]\s+|—/g, ' — ').replace(/(\d)\s*[–-]\s*(?=\d)/g, '$1 to ').replace(/[*_#|~^<>=\\]+/g, ' ').replace(/\.{3,}/g, '…');
}
async function speak(text) {
  const sr = cfg.audio.sample_rate, map = cfg.phoneme_id_map;
  let ph = '';
  // Keep punctuation, because the voice uses it for pauses and tone
  for (const [i, s] of normal(text).split(/([;:,.!?…]+(?=[\s"')\]]|$)|—|["()\[\]])/).entries()) {
    if (i % 2) ph += s.replace(/…/g, '.').replace(/["()\[\]]/g, '');
    else if (/[\p{L}\p{N}]/u.test(s)) ph += (/^\s/.test(s) ? ' ' : '') + (await phonemize(s.trim(), cfg.espeak.voice)).join(' ') + (/\s$/.test(s) ? ' ' : '');
    else if (/\s/.test(s)) ph += ' ';
  }
  ph = ph.replace(/\s+/g, ' ').trim().normalize('NFD');
  if (!/\p{L}/u.test(ph)) return { audio: new Float32Array(sr * 0.4), sr };
  const ids = [...map['^'], ...map['_']];
  // Gliding vowels (my, now, go) are one symbol in these voices, not two
  const pairs = (cfg.vowel_clusters || []).map(p => p.join('')), chars = [...ph];
  for (let i = 0; i < chars.length; i++) {
    const two = chars[i] + (chars[i + 1] || ''), c = pairs.includes(two) && map[two] ? (i++, two) : chars[i];
    if (map[c]) ids.push(...map[c], ...map['_']);
  }
  ids.push(...map['$']);
  const inf = cfg.inference;
  const feeds = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale, inf.length_scale, inf.noise_w]), [3]),
  };
  if (session.inputNames.includes('sid')) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(speaker)]), [1]);
  const out = await session.run(feeds);
  const audio = Float32Array.from(out[session.outputNames[0]].data);
  let peak = 0.01; for (const x of audio) { const a = Math.abs(x); if (a > peak) peak = a; }
  const gain = Math.min(0.85 / peak, 6); for (let i = 0; i < audio.length; i++) audio[i] *= gain;
  return { audio, sr };
}

let chain = Promise.resolve();
onmessage = ({ data }) => {
  if (data.type === 'fetch') { // only save it on the phone, for later, without holding up the reading
    const v = VOICES.find(x => x.id === data.voice), end = error => postMessage({ type: 'done', id: data.id, error });
    (v && v.url !== loaded ? getFile(v.url + '.json').then(() => getFile(v.url, true, true)) : Promise.resolve()).then(() => end(), e => end(String(e?.message || e))); return;
  }
  chain = chain.then(async () => {
    try {
      await load(data.voice);
      if (data.type === 'load') return postMessage({ type: 'done', id: data.id });
      const r = await speak(data.text);
      postMessage({ type: 'done', id: data.id, ...r }, [r.audio.buffer]);
    } catch (e) { postMessage({ type: 'done', id: data.id, error: String(e?.message || e) }); }
  });
};
