// Builds ../data.js from open data sets. Usage: node build-data.mjs <folder with the downloads>
// Needs: kanji.json, n1..n5.csv, jm/*.json, kvg/kvg.xml, examples.utf  (sources listed in ../README.md)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const src = process.argv[2], here = path.dirname(fileURLToPath(import.meta.url));
const rd = f => fs.readFileSync(path.join(src, f), 'utf8');
const K = JSON.parse(rd('kanji.json'));
const isK = c => /[\u4e00-\u9fff々]/.test(c), hasK = s => [...s].some(isK);
const hira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const lvl = c => c === '々' ? 5 : (K[c]?.jlpt_new || 0);

// ---------- order: N5 to N1, most used first inside each level
const order = [5, 4, 3, 2, 1].flatMap(l => Object.keys(K).filter(c => K[c].jlpt_new === l).sort((a, b) => (K[a].freq || 9999) - (K[b].freq || 9999)));
const pos = new Map(order.map((c, i) => [c, i]));

// ---------- strokes + components
const xml = rd('kvg/kvg.xml'), kv = {};
for (const m of xml.matchAll(/<kanji id="kvg:kanji_([0-9a-f]+)">([\s\S]*?)<\/kanji>/g)) {
  const ch = String.fromCodePoint(parseInt(m[1], 16)); if (!K[ch] || !K[ch].jlpt_new) continue;
  const paths = [], root = { el: null, kids: [], n: 0 }, st = [root];
  for (const t of m[2].matchAll(/<g ([^>]*)>|<\/g>|<path [^>]*?\bd="([^"]+)"/g)) {
    if (t[0].startsWith('<g')) { const a = n => t[1].match(new RegExp(`kvg:${n}="([^"]*)"`))?.[1];
      const g = { el: a('element'), orig: a('original'), p: a('position'), part: a('part'), phon: a('phon'), kids: [], n: 0 }; st.at(-1).kids.push(g); st.push(g); }
    else if (t[0] === '</g>') st.pop();
    else { paths.push(t[2].replace(/\d+\.\d+/g, x => String(+(+x).toFixed(1)))); st.forEach(g => g.n++); }
  }
  kv[ch] = { paths, tree: root.kids[0] };
}
const NAMES = {'⻏':'village','⻖':'hill','艮':'stopping','𠂉':'person (top)','乚':'hook','皮':'skin','青':'blue','廿':'twenty','用':'use','勿':'must not','龷':'crossed hands','朮':'stem','余':'too much','兄':'older brother','屯':'camp','毌':'pierce','夬':'decide','忄':'heart','氵':'water','冫':'ice','扌':'hand','亻':'person','𠆢':'person (roof)','艹':'grass','⺾':'grass','辶':'road','⻌':'road','刂':'knife','灬':'fire','犭':'animal','礻':'altar','衤':'clothes','訁':'words','言':'words','宀':'roof','冖':'cover','广':'building','疒':'sickness','囗':'enclosure','攵':'strike','夂':'follow','夊':'go slowly','彳':'step','彡':'hair strokes','罒':'net','癶':'footsteps','隹':'small bird','頁':'head','殳':'weapon','戈':'spear','尸':'body','厂':'cliff','冂':'frame','勹':'wrap','匚':'box','匸':'hiding','卩':'seal','㔾':'seal','又':'right hand','廾':'two hands','幺':'tiny thread','巾':'cloth','弋':'stake','欠':'yawn','歹':'death','爫':'claw','爪':'claw','聿':'brush','豕':'pig','酉':'sake jar','釆':'separate','龶':'growing plant','丷':'horns','丶':'dot','丿':'slash','亠':'lid','儿':'legs','凵':'open box','厶':'private','士':'samurai','廴':'long stride','彐':'broom','彑':'snout','斤':'axe','王':'jewel / king','禾':'grain','⺮':'bamboo','竹':'bamboo','耂':'old man','虍':'tiger','覀':'west','貝':'shell (money)','⻊':'foot','足':'foot','釒':'metal','金':'metal / gold','飠':'food','糸':'thread','糹':'thread','阝':'hill / village','牜':'cow','⺶':'sheep','⺼':'flesh','丨':'stick','一':'one','亅':'hook','乙':'fishhook','二':'two','十':'ten','口':'mouth','立':'stand','隶':'reach','臣':'servant','氏':'clan','里':'village','寸':'measure','田':'rice field','曰':'say','日':'sun','月':'moon / flesh','木':'tree','皿':'dish','穴':'hole','羊':'sheep','甫':'grow','尚':'esteem','⺌':'small','⺍':'small','业':'row','卜':'fortune-telling','匕':'spoon','舛':'dancing legs','韋':'leather','鬲':'cauldron','爿':'bed','丬':'bed','戸':'door','門':'gate','車':'car','見':'see','至':'arrive','豆':'beans','辛':'spicy','辰':'dragon','巳':'snake','己':'oneself','已':'already'};
const compName = e => NAMES[e] || (K[e]?.jlpt_new || K[e]?.grade ? K[e].meanings?.[0]?.toLowerCase() : null) || null;
function comps(g) { // first level at which every part has a name
  const out = []; const seen = new Set();
  const walk = (n, d) => { for (const k of n.kids) { const nm = k.el && compName(k.el);
    if (nm && !(d === 0 && n.kids.length === 1 && k.kids.length)) { if (k.part && k.part !== '1' && seen.has(k.el)) continue; seen.add(k.el);
      let name = nm; if (k.el === '阝') name = k.p === 'right' ? 'village' : 'hill'; if (k.el === '月') name = k.p === 'left' || k.p === 'bottom' ? 'flesh / moon' : 'moon'; out.push([k.el, name]); }
    else walk(k, d + 1); } };
  walk(g, 0); return out.length < 2 ? [] : out.slice(0, 5);
}
const phonOf = g => { let r = null; const w = n => { if (n.phon && !r) r = n.phon; n.kids.forEach(w); }; w(g); return r; };

