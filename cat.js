'use strict';
// the sprayed cat from the AGORIN site (our own drawing), in three poses: sitting, peeking over an edge, asleep
const CAT = (() => {
  const W = 600, H = 760;
  const HEAD = 'M165,120C200,140 228,170 245,195C280,185 320,185 355,195C372,170 400,140 435,120C448,165 452,220 440,265C465,320 440,400 300,420C160,400 135,320 160,265C148,220 152,165 165,120Z';
  const SIT = 'M165,120C200,140 228,170 245,195C280,185 320,185 355,195C372,170 400,140 435,120C448,165 452,220 440,265C465,320 455,385 420,420C475,480 495,580 450,690C380,715 220,715 160,680C105,610 120,500 185,425C145,385 132,320 160,265C148,220 152,165 165,120Z';
  const LOAF = 'M90,640C90,520 200,462 340,470C470,478 552,540 545,628C538,695 420,704 300,698C170,700 90,708 90,640Z';
  const canvas = cls => Object.assign(document.createElement('canvas'), { width: W, height: H, className: cls });
  // draw soft shapes, then scatter their pixels so the edges dissolve into grain
  function spray(cls, radius, paint) {
    const src = canvas(), out = canvas(cls), a = src.getContext('2d'), b = out.getContext('2d');
    paint(a);
    const s = a.getImageData(0, 0, W, H), d = b.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const r = Math.random() * radius, t = Math.random() * 6.283;
      const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(t) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(t) * r) | 0));
      d.data.set(s.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
    }
    b.putImageData(d, 0, 0);
    return out;
  }
  const blob = (a, x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); a.fillStyle = g; a.fillRect(0, 0, W, H); };
  function fur(a, path, dx, dy) {
    a.save(); a.filter = 'blur(14px)'; a.fillStyle = '#1668c8'; a.translate(dx, dy); a.fill(new Path2D(path)); a.restore();
    a.save(); a.globalCompositeOperation = 'source-atop';
    blob(a, 480 + dx, 150 + dy, 300, '#ff1f6b'); blob(a, 520, 520 + dy / 2, 280, '#ff5a3c'); blob(a, 430, 690, 220, '#ffc21a');
    blob(a, 300 + dx, 370 + dy, 250, '#070a18'); blob(a, 290 + dx, 330 + dy, 170, '#070a18'); a.restore();
  }
  const tail = (d, width, color) => spray('tail', 14, a => { a.filter = 'blur(9px)'; a.strokeStyle = color; a.lineWidth = width; a.lineCap = 'round'; a.stroke(new Path2D(d)); });
  const paws = () => spray('paws', 5, a => {
    for (const x of [214, 386]) {
      const g = a.createLinearGradient(0, 378, 0, 432); g.addColorStop(0, '#b4b4b4'); g.addColorStop(1, '#4c4c4c');
      a.filter = 'blur(2px)'; a.fillStyle = g;
      a.fill(new Path2D(`M${x - 34},440C${x - 44},408 ${x - 34},390 ${x - 18},395C${x - 16},376 ${x + 16},376 ${x + 18},395C${x + 34},390 ${x + 44},408 ${x + 34},440Z`));
      a.filter = 'blur(1.5px)'; a.strokeStyle = 'rgba(20,20,20,.55)'; a.lineWidth = 3; a.lineCap = 'round';
      a.stroke(new Path2D(`M${x - 17},397q3,8 2,17M${x + 17},397q-3,8 -2,17`));
    }
  });
  const whisk = (move, extra = '') => `<svg class="whisk" viewBox="0 0 600 760"><g transform="${move}"><path d="M262,338Q215,326 170,330M262,356Q215,356 174,370M268,372Q232,386 196,406M338,338Q385,326 430,330M338,356Q385,356 426,370M332,372Q368,386 404,406"/><path class="nose" d="M290,336h20l-10,11z"/><path class="mouth" d="M280,356q10,12 20,0q10,12 20,0"/>${extra}</g></svg>`;
  const EYES = '<i style="left:41%"></i><i style="left:59%"></i>';
  const BUILD = {
    sit: () => [tail('M400,625C495,605 535,500 505,405C488,345 500,300 540,295', 46, '#5277b5'), spray('body', 16, a => fur(a, SIT, 0, 0)), EYES + whisk('')],
    peek: () => [spray('body', 16, a => fur(a, HEAD, 0, 0)), paws(), EYES + whisk('')],
    sleep: () => [spray('body', 16, a => { fur(a, LOAF, 0, 0); fur(a, HEAD, -100, 230); }),
      tail('M525,645C500,715 340,712 210,690', 52, '#8aa6d8'), whisk('translate(-100 230)', '<path class="lid" d="M224,274q22,20 44,0M332,274q22,20 44,0"/>')]
  };
  // the part of the 600x760 sheet each pose uses: top and height
  const CROP = { sit: [105, 600, 122], peek: [105, 335, 138], sleep: [320, 395, 168] };
  const made = {};
  const wrap = document.createElement('button'); wrap.setAttribute('aria-label', 'Cat');
  const bubble = document.createElement('span'); bubble.className = 'say'; bubble.setAttribute('role', 'status');
  const view = document.createElement('span'); view.className = 'view';
  wrap.append(bubble, view);
  function pose(name) {
    if (!made[name]) {
      const el = document.createElement('span'); el.className = 'spirit';
      for (const part of BUILD[name]()) typeof part === 'string' ? el.insertAdjacentHTML('beforeend', part) : el.append(part);
      made[name] = el;
    }
    const [top, height, width] = CROP[name];
    wrap.className = 'cat ' + name;
    wrap.style.cssText = `--w:${width}px;--top:${top};--h:${height}`;
    view.replaceChildren(made[name]);
  }
  const ORDER = ['sleep', 'peek', 'sit'];
  let at = Math.floor(Math.random() * 3), n = 0, t;
  const LINES = [['がんばるにゃ。', 'Do your best.'], ['今日も書くにゃ？', 'Writing today too?'], ['ゆっくりでいいにゃ。', 'Slow is fine.'], ['書き順、大事にゃ。', 'Stroke order matters.'], ['撫でるのは有料にゃ。', 'Petting costs extra.'], ['休むのも勉強にゃ。', 'Rest is study too.']];
  const say = () => {
    const [ja, en] = LINES[n++ % LINES.length];
    bubble.innerHTML = '<b lang="ja">' + ja + '</b><span>' + en + '</span>';
    wrap.classList.add('talk'); clearTimeout(t); t = setTimeout(() => wrap.classList.remove('talk'), 3200);
  };
  wrap.onclick = () => { pose(ORDER[at = (at + 1) % 3]); say(); };
  return { el: wrap, next: () => { pose(ORDER[at = (at + 1) % 3]); return wrap; }, sit: () => { pose('sit'); return wrap; } };
})();
