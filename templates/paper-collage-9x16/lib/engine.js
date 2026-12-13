// Stage engine: immediate-mode drawing on PixiJS, colour drain, easing, characters.
const W = 1080, H = 1920, FPS = 30, TAU = Math.PI * 2;
const C = { cream: 0xF4EFE6, ink: 0x1C1B18, slate: 0x2E323B, ochre: 0xD49A42, red: 0xC84B31,
  sage: 0x6B7F6E, cobalt: 0x3D5A80, gold: 0xE9B44C, white: 0xFFFDF8, skin1: 0xE8B48C,
  skin2: 0xB97A55, skin3: 0xF2CBA8, skin4: 0x8A5A3E, brown: 0x9A6B3F, grey: 0x8D8B86 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const eases = {};
const ease = (name, k) => (eases[name] ||= gsap.parseEase(name))(clamp(k));
const seg = (t, a, d, name = 'power2.out') => ease(name, (t - a) / d);   // 0..1 progress
const pop = (t, a, d = .35) => t < a ? 0 : ease('back.out(2.2)', (t - a) / d);
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let DRAIN = 0;
function col(c) {
  if (DRAIN <= 0) return c;
  const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, l = .3 * r + .59 * g + .11 * b;
  const k = DRAIN * .88;
  const m = (v, t) => Math.round(lerp(v, clamp(t, 0, 255), k));
  return m(r, l * .9) << 16 | m(g, l * .95) << 8 | m(b, l * 1.05);
}
const mix = (a, b, k) => [16, 8, 0].reduce((o, s) => o | Math.round(lerp(a >> s & 255, b >> s & 255, k)) << s, 0);

// ---------- layers & transforms ----------
let root, list = [], gPool = [], gN = 0, cur = null, M, stack = [], tCache = new Map(), tUse = new Map();
function begin() { list = []; gN = 0; cur = null; M = new PIXI.Matrix(); stack = []; tUse = new Map(); }
function end() { root.removeChildren(); for (const o of list) root.addChild(o); }
function G() {
  if (!cur) { cur = gPool[gN] ||= new PIXI.Graphics(); gN++; cur.clear(); list.push(cur); }
  cur.setTransform(M.a, M.b, M.c, M.d, M.tx, M.ty);
  return cur;
}
function push(x = 0, y = 0, r = 0, sx = 1, sy = sx) {
  stack.push(M);
  M = M.clone().append(new PIXI.Matrix().scale(sx, sy).rotate(r).translate(x, y));
}
function popm() { M = stack.pop(); }
const K = () => Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)); // Pixi does not scale stroke widths
let CUT = null;   // { c: colour, pad: border width } while drawing a silhouette
function paint(g, o) {
  if (CUT) {
    if ((o.a ?? 1) < .5) return;
    if (o.fill !== undefined && o.fill !== null) g.fill({ color: CUT.c });
    g.stroke({ color: CUT.c, width: (o.sw ?? 0) * K() + CUT.pad, join: 'round', cap: 'round' });
    return;
  }
  if (o.fill !== undefined && o.fill !== null) g.fill({ color: col(o.fill), alpha: o.a ?? 1 });
  if (o.sw) g.stroke({ color: col(o.stroke ?? C.ink), width: o.sw * K(), alpha: o.sa ?? o.a ?? 1, join: 'round', cap: 'round' });
}
const rect = (x, y, w, h, o) => { const g = G(); o.r ? g.roundRect(x, y, w, h, Math.min(o.r, Math.abs(w) / 2, Math.abs(h) / 2)) : g.rect(x, y, w, h); paint(g, o); };
const circle = (x, y, r, o) => { const g = G(); g.circle(x, y, Math.max(r, 0)); paint(g, o); };
const oval = (x, y, rx, ry, o) => { const g = G(); g.ellipse(x, y, rx, ry); paint(g, o); };
const poly = (p, o) => { const g = G(); g.poly(p, true); paint(g, o); };
function line(p, color, width, a = 1) {
  const g = G(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  if (CUT) g.stroke({ color: CUT.c, width: width * K() + CUT.pad, join: 'round', cap: 'round' });
  else g.stroke({ color: col(color), width: width * K(), alpha: a, join: 'round', cap: 'round' });
}
function quad(x0, y0, cx, cy, x1, y1, n = 16) {
  const p = [];
  for (let i = 0; i <= n; i++) { const k = i / n, u = 1 - k; p.push(u * u * x0 + 2 * u * k * cx + k * k * x1, u * u * y0 + 2 * u * k * cy + k * k * y1); }
  return p;
}
function text(str, x, y, o = {}) {
  if (CUT) return;
  const { size = 40, font = 'Inter', weight = 700, color = C.ink, ax = .5, ay = .5, a = 1, spacing = 0, align = 'center', stroke = null, sw = 0 } = o;
  const key = [str, size, font, weight, col(color), spacing, align, stroke, sw].join('|');
  const n = tUse.get(key) || 0; tUse.set(key, n + 1);
  let t = tCache.get(key + '#' + n);
  if (!t) {
    const style = { fontFamily: font, fontSize: size, fontWeight: String(weight), fill: col(color), letterSpacing: spacing, align, padding: sw + 10 };
    if (sw) style.stroke = { color: col(stroke ?? C.ink), width: sw, join: 'round' };
    t = new PIXI.Text({ text: str, style }); tCache.set(key + '#' + n, t);
  }
  t.anchor.set(ax, ay); t.alpha = a;
  t.setFromMatrix(M.clone().append(new PIXI.Matrix().translate(x, y)));
  list.push(t); cur = null; return t;
}

// ---------- props ----------
function rope(p, w = 20) {
  line(p, C.ink, w + 8); line(p, 0xC19256, w);
  let acc = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const x0 = p[i], y0 = p[i + 1], dx = p[i + 2] - x0, dy = p[i + 3] - y0, L = Math.hypot(dx, dy);
    if (!L) continue;
    const ux = dx / L, uy = dy / L;
    for (; acc < L; acc += w * .85) {
      const x = x0 + ux * acc, y = y0 + uy * acc, h = w * .42;
      line([x - ux * h + uy * h, y - uy * h - ux * h, x + ux * h - uy * h, y + uy * h + ux * h], 0x7A5530, 3.5);
    }
    acc -= L;
  }
}
function gauge(x, y, r, v) {
  circle(x, y, r, { fill: C.gold, sw: 6 }); circle(x, y, r * .76, { fill: C.white, sw: 3 });
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (.85 + i * .1625); line([x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], C.ink, 3); }
  const a = Math.PI * (.85 + clamp(v) * 1.3);
  line([x, y, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62], C.red, 7); circle(x, y, 8, { fill: C.ink });
}
function stamp(label, x, y, t, at, o = {}) {
  if (t < at) return;
  const k = seg(t, at, .16, 'power4.in'), s = lerp(2.4, 1, k), w = o.w ?? 560, size = o.size ?? 72;
  push(x, y, o.rot ?? -.09, s);
  rect(-w / 2, -size * .85, w, size * 1.7, { fill: C.cream, a: .92 * k, sw: 9, stroke: C.red, r: 10, sa: k });
  rect(-w / 2 + 14, -size * .85 + 14, w - 28, size * 1.7 - 28, { sw: 3, stroke: C.red, r: 4, sa: k });
  text(label, 0, 2, { size, font: 'Oswald', color: C.red, spacing: 4, a: k });
  popm();
}
function confetti(t, at, x, y, n = 70, spread = 1) {
  const d = t - at; if (d < 0 || d > 1.5) return;
  const pal = [C.red, C.gold, C.cobalt, C.sage, C.ochre];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rnd(i + at) - .5) * 2.4, v = (500 + rnd(i * 3 + at) * 700) * spread;
    const px = x + Math.cos(a) * v * d * .8, py = y + Math.sin(a) * v * d + 900 * d * d;
    push(px, py, d * 9 * (rnd(i * 7) - .5) * 3, 1, Math.cos(d * 12 + i));
    rect(-9, -5, 18, 10, { fill: pal[i % 5], a: 1 - seg(d, 1.1, .4, 'none') }); popm();
  }
}
function bubble(x, y, w, h, o = {}) {
  const f = o.fill ?? C.white;
  poly(o.right ? [x + w - 46, y + h - 6, x + w - 8, y + h + 24, x + w - 16, y + h - 14] : [x + 46, y + h - 6, x + 8, y + h + 24, x + 16, y + h - 14], { fill: f, sw: 5 });
  rect(x, y, w, h, { fill: f, sw: 5, r: 26, a: o.a });
}

