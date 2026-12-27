'use strict';
const D = window.KDATA, X = window.KEXTRA, BY = Object.fromEntries(D.map(d => [d.k, d]));
const KEY = 'sumi.v1', STEP = [1, 2, 4, 8, 16, 35, 75, 150, 300]; // days between reviews
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.random() * a.length | 0];
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a "day" turns over at 04:00 local time
const today = () => { const d = new Date(Date.now() - 4 * 36e5); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

/* ---------- state ---------- */
const fresh = () => ({ v: 1, kan: {}, next: [], day: { d: 0, n: 0, r: 0 }, run: { d: 0, n: 0 }, pause: null, tested: false, set: { per: 4, limit: 40, furi: true, say: true, lv: [3, 2, 1], tab: 5, pace: 'normal' } });
function clean(o) { // accept only the shape we know (used for saved state and restored backups)
  const f = fresh();
  if (!o || typeof o !== 'object' || o.v !== 1 || !o.kan || typeof o.kan !== 'object') return null;
  const n = (v, d, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d;
  for (const k in o.kan) {
    if (!BY[k]) continue;
    const c = o.kan[k] || {}, r = f.kan[k] = {};
    if (c.known) r.known = 1;
    if (typeof c.note === 'string' && c.note) r.note = c.note.slice(0, 500);
    if (Number.isFinite(c.st)) Object.assign(r, { st: n(c.st, 0, 0, STEP.length - 1), due: n(c.due, 0, 0, 1e6), lap: n(c.lap, 0, 0, 999), miss: BY[k].w.map((_, i) => n(c.miss?.[i], 0, 0, 99)), ...(c.pile ? { pile: 1 } : {}), ...(Array.isArray(c.w) && c.w.length && c.w.every(i => BY[k].w[i]) ? { w: c.w.slice(0, 8) } : {}) });
  }
  if (Array.isArray(o.next)) f.next = o.next.filter(k => BY[k]);
  if (o.day) f.day = { d: n(o.day.d, 0, 0, 1e6), n: n(o.day.n, 0, 0, 999), r: n(o.day.r, 0, 0, 9999) };
  if (o.run) f.run = { d: n(o.run.d, 0, 0, 1e6), n: n(o.run.n, 0, 0, 99999) };
  f.pause = Number.isFinite(o.pause) ? Math.round(o.pause) : null;
  f.tested = !!o.tested;
  if (o.set) f.set = { per: n(o.set.per, 4, 1, 10), limit: n(o.set.limit, 40, 5, 150), tab: n(o.set.tab, 5, 1, 5), pace: Object.hasOwn(PACE, o.set.pace) ? o.set.pace : 'normal', furi: o.set.furi !== false, say: o.set.say !== false, lv: Array.isArray(o.set.lv) ? [5, 4, 3, 2, 1].filter(l => o.set.lv.includes(l)) : f.set.lv };
  return f;
}
function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) || fresh(); } catch { return fresh(); } }
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Could not save. The tablet storage may be full.'); } }
const rec = k => S.kan[k] || (S.kan[k] = {});
const learning = k => Number.isFinite(S.kan[k]?.st);
const isNew = k => !learning(k) && !S.kan[k]?.known;
const now = () => S.pause ?? today();
function day() { const t = today(); if (S.day.d !== t) { S.day = { d: t, n: 0, r: 0 }; save(); } return S.day; }
const dueList = () => Object.keys(S.kan).filter(k => learning(k) && !S.kan[k].known && S.kan[k].due <= now()).sort((a, b) => S.kan[a].due - S.kan[b].due || S.kan[a].st - S.kan[b].st);
const inLevels = () => D.filter(d => S.set.lv.includes(d.l)).sort((x, y) => y.l - x.l || Math.ceil(x.st.length / 4) - Math.ceil(y.st.length / 4));
const newList = () => [...new Set([...S.next, ...inLevels().map(d => d.k)])].filter(isNew);
const plan = () => { const d = day(); return S.pause !== null ? { n: [], r: [] } : { n: newList().slice(0, Math.max(0, S.set.per - d.n)), r: dueList().slice(0, Math.max(0, S.set.limit - d.r)) }; };
const streak = () => S.run.d >= today() - 1 ? S.run.n : 0;
function tick() { const t = today(); if (S.run.d !== t) { S.run = { d: t, n: streak() + 1 }; save(); } }
const pile = () => Object.keys(S.kan).filter(k => S.kan[k].pile && !S.kan[k].known);
const PACE = { often: .5, normal: 1, rarely: 2 }; // how soon reviews come back
const gapAt = st => Math.max(1, Math.round(STEP[st] * PACE[S.set.pace]));
function grade(k, bad) { // 0 mistakes: up. 1: same step again. 2+: two steps back
  const c = rec(k);
  if (!bad) c.st = Math.min(STEP.length - 1, c.st + 1);
  else if (bad > 1) { c.st = Math.max(0, c.st - 2); c.lap++; }
  if (c.lap >= 3 && bad) c.pile = 1;
  if (c.pile && c.st >= 4 && !bad) { delete c.pile; c.lap = 0; }
  const gap = gapAt(c.st);
  c.due = today() + gap + (gap > 7 ? Math.round((Math.random() - .5) * gap * .15) : 0);
}
function pauseOn() { S.pause = today(); save(); home(); }
function pauseOff() {
  const away = Math.max(0, today() - S.pause);
  for (const k in S.kan) if (learning(k)) S.kan[k].due += away;
  if (S.run.d >= S.pause - 1) S.run.d += away;
  S.pause = null; save(); home();
}

/* ---------- text + voice ---------- */
const I = {
  say: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>'
};
// {漢字|かんじ} marks a reading, <...> marks the studied word inside a sentence
const ruby = f => esc(f).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
const plain = f => f.replace(/\{([^|{}]+)\|[^{}]+\}/g, '$1').replace(/[<>]/g, '');
const kana = f => f.replace(/\{[^|{}]+\|([^{}]+)\}/g, '$1').replace(/[<>]/g, '');
const sayBtn = f => `<button class="ico" data-say="${esc(plain(f))}" aria-label="Listen">${I.say}</button>`;
const sentHtml = ([f, en]) => `<div class="sent ${S.set.furi ? '' : 'nof'}" lang="ja">${ruby(f).replace('&lt;', '<mark>').replace('&gt;', '</mark>')}${sayBtn(f)}<p lang="en">${esc(en)}</p></div>`;
let voice = null, warned = false;
const synth = window.speechSynthesis;
const findVoice = () => { voice = synth?.getVoices().filter(v => /^ja/i.test(v.lang)).sort((a, b) => b.localService - a.localService)[0] || null; };
if (synth) { findVoice(); synth.addEventListener?.('voiceschanged', findVoice); }
function say(t, auto) {
  if (auto && !S.set.say) return;
  findVoice();
  if (!synth || (!voice && synth.getVoices().length)) { if (!auto || !warned) toast('No Japanese voice on this device yet. In Android settings, open Text-to-speech and install Japanese.'); warned = true; return; }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(t); if (voice) u.voice = voice; u.lang = 'ja-JP'; u.rate = .9; synth.speak(u);
}
let tt;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4200); }
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); });

