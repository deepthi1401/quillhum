// Works out who is telling each chapter, a woman or a man, from the text alone. Nothing leaves the phone.
// Scores are positive for a woman and negative for a man.
const set = s => new Set(s.split(' '));
const WOMEN = set('emma olivia ava sophia isabella mia charlotte amelia harper evelyn abigail emily ella elizabeth camila luna sofia avery mila aria scarlett penelope layla chloe victoria madison eleanor grace nora hazel zoey zoe riley lily aurora violet lucy anna samantha caroline sarah alice ruby claire audrey bella stella natalie leah savannah maya naomi elena gabriella ariana hannah molly julia lauren rachel rebecca jessica jennifer amanda ashley brittany megan katherine catherine kate katie kathryn karen susan linda barbara patricia mary margaret nancy betty helen sandra donna carol ruth sharon michelle laura kimberly deborah amy angela melissa stephanie christina nicole heather diana denise tiffany vanessa veronica jane janet joan judith judy josephine jo meg beth marian marianne elinor mina lucia lydia kitty fanny esther agnes anne annie ann rose rosie rosalind beatrice bianca bridget briar brooke bronwyn cassandra cassie celeste celia clara clarissa daisy daphne delilah desdemona dorothy edith eliza ellen elsie eva eve faith fiona flora florence frances freya gemma georgia georgina gina giselle gwen gwendolyn harriet heidi helena holly hope imogen ingrid iris isabel isabelle isla ivy jasmine jenna jenny jill joanna jocelyn joy juliet juliette june kayla kelsey kendall kiera kira kristen kristin lana leila lena lila lilah lillian lisa lola lorelei louisa louise mabel mackenzie maddie madeline maeve maggie margot maria marie marissa martha matilda meera melanie mercy meredith miranda monica nadia natasha nell nina noelle octavia ophelia paige pamela paula pearl penny phoebe piper polly poppy portia priscilla priya anjali aisha ananya divya kavya lakshmi pooja radha sita sunita swati shreya neha nisha isha rani deepthi padma geetha lavanya sneha queenie rhiannon rosa rosalie rosamund roxanne sabrina sadie sally selena serena sienna sierra simone sloane sophie summer susanna suzanne sybil sylvia tabitha tamara tara tess tessa thea theresa tina trinity ursula valentina valerie vera virginia vivian viviane wendy willa willow winifred winnie yasmin yvonne zara zelda brontë katniss hermione ginny feyre nesta elain arya sansa cersei daenerys catelyn brienne tris bella');
const MEN = set('liam noah oliver james elijah william henry lucas benjamin theodore jack levi alexander jackson mateo daniel michael mason sebastian ethan logan owen samuel jacob asher aiden john joseph wyatt david leo luke julian hudson grayson matthew ezra gabriel carter isaac jayden luca anthony dylan lincoln thomas maverick elias josiah charles caleb christopher ezekiel miles jaxon isaiah andrew joshua nathan nolan adrian cameron santiago eli aaron ryan cooper waylon jeremiah easton axel colton robert landon adam ian jace xavier connor hunter nicholas nick dominic damian damien declan derek dean dante edward edmund edgar eric erik evan everett felix finn francis frank fred frederick george gideon graham grant greg gregory griffin harold harry hugh hugo ivan jason jasper jeff jeffrey jeremy jerome jesse jim jimmy joe joel joey jonah jonas jonathan jon jonny jude justin kai keith kenneth kevin kieran kyle lance lawrence leon leonard lewis lorenzo louis malcolm marcus mark marshall martin matt maurice max maximus mike mitchell neil nathaniel ned oscar otto patrick paul percy peter phil philip phillip pip quentin ralph raymond reid reed reginald rhett rhys rhysand richard rick robin rob rodney roger roland roman ronan ronald ron rowan rupert russell sam saul scott sean seth shane sherlock silas simon stanley stefan stephen steve steven stuart sydney ted terry theo tim timothy toby todd tom tommy tony travis trevor tristan tyler vernon victor vincent vikram walter warren wesley wes will zachary zach zane arjun rahul rohan rohit raj ravi krishna kiran sanjay vijay aditya karthik varun chandu suresh ramesh mahesh prasad anil sunil amit peeta gale four eddard bran jaime tyrion theon davos jorah hamlet laertes adolf abraham albert alan alfred allan allen angus archer archibald archie arnold arthur augustus barnaby bartholomew ben bernard blake boris brad bradley brandon brendan brett brian bruce bruno bryan calvin carl cedric chad chase christian clark clayton clifford clint cody colin conrad craig curtis cyrus damon darcy darren dave dennis desmond donald douglas drake duncan dustin dwight earl ellis emmett ernest eugene ezio fabian fitzwilliam fletcher floyd gareth garrett gavin geoffrey gerald gilbert glen gordon guy harvey heath heathcliff hector herbert herman horace howard humphrey ignatius jake jarvis jay killian knox lachlan leander leopold lionel lloyd lysander magnus marlon marvin melvin merlin milo mortimer moses murray nigel norman oberon orlando orson paxton preston ramsay randall ransom raphael rex rufus ryder sawyer sheldon sidney sterling sylvester tobias ulysses uriah vaughn wade wallace wayne wilbur winston wolfgang zeke');
// Used for both, so the text has to decide
const EITHER = set('alex jordan taylor morgan casey riley jamie jesse avery quinn skyler rowan sam charlie robin max kai blake drew reese parker sage sydney sidney terry kiran logan cameron kendall harper ryan dylan finley emerson hayden peyton remy river shannon frances darcy ellis noel lee kim chris pat nicky frankie billie bobbie andy leslie evelyn marian jo sasha nikita noor');

