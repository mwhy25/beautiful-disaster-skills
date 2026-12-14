// Paper-cut card library: baked torn-paper cards, soft paper shadows, hand-drawn marks, the plate,
// prop and figure helpers, the paper entrances (origami / pop / peel / slap, strips, tape) and the act wipe.
// Cards marked EXAMPLE carry text from the Ringelmann episode: copy and change them, or add new ones with
// Object.assign(CARDS, {...}) in episode.js.
const R2 = 2;                                  // collage cards are baked at 2x so close-ups stay sharp
const bake = (w, h, draw) => { const cv = canvas(w * R2, h * R2), c = cv.getContext('2d'); c.scale(R2, R2); draw(c, w, h); return cv; };
function torn(c, w, h, seed, col = P.cream) {
  const r = seeded(seed), p = [];
  for (let x = 0; x <= w; x += 14) p.push([x, 6 + r() * 8]);
  for (let y = 0; y <= h; y += 14) p.push([w - 6 - r() * 8, y]);
  for (let x = w; x >= 0; x -= 14) p.push([x, h - 6 - r() * 8]);
  for (let y = h; y >= 0; y -= 14) p.push([6 + r() * 8, y]);
  c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.clip(); c.globalAlpha = .12; for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? '#8a6f4a' : '#fff'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } c.globalAlpha = 1; c.restore();
}
const greek = (c, x, y, w, rows, seed, gap = 15) => { const r = seeded(seed); c.fillStyle = P.navy; for (let i = 0; i < rows; i++) { c.globalAlpha = .55; c.fillRect(x, y + i * gap, i === rows - 1 ? w * (.3 + r() * .4) : w - r() * 14, 5); } c.globalAlpha = 1; };
function tape(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(244,239,227,.78)'; c.fillRect(-46, -15, 92, 30); c.strokeStyle = 'rgba(24,40,80,.25)'; c.lineWidth = 1.5; c.strokeRect(-46, -15, 92, 30); c.restore(); }

const CARDS = {
  clipping: () => bake(860, 600, (c, w, h) => {
    torn(c, w, h, 4);
    c.fillStyle = P.navy; c.fillRect(40, 44, w - 80, 4); c.fillRect(40, 54, w - 80, 1.5);
    word(c, 'ANNALES  ·  PARIS  ·  1913', w / 2, 30, 18, P.navy, 'Inter');
    c.save(); c.translate(w / 2, 104); c.scale(.8, 1.15); word(c, 'RECHERCHES SUR LES', 0, 0, 48, P.navy, 'PlayfairBlack'); c.restore();
    c.save(); c.translate(w / 2, 166); c.scale(.8, 1.15); word(c, 'MOTEURS ANIMÉS', 0, 0, 64, P.navy, 'PlayfairBlack'); c.restore();
    word(c, 'Travail de l’homme', w / 2, 222, 30, P.navy, 'PlayfairItalic');
    c.fillRect(300, 248, w - 600, 2);
    word(c, 'par M. RINGELMANN, ingénieur agronome', w / 2, 278, 25, P.navy, 'PlayfairItalic');
    greek(c, 40, 318, 370, 15, 7); greek(c, 450, 470, 370, 6, 8);
    // a small woodcut of the trial
    c.save(); c.beginPath(); c.rect(450, 318, 370, 136); c.clip(); c.fillStyle = P.navy; c.fillRect(450, 318, 370, 136);
    for (let i = 0; i < 20; i++) stroke(c, [450, 330 + i * 7, 820, 326 + i * 7], 1.2, 'rgba(244,239,227,.35)');
    stroke(c, [470, 410, 800, 398], 6, P.cream);
    for (let i = 0; i < 5; i++) { const x = 530 + i * 56; disc(c, x, 366, 9, P.cream); stroke(c, [x, 374, x + 6, 402, x - 8, 438], 7, P.cream); stroke(c, [x + 6, 402, x + 16, 438], 7, P.cream); stroke(c, [x, 384, x - 28, 404], 6, P.cream); }
    c.restore(); c.strokeStyle = P.navy; c.lineWidth = 3; c.strokeRect(450, 318, 370, 136);
    word(c, 'Fig. 1 — Traction à la corde', 635, 462, 15, P.navy, 'PlayfairItalic');
  }),
  portrait: () => {   // the supplied photograph, printed in the episode's two inks and scissored out of cardstock
    const W0 = 941, H0 = 1024, cv = canvas(W0, H0), c = cv.getContext('2d', { willReadFrequently: true });
    const outer = [[470, 26], [578, 36], [672, 82], [736, 165], [765, 275], [758, 395], [735, 510], [706, 610], [732, 718], [868, 795], [925, 882], [918, 998], [32, 998], [24, 885], [98, 796], [248, 715], [265, 608], [215, 505], [186, 395], [208, 295], [224, 180], [282, 92], [368, 42]];
    const inner = [[470, 50], [566, 60], [652, 102], [712, 180], [738, 282], [732, 395], [710, 505], [682, 608], [708, 732], [848, 812], [898, 892], [892, 972], [56, 972], [50, 894], [120, 812], [272, 732], [290, 608], [238, 502], [212, 398], [232, 302], [248, 195], [302, 112], [380, 64]];
    const shape = p => { c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
    shape(outer); const g = c.createLinearGradient(0, 0, W0, H0); g.addColorStop(0, '#fbf8f1'); g.addColorStop(.5, '#f3ede0'); g.addColorStop(1, '#e7decb'); c.fillStyle = g; c.fill();
    c.lineWidth = 3; c.strokeStyle = 'rgba(120,110,95,.35)'; c.stroke();
    const ph = canvas(W0, H0), pc = ph.getContext('2d', { willReadFrequently: true }); pc.drawImage(PORTRAIT, 0, 0, W0, H0);
    const im = pc.getImageData(0, 0, W0, H0), d = im.data;
    for (let k = 0; k < d.length; k += 4) {
      let l = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255; l = Math.min(1, Math.max(0, (l - .06) * 1.12));
      const n = (hrnd((k >> 2) % W0, ((k >> 2) / W0) | 0) - .5) * .06; l = Math.min(1, Math.max(0, l + n));
      for (let ch = 0; ch < 3; ch++) d[k + ch] = RGB.navy[ch] + (RGB.cream[ch] - RGB.navy[ch]) * l;
    }
    pc.putImageData(im, 0, 0);
    c.save(); shape(inner); c.clip(); c.drawImage(ph, 0, 0);
    c.fillStyle = 'rgba(30,28,24,.05)'; for (let y = 0; y < H0; y += 6) for (let x = (y % 12 ? 3 : 0); x < W0; x += 6) c.fillRect(x, y, 2, 2);
    c.restore();
    return cv;
  },
  strip: (w, h, col, seed, ruled) => bake(w, h, (c) => {
    const r = seeded(seed), p = []; for (let x = 0; x <= w; x += w / 10) p.push([x, r() * h * .06]); for (let x = w; x >= 0; x -= w / 10) p.push([x, h - r() * h * .06]);
    c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(40,35,28,.14)'; for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) c.fillRect(x, y, 1, 1);
    if (ruled) { c.strokeStyle = 'rgba(24,40,80,.25)'; c.lineWidth = 1.2; for (let y = 40; y < h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    c.restore();
  }),
  tape: (w, h) => bake(w, h, (c) => {
    const p = [[2, 0], [98, 2], [100, 18], [97, 35], [100, 52], [98, 70], [100, 88], [97, 100], [3, 98], [0, 82], [3, 65], [0, 48], [2, 30], [0, 14]];
    c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(x * w / 100, y * h / 100) : c.moveTo(x * w / 100, y * h / 100)); c.closePath();
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(239,224,185,.86)'); g.addColorStop(.5, 'rgba(224,204,156,.8)'); g.addColorStop(1, 'rgba(235,218,178,.88)'); c.fillStyle = g; c.fill();
  }),
  experiment: () => bake(940, 640, (c, w, h) => {
    torn(c, w, h, 12);
    word(c, 'THE EXPERIMENT', 44, 52, 56, P.navy, 'Anton', 'left');
    word(c, 'one rope · one gauge · as hard as you can', 46, 96, 22, P.navy, 'PlayfairItalic', 'left');
    c.fillStyle = P.navy; for (let i = 0; i < 40; i++) c.fillRect(30 + i * 22, 560 + (i % 3) * 3, 14, 3);
    tape(c, w / 2, 8, .03);
  }),
  note: (str, w = 330, h = 150, size = 40) => bake(w, h, (c) => { torn(c, w, h, str.length, P.cream); word(c, str, w / 2, h / 2, size, P.navy, 'PlayfairItalic'); tape(c, w / 2, 6, -.05); }),
  panel: n => bake(210, 360, (c, w, h) => {
    torn(c, w, h, 20 + n);
    word(c, String(n), w / 2, 62, 86, P.navy, 'Anton');
    word(c, n === 1 ? 'person' : 'people', w / 2, 118, 22, P.navy, 'PlayfairItalic');
    c.fillStyle = P.red; c.fillRect(18, 150, w - 36, 190);
    for (let i = 0; i < 24; i++) stroke(c, [18, 156 + i * 8, w - 18, 152 + i * 8], 1.2, 'rgba(24,40,80,.4)');
    const k = n === 8 ? .145 : .2, f = figure({ ...CAST[0], handL: [-290, -420], handR: [-215, -400], stance: 96, look: -1 });
    stroke(c, [24, 262, w - 24, 262], 5, P.cream);
    for (let i = 0; i < n; i++) { const x = (n === 1 ? w / 2 + 20 : 46 + i * ((w - 60) / Math.max(1, n - 1))) - 350 * k, y = 325 - 950 * k; c.save(); c.translate(x + 350 * k, y + 950 * k); c.rotate(.15); c.drawImage(f, -350 * k, -950 * k, 700 * k, 1000 * k); c.restore(); }
  }),
  chartBase: () => bake(940, 470, (c, w, h) => {
    torn(c, w, h, 31);
    word(c, 'EFFORT PER PERSON', 40, 50, 44, P.navy, 'Anton', 'left');
    word(c, 'compared with pulling alone', 42, 88, 21, P.navy, 'PlayfairItalic', 'left');
    c.fillStyle = P.navy; c.fillRect(40, 400, w - 80, 4);
    for (const [i, n] of [1, 2, 3, 8].entries()) word(c, n + (n === 1 ? ' person' : ' people'), 150 + i * 220, 432, 22, P.navy, 'Inter');
  }),
};
function soft(src, blur = 26, dy = 18) {
  const pad = blur * 3, cv = canvas(src.width + pad * 2, src.height + pad * 2), c = cv.getContext('2d');
  c.shadowColor = 'rgba(8,10,24,.5)'; c.shadowBlur = blur * 2; c.shadowOffsetY = dy * 2; c.drawImage(src, pad, pad);
  c.shadowColor = 'rgba(8,10,24,.35)'; c.shadowBlur = 8 * 2; c.shadowOffsetY = 4 * 2; c.drawImage(src, pad, pad);
  c.shadowColor = 'transparent'; c.drawImage(src, pad, pad); return cv;
}
const card = (name, args, x, y, o = {}) => sprite(tex('vx' + name + JSON.stringify(args), () => soft(CARDS[name](...args))), x, y, { ...o, s: (o.s ?? 1) / R2 });
const stepK = (t, at, d, n) => Math.floor(clamp((t - at) / d) * n) / n;   // stop-motion: 12 fps paper

// hand-drawn marks that write themselves on
function partial(p, k) { // first k (0..1) of a polyline
  const L = []; let tot = 0; for (let i = 2; i < p.length; i += 2) { const d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); L.push(d); tot += d; }
  let want = tot * k; const out = [p[0], p[1]];
  for (let i = 0; i < L.length; i++) { if (want >= L[i]) { out.push(p[i * 2 + 2], p[i * 2 + 3]); want -= L[i]; } else { const f = want / L[i]; out.push(p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f); break; } }
  return out;
}
function scribble(p, k, col, w) { if (k <= 0) return; line(partial(p, k), col, w); }
function arrow(x0, y0, x1, y1, bend, k, col = HEX.cream, w = 7) {
  const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; p.push((1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1); }
  scribble(p, k, col, w);
  if (k >= 1) { const a = Math.atan2(y1 - p[37], x1 - p[36]); line([x1 + Math.cos(a + 2.6) * 30, y1 + Math.sin(a + 2.6) * 30, x1, y1, x1 + Math.cos(a - 2.6) * 30, y1 + Math.sin(a - 2.6) * 30], col, w); }
}
function ring(x, y, rx, ry, k, col = HEX.red, w = 8) { const p = []; for (let i = 0; i <= 48; i++) { const a = -2.2 + i / 48 * 7.0, wob = 1 + Math.sin(i * .9) * .03; p.push(x + Math.cos(a) * rx * wob, y + Math.sin(a) * ry * wob * (1 - i / 300)); } scribble(p, k, col, w); }
function highlight(x, y, w, h, k, col = HEX.red) {   // a marker swipe with ragged ends
  if (k <= 0) return; const e = w * k, p = [x, y - h / 2 + 3];
  for (let i = 1; i <= 8; i++) p.push(x + e * i / 8, y - h / 2 + (rnd(i + x) - .5) * 6);
  p.push(x + e + 6, y); for (let i = 8; i >= 0; i--) p.push(x + e * i / 8, y + h / 2 + (rnd(i + y) - .5) * 6);
  poly(p, { fill: col, a: .5 });
}
function hand(str, x, y, k, size = 40, col = HEX.cream, ax = 0, edge = HEX.navy) {   // handwriting that writes on
  const n = Math.round(str.length * clamp(k)); if (!n) return;
  text(str.slice(0, n), x, y, { size, font: 'FellItalic', weight: 400, color: col, ax, sw: 7, stroke: edge });
}


const inkSlip = () => [0, 0, 0];   // no slip: the plate and the paper hold still
function inkedPlate(theme, x, y, s) {   // the plate, re-inked: it slips a few pixels on every pull and the specks change
  const [dx, dy, dr] = inkSlip();
  push(x + dx, y + dy, dr, s); sprite(tex('plate' + theme, PLATES[theme]), 0, 0); sprite(tex('boil' + theme + PULL_I, () => boilArt(theme, PULL_I)), 0, 0); popm();
}

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const INK = { cream: P.cream, red: P.red, navy: P.navy };
const ON = { cream: P.navy, red: P.cream, navy: P.cream };
const grain = (c, w, h, seed, a = .1) => { const r = seeded(seed); c.globalAlpha = a; for (let i = 0; i < w * h / 260; i++) { c.fillStyle = i % 2 ? '#8a6f4a' : '#fff'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } c.globalAlpha = 1; };

Object.assign(CARDS, {
  phone: (title, dark = false) => bake(520, 900, (c, w, h) => {
    rr(c, 10, 10, w - 20, h - 20, 72); c.fillStyle = P.navy; c.fill();
    for (let i = 0; i < 60; i++) stroke(c, [14, 30 + i * 15, w - 14, 22 + i * 15], 1.2, 'rgba(244,239,227,.12)');
    rr(c, 38, 92, w - 76, h - 176, 30); c.fillStyle = dark ? '#24345f' : P.cream; c.fill();
    c.save(); rr(c, 38, 92, w - 76, h - 176, 30); c.clip(); grain(c, w, h, 41, dark ? .05 : .12);
    if (title) { c.fillStyle = dark ? '#1b2850' : P.red; c.fillRect(38, 92, w - 76, 92); word(c, title, w / 2, 140, 34, P.cream, 'Anton'); }
    c.restore();
    rr(c, w / 2 - 50, 46, 100, 12, 6); c.fillStyle = 'rgba(244,239,227,.6)'; c.fill();
    rr(c, w / 2 - 70, h - 54, 140, 10, 5); c.fill();
  }),
  msg: (str, tone = 'cream', w = 340, size = 34, side = 'left') => bake(w, 130, (c) => {
    rr(c, 6, 8, w - 12, 92, 36); c.fillStyle = INK[tone]; c.fill();
    c.beginPath(); const tx = side === 'left' ? 46 : w - 46; c.moveTo(tx - 18, 96); c.lineTo(tx + (side === 'left' ? -22 : 22), 126); c.lineTo(tx + 18, 96); c.fill();
    c.save(); rr(c, 6, 8, w - 12, 92, 36); c.clip(); grain(c, w, 130, str.length + 3, .1); c.restore();
    word(c, str, w / 2, 55, size, ON[tone], tone === 'cream' ? 'PlayfairItalic' : 'Inter');
  }),
  group: (name, sub, tone) => bake(440, 300, (c, w, h) => {
    torn(c, w, h, name.length + 50, tone === 'red' ? P.red : P.cream);
    const ink = tone === 'red' ? P.cream : P.navy;
    disc(c, 92, 120, 56, ink); [[72, 106], [112, 106], [92, 140]].forEach(([x, y]) => disc(c, x, y, 15, tone === 'red' ? P.red : P.cream));
    word(c, name.length > 10 ? name.split(' (')[0] : name, 170, 102, 50, ink, 'Anton', 'left');
    if (name.includes('(')) word(c, '(NEW)', 172, 150, 34, ink, 'Anton', 'left');
    word(c, sub, 46, 230, 26, ink, 'PlayfairItalic', 'left');
    c.fillStyle = ink; c.fillRect(46, 196, w - 92, 2);
    tape(c, w / 2, 8, .04);
  }),
  cal: (day, sub) => bake(420, 440, (c, w, h) => {
    torn(c, w, h, 61);
    c.fillStyle = P.red; c.fillRect(24, 26, w - 48, 120);
    word(c, day, w / 2, 88, 72, P.cream, 'Anton');
    word(c, '4:12', w / 2, 236, 130, P.navy, 'Anton');
    word(c, sub, w / 2, 340, 34, P.navy, 'PlayfairItalic');
    for (let i = 0; i < 6; i++) c.fillRect(60 + i * 52, 392, 34, 4);
  }),
  clock: () => bake(460, 460, (c, w) => {
    const m = w / 2; c.beginPath(); c.arc(m, m, 214, 0, 7); c.fillStyle = P.cream; c.fill();
    c.save(); c.clip(); grain(c, w, w, 71, .12); c.restore();
    c.lineWidth = 16; c.strokeStyle = P.navy; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(c, [m + Math.cos(a) * 168, m + Math.sin(a) * 168, m + Math.cos(a) * 192, m + Math.sin(a) * 192], i % 3 ? 6 : 12, P.navy); }
    const hA = ((9 + 47 / 60) / 12) * Math.PI * 2 - Math.PI / 2, mA = (47 / 60) * Math.PI * 2 - Math.PI / 2;
    stroke(c, [m, m, m + Math.cos(hA) * 110, m + Math.sin(hA) * 110], 18, P.navy);
    stroke(c, [m, m, m + Math.cos(mA) * 160, m + Math.sin(mA) * 160], 10, P.red);
    disc(c, m, m, 16, P.navy);
    word(c, 'P.M.', m, m + 96, 34, P.navy, 'Anton');
  }),
  invite: () => bake(640, 400, (c, w, h) => {
    torn(c, w, h, 81);
    c.fillStyle = P.navy; c.fillRect(26, 28, w - 52, 104);
    word(c, 'MEETING', 52, 82, 66, P.cream, 'Anton', 'left');
    word(c, 'Tue  ·  3:00 – 4:00 pm', 52, 182, 32, P.navy, 'Inter', 'left');
    word(c, 're: the chat', 52, 262, 52, P.navy, 'PlayfairItalic', 'left');
    word(c, '12 invited  ·  agenda: TBD', 52, 338, 24, P.navy, 'Inter', 'left');
    tape(c, w - 90, 10, -.08);
  }),
  label: (str, tone, w) => bake(w, 120, (c) => {
    const r = seeded(str.length), p = []; for (let x = 0; x <= w; x += w / 8) p.push([x, r() * 9]); for (let x = w; x >= 0; x -= w / 8) p.push([x, 120 - r() * 9]);
    c.beginPath(); p.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = INK[tone]; c.fill();
    c.save(); c.clip(); grain(c, w, 120, w, .12); c.restore();
    word(c, str, w / 2, 64, 76, ON[tone], 'Anton');
  }),
  scrollPiece: i => bake(520, 140, (c, w, h) => {
    c.fillStyle = P.cream; c.fillRect(0, 0, w, h); grain(c, w, h, 90 + i, .1);
    c.fillStyle = 'rgba(24,40,80,.18)'; c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h);
    greek(c, 40, 26, w - 80, 6, 90 + i, 18);
  }),
});
const pp = (name, args, x, y, o = {}) => sprite(tex('pp' + name + JSON.stringify(args), () => soft(PROPS[name](...args), 16, 10)), x, y, o);
const pf = (who, pose, x, y, s, o = {}) => { const spec = { ...who, ...pose }; sprite(tex('pf' + JSON.stringify(spec), () => soft(figure(spec), 18, 12)), x, y, { s, ax: 404 / 808, ay: 1004 / 1108, ...o }); };
const av = (i, x, y, s, o = {}) => sprite(tex('pav' + i, () => soft(avatarArt(i), 12, 8)), x, y, { s, ...o });
const popK = (t, at, d = .3) => ease('power3.out', stepK(t, at, d, Math.max(2, Math.round(d * 12))));   // stop-motion pop
const popC = (name, args, at, x, y, t, o = {}) => { if (t < at) return 0; const k = popK(t, at); card(name, args, x, y, { ...o, s: (o.s ?? 1) * (.6 + .4 * k), r: (o.r ?? 0) + (1 - k) * .25 }); return k; };