/* ---------- screen helpers ---------- */
let keys = null, leave = null, anim = 0;
document.addEventListener('keydown', e => { if (keys && !/INPUT|TEXTAREA/.test(e.target.tagName)) keys(e); });
addEventListener('popstate', () => { if (leave) leave(); }); // Android back button
function show(html, title, back) {
  keys = null; anim++; synth?.cancel();
  app.innerHTML = (title === undefined ? '' : `<div class="top"><button class="ico" id="back" aria-label="Back">${I.back}</button><h1>${title}</h1><span class="sp"></span><span id="tr"></span></div>`) + html;
  scrollTo(0, 0);
  leave = title === undefined ? null : back || home;
  if (leave && !history.state?.inside) history.pushState({ inside: 1 }, '');
  on('back', () => history.back());
}
function on(id, f) { const e = document.getElementById(id); if (e) e.onclick = f; }
const GRID = '<path class="grid" d="M54.5 0V109M0 54.5H109"/>';
const strokes = (d, cls = '') => d.st.map(p => `<path class="ink ${cls}" d="${p}"/>`).join('');
function animate(svg, d) {
  const id = ++anim;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { svg.innerHTML = GRID + strokes(d); return; }
  svg.innerHTML = GRID + strokes(d, 'ghost');
  let i = 0;
  const go = () => {
    if (id !== anim || !svg.isConnected || i >= d.st.length) return;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d.st[i++]); p.setAttribute('class', 'ink'); svg.append(p);
    const L = p.getTotalLength(); p.style.strokeDasharray = L;
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 160 + L * 5, easing: 'ease-in-out' }).onfinish = () => { p.style.strokeDasharray = ''; setTimeout(go, 70); };
  };
  go();
}

/* ---------- home ---------- */
function nextText() { // a card already due but not offered is held back by the daily limit, so it comes tomorrow
  const n = Object.keys(S.kan).filter(k => learning(k) && !S.kan[k].known).map(inDays);
  return n.length ? `Next review ${when(Math.max(1, Math.min(...n)))}.` : 'Come back tomorrow, or just read a little.';
}
function stats() {
  const l = Object.keys(S.kan).filter(k => learning(k) && !S.kan[k].known);
  const cell = (n, t, c) => `<div class="${c}"><b>${n}</b><span>${t}</span></div>`;
  return `<div class="stats">${cell(l.filter(k => S.kan[k].st < 4).length, 'fresh', 'a')}${cell(l.filter(k => S.kan[k].st >= 4).length, 'solid', 'b')}${cell(Object.keys(S.kan).filter(k => S.kan[k].known).length, 'known', '')}</div>`;
}
function home() {
  const p = plan(), any = Object.keys(S.kan).some(learning), wait = dueList().length - p.r.length;
  const [h, sub] = S.pause !== null ? ['Paused', 'Nothing is piling up. Your cards wait exactly where you left them.']
    : p.r.length ? [`${p.r.length} to review`, wait > 0 ? `${wait} more wait for another day because of your daily limit.` : 'Review first, then take a lesson if you feel like it.']
    : ['Nothing to review', any ? nextText() : 'Start with your first lesson.'];
  const main = S.pause !== null ? '<button class="btn go" id="res">Continue studying</button>' : `<div class="duo"><button class="btn go" id="les">Lessons</button><button class="btn ${p.r.length ? 'go' : ''}" id="rev" ${p.r.length ? '' : 'disabled'}>Review${p.r.length ? ' · ' + p.r.length : ''}</button></div>`;
  show(`<div class="top"><span class="logo" lang="ja">墨</span><h1>Sumi</h1><span class="sp"></span><button class="ico" id="set" aria-label="Settings">${I.gear}</button></div>
  <div class="home"><div>
  <div class="perch"></div><div class="hero"><h2>${h}</h2><p class="dim">${sub}</p><p class="run">${streak() ? `${streak()} day${streak() > 1 ? 's' : ''} in a row${S.run.d === today() ? ' · today is done' : ' · one lesson or review keeps it'}` : 'One lesson or review starts your streak.'}</p>${main}</div>${any ? stats() : ''}
  <div class="menu nav"><button id="mine"><i lang="ja" aria-hidden="true">私</i><span>My kanji</span><span>${Object.keys(S.kan).filter(learning).length ? 'what you learned and when it returns' : 'nothing learned yet'}</span></button>
  <button id="read" ${any ? '' : 'disabled'}><i lang="ja" aria-hidden="true">読</i><span>Read sentences</span><span>from your words</span></button>
  <button id="look" ${any ? '' : 'disabled'}><i lang="ja" aria-hidden="true">似</i><span>Lookalikes</span><span>tell similar kanji apart</span></button>
  <button id="pile" ${pile().length ? '' : 'disabled'}><i lang="ja" aria-hidden="true">難</i><span>Trouble pile</span><span>${pile().length ? pile().length + ' to drill' : 'empty'}</span></button>
  <button id="all"><i lang="ja" aria-hidden="true">全</i><span>All kanji</span><span>N5 to N1</span></button>
  ${S.pause === null && any ? '<button id="pau"><i lang="ja" aria-hidden="true">休</i><span>Pause</span><span>freeze all reviews</span></button>' : ''}</div>
  ${!S.tested && !any ? '<button class="btn" id="test" style="width:100%">Skip what you know: quick level test</button>' : ''}</div></div>`);
  CAT.el.classList.remove('talk'); $('.perch').append(CAT.next());
  on('set', settings); on('les', lessons); on('rev', () => session({ n: [], r: p.r }));
  on('res', pauseOff); on('pau', pauseOn); on('test', levelTest); on('read', reading); on('look', lookDrill); on('pile', () => drill(shuf(pile()).slice(0, 12))); on('all', list); on('mine', mine);
}

/* ---------- lessons: two kanji each, level by level, taken whenever you like ---------- */
function lessonsOf(l) {
  const ks = D.filter(d => d.l === l).sort((x, y) => Math.ceil(x.st.length / 4) - Math.ceil(y.st.length / 4)).map(d => d.k);
  return ks.flatMap((_, i) => i % 2 ? [] : [ks.slice(i, i + 2)]);
}
const lessonDone = ks => !ks.some(isNew);
const startLesson = ks => session({ r: [], n: ks.filter(isNew) });
function lessons() {
  const l = S.set.tab, all = lessonsOf(l), at = all.findIndex(x => !lessonDone(x)), picks = S.next.filter(isNew).slice(0, 2);
  const row = (ks, i, state) => `<button data-i="${i}" ${state === 'Locked' ? 'disabled' : ''} class="${state === 'Ready' ? 'ready' : ''}"><i lang="ja" aria-hidden="true">${ks[0]}</i><span>${i < 0 ? 'Your picks' : 'Lesson ' + (i + 1)}<small lang="ja">${ks.map(k => k + ' · ' + plain(BY[k].w[S.kan[k]?.w?.[0] ?? bestWord(BY[k], ks)].f)).join('　')}</small></span><span>${state}</span></button>`;
  show(`<div class="row tabs">${[5, 4, 3, 2, 1].map(n => `<button class="btn ${n === l ? 'on' : ''}" data-t="${n}">N${n}</button>`).join('')}</div>
  <div class="menu les">${picks.length ? row(picks, -1, 'Ready') : ''}${all.map((ks, i) => row(ks, i, lessonDone(ks) ? 'Done' : i === at ? 'Ready' : 'Locked')).join('')}</div>`, 'Lessons');
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.set.tab = +b.dataset.t; save(); lessons(); });
  app.querySelectorAll('.les button').forEach(b => b.onclick = () => { const i = +b.dataset.i, ks = i < 0 ? picks : all[i]; if (lessonDone(ks)) detail(ks[0], lessons); else startLesson(ks); });
  $('.les .ready')?.scrollIntoView({ block: 'center' });
}

