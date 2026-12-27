'use strict';
// a small cat (our own drawing): sleeps on the stats card, sits up when tapped or when a lesson is finished
const CAT = (() => {
  const ear = (x, y, s) => `<path class="fur" d="M${x} ${y}l${s * 2} -22 ${s * 18} 14z"/><path class="pink" d="M${x + s * 4} ${y - 4}l${s} -11 ${s * 9} 7z"/>`;
  const face = (x, y, eyes) => `<circle class="fur edge" cx="${x}" cy="${y}" r="27"/><path class="line" d="${eyes === 'shut' ? `M${x - 17} ${y}q6 6 12 0M${x + 5} ${y}q6 6 12 0` : `M${x - 17} ${y + 2}q6 -8 12 0M${x + 5} ${y + 2}q6 -8 12 0`}"/><path class="pink" d="M${x - 3} ${y + 7}h6l-3 4z"/><path class="line thin" d="M${x} ${y + 11}q-4 6 -8 2M${x} ${y + 11}q4 6 8 2M${x - 22} ${y + 8}l-14 -2M${x - 22} ${y + 13}l-13 3M${x + 22} ${y + 8}l14 -2M${x + 22} ${y + 13}l13 3"/>`;
  const sleep = `<svg class="pose p-sleep" viewBox="0 0 200 110"><g class="breathe"><ellipse class="fur" cx="116" cy="76" rx="66" ry="32"/></g>${ear(36, 58, 1)}${ear(92, 58, -1)}${face(64, 76, 'shut')}<path class="tail" d="M176 84C182 108 140 108 96 101"/><g class="zz"><text x="112" y="34">z</text><text x="130" y="22">z</text><text x="150" y="12">z</text></g></svg>`;
  const sit = `<svg class="pose p-sit" viewBox="0 0 200 110"><path class="tail wave" d="M128 100C168 102 178 74 162 56"/><path class="fur" d="M70 108C62 70 80 56 102 56s42 14 34 52z"/><path class="line thin" d="M94 108V90M112 108V90"/>${ear(76, 30, 1)}${ear(130, 30, -1)}${face(103, 38, 'happy')}</svg>`;
  const wrap = document.createElement('button');
  wrap.className = 'cat'; wrap.setAttribute('aria-label', 'Cat');
  wrap.innerHTML = '<span class="say" role="status"></span>' + sleep + sit;
  const bubble = wrap.firstChild;
  const LINES = [['がんばるにゃ。', 'Do your best.'], ['今日も書くにゃ？', 'Writing today too?'], ['ゆっくりでいいにゃ。', 'Slow is fine.'], ['書き順、大事にゃ。', 'Stroke order matters.'], ['あと五分寝るにゃ。', 'Five more minutes.'], ['休むのも勉強にゃ。', 'Rest is study too.']];
  let n = 0, t;
  wrap.onclick = () => {
    const [ja, en] = LINES[n++ % LINES.length];
    bubble.innerHTML = '<b lang="ja">' + ja + '</b><span>' + en + '</span>';
    wrap.classList.add('talk'); clearTimeout(t); t = setTimeout(() => wrap.classList.remove('talk'), 3200);
  };
  return wrap;
})();
