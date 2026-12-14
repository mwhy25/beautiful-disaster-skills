// Runtime for the paper-collage template. Reads EP (episode.js) and the word timings (TOK) and draws one frame:
//   red and navy prints that crossfade on sarcastic lines, a quiet zone behind the type,
//   each sequence at its own spot on one collage with the camera gliding between them,
//   panels that peel in, art that arrives with paper entrances, kinetic type, host reactions,
//   full-screen deadpan lines, and a torn-sheet wipe at every act change.
// Loaded after episode.js. Exposes frame(t) and sfxCues().

// ---------- group fade: everything drawn inside fn has its alpha multiplied ----------
function G() {
  if (!cur) { cur = gPool[gN] ||= new PIXI.Graphics(); gN++; cur.clear(); cur.alpha = 1; list.push(cur); }
  cur.setTransform(M.a, M.b, M.c, M.d, M.tx, M.ty);
  return cur;
}
function fadeGroup(ga, fn) { cur = null; const s = list.length; fn(); cur = null; if (ga < 1) for (let i = s; i < list.length; i++) list[i].alpha *= Math.max(0, ga); }
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// ---------- host: cutouts of the presenter, popping up in place ----------
function charTex(name) { return tex('char' + name, () => CHAR_IMG[name]); }
function host(name, t, at, x, y, s, o = {}) {
  if (t < at || !CHAR_IMG[name]) return;
  const k = ease('back.out(1.6)', stepK(t, at, .42, 6));
  sprite(charTex(name), x, y + (1 - k) * 50, { s: s * (.72 + .28 * k), r: (o.r ?? -.03) + (1 - k) * .1, ax: .5, ay: o.ay ?? .5 });
}
const hostW = (name, t, at, x, y, wpx, o = {}) => CHAR_IMG[name] && host(name, t, at, x, y, wpx / CHAR_IMG[name].width, o);

// ---------- scenes and timing ----------
const SCN = EP.scenes, SARCN = new Set(EP.sarcastic || []), SEQS = EP.sequences || SCN.map((_, i) => [i]);
SCN.forEach((sc, n) => {
  sc.n = n; sc.mood = SARCN.has(n) ? 'sarc' : 'ex';
  if (sc.full) [sc.i0, sc.i1] = sc.tok || EP.fullTokens[sc.full]; else { sc.i0 = sc.lines[0][0]; sc.i1 = sc.lines[sc.lines.length - 1][1]; }
});
SCN.forEach((sc, n) => {   // a scene runs from a switch just before its first word to the next switch
  const nx = SCN[n + 1];
  sc.a = n ? SCN[n - 1].T : -1;
  sc.T = nx ? Math.min(TK[nx.i0][1] - .1, (TK[sc.i1][2] + TK[nx.i0][1]) / 2 + .04) : EP.duration + 13;
});
SEQS.forEach((g, q) => g.forEach(i => { SCN[i].q = q; }));
(EP.hosts || []).forEach(([n, name, at, x, y, w, o]) => { SCN[n].hostAt = at; SCN[n].host = t => hostW(name, t, at, x, y, w, o); });

// lines that would drop below ~88 px split in two (first frame, once the fonts are in)
let SPLIT = false;
function splitLines() { SPLIT = true; SCN.forEach(sc => {
  if (!sc.lines) return;
  const ex = sc.mood === 'ex', font = ex ? ANTON : MONO, out = [];
  for (const [a, b, o = {}] of sc.lines) {
    const wd = i => widthAt100(DISP(i, sc.mood), font), tot = () => { let s = 0; for (let i = a; i <= b; i++) s += wd(i); return s + 24 * (b - a); };
    const size = Math.min(o.cap ?? (ex ? 150 : 110), 870 / (tot() / 100));
    if (size >= 88 || b - a < 2) { out.push([a, b, o]); continue; }
    let acc = 0, half = tot() / 2, m = a; for (let i = a; i < b; i++) { acc += wd(i) + 24; if (acc >= half) { m = i; break; } m = i; }
    out.push([a, m, { ...o, cap: Math.max(o.cap ?? 0, 110) }], [m + 1, b, { ...o, cap: Math.max(o.cap ?? 0, 110) }]);
  }
  sc.lines = out;
}); }