/* ---------- my kanji: what is learned and when each one comes back ---------- */
const inDays = k => Math.max(0, S.kan[k].due - now());
const when = n => n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
function mine() {
  const mineK = Object.keys(S.kan).filter(k => learning(k) && !S.kan[k].known).sort((x, y) => S.kan[x].due - S.kan[y].due);
  const known = Object.keys(S.kan).filter(k => S.kan[k].known);
  const tile = (k, t) => `<button class="k mk ${S.kan[k].known ? 'known' : S.kan[k].pile ? 'bad' : S.kan[k].st >= 4 ? 'solid' : 'learn'}" data-k="${k}" aria-label="${k}, ${t}"><span lang="ja">${k}</span><small>${t}</small></button>`;
  const group = (title, ks, label) => ks.length ? `<h2 class="sm dim">${title} · ${ks.length}</h2><div class="grid7 wide">${ks.map(k => tile(k, label(k))).join('')}</div>` : '';
  const short = k => { const n = inDays(k); return n <= 0 ? 'today' : n + 'd'; };
  show(`<p class="dim sm" style="margin-bottom:18px">Each right answer pushes a kanji further away: ${[...new Set(STEP.map((_, i) => gapAt(i)))].join(', ')} days. A few mistakes bring it back sooner. You never have to plan anything: press Review when the home screen offers it. How often they return is in Settings.</p><div id="ml">${
    group('Today', mineK.filter(k => inDays(k) <= 0), short) + group('Tomorrow', mineK.filter(k => inDays(k) === 1), short) +
    group('This week', mineK.filter(k => inDays(k) > 1 && inDays(k) <= 7), short) + group('Later', mineK.filter(k => inDays(k) > 7), short) +
    group('Marked as known, never asked', known, () => 'known') || '<p class="dim">Nothing here yet. Take a lesson and your first kanji will appear.</p>'}</div>`, 'My kanji');
  $('#ml').onclick = e => { const b = e.target.closest('[data-k]'); if (b) detail(b.dataset.k, mine); };
}

/* ---------- kanji card pieces ---------- */
const readings = d => `<div class="rd" lang="ja">${[d.on.length && `<span class="dim sm" lang="en">on</span> ${d.on.map(esc).join('、')}`,
  d.ku.length && `<span class="dim sm" lang="en">kun</span> ${[...new Set(d.ku.map(x => x.replace(/-/g, '')))].slice(0, 5).map(x => esc(x).replace(/\.(.+)/, '<span class="dim">$1</span>')).join('、')}`].filter(Boolean).join('<br>')}</div>`;
const mean = k => (BY[k]?.m || X[k] || []).slice(0, 2).join(', ');
function hint(d) {
  const parts = d.c.length ? `<div class="parts">${d.c.map(([e, n]) => `<span><b lang="ja">${e}</b> <span class="dim">${esc(n)}</span></span>`).join('<span class="dim">+</span>')}<span class="dim">→</span><span>${esc(d.m[0])}</span></div>` : '';
  return `${parts}${HINTS[d.k] ? `<p class="mn">${esc(HINTS[d.k])}</p>` : ''}<textarea class="note" id="note" maxlength="500" aria-label="Your own memory hint" placeholder="Make up your own picture for ${d.k}">${esc(S.kan[d.k]?.note || '')}</textarea>`;
}
function info(d) {
  const parts = d.c.length ? `<div class="parts">${d.c.map(([e, n]) => `<span><b lang="ja">${e}</b> <span class="dim">${esc(n)}</span></span>`).join('<span class="dim">+</span>')}<span class="dim">→</span><span>${esc(d.m[0])}</span></div>${d.ph ? `<p class="sm dim" style="margin-top:8px"><span lang="ja">${d.ph[0]}</span> also gives the sound: <span lang="ja">${d.ph[1]}</span></p>` : ''}` : '<p class="dim">A basic shape. Learn it as one picture.</p>';
  return `<p class="big">${esc(d.m.join(', '))}</p>${readings(d)}
  <div class="sec">${parts}${HINTS[d.k] ? `<p class="mn">${esc(HINTS[d.k])}</p>` : ''}<textarea class="note" id="note" maxlength="500" aria-label="Your own memory hint" placeholder="Your own picture or story for this kanji">${esc(S.kan[d.k]?.note || '')}</textarea></div>
  ${d.z.length ? `<div class="sec"><p class="sm dim">Easy to mix up with</p><div class="parts" style="margin-top:4px">${d.z.slice(0, 4).map(z => `<span><b lang="ja">${z}</b> <span class="dim sm">${esc(mean(z))}</span></span>`).join('')}</div></div>` : ''}`;
}
function bindNote(d) { const n = $('#note'); if (n) n.oninput = () => { const v = n.value.trim(); if (v) rec(d.k).note = v; else if (S.kan[d.k]) delete S.kan[d.k].note; save(); }; }
const wordHtml = (w, i) => `<div class="word"><div><div class="w" lang="ja">${ruby(w.f)}</div><div>${esc(w.g[0])}</div></div>${sayBtn(w.f)}<div class="ex" data-i="${i}">${w.s.length ? '<button class="txt sm" data-ex>Show a sentence</button>' : ''}</div></div>`;
const wordsHtml = d => d.w.map(wordHtml).join('');
function bindWords(d) {
  app.querySelectorAll('.ex').forEach(x => {
    const s = shuf(d.w[x.dataset.i].s); let n = 0;
    const bind = () => { const b = x.querySelector('[data-ex]'); if (b) b.onclick = add; bindFuri(x); };
    const add = () => { n++; x.innerHTML = s.slice(0, n).map(sentHtml).join('') + (n < s.length ? '<button class="txt sm" data-ex>One more</button>' : '') + furiBtn(); bind(); };
    bind();
  });
}
const furiText = () => (S.set.furi ? 'Hide' : 'Show') + ' furigana';
const furiBtn = () => `<button class="txt sm" data-furi>${furiText()}</button>`;
function bindFuri(root) {
  root.querySelectorAll('[data-furi]').forEach(b => b.onclick = () => {
    S.set.furi = !S.set.furi; save();
    app.querySelectorAll('.sent').forEach(s => s.classList.toggle('nof', !S.set.furi));
    app.querySelectorAll('[data-furi]').forEach(q => q.textContent = furiText());
  });
}