function glowArt() {   // a soft printed light: cream core fading out, with a halftone edge
  const S = 1200, cv = canvas(S, S), c = cv.getContext('2d'), m = S / 2;
  const g = c.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, 'rgba(244,239,227,.95)'); g.addColorStop(.25, 'rgba(244,239,227,.55)'); g.addColorStop(.6, 'rgba(244,239,227,.12)'); g.addColorStop(1, 'rgba(244,239,227,0)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.fillStyle = 'rgba(244,239,227,.5)';
  for (let y = 0; y < S; y += 14) for (let x = (y / 14 % 2) * 7; x < S; x += 14) { const d = Math.hypot(x - m, y - m) / m, r = 3.4 * (1 - d) * (d > .3 ? 1 : 0); if (r > .5) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  return cv;
}
function light(t, at) {   // the light grows behind “Inspiring.”: rays fan out and a glow rises
  const k = seg(t, at, 1.05, 'power2.out'), rot = (t - at) * .12, cx = 540, cy = 1080;
  push(cx, cy, rot);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, L = 1500 * k, w = .085;
    poly([0, 0, Math.cos(a - w) * L, Math.sin(a - w) * L, Math.cos(a + w) * L, Math.sin(a + w) * L], { fill: i % 2 ? HEX.cream : HEX.red, a: i % 2 ? .2 : .32 }); }
  popm();
  sprite(tex('glow', glowArt), cx, cy, { s: .2 + 1.1 * k, a: clamp(k * 1.6) });
  circle(cx, cy, 120 * k, { fill: HEX.cream, a: .9 });
  circle(cx, cy, 150 * k, { sw: 6, stroke: HEX.cream, sa: .7 });
}