// ---------- characters ----------
// Feet at (x,y). Height ~430 units. hands are relative to the body origin.
function person(x, y, s, o = {}) {
  const skin = o.skin ?? C.skin1, shirt = o.shirt ?? C.cobalt, pants = o.pants ?? C.slate;
  const lean = o.lean ?? 0, sq = o.squash ?? 0, look = o.look ?? 0;
  push(x, y, 0, s * (o.flip ? -1 : 1), s);
  oval(0, 4, 95, 16, { fill: C.ink, a: .18 });
  if (!o.noLegs) for (const sd of [-1, 1]) {
    const fx = sd * (o.stance ?? 36);
    line([sd * 28 + lean * 120, -140, fx, -8], C.ink, 44 ); line([sd * 28 + lean * 120, -140, fx, -8], pants, 32 );
    oval(fx + sd * 10, -6, 30, 15, { fill: C.ink });
  }
  push(lean * 120, -140 + sq, lean);
  // torso
  poly([-56, -150, 56, -150, 72, 4, -72, 4], { fill: shirt, sw: 6 });
  poly([20, -147, 53, -147, 68, 0, 30, 0], { fill: mix(shirt, C.ink, .22) });
  if (o.kind === 'waistcoat') { poly([-52, -146, -8, -40, -14, 2, -68, 2], { fill: C.brown, sw: 4 }); poly([52, -146, 8, -40, 14, 2, 68, 2], { fill: C.brown, sw: 4 }); for (let i = 0; i < 3; i++) circle(0, -34 + i * 16, 4.5, { fill: C.gold }); }
  if (o.kind === 'cardigan') { poly([-24, -148, 0, -82, 24, -148], { fill: C.cream, sw: 4 }); line([0, -82, 0, 2], C.ink, 4); for (let i = 0; i < 3; i++) circle(9, -62 + i * 22, 4.5, { fill: C.ink }); }
  if (o.kind === 'lanyard') { line([-28, -146, 0, -66, 28, -146], C.red, 8 ); rect(-22, -70, 44, 54, { fill: C.white, sw: 4, r: 5 }); circle(0, -52, 9, { fill: C.ochre }); line([-12, -30, 12, -30], C.ink, 4 ); }
  // head
  const hy = -212 + (o.nod ?? 0);
  push(0, hy, o.tilt ?? 0);
  rect(-16, 38, 32, 32, { fill: mix(skin, C.ink, .15) });
  const hair = o.hair ?? C.ink, hs = o.hairStyle ?? 'short';
  if (hs === 'long') rect(-76, -52, 152, 130, { fill: hair, sw: 6, r: 56 });
  if (hs === 'bun') circle(0, -74, 30, { fill: hair, sw: 6 });
  circle(0, 0, 64, { fill: skin, sw: 6 });
  if (hs === 'short' || hs === 'long' || hs === 'bun') poly([-64, -6, -60, -36, -38, -58, -4, -68, 34, -62, 58, -40, 64, -6, 46, -28, 18, -40, -16, -30, -46, -30], { fill: hair, sw: 4 });
  if (hs === 'side') { poly([-64, -10, -58, -40, -30, -62, 8, -66, 46, -52, 64, -14, 40, -40, 0, -46, -30, -38], { fill: hair, sw: 4 }); }
  if (hs === 'curly') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + i * .16); circle(Math.cos(a) * 58, Math.sin(a) * 58, 24, { fill: hair, sw: 4 }); }
  // face
  const f = o.face ?? 'neutral', lx = look * 9, blink = o.blink;
  for (const sd of [-1, 1]) {
    const ex = sd * 23 + lx;
    if (f === 'sleep' || blink) line([ex - 12, -2, ex, 3, ex + 12, -2], C.ink, 5 );
    else if (f === 'flat') { oval(ex, -1, 11, 7, { fill: C.white, sw: 3 }); circle(ex + lx * .3, 0, 5, { fill: C.ink }); line([ex - 14, -9, ex + 14, -9], C.ink, 5 ); }
    else { const r = f === 'shock' ? 16 : 12; circle(ex, -4, r, { fill: C.white, sw: 3 }); circle(ex + lx * .4, -3, f === 'shock' ? 5 : 6.5, { fill: C.ink }); }
    const by = f === 'grin' ? -32 : f === 'shock' ? -36 : -24;
    const slope = f === 'smug' && sd > 0 ? -9 : f === 'grin' ? -2 : 0;
    if (f === 'grin') line([ex - 13, by + 5, ex, by - 2, ex + 13, by + 5], C.ink, 5.5 );
    else line([ex - 13, by - slope * sd * .3, ex + 13, by + slope], C.ink, 5.5 );
  }
  line([lx, 2, lx + 7, 16, lx - 2, 18], mix(skin, C.ink, .4), 4 );
  const my = 34;
  if (f === 'grin') { poly([lx - 26, my - 6, lx + 26, my - 6, lx + 18, my + 14, lx, my + 20, lx - 18, my + 14], { fill: 0x5A1F1A, sw: 4 }); rect(lx - 21, my - 5, 42, 8, { fill: C.white }); }
  else if (f === 'shock') oval(lx, my + 6, 11, 15, { fill: 0x5A1F1A, sw: 4 });
  else if (f === 'smug') line([lx - 16, my + 3, lx + 4, my + 5, lx + 20, my - 5], C.ink, 5 );
  else if (f === 'sleep') oval(lx + 4, my + 4, 7, 8, { fill: 0x5A1F1A, sw: 3 });
  else line([lx - 17, my + 3, lx + 17, my + 3], C.ink, 5 );
  if (o.moustache) poly([lx, 20, lx + 14, 17, lx + 42, 30, lx + 54, 18, lx + 46, 40, lx + 20, 38, lx, 28, lx - 20, 38, lx - 46, 40, lx - 54, 18, lx - 42, 30, lx - 14, 17], { fill: hair, sw: 3 });
  if (o.glasses) { for (const sd of [-1, 1]) rect(sd * 23 + lx - 19, -20, 38, 32, { sw: 4, r: 9 }); line([lx - 4, -6, lx + 4, -6], C.ink, 4 ); }
  popm();
  // arms
  const arm = (sd, hand) => {
    const sx = sd * 54, syy = -132, [hx, hyy] = hand;
    const mx = (sx + hx) / 2 + sd * 30, my2 = (syy + hyy) / 2 + 30;
    const p = quad(sx, syy, mx, my2, hx, hyy, 10);
    line(p, C.ink, 40 ); line(p, shirt, 28 ); circle(hx, hyy, 19, { fill: skin, sw: 5 });
  };
  arm(-1, o.handL ?? [-92, -6]); arm(1, o.handR ?? [92, -6]);
  popm(); popm();
}
const CREW = [
  { shirt: C.sage, skin: C.skin2, hairStyle: 'curly', hair: 0x2A1D17 },
  { shirt: C.red, skin: C.skin3, hairStyle: 'long', hair: 0x8A4B2A },
  { shirt: C.ochre, skin: C.skin4, hairStyle: 'short', hair: 0x14100E },
  { shirt: C.cobalt, skin: C.skin1, hairStyle: 'bun', hair: 0x3A2A1E },
  { shirt: C.brown, skin: C.skin3, hairStyle: 'side', hair: 0xC08A3E, glasses: true },
  { shirt: 0x7C5A7E, skin: C.skin2, hairStyle: 'bun', hair: 0x14100E },
  { shirt: 0x4F7C7A, skin: C.skin1, hairStyle: 'side', hair: 0x4A3628 },
  { shirt: 0xB9603F, skin: C.skin4, hairStyle: 'curly', hair: 0x1A1210 },
];
const NOTED = { shirt: C.grey, skin: C.skin3, hairStyle: 'side', hair: 0x5B4634, kind: 'cardigan', face: 'flat' };
const BOSS = { shirt: C.red, skin: C.skin1, hairStyle: 'side', hair: 0x2A1D17, kind: 'lanyard' };
const RING = { shirt: C.cream, skin: C.skin3, hairStyle: 'side', hair: 0x6B4A2E, kind: 'waistcoat', moustache: true };

function avatar(x, y, r, o) {
  circle(x, y, r, { fill: o.shirt, sw: 6 });
  push(x, y + r * .08, 0, r / 100);
  circle(0, 0, 62, { fill: o.skin, sw: 7 });
  poly([-62, -4, -56, -38, -20, -66, 26, -64, 56, -40, 62, -4, 34, -34, -30, -34], { fill: o.hair, sw: 5 });
  for (const sd of [-1, 1]) circle(sd * 22, 0, 8, { fill: C.ink });
  if (o.face === 'flat') line([-18, 30, 18, 30], C.ink, 6);
  else line([-20, 24, 0, 36, 20, 24], C.ink, 6);
  popm();
}

// a piece of cut paper: hard drop shadow, white edge, then the art
function cutout(draw, shadow = 0x8C7A5B, pad = 30) {
  push(16, 22); CUT = { c: col(shadow), pad }; draw(); popm();
  CUT = { c: col(C.white), pad }; draw();
  CUT = null; draw();
}