// ---------- lookalikes
const PAIRS = '未末 土士 困因囚 己已巳 千干于 午牛 大犬太 人入 刀力 石右 貝見具 白自百 鳥烏島 候侯 微徴 待持侍特 績積責 複復腹 観歓勧権 検険験 綱網 縁緑録 拾捨 招紹昭 輸輪論 遺遣 哀衰 辛幸 氷永水 住往注柱 皿血 名各 話語 閉開問間聞関 牧枚 若苦 券巻 埋理 委季 技枝 老考孝 減滅感 倍部陪 低底抵 議義儀 側測則 径経軽 健建 構講購 精清情晴請静 紙低 使便 師帥 薄簿 裁栽載 徒従 防妨坊 適滴敵 漢難 暮墓幕募 職識織 率卒 堂党常 申由甲 失矢 夫天 比北 宇字 官管宮 遠園 曲典 旅族 件仲 材村林 渇喝 娘嬢 眠眼 粉紛 秒砂 到倒 荷何 途余 宅宇 予矛 束東 船般 弟第 坂板版販 副福富 群郡 彼波破被 像象 域城 郵垂'.split(' ');
const bag = c => { const o = {}; const w = g => { if (g.el && g !== kv[c].tree) o[g.el] = Math.max(o[g.el] || 0, g.n); g.kids.forEach(w); }; if (kv[c]?.tree) w(kv[c].tree); return o; };
const pool = Object.keys(kv), bags = Object.fromEntries(pool.map(c => [c, bag(c)]));
function similar(c) { const A = bags[c], sA = Object.values(A).reduce((a, b) => a + b, 0) || 1; const cur = PAIRS.filter(p => p.includes(c)).flatMap(p => [...p]).filter(x => x !== c && K[x]);
  const rest = pool.filter(x => x !== c && !cur.includes(x)).map(x => { const B = bags[x], sB = Object.values(B).reduce((a, b) => a + b, 0) || 1; let s = 0; for (const e in A) if (B[e]) s += Math.min(A[e], B[e]);
    return [x, 2 * s / (sA + sB) - Math.abs(kv[c].paths.length - kv[x].paths.length) * .05 + (lvl(x) > 1 ? .08 : 0)]; }).filter(x => x[1] > .3).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  return [...new Set([...cur, ...rest])].slice(0, 5); }