// Paper-cut transitions after the Paper-Cut Documentary Transition Studio reference:
// origami unfold, stop-motion pop, torn-paper peel, multi-layer slap, backing strips and tape slaps,
// plus a full-screen torn-paper wipe between acts.
function cardTex(name, args) { return tex('vx' + name + JSON.stringify(args), () => soft(CARDS[name](...args))); }
function cropTex(T, key, f) {   // the left fraction f of a texture, sharing its source
  const k = key + '|crop' + f.toFixed(3);
  let c = TEX.get(k);
  if (!c) { c = new PIXI.Texture({ source: T.source, frame: new PIXI.Rectangle(0, 0, Math.max(1, Math.round(T.frame.width * f)), T.frame.height) }); TEX.set(k, c); }
  return c;
}
function cutIn(type, name, args, at, x, y, t, o = {}) {
  if (t < at - .2) return 0;
  const T = cardTex(name, args), s0 = (o.s ?? 1) / R2, r0 = o.r ?? 0, W0 = T.frame.width / R2 * (o.s ?? 1), H0 = T.frame.height / R2 * (o.s ?? 1);
  if (o.strips) {   // the torn backing strips enter first, from either side
    const k1 = ease('power3.out', stepK(t, at - .15, .55, 7)), k2 = ease('power3.out', stepK(t, at - .05, .55, 7));
    if (k1) card('strip', [Math.round(W0 * .62), Math.round(H0 * .7), P.cream, 3, true], x - W0 * .12 - (1 - k1) * 900, y + H0 * .06, { r: -.1 - (1 - k1) * .4 });
    if (k2) card('strip', [Math.round(W0 * .5), Math.round(H0 * .2), P.red, 5, false], x + W0 * .16 + (1 - k2) * 900, y + H0 * .3, { r: .05 + (1 - k2) * .38 });
  }
  if (t < at) return 0;
  let k = 1;
  if (type === 'origami') {   // cardstock unfolds from a horizontal crease, the crease shadow lifting off
    k = ease('power3.out', stepK(t, at, .95, 12));
    const sy = Math.max(.04, Math.sin(k * Math.PI / 2)), sc = .55 + .45 * k, g = Math.round(lerp(0x70, 0xff, clamp(k * 1.15)));
    sprite(T, x, y + (1 - k) * 90, { sx: s0 * sc, s: s0 * sc * sy, r: r0 + (1 - k) * .3, tint: g * 0x10101 });
  } else if (type === 'pop') {   // stop-motion puppet pop-up from below
    k = ease('back.out(1.5)', stepK(t, at, .85, 10));
    sprite(T, x, y + (1 - k) * 1000, { s: s0 * (.82 + .18 * k), r: r0 - (1 - k) * .21 });
  } else if (type === 'slap') {   // dropped from above, rotated, slapped flat
    k = ease('power4.out', stepK(t, at, .75, 8));
    sprite(T, x, y - (1 - k) * 110, { s: s0 * (1.45 - .45 * k), r: r0 + (1 - k) * .28, a: clamp(k * 2) });
  } else if (type === 'peel') {   // torn-paper wipe: revealed left to right, a ragged edge leading
    const d = o.d ?? .95; k = ease('power3.inOut', stepK(t, at, d, 11));
    if (k <= 0) return 0;
    push(x - (1 - k) * 35, y, r0 - (1 - k) * .1, 1.06 - .06 * k);
    sprite(cropTex(T, 'vx' + name + JSON.stringify(args), k), -W0 / 2, 0, { s: s0, ax: 0, ay: .5 });
    if (k < 1) card('strip', [46, Math.round(H0 * .9), P.cream, 9 + Math.round(k * 11), false], -W0 / 2 + W0 * k, 0, { r: .04 });
    popm();
  }
  if (o.tape && t > at + .6) {   // two strips of masking tape slap down to pin it
    [[at + .62, 0, -H0 / 2 + 46 * (o.s ?? 1), -.05, 130, 36], [at + .74, W0 / 2 - 60 * (o.s ?? 1), H0 / 2 - 56 * (o.s ?? 1), -.78, 110, 32]].forEach(([a, dx, dy, r, w, h]) => {
      if (t < a) return; const q = stepK(t, a, .35, 5); card('tape', [w, h], x + dx, y + dy, { r: r + (1 - q) * .3, s: 1 + (1 - q) * .7 });
    });
  }
  return k;
}
// figures and props pop up from below like stop-motion puppets
let popUp = (t, at) => { if (t < at) return null; const k = ease('back.out(1.5)', stepK(t, at, .85, 10)); return { k, dy: (1 - k) * 900, r: -(1 - k) * .21 }; };

