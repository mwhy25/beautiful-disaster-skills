// Linocut sprite maker: every picture is carved once on a 2D canvas, then moved around by PixiJS.
const P = { red: '#C5351F', navy: '#182850', cream: '#F4EFE3' };
const RGB = { red: [197, 53, 31], navy: [24, 40, 80], cream: [244, 239, 227] };
const hrnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const L = (() => { const v = [-.62, -.62, .48], n = Math.hypot(...v); return v.map(a => a / n); })();

// Carve a shape. tone: dark = navy block with cream gouges, light = cream with navy lines,
// red = red block with navy shadow lines, redlight = red with cream gouges.
function engrave(dst, path, o = {}) {
  const { tone = 'dark', angle = .2, spacing = 9, sw = 5, lift = 1.6 } = o;
  const [bx, by, bw, bh] = o.box.map(Math.round), pad = 26, w = bw + pad * 2, h = bh + pad * 2;
  const mk = canvas(w, h), m = mk.getContext('2d', { willReadFrequently: true });
  m.translate(pad - bx, pad - by); m.beginPath(); path(m); m.fillStyle = '#fff'; m.fill();
  const hc = canvas(w, h), hx = hc.getContext('2d', { willReadFrequently: true });
  const R = o.round ?? Math.max(5, Math.min(bw, bh) * .13);
  hx.filter = `blur(${R}px)`; hx.drawImage(mk, 0, 0);
  const M = m.getImageData(0, 0, w, h).data, H = hx.getImageData(0, 0, w, h).data;
  const out = canvas(w, h), oc = out.getContext('2d'), img = oc.createImageData(w, h), d = img.data;
  const [base, ink, lo, gain] = { dark: [RGB.navy, RGB.cream, .50, 1.15], light: [RGB.cream, RGB.navy, .78, -1.25],
    red: [RGB.red, RGB.navy, .72, -1.3], redlight: [RGB.red, RGB.cream, .5, 1.1], navyred: [RGB.navy, RGB.red, .42, 1.2], skin: [RGB.cream, RGB.navy, .3, -1.1], face: [RGB.cream, RGB.navy, .06, -1.4], mid: [RGB.cream, RGB.navy, .92, -.95] }[tone];
  const sa = Math.sin(angle), ca = Math.cos(angle), K = R * 1.5 / 255;
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = (y * w + x) * 4; if (!M[i + 3]) continue;
    const gx = (H[i + 11] - H[i - 5]) * K, gy = (H[i + w * 8 + 3] - H[i - w * 8 + 3]) * K;
    const l = (-gx * L[0] - gy * L[1] + L[2]) / Math.hypot(gx, gy, 1), v = H[i + 3] / 255;
    const wob = Math.sin((x * ca - y * sa) * .045) * .25 + hrnd(x >> 2, y >> 2) * .16;
    const ph = (x * sa + y * ca) / spacing + v * lift + wob, tri = Math.abs(ph - Math.floor(ph) - .5) * 2;
    const width = Math.max(0, Math.min(.86, gain > 0 ? (l - lo) * gain + .1 : (lo - l) * -gain + .06));
    const k = Math.max(0, Math.min(1, (width - tri) * spacing * .5 + .5));
    for (let c = 0; c < 3; c++) d[i + c] = base[c] + (ink[c] - base[c]) * k;
    d[i + 3] = M[i + 3];
  }
  oc.putImageData(img, 0, 0);
  dst.drawImage(out, bx - pad, by - pad);
  if (sw) { dst.beginPath(); path(dst); dst.strokeStyle = o.line ?? P.navy; dst.lineWidth = sw; dst.lineJoin = 'round'; dst.stroke(); }
}