/* ---------- handwriting: compare each stroke with the KanjiVG stroke ---------- */
const N = 20, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function resample(p) {
  const c = [0]; let L = 0;
  for (let i = 1; i < p.length; i++) c.push(L += dist(p[i], p[i - 1]));
  if (!L) return { p: Array(N).fill(p[0]), L };
  const o = []; let j = 1;
  for (let i = 0; i < N; i++) {
    const t = L * i / (N - 1); while (j < p.length - 1 && c[j] < t) j++;
    const u = Math.min(1, Math.max(0, (t - c[j - 1]) / (c[j] - c[j - 1] || 1)));
    o.push([p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u]);
  }
  return { p: o, L };
}
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function refOf(s) { probe.setAttribute('d', s); const L = probe.getTotalLength(); return { p: Array.from({ length: N }, (_, i) => { const q = probe.getPointAtLength(L * i / (N - 1)); return [q.x, q.y]; }), L }; }
function fit(u, r) { // 0 = perfect, below 1 = accepted
  let raw = 0, sx = 0, sy = 0, shp = 0;
  for (let i = 0; i < N; i++) { raw += dist(u.p[i], r.p[i]) / N; sx += (u.p[i][0] - r.p[i][0]) / N; sy += (u.p[i][1] - r.p[i][1]) / N; }
  for (let i = 0; i < N; i++) shp += Math.hypot(u.p[i][0] - sx - r.p[i][0], u.p[i][1] - sy - r.p[i][1]) / N;
  const a = [u.p[N - 1][0] - u.p[0][0], u.p[N - 1][1] - u.p[0][1]], b = [r.p[N - 1][0] - r.p[0][0], r.p[N - 1][1] - r.p[0][1]], la = Math.hypot(...a), lb = Math.hypot(...b);
  const cos = la > 4 && lb > 8 ? (a[0] * b[0] + a[1] * b[1]) / (la * lb) : 1, ratio = u.L / Math.max(r.L, 1);
  if (cos < .55 || Math.hypot(sx, sy) > 24 || (r.L > 18 ? ratio < .4 || ratio > 2.1 : u.L > 42)) return 9;
  return Math.max(raw / 18, shp / (4.5 + r.L * .1));
}
// index of the stroke that was drawn: the expected one, a later one that fits clearly better (wrong order), or -1
function match(u, refs, at) {
  const own = fit(u, refs[at]); let best = -1, s = .9;
  for (let i = at + 1; i < refs.length; i++) { const f = fit(u, refs[i]); if (f < s && f + .2 < own) { s = f; best = i; } }
  return best > 0 ? best : own < 1 ? at : -1;
}
// curve through the midpoints, so a shaky or fast line still looks like a brush
const smooth = p => { const f = q => q[0].toFixed(2) + ' ' + q[1].toFixed(2); if (p.length < 3) return 'M' + p.map(f).join('L'); let d = 'M' + f(p[0]); for (let i = 1; i < p.length - 1; i++) d += 'Q' + f(p[i]) + ' ' + f([(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]); return d + 'L' + f(p[p.length - 1]); };
function fade(svg, d, cls) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('class', 'ink fade ' + cls); svg.append(p); setTimeout(() => p.remove(), 600); }
let penSeen = false; // once a stylus is used, fingers and palm are ignored
function writer(el, d, guide, done) {
  const refs = d.st.map(refOf); let at = 0, miss = 0, slips = 0, helped = 0, live = null, liveType = '', pts = [], over = false;
  el.innerHTML = `<div class="pad write"><svg viewBox="0 0 109 109" aria-label="Writing area for ${esc(d.m[0])}">${GRID}<g data-g="gh">${guide ? strokes(d, 'ghost') : ''}</g><g data-g="hs"></g><g data-g="dn"></g><g data-g="sd"></g><path data-g="lv" class="ink live" d=""/></svg></div>
  <div class="msg"><div class="dots" data-g="dt">${d.st.map(() => '<i></i>').join('')}</div><div data-g="ms" role="status">${guide === 1 ? 'Follow the outline. Start where you think it starts.' : guide ? 'Trace it: green starts, red ends.' : 'Write it from memory, no hints.'}</div></div>
  <div class="padbtn"><button class="btn" data-g="hint">Show next stroke</button><button class="btn" data-g="undo">Undo</button><button class="btn" data-g="redo">Start over</button><button class="btn" data-g="mine">I wrote it right</button></div>`;
  const svg = el.querySelector('svg'), g = n => el.querySelector(`[data-g=${n}]`), ms = t => { g('ms').textContent = t; };
  const dots = () => el.querySelectorAll('[data-g=dt] i').forEach((x, i) => x.classList.toggle('on', i < at));
  const draw = () => { g('dn').innerHTML = d.st.slice(0, at).map(p => `<path class="ink" d="${p}"/>`).join(''); g('hs').innerHTML = ''; const r = guide && guide !== 1 && refs[at]; g('sd').innerHTML = r ? `<circle class="from" cx="${r.p[0][0]}" cy="${r.p[0][1]}" r="2.6"/><circle class="to" cx="${r.p[N - 1][0]}" cy="${r.p[N - 1][1]}" r="2.6"/>` : ''; };
  const hint = () => { if (at < refs.length) g('hs').innerHTML = `<path class="ink hintst" d="${d.st[at]}"/>`; };
  const end = ok => {
    over = true; at = refs.length; draw(); dots(); g('gh').innerHTML = ''; el.querySelector('.demo')?.remove(); svg.classList.add('done'); el.querySelector('.padbtn').remove();
    ms(ok ? pick(['Good.', 'Right.', 'Clean.']) : 'Look at it once more. It will come back sooner.'); done(ok);
  };
  const pt = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const drop = () => { live = null; g('lv').setAttribute('d', ''); };
  svg.onpointerdown = e => {
    if (over || e.button > 0) return;
    if (e.pointerType === 'pen') penSeen = true; else if (penSeen && e.pointerType === 'touch') return;
    if (live !== null && !(e.pointerType === 'pen' && liveType === 'touch')) return; // pen wins over a resting palm
    e.preventDefault(); drop(); live = e.pointerId; liveType = e.pointerType; pts = [pt(e)];
    try { svg.setPointerCapture(live); } catch { /* synthetic events */ }
  };
  svg.onpointermove = e => {
    if (e.pointerId !== live) return;
    const c = e.getCoalescedEvents?.() || []; for (const x of c.length ? c : [e]) pts.push(pt(x));
    g('lv').setAttribute('d', smooth(pts));
  };
  svg.oncontextmenu = e => e.preventDefault();
  svg.onpointercancel = e => { if (e.pointerId === live) drop(); };
  svg.onpointerup = e => { if (e.pointerId !== live) return; pts.push(pt(e)); drop(); const u = resample(pts); if (u.L >= 2) check(u, smooth(pts)); };
  function check(u, mine) {
    const got = match(u, refs, at);
    if (got === at) {
      at++; miss = 0; draw(); fade(svg, mine, 'was'); g('dn').lastElementChild?.classList.add('pop'); dots(); ms(`${at} of ${refs.length}`);
      if (at === refs.length) end(guide || slips + helped * 2 <= Math.max(1, refs.length * .3));
      return;
    }
    miss++; slips++; fade(svg, mine, 'no'); navigator.vibrate?.(40);
    ms(fit({ p: [...u.p].reverse(), L: u.L }, refs[at]) < 1 ? 'Right line, wrong direction.' : got > 0 ? `That is stroke ${got + 1}. Stroke ${at + 1} comes first.` : 'Not quite. Try that stroke again.');
    if (miss >= 2) { if (!g('hs').innerHTML) helped++; hint(); }
  }
  g('hint').onclick = () => { if (!g('hs').innerHTML) helped++; hint(); };
  g('undo').onclick = () => { if (!at) return; at--; miss = 0; draw(); dots(); ms(at ? `${at} of ${refs.length}` : 'From the first stroke.'); };
  g('redo').onclick = () => { at = miss = 0; draw(); dots(); ms('From the first stroke.'); };
  g('mine').onclick = () => end(true);
  draw();
  if (guide === 2) { // watch it once; touching the sheet takes over
    const demo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    demo.setAttribute('viewBox', '0 0 109 109'); demo.setAttribute('class', 'demo'); el.querySelector('.pad').append(demo);
    animate(demo, d); setTimeout(() => demo.remove(), 700 + refs.length * 520);
    svg.addEventListener('pointerdown', () => demo.remove(), { once: true });
  }
}