// ---------- panels: one per sequence ----------
function panelFor(sc) {
  const g = SEQS[sc.q], first = SCN[g.find(i => SCN[i].art) ?? g[0]];
  if (!first.art) return null;
  const o = (EP.panels || {})[sc.q] || {};
  return { ph: o.ph ?? first.ph ?? 640, py: o.py ?? first.py ?? AY, col: [P.cream, P.cream, '#e8dcc4'][sc.q % 3], ruled: sc.q % 3 === 0, side: sc.q % 2 ? 1 : -1 };
}

// ---------- full-screen deadpan lines ----------
function fullScene(t, sc) {
  const at = TK[sc.i0][1] - .02; if (t < at - .05) return;
  if ((EP.light || []).includes(sc.full)) light(t, at);
  const k = smooth((t - at) / .35), size = Math.min(200, 940 / (widthAt100(sc.full, MONO) / 100));
  fadeGroup(k, () => { push(540, 900 + (1 - k) * 30, 0, lerp(1.06, 1, k)); text(sc.full, 7, 9, { size, font: MONO, weight: 400, color: 0x0C1623, a: .85 }); text(sc.full, 0, 0, { size, font: MONO, weight: 400, color: HEX.cream }); popm(); });
}

// ---------- background: red and navy prints crossfade, with a quiet zone behind the type ----------
function quietArt(col) {
  const cv = canvas(1080, 1920), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 1920);
  const rgb = col === 'red' ? '197,53,31' : '24,40,80';
  g.addColorStop(0, `rgba(${rgb},.5)`); g.addColorStop(.42, `rgba(${rgb},.58)`); g.addColorStop(.56, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(MARGIN, MARGIN, 1080 - MARGIN * 2, 1920 - MARGIN * 2); return cv;
}
const moodV = sc => sc.mood === 'sarc' ? 1 : 0;
function navyMix(t, k) {
  const sc = SCN[k]; let m = moodV(sc);
  if (k > 0 && t < SCN[k - 1].T + .16) m = lerp(moodV(SCN[k - 1]), m, smooth((t - (SCN[k - 1].T - .14)) / .3));
  if (SCN[k + 1] && t > sc.T - .14) m = lerp(moodV(sc), moodV(SCN[k + 1]), smooth((t - (sc.T - .14)) / .3));
  return m;
}

// ---------- the collage: each sequence at its own spot, a snake of three columns ----------
const WORLDQ = [...new Set(SCN.filter(s => !s.full).map(s => s.q))];
const ORIG = {};
WORLDQ.forEach((q, i) => { const row = Math.floor(i / 3), c = i % 3, col = row % 2 ? 2 - c : c; ORIG[q] = [col * 1500, row * 2300]; });
const camOf = n => { let i = n; while (SCN[i] && SCN[i].full) i++; return ORIG[(SCN[i] || SCN[n]).q] || [0, 0]; };
const ACTCUT = new Set(EP.actCuts || []);
const WIPE_AT = [...ACTCUT].map(n => SCN[n].T - .3);
const PANIN = .3, PANLEN = .85;
function panning(n) { const a = SCN[n], b = SCN[n + 1]; if (!b || a.full || b.full || ACTCUT.has(n)) return false; const A = camOf(n), B = camOf(n + 1); return A[0] !== B[0] || A[1] !== B[1]; }
function camAt(t, k) {
  let c = camOf(k);
  if (k > 0 && panning(k - 1) && t < SCN[k - 1].T - PANIN + PANLEN) { const u = ease('power3.inOut', clamp((t - (SCN[k - 1].T - PANIN)) / PANLEN)), A = camOf(k - 1); c = [lerp(A[0], c[0], u), lerp(A[1], c[1], u)]; }
  else if (panning(k) && t > SCN[k].T - PANIN) { const u = ease('power3.inOut', clamp((t - (SCN[k].T - PANIN)) / PANLEN)), B = camOf(k + 1); c = [lerp(c[0], B[0], u), lerp(c[1], B[1], u)]; }
  return c;
}
function seqStart(q) { const first = SCN[SEQS[q][0]]; return first.n ? SCN[first.n - 1].T : 0; }
function drawWorld(t, sc, cam, typeA) {
  const O = ORIG[sc.q]; if (!O) return;
  push(O[0] - cam[0], O[1] - cam[1]);
  const pn = panelFor(sc);
  if (pn) layer(.45, () => cutIn('peel', 'strip', [900, pn.ph, pn.col, 60 + pn.ph % 5, pn.ruled], seqStart(sc.q) + .05, AX, pn.py + 10, t, { r: pn.side * .022, d: .6, strips: true }));
  if (sc.art) layer(.75, () => sc.art(t, sc));
  if (typeA > .01) fadeGroup(typeA, () => layer(1.0, () => { if (sc.extra) sc.extra(t, sc); typeBlock(t, sc, sc.ty ?? 450); }));
  if (sc.host) layer(1.2, () => sc.host(t));
  popm();
}

