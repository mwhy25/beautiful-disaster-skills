// Engraved people in the manner of the reference prints: real proportions, denim, jeans, sneakers,
// knife-cut hatching that follows the form. Replaces the earlier cartoon figure().
function gouge(c, a, w, col = P.navy) {     // tapered knife cut along a quadratic
  const [x0, y0, cx, cy, x1, y1] = a, L0 = [], R0 = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, mt = 1 - t, x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1, y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy), n = Math.hypot(tx, ty) || 1, hw = Math.sin(t * Math.PI) * w / 2;
    L0.push([x - ty / n * hw, y + tx / n * hw]); R0.unshift([x + ty / n * hw, y - tx / n * hw]);
  }
  c.beginPath(); [...L0, ...R0].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = col; c.fill();
}
function ik(ax, ay, tx, ty, a, b, bend) {
  const dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 1, dd = Math.min(a + b - .5, Math.max(Math.abs(a - b) + .5, d));
  const ux = dx / d, uy = dy / d, al = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd)))) * bend;
  return [ax + (ux * Math.cos(al) - uy * Math.sin(al)) * a, ay + (ux * Math.sin(al) + uy * Math.cos(al)) * a, ax + ux * dd, ay + uy * dd];
}
// pick the bend that throws the elbow or knee away from the body
function joint(ax, ay, tx, ty, a, b, side) {
  const p = ik(ax, ay, tx, ty, a, b, 1), q = ik(ax, ay, tx, ty, a, b, -1);
  return p[0] * side > q[0] * side ? p : q;
}

const CAST = [
  { coat: 'mid', hair: 'wavy', pants: 'mid' }, { coat: 'mid', hair: 'long', pants: 'mid', fem: 1 },
  { coat: 'dark', hair: 'crop', pants: 'mid' }, { coat: 'red', hair: 'bun', pants: 'dark', fem: 1 },
  { coat: 'mid', hair: 'curly', pants: 'dark', glasses: 1 }, { coat: 'dark', hair: 'bob', pants: 'mid', fem: 1 },
  { coat: 'red', hair: 'wavy', pants: 'mid' }, { coat: 'mid', hair: 'curly', pants: 'dark', fem: 1 },
];
const NOTEDc = { kind: 'cardigan', coat: 'light', hair: 'crop', pants: 'dark', face: 'flat' };
const BOSSc = { kind: 'blazer', coat: 'red', hair: 'wavy', pants: 'dark' };
const RINGc = { kind: 'suit', coat: 'dark', hair: 'parted', pants: 'mid', moustache: 1 };