// ---------- dictionary
const csv = t => { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; } else f += c; } return rows; };
const jlpt = new Map(); for (const n of [1, 2, 3, 4, 5]) for (const [e, r] of csv(rd(`n${n}.csv`)).slice(1)) if (e && r) for (const x of e.split(/[;、\/]/)) jlpt.set(x.trim() + '|' + hira(r.split(/[;、\/]/)[0].trim()), n);
const jm = JSON.parse(fs.readFileSync(path.join(src, 'jm', fs.readdirSync(path.join(src, 'jm'))[0]), 'utf8')).words;
const RD = {'私':'わたし','明日':'あした','今日':'きょう','昨日':'きのう','今年':'ことし','今朝':'けさ','何':'なに','家':'いえ','日本':'にほん','一人':'ひとり','二人':'ふたり','大人':'おとな','方':'ほう','上手':'じょうず','下手':'へた','人':'ひと','行く':'いく','良い':'よい','中':'なか','他':'ほか','後':'あと','前':'まえ','間':'あいだ','時':'とき','所':'ところ','物':'もの','者':'もの','年':'とし','日':'ひ','月':'つき','君':'きみ','僕':'ぼく','側':'そば','父':'ちち','母':'はは','彼':'かれ','身体':'からだ','体':'からだ','顔':'かお','声':'こえ','外':'そと','内':'うち','上':'うえ','下':'した','言う':'いう','金':'かね','風':'かぜ','町':'まち','街':'まち','角':'かど','汚い':'きたない'};
const reads = new Map(), entries = [], valid = new Map();
for (const w of jm) { for (const k of w.kanji) { if (k.tags.some(t => /^(oK|iK|rK|sK)$/.test(t))) continue;
  const rs = w.kana.filter(r => r.appliesToKanji.includes('*') || r.appliesToKanji.includes(k.text)); if (!rs.length) continue;
  if (!valid.has(k.text)) valid.set(k.text, new Set()); rs.forEach(r => valid.get(k.text).add(hira(r.text)));
  const best = rs.find(r => r.common) || rs[0]; if (!reads.has(k.text) || (k.common && !reads.get(k.text).c)) reads.set(k.text, { r: hira(best.text), c: k.common });
  if (!k.common || !hasK(k.text)) continue;
  const s = w.sense.filter(s => s.appliesToKanji.includes('*') || s.appliesToKanji.includes(k.text)); if (!s.length) continue;
  const rr = rs.find(r => jlpt.has(k.text + '|' + hira(r.text))) || best;
  entries.push({ w: k.text, r: hira(rr.text), kata: rr.text !== hira(rr.text), pos: s[0].partOfSpeech[0], uk: s[0].misc.includes('uk'), odd: s[0].misc.some(m => /^(arch|obs|vulg|derog|X|sl|on-mim|rare|dated)$/.test(m)) || s[0].partOfSpeech.some(p => /suf|pref|ctr/.test(p)), first: k === w.kanji[0], g: s.slice(0, 2).map(x => x.gloss.slice(0, 3).map(y => y.text).join(', ')) }); } }
for (const [k, v] of Object.entries(RD)) reads.set(k, { r: v, c: true });

