// Kinetic typography: each word lands on its own spoken time with its own move; key words are
// accented, boxed or stamped; sarcastic lines switch to italic serif. Plus the depth layers.
const TK = TOK;   // [word, start, end]
const AX = 540, AY = 1160;   // art centre

// ---------- kinetic typography ----------
const DISP = (i, mood) => { let s = TK[i][0]; if (mood === 'ex') s = s.toUpperCase(); return s; };
function equals(x, y, k) { push(x, y, -.04, k); for (const dy of [-30, 30]) { rect(-74 + 8, dy - 17 + 8, 148, 34, { fill: HEX.navy }); rect(-74, dy - 17, 148, 34, { fill: HEX.cream, sw: 6, stroke: HEX.navy }); } popm(); }
function rstamp(str, size, w) { const bw = w + size * .34, bh = size * 1.16; inkBox(-bw / 2, -bh / 2, bw, bh, HEX.red, HEX.cream, str.length * 7 + size | 0); text(str, 0, size * .02, { size, font: ANTON, weight: 400, color: HEX.cream }); }
function sarcWord(str, size, a = 1) { text(str, size * .04, size * .05, { size, font: MONO, weight: 400, color: 0x0C1623, a: .85 * a }); text(str, 0, 0, { size, font: MONO, weight: 400, color: HEX.cream, a }); }
const ANIMS = ['pop', 'slide', 'drop', 'stretch', 'rise'];
function wordAnim(style, t, at, side) {   // -> [dx, dy, rot, sx, sy, alpha]
  const q = t - at;
  switch (style) {
    case 'pop': { const k = ease('back.out(2.2)', clamp(q / .26)); return [0, 0, 0, lerp(1.5, 1, clamp(q / .2)) * k, lerp(1.5, 1, clamp(q / .2)) * k, 1]; }
    case 'slide': { const k = ease('power4.out', clamp(q / .24)); return [side * 520 * (1 - k), 0, 0, 1, 1, clamp(q / .08)]; }
    case 'drop': { const k = ease('back.out(1.8)', clamp(q / .3)); return [0, -160 * (1 - k), (1 - k) * .4 * side, 1, 1, clamp(q / .1)]; }
    case 'stretch': { const k = ease('elastic.out(1,.5)', clamp(q / .45)); return [0, 0, 0, lerp(2.0, 1, k), lerp(.2, 1, k), clamp(q / .06)]; }
    case 'rise': { const k = ease('power3.out', clamp(q / .28)); return [0, 90 * (1 - k), 0, 1, 1, clamp(q / .18)]; }
    case 'slam': { const k = ease('power4.in', clamp(q / .16)); return [0, 0, (1 - k) * -.2, lerp(2.4, 1, k), lerp(2.4, 1, k), clamp(q / .05)]; }
    case 'fade': { const k = ease('power2.out', clamp(q / .4)); return [0, 18 * (1 - k), 0, lerp(1.06, 1, k), lerp(1.06, 1, k), k]; }
  }
  return [0, 0, 0, 1, 1, 1];
}
// lines: [[i0, i1, opts]]; opts: { cap, acc:[i], box:[i], red:[i], anim, shrink:i, grow:i }
function typeBlock(t, sc, y0) {
  const ex = sc.mood === 'ex', font = ex ? ANTON : MONO, rows = [];
  for (const [a, b, o = {}] of sc.lines) {
    const ws = []; for (let i = a; i <= b; i++) ws.push({ i, str: DISP(i, sc.mood) });
    const gap = .24, w100 = ws.reduce((s, w) => s + widthAt100(w.str, font), 0) + gap * 100 * (ws.length - 1);
    const size = Math.min(o.cap ?? (ex ? 150 : 110), 870 / (w100 / 100));
    rows.push({ ws, size, o, gapW: size * gap });
  }
  const H = rows.reduce((s, r) => s + r.size * 1.12, 0);
  let y = y0 - H / 2;
  rows.forEach((r, ri) => {
    y += r.size * .56;
    const widths = r.ws.map(w => widthAt100(w.str, font) * r.size / 100);
    let x = 540 - (widths.reduce((s, v) => s + v, 0) + r.gapW * (widths.length - 1)) / 2;
    r.ws.forEach((w, wi) => {
      const cx = x + widths[wi] / 2; x += widths[wi] + r.gapW;
      const at = TK[w.i][1] - .05; if (t < at) return;
      const style = (r.o.box || []).includes(w.i) ? 'slam' : r.o.anim ?? (ex ? ANIMS[(sc.n + ri) % ANIMS.length] : 'fade');
      let [dx, dy, rot, sx, sy, a] = wordAnim(style, t, at, (wi % 2 ? 1 : -1));
      const live = t > TK[w.i][1] && t < TK[w.i][2] ? 1 + .05 * Math.sin((t - TK[w.i][1]) / (TK[w.i][2] - TK[w.i][1]) * Math.PI) : 1;
      if (r.o.shrink === w.i) { const k = seg(t, TK[w.i][1] + .15, .9, 'power2.inOut'); sx *= lerp(1, .45, k); sy *= lerp(1, .45, k); }
      if (r.o.grow === w.i) { const k = seg(t, TK[w.i][1], .6, 'back.out(1.7)'); sx *= lerp(.4, 1, k); sy *= lerp(.4, 1, k); }
      push(cx + dx, y + dy, rot, sx * live, sy * live);
      if ((r.o.box || []).includes(w.i)) (ex ? stamp : rstamp)(w.str, r.size * .82, widths[wi] * .82);
      else if (ex) poster(w.str, { a }, r.size, (r.o.acc || []).includes(w.i), 'red');
      else if ((r.o.red || []).includes(w.i)) text(w.str, 0, 0, { size: r.size, font, weight: 400, color: HEX.red, sw: 8, stroke: HEX.cream, a });
      else sarcWord(w.str, r.size, a);
      popm();
    });
    y += r.size * .56;
  });
}


// ---------- layers: each draws at its own depth against the slow camera drift ----------
let CAMX = 0, CAMY = 0, CAMZ = 1;
function layer(d, fn) { push(540 - CAMX * d, 960 - CAMY * d, 0, 1 + (CAMZ - 1) * d); push(-540, -960); fn(); popm(); popm(); }