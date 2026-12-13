// EXAMPLE EPISODE: "The work group chat" (Ringelmann effect), 9:16, 86 s.
// Everything specific to one episode lives here: the scenes (one per line of narration), which lines are
// sarcastic, how lines group into sequences, the panel sizes, the host reactions, the act changes and the
// extra sound cues. Token numbers refer to example/tokens.json (print it with: node render.js tokens).

const PCT = [100, 93, 85, 49];   // the chart, as usually quoted; check against the source for a new episode

// the flood: one pile shared by "forty-seven messages" and "all marked urgent"; the counter keeps pace with the voice
function pile(t, stamps) {
  for (let i = 0; i < 47; i++) {
    const at = 31.35 + 1.55 * Math.sqrt((i + 1) / 47), d = seg(t, at, .24, 'power2.in'); if (d <= 0) continue;
    const x = AX - 330 + rnd(i * 3) * 660, y = AY + 250 - Math.floor(i / 8) * 58 - rnd(i + 9) * 36, r = (rnd(i + 3) - .5) * .8;
    pp('envelope', [['light', 'dark', 'light', 'red'][i % 4]], x, lerp(y - 240, y, d), { s: .55, r, a: clamp(d * 3) });
    if (stamps && t > 34.45 + i * .015) { push(x, y, r - .2, lerp(1.8, 1, seg(t, 34.45 + i * .015, .1))); text('URGENT', 0, 0, { size: 28, font: ANTON, weight: 400, color: HEX.red, sw: 6, stroke: HEX.cream }); popm(); }
  }
  const n = Math.round(47 * seg(t, 31.07, .7, 'power1.out'));
  if (n) { push(AX, AY - 200); circle(0, 0, 100, { fill: HEX.navy, sw: 10, stroke: HEX.cream }); text(String(n), 0, -4, { size: 116, font: ANTON, weight: 400, color: HEX.cream }); popm(); }
}