/* ---------- questions ---------- */
const ALLW = D.flatMap(d => d.w); for (const w of ALLW) { w.t = plain(w.f); w.r = kana(w.f); }
const REAL = new Set(ALLW.map(w => w.t));
const gloss = w => w.g.join(' ').toLowerCase().replace(/\(.*?\)/g, '').split(/[^a-z]+/).filter(x => x.length > 3);
const KANJI = /[\u3400-\u9fff々]/;
function question(k, i, type) {
  const d = BY[k], w = d.w[i], word = plain(w.f), right = kana(w.f), q = { k, i, type };
  if (type === 'read') {
    const far = shuf(ALLW.filter(x => x.p === w.p && x.t !== word && x.r !== right && Math.abs(x.r.length - right.length) < 2)).slice(0, 6).map(x => x.r);
    const wrong = [...new Set([...shuf(w.x.slice(0, 5)), ...far])].slice(0, 3);
    return { ...q, cls: '', lang: 'ja', head: `<p class="dim">How do you read it?</p><div class="w" lang="ja">${esc(word)}</div>`, opts: shuf([{ t: right, ok: 1 }, ...wrong.map(t => ({ t }))]) };
  }
  if (type === 'mean') {
    const seen = [gloss(w)], opts = [{ t: w.g[0], ok: 1 }];
    for (const x of shuf(ALLW)) { if (opts.length > 3) break; const g = gloss(x); if (x.p !== w.p || x.t === word || !g.length || seen.some(s => s.some(t => g.includes(t)))) continue; seen.push(g); opts.push({ t: x.g[0] }); }
    return { ...q, cls: 'en', lang: 'en', head: `<p class="dim">What does it mean?</p><div class="w" lang="ja">${esc(word)}</div>`, opts: shuf(opts) };
  }
  if (type === 'build') { // put the word together from kanji tiles
    const need = [...word].filter(c => KANJI.test(c)), other = shuf([...new Set([...d.z, ...shuf(D).slice(0, 14).map(x => x.k)])]).filter(c => !word.includes(c));
    return { ...q, need, word, head: `<p class="dim">Put the word together</p><div class="y" lang="ja">${esc(right)}</div><p>${esc(w.g[0])}</p><div class="w" lang="ja" id="slots"></div>`, opts: shuf([...new Set(need), ...other.slice(0, 9 - new Set(need).size)]).map(t => ({ t })) };
  }
  const wrong = d.z.map(z => word.replaceAll(k, z)).filter(t => !REAL.has(t));
  for (const x of shuf(D)) { if (wrong.length > 2) break; const t = word.replaceAll(k, x.k); if (x.k !== k && !REAL.has(t) && !wrong.includes(t)) wrong.push(t); }
  return { ...q, cls: 'kj', lang: 'ja', head: `<p class="dim">Which one is written right?</p><div class="y" lang="ja">${esc(right)}</div><p>${esc(w.g[0])}</p>`, opts: shuf([{ t: word, ok: 1 }, ...shuf(wrong).slice(0, 3).map(t => ({ t }))]) };
}
function ask(q, done, test, quick) { // test: no feedback, with an "I don't know" button
  const w = BY[q.k].w[q.i], body = $('#body'), s = shuf(w.s); let over = false, c = 1;
  body.innerHTML = `<div class="q"><div class="ask">${q.head}</div><div class="opts ${q.need ? 'tiles' : ''}">${q.opts.map((o, n) => `<button class="opt ${q.need ? 'kj' : q.cls}" lang="${q.lang || 'ja'}" data-n="${n}">${esc(o.t)}</button>`).join('')}</div>${q.need ? '<p style="text-align:center;margin-top:14px"><button class="btn" id="un">Undo</button></p>' : ''}<div class="after" id="af">${test ? '<div class="row" style="justify-content:center"><button class="btn" id="dk">I don\'t know</button><button class="txt" id="st">End the test here</button></div>' : ''}</div></div>`;
  scrollTo(0, 0);
  const got = [];
  const slots = () => { let j = 0; $('#slots').textContent = [...q.word].map(c => KANJI.test(c) ? got[j++] || '〇' : c).join(''); };
  if (q.need) slots();
  on('un', () => { if (!over && got.length) { got.pop(); slots(); } });
  const ans = n => {
    if (over) return;
    let ok = !!q.opts[n]?.ok;
    if (q.need) {
      got.push(q.opts[n].t); slots(); if (got.length < q.need.length) return;
      ok = got.join('') === q.need.join('');
      body.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (q.need.includes(q.opts[i].t)) b.classList.add('r'); else if (got.includes(q.opts[i].t)) b.classList.add('x'); });
      $('#slots').textContent = q.word;
    } else {
      if (test) return done(ok);
      body.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (q.opts[i].ok) b.classList.add('r'); else if (i === n) b.classList.add('x'); });
    }
    over = true; $('#un')?.parentElement.remove();
    say(plain(w.f), true); if (!ok) navigator.vibrate?.(60);
    if (ok && quick) { const el = body.firstElementChild; return setTimeout(() => el.isConnected && done(true), 900); }
    const paint = () => {
      $('#af').className = 'after ' + (ok ? 'good' : 'bad');
      $('#af').innerHTML = `<p class="verdict">${ok ? '正解 · Correct' : 'Not this one'}</p><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><span lang="ja" style="font-size:24px">${ruby(w.f)}</span> <span class="dim">${esc(w.g[0])}</span></div>${sayBtn(w.f)}</div>${s.slice(0, c).map(sentHtml).join('')}${s.length ? `<div class="row">${c < s.length ? '<button class="txt sm" id="mr">One more sentence</button>' : ''}${furiBtn()}</div>` : ''}<div class="dock">${ok ? '' : '<button class="btn" id="back">Undo</button>'}<button class="btn go" id="nx">Next</button></div>`;
      on('back', () => ask(q, done, test, quick));
      on('nx', () => done(ok)); on('mr', () => { c++; paint(); }); bindFuri($('#af'));
    };
    paint(); $('#nx').focus({ preventScroll: true });
  };
  body.querySelectorAll('.opt').forEach(b => b.onclick = () => ans(+b.dataset.n)); on('dk', () => ans(-1));
  keys = e => { if (/^[1-6]$/.test(e.key) && q.opts[e.key - 1]) ans(e.key - 1); };
}