const PLAIN = /^(title page|cover|copyright|contents|table of contents|dedication|acknowledge?ments?|about the authors?|also by|epigraph|newsletter|praise|foreword|preface|index|notes?|footnotes|bibliography|glossary|newsletter|bonus|excerpt|the full project gutenberg|transcriber)/i;
const HEAD = /^(chapter|part|book|volume|prologue|epilogue|interlude|letter|act|scene|section|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|preface|introduction|the first|the second|the third)\b|^([ivxlc]+|\d{1,3})\s*([.:\-–—](\s|$)|$)|^(\d{1,3}|[ivxlc]{2,})\s+\S/i;
const CHAP = /^((chapter|part|book|volume|section|letter)\s+([\divxlc]+|[a-z]+(-[a-z]+)?)|[ivxlc]+|\d{1,3}|prologue|epilogue|interlude)\s*[.:,)\-–—|]*\s*/i;
const cap = s => s.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, x => x.toUpperCase());

// "Chapter 4 – EMMA", "Emma's POV", "JONATHAN HARKER'S JOURNAL" -> the narrator's name
function nameIn(line) {
  if (/^[*\[(]|^see\b/i.test(line)) return null; // footnotes
  let t = line.replace(/[‘’]/g, "'").replace(/\(.*?\)/g, ' ').replace(CHAP, '').replace(/[*_~•]/g, '').trim();
  const tale = /^(?:the )?(?:story|narrative|statement|diary|journal|testimony|letter)\s+(?:of|by|from|(?:begun|continued|told|related) by)\s+(?:the )?(.+?)(?:,.*)?$/i.exec(t) || /^(?:narrated|told|related|contributed|as told|.*\b(?:story|narrative) (?:begun|continued|concluded|resumed)) by\s+(.+?)(?:[,.;].*)?$/i.exec(t);
  let marked = !!tale; if (tale) t = tale[1];
  const own = /^(.+?)'s?\s+(?:pov|p\.o\.v\.?|point of view|perspective|diary|journal|narrative|story|side|turn)\b.*$/i.exec(t) || /^(.+?)\s+(?:pov|p\.o\.v\.?)$/i.exec(t) || /^pov\s*[:\-–]?\s*(.+)$/i.exec(t); if (own) { t = own[1]; marked = true; }
  const tells = /^(.+?)\s+(?:tells|narrates|speaks|takes up|continues|resumes)\b/i.exec(t); if (tells && !own && !tale) { t = tells[1]; marked = true; }
  const letter = /^letter,?\s+(?:from\s+)?(.+?)\s+to\s+/i.exec(t); if (letter) { t = letter[1]; marked = true; }
  t = t.replace(/[.,:;\-–—]+$/, '').trim(); const title = /^(mr|mrs|ms|miss|lady|lord|sir|madame|mme|monsieur|dr|doctor|professor|captain|princess|prince|king|queen)\.?\s+/i.exec(t); if (title) t = t.slice(title[0].length);
  const w = t.split(/\s+/); if (!t || w.length > 3 || w.some(x => !/^\p{Lu}[\p{L}'-]*$/u.test(x))) return null;
  return { name: cap(w[0]), full: cap(t), title: title?.[1].toLowerCase() || '', marked, caps: t === t.toUpperCase() };
}
const titled = t => /^(mrs|ms|miss|lady|madame|mme|princess|queen)$/.test(t) ? 4 : /^(mr|lord|sir|monsieur|prince|king)$/.test(t) ? -4 : 0;
const listed = n => { const k = n.toLowerCase(), v = (WOMEN.has(k) ? 1 : 0) - (MEN.has(k) ? 1 : 0); return v * (EITHER.has(k) ? 0.5 : 3); };

// Splits talk from telling, and the narrator's own lines ("..." I said) from everyone else's. A quote left open at the end of a paragraph carries on in the next one.
function split(paras) {
  let told = '', said = '', mine = '';
  const ME = /^[\s,.—-]*(?:(?:said|asked|cried|replied|answered|returned|whispered|exclaimed|inquired|thought|observed|continued|repeated) I\b|I (?:\w+ly )?(?:say|said|ask|asked|cried|reply|replied|answer|answered|whisper|whispered|tell|told|call|called|shout|shouted|mutter|muttered|murmur|murmured|exclaimed|breathe|breathed|admit|admitted|continued|repeated|manage|managed|add|added|tease|teased)\b)/;
  for (let p of paras) {
    p = p.replace(/[‘’]/g, m => m === '’' ? "'" : '‘');
    if (!/["“”]/.test(p) && /(^|[\s(—])‘/.test(p)) p = p.replace(/‘/g, '“').replace(/'(?=$|[\s.,;:!?—)])/g, '”'); // British single quotes
    else p = p.replace(/‘/g, "'");
    let open = false; const bits = []; // [is it speech, words]
    for (const part of p.split(/(["“”])/)) { if (part === '“') open = true; else if (part === '”') open = false; else if (part === '"') open = !open; else if (part.trim()) bits.push([open, part]); }
    const own = bits.some(([q, t], k) => !q && bits[k - 1]?.[0] && ME.test(t)) || (bits.length > 1 && !bits[0][0] && /\bI (?:say|said|ask|asked|reply|replied|answer|answered|tell|told|call|called)\b[^.]*[,:]\s*$/.test(bits[0][1]));
    for (const [q, t] of bits) if (!q) told += t + ' '; else if (own) mine += t + ' | '; else said += t + ' | ';
    told += '\n';
  }
  return { told, said, mine };
}
const count = (t, r) => (t.match(r) || []).length;

// What a first-person narrator gives away about themselves
const SELF = [
  [/\bmy (late |dear |own |future |ex-?)*(husband|boyfriend|fiancé)\b/gi, 1.2], [/\bmy (late |dear |own |future |ex-?)*(wife|girlfriend|fiancée)\b/gi, -1.2],
  [/\bmy (\w+ )?(dress|gown|skirt|bra|panties|heels|lipstick|mascara|makeup|purse|handbag|blouse|petticoats?|bonnet|shawl|apron|breasts?|boobs|nipples|cleavage|ponytail|braids?|womb|pregnancy|bridesmaids?|maid|stockings|frock|curls|corset|earrings|manicure|bun|veil)\b/gi, 0.9],
  [/\bmy (\w+ )?(beard|stubble|moustache|mustache|cock|dick|erection|boxers|briefs|tie|necktie|waistcoat|razor|balls|groin|jaw|biceps|tux|tuxedo|pipe|cigar|goatee|whiskers)\b/gi, -0.8],
  [/\bI(?:'m| am| was|'ve been| had been| have been) (?:only |just |still |not |but |now |merely )?(?:a|an|the|her|his|your) (?:\w+ ){0,2}?(girl|woman|lady|mother|mom|daughter|sister|wife|widow|bride|princess|queen|governess|nun|waitress|actress|heiress|schoolgirl|mistress|witch)\b/gi, 3],
  [/\bI(?:'m| am| was|'ve been| had been| have been) (?:only |just |still |not |but |now |merely )?(?:a|an|the|her|his|your) (?:\w+ ){0,2}?(boy|man|guy|gentleman|father|dad|son|brother|husband|widower|bachelor|prince|king|bloke|lad|fellow|schoolboy|waiter|lord)\b/gi, -3],
  [/\b(?:as|like|being) (?:a|the only|another) (?:\w+ )?(?:woman|girl|lady)\b[^.]{0,40}\bI\b/gi, 0.8], [/\b(?:as|like|being) (?:a|the only|another) (?:\w+ )?(?:man|boy|guy|gentleman)\b[^.]{0,40}\bI\b/gi, -0.5],
  [/\b(?:call(?:s|ed|ing)?|made|makes|making|named) me (?:a |an |his |her |the )?(?:\w+ )?(?:girl|woman|lady|princess|miss|wife|mistress|daughter|sister|queen|bride)\b/gi, 2.5], [/\b(?:call(?:s|ed|ing)?|made|makes|making|named) me (?:a |an |his |her |the )?(?:\w+ )?(?:boy|man|sir|gentleman|husband|son|brother|mister|king|lad|fellow)\b/gi, -2.5],
  [/\bwe (?:girls|women|ladies)\b|\bus (?:girls|women)\b/gi, 2], [/\bwe (?:boys|men|lads|fellows)\b|\bus (?:boys|men|guys)\b/gi, -1],
  [/\bI (?:shaved|lit my pipe|lighted my pipe|took off my hat|raised my hat|lifted my hat|doffed)\b/gi, -1.2], [/\bI (?:curtse?yed|curtsied|blushed)\b/gi, 0.7],
  [/\b(?:he|his) [^.!?]{0,50}\b(?:kissed me|my waist|my lips|my hair|my hips|my thighs?)\b/gi, 0.7], [/\b(?:she|her) [^.!?]{0,50}\b(?:kissed me|my chest|my shoulders|my jaw)\b/gi, -0.6],
  [/\bI (?:kissed|kiss|married|marry|undress(?:ed)?|unbutton(?:ed)?) (?:him)\b/gi, 1], [/\bI (?:kissed|kiss|married|marry|undress(?:ed)?|unbutton(?:ed)?) (?:her)\b/gi, -1],
];
// What other people call them. Each kind of clue is capped, so one busy scene can't outvote the rest.
const CALLED = [[/(?:^|[,.!?|] ?)(?:miss|ma'am|madam|ma'amselle|mademoiselle|my lady|milady|sweetheart|baby girl|young lady|princess|darling girl|girl)(?= ?[,.!?|])/gi, 0.35], [/(?:^|[,.!?|] ?)(?:sir|mister|dude|bro|man|mate|old chap|old fellow|old man|my boy|young man|son|lad|your lordship|my lord)(?= ?[,.!?|])/gi, -0.3]];
const limit = (x, m) => Math.max(-m, Math.min(m, x));

export function analyse(sections, fix = {}) {
  // 1. Cut the book where a new chapter or a new narrator's name starts, even inside one long section
  const heads = new Map();
  const short = p => p.length < 70 && !/[,;]$|["“”]/.test(p) && p.split(' ').length < 11;
  for (const s of sections) for (const p of [s.title, ...s.paras]) if (short(p)) { const n = nameIn(p); if (n) heads.set(n.full, (heads.get(n.full) || 0) + 1); }
  const isHead = p => { if (!short(p)) return false; if (HEAD.test(p) && !/[a-z]{3}[.!?]$/.test(p)) return true; const n = nameIn(p); return !!n && (n.marked || heads.get(n.full) > 1 && (n.caps || listed(n.name))); };
  const segs = [];
  sections.forEach((s, si) => {
    let seg = { s: si, p: 0, heads: [s.title], body: [] }; segs.push(seg);
    s.paras.forEach((p, pi) => { if (isHead(p)) { if (seg.body.join(' ').length > 300) { seg = { s: si, p: pi, heads: [], body: [] }; segs.push(seg); } seg.heads.push(p); } else seg.body.push(p); });
  });

  // 2. Read each part: how it is told, and what it says
  const body = segs.map(g => g.body.join(' ').length); const people = new Map();
  segs.forEach((g, n) => {
    const { told, said, mine } = split(g.body), words = Math.max(1, count(told, /\S+/g)); g.told = told; g.said = said; g.mine = mine; g.words = words;
    g.first = count(told, /\b(?:I|me|my|mine|myself|I'm|I'd|I've|I'll)\b/g) / words; g.he = count(told, /\b(?:he|him|his|himself)\b/gi); g.she = count(told, /\b(?:she|her|hers|herself)\b/gi);
    g.plain = body[n] < 300 || (g.body.length > 5 && body[n] / g.body.length < 45) || (PLAIN.test(g.heads[0] || '') && body[n] < 6000);
    for (const m of told.matchAll(/(?<=[a-z,;] )(\p{Lu}\p{Ll}{2,})(?!\w)/gu)) people.set(m[1], (people.get(m[1]) || 0) + 1);
    for (const h of g.heads) { const x = nameIn(h); if (x && (x.marked || listed(x.name) || EITHER.has(x.name.toLowerCase()) || heads.get(x.full) > 1)) { g.name = x.name; g.full = x.full; g.title = x.title; g.marked = x.marked; } }
  });
  // A name only counts as a narrator if it turns up in the story too, so "Paris" or "Autumn" as a title is left alone
  for (const g of segs) if (g.name && !listed(g.name) && !EITHER.has(g.name.toLowerCase()) && !titled(g.title) && (people.get(g.name) || 0) < 3 && heads.get(g.full) < 2 && !g.heads.some(h => nameIn(h)?.marked)) g.name = g.full = null;

  // A name used once as a chapter title ("Dr John") is what the chapter is about, unless most chapters are titled that way
  const real = segs.filter(g => !g.plain), named = real.filter(g => g.name).length > real.length * 0.5;
  for (const g of segs) if (g.name && !g.marked && !named && segs.filter(x => x.name === g.name).length < 2) g.name = g.full = null;
  // "Story told by Walter", then chapters I, II, III: all his until somebody else takes over
  let holder = null; for (const g of segs) { if (g.name) holder = g.marked ? g : null; else if (holder && !g.plain && g.heads.every(h => !h.replace(CHAP, '').trim())) { g.name = holder.name; g.full = holder.full; g.title = holder.title; } }

  // 3. Is each person a he or a she? Look at the words that follow their name
  const STOP = set('the and but then when that this they there what with from have had not you your his her him she for was were are one two god lord english french monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december london england paris america new york sir miss mister missus mrs street road christmas bible');
  const names = [...people].filter(([n, c]) => c > 4 && !STOP.has(n.toLowerCase())).sort((a, b) => b[1] - a[1]).slice(0, 60).map(x => x[0]);
  for (const g of segs) if (g.name && !names.includes(g.name)) names.push(g.name);
  const gender = new Map(names.map(n => [n, { w: 0, m: 0 }]));
  const nameSet = new Set(names);
  for (const g of segs) for (const line of g.told.split(/(?<=[.!?])\s+|\n/)) {
    const found = line.match(/\p{Lu}\p{Ll}{2,}/gu)?.filter(x => nameSet.has(x)); if (!found || new Set(found).size !== 1) continue;
    const t = gender.get(found[0]), after = line.slice(line.indexOf(found[0]) + found[0].length), next = /\b(he|his|him|himself|she|her|hers|herself)\b/i.exec(after);
    if (next) t[/^h(e|is|im)/i.test(next[1]) && !/^her/i.test(next[1]) ? 'm' : 'w'] += /self$/i.test(next[1]) ? 2 : 1;
    if (new RegExp(`\\b(Miss|Mrs|Lady|Aunt|Madame|Princess|Queen)\\.? ${found[0]}`).test(line)) t.w += 2; if (new RegExp(`\\b(Mr|Sir|Lord|Uncle|Monsieur|Prince|King)\\.? ${found[0]}`).test(line)) t.m += 2;
  }
  const scoreName = (n, title = '') => { const t = gender.get(n) || { w: 0, m: 0 }, seen = limit(Math.log((t.w + 1) / (t.m + 1)) * Math.min(1, (t.w + t.m) / 5) * 2.2, 4.5); return titled(title) || listed(n) + seen; };

  // 4. Chapters told by "I": collect clues about the person speaking
  const firsts = segs.filter(g => !g.plain && g.first > 0.022);
  for (const g of segs) {
    g.isFirst = g.first > 0.022; if (g.plain) continue;
    if (g.isFirst) {
      let v = 0; for (const [r, w] of SELF) v += limit(count(g.told, r) * w, Math.abs(w) > 2 ? 5 : 2.4); for (const [r, w] of CALLED) v += limit(count(g.said, r) * w, 1.2);
      // Someone people talk to by name, but who is hardly ever named in the telling, is the narrator
      let best = null; for (const n of names) { const call = new RegExp(`(?:^|[,.!?|]) ?(?:\\w+ )?${n}(?= ?[,.!?|])`, 'g'), voc = count(g.said, call) - count(g.mine, call) * 2, nar = count(g.told, new RegExp(`\\b${n}\\b`, 'g')); const k = voc - nar * 3; if (k >= 2 && (!best || k > best.k)) best = { n, k }; }
      if (best) { g.guess = best.n; v += limit(scoreName(best.n) * Math.min(1, best.k / 4) * 0.8, 3); }
      g.own = v; g.other = Math.log((g.he + 4) / (g.she + 4)); // mostly "he" hints at a woman watching a man
    } else g.third = thirdScore(g, names, scoreName);
  }
  function thirdScore(g) {
    const ratio = Math.log((g.she + 3) / (g.he + 3)); let top = null, all = 0;
    for (const n of names) { const c = count(g.told, new RegExp(`\\b${n}\\b`, 'g')); if (!c) continue; const think = count(g.told, new RegExp(`\\b${n} (?:\\w+ly )?(?:felt|thought|knew|wondered|saw|heard|remembered|wished|wanted|realised|realized|noticed|hoped|tried|decided|looked|watched|stared)\\b`, 'g')); const k = c + think * 3; all += k; if (!top || k > top.k) top = { n, k }; }
    let v = ratio * 2.4; if (top) { const share = top.k / all; v += limit(scoreName(top.n), 3) * Math.min(1, share * 1.6); if (share > 0.25) g.about = top.n; }
    const mind = /\b(he|she) (?:\w+ly )?(?:felt|thought|knew|wondered|remembered|wished|wanted|realised|realized|noticed|hoped|supposed|understood|feared)\b/gi; let w = 0, m = 0; for (const x of g.told.matchAll(mind)) x[1].toLowerCase() === 'she' ? w++ : m++;
    return v + Math.log((w + 2) / (m + 2)) * 1.6;
  }

  // 5. Does the "I" change hands during the book? Follow the chapters in order and find the most likely line of narrators,
  // where every handover has a price. Only believe in two narrators if both sides have real clues of their own
  const open = firsts.filter(g => !g.name), lean = g => limit(g.own, 4) * 0.6 + limit(g.other, 2.5) * 0.9, PRICE = 1.6;
  const walk = list => { let a = 0, b = 0; return list.map(g => { const e = lean(g), x = Math.max(a, b - PRICE) + e, y = Math.max(b, a - PRICE) - e; a = x; b = y; return [x, y]; }); };
  const there = walk(open), back = walk([...open].reverse()).reverse(), sum = open.reduce((a, g) => a + lean(g), 0);
  open.forEach((g, i) => { const e = lean(g); g.line = (there[i][0] + back[i][0] - e) - (there[i][1] + back[i][1] + e); });
  // Strict turn-taking (her, him, her, him) is the commonest pattern in modern two-narrator books
  const turns = open.reduce((a, g, i) => a + (i % 2 ? -1 : 1) * lean(g), 0), all = open.reduce((a, g) => a + Math.abs(lean(g)), 0), alternate = open.length > 3 && Math.abs(turns) > all * 0.7 && Math.abs(turns) > open.length * 0.5;
  if (alternate) open.forEach((g, i) => { g.line = lean(g) * 2 + (i % 2 ? -1 : 1) * Math.sign(turns) * 2.5; });
  const mean = (l, f) => l.reduce((a, g) => a + f(g), 0) / (l.length || 1), her = open.filter(g => g.line > 0), him = open.filter(g => g.line <= 0), few = Math.max(2, open.length * 0.12);
  const gain = alternate ? 9 : open.length ? Math.max(...there.at(-1)) - Math.abs(sum) : 0;
  // In a real handover the two sides give opposite clues about themselves, not just about who is around them
  const herOwn = mean(her, g => limit(g.own, 4)), himOwn = mean(him, g => limit(g.own, 4)), herSees = mean(her, g => g.other), himSees = mean(him, g => g.other);
  const swaps = her.length >= few && him.length >= few && gain > 4 && ((herOwn > 0.4 && himOwn < -0.15 && herOwn - himOwn > 1.2) || (herSees > 0.8 && himSees < -0.8 && herOwn > -0.3 && himOwn < 0.3));
  const pool = open.reduce((a, g) => a + limit(g.own, 6), 0), poolOther = mean(open, g => g.other);

  // 6. Decide
  const fixedName = n => fix.names?.[n]; let last = 0; const key = g => g.s + ':' + g.p;
  for (const g of segs) {
    if (g.plain) { g.v = 0; continue; }
    if (g.name) { g.v = scoreName(g.name, g.title); if (Math.abs(g.v) < 1.5 && g.isFirst) g.v += limit(g.own, 2) + limit(g.other * 0.4, 1); g.why = 'name'; }
    else if (g.isFirst) {
      if (swaps) { g.v = g.line * 0.5; g.why = 'swap'; } else { g.v = limit(pool, 8) + poolOther * 0.4; g.why = 'one'; }
    } else { g.v = g.third; g.why = 'third'; }
  }
  // In a book told by one "I", a chapter where they mostly watch others is still theirs
  const ones = segs.filter(g => g.why === 'one'), thirds = segs.filter(g => g.why === 'third');
  if (ones.length > 2) for (const g of thirds) if (g.first > 0.006 || thirds.length < ones.length * 0.6) { g.v = ones[0].v; g.why = 'one'; }
  // A story that follows one person keeps one voice, unless the other side clearly has a good share of the chapters
  const he3 = segs.filter(g => g.why === 'third' && g.v < -1.2).length, she3 = segs.filter(g => g.why === 'third' && g.v > 1.2).length, less = Math.min(he3, she3), side3 = she3 >= he3 ? 1 : -1;
  if (less < (he3 + she3) * 0.25) for (const g of segs) if (g.why === 'third' && Math.sign(g.v) !== side3 && Math.abs(g.v) < 7) g.v = side3 * 1.3;
  // The same narrator keeps the same answer all the way through
  const byName = new Map(); for (const g of segs) if (g.name) { const a = byName.get(g.name) || []; a.push(g.v); byName.set(g.name, a); }
  const live = segs.filter(g => !g.plain), main = live.reduce((a, g) => a + Math.sign(g.v) * Math.min(3, Math.abs(g.v)) * Math.min(1, g.words / 1500), 0) >= 0 ? 1 : -1;
  return segs.map((g, n) => {
    let v = g.name ? byName.get(g.name).reduce((a, b) => a + b, 0) / byName.get(g.name).length : g.v, sure = Math.abs(v) >= 1.2, told = false;
    if (g.plain) { const nx = segs.slice(n).find(x => !x.plain); v = nx ? (nx.name ? byName.get(nx.name)[0] : nx.v) || main : last || main; sure = true; }
    else if (!sure && g.why !== 'name') v = v * 0.8 + (last || main) * 0.5;
    let who = (v >= 0) !== !!fix.flip ? 'Woman' : 'Man'; const f = fix.parts?.[key(g)] || (g.name && fixedName(g.name)); if (f) { who = f; sure = told = true; }
    last = (who === 'Woman') !== !!fix.flip ? 1 : -1;
    return { s: g.s, p: g.p, key: key(g), title: g.heads.filter(Boolean).slice(0, 2).join(' · ').slice(0, 80) || sections[g.s].title, name: g.name || null, guess: g.about || g.guess || null, who, sure, told, plain: g.plain, own: g.own, other: g.other, why: g.why, v: +v.toFixed(2) };
  });
}
// The part a paragraph belongs to
export const partAt = (parts, s, p) => { let r = null; for (const x of parts) { if (x.s > s || (x.s === s && x.p > p)) break; r = x; } return r; };