function wipeArt() {   // a big torn sheet: red backing strip leading, cream newsprint sheet behind it
  const w = 2300, h = 2700, cv = canvas(w + 240, h), c = cv.getContext('2d'), r = seeded(77);
  const edge = (x0, wob) => { const p = []; for (let y = 0; y <= h; y += 22) p.push([x0 + (r() - .5) * wob + Math.sin(y * .013) * 18, y]); return p; };
  const sheet = (x0, x1, col) => { const L = edge(x0, 34), R = edge(x1, 34).reverse(); c.beginPath(); [...L, ...R].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col; c.fill(); return [L, R]; };
  c.shadowColor = 'rgba(8,10,24,.45)'; c.shadowBlur = 50; c.shadowOffsetX = 26;
  sheet(140, w + 200, P.red);
  c.shadowColor = 'transparent';
  const [L] = sheet(40, w, P.cream);
  c.save(); c.clip();
  grain(c, w + 240, h, 5, .14);
  c.fillStyle = 'rgba(24,40,80,.16)'; for (let y = 0; y < h; y += 12) for (let x = (y / 12 % 2) * 6; x < w; x += 12) c.fillRect(x, y, 2.4, 2.4);
  c.globalAlpha = .16; c.font = '110px Anton'; { const W = window.HEADLINES || ['NOTED.', 'URGENT', 'RE: THE CHAT', '1913', 'QUICK QUESTION', 'SOUNDS GOOD', 'MUTED']; let i = 0;
    for (let row = 0, y = 150; y < h; row++, y += 360) for (let x = 120 + (row % 2) * 280; x < w - 200; i++) { const s = W[i % W.length], tw = c.measureText(s).width; if (x + tw > w - 80) break; word(c, s, x, y, 110, P.navy, 'Anton', 'left'); x += tw + 220; } }
  c.globalAlpha = 1;
  c.restore();
  // the torn fibres along the leading edge
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x + 6, y) : c.moveTo(x + 6, y)); c.stroke();
  return cv;
}
function wipe(t, at) {   // full-screen torn-paper peel between acts; the cut happens under the sheet at at + .3
  if (t < at || t > at + .62) return;
  const k = stepK(t, at, .6, 12), x = k < .4 ? lerp(-2700, -900, k / .4) : k < .6 ? lerp(-900, -400, (k - .4) / .2) : lerp(-400, 1260, (k - .6) / .4);
  push(540, 960, -.1); sprite(tex('wipe', wipeArt), x - 540, 0, { ax: 0, ay: .5 }); popm();
}
const WIPES = [18.45, 57.15, 74.7];
// ---------- EPISODE KIT: reusable explainer cards and helpers (from ep_003 "Nobody Is Watching You") ----------
// heart(c, x, y, s, col, fill) and shirtPath(c) are canvas helpers for the cards below.
// CARDS: post() a social post; poll(head, title, sub, mid, lo, hi) a poll clipping with an empty bar (fill it with rect);
//   paper(journal, title, subtitle, authors, year) a journal clipping; shirt(label, tone, 'note'|'heart') a printed T-shirt;
//   bars(title, labelA, labelB) a two-bar chart card (draw the bars with barPair); flood() a stadium floodlight;
//   lamp() a desk lamp; thought(label) a thought bubble.
// Helpers: LOOK / WAVE poses; popFig(i, x, y, s, t, at, pose, phone) a figure that pops up (optionally on a phone);
//   cone(x0, y0, x1, y1, w0, w1, a, fill) a beam of printed gold light; barPair(t, x0, y0, vA, vB, kA, kB, labA, labB).
function heart(c, x, y, s, col, fill) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
  c.moveTo(0, 12); c.bezierCurveTo(-26, -6, -14, -30, 0, -14); c.bezierCurveTo(14, -30, 26, -6, 0, 12); c.closePath();
  if (fill) { c.fillStyle = col; c.fill(); } else { c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }
  c.restore();
}
function shirtPath(c) {
  c.beginPath(); c.moveTo(150, 34); c.quadraticCurveTo(220, 92, 290, 34); c.lineTo(418, 96); c.lineTo(380, 190); c.lineTo(338, 168);
  c.lineTo(338, 404); c.lineTo(102, 404); c.lineTo(102, 168); c.lineTo(60, 190); c.lineTo(22, 96); c.closePath();
}
Object.assign(CARDS, {
  post: () => bake(620, 440, (c, w, h) => {
    torn(c, w, h, 14);
    disc(c, 78, 70, 34, P.navy); disc(c, 78, 62, 12, P.cream); c.beginPath(); c.arc(78, 92, 20, Math.PI, 0); c.fillStyle = P.cream; c.fill();
    word(c, 'you', 128, 58, 30, P.navy, 'Anton', 'left'); word(c, 'just now', 128, 88, 20, P.navy, 'PlayfairItalic', 'left');
    greek(c, 44, 124, 530, 2, 21, 16);
    c.fillStyle = P.red; c.fillRect(44, 170, 532, 186);
    for (let i = 0; i < 26; i++) stroke(c, [44, 176 + i * 7, 576, 172 + i * 7], 1.1, 'rgba(24,40,80,.35)');
    disc(c, 470, 230, 34, P.cream); c.beginPath(); c.moveTo(44, 356); c.lineTo(190, 240); c.lineTo(300, 320); c.lineTo(380, 270); c.lineTo(576, 356); c.closePath(); c.fillStyle = P.navy; c.fill();
    heart(c, 76, 396, 1.1, P.navy, false); word(c, '0', 110, 398, 24, P.navy, 'Inter', 'left');
    c.strokeStyle = P.navy; c.lineWidth = 3; c.beginPath(); c.roundRect(170, 382, 40, 28, 10); c.stroke(); word(c, '0', 222, 398, 24, P.navy, 'Inter', 'left');
    tape(c, w / 2, 8, -.04);
  }),
  poll: (head = 'POLL', title = 'HEADLINE', sub = '', mid = 'HALF', lo = 'nobody', hi = 'everyone') => bake(880, 520, (c, w, h) => {
    torn(c, w, h, 33);
    c.fillStyle = P.navy; c.fillRect(30, 30, w - 60, 62); word(c, head, w / 2, 62, 30, P.cream, 'Anton');
    c.save(); c.translate(w / 2, 150); c.scale(.86, 1.12); word(c, title, 0, 0, 64, P.navy, 'PlayfairBlack'); c.restore();
    word(c, sub, w / 2, 214, 28, P.navy, 'PlayfairItalic');
    c.fillStyle = P.navy; c.fillRect(200, 248, w - 400, 2);
    c.strokeStyle = P.navy; c.lineWidth = 6; c.strokeRect(50, 330, 780, 80);
    c.setLineDash([12, 10]); c.lineWidth = 4; c.beginPath(); c.moveTo(440, 300); c.lineTo(440, 440); c.stroke(); c.setLineDash([]);
    word(c, mid, 440, 466, 30, P.navy, 'Anton'); word(c, lo, 54, 466, 22, P.navy, 'PlayfairItalic', 'left'); word(c, hi, 826, 466, 22, P.navy, 'PlayfairItalic', 'right');
  }),
  paper: (journal, l1, l2, authors, year) => bake(820, 520, (c, w, h) => {
    torn(c, w, h, journal.length);
    word(c, journal, w / 2, 36, 19, P.navy, 'Inter');
    c.fillStyle = P.navy; c.fillRect(40, 54, w - 80, 4); c.fillRect(40, 64, w - 80, 1.5);
    c.save(); c.translate(w / 2, 118); c.scale(.84, 1.12); word(c, l1, 0, 0, 52, P.navy, 'PlayfairBlack'); c.restore();
    word(c, l2, w / 2, 178, 32, P.navy, 'PlayfairItalic');
    c.fillRect(280, 206, w - 560, 2);
    word(c, authors, w / 2, 236, 23, P.navy, 'PlayfairItalic');
    greek(c, 40, 280, 360, 12, 11); greek(c, 420, 280, 360, 12, 13);
    c.save(); c.translate(w - 108, 430); c.rotate(-.12); c.strokeStyle = P.red; c.lineWidth = 8; c.strokeRect(-90, -46, 180, 92); word(c, year, 0, 4, 70, P.red, 'Anton'); c.restore();
  }),
  shirt: (label, tone, mark) => bake(440, 430, (c, w, h) => {
    shirtPath(c); c.fillStyle = INK[tone]; c.fill();
    c.save(); shirtPath(c); c.clip(); grain(c, w, h, label.length + 5, .14); for (let i = 0; i < 50; i++) stroke(c, [0, 40 + i * 8, w, 34 + i * 8], 1.1, tone === 'cream' ? 'rgba(24,40,80,.22)' : 'rgba(244,239,227,.18)'); c.restore();
    shirtPath(c); c.strokeStyle = P.navy; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke();
    const ink = ON[tone];
    c.beginPath(); c.arc(220, 218, 72, 0, 7); c.fillStyle = ink; c.fill();
    const bg = INK[tone];
    if (mark === 'note') { disc(c, 200, 248, 20, bg); stroke(c, [218, 248, 218, 176, 252, 190], 9, bg); }
    else { heart(c, 220, 222, 2.6, bg, true); }
    word(c, label, 220, 336, label.length > 8 ? 34 : 44, ink, 'Anton');
  }),
  bars: (title, a, b) => bake(860, 560, (c, w, h) => {
    torn(c, w, h, title.length + 3);
    word(c, title, 40, 52, 46, P.navy, 'Anton', 'left');
    c.fillStyle = P.navy; c.fillRect(40, 470, w - 80, 5);
    word(c, a, 250, 506, 30, P.navy, 'PlayfairItalic'); word(c, b, 610, 506, 30, P.navy, 'PlayfairItalic');
  }),
  flood: () => bake(560, 760, (c, w, h) => {
    c.fillStyle = P.navy; c.fillRect(260, 300, 40, 460); c.fillRect(180, 730, 200, 30);
    c.beginPath(); c.roundRect(20, 20, 520, 300, 22); c.fillStyle = P.navy; c.fill(); c.strokeStyle = P.cream; c.lineWidth = 6; c.stroke();
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 90 + k * 127, y = 84 + r * 86; disc(c, x, y, 38, P.cream); c.beginPath(); c.arc(x, y, 38, 0, 7); c.strokeStyle = P.red; c.lineWidth = 6; c.stroke(); disc(c, x - 10, y - 10, 10, '#fff'); }
  }),
  lamp: () => bake(380, 400, (c, w, h) => {
    c.beginPath(); c.ellipse(120, 372, 100, 22, 0, 0, 7); c.fillStyle = P.navy; c.fill();
    stroke(c, [120, 366, 150, 210], 16, P.navy); stroke(c, [150, 210, 270, 110], 16, P.navy); disc(c, 150, 210, 14, P.red);
    c.save(); c.translate(270, 110); c.rotate(.7); c.beginPath(); c.moveTo(-40, -30); c.lineTo(40, -30); c.lineTo(80, 70); c.lineTo(-80, 70); c.closePath(); c.fillStyle = P.red; c.fill(); c.strokeStyle = P.navy; c.lineWidth = 7; c.stroke(); c.restore();
  }),
  thought: (label) => bake(280, 150, (c, w, h) => {
    c.beginPath(); c.roundRect(10, 10, w - 20, 100, 44); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.navy; c.lineWidth = 6; c.stroke();
    disc(c, 60, 124, 14, P.cream); c.beginPath(); c.arc(60, 124, 14, 0, 7); c.stroke(); disc(c, 40, 142, 7, P.cream); c.beginPath(); c.arc(40, 142, 7, 0, 7); c.stroke();
    word(c, label, w / 2, 62, label.length > 9 ? 30 : 40, P.navy, 'PlayfairItalic');
  }),
});