/* ---------- sessions ---------- */
function frame(title) { show('<div id="body" style="flex:1;display:flex;flex-direction:column"></div>', title); $('#tr').innerHTML = '<div class="bar"><i id="pr"></i></div>'; }
let slot = null;
function prog(x) { const p = $('#pr'); if (p) p.style.transform = `scaleX(${Math.min(1, x)})`; }
function finish(html, extra = '') { prog(1); $('#body').innerHTML = `<div class="q" style="text-align:center">${html}<div class="row" style="justify-content:center;margin-top:24px"><button class="btn go" id="ok">Finish</button>${extra}</div></div>`; $('#body .q').append(CAT.sit()); on('ok', home); }
function session(p) {
  const todo = [...p.r.map(k => ['r', k]), ...p.n.flatMap((k, j) => j % 2 ? [] : [['n', p.n.slice(j, j + 2)]])], planned = new Set(p.n), learnt = [], missed = []; let i = 0;
  frame(p.n.length ? 'Lesson' : 'Review');
  const next = () => {
    prog(i / todo.length); if (i >= todo.length) return mix();
    const [t, k] = todo[i++]; slot = [i - 1, todo.length];
    if (t === 'n') learn(k, planned, x => { learnt.push(...x); i < todo.length && x.length ? rest(x) : next(); });
    else review(k, bad => { if (bad) missed.push(k); grade(k, bad); day().r++; tick(); save(); next(); });
  };
  const rest = x => { // a stop between lessons
    prog(i / todo.length);
    $('#body').innerHTML = `<div class="q" style="text-align:center"><p class="big">Lesson done.</p><p lang="ja" style="font-size:52px;margin-top:14px">${x.join(' ')}</p><div class="row" style="justify-content:center;margin-top:24px"><button class="btn go" id="nl">Next lesson</button><button class="btn" id="sp">Stop here</button></div></div>`;
    scrollTo(0, 0); $('#body .q').append(CAT.sit()); on('nl', next); on('sp', home);
  };
  const mix = () => { // one last question for each missed review
    const any = (k, types) => question(k, pick(taught(k)), pick(types));
    const qs = [...missed.map(k => any(k, ['read', 'look']))];
    const go = () => { const q = qs.shift(); if (q) return ask(q, go); const more = learnt.length && lessonsOf(BY[learnt[0]].l).find(x => !lessonDone(x));
      finish(`<p class="big">${learnt.length ? 'Lesson done.' : 'Review done.'}</p>${learnt.length ? `<p lang="ja" style="font-size:52px;margin-top:14px">${learnt.join(' ')}</p>` : ''}`, more ? '<button class="btn" id="nx2">Next lesson</button>' : '<button class="btn" id="rd">Read a few sentences</button>'); on('rd', reading); on('nx2', () => startLesson(more)); };
    go();
  };
  next();
}
// the word whose other kanji are already familiar
function bestWord(d, ks) {
  const cost = w => [...plain(w.f)].filter(c => c !== d.k && KANJI.test(c)).reduce((s, c) => s + (ks.includes(c) || S.kan[c]?.known || learning(c) ? 0 : BY[c]?.l > d.l ? 1 : 3), 0);
  return d.w.map((_, i) => i).sort((x, y) => cost(d.w[x]) - cost(d.w[y]))[0];
}
// how the kanji itself is read inside a word; empty when the reading belongs to the whole word
const kread = (w, k) => [...w.f.matchAll(/\{([^|{}]+)\|([^{}]+)\}/g)].find(m => m[1] === k)?.[2] || '';
// the word in kana, with the part that belongs to the kanji marked
const kanaHi = (w, k) => esc(w.f).replace(/\{([^|{}]+)\|([^{}]+)\}/g, (_, x, r) => x.includes(k) ? `<b>${r}</b>` : r).replace(/&[lg]t;/g, '');
function trim(q, n) { q.opts = shuf([q.opts.find(o => o.ok), ...q.opts.filter(o => !o.ok).slice(0, n - 1)]); return q; }
// A lesson is built around words: meet a word, write or assemble it, read it, understand it,
// then recall all of them mixed. The kanji is written when its first word arrives, and from memory near the end.
function learn(ks, planned, done) {
  const b = $('#body');
  const lanes = ks.map(k => { const d = BY[k]; return { k, d, miss: d.w.map(() => 0), order: [bestWord(d, ks)] }; });
  const items = n => lanes.filter(l => n < l.order.length).map(l => ({ l, i: l.order[n], w: l.d.w[l.order[n]], first: !n }));
  const skip = k => {
    rec(k).known = 1; save(); toast(`${k} skipped. You can bring it back from All kanji.`);
    const rest = ks.filter(x => x !== k);
    rest.length ? learn(rest, planned, done) : done([]);
  };
  const card = x => go => {
    const { k, d } = x.l;
    b.innerHTML = `<div class="q up one"><p class="dim">Memorize this word…</p><div style="margin:auto 0">${wordHtml(x.w, x.i)}${x.first ? `<p class="newk dim">New kanji <b lang="ja">${k}</b> · ${esc(d.m.slice(0, 2).join(', '))}</p><div class="hintbox">${hint(d)}</div><p style="text-align:center"><button class="txt sm" id="kn">I know this kanji</button></p>` : ''}</div><div class="act"><button class="btn go" id="nw">OK</button></div></div>`;
    scrollTo(0, 0); bindWords(d); if (x.first) bindNote(d); say(plain(x.w.f), true); on('nw', go); on('kn', () => skip(k));
  };
  const write = (x, guide) => go => {
    const { k, d } = x.l;
    b.innerHTML = `<div class="stage"><div class="cue"><p class="dim sm">Write this word…</p><p class="big">${esc(x.w.g[0])}</p><p class="kana" lang="ja">${kanaHi(x.w, k)}</p></div><div id="wp"></div><div id="nxt" class="act"></div></div>`; scrollTo(0, 0);
    writer($('#wp'), d, guide, () => { say(plain(x.w.f), true); $('#nxt').innerHTML = `${guide ? '' : '<button class="btn" id="rw">Write again</button>'}<button class="btn go" id="g">OK</button>`; on('g', () => { b.innerHTML = ''; go(); }); on('rw', () => write(x, guide)(go)); });
  };
  const make = (x, type) => {
    const q = question(x.l.k, x.i, type === 'recall' ? 'read' : type);
    if (type === 'read') trim(q, 2);
    if (type === 'mean') { trim(q, 2); q.head += `<p class="kana" lang="ja">${kanaHi(x.w, x.l.k)}</p>`; }
    if (type === 'recall') q.head = `<p class="dim">Which of these is…</p><div class="y">${esc(x.w.g[0])}</div>`;
    return q;
  };
  const quiz = (x, type, tries = 0) => go => ask(make(x, type), ok => {
    if (!ok) { x.l.miss[x.i]++; if (tries < 2) { queue.push(quiz(x, type, tries + 1)); total++; } }
    go();
  }, false, true);
  const queue = [];
  for (const P of [items(0)]) queue.push(...P.map(card), ...P.map(x => x.first ? write(x, 2) : quiz(x, 'build')), ...P.flatMap(x => [quiz(x, 'read'), quiz(x, 'mean')]));
  const all = items(0), A = shuf(all).map(x => quiz(x, 'recall')), B = shuf(all).map(x => quiz(x, 'build')), M = items(0).map(x => write(x, false)), O = items(0).map(x => write(x, 1));
  queue.push(...O.slice(0, 1), ...A.slice(0, 1), ...O.slice(1), ...A.slice(1), ...B.slice(0, 1), ...M.slice(0, 1), ...B.slice(1), ...M.slice(1));
  let count = 0, total = queue.length;
  const go = () => {
    prog(count++ / total);
    const step = queue.shift(); if (step) return step(go);
    for (const l of lanes) { Object.assign(rec(l.k), { st: 0, due: today() + gapAt(0), lap: 0, miss: l.miss, w: l.order }); S.next = S.next.filter(x => x !== l.k); day().n++; }
    tick(); save(); done(ks);
  };
  go();
}
const taught = k => S.kan[k]?.w || BY[k].w.map((_, i) => i); // the words a lesson has actually shown
function review(k, done) {
  const d = BY[k], c = rec(k), b = $('#body'); let bad = 0;
  const order = shuf([...taught(k)]).sort((x, y) => c.miss[y] - c.miss[x]), w = d.w[order[0]], s = pick(w.s.filter(x => x[0].includes(k))); // weakest words first
  b.innerHTML = `<div class="stage"><div class="cue"><p class="big">${esc(d.m.join(', '))}</p><div lang="ja" style="font-size:36px;line-height:2;margin-top:10px">${ruby(w.f).replaceAll(k, '〇')}</div><p class="dim">${esc(w.g[0])}</p>${s ? `<div class="sent" lang="ja">${ruby(s[0]).replaceAll(k, '〇').replace('&lt;', '<mark>').replace('&gt;', '</mark>')}</div>` : ''}</div><div id="wp"></div><div id="nxt" class="act"></div></div>`; scrollTo(0, 0);
  const quiz = () => {
    const qs = [question(k, order[0], 'read'), question(k, order[1] ?? order[0], pick(['mean', 'look']))];
    const go = () => { const q = qs.shift(); if (!q) return done(bad); ask(q, ok => { if (!ok) bad++; c.miss[q.i] = Math.max(0, c.miss[q.i] + (ok ? -1 : 2)); go(); }); };
    go();
  };
  writer($('#wp'), d, false, ok => { if (!ok) bad++; $('#nxt').innerHTML = `${readings(d)}<button class="btn go" id="g">Next</button>`; on('g', quiz); });
}
function drill(ks) { // extra practice: does not move the review dates
  let i = 0; frame('Trouble pile');
  const next = () => { prog(i / ks.length); const k = ks[i++]; if (!k) return finish('<p class="big">Pile drilled.</p><p class="dim">A kanji leaves the pile once it sticks in your normal reviews.</p>'); review(k, () => { save(); next(); }); };
  next();
}
function lookDrill() {
  const ks = shuf(D.filter(d => learning(d.k) && d.w.length)).slice(0, 12).map(d => d.k); let i = 0; frame('Lookalikes');
  const next = () => { prog(i / ks.length); const k = ks[i++]; if (!k) return finish('<p class="big">Good eyes.</p>'); ask(question(k, Math.random() * BY[k].w.length | 0, 'look'), ok => ok ? next() : compare(k)); };
  const compare = k => {
    $('#body').innerHTML = `<div class="q"><p class="big" style="text-align:center">Spot the difference</p><div class="opts" style="margin:24px 0">${[k, ...BY[k].z.slice(0, 3)].map(z => `<div class="opt ${z === k ? 'r' : ''}" style="text-align:center"><div lang="ja" style="font-size:72px;line-height:1.3">${z}</div><span class="dim sm">${esc(mean(z))}</span></div>`).join('')}</div><button class="btn go" id="g">Next</button></div>`; on('g', next);
  };
  next();
}
function reading() {
  const all = shuf(D.filter(d => learning(d.k)).flatMap(d => d.w.flatMap(w => w.s))); let n = 4;
  show(`<div class="q up"><div id="ss"></div><div class="row" style="margin-top:16px"><button class="btn go" id="mr">Show more</button>${furiBtn()}</div></div>`, 'Read');
  const paint = () => { $('#ss').innerHTML = all.slice(0, n).map(sentHtml).join('') || '<p class="dim">No sentences for your words yet.</p>'; $('#mr').hidden = n >= all.length; };
  paint(); bindFuri(app); on('mr', () => { n += 4; paint(); });
}