function figure(o) {
  const ox = 350, oy = 950, cv = canvas(700, 1000), c = cv.getContext('2d');
  const T = a => a.map((v, i) => v + (i % 2 ? oy : ox));
  const E = (path, box, opt) => engrave(c, k => { k.save(); k.translate(ox, oy); path(k); k.restore(); }, { ...opt, box: [box[0] + ox, box[1] + oy, box[2], box[3]] });
  const sk = (a, w, col = P.navy) => stroke(c, T(a), w, col);
  const cu = (a, w, col = P.navy) => curve(c, T(a), w, col);
  const gg = (a, w, col = P.navy) => gouge(c, T(a), w, col);
  const dot = (x, y, r, col) => disc(c, x + ox, y + oy, r, col);
  const fillPath = (path, col, line = P.navy, lw = 4) => { c.save(); c.translate(ox, oy); c.beginPath(); path(c); c.fillStyle = col; c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } c.restore(); };
  const limb = (x0, y0, x1, y1, w0, w1, tone, opt = {}) => {
    const t = tube([x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, x1, y1], w0, w1);
    E(t.path, t.box, { tone, angle: -Math.atan2(y1 - y0, x1 - x0) + (opt.across ? Math.PI / 2 : 0), spacing: 7, round: 12, sw: 4.5, ...opt });
  };
  const ink = tone => tone === 'dark' || tone === 'red' ? P.cream : P.navy;   // colour for seams cut into a tone
  const kind = o.kind ?? 'denim', coat = o.coat ?? 'mid', pants = o.pants ?? 'mid', face = o.face ?? 'flat', fem = !!o.fem;
  const look = o.look ?? 0, sw0 = fem ? 82 : 92;
  const hand = (h, d) => [(h?.[0] ?? d[0]) * 1.08, (h?.[1] ?? d[1]) * 1.19];
  const hl = hand(o.handL, [-118, -276]), hr = hand(o.handR, [118, -276]);
  const stance = (o.stance ?? 58);
  const hx = (o.headX ?? 0) * 1.1, hy = (o.headY ?? -690) * 1.1 + (o.headY ? 0 : -1);
  const HX = hx, HY = -760 + (o.headY ? (o.headY + 690) * 1.1 : 0);

  // ---- hair behind the head ----
  if (o.hair === 'long') E(k => { k.moveTo(HX - 46, HY - 30); k.bezierCurveTo(HX - 66, HY + 40, HX - 70, HY + 110, HX - 30, HY + 128); k.quadraticCurveTo(HX + 10, HY + 96, HX + 40, HY + 60); k.bezierCurveTo(HX + 90, HY + 60, HX + 130, HY + 30, HX + 150, HY - 4); k.bezierCurveTo(HX + 110, HY - 6, HX + 96, HY - 40, HX + 48, HY - 40); k.closePath(); }, [HX - 72, HY - 42, 224, 172], { tone: 'dark', angle: .5, spacing: 7, round: 16 });
  if (o.hair === 'bun') E(ell(HX + 6, HY - 66, 30, 26), [HX - 24, HY - 92, 60, 52], { tone: 'dark', angle: .9, spacing: 6 });
  if (o.hair === 'bob') E(k => { k.moveTo(HX - 50, HY - 30); k.quadraticCurveTo(HX - 62, HY + 40, HX - 46, HY + 64); k.lineTo(HX + 46, HY + 64); k.quadraticCurveTo(HX + 62, HY + 40, HX + 50, HY - 30); k.closePath(); }, [HX - 62, HY - 30, 124, 94], { tone: 'dark', angle: 1.5, spacing: 6 });

  // ---- legs ----
  if (!o.noLegs) {
    // seat of the trousers
    E(k => { k.moveTo(-84, -432); k.lineTo(84, -432); k.lineTo(90, -350); k.quadraticCurveTo(0, -318, -90, -350); k.closePath(); }, [-90, -432, 180, 114], { tone: pants, angle: 1.57, spacing: 7, round: 20 });
    for (const s of [-1, 1]) {
      const hipx = s * 44, hipy = -372, ax = s * stance * 1.05, ay = -52;
      const [kx, ky, ex, ey] = joint(hipx, hipy, ax, ay, 166, 162, s);
      limb(hipx, hipy, kx, ky, 80, 64, pants, { round: 18 });
      limb(kx, ky, ex, ey, 64, 54, pants, { round: 16 });
      // creases at the knee and the stacked hem, like the reference jeans
      for (let i = 0; i < 3; i++) gg([kx - 24, ky - 14 + i * 12, kx, ky - 4 + i * 12, kx + 22, ky - 16 + i * 12], 4, ink(pants));
      gg([ex - 22, ey - 60, ex - 4, ey - 54, ex + 18, ey - 64], 3.5, ink(pants));
      if (kind === 'denim') {   // rolled cuff
        const a = Math.atan2(ey - ky, ex - kx) - Math.PI / 2;
        E(k => { k.save(); k.translate(ex, ey - 8); k.rotate(a); k.rect(-31, -14, 62, 26); k.restore(); }, [ex - 36, ey - 30, 72, 44], { tone: pants === 'dark' ? 'mid' : 'light', angle: 0, spacing: 6, round: 6, sw: 4 });
        sk([ex - 28, ey - 2, ex + 28, ey - 2], 2.5);
      }
      // shoe
      const sx = ex + s * 10, sy = ey + 22, toe = s;
      const shoe = k => { k.moveTo(sx - 30, sy - 22); k.quadraticCurveTo(sx - 4, sy - 34, sx + 26, sy - 24); k.quadraticCurveTo(sx + 40 * (toe > 0 ? 1.4 : 1), sy - 6, sx + 36 + toe * 12, sy + 14); k.lineTo(sx - 36 + toe * 12, sy + 16); k.quadraticCurveTo(sx - 46, sy, sx - 30, sy - 22); k.closePath(); };
      E(shoe, [sx - 48, sy - 36, 108, 54], { tone: kind === 'denim' ? 'dark' : 'dark', angle: .2, spacing: 6, round: 8, sw: 4.5 });
      sk([sx - 38 + toe * 12, sy + 12, sx + 38 + toe * 12, sy + 10], 7, P.cream);
      sk([sx - 40 + toe * 12, sy + 18, sx + 40 + toe * 12, sy + 16], 4);
      if (kind === 'denim') { for (let i = 0; i < 3; i++) sk([sx - 10 + i * 4, sy - 24 + i * 8, sx + 12 + i * 4, sy - 18 + i * 8], 3, P.cream); cu([sx + 18, sy - 6, sx + 32, sy - 2, sx + 36 + toe * 8, sy + 8], 4, P.cream); }
      else gg([sx - 20, sy - 16, sx, sy - 24, sx + 22, sy - 16], 5, P.cream);
    }
  }

  // ---- torso ----
  const W = sw0, hemY = kind === 'suit' || kind === 'blazer' ? -360 : -392;
  // shirt / tee / waistcoat in the open front
  const inner = kind === 'suit' ? 'red' : kind === 'cardigan' ? 'mid' : 'light';
  E(k => { k.moveTo(-42, -676); k.lineTo(42, -676); k.lineTo(36, -400); k.lineTo(-36, -400); k.closePath(); }, [-42, -676, 84, 276], { tone: inner, angle: 1.57, spacing: 7, round: 22, sw: 0 });
  if (kind === 'denim') { cu([-30, -676, 0, -650, 30, -676], 4); sk([-36, -402, 36, -402], 4); }
  if (kind === 'suit') { for (let i = 0; i < 5; i++) dot(0, -600 + i * 40, 5.5, P.cream); cu([-30, -470, 10, -440, 34, -476], 3, P.cream); }
  if (kind === 'blazer') { E(pts([-10, -662, 10, -662, 16, -480, 0, -456, -16, -480]), [-16, -662, 32, 206], { tone: 'dark', angle: .3, spacing: 6, sw: 3 }); }
  if (kind === 'cardigan') cu([-24, -672, 0, -650, 24, -672], 5, P.cream);
  // jacket panels
  for (const s of [-1, 1]) {
    const panel = k => {
      k.moveTo(s * 36, -680); k.lineTo(s * W, -662); k.bezierCurveTo(s * (W + 12), -620, s * (W + 6), -560, s * (W + 2), -530);
      k.quadraticCurveTo(s * (W - 6), -460, s * (W + 8), hemY); k.lineTo(s * 20, hemY); k.lineTo(s * 24, -540);
      k.lineTo(s * (kind === 'blazer' || kind === 'suit' ? 24 : 40), kind === 'blazer' || kind === 'suit' ? -560 : -600); k.closePath();
    };
    E(panel, s < 0 ? [-W - 14, -682, W + 14, 682 + hemY] : [0, -682, W + 14, 682 + hemY], { tone: coat, angle: Math.PI / 2 + s * .22, spacing: 7, round: 28 });
    if (kind === 'denim') {
      // chest pocket with flap and button, seams, waistband
      const px = s * 60;
      E(k => { k.moveTo(px - 24, -598); k.lineTo(px + 24, -598); k.lineTo(px + 24, -578); k.lineTo(px, -568); k.lineTo(px - 24, -578); k.closePath(); }, [px - 24, -598, 48, 30], { tone: coat === 'dark' ? 'dark' : 'light', angle: 0, spacing: 5, sw: 3.5 });
      sk([px - 22, -566, px - 22, -530, px + 22, -530, px + 22, -566], 2.5, ink(coat));
      dot(px, -576, 4, ink(coat === 'dark' ? 'light' : 'dark'));
      sk([s * 34, -620, s * 36, -545], 2.5, ink(coat)); sk([px + s * 30, -540, px + s * 34, -430], 2.5, ink(coat));
      sk([s * 22, -424, s * (W + 6), -424], 3.5, ink(coat));
      for (let i = 0; i < 4; i++) dot(s * 30, -520 + i * 34, 4.5, ink(coat === 'dark' ? 'light' : 'dark'));
      // collar
      E(k => { k.moveTo(s * 34, -684); k.lineTo(s * 74, -664); k.lineTo(s * 46, -612); k.closePath(); }, s < 0 ? [-74, -684, 40, 72] : [34, -684, 40, 72], { tone: coat, angle: .8 * s, spacing: 6, round: 6, sw: 4 });
    } else if (kind === 'blazer' || kind === 'suit') {
      E(k => { k.moveTo(s * 32, -684); k.lineTo(s * 70, -660); k.lineTo(s * 52, -610); k.lineTo(s * 66, -600); k.lineTo(s * 26, -540); k.closePath(); }, s < 0 ? [-70, -684, 44, 144] : [26, -684, 44, 144], { tone: coat, angle: 1.1 * s, spacing: 6, round: 8, sw: 4 });
      sk([s * 50, -470, s * 84, -474], 3, ink(coat));
    } else if (kind === 'cardigan') {
      for (let i = 0; i < 7; i++) sk([s * (30 + i * 9), -640 + i * 6, s * (30 + i * 9), hemY + 6], 1.6, P.navy);
      for (let i = 0; i < 5; i++) dot(s * 28, -560 + i * 34, 5, P.navy);
      sk([s * 20, hemY + 16, s * (W + 6), hemY + 16], 3);
    }
  }
  if (kind === 'blazer') { sk([-26, -676, 0, -560, 26, -676], 5); E(rrect(32, -560, 48, 60, 6), [32, -560, 48, 60], { tone: 'light', spacing: 6, sw: 4 }); sk([0, -560, 56, -560], 4); dot(56, -540, 9, P.navy); sk([44, -516, 68, -516], 3); }
  if (kind === 'suit') { fillPath(k => { k.moveTo(-24, -690); k.lineTo(0, -680); k.lineTo(24, -690); k.lineTo(24, -666); k.lineTo(0, -676); k.lineTo(-24, -666); k.closePath(); }, P.navy, null); }

  // ---- neck and head ----
  E(rrect(-21, -716, 42, 48, 12), [-21, -716, 42, 48], { tone: 'skin', angle: 0, spacing: 6, round: 8, sw: 4 });
  gg([-20, -700, 0, -690, 20, -702], 7);
  for (const s of [-1, 1]) E(ell(HX + s * 44, HY + 4, 9, 15), [HX + s * 44 - 9, HY - 11, 18, 30], { tone: 'skin', angle: 1.2, spacing: 5, round: 4, sw: 3.5 });
  const facePath = k => { k.moveTo(HX - 44, HY - 6); k.bezierCurveTo(HX - 46, HY - 64, HX + 46, HY - 64, HX + 44, HY - 6); k.bezierCurveTo(HX + 44, HY + 28, HX + 24 + look * 4, HY + (fem ? 52 : 56), HX + look * 6, HY + (fem ? 54 : 58)); k.bezierCurveTo(HX - 24 + look * 4, HY + (fem ? 52 : 56), HX - 44, HY + 28, HX - 44, HY - 6); k.closePath(); };
  E(facePath, [HX - 46, HY - 56, 92, 116], { tone: 'face', angle: -.7, spacing: 5.5, round: 30, sw: 4 });
  // the side away from the light, cut in short strokes
  for (let i = 0; i < 6; i++) sk([HX + 30 - i * 1.5, HY + 2 + i * 8, HX + 40 - i * 2, HY - 2 + i * 8], 2.2);
  const lx = HX + look * 8;
  for (const s of [-1, 1]) {
    const ex = lx + s * 17, ey = HY - 2, br = face === 'shock' ? -26 : face === 'smug' && s > 0 ? -24 : -16;
    gg([ex - 13, ey + br + 3 + (face === 'flat' ? 2 : 0), ex - s * 1, ey + br - 3, ex + 13, ey + br + (s > 0 ? 2 : 4)], 5.5);
    if (face === 'sleep') { cu([ex - 11, ey, ex, ey + 6, ex + 11, ey], 3.5); for (let i = -1; i <= 1; i++) sk([ex + i * 6, ey + 4, ex + i * 7, ey + 9], 1.6); continue; }
    if (face === 'grin') { cu([ex - 11, ey + 3, ex, ey - 6, ex + 11, ey + 3], 4); cu([ex - 8, ey + 8, ex, ey + 11, ex + 8, ey + 8], 1.8); continue; }
    const open = face === 'shock' ? 7 : 4.5;
    c.save(); c.translate(ox, oy); c.beginPath(); c.moveTo(ex - 11, ey); c.quadraticCurveTo(ex, ey - open * 1.6, ex + 11, ey); c.quadraticCurveTo(ex, ey + open, ex - 11, ey); c.fillStyle = P.cream; c.fill(); c.restore();
    dot(ex + look * 2, ey + (face === 'shock' ? 0 : 1), face === 'shock' ? 4 : 4.6, P.navy);
    const lid = face === 'flat' || face === 'smug' ? 1.5 : 0;   // deadpan: heavy half-closed lids
    sk([ex - 12, ey - open * .6 + lid * 2, ex, ey - open * .9 + lid * 3, ex + 12, ey - open * .5 + lid * 2], face === 'flat' ? 4.5 : 3.6);
    cu([ex - 9, ey + 4, ex, ey + open + 1, ex + 9, ey + 4], 1.8);
    cu([ex - 10, ey - 9, ex, ey - 12, ex + 10, ey - 8], 1.5);
  }
  // nose, mouth, chin
  cu([lx + 3, HY - 2, lx + 10, HY + 16, lx + 7, HY + 24], 3);
  cu([lx - 7, HY + 26, lx + 1, HY + 31, lx + 9, HY + 26], 3);
  for (let i = 0; i < 3; i++) sk([lx + 10 + i * 3, HY + 8 + i * 6, lx + 14 + i * 3, HY + 6 + i * 6], 1.6);
  const my = HY + 39;
  if (face === 'grin') { fillPath(k => { k.moveTo(lx - 17, my - 2); k.quadraticCurveTo(lx, my + 20, lx + 17, my - 2); k.quadraticCurveTo(lx, my + 2, lx - 17, my - 2); }, P.navy, null); sk([lx - 12, my + 1, lx + 12, my + 1], 3, P.cream); }
  else if (face === 'shock') fillPath(ell(lx, my + 3, 8, 11), P.navy, null);
  else if (face === 'sleep') fillPath(ell(lx, my + 2, 5, 4), P.navy, null);
  else if (face === 'smug') cu([lx - 14, my + 2, lx + 2, my + 5, lx + 15, my - 4], 3.5);
  else { sk([lx - 14, my, lx - 4, my + 1, lx + 4, my + 1, lx + 14, my], 3.5); cu([lx - 8, my + 7, lx, my + 9, lx + 8, my + 7], fem ? 3 : 2); }
  if (!fem) cu([lx - 5, HY + 54, lx, HY + 51, lx + 5, HY + 54], 2);
  if (o.moustache) fillPath(k => { k.moveTo(lx, my - 8); k.bezierCurveTo(lx + 14, my - 14, lx + 28, my - 6, lx + 40, my - 14); k.quadraticCurveTo(lx + 36, my + 2, lx + 16, my - 1); k.quadraticCurveTo(lx, my - 4, lx - 16, my - 1); k.quadraticCurveTo(lx - 36, my + 2, lx - 40, my - 14); k.bezierCurveTo(lx - 28, my - 6, lx - 14, my - 14, lx, my - 8); }, P.navy, null);
  if (o.glasses) { for (const s of [-1, 1]) { c.save(); c.translate(ox, oy); c.beginPath(); c.ellipse(lx + s * 18, HY - 1, 15, 12, 0, 0, 7); c.strokeStyle = P.navy; c.lineWidth = 3.5; c.stroke(); c.restore(); } sk([lx - 3, HY - 4, lx + 3, HY - 4], 3); }

  // ---- hair on top ----
  const strands = (n, x0, x1, y0, sweep, len) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1), y = y0 + Math.abs(i - n / 2) * 2; gg([x, y + 4, x + sweep * .35, y - len * .3, x + sweep * .6, y - len * .55], 3.2, P.cream); } };
  if (o.hair === 'wavy') {
    E(k => { k.moveTo(HX - 46, HY - 4); k.bezierCurveTo(HX - 58, HY - 70, HX - 20, HY - 92, HX + 18, HY - 88); k.bezierCurveTo(HX + 62, HY - 84, HX + 60, HY - 40, HX + 46, HY - 8); k.quadraticCurveTo(HX + 40, HY - 34, HX + 22, HY - 38); k.quadraticCurveTo(HX + 4, HY - 28, HX - 12, HY - 40); k.quadraticCurveTo(HX - 34, HY - 30, HX - 46, HY - 4); k.closePath(); }, [HX - 58, HY - 92, 120, 88], { tone: 'dark', angle: -.6, spacing: 6, round: 12 });
    strands(7, HX - 34, HX + 30, HY - 40, 26, 40);
  } else if (o.hair === 'long' || o.hair === 'bob' || o.hair === 'bun') {
    E(k => { k.moveTo(HX - 48, HY + 10); k.bezierCurveTo(HX - 56, HY - 72, HX + 52, HY - 80, HX + 50, HY + 4); k.quadraticCurveTo(HX + 34, HY - 38, HX + 6, HY - 46); k.quadraticCurveTo(HX - 30, HY - 34, HX - 48, HY + 10); k.closePath(); }, [HX - 56, HY - 76, 108, 86], { tone: 'dark', angle: -.3, spacing: 6, round: 12 });
    strands(6, HX - 30, HX + 34, HY - 46, o.hair === 'long' ? 40 : 18, 28);
    if (o.hair === 'long') for (let i = 0; i < 6; i++) gg([HX + 40 + i * 4, HY - 20 + i * 8, HX + 80 + i * 6, HY - 10 + i * 6, HX + 118 - i * 8, HY + 2 + i * 4], 3, P.cream);
  } else if (o.hair === 'curly') {
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + i * .096), x = HX + Math.cos(a) * 46, y = HY - 8 + Math.sin(a) * 54; E(ell(x, y, 20, 18), [x - 20, y - 18, 40, 36], { tone: 'dark', angle: i * .7, spacing: 5, sw: 3.5, round: 6 }); }
  } else if (o.hair === 'parted') {
    E(k => { k.moveTo(HX - 46, HY - 2); k.bezierCurveTo(HX - 52, HY - 70, HX + 50, HY - 74, HX + 46, HY - 2); k.quadraticCurveTo(HX + 36, HY - 46, HX - 14, HY - 50); k.quadraticCurveTo(HX - 38, HY - 40, HX - 46, HY - 2); k.closePath(); }, [HX - 52, HY - 74, 104, 74], { tone: 'dark', angle: .2, spacing: 5, round: 10 });
    gg([HX - 16, HY - 52, HX - 12, HY - 62, HX - 4, HY - 70], 3, P.cream); strands(5, HX - 6, HX + 34, HY - 50, 18, 14);
  } else {   // crop
    E(k => { k.moveTo(HX - 45, HY - 4); k.bezierCurveTo(HX - 52, HY - 72, HX + 52, HY - 72, HX + 45, HY - 4); k.quadraticCurveTo(HX + 40, HY - 38, HX + 10, HY - 44); k.quadraticCurveTo(HX - 24, HY - 40, HX - 45, HY - 4); k.closePath(); }, [HX - 52, HY - 72, 104, 70], { tone: 'dark', angle: .4, spacing: 5, round: 10 });
    for (let i = 0; i < 9; i++) sk([HX - 30 + i * 8, HY - 48 - Math.sin(i / 8 * Math.PI) * 10, HX - 28 + i * 8, HY - 40 - Math.sin(i / 8 * Math.PI) * 10], 2, P.cream);
  }

  // ---- arms ----
  const sleeve = kind === 'cardigan' ? 'light' : coat;
  for (const s of [-1, 1]) {
    const [tx, ty] = s < 0 ? hl : hr, shx = s * (W - 10), shy = -640;
    const [ex, ey, wx, wy] = joint(shx, shy, tx, ty, 168, 152, s);
    limb(shx, shy, ex, ey, 62, 52, sleeve, { round: 16 });
    limb(ex, ey, wx, wy, 52, 44, sleeve, { round: 14 });
    gg([ex - 18, ey - 8, ex, ey + 4, ex + 18, ey - 6], 4, ink(sleeve));
    const a = Math.atan2(wy - ey, wx - ex), ca = Math.cos(a), sa = Math.sin(a);
    if (kind === 'denim') E(k => { k.save(); k.translate(wx - ca * 18, wy - sa * 18); k.rotate(a); k.rect(-14, -27, 28, 54); k.restore(); }, [wx - ca * 18 - 30, wy - sa * 18 - 30, 60, 60], { tone: sleeve === 'dark' ? 'mid' : 'light', angle: a, spacing: 5, round: 5, sw: 4 });
    // hand: palm, closed fingers, thumb
    const P2 = (u, v) => [wx + ca * u - sa * v * s, wy + sa * u + ca * v * s];
    const handPath = k => { const q = [[2, -16], [30, -19], [54, -12], [60, 2], [52, 14], [30, 17], [6, 15], [12, 22], [24, 30], [18, 34], [2, 22]].map(([u, v]) => P2(u, v)); k.moveTo(...q[0]); for (const p of q.slice(1)) k.lineTo(...p); k.closePath(); };
    E(handPath, [wx - 64, wy - 64, 128, 128], { tone: 'skin', angle: a, spacing: 5, round: 6, sw: 4 });
    for (const v of [-7, 2, 10]) { const [x0, y0] = P2(36, v), [x1, y1] = P2(56, v * .6); sk([x0 - ox, y0 - oy, x1 - ox, y1 - oy], 2); }
  }
  return cv;
}

function avatarArt(i) {
  const f = figure({ ...CAST[i], face: 'flat', noLegs: true, handL: [-110, -300], handR: [110, -300] }), s = 1.25;
  return paperc(260, 260, c => { c.save(); c.beginPath(); c.arc(130, 130, 118, 0, 7); c.clip(); c.fillStyle = i % 2 ? P.cream : P.red; c.fillRect(0, 0, 260, 260); c.drawImage(f, 130 - 350 * s, 150 - 190 * s, 700 * s, 1000 * s); c.restore(); c.beginPath(); c.arc(130, 130, 118, 0, 7); c.strokeStyle = P.navy; c.lineWidth = 10; c.stroke(); });
}