// ---------- small path helpers ----------
const ell = (x, y, rx, ry, r = 0) => c => { c.moveTo(x + rx * Math.cos(r), y + rx * Math.sin(r)); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
const pts = a => c => { c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); };
const rrect = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
const bez = (p, k) => { const u = 1 - k; return [u * u * p[0] + 2 * u * k * p[2] + k * k * p[4], u * u * p[1] + 2 * u * k * p[3] + k * k * p[5]]; };
function tube(p, w0, w1) {          // tapered limb along a quadratic curve
  const a = [], b = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14, [x, y] = bez(p, k), [x2, y2] = bez(p, Math.min(1, k + .01)), [x1, y1] = bez(p, Math.max(0, k - .01));
    const n = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / n, ny = (x2 - x1) / n, r = (w0 + (w1 - w0) * k) / 2;
    a.push([x + nx * r, y + ny * r]); b.push([x - nx * r, y - ny * r]);
  }
  const cap = (end, from, r) => { const [x, y] = bez(p, end), [x0, y0] = bez(p, from), d = Math.atan2(y - y0, x - x0); return Array.from({ length: 7 }, (_, i) => [x + Math.cos(d + Math.PI / 2 - Math.PI * i / 6) * r, y + Math.sin(d + Math.PI / 2 - Math.PI * i / 6) * r]); };
  const poly = a.concat(cap(1, .98, w1 / 2), b.reverse(), cap(0, .02, w0 / 2)).flat();
  const xs = poly.filter((_, i) => !(i % 2)), ys = poly.filter((_, i) => i % 2);
  return { path: pts(poly), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)] };
}
function stroke(c, a, w, col = P.navy) { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function curve(c, a, w, col = P.navy) { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[2], a[3], a[4], a[5]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function disc(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function word(c, s, x, y, size, col = P.navy, font = 'Anton', align = 'center') { c.font = `${size}px ${font}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }

// a cream paper rim with a hard navy drop shadow, like a cut-out print
function rim(src, pad = 16, shadow = P.navy) {
  const w = src.width + pad * 2 + 24, h = src.height + pad * 2 + 24, sil = col => {
    const s = canvas(src.width, src.height), c = s.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, s.width, s.height); return s; };
  const out = canvas(w, h), c = out.getContext('2d');
  for (const [col, dx, dy] of [[shadow, 16, 20], [P.cream, 0, 0]]) { const s = sil(col); for (let i = 0; i < 20; i++) c.drawImage(s, pad + dx + Math.cos(i / 20 * 6.283) * pad, pad + dy + Math.sin(i / 20 * 6.283) * pad); }
  c.drawImage(src, pad, pad);
  return out;
}

// ---------- figures ----------
// Canvas 640 x 900, feet at (320, 860). Hands are given relative to the feet.
function figure(o) {
  const cv = canvas(640, 900), c = cv.getContext('2d');
  c.translate(320, 860);
  const e = (path, box, more) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.translate(320, 860); engraveAt(c, path, box, more); c.restore(); };
  function engraveAt(ctx, path, box, more) {          // engrave() works in canvas pixels
    const shifted = k => { k.save(); k.translate(320, 860); path(k); k.restore(); };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    engrave(ctx, shifted, { ...more, box: [box[0] + 320, box[1] + 860, box[2], box[3]] });
  }
  const coat = o.coat, stance = o.stance ?? 62, face = o.face ?? 'flat';
  const hl = o.handL ?? [-150, -280], hr = o.handR ?? [150, -280];
  const limb = (p, w0, w1, more) => { const t = tube(p, w0, w1); e(t.path, t.box, more); };
  // legs and shoes
  if (!o.noLegs) for (const s of [-1, 1]) {
    limb([s * 40, -330, s * (30 + stance * .5), -180, s * stance, -34], 82, 46, { tone: 'dark', angle: s * .9, spacing: 11, sw: 5 });
    e(ell(s * stance + s * 20, -24, 52, 24), [s * stance + s * 20 - 52, -48, 104, 48], { tone: 'dark', angle: 0, spacing: 8 });
  }
  const arm = s => {
    const [hx, hy] = s < 0 ? hl : hr, sx = s * 92, sy = -545, mx = (sx + hx) / 2 + s * 62, my = Math.max(sy, hy) * .5 + Math.min(sy, hy) * .5 + 70;
    limb([sx, sy, mx, my, hx, hy], 72, 42, { tone: coat, angle: s * .5 + 1.2, spacing: 10 });
    const a = Math.atan2(hy - my, hx - mx);
    e(ell(hx + Math.cos(a) * 16, hy + Math.sin(a) * 16, 34, 27, a), [hx - 40, hy - 40, 80, 80], { tone: 'skin', angle: a, spacing: 8, sw: 4.5 });
    for (const k of [-1, 0, 1]) curve(c, [hx + Math.cos(a) * 26 - Math.sin(a) * k * 11, hy + Math.sin(a) * 26 + Math.cos(a) * k * 11, hx + Math.cos(a) * 38 - Math.sin(a) * k * 12, hy + Math.sin(a) * 38 + Math.cos(a) * k * 12, hx + Math.cos(a) * 46 - Math.sin(a) * k * 10, hy + Math.sin(a) * 46 + Math.cos(a) * k * 10], 3);
  };
  // coat
  const torso = k => { k.moveTo(-48, -590); k.bezierCurveTo(-118, -578, -122, -520, -108, -440); k.quadraticCurveTo(-92, -380, -104, -292); k.quadraticCurveTo(0, -270, 104, -292); k.quadraticCurveTo(92, -380, 108, -440); k.bezierCurveTo(122, -520, 118, -578, 48, -590); k.closePath(); };
  e(torso, [-124, -594, 248, 320], { tone: coat, angle: 1.45, spacing: 11, round: 34 });
  if (o.kind === 'cardigan') { e(pts([-38, -590, 0, -470, 38, -590]), [-38, -590, 76, 120], { tone: 'light', angle: 1.2, spacing: 8, sw: 4 }); stroke(c, [0, -470, 0, -284], 5); for (let i = 0; i < 3; i++) disc(c, 16, -440 + i * 48, 9, P.navy); }
  else if (o.kind === 'waistcoat') { e(pts([-44, -590, 0, -460, 44, -590]), [-44, -590, 88, 130], { tone: 'light', angle: 0, spacing: 8, sw: 4 }); e(pts([-76, -560, -6, -440, -12, -296, -96, -300]), [-96, -560, 90, 264], { tone: 'red', angle: .7, spacing: 9 }); e(pts([76, -560, 6, -440, 12, -296, 96, -300]), [6, -560, 90, 264], { tone: 'red', angle: -.7, spacing: 9 }); for (let i = 0; i < 4; i++) disc(c, 0, -420 + i * 34, 8, P.cream); }
  else { curve(c, [-42, -588, -30, -520, 4, -470], 7, coat === 'dark' ? P.cream : P.navy); curve(c, [42, -588, 30, -520, -4, -470], 7, coat === 'dark' ? P.cream : P.navy); stroke(c, [0, -470, 4, -288], 4, coat === 'dark' ? P.cream : P.navy); for (let i = 0; i < 3; i++) disc(c, 20, -440 + i * 52, 8, coat === 'dark' ? P.cream : P.navy); }
  if (o.kind === 'lanyard') { stroke(c, [-40, -585, 0, -450, 40, -585], 11); e(rrect(-38, -458, 76, 92, 8), [-38, -458, 76, 92], { tone: 'light', spacing: 9, sw: 5 }); disc(c, 0, -428, 15, P.navy); stroke(c, [-22, -394, 22, -394], 6); }
  // neck and head
  e(rrect(-28, -624, 56, 50, 10), [-28, -624, 56, 50], { tone: 'skin', angle: 0, spacing: 6, sw: 4 });
  const hx = o.headX ?? 0, hy = o.headY ?? -690, H2 = o.hair;
  if (H2 === 'long') e(ell(hx, hy + 30, 100, 124), [hx - 100, hy - 94, 200, 248], { tone: 'dark', angle: 1.5, spacing: 10 });
  if (H2 === 'bun') e(ell(hx, hy - 90, 42, 38), [hx - 42, hy - 128, 84, 76], { tone: 'dark', angle: .8, spacing: 8 });
  e(ell(hx, hy, 76, 86), [hx - 76, hy - 86, 152, 172], { tone: 'skin', angle: -.75, spacing: 8, round: 24 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stroke(c, [hx + s * (42 + i * 3), hy + 22 + i * 9, hx + s * (58 - i), hy + 16 + i * 9], 2.5);
  const cap = k => { k.moveTo(hx - 78, hy - 4); k.bezierCurveTo(hx - 90, hy - 74, hx - 40, hy - 108, hx + 8, hy - 100); k.bezierCurveTo(hx + 70, hy - 96, hx + 92, hy - 56, hx + 76, hy - 2); k.quadraticCurveTo(hx + 62, hy - 50, hx + 24, hy - 58); k.quadraticCurveTo(hx - 24, hy - 38, hx - 62, hy - 48); k.quadraticCurveTo(hx - 72, hy - 30, hx - 78, hy - 4); };
  if (H2 !== 'curly') e(cap, [hx - 90, hy - 108, 182, 108], { tone: 'dark', angle: -.5, spacing: 9 });
  else for (let i = 0; i < 9; i++) { const a = Math.PI * (.98 + i * .13), x = hx + Math.cos(a) * 72, y = hy + Math.sin(a) * 76; e(ell(x, y, 33, 31), [x - 33, y - 31, 66, 62], { tone: 'dark', angle: i * .8, spacing: 7, sw: 4 }); }
  // face, cut with a knife
  const lx = (o.look ?? 0) * 10 + hx;
  for (const s of [-1, 1]) {
    const x = lx + s * 29, y = hy - 4;
    if (face === 'sleep') curve(c, [x - 17, y, x, y + 13, x + 17, y], 6);
    else { const r = face === 'shock' ? 16 : 10; c.beginPath(); ell(x, y, 18, r)(c); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.navy; c.lineWidth = 4.5; c.stroke(); disc(c, x + (o.look ?? 0) * 5, y + 1, face === 'shock' ? 6 : 7.5, P.navy); if (face === 'flat') stroke(c, [x - 19, y - 8, x + 19, y - 8], 8); }
    if (face === 'grin') curve(c, [x - 19, y - 24, x, y - 40, x + 19, y - 26], 8);
    else if (face === 'shock') curve(c, [x - 19, y - 32, x, y - 46, x + 19, y - 32], 8);
    else stroke(c, [x - 20, y - 24 + (face === 'smug' && s > 0 ? -12 : 0), x + 20, y - 24 + (face === 'smug' && s > 0 ? -18 : 0)], 8);
  }
  stroke(c, [lx + 1, hy - 2, lx + 14, hy + 28, lx - 5, hy + 32], 6);
  const my = hy + 52;
  if (face === 'grin') { c.beginPath(); c.moveTo(lx - 32, my - 8); c.quadraticCurveTo(lx, my + 46, lx + 32, my - 8); c.closePath(); c.fillStyle = P.navy; c.fill(); stroke(c, [lx - 22, my - 3, lx + 22, my - 3], 8, P.cream); }
  else if (face === 'shock' || face === 'sleep') { c.beginPath(); ell(lx, my + 6, face === 'sleep' ? 9 : 14, face === 'sleep' ? 11 : 20)(c); c.fillStyle = P.navy; c.fill(); }
  else if (face === 'smug') curve(c, [lx - 22, my + 4, lx + 6, my + 14, lx + 28, my - 10], 6);
  else stroke(c, [lx - 24, my + 4, lx + 24, my + 4], 8);
  if (o.moustache) e(pts([lx, my - 18, lx + 22, my - 22, lx + 56, my - 4, lx + 74, my - 22, lx + 66, my + 14, lx + 30, my + 8, lx, my - 6, lx - 30, my + 8, lx - 66, my + 14, lx - 74, my - 22, lx - 56, my - 4, lx - 22, my - 22]), [lx - 74, my - 22, 148, 36], { tone: 'dark', angle: .3, spacing: 7, sw: 3 });
  if (o.glasses) { for (const s of [-1, 1]) { c.beginPath(); ell(lx + s * 30, hy - 3, 26, 22)(c); c.strokeStyle = P.navy; c.lineWidth = 6; c.stroke(); } stroke(c, [lx - 5, hy - 6, lx + 5, hy - 6], 5); }
  arm(-1); arm(1);
  return cv;
}

// ---------- props ----------
const paperc = (w, h, draw) => { const cv = canvas(w, h); draw(cv.getContext('2d')); return cv; };
const PROPS = {
  bubble: (tone = 'light') => paperc(300, 190, c => { engrave(c, k => { k.roundRect(10, 10, 280, 130, 44); k.moveTo(60, 138); k.lineTo(30, 180); k.lineTo(112, 138); }, { box: [10, 10, 280, 170], tone, angle: .35, spacing: 10, round: 24, sw: 0 }); c.beginPath(); c.roundRect(10, 10, 280, 130, 44); c.strokeStyle = P.navy; c.lineWidth = 6; c.stroke(); for (const [y, x] of [[56, 220], [92, 170]]) stroke(c, [56, y, x, y], 14, tone === 'light' ? P.navy : P.cream); }),
  gauge: () => paperc(300, 300, c => { engrave(c, ell(150, 150, 136, 136), { box: [14, 14, 272, 272], tone: 'dark', angle: .8, spacing: 10, round: 30 }); engrave(c, ell(150, 150, 102, 102), { box: [48, 48, 204, 204], tone: 'light', spacing: 10, round: 8 }); for (let i = 0; i <= 10; i++) { const a = Math.PI * (.8 + i * .14); stroke(c, [150 + Math.cos(a) * 72, 150 + Math.sin(a) * 72, 150 + Math.cos(a) * 92, 150 + Math.sin(a) * 92], 6); } }),
  post: () => paperc(90, 520, c => engrave(c, rrect(10, 10, 70, 500, 14), { box: [10, 10, 70, 500], tone: 'dark', angle: 1.55, spacing: 10 })),
  plate: (label, tone = 'light', w = 420, h = 170, size = 76) => paperc(w, h, c => { engrave(c, rrect(8, 8, w - 16, h - 16, 26), { box: [8, 8, w - 16, h - 16], tone, angle: .5, spacing: 11, sw: 7 }); c.fillStyle = tone === 'dark' ? P.navy : tone === 'red' ? P.red : P.cream; c.fillRect(30, 34, w - 60, h - 68); c.strokeStyle = tone === 'light' ? P.navy : P.cream; c.lineWidth = 4; c.strokeRect(30, 34, w - 60, h - 68); word(c, label, w / 2, h / 2 + 3, size, tone === 'light' ? P.navy : P.cream); }),
  clipboard: () => paperc(300, 380, c => { engrave(c, rrect(10, 30, 280, 340, 20), { box: [10, 30, 280, 340], tone: 'dark', angle: .6 }); engrave(c, rrect(36, 66, 228, 280, 6), { box: [36, 66, 228, 280], tone: 'light', angle: .1, spacing: 12, round: 6 }); for (let i = 0; i < 7; i++) stroke(c, [64, 108 + i * 34, 236 - (i % 3) * 36, 108 + i * 34], 8); engrave(c, rrect(90, 8, 120, 56, 14), { box: [90, 8, 120, 56], tone: 'red', angle: 0, spacing: 8 }); }),
  phone: (lit = 1) => paperc(380, 720, c => { engrave(c, rrect(10, 10, 360, 700, 62), { box: [10, 10, 360, 700], tone: 'dark', angle: 1.0, spacing: 11, round: 22 }); c.beginPath(); c.roundRect(40, 58, 300, 604, 34); c.fillStyle = lit ? P.cream : P.navy; c.fill(); c.strokeStyle = P.cream; c.lineWidth = 5; c.stroke(); if (lit) for (let i = 0; i < 40; i++) stroke(c, [44, 70 + i * 15, 44 + 40 * Math.sin(i) * .3 + 14, 70 + i * 15], 3); stroke(c, [150, 34, 230, 34], 8, P.cream); }),
  calendar: () => paperc(800, 660, c => { engrave(c, rrect(10, 30, 780, 620, 36), { box: [10, 30, 780, 620], tone: 'light', angle: .3, spacing: 13, round: 40, sw: 8 }); engrave(c, rrect(10, 30, 780, 160, 36), { box: [10, 30, 780, 160], tone: 'red', angle: .9, spacing: 12, sw: 8 }); word(c, 'CALENDAR', 400, 114, 100, P.cream); for (const x of [180, 620]) engrave(c, rrect(x - 18, 4, 36, 80, 16), { box: [x - 18, 4, 36, 80], tone: 'dark', spacing: 8 }); c.fillStyle = P.cream; c.fillRect(90, 222, 620, 196); c.strokeStyle = P.navy; c.lineWidth = 5; c.strokeRect(90, 222, 620, 196); word(c, '60 MIN', 400, 324, 168); engrave(c, rrect(80, 440, 640, 160, 16), { box: [80, 440, 640, 160], tone: 'dark', angle: -.5, spacing: 11 }); c.fillStyle = P.navy; c.fillRect(116, 472, 568, 96); word(c, 'Re: the chat', 400, 524, 76, P.cream); }),
  medal: (mono = false) => paperc(420, 640, c => { engrave(c, pts([50, 10, 160, 10, 250, 290, 150, 300]), { box: [50, 10, 200, 290], tone: mono ? 'dark' : 'red', angle: 1.2 }); engrave(c, pts([370, 10, 260, 10, 170, 290, 270, 300]), { box: [170, 10, 200, 290], tone: 'dark', angle: -1.2 }); engrave(c, ell(210, 430, 190, 190), { box: [20, 240, 380, 380], tone: 'light', angle: .8, spacing: 12, round: 46, sw: 9 }); engrave(c, ell(210, 430, 128, 128), { box: [82, 302, 256, 256], tone: 'light', angle: -.6, spacing: 9, round: 18, sw: 7 }); word(c, '1', 210, 436, 190); }),
  bell: (mono = false) => paperc(520, 620, c => { const body = k => { k.moveTo(260, 70); k.bezierCurveTo(140, 80, 120, 200, 112, 320); k.quadraticCurveTo(100, 440, 30, 500); k.quadraticCurveTo(260, 540, 490, 500); k.quadraticCurveTo(420, 440, 408, 320); k.bezierCurveTo(400, 200, 380, 80, 260, 70); }; engrave(c, ell(260, 545, 56, 56), { box: [204, 489, 112, 112], tone: 'dark', spacing: 9 }); engrave(c, body, { box: [30, 70, 460, 460], tone: 'light', angle: 1.35, spacing: 14, round: 56, sw: 9 }); engrave(c, ell(260, 62, 40, 36), { box: [220, 26, 80, 72], tone: 'dark', spacing: 8 }); }),
  thumb: (tone = 'light') => paperc(300, 300, c => { engrave(c, rrect(10, 140, 70, 140, 14), { box: [10, 140, 70, 140], tone: 'dark', angle: 0, spacing: 9 }); const hand = k => { k.moveTo(80, 150); k.quadraticCurveTo(130, 130, 150, 40); k.quadraticCurveTo(160, 0, 198, 22); k.quadraticCurveTo(216, 50, 190, 130); k.lineTo(262, 134); k.quadraticCurveTo(296, 160, 266, 180); k.quadraticCurveTo(292, 204, 258, 222); k.quadraticCurveTo(280, 246, 244, 262); k.quadraticCurveTo(250, 290, 200, 284); k.lineTo(80, 268); k.closePath(); }; engrave(c, hand, { box: [80, 8, 214, 282], tone, angle: .7, spacing: 10, sw: 7 }); for (const y of [180, 222, 260]) curve(c, [180, y, 220, y + 6, 262, y - 2], 6); }),
  finger: () => paperc(180, 620, c => { engrave(c, rrect(20, 10, 140, 600, 70), { box: [20, 10, 140, 600], tone: 'light', angle: .25, spacing: 10, round: 30, sw: 7 }); curve(c, [56, 52, 90, 26, 124, 52], 6); curve(c, [56, 52, 90, 140, 124, 52], 6); curve(c, [40, 270, 90, 296, 140, 270], 6); }),
  envelope: (tone = 'light') => paperc(260, 180, c => { engrave(c, rrect(8, 8, 244, 164, 14), { box: [8, 8, 244, 164], tone, angle: .5, spacing: 9, sw: 7 }); stroke(c, [14, 18, 130, 108, 246, 18], 8, tone === 'dark' ? P.cream : P.navy); stroke(c, [14, 164, 96, 82], 5, tone === 'dark' ? P.cream : P.navy); stroke(c, [246, 164, 164, 82], 5, tone === 'dark' ? P.cream : P.navy); }),
  qmark: (col = 'light') => paperc(220, 320, c => { const q = tube([44, 100, 60, -10, 160, 56], 46, 58), q2 = tube([160, 56, 204, 130, 112, 224], 58, 34); for (const t of [q, q2]) engrave(c, t.path, { box: t.box, tone: col, angle: .7, spacing: 8, sw: 4 }); engrave(c, ell(112, 280, 30, 30), { box: [82, 250, 60, 60], tone: col, spacing: 8, sw: 4 }); }),
  pillow: () => paperc(720, 340, c => engrave(c, rrect(10, 10, 700, 320, 120), { box: [10, 10, 700, 320], tone: 'light', angle: .25, spacing: 13, round: 60, sw: 8 })),
  headboard: () => paperc(900, 420, c => { engrave(c, rrect(10, 10, 880, 400, 120), { box: [10, 10, 880, 400], tone: 'dark', angle: 1.55, spacing: 14, sw: 8, line: P.cream }); }),
  blanket: () => paperc(940, 560, c => { const b = k => { k.moveTo(20, 80); k.quadraticCurveTo(250, 20, 420, 70); k.quadraticCurveTo(480, 100, 540, 60); k.quadraticCurveTo(720, 20, 920, 80); k.lineTo(930, 550); k.lineTo(10, 550); k.closePath(); }; engrave(c, b, { box: [10, 20, 920, 530], tone: 'red', angle: .35, spacing: 16, round: 40, sw: 8 }); curve(c, [30, 170, 470, 210, 915, 165], 14, P.cream); }),
  moon: () => paperc(240, 240, c => { const m = k => { k.arc(120, 120, 104, .35, Math.PI * 2 - 1.25); k.bezierCurveTo(70, 70, 90, 170, 218, 156); k.closePath(); }; engrave(c, m, { box: [16, 16, 208, 208], tone: 'light', angle: .9, spacing: 9 }); }),
  stampbox: (label, w = 900) => paperc(w, 300, c => { c.fillStyle = P.cream; c.fillRect(14, 24, w - 28, 252); c.strokeStyle = P.red; c.lineWidth = 18; c.strokeRect(24, 34, w - 48, 232); c.lineWidth = 5; c.strokeRect(46, 56, w - 92, 188); word(c, label, w / 2, 154, label.length > 11 ? 122 : 144, P.red); c.globalCompositeOperation = 'destination-out'; const r = seeded(91); for (let i = 0; i < 1500; i++) disc(c, r() * w, r() * 300, r() * r() * 5, '#000'); }),
  wood: (w = 880, h = 90) => paperc(w, h, c => engrave(c, rrect(8, 8, w - 16, h - 16, 14), { box: [8, 8, w - 16, h - 16], tone: 'dark', angle: .04, spacing: 10, sw: 6 })),
};
function avatarArt(i) {
  const f = figure({ ...CAST[i], face: 'flat', noLegs: true, handL: [-110, -300], handR: [110, -300] });
  return paperc(260, 260, c => { c.save(); c.beginPath(); c.arc(130, 130, 118, 0, 7); c.clip(); c.fillStyle = i % 2 ? P.cream : P.red; c.fillRect(0, 0, 260, 260); c.drawImage(f, 130 - 320 * .9, 140 - (860 - 660) * .9, 640 * .9, 900 * .9); c.restore(); c.beginPath(); c.arc(130, 130, 118, 0, 7); c.strokeStyle = P.navy; c.lineWidth = 10; c.stroke(); });
}

// ---------- the sea: rows of curling woodcut waves, seamless every 360 px ----------
function seaArt() {
  const W0 = 1800, H0 = 560, cv = canvas(W0, H0), c = cv.getContext('2d');
  for (let row = 0; row < 4; row++) {
    const y = 110 + row * 110, off = row % 2 ? 180 : 0, navy = row % 2 === 0 ? P.navy : '#22376A';
    for (let x = -360 + off; x < W0; x += 360) {
      const body = () => { c.beginPath(); c.moveTo(x, y + 60); c.bezierCurveTo(x + 90, y + 40, x + 130, y - 92, x + 236, y - 90); c.bezierCurveTo(x + 320, y - 86, x + 322, y - 6, x + 262, y - 2); c.bezierCurveTo(x + 232, y - 2, x + 230, y - 40, x + 256, y - 42); c.bezierCurveTo(x + 232, y - 62, x + 196, y - 38, x + 210, y - 4); c.bezierCurveTo(x + 234, y + 42, x + 310, y + 46, x + 360, y + 60); c.lineTo(x + 360, y + 200); c.lineTo(x, y + 200); c.closePath(); };
      body(); c.fillStyle = navy; c.fill(); c.save(); body(); c.clip();
      for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(x - 10, y + 56 + k * 17); c.bezierCurveTo(x + 100, y + 36 + k * 17, x + 120 + k * 5, y - 78 + k * 19, x + 236, y - 74 + k * 18); c.bezierCurveTo(x + 300 - k * 6, y - 66 + k * 18, x + 280, y + 30 + k * 14, x + 372, y + 62 + k * 17); c.strokeStyle = P.cream; c.lineWidth = Math.max(1.5, 7 - k * .7); c.stroke(); }
      c.restore();
      c.beginPath(); c.moveTo(x + 112, y - 30); c.bezierCurveTo(x + 150, y - 96, x + 200, y - 100, x + 250, y - 90); c.bezierCurveTo(x + 318, y - 80, x + 320, y - 24, x + 292, y - 10); c.strokeStyle = P.cream; c.lineWidth = 15; c.lineCap = 'round'; c.stroke();
      for (let k = 0; k < 14; k++) disc(c, x + 130 + k * 13 + hrnd(k, row) * 14, y - 78 - Math.sin(k / 13 * Math.PI) * 34 + hrnd(row, k) * 22, 2.5 + hrnd(k, x) * 7, P.cream);
    }
  }
  return cv;
}
function cloudArt(seed, w = 900, h = 260) {
  const cv = canvas(w, h), c = cv.getContext('2d'), img = c.createImageData(w, h), r = seeded(seed * 97 + 13);
  const blobs = Array.from({ length: 16 }, () => [w * (.12 + r() * .76), h * (.3 + r() * .4), 60 + r() * 130, 18 + r() * 34]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 0; for (const [bx, by, rx, ry] of blobs) v = Math.max(v, 1 - Math.hypot((x - bx) / rx, (y - by) / ry));
    if (v <= 0) continue;
    const n = hrnd(x >> 1, y >> 1) * .55 + hrnd((x >> 4) + seed, y >> 3) * .45;
    if (v * 1.9 > n) { const i = (y * w + x) * 4; img.data.set([...RGB.cream, 255], i); }
  }
  c.putImageData(img, 0, 0); return cv;
}
// dense newsprint, set from the episode's own words, then worn down like a tired printing plate
function newsArt(bg, ink, alpha, words, seed) {
  const cv = canvas(1080, 1920), c = cv.getContext('2d'), r = seeded(seed), W = () => words[Math.floor(r() * words.length)].replace(/[“”.,]/g, '').toUpperCase();
  c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920);
  c.globalAlpha = alpha; c.fillStyle = c.strokeStyle = ink; c.textBaseline = 'top';
  for (let x = 14; x < 1070;) {
    const cw = 150 + r() * 120;
    for (let y = 8; y < 1910;) {
      const big = r() < .1, size = big ? 44 + r() * 38 : 15 + r() * 9;
      c.font = `${size}px ${big || r() < .4 ? 'Anton' : 'Oswald'}`;
      let line = ''; while (c.measureText(line).width < cw - 14) line += W() + ' ';
      c.save(); c.beginPath(); c.rect(x, y - 4, cw - 10, size * 1.5); c.clip(); c.fillText(line, x, y); c.restore();
      y += size * (big ? 1.2 : 1.28);
      if (r() < .06) { c.fillRect(x, y + 3, cw - 14, 3); y += 14; }
    }
    c.fillRect(x + cw - 7, 0, 2, 1920); x += cw;
  }
  c.globalAlpha = 1; c.fillStyle = bg;
  for (let i = 0; i < 5200; i++) { const x = r() * 1080, y = r() * 1920; c.fillRect(x, y, 2 + r() * r() * 12, 2 + r() * r() * 30); }
  c.strokeStyle = P.navy; c.lineWidth = 26; c.strokeRect(13, 13, 1054, 1894); c.strokeStyle = P.cream; c.lineWidth = 6; c.strokeRect(31, 31, 1018, 1858);
  return cv;
}
function wearArt() {
  const cv = canvas(1080, 1920), c = cv.getContext('2d'), r = seeded(5);
  for (let i = 0; i < 2600; i++) { c.globalAlpha = .25 + r() * .45; disc(c, r() * 1080, r() * 1920, r() * r() * 3.2, i % 3 ? P.cream : P.navy); }
  return cv;
}
