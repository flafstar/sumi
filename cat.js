'use strict';
// the sprayed cat from the AGORIN site (our own drawing). Built once, then moved onto whichever screen wants it.
const CAT = (() => {
  const W = 600, H = 760, src = document.createElement('canvas'), out = document.createElement('canvas');
  src.width = out.width = W; src.height = out.height = H;
  const a = src.getContext('2d'), b = out.getContext('2d');
  const body = new Path2D('M165,120C200,140 228,170 245,195C280,185 320,185 355,195C372,170 400,140 435,120C448,165 452,220 440,265C465,320 455,385 420,420C475,480 495,580 450,690C380,715 220,715 160,680C105,610 120,500 185,425C145,385 132,320 160,265C148,220 152,165 165,120Z');
  const blob = (x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); a.fillStyle = g; a.fillRect(0, 0, W, H); };
  a.filter = 'blur(14px)'; a.fillStyle = '#1668c8'; a.fill(body); a.filter = 'none';
  a.globalCompositeOperation = 'source-atop';
  blob(480, 150, 300, '#ff1f6b'); blob(520, 520, 280, '#ff5a3c'); blob(430, 690, 220, '#ffc21a'); blob(300, 370, 250, '#070a18'); blob(290, 330, 170, '#070a18');
  const s = a.getImageData(0, 0, W, H), d = b.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 16, t = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(t) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(t) * r) | 0));
    d.data.set(s.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  b.putImageData(d, 0, 0);
  const spirit = document.createElement('div');
  spirit.className = 'spirit'; spirit.setAttribute('aria-hidden', 'true');
  spirit.append(out);
  // tail: its own sprayed layer so it can sway
  const tail = document.createElement('canvas'), tmp = document.createElement('canvas');
  tail.width = tmp.width = W; tail.height = tmp.height = H; tail.className = 'tail';
  const t2 = tmp.getContext('2d');
  t2.filter = 'blur(9px)'; t2.strokeStyle = '#5277b5'; t2.lineWidth = 46; t2.lineCap = 'round';
  t2.stroke(new Path2D('M400,625C495,605 535,500 505,405C488,345 500,300 540,295'));
  const ts = t2.getImageData(0, 0, W, H), td = tail.getContext('2d').createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 14, q = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(q) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(q) * r) | 0));
    td.data.set(ts.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  tail.getContext('2d').putImageData(td, 0, 0);
  spirit.prepend(tail);
  // paws: soft furry mitts with three toe bumps, same sprayed grain
  const paws = document.createElement('canvas'), pt = document.createElement('canvas');
  paws.width = pt.width = W; paws.height = pt.height = H; paws.className = 'paws';
  const p2 = pt.getContext('2d');
  for (const x of [214, 386]) {
    const fur = p2.createLinearGradient(0, 378, 0, 432);
    fur.addColorStop(0, '#b4b4b4'); fur.addColorStop(1, '#4c4c4c');
    p2.filter = 'blur(2px)'; p2.fillStyle = fur;
    p2.fill(new Path2D(`M${x - 34},440C${x - 44},408 ${x - 34},390 ${x - 18},395C${x - 16},376 ${x + 16},376 ${x + 18},395C${x + 34},390 ${x + 44},408 ${x + 34},440Z`));
    p2.filter = 'blur(1.5px)'; p2.strokeStyle = 'rgba(20,20,20,.55)'; p2.lineWidth = 3; p2.lineCap = 'round';
    p2.stroke(new Path2D(`M${x - 17},397q3,8 2,17M${x + 17},397q-3,8 -2,17`));
  }
  const ps = p2.getImageData(0, 0, W, H), pd = paws.getContext('2d').createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 5, q = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(q) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(q) * r) | 0));
    pd.data.set(ps.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  paws.getContext('2d').putImageData(pd, 0, 0);
  out.after(paws);
  spirit.insertAdjacentHTML('beforeend', '<i style="left:41%"></i><i style="left:59%"></i><svg class="whisk" viewBox="0 0 600 760"><path d="M262,338Q215,326 170,330M262,356Q215,356 174,370M268,372Q232,386 196,406"/><path d="M338,338Q385,326 430,330M338,356Q385,356 426,370M332,372Q368,386 404,406"/><path class="nose" d="M290,336h20l-10,11z"/><path class="mouth" d="M280,356q10,12 20,0q10,12 20,0"/></svg>');
  const bubble = document.createElement('div'); bubble.className = 'say'; bubble.setAttribute('role', 'status');
  const wrap = document.createElement('button'); wrap.className = 'cat'; wrap.setAttribute('aria-label', 'Cat'); wrap.append(bubble, spirit);
  const LINES = [['がんばるにゃ。', 'Do your best.'], ['今日も書くにゃ？', 'Writing today too?'], ['ゆっくりでいいにゃ。', 'Slow is fine.'], ['書き順、大事にゃ。', 'Stroke order matters.'], ['撫でるのは有料にゃ。', 'Petting costs extra.'], ['休むのも勉強にゃ。', 'Rest is study too.']];
  let n = 0, t;
  wrap.onclick = () => {
    const [ja, en] = LINES[n++ % LINES.length];
    bubble.innerHTML = '<b lang="ja">' + ja + '</b><span>' + en + '</span>';
    wrap.classList.add('talk'); clearTimeout(t); t = setTimeout(() => wrap.classList.remove('talk'), 3200);
  };
  return wrap;
})();