/* ---------- level test: the study order in groups of about 70 kanji, 4 words each ---------- */
function levelTest() {
  const pool = inLevels(), bands = Math.max(1, Math.round(pool.length / 70)), size = Math.ceil(pool.length / bands), known = new Set(); let b = 0, low = 0; frame('Level test');
  const band = () => {
    if (b >= bands || low >= 2) return end();
    const all = pool.slice(b * size, (b + 1) * size), ks = shuf(all.filter(d => d.w.length)).slice(0, 4), right = []; let i = 0;
    const go = () => {
      prog((b + i / 4) / bands);
      if (i < ks.length) { const d = ks[i++]; ask(question(d.k, 0, 'read'), ok => { if (ok) right.push(d.k); go(); }, true); return on('st', end); }
      if (right.length === 4) all.forEach(d => known.add(d.k)); else if (right.length === 3) right.forEach(k => known.add(k));
      low = right.length < 2 ? low + 1 : 0; b++; band();
    };
    go();
  };
  const end = () => {
    prog(1); for (const k of known) if (!isNew(k)) known.delete(k);
    const n = known.size;
    $('#body').innerHTML = `<div class="q" style="text-align:center"><p class="big">${n ? `Skip ${n} kanji you seem to know?` : 'Start from the beginning'}</p><p class="dim" style="margin-top:8px">${n ? 'When all four words of a group were right, the whole group is skipped. You can bring any kanji back from All kanji.' : 'You can still skip single kanji with “I know this one”.'}</p><div class="row" style="justify-content:center;margin-top:24px"><button class="btn go" id="y">${n ? 'Skip them' : 'Continue'}</button>${n ? '<button class="btn" id="n">Keep all</button>' : ''}</div></div>`;
    const fin = yes => { if (yes) known.forEach(k => { rec(k).known = 1; }); S.tested = true; save(); home(); };
    on('y', () => fin(true)); on('n', () => fin(false));
  };
  band();
}

