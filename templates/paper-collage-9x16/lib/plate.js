// Printed plates after the references: cream paper margin, red newsprint sky with stippled linocut
// clouds, an engraved navy field of hills, grass, wheat and wildflowers. Static base + boiling overlay.
const HORIZON = 1440, MARGIN = 28;
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hrnd(xi, yi), b = hrnd(xi + 1, yi), c = hrnd(xi, yi + 1), d = hrnd(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => vnoise(x, y) * .5 + vnoise(x * 2.1, y * 2.1) * .25 + vnoise(x * 4.3, y * 4.3) * .15 + vnoise(x * 8.7, y * 8.7) * .1;

const CLOUDS = [   // x, y, rx, ry
  [250, 250, 330, 95], [760, 205, 360, 110], [140, 560, 150, 210], [990, 520, 120, 160],
  [860, 1180, 300, 120], [210, 1250, 260, 110], [560, 1330, 340, 80],
];
function paintClouds(c, col, boil = -1) {
  const r = seeded(boil < 0 ? 3 : 100 + boil);
  for (const [cx, cy, rx, ry] of CLOUDS) {
    const x0 = Math.max(MARGIN, cx - rx * 1.3 | 0), x1 = Math.min(1080 - MARGIN, cx + rx * 1.3 | 0), y0 = cy - ry * 1.4 | 0, y1 = cy + ry * 1.4 | 0;
    const img = c.getImageData(x0, y0, x1 - x0, y1 - y0), d = img.data, w = x1 - x0, [R, G, B] = col;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const e = Math.hypot((x - cx) / rx, (y - cy) / ry); if (e > 1.35) continue;
      const n = fbm(x / 120 + cx, y / 46 + cy), streak = vnoise(x / 260, y / 7 + cx) * .35;
      const dens = n + streak - e * .55;            // ragged mass with horizontal knife streaks
      let on;
      if (boil < 0) on = dens > .52;                  // solid body
      else on = dens > .34 && dens < .56 && hrnd(x * 3 + boil * 7, y * 5 - boil) < (dens - .34) * 2;   // stipple at the edge, re-inked each pull
      if (!on) continue;
      const i = ((y - y0) * w + (x - x0)) * 4; d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
    }
    c.putImageData(img, x0, y0);
  }
}
const HEAD = window.HEADLINES || ['THE GROUP CHAT GAZETTE', 'ROPE REPORT', 'NOTED WEEKLY', 'URGENT!!', 'REPLY ALL', 'RINGELMANN 1913', 'MEETING ABOUT MEETINGS', 'TWO SOURCES OF TRUTH', 'SOUNDS GOOD', 'QUICK QUESTION', 'MUTED', 'SEEN 9:47 PM'];
function newsprint(c, ink, alpha, words, r) {
  const cols = 7, cw = (1080 - MARGIN * 2) / cols, W = () => words[Math.floor(r() * words.length)].replace(/[“”.,?]/g, '').toUpperCase();
  c.textBaseline = 'top';
  for (let k = 0; k < cols; k++) {
    const x = MARGIN + k * cw;
    if (k) { c.globalAlpha = alpha * .7; c.fillStyle = ink; c.fillRect(x, MARGIN + 12, 1.5, HORIZON - 60); }
    let y = MARGIN + 14 + (k * 11) % 30;
    while (y < HORIZON - 30) {
      c.save(); c.beginPath(); c.rect(x + 2, y - 4, cw - 6, 80); c.clip(); c.translate(x + 5, y); c.fillStyle = ink;
      const q = r();
      if (q < .1) { c.globalAlpha = alpha * 1.2; c.scale(.62, 1.38); c.font = '28px PlayfairBlack'; c.fillText(HEAD[Math.floor(r() * HEAD.length)], 0, 0); y += 44; }
      else if (q < .16) { c.globalAlpha = alpha * .75; c.scale(.7, 1.2); c.font = `${46 + r() * 30 | 0}px Anton`; c.fillText(W(), 0, 0); y += 70; }
      else { c.globalAlpha = alpha * (.55 + r() * .45); c.scale(.66, 1.15); c.font = '600 14px Inter'; let s = ''; while (c.measureText(s).width < (cw - 10) / .66) s += W() + ' '; c.fillText(s, 0, 0); y += 15 + r() * 3; }
      c.restore();
    }
  }
  c.globalAlpha = 1;
}
function field(c, base, ink, r) {
  c.save(); c.beginPath(); c.rect(MARGIN, 0, 1080 - MARGIN * 2, 1920 - MARGIN); c.clip();
  const ridge = (x, k) => HORIZON + k * 70 + Math.sin(x / 210 + k * 1.7) * (26 + k * 8) + Math.sin(x / 77 + k) * 6;
  // distant tree line
  c.fillStyle = base; c.beginPath(); c.moveTo(0, HORIZON + 10);
  for (let x = 0; x <= 1080; x += 6) c.lineTo(x, HORIZON - 4 - Math.max(0, Math.sin(x / 60) * 14 + Math.sin(x / 23) * 6 + (x > 760 && x < 1000 ? 22 : 0) + (x < 220 ? 16 : 0)) * (fbm(x / 40, 9) + .4));
  c.lineTo(1080, 1920); c.lineTo(0, 1920); c.closePath(); c.fill();
  // rolling hills cut with contour lines that widen toward the viewer
  for (let k = 0; k < 4; k++) {
    for (let j = 0; j < 9 + k * 3; j++) {
      c.beginPath(); const off = 6 + j * (4 + k * 3);
      for (let x = 0; x <= 1080; x += 8) { const y = ridge(x, k) + off + Math.sin(x / 31 + j) * 1.5; x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = ink; c.globalAlpha = .9 - j * .04; c.lineWidth = Math.max(.8, 2.6 - j * .12 + k * .3); c.stroke();
    }
    c.globalAlpha = 1; c.beginPath();
    for (let x = 0; x <= 1080; x += 8) { const y = ridge(x, k); x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = ink; c.lineWidth = 3.5; c.stroke();
  }
  // tall grass, wheat and wildflowers in the foreground
  for (let i = 0; i < 900; i++) {
    const x = r() * 1080, y = 1600 + Math.pow(r(), .7) * 320, h = 30 + (y - 1600) * .35 * (.5 + r()), lean = (r() - .5) * h * .6;
    gouge(c, [x, y, x + lean * .3, y - h * .5, x + lean, y - h], 2 + (y - 1600) / 80, ink);
  }
  for (let i = 0; i < 46; i++) {
    const x = r() * 1080, y = 1640 + r() * 260, h = 120 + r() * 110, lean = (r() - .5) * 60;
    gouge(c, [x, y, x + lean * .4, y - h * .5, x + lean, y - h], 3.5, ink);
    for (let k = 0; k < 7; k++) { const t = k / 7, px = x + lean * (1 - t * .2) + (k % 2 ? 6 : -6), py = y - h + t * 46; c.beginPath(); c.ellipse(px, py, 4, 9, (k % 2 ? .5 : -.5), 0, 7); c.fillStyle = ink; c.fill(); }
  }
  for (let i = 0; i < 34; i++) {
    const x = r() * 1080, y = 1620 + r() * 280, s = 6 + r() * 9;
    gouge(c, [x, y + 60, x + 4, y + 30, x, y], 3, ink);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; c.beginPath(); c.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s * .7, s * .55, s * .25, a, 0, 7); c.fillStyle = ink; c.fill(); }
    c.beginPath(); c.arc(x, y, s * .35, 0, 7); c.fillStyle = base; c.fill();
  }
  c.restore();
}
function dipFrame(c, col, r) {
  c.strokeStyle = col; c.lineCap = 'round';
  const pts = [[MARGIN, MARGIN], [1080 - MARGIN, MARGIN], [1080 - MARGIN, 1920 - MARGIN], [MARGIN, 1920 - MARGIN]];
  for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[(i + 1) % 4]]; c.lineWidth = 2.4 * (.8 + r() * .5); c.beginPath(); c.moveTo(a[0] + (r() - .5) * 2, a[1] + (r() - .5) * 2); c.quadraticCurveTo((a[0] + b[0]) / 2 + (r() - .5) * 3, (a[1] + b[1]) / 2 + (r() - .5) * 3, b[0], b[1]); c.stroke(); }
}
// theme: red sky over navy field (excited) or navy sky over a cream field cut in navy (deadpan)
function plateArt(theme, words) {
  const cv = canvas(1080, 1920), c = cv.getContext('2d', { willReadFrequently: true }), r = seeded(theme === 'red' ? 41 : 57);
  const sky = theme === 'red' ? P.red : P.navy;
  c.fillStyle = P.cream; c.fillRect(0, 0, 1080, 1920);
  for (let f = 0; f < 700; f++) { c.strokeStyle = f % 2 ? 'rgba(135,118,92,.16)' : 'rgba(255,255,255,.3)'; c.lineWidth = .8; const x = r() * 1080, y = r() * 1920, a = r() * 6.3, l = 3 + r() * 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.save(); c.beginPath(); c.rect(MARGIN, MARGIN, 1080 - MARGIN * 2, HORIZON + 60 - MARGIN); c.clip();
  c.fillStyle = sky; c.fillRect(0, 0, 1080, HORIZON + 60);
  for (let i = 0; i < 56; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,20,.10)' : 'rgba(255,240,220,.06)'; c.fillRect(MARGIN, r() * HORIZON, 1024, 10 + r() * 34); }
  newsprint(c, P.cream, theme === 'red' ? .62 : .2, words, r);
  c.restore();
  paintClouds(c, theme === 'red' ? RGB.cream : [60, 76, 112]);
  for (let i = 0; i < 2600; i++) { c.fillStyle = sky; c.fillRect(MARGIN + r() * 1024, MARGIN + r() * (HORIZON - 60), 1 + r() * r() * 7, 1 + r() * r() * 9); }
  if (theme === 'red') field(c, P.navy, P.cream, r);
  else { c.save(); c.beginPath(); c.rect(MARGIN, HORIZON - 40, 1024, 600); c.clip(); c.fillStyle = P.cream; c.fillRect(0, HORIZON + 30, 1080, 600); c.restore(); field(c, P.cream, P.navy, r); }
  c.fillStyle = P.cream; c.fillRect(0, 0, 1080, MARGIN); c.fillRect(0, 1920 - MARGIN, 1080, MARGIN); c.fillRect(0, 0, MARGIN, 1920); c.fillRect(1080 - MARGIN, 0, MARGIN, 1920);
  dipFrame(c, P.navy, r);
  return cv;
}
// a fresh pull of the same block: new specks and cloud stipple only, so the frame boils without flicker
function boilArt(theme, k) {
  const cv = canvas(1080, 1920), c = cv.getContext('2d', { willReadFrequently: true }), r = seeded(700 + k * 31 + (theme === 'red' ? 0 : 9));
  paintClouds(c, theme === 'red' ? RGB.cream : [60, 76, 112], k);
  const sky = theme === 'red' ? P.cream : P.cream;
  // uneven ink from the brayer: bands that come and go between pulls
  c.save(); c.beginPath(); c.rect(MARGIN, MARGIN, 1080 - MARGIN * 2, HORIZON - MARGIN); c.clip();
  for (let i = 0; i < 16; i++) { c.fillStyle = r() > .5 ? 'rgba(0,0,20,.10)' : 'rgba(255,240,220,.07)'; c.fillRect(0, r() * HORIZON, 1080, 6 + r() * 40); }
  c.restore();
  c.globalAlpha = theme === 'red' ? .85 : .45;
  for (let i = 0; i < 1300; i++) { c.fillStyle = sky; c.fillRect(MARGIN + r() * 1024, MARGIN + 10 + r() * (HORIZON - 90), 1.2 + r() * 3.4, 1.2 + r() * 2.8); }
  // flecks and scratches where the block did not take ink
  for (let i = 0; i < 380; i++) { c.fillStyle = theme === 'red' ? (i % 3 ? P.cream : P.navy) : (i % 3 ? P.navy : P.cream); c.fillRect(MARGIN + r() * 1024, HORIZON + r() * 450, 1.5 + r() * 3, 1 + r() * 2); }
  c.strokeStyle = P.cream; c.lineWidth = 1.4; for (let i = 0; i < 14; i++) { const x = MARGIN + r() * 1024, y = MARGIN + r() * 1800; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 60, y + (r() - .5) * 14); c.stroke(); }
  c.globalAlpha = 1;
  return cv;
}
// grass that stands in front of the figures' feet
function grassArt() {
  const cv = canvas(1200, 260), c = cv.getContext('2d'), r = seeded(77);
  c.fillStyle = P.navy; c.beginPath(); c.moveTo(0, 260); for (let x = 0; x <= 1200; x += 10) c.lineTo(x, 150 + Math.sin(x / 40) * 10 + r() * 14); c.lineTo(1200, 260); c.closePath(); c.fill();
  for (let i = 0; i < 520; i++) { const x = r() * 1200, y = 160 + r() * 100, h = 40 + r() * 110, lean = (r() - .5) * 70; gouge(c, [x, y + 20, x + lean * .3, y - h * .5, x + lean, y - h], 5 + r() * 4, P.navy); gouge(c, [x, y + 20, x + lean * .3, y - h * .5, x + lean, y - h], 2 + r() * 1.5, P.cream); }
  for (let i = 0; i < 12; i++) { const x = r() * 1200, y = 70 + r() * 90, s = 9 + r() * 6; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; c.beginPath(); c.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s * .7, s * .55, s * .26, a, 0, 7); c.fillStyle = P.cream; c.fill(); c.strokeStyle = P.navy; c.lineWidth = 1.5; c.stroke(); } disc(c, x, y, s * .35, P.navy); }
  return cv;
}