function frame(t) {
  if (!SPLIT) splitLines();
  begin();
  PULL_I = 0;
  let k = 0; while (k + 1 < SCN.length && t >= SCN[k].T) k++;
  const sc = SCN[k], m = navyMix(t, k);
  inkedPlate('red', 540, 960, 1); sprite(tex('quietred', () => quietArt('red')), 540, 960);
  if (m > 0) fadeGroup(m, () => { inkedPlate('navy', 540, 960, 1); sprite(tex('quietnavy', () => quietArt('navy')), 540, 960); });
  const a0 = k ? SCN[k - 1].T : 0, p = clamp((t - a0) / Math.max(.5, sc.T - a0));
  CAMX = (sc.q % 2 ? 1 : -1) * lerp(-24, 24, smooth(p)); CAMY = lerp(6, -6, smooth(p)); CAMZ = 1 + .03 * p;
  const cam = camAt(t, k), prev = SCN[k - 1], next = SCN[k + 1];
  let worldA = sc.full ? 0 : 1;
  if (prev && prev.full && !sc.full) worldA = smooth((t - prev.T) / .3);
  if (next && next.full && !sc.full) worldA *= 1 - smooth((t - (sc.T - .25)) / .25);
  if (worldA > .01) fadeGroup(worldA, () => {
    if (prev && panning(k - 1) && t < prev.T - PANIN + PANLEN) drawWorld(t, prev, cam, 1);
    if (!sc.full) {
      let ta = 1;
      if (next && next.q === sc.q) ta *= 1 - smooth((t - (sc.T - .22)) / .22);
      if (prev && prev.q === sc.q) ta *= smooth((t - prev.T) / .25);
      drawWorld(t, sc, cam, ta);
    }
    if (next && panning(k) && t > sc.T - PANIN) drawWorld(t, next, cam, 1);
  });
  if (sc.full) {
    const fa = next ? 1 - smooth((t - (sc.T - .2)) / .2) : 1;
    fadeGroup(fa, () => { layer(1, () => fullScene(t, sc)); const hn = (sc.host || (EP.fullHosts || {})[sc.full]); if (hn) layer(1.2, () => hostW(hn, t, TK[sc.i0][1] + .15, 540, 1350, 470, { r: sc.n % 2 ? .04 : -.04 })); });
  }
  WIPE_AT.forEach(a => wipe(t, a));
  sprite(tex('wear', wearArt), 0, 0, { ax: 0, ay: 0, a: .7 });
  if (t > EP.fadeOutAt) rect(0, 0, W, H, { fill: HEX.navy, a: seg(t, EP.fadeOutAt, .5) });
  end();
}

// ---------- sound cues for tools/audio.py ----------
function sfxCues() {
  const c = [];
  SCN.forEach(sc => {
    if (sc.full) { if ((sc.host || (EP.fullHosts || {})[sc.full])) c.push([TK[sc.i0][1] + .15, 'host_pop']); return; }
    if (sc.host) c.push([sc.hostAt, 'host_pop']);
    (sc.lines || []).forEach(([a, b, o = {}]) => { for (let i = a; i <= b; i++) c.push([TK[i][1] - .02, (o.box || []).includes(i) ? 'stamp' : sc.mood === 'sarc' ? 'click' : 'tap']); });
    if (panning(sc.n)) c.push([sc.T - PANIN + .05, 'whoosh']);
  });
  WIPE_AT.forEach(a => c.push([a + .05, 'rip']));
  return c.concat(EP.sfx || []).sort((a, b) => a[0] - b[0]);
}
// the sarcastic stretches, for the music: it stops dead on every one
const sarcSpans = () => SCN.filter(s => s.mood === 'sarc').map(s => [TK[s.i0][1] - .04, TK[s.i1][2]]);