/* ---------- list + detail ---------- */
let listQ = '', listY = 0;
function list() {
  const cls = k => { const c = S.kan[k]; return c?.known ? 'known' : c?.pile ? 'bad' : learning(k) ? 'learn' : S.next.includes(k) ? 'nxt' : ''; };
  show(`<div class="row"><input type="search" id="q" placeholder="Kanji, reading or meaning" aria-label="Search kanji" value="${esc(listQ)}"><div class="key"><span><i style="border-color:var(--gold)"></i>learning</span><span><i style="border-color:var(--seal)"></i>trouble</span><span><i style="border-style:dashed;border-color:var(--text)"></i>next up</span><span>greyed out: known</span></div></div><div id="ls" style="margin-top:20px"></div>`, 'All kanji', () => { listQ = ''; listY = 0; home(); });
  const paint = () => {
    const q = listQ.trim().toLowerCase(), hit = d => !q || d.k === q || d.m.some(m => m.includes(q)) || d.on.includes(q) || d.ku.some(r => r.replace(/[.-]/g, '').startsWith(q)) || d.w.some(w => plain(w.f) === q || kana(w.f) === q);
    $('#ls').innerHTML = [5, 4, 3, 2, 1].map(l => { const a = D.filter(d => d.l === l && hit(d)); return a.length ? `<h2 class="sm dim">N${l}, most used first</h2><div class="grid7">${a.map(d => `<button class="k ${cls(d.k)}" lang="ja" data-k="${d.k}" aria-label="${d.k}, ${esc(d.m[0])}">${d.k}</button>`).join('')}</div>` : ''; }).join('') || '<p class="dim">Nothing found.</p>';
  };
  $('#q').oninput = e => { listQ = e.target.value; paint(); }; paint(); scrollTo(0, listY);
  $('#ls').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { listY = scrollY; detail(b.dataset.k, list); } };
}
function detail(k, back) {
  const d = BY[k], c = S.kan[k] || {}, nx = S.next.includes(k);
  show(`<div class="two"><div id="lf"><div class="pad"><svg id="an" viewBox="0 0 109 109"></svg></div><div class="msg"><button class="txt" id="ag">Play strokes</button><button class="txt" id="pw">Practise writing</button></div></div><div>${learning(k) && !c.known ? `<p class="chip">Next review ${when(inDays(k))}</p>` : ''}${info(d)}<div class="row" style="margin-top:18px">
  ${isNew(k) ? `<button class="btn ${nx ? 'on' : ''}" id="nx">${nx ? 'Next up' : 'Learn it next'}</button>` : ''}<button class="btn ${c.known ? 'on' : ''}" id="kn">${c.known ? 'Known. Bring it back' : 'I know it'}</button>
  ${learning(k) && !c.known ? `<button class="btn ${c.pile ? 'on' : ''}" id="pl">${c.pile ? 'In trouble pile' : 'Add to trouble pile'}</button>` : ''}</div></div></div><div style="margin-top:28px">${wordsHtml(d)}</div>`, `<span lang="ja">${k}</span> <span class="dim sm">N${d.l}</span>`, back);
  animate($('#an'), d); bindNote(d); bindWords(d);
  const re = () => { save(); detail(k, back); };
  on('ag', () => animate($('#an'), d));
  on('nx', () => { S.next = nx ? S.next.filter(x => x !== k) : [k, ...S.next]; re(); });
  on('kn', () => { const r = rec(k); if (r.known) delete r.known; else r.known = 1; re(); });
  on('pl', () => { const r = rec(k); if (r.pile) { delete r.pile; r.lap = 0; } else r.pile = 1; re(); });
  const practise = () => { show(`<div class="stage"><div class="cue"><p class="big">${esc(d.m.join(', '))}</p>${readings(d)}</div><div id="wp"></div><div class="act" id="wa"></div></div>`, `<span lang="ja">${d.on[0] || ''}</span> <span class="dim sm">practice</span>`, () => detail(k, back)); writer($('#wp'), d, false, () => { $('#wa').innerHTML = '<button class="btn" id="ga">Write again</button>'; on('ga', practise); }); };
  on('pw', practise);
}

/* ---------- settings + backup ---------- */
function settings() {
  const s = S.set;
  show(`<div class="set">
  <div><p>Levels to learn</p><p class="dim sm" id="lc" style="margin:4px 0 12px"></p><div class="row">${[5, 4, 3, 2, 1].map(l => `<button class="btn" data-lv="${l}">N${l}</button>`).join('')}</div></div>
  <div><label for="lim"><span>Reviews a day, at most</span><b id="lv">${s.limit}</b></label><input type="range" id="lim" min="5" max="150" step="5" value="${s.limit}"></div>
  <div><p>How often reviews come back</p><div class="row tabs" style="margin-top:8px">${[['often', 'Often'], ['normal', 'Normal'], ['rarely', 'Rarely']].map(([v, t]) => `<button class="btn ${s.pace === v ? 'on' : ''}" data-pace="${v}" aria-pressed="${s.pace === v}">${t}</button>`).join('')}</div><p class="dim sm" style="margin-top:6px">Often is twice as soon, rarely is twice as far apart. It applies from your next answers.</p></div>
  <div><label>Furigana in sentences<input type="checkbox" id="fu" ${s.furi ? 'checked' : ''}></label><label>Say words aloud automatically<input type="checkbox" id="sa" ${s.say ? 'checked' : ''}></label><button class="txt" id="vo" style="padding-left:0">Try the Japanese voice</button></div>
  <div><p>Backup</p><p class="dim sm" style="margin:4px 0 14px">Your progress lives only on this device. Save a file now and then, and restore it if you change devices.</p><div class="row"><button class="btn" id="sv">Save backup file</button><button class="btn" id="rs">Restore from file</button><input type="file" id="fl" accept=".json,application/json" hidden></div></div>
  <div><button class="btn" id="te">Take the level test</button></div>
  <p class="sm dim" style="padding:18px 0">Strokes: KanjiVG by Ulrich Apel (CC BY-SA 3.0). Dictionary: JMdict and KANJIDIC2 by EDRDG (CC BY-SA 4.0). JLPT word lists: open-anki-jlpt-decks, from tanos.co.uk. Sentences: Tanaka Corpus and Tatoeba (CC BY). Readings above sentences are generated and can be wrong now and then.</p></div>`, 'Settings');
  const levels = () => {
    app.querySelectorAll('[data-lv]').forEach(b => { const y = s.lv.includes(+b.dataset.lv); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
    $('#lc').textContent = s.lv.length ? `${inLevels().filter(d => isNew(d.k)).length} kanji still to learn, easier levels first. Kanji you already started keep coming back.` : 'No level chosen: only reviews, no new kanji.';
  };
  app.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { const l = +b.dataset.lv; s.lv = [5, 4, 3, 2, 1].filter(x => x === l ? !s.lv.includes(l) : s.lv.includes(x)); save(); levels(); }); levels();
  $('#lim').oninput = e => { s.limit = +e.target.value; $('#lv').textContent = s.limit; save(); };
  $('#fu').onchange = e => { s.furi = e.target.checked; save(); }; $('#sa').onchange = e => { s.say = e.target.checked; save(); };
  app.querySelectorAll('[data-pace]').forEach(b => b.onclick = () => { s.pace = b.dataset.pace; save(); app.querySelectorAll('[data-pace]').forEach(x => { const y = x === b; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); }); });
  on('vo', () => say('漢字を勉強しましょう。')); on('te', () => inLevels().length ? levelTest() : toast('Choose at least one level first.')); on('rs', () => $('#fl').click());
  on('sv', () => {
    const n = new Date(), z = x => String(x).padStart(2, '0'), u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: u, download: `sumi-backup-${n.getFullYear()}-${z(n.getMonth() + 1)}-${z(n.getDate())}.json` });
    a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); toast('Backup file goes to Downloads.');
  });
  $('#fl').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(await f.text()); };
}
function restore(text) {
  let o = null; try { o = clean(JSON.parse(text)); } catch { /* not JSON */ }
  if (!o) return toast('That is not a Sumi backup file. Nothing was changed.');
  if (!confirm('Replace the progress on this device with the backup?')) return;
  S = o; save(); home(); toast('Progress restored.');
}

history.replaceState(null, '');
home();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = navigator.serviceWorker.controller; // a new version arrived: show it at once, but never in the middle of a lesson
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !leave) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