const EP = {
  duration: 86,          // seconds; match the voiceover
  fadeOutAt: 85.2,       // the end fades to navy from here

  // One scene per line of narration, in order.
  //   lines: [[firstToken, lastToken, opts]]  opts: cap (max px), acc/box/red: token lists, anim, shrink, grow
  //   ty: y of the type block; art(t, sc): the illustration, drawn around (AX, AY); ph/py: panel height / y
  //   extra(t, sc): drawn with the type (no panel); full: 'Word.' for a full-screen deadpan line
  scenes: [
  { lines: [[0, 3, { cap: 170 }], [4, 7, { cap: 96, acc: [6] }]], ty: 470, art(t) { cutIn('peel', 'clipping', [], 1.5, AX, AY, t, { s: .95, r: -.02 }); } },
  { lines: [[8, 8, { cap: 80 }], [9, 10, { cap: 190, anim: 'stretch' }]], ty: 430, py: 1200, art(t, sc) { cutIn('pop', 'portrait', [], sc.a + .05, AX, 1230, t, { s: 1.15, r: .02, strips: true, tape: true }); } },
  { lines: [[11, 15, { cap: 120 }], [16, 20, { cap: 120, acc: [20] }]], ty: 460, art(t, sc) {
      cutIn('peel', 'experiment', [], sc.a + .1, AX, AY, t, { s: .9, r: -.01 });
      if (t > sc.a + .6) { const pull = seg(t, 6.6, 1.0, 'power2.inOut'); push(AX - 423, AY - 259, 0, .9); prop('post', [], 70, 400, { s: .62, ay: 1 }); twist([76, 280, 560, 296], 22); prop('gauge', [], 250, 250, { s: .62 }); const a = Math.PI * (.8 + (.2 + pull * .62) * 1.4); line([250, 250, 250 + Math.cos(a) * 52, 250 + Math.sin(a) * 52], HEX.red, 9); circle(250, 250, 10, { fill: HEX.navy }); fig(CAST[0], { ...PULL, face: 'flat' }, 700, 560, .5, { r: .13 * pull }); popm(); }
    } },
  { full: 'Thrilling stuff.' },
  { lines: [[23, 25, { cap: 110 }], [26, 26, { cap: 220, anim: 'slam' }]], ty: 470, art(t, sc) {
      cutIn('slap', 'panel', [1], sc.a + .15, AX, AY, t, { s: 1.35, r: -.02 });
    } },
  { lines: [[27, 30, { cap: 110 }], [31, 32, { cap: 200, acc: [32], anim: 'stretch' }]], ty: 450, art(t) {
      [2, 3, 8].forEach((n, i) => cutIn('pop', 'panel', [n], 11.2 + i * .3, AX - 300 + i * 300, AY, t, { s: 1.15, r: [-.03, .02, .03][i] }));
    } },
  { full: 'Groundbreaking.' },
  { lines: [[34, 36, { cap: 120 }], [37, 39, { cap: 170, acc: [39], shrink: 39 }], [40, 43, { cap: 100 }]], ty: 450, art(t, sc) {
      cutIn('peel', 'chartBase', [], sc.a + .1, AX, AY, t, { d: .6 });
      PCT.forEach((p, i) => { const k = seg(t, 14.6 + i * .5, .45, 'power3.out'), x = AX - 320 + i * 220, hgt = 220 * p / 100 * k; if (k <= 0) return;
        rect(x - 50, AY + 165 - hgt, 100, hgt, { fill: i === 3 ? HEX.red : HEX.navy }); if (k > .5) text(p + '%', x, AY + 165 - hgt - 26, { size: 34, font: ANTON, weight: 400, color: HEX.navy }); });
      arrow(AX - 330, AY - 70, AX + 300, AY + 40, -.12, seg(t, 16.5, .7, 'power2.inOut'), HEX.red, 9);
    } },
  { full: 'Beautiful.' },
  { lines: [[45, 50, { cap: 100 }], [51, 54, { cap: 160, acc: [53, 54] }]], ty: 400, py: 1230, ph: 760, art(t, sc) {
      cutIn('origami', 'phone', ['WORK GROUP CHAT'], sc.a + .1, AX + 150, 1240, t, { s: .78, r: -.02 });
      [['morning all', 'cream', 'left'], ['see thread above', 'red', 'right'], ['??', 'cream', 'left'], ['+1', 'navy', 'right']].forEach(([s, tone, side], i) =>
        popC('msg', [s, tone, s.length > 4 ? 300 : 150, 30, side], 19.4 + i * .35, AX + 150 + (side === 'left' ? -50 : 50), 1070 + i * 95, t, { s: .78 }));
    } },
  { lines: [[55, 59, { cap: 120, acc: [56] }], [60, 63, { cap: 120, box: [62] }]], ty: 440, art(t) {
      const u = popUp(t, 22.4); if (u) pf(BOSSc, { face: 'grin', look: 1, handR: t > 22.9 ? [255, -520] : [215, -450], handL: [-150, -300] }, AX - 260, 1440 + u.dy, .55, { r: u.r });
      cutIn('slap', 'group', ['PROJECT X', 'created 9:02 am', 'cream'], 23.3, AX + 170, 1010, t, { s: .9, r: .03 });
      cutIn('slap', 'group', ['PROJECT X (NEW)', 'created 9:04 am', 'red'], 24.85, AX + 190, 1300, t, { s: .9, r: -.04 });
    } },
  { lines: [[64, 65, { cap: 110 }], [66, 67, { cap: 200, acc: [66], anim: 'stretch' }]], ty: 430, art(t, sc) {
      card('group', ['PROJECT X', 'created 9:02 am', 'cream'], AX - 220, AY, { s: .82, r: -.03 });
      card('group', ['PROJECT X (NEW)', 'created 9:04 am', 'red'], AX + 220, AY, { s: .82, r: .03 });
      if (t > 25.7) equals(AX, AY, ease('back.out(2)', clamp((t - 25.7) / .3)));
    } },
  { lines: [[68, 70, { cap: 90 }], [71, 74, { cap: 130, red: [71] }]], ty: 430, art(t, sc) {
      card('group', ['PROJECT X', 'created 9:02 am', 'cream'], AX - 220, AY, { s: .82, r: -.05 });
      card('group', ['PROJECT X (NEW)', 'created 9:04 am', 'red'], AX + 220, AY + 30, { s: .82, r: .05 });
      cutIn('slap', 'note', ['truth #1', 200, 90, 32], 28.0, AX - 170, AY - 150, t, { r: .1 }); cutIn('slap', 'note', ['truth #2', 200, 90, 32], 28.4, AX + 280, AY - 120, t, { r: -.08 });
    } },
  { lines: [[75, 77, { cap: 190, box: [77] }]], ty: 440, art(t) {
      [[AX - 220, AY, -.05, 'cream', 'PROJECT X', 'created 9:02 am'], [AX + 220, AY + 30, .05, 'red', 'PROJECT X (NEW)', 'created 9:04 am']].forEach(([x, y, r, tone, n, sub], i) => {
        card('group', [n, sub, tone], x, y, { s: .82, r });
        scribble([x - 170, y - 110, x + 170, y + 110], seg(t, 29.3 + i * .25, .25, 'power2.out'), HEX.red, 18); scribble([x + 170, y - 110, x - 170, y + 110], seg(t, 29.45 + i * .25, .25, 'power2.out'), HEX.red, 18);
      });
    } },
  { lines: [[78, 78, { cap: 210, anim: 'stretch', acc: [78] }], [79, 82, { cap: 120 }]], ty: 420, ph: 700, art(t) {
      const n = Math.floor(47 * seg(t, 31.2, 1.9, 'power1.in'));
      for (let i = 0; i < n; i++) { const x = AX - 340 + rnd(i * 3) * 680, y = AY + 230 - Math.floor(i / 8) * 55 - rnd(i + 9) * 40, d = seg(t, 31.2 + 1.9 * Math.sqrt((i + 1) / 47), .22, 'power2.in');
        pp('envelope', [['light', 'dark', 'light', 'red'][i % 4]], x, lerp(y - 700, y, d), { s: .55, r: (rnd(i + 3) - .5) * .8 }); }
      if (n) { push(AX, AY - 170); circle(0, 0, 105, { fill: HEX.navy, sw: 10, stroke: HEX.cream }); text(String(n), 0, -4, { size: 120, font: ANTON, weight: 400, color: HEX.cream }); popm(); }
    } },
  { lines: [[83, 84, { cap: 110 }], [85, 85, { cap: 160, box: [85] }]], ty: 430, art(t) {
      for (let i = 0; i < 30; i++) { const x = AX - 340 + rnd(i * 3) * 680, y = AY + 200 - Math.floor(i / 8) * 60 - rnd(i + 9) * 40, r = (rnd(i + 3) - .5) * .8;
        pp('envelope', [['light', 'dark', 'light', 'red'][i % 4]], x, y, { s: .55, r });
        if (t > 34.4 + i * .015) { push(x, y, r - .2, lerp(1.8, 1, seg(t, 34.4 + i * .015, .1))); text('URGENT', 0, 0, { size: 28, font: ANTON, weight: 400, color: HEX.red, sw: 6, stroke: HEX.cream }); popm(); } }
    } },
  { lines: [[86, 89, { cap: 110 }], [90, 91, { cap: 90 }], [92, 92, { cap: 190, box: [92] }]], ty: 430, art(t) {
      const u = popUp(t, 35.4); if (u) pf(NOTEDc, { look: 1, handL: [-150, -290], handR: [240, -480] }, AX - 220, 1460 + u.dy, .6, { r: u.r });
      cutIn('pop', 'phone', ['PROJECT X'], 35.7, AX + 200, AY, t, { s: .62, r: .03 });
      popC('msg', ['can someone confirm?', 'cream', 300, 26, 'left'], 36.1, AX + 190, AY - 130, t, { s: .62 });
      popC('msg', ['noted.', 'red', 180, 36, 'right'], 37.3, AX + 250, AY, t, { s: .8 });
    } },
  { lines: [[93, 95, { cap: 110 }], [96, 97, { cap: 150, red: [97] }]], ty: 430, art(t) {
      cutIn('slap', 'cal', ['FRIDAY', 'last week'], 38.1, AX, AY, t, { s: .95, r: .04, tape: true });
      ring(AX, AY, 250, 260, seg(t, 39.0, .45, 'power2.out'), HEX.red, 12);
    } },
  { lines: [[98, 98, { cap: 230, anim: 'slide' }]], ty: 900, art: null, extra(t, sc) {   // speed lines trail the word
      for (let i = 0; i < 6; i++) { const k = seg(t, 39.9 + i * .03, .3, 'power3.out'); line([60 + (1 - k) * 600, 760 + i * 70, 60 + (1 - k) * 600 + 300 * k, 760 + i * 70], HEX.cream, 10, .55 * (1 - seg(t, 40.4, .4))); }
    } },
  { lines: [[99, 100, { cap: 110 }], [101, 102, { cap: 140, acc: [101, 102] }]], ty: 450, ph: 460, art(t) { cutIn('pop', 'msg', ['quick question', 'cream', 560, 54, 'left'], 42.9, AX, AY - 20, t, { s: 1.45 }); } },
  { lines: [[103, 105, { cap: 120 }], [106, 106, { cap: 170, red: [106] }]], ty: 400, ph: 820, art(t) {
      card('msg', ['quick question', 'cream', 560, 54, 'left'], AX, AY - 300, { s: .8 });
      const n = Math.floor(9 * seg(t, 44.2, 1.0, 'none'));
      for (let i = 0; i < n; i++) card('scrollPiece', [i], AX, AY - 210 + i * 70, { s: .55, sx: .8 / R2 });
    } },
  { lines: [[107, 108, { cap: 120 }], [109, 109, { cap: 200, acc: [109], anim: 'stretch' }]], ty: 430, art(t) {
      for (let i = 0; i < 8; i++) { const at = 45.75 + i * .06, u = popUp(t, at); if (u) av(i, AX + (i % 4 - 1.5) * 190, AY - 90 + Math.floor(i / 4) * 200 + u.dy, .62, { r: u.r }); }
      for (let i = 0; i < 6; i++) { if (t < 46.4 + i * .06) continue; const k = seg(t, 46.4 + i * .06, .25, 'back.out(2)'); text('@', AX - 380 + rnd(i + 40) * 760, AY - 260 + rnd(i + 50) * 520, { size: 110 * k, font: ANTON, weight: 400, color: HEX.cream, sw: 12, stroke: HEX.navy }); }
    } },
  { lines: [[110, 111, { cap: 120, red: [110] }], [112, 114, { cap: 110 }]], ty: 430, art(t) {
      [0, 1, 2].forEach(i => { const at = 47.5 + i * .35, u = popUp(t, at); if (u) pp('thumb', ['light'], AX - 260 + i * 260, AY + (i % 2) * 40 + u.dy, { s: .8, r: (i - 1) * .12 + u.r }); });
    } },
  { lines: [[115, 117, { cap: 110 }], [118, 119, { cap: 160, acc: [118, 119] }]], ty: 440, art(t) { cutIn('slap', 'msg', ['sounds good', 'navy', 420, 50, 'left'], 50.5, AX, AY, t, { s: 1.75 }); } },
  { lines: [[120, 121, { cap: 140 }], [122, 124, { cap: 110 }]], ty: 430, art(t) {
      for (let i = 0; i < 7; i++) { const at = 51.4 + i * .17, u = popUp(t, at); if (u) pp('qmark', ['red'], AX - 360 + i * 120, AY + [0, -120, 40, -60, 80, -140, 10][i] + u.dy, { s: .62, r: (rnd(i + 7) - .5) * .5 + u.r }); }
    } },
  { lines: [[125, 126, { cap: 110 }], [127, 129, { cap: 140, acc: [127] }]], ty: 440, art(t) { cutIn('peel', 'invite', [], 53.7, AX, AY, t, { s: 1.15, r: -.03, strips: true, tape: true }); } },
  { lines: [[130, 133, { cap: 140, red: [131] }]], ty: 420, art(t) {
      card('invite', [], AX + 90, AY - 20, { s: 1.45, r: -.03 });
      ring(AX - 80, AY + 70, 260, 66, seg(t, 55.5, .45, 'power2.out'), HEX.red, 12);
    } },
  { lines: [[134, 136, { cap: 200, acc: [135], anim: 'pop' }], [137, 140, { cap: 110 }]], ty: 430, art(t) {
      cutIn('origami', 'clock', [], 57.5, AX - 200, AY, t, { s: .82 });
      if (t > 58.3) pp('moon', [], AX - 30, AY - 220 - (1 - seg(t, 58.3, .4, 'power3.out')) * 300, { s: .55 });
      cutIn('pop', 'phone', ['PROJECT X', t < 60.0], 58.6, AX + 230, AY + 20, t, { s: .5 });
      popC('msg', ['just a thought…', 'red', 260, 30, 'left'], 60.0, AX + 230, AY - 60, t, { s: .56 });
    } },
  { lines: [[141, 143, { cap: 110 }], [144, 144, { cap: 170, red: [144] }]], ty: 430, art(t) {
      const k = ease('power4.out', stepK(t, 60.9, .5, 6)); pp('bell', [false], AX, AY - (1 - k) * 110, { s: .7 * (1.45 - .45 * k), r: -.08 + (1 - k) * .28 });
      if (t > 61.4) { const q = seg(t, 61.4, .25); line([AX - 200, AY - 220, lerp(AX - 200, AX + 200, q), lerp(AY - 220, AY + 220, q)], HEX.red, 30); }
    } },
  { lines: [[145, 145, { cap: 100 }], [146, 147, { cap: 150, acc: [147] }]], ty: 430, art(t) {
      card('phone', ['PROJECT X', t < 62.75], AX, AY, { s: .6 });
      const d = t - 62.75, k = d < 0 ? clamp(1 + d / .35) : 1 - clamp((d - .3) / .5); pp('finger', [], AX + 90, AY + 60 + (1 - k) * 520, { s: .62, r: -.25, ay: .06 });
      if (d > 0 && d < .4) circle(AX + 70, AY + 60, 40 + d * 260, { sw: 10, stroke: HEX.red, sa: 1 - d / .4 });
    } },
  { full: 'Discipline.' },
  { lines: [[149, 151, { cap: 120 }], [152, 153, { cap: 170, acc: [153], shrink: 153 }], [154, 156, { cap: 100 }]], ty: 430, art(t, sc) {
      card('chartBase', [], AX, AY, { s: .95 });
      PCT.forEach((p, i) => { const x = AX - 304 + i * 209, hgt = 209 * p / 100; rect(x - 48, AY + 157 - hgt, 95, hgt, { fill: i === 3 ? HEX.red : HEX.navy }); text(p + '%', x, AY + 157 - hgt - 26, { size: 32, font: ANTON, weight: 400, color: HEX.navy }); });
      ring(AX + 322, AY + 90, 88, 116, seg(t, 67.3, .5, 'power2.out'), HEX.red, 12);
      cutIn('slap', 'portrait', [], 65.9, AX - 330, AY - 300, t, { s: .42, r: -.06 });
    } },
  { full: 'Inspiring.' },
  { lines: [[158, 160, { cap: 130, acc: [159, 160] }], [161, 164, { cap: 120, box: [163] }]], ty: 420, art(t) {   // the diagram: 1913 rope, 2026 chat, same curve
      card('panel', [8], AX - 250, AY, { s: 1.05, r: -.03 });
      cutIn('pop', 'phone', ['WORK GROUP CHAT'], 70.2, AX + 250, AY, t, { s: .55, r: .03 });
      if (t > 70.7) equals(AX, AY, ease('back.out(2)', clamp((t - 70.7) / .3)));
      hand('1913', AX - 250, AY + 230, seg(t, 70.0, .4, 'none'), 54, HEX.cream, .5); hand('today', AX + 250, AY + 250, seg(t, 70.4, .4, 'none'), 54, HEX.cream, .5);
    } },
  { lines: [[165, 168, { cap: 110 }], [169, 171, { cap: 150, red: [170] }]], ty: 410, art(t) {
      const d = t - 72.2, sw = d > 0 ? Math.sin(d * 18) * .4 * Math.max(0, 1 - d / 1.6) : 0;
      if (t > 72.0) pp('bell', [false], AX, AY - 260, { s: .62 * (.6 + .4 * popK(t, 72.0)), r: sw, ay: .08 });
      popC('msg', ['reminder: reply to “quick question”', 'red', 520, 26, 'left'], 73.1, AX, AY + 220, t, { s: 1.05 });
    } },
  { lines: [[172, 172, { cap: 220, anim: 'drop' }]], ty: 900, art: null, extra(t) { if (t > 75.1) { const k = seg(t, 75.1, .35, 'power2.out'); rect(540 - 420 * k, 1040, 840 * k, 14, { fill: HEX.navy }); } } },
  { lines: [[173, 176, { cap: 110 }], [177, 178, { cap: 160, box: [178] }], [179, 179, { cap: 140, box: [179] }], [180, 181, { cap: 130, box: [180, 181] }]], ty: 620, art: null, extra(t) {
      for (let i = 0; i < 12; i++) { const at = 76.0 + i * .18; if (t < at) continue; const u = popUp(t, at); popC('msg', [['ok', 'noted', '??', 'see above', '+1', 'who?'][i % 6], ['cream', 'navy', 'red'][i % 3], 170, 28, i % 2 ? 'right' : 'left'], at, 140 + (i % 4) * 270 + (rnd(i) - .5) * 60, 1250 + Math.floor(i / 4) * 110 + u.dy * .2, t, { s: .85, r: (rnd(i + 80) - .5) * .6 }); }
    } },
  { lines: [[182, 183, { cap: 110 }], [184, 184, { cap: 165, acc: [184], grow: 184 }]], ty: 420, art(t) {
      const up = seg(t, 80.5, .5, 'back.out(1.6)');
      cutIn('pop', 'phone', ['WORK GROUP CHAT'], 80.25, AX, AY - 40 - up * 40, t, { s: .42 });
      for (let i = 0; i < 5; i++) { const u = popUp(t, 80.3 + i * .07); if (u) pf(i === 2 ? NOTEDc : CAST[i], up > .3 ? { ...UP, face: i === 2 ? 'flat' : 'grin' } : STAND, AX - 400 + i * 200, AY + 470 + u.dy, .42, { r: u.r }); }
    } },
  { full: 'Like a team.' },
  { lines: [[188, 190, { cap: 120 }], [191, 191, { cap: 220, box: [191] }]], ty: 430, art(t) {
      [[83.6, AX - 230, AY - 40, .08], [83.9, AX + 220, AY + 30, -.07], [84.15, AX - 40, AY + 180, .02], [84.35, AX + 120, AY - 160, -.05], [84.5, AX - 280, AY + 230, .1]].forEach(([at, x, y, r]) => popC('msg', ['noted.', 'red', 200, 40, 'right'], at, x, y, t, { s: 1.1, r }));
    } },
  ],
  sarcastic: [3, 6, 8, 12, 15, 17, 20, 22, 24, 26, 28, 30, 32, 34, 38],   // scene numbers: navy print, italic serif
  fullTokens: { 'Thrilling stuff.': [21, 22], 'Groundbreaking.': [33, 33], 'Beautiful.': [44, 44], 'Discipline.': [148, 148], 'Inspiring.': [157, 157], 'Like a team.': [185, 187] },
  light: ['Inspiring.'],  // full-screen lines that get the growing light behind them
  // scenes that share one panel and one spot on the collage; the camera glides between sequences
  sequences: [[0, 1, 2], [3], [4, 5], [6], [7], [8], [9], [10, 11, 12, 13], [14, 15], [16, 17], [18], [19, 20], [21, 22, 23, 24], [25, 26], [27, 28, 29], [30], [31], [32], [33, 34], [35], [36], [37], [38], [39]],
  panels: { 0: { ph: 660 }, 2: { ph: 640 }, 4: { ph: 640 }, 6: { ph: 760, py: 1230 }, 7: { ph: 660 }, 8: { ph: 720 }, 9: { ph: 660 }, 11: { ph: 800 }, 12: { ph: 680 }, 13: { ph: 640 }, 14: { ph: 660 }, 16: { ph: 640 }, 18: { ph: 640 }, 21: { ph: 760 }, 23: { ph: 640 } },
  // act changes: the torn sheet sweeps across after these scenes and hides the camera cut
  actCuts: [8, 26, 34],
  // host reactions: [scene, cast image, time, x, y, width px, { ay, r }]; images come from example/cast/
  hosts: [
    [9, 'sit', 19.0, 300, 1640, 575, { ay: 1, r: -.02 }], [12, 'e_confused', 27.7, 800, 1460, 320, { ay: 1, r: .03 }],
    [13, 'e_disgusted', 29.95, 210, 1440, 320, { ay: 1, r: -.03 }], [14, 'e_surprised', 31.15, 260, 1550, 320, { ay: 1, r: -.03 }],
    [15, 'e_exhausted', 34.5, 800, 1520, 320, { ay: 1, r: .03 }], [17, 'e_sulking', 39.0, 690, 1510, 320, { ay: 1, r: .03 }],
    [18, 'e_teasing', 40.05, 540, 1330, 380, { r: -.03 }], [21, 'e_furious', 46.45, 800, 1510, 280, { ay: 1, r: .03 }],
    [24, 'irr', 51.45, 800, 1470, 320, { ay: 1, r: .03 }], [26, 'e_disgusted', 55.6, 190, 1520, 320, { ay: 1, r: -.03 }],
    [28, 'e_relieved', 61.5, 700, 1510, 320, { ay: 1, r: .03 }], [29, 'e_blushing', 62.95, 410, 1550, 320, { ay: 1, r: -.03 }],
    [34, 'e_furious', 73.6, 200, 1180, 300, { r: -.04 }], [39, 'e_teasing', 84.3, 800, 1520, 320, { ay: 1, r: .03 }],
  ],
  fullHosts: { 'Thrilling stuff.': 'e_bored', 'Groundbreaking.': 'sarc', 'Beautiful.': 'e_smug', 'Discipline.': 'e_smug', 'Inspiring.': 'e_laughing', 'Like a team.': 'sarc' },
  // extra sound cues for art moments: [time, kind]; word taps, stamps, glides, wipes and host pops are added automatically
  sfx: [[18.9, 'paper'], [23.3, 'slap'], [24.85, 'slap'], [28.0, 'slap'], [28.4, 'slap'], [29.3, 'scribble'], [29.55, 'scribble'], [35.7, 'pop'], [37.3, 'send'], [38.1, 'slap'], [39.0, 'scribble'],
    [42.9, 'pop'], [44.2, 'unroll'], [46.4, 'bell_soft'], [47.5, 'pop'], [47.85, 'pop'], [48.2, 'pop'], [50.5, 'slap'], [53.7, 'paper'], [55.5, 'scribble'], [57.5, 'paper'], [58.6, 'pop'], [60.0, 'send'],
    [60.9, 'slap'], [61.4, 'click_hard'], [62.75, 'tap_glass'], [65.9, 'slap'], [67.3, 'scribble'], [68.56, 'choir'], [70.2, 'pop'], [72.0, 'bell'], [73.1, 'send'], [80.25, 'pop'], [83.6, 'pop'], [83.9, 'pop'], [84.15, 'pop'], [84.35, 'pop'], [84.5, 'pop'],
    ...Array.from({ length: 47 }, (_, i) => [31.35 + 1.55 * Math.sqrt((i + 1) / 47) + .24, 'msg', i])],
};
EP.scenes[0].art = t => cutIn('peel', 'clipping', [], .15, AX, AY, t, { s: .95, r: -.02 });
EP.scenes[14].art = t => pile(t, false);
EP.scenes[15].art = t => pile(t, true);