// ---------- drawing helpers ----------
const LOOK = { handL: [-30, -540], handR: [40, -560], face: 'flat' };
const WAVE = { handL: [-150, -300], handR: [230, -760], face: 'grin' };
function popFig(i, x, y, s, t, at, pose = STAND, phone = false) {   // a figure that pops up from below
  const u = popUp(t, at); if (!u) return null;
  pf(typeof i === 'number' ? CAST[i % 8] : i, pose, x, y + u.dy, s, { r: u.r });
  if (phone) pp('phone', [1], x + 14 * s / .42, y + u.dy - 540 * s, { s: .075 * s / .42, r: -.15 });
  return u;
}
function cone(x0, y0, x1, y1, w0, w1, a = .3, fill = 0xE9B44C) {   // a beam of printed light
  const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, cx = Math.cos(ang), cy = Math.sin(ang);
  poly([x0 - cx * w0, y0 - cy * w0, x0 + cx * w0, y0 + cy * w0, x1 + cx * w1, y1 + cy * w1, x1 - cx * w1, y1 - cy * w1], { fill, a });
}
function barPair(t, x0, y0, vA, vB, kA, kB, labA, labB) {   // two bars standing on the card's baseline
  [[vA, kA, labA, HEX.navy], [vB, kB, labB, HEX.red]].forEach(([v, k, lab, col], i) => {
    if (k <= 0) return; const x = x0 + i * 360, hgt = 330 * v * k;
    rect(x - 70, y0 - hgt, 140, hgt, { fill: col });
    if (lab && k > .6) text(lab, x, y0 - hgt - 34, { size: 46, font: ANTON, weight: 400, color: col === HEX.red ? HEX.red : HEX.navy });
  });
}