// ---------- align kana to each kanji
const dak = { 'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ','た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ' }, han = { 'は':'ぱ','ひ':'ぴ','ふ':'ぷ','へ':'ぺ','ほ':'ぽ' };
const kr = c => { const k = K[c]; if (!k) return []; const b = new Set(); k.readings_on.forEach(r => b.add(hira(r).replace(/-/g, ''))); k.readings_kun.forEach(r => { r = hira(r).replace(/-/g, ''); b.add(r.split('.')[0]); b.add(r.replace('.', '')); }); return [...b].filter(Boolean); };
const vars = c => { const o = new Set(); for (const r of kr(c)) for (const s of [r, dak[r[0]] && dak[r[0]] + r.slice(1), han[r[0]] && han[r[0]] + r.slice(1)].filter(Boolean)) { o.add(s); if (/[つちくき]$/.test(s) && s.length > 1) o.add(s.slice(0, -1) + 'っ'); } return [...o]; };
function align(w, r) { const cs = [...w]; const go = (i, j) => { if (i === cs.length) return j === r.length ? [] : null; const c = cs[i];
    if (!isK(c)) { if (hira(c) === r[j]) { const t = go(i + 1, j + 1); return t && [[c], ...t]; } return null; }
    for (const v of vars(c === '々' ? cs[i - 1] : c).sort((a, b) => b.length - a.length)) if (r.startsWith(v, j)) { const t = go(i + 1, j + v.length); if (t) return [[c, v], ...t]; } return null; };
  const a = go(0, 0); if (a) return a;
  const parts = w.match(/[\u4e00-\u9fff々]+|[^\u4e00-\u9fff々]+/g); const re = new RegExp('^' + parts.map(p => isK(p[0]) ? '(.+?)' : '(' + hira(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')').join('') + '$'); const m = r.match(re); return m ? parts.map((p, i) => isK(p[0]) ? [p, m[i + 1]] : [p]) : null; }
const ruby = a => a.map(([t, r]) => r ? `{${t}|${r}}` : t).join('');

// ---------- example corpus
const L = rd('examples.utf').split(/\r?\n/), sents = [], idx = new Map(), use = new Map();
for (let i = 0; i + 1 < L.length; i++) { if (!L[i].startsWith('A: ') || !L[i + 1].startsWith('B: ')) continue; const [ja, en0] = L[i].slice(3).split('\t'); if (!en0) continue;
  const toks = L[i + 1].slice(3).trim().split(/\s+/).map(t => { const m = t.match(/^([^(\[{~|]+)(?:\|\d+)?(?:\(([^)]*)\))?(?:\[\d+\])?(?:\{([^}]*)\})?(~?)$/); return m && { h: m[1], r: m[2] && !m[2].startsWith('#') ? hira(m[2]) : null, s: m[3] || m[1], ok: !!m[4] }; }).filter(Boolean);
  const id = sents.push({ ja, en: en0.replace(/#ID=.*/, ''), toks }) - 1; for (const h of new Set(toks.map(t => t.h))) { use.set(h, (use.get(h) || 0) + 1); if (ja.length <= 38 && ja.length >= 7) { if (!idx.has(h)) idx.set(h, []); idx.get(h).push(id); } } }
const KURU = s => /^来(た|て|ま|ちゃ|そう|や)/.test(s) ? 'き' : /^来(な|ら|さ|い|よ)/.test(s) ? 'こ' : 'く';
function tokRuby(t) { if (!hasK(t.s)) return t.s; if (/^来/.test(t.s) && t.h === '来る') return `{来|${KURU(t.s)}}` + t.s.slice(1);
  const r = t.r || reads.get(t.h)?.r; if (!r || !hasK(t.h)) return null; const a = align(t.h, r); if (!a) return null; if (t.s === t.h) return ruby(a);
  let j = 0, out = ''; for (const [x, y] of a) { if (y) { if (!t.s.startsWith(x, j)) return null; out += `{${x}|${y}}`; j += x.length; } else if (t.s[j] === x) { out += x; j++; } else break; }
  const rest = t.s.slice(j); return hasK(rest) ? null : out + rest; }
function sentRuby(s, w) { let i = 0, o = '', hit = false; for (const t of s.toks) { const p = s.ja.indexOf(t.s, i); if (p < 0) { if (hasK(t.s)) return null; continue; } const gap = s.ja.slice(i, p); if (hasK(gap)) return null; const r = tokRuby(t); if (r == null) return null; const me = !hit && t.h === w.w; if (me) hit = true; o += gap + (me ? `<${r}>` : r); i = p + t.s.length; }
  const end = s.ja.slice(i); return hasK(end) || !hit ? null : o + end; }
const BAD = /セックス|殺|自殺|死体|レイプ|強姦|ナチ|裸|売春|麻薬|sex|rape|naked|suicide/i;
// counters whose sound changes after a number: the corpus gives no reading, so skip those sentences
const IRREG = /[134680１３４６８０一三四六八十百何]\{分\|ふん|[13680１３６８０一三六八十百何]\{[本杯匹]\||(?<![\d０-９])[12１２一二]\{人\|にん|[\d０-９一二三四五六七八九十]\{日\|ひ|(?<![\d０-９])[1-9１-９]\{日\|にち|\{[三何]\|[^}]+\}\{[本杯匹]\|[ほはひ]|\{[一三四六八十]\|[^}]+\}\{分\|ふん|\{[一二三四五六七八九十]\|[^}]+\}\{日\|ひ|\{七\|しち\}\{歳/;
function sentences(w) { const c = (idx.get(w.w) || []).map(id => sents[id]).filter(s => !BAD.test(s.ja + s.en) && s.toks.some(t => t.h === w.w && (!t.r || t.r === w.r)) && (valid.get(w.w)?.size === 1 || s.toks.some(t => t.h === w.w && t.r === w.r) || reads.get(w.w)?.r === w.r))
    .map(s => [s, Math.abs(s.ja.length - 16) + [...s.ja].filter(x => isK(x) && lvl(x) < 2).length * 6 - (s.toks.some(t => t.h === w.w && t.ok) ? 8 : 0)]).sort((a, b) => a[1] - b[1]);
  const out = [], heads = new Set(); for (const [s] of c) { const h = s.ja.slice(0, 5), e = s.ja.slice(-7); if (heads.has(h) || heads.has(e)) continue; const r = sentRuby(s, w); if (!r || IRREG.test(r)) continue; heads.add(h); heads.add(e); out.push([r, s.en.trim()]); if (out.length >= 6) break; } return out; }

// ---------- plausible wrong readings
const stems = c => [...new Set([...(K[c]?.readings_on || []), ...(K[c]?.readings_kun || []).map(x => x.split('.')[0])].map(x => hira(x).replace(/-/g, '')))];
function wrong(w) { const ok = valid.get(w.w) || new Set([w.r]), o = new Set(), a = w.a; const add = s => { if (s && s !== w.r && !ok.has(s) && !/んっ|っっ|っ$|^っ|っ[あいうえおん]/.test(s)) o.add(s); };
  a.forEach(([c, r], i) => { if (!r || c.length > 1) return; for (const v of stems(c)) if (v !== r && v.length <= 4) add(a.map((x, j) => j === i ? v : x[1] || hira(x[0])).join('')); });
  const R = w.r; const sw = [[/ょう/, 'ょ'], [/ゅう/, 'ゅ'], [/おう|こう|そう|とう|のう|ほう|もう|ろう/, m => m[0]], [/ょ(?!う)/, 'ょう'], [/ゅ(?!う)/, 'ゅう'], [/っ/, 'つ'], [/が/, 'か'], [/ぎ/, 'き'], [/ご/, 'こ'], [/じ/, 'し'], [/ず/, 'す'], [/だ/, 'た'], [/で/, 'て'], [/ど/, 'と'], [/ば/, 'は'], [/ぶ/, 'ふ'], [/か/, 'が'], [/し/, 'じ'], [/せい/, 'しょう'], [/けん/, 'げん'], [/ん/, 'く']];
  for (const [x, y] of sw) { const stem = a.filter(t => t[1]).length; if (stem) { let k = 0; add(a.map(t => { if (!t[1]) return hira(t[0]); if (k++) return t[1]; return t[1].replace(x, y); }).join('')); add(a.map(t => t[1] ? t[1].replace(x, y) : hira(t[0])).join('')); } } return [...o].slice(0, 8); }

// ---------- pick words
const byK = new Map(); for (const e of entries) for (const c of new Set(e.w)) if (pos.has(c)) { if (!byK.has(c)) byK.set(c, []); byK.get(c).push(e); }
const taken = new Map(), data = [], dropped = []; let noS = 0;
for (const c of order) { const me = pos.get(c), k = K[c];
  const cand = (byK.get(c) || []).filter(e => !e.kata && e.w.length <= 6).map(e => { const j = jlpt.get(e.w + '|' + e.r) || 0, u = use.get(e.w) || 0; let s = Math.log2(1 + u) * 1.1 + ({ 5: 5, 4: 5, 3: 6, 2: 5, 1: k.jlpt_new === 1 ? 5 : 1, 0: 0 })[j];
      for (const x of e.w) if (isK(x) && x !== c) { if (lvl(x) < 2) s -= 5; else if (pos.has(x) && pos.get(x) > me) s -= 2; } if (e.uk) s -= 5; if (e.odd) s -= 6; if (!e.first) s -= 3; if (e.w.length > 4) s -= 2; if (taken.has(e.w)) s -= 3; if (!idx.has(e.w)) s -= 4; return { e, s, j, u }; }).sort((a, b) => b.s - a.s);
  const out = [], rs = {}; for (let pass = 0; pass < 2 && out.length < 4; pass++) for (const x of cand) { if (out.length >= 4 || out.some(o => o.e === x.e || o.e.w === x.e.w)) continue; if (x.s < 2 && out.length >= 2) continue; const a = x.a || (x.a = align(x.e.w, x.e.r)); if (!a) continue; const r = a.find(t => t[0].includes(c))?.[1]; if (!pass && (rs[r] || 0) >= 2) continue; rs[r] = (rs[r] || 0) + 1; out.push(x); }
  const words = out.map(({ e, j, a }) => { taken.set(e.w, 1); const w = { w: e.w, r: e.r, a }; const s = sentences(w); if (!s.length) noS++; return { f: ruby(a), g: e.g, p: /^v/.test(e.pos) ? 'v' : /^adj/.test(e.pos) ? 'a' : /^adv/.test(e.pos) ? 'd' : 'n', j, x: wrong(w), s }; });
  if (!words.length) { dropped.push(c); continue; }
  const ph = kv[c]?.tree && phonOf(kv[c].tree); const phr = ph && ph !== c && K[ph] ? k.readings_on.map(hira).filter(r => K[ph].readings_on.map(hira).includes(r))[0] : null;
  data.push({ k: c, l: k.jlpt_new, m: k.meanings.slice(0, 4).map(x => x.toLowerCase()), on: k.readings_on.map(hira), ku: k.readings_kun, c: comps(kv[c].tree), ph: phr ? [ph, phr] : 0, z: similar(c), st: kv[c].paths, w: words }); }
// meaning of every lookalike that is not itself in the list
const extra = {}; for (const d of data) for (const z of d.z) if (!data.some(x => x.k === z)) extra[z] = K[z].meanings.slice(0, 2).map(x => x.toLowerCase());
fs.writeFileSync(path.join(here, '..', 'data.js'), 'window.KDATA=' + JSON.stringify(data) + ';\nwindow.KEXTRA=' + JSON.stringify(extra) + ';\n');
const W = data.flatMap(d => d.w); console.log({ dropped: dropped.join(''), levels: [5, 4, 3, 2, 1].map(l => 'N' + l + ' ' + data.filter(d => d.l === l).length).join(', '), kanji: data.length, words: W.length, few: data.filter(d => d.w.length < 2).map(d => d.k).join(''), noSent: noS, sent: W.reduce((a, w) => a + w.s.length, 0), noComp: data.filter(d => d.c.length < 2).map(d => d.k).join(''), fewWrong: W.filter(w => w.x.length < 3).length, noSim: data.filter(d => d.z.length < 3).map(d => d.k).join(''), MB: fs.statSync(path.join(here, '..', 'data.js')).size / 1e6 });
for (const c of ['情', '政', '来', '未', '難', '優']) { const d = data.find(x => x.k === c); if (d) console.log(JSON.stringify({ ...d, st: d.st.length, w: d.w.map(w => ({ ...w, s: w.s.slice(0, 2) })) })); }
