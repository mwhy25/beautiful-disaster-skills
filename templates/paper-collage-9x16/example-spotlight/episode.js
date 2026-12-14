// EPISODE 003: "Nobody Is Watching You" (the spotlight effect and the liking gap), 9:16, ~93 s.
// Built from the user's own script and ElevenLabs voiceover. Token numbers refer to tokens.json
// (print them with: node render.js tokens episodes/ep_003_spotlight).
const T = i => TK[i][1];            // start of token i
const TE = i => TK[i][2];           // end of token i

// The explainer cards and helpers used here (post, poll, paper, shirt, bars, flood, lamp, thought, person, cone, barPair)
// live in lib/cards.js (EPISODE KIT).
const POLL = ['YAHOO  ×  YOUGOV  POLL  ·  2026', 'AFRAID OF LOOKING CRINGE', 'Gen Z adults who said it kept them quiet online'];

function postCard(t, sc, entry) {
  if (entry) cutIn('pop', 'post', [], .25, AX, AY - 10, t, { s: 1.05, r: -.02, strips: true });
  else card('post', [], AX, AY - 10, { s: 1.05, r: -.02 });
}
function deleted(t) {   // red crosses, then the DELETED stamp
  scribble([AX - 300, AY - 220, AX + 300, AY + 200], seg(t, T(2) + .05, .25, 'power2.out'), HEX.red, 20);
  scribble([AX + 300, AY - 220, AX - 300, AY + 200], seg(t, T(2) + .25, .25, 'power2.out'), HEX.red, 20);
  if (t > T(3)) { const k = seg(t, T(3), .16, 'power4.in'); pp('stampbox', ['DELETED', 700], AX, AY, { s: lerp(1.3, .62, k), r: -.12, a: clamp(k * 3) }); }
}
function room(t, at, n = 5, phones = false) {   // a row of other students, seen from the front
  const xs = [AX - 360, AX - 180, AX + 180, AX + 360, AX - 270, AX + 270];
  for (let i = 0; i < n; i++) popFig(i + 1, xs[i], AY + 300 - (i > 3 ? 120 : 0), i > 3 ? .3 : .36, t, at + i * .09, phones ? LOOK : STAND, phones);
}

const EP = {
  duration: 93.2,
  fadeOutAt: 92.6,
  scenes: [
  // 0  Congratulations!
  { lines: [[0, 0, { cap: 200, anim: 'stretch', acc: [0] }]], ty: 450, art(t, sc) { postCard(t, sc, true); }, extra(t) { confetti(t, .05, 540, 640, 60, .8); } },
  // 1  You deleted another post.
  { lines: [[1, 2, { cap: 140, acc: [2] }], [3, 4, { cap: 140 }]], ty: 440, art(t) { postCard(t); deleted(t); } },
  // 2  Because it was cringe.
  { lines: [[5, 7, { cap: 120 }], [8, 8, { cap: 210, box: [8] }]], ty: 440, art(t) { postCard(t); deleted(t); cutIn('slap', 'label', ['CRINGE', 'red', 420], T(8) + .05, AX + 120, AY + 210, t, { s: .95, r: .08 }); } },
  // 3  Incredible work. (sarcastic)
  { lines: [[9, 10, { cap: 120 }]], ty: 440, art(t) {
      postCard(t); deleted(t); card('label', ['CRINGE', 'red', 420], AX + 120, AY + 210, { s: .95, r: .08 });
      const u = popUp(t, T(10)); if (u) pp('medal', [], AX + 260, AY - 150 + u.dy, { s: .55, r: -.15 + u.r });
    } },
  // 4  In a 2026 Yahoo and YouGov poll,
  { lines: [[11, 13, { cap: 140, acc: [13] }], [14, 17, { cap: 110 }]], ty: 440, art(t, sc) { cutIn('peel', 'poll', POLL, sc.a + .15, AX, AY, t, { s: .95, r: -.015 }); } },
  // 5  more than half of Gen Z adults said fear of looking cringe kept them quiet online.
  { lines: [[18, 24, { cap: 110, acc: [20] }], [25, 29, { cap: 100 }], [30, 33, { cap: 110, box: [32] }]], ty: 420, art(t) {
      card('poll', POLL, AX, AY, { s: .95, r: -.015 });
      const k = seg(t, T(20), 1.0, 'power3.out'); if (k > 0) rect(AX - 368, AY + 79, 741 * .56 * k, 63, { fill: HEX.red });
      if (t > T(32)) { const q = seg(t, T(32), .14, 'power4.in'); push(AX + 230, AY - 200, .1, lerp(1.6, 1, q)); text('SHH.', 0, 0, { size: 80, font: ANTON, weight: 400, color: HEX.cream, sw: 12, stroke: HEX.navy, a: clamp(q * 3) }); popm(); }
    } },
  // 6  You're in great company! (sarcastic)
  { lines: [[34, 37, { cap: 120 }]], ty: 440, art(t) {
      card('poll', POLL, AX, AY, { s: .95, r: -.015 }); rect(AX - 368, AY + 79, 741 * .56, 63, { fill: HEX.red });
      for (let i = 0; i < 10; i++) { const u = popUp(t, T(36) + i * .06); if (u) av(i % 8, AX - 360 + (i % 5) * 180 + (i > 4 ? 60 : 0), AY - 200 + (i > 4 ? 400 : 0) + u.dy, .44, { r: u.r + (rnd(i) - .5) * .3 }); }
    } },
  // 7  Scientists already tested this in 2000.
  { lines: [[38, 39, { cap: 130 }], [40, 43, { cap: 130, box: [43] }]], ty: 440, art(t, sc) {
      cutIn('peel', 'paper', ['JOURNAL OF PERSONALITY AND SOCIAL PSYCHOLOGY', 'THE SPOTLIGHT EFFECT', 'in social judgment', 'Gilovich · Medvec · Savitsky', '2000'], sc.a + .15, AX, AY, t, { s: 1.0, r: .015 });
      ring(AX + 300, AY + 165, 120, 70, seg(t, T(43) + .1, .45, 'power2.out'), HEX.red, 12);
    } },
  // 8  Before TikTok. (sarcastic)
  { lines: [[44, 45, { cap: 140 }]], ty: 440, art(t) {
      card('paper', ['JOURNAL OF PERSONALITY AND SOCIAL PSYCHOLOGY', 'THE SPOTLIGHT EFFECT', 'in social judgment', 'Gilovich · Medvec · Savitsky', '2000'], AX - 60, AY + 40, { s: .82, r: .03 });
      cutIn('pop', 'phone', ['', true], T(45) - .05, AX + 260, AY - 30, t, { s: .5, r: .08 });
      cutIn('slap', 'note', ['not invented yet', 330, 110, 34], T(45) + .45, AX + 250, AY - 40, t, { r: -.12 });
    } },
  // 9  Exciting!
  { full: 'Exciting!' },
  // 10 At Cornell, Thomas Gilovich, Victoria Medvec and Kenneth Savitsky
  { lines: [[47, 48, { cap: 140, acc: [48] }], [49, 50, { cap: 100 }], [51, 52, { cap: 100 }], [53, 55, { cap: 100 }]], ty: 390, ph: 700, py: 1210, art(t) {
      cutIn('slap', 'label', ['CORNELL', 'navy', 460], T(48), AX, AY - 160, t, { s: .9, r: -.03 });
      [[RINGc, 'Gilovich', T(50), AX - 290], [{ ...CAST[1], kind: 'blazer' }, 'Medvec', T(52), AX], [BOSSc, 'Savitsky', T(55), AX + 290]].forEach(([who, name, at, x], i) => {
        const u = popFig(who, x, AY + 400, .4, t, at - .25, { face: 'flat' }); if (u) cutIn('slap', 'note', [name, 220, 84, 34], at + .1, x, AY - 40, t, { r: [-.06, .04, -.03][i] });
      });
    } },
  // 11 had students wear a Barry Manilow T-shirt,
  { lines: [[56, 58, { cap: 120 }], [59, 62, { cap: 120, acc: [60, 61] }]], ty: 430, art(t) { cutIn('slap', 'shirt', ['BARRY MANILOW', 'cream', 'note'], T(60), AX, AY, t, { s: 1.1, r: -.03 }); } },
  // 12 a singer these students found deeply uncool,
  { lines: [[63, 66, { cap: 110 }], [67, 69, { cap: 140, box: [69] }]], ty: 430, art(t) {
      card('shirt', ['BARRY MANILOW', 'cream', 'note'], AX, AY, { s: 1.1, r: -.03 });
      if (t > T(69)) { const k = seg(t, T(69), .16, 'power4.in'); pp('stampbox', ['UNCOOL', 640], AX + 40, AY + 40, { s: lerp(1.3, .62, k), r: -.14, a: clamp(k * 3) }); }
    } },
  // 13 into a room of other students.
  { lines: [[70, 72, { cap: 130, acc: [72] }], [73, 75, { cap: 120 }]], ty: 430, art(t) {
      room(t, T(72) - .1, 6);
      const u = popUp(t, T(70) - .05); if (u) { pf({ ...CAST[0], coat: 'light' }, { face: 'shock' }, AX, AY + 330 + u.dy, .46, { r: u.r }); card('shirt', ['MANILOW', 'cream', 'note'], AX + 2, AY + 330 - 276 + u.dy, { s: .23 }); }
    } },
  // 14 Brave.
  { full: 'Brave.' },
  // 15 The students guessed half the room noticed.
  { lines: [[77, 79, { cap: 120 }], [80, 83, { cap: 120, acc: [80] }]], ty: 430, art(t, sc) {
      cutIn('peel', 'bars', ['WHO NOTICED THE SHIRT?', 'their guess', 'reality'], sc.a + .1, AX, AY, t, { s: 1.0 });
      barPair(t, AX - 180, AY + 190, .5, 0, seg(t, T(80), .7, 'power3.out'), 0, '~50%');
    } },
  // 16 The real number? (sarcastic)
  { lines: [[84, 86, { cap: 130 }]], ty: 440, art(t) {
      card('bars', ['WHO NOTICED THE SHIRT?', 'their guess', 'reality'], AX, AY, { s: 1.0 }); barPair(t, AX - 180, AY + 190, .5, 0, 1, 0, '~50%');
      const u = popUp(t, T(86)); if (u) pp('qmark', ['red'], AX + 180, AY + 40 + u.dy, { s: .7, r: u.r + .1 });
    } },
  // 17 23%.
  { lines: [[87, 87, { cap: 250, box: [87] }]], ty: 440, art(t) {
      card('bars', ['WHO NOTICED THE SHIRT?', 'their guess', 'reality'], AX, AY, { s: 1.0 });
      barPair(t, AX - 180, AY + 190, .5, .23, 1, seg(t, T(87) + .3, .6, 'power3.out'), '~50%', '23%');
      ring(AX + 180, AY + 90, 120, 100, seg(t, T(87) + 1.0, .45, 'power2.out'), HEX.red, 12);
    } },
  // 18 Everyone else was busy with their own lives.
  { lines: [[88, 91, { cap: 120 }], [92, 95, { cap: 120, acc: [95] }]], ty: 430, art(t) {
      [['rent?', AX - 300], ['lunch', AX], ['my hair', AX + 300]].forEach(([s, x], i) => {
        const u = popFig(i + 2, x, AY + 330, .42, t, T(88) + i * .15, LOOK, true);
        if (u) popC('thought', [s], T(92) + i * .3, x + 30, AY - 160 + (i % 2) * 40, t, { s: .9, r: (i - 1) * .05 });
      });
    } },
  // 19 Wild concept!
  { full: 'Wild concept!' },
  // 20 Then they tried shirts people actually liked.
  { lines: [[98, 101, { cap: 120 }], [102, 104, { cap: 130, acc: [104] }]], ty: 430, art(t, sc) {
      cutIn('slap', 'shirt', ['A FAVOURITE', 'red', 'heart'], T(101), AX, AY, t, { s: 1.05, r: .03 });
      [0, 1].forEach(i => { const u = popUp(t, T(104) + i * .2); if (u) pp('thumb', ['light'], AX + (i ? 300 : -300), AY + 120 + u.dy, { s: .7, r: (i ? .15 : -.15) + u.r, sx: i ? -.7 : .7 }); });
    } },
  // 21 Same result. (sarcastic)
  { lines: [[105, 106, { cap: 140 }]], ty: 440, art(t) {
      card('shirt', ['A FAVOURITE', 'red', 'heart'], AX - 230, AY + 20, { s: .75, r: .05 });
      if (t > T(105)) { card('bars', ['NOTICED?', 'guess', 'real'], AX + 180, AY + 10, { s: .55, r: -.03 }); const k = seg(t, T(105) + .1, .5, 'power3.out');
        push(AX + 180, AY + 10, -.03, .55); barPair(t, -180, 190, .55, .25, k, seg(t, T(106), .5, 'power3.out')); popm(); }
    } },
  // 22 They called it the spotlight effect.
  { lines: [[107, 109, { cap: 120 }], [110, 112, { cap: 150, box: [111, 112] }]], ty: 430, art(t, sc) {
      const k = seg(t, sc.a + .2, .5, 'power2.out');
      if (k > 0) { cone(AX, AY - 300, AX, AY + 300, 30 * k, 220 * k, .45); oval(AX, AY + 300, 220 * k, 34 * k, { fill: 0xE9B44C, a: .6 }); }
      const u = popUp(t, sc.a + .3); if (u) { pf({ ...CAST[0], coat: 'light' }, { face: 'shock' }, AX, AY + 300 + u.dy, .4, { r: u.r }); card('shirt', ['MANILOW', 'cream', 'note'], AX + 2, AY + 300 - 240 + u.dy, { s: .2 }); }
      pp('wood', [700, 60], AX, AY - 300, { s: .9 });
    } },
  // 23 It feels like a stadium floodlight.
  { lines: [[113, 116, { cap: 120 }], [117, 118, { cap: 140, acc: [117, 118] }]], ty: 430, art(t, sc) {
      const k = seg(t, T(117), .5, 'power2.out');
      cutIn('pop', 'flood', [], sc.a + .1, AX - 220, AY - 20, t, { s: .62, r: -.04 });
      if (k > 0) { cone(AX - 220, AY - 150, AX + 240, AY + 290, 70, 190 * k, .38 * k); cone(AX - 220, AY - 150, AX + 240, AY + 290, 35, 110 * k, .3 * k); }
      if (t > T(117)) { pf({ ...CAST[0], coat: 'light' }, { face: 'shock' }, AX + 260, AY + 300, .34); }
    } },
  // 24 It's a desk lamp. (sarcastic)
  { lines: [[119, 122, { cap: 130, red: [121, 122] }]], ty: 440, art(t) {
      const u = popUp(t, T(121) - .1); if (!u) return;
      cone(AX - 165, AY + 45, AX - 60, AY + 250, 20, 70, .5);
      card('lamp', [], AX - 240, AY + 120 + u.dy, { s: .9, r: u.r });
      pf({ ...CAST[0], coat: 'light' }, { face: 'flat' }, AX + 200, AY + 330, .34);
    } },
  // 25 Pointed at someone else. (sarcastic)
  { lines: [[123, 126, { cap: 120 }]], ty: 440, art(t) {
      const k = seg(t, T(124), .6, 'power3.inOut'), ex = lerp(AX - 40, AX + 330, k);
      cone(AX - 165, AY + 45, ex, AY + 250, 20, 70, .5);
      card('lamp', [], AX - 240, AY + 120, { s: .9 });
      pf({ ...CAST[0], coat: 'light' }, { face: 'flat' }, AX + 30, AY + 330, .34);
      const u = popUp(t, T(125)); if (u) pf(CAST[5], { face: 'grin' }, AX + 330, AY + 330 + u.dy, .34, { r: u.r });
    } },
  // 26 Well, anyway. (middle)
  { lines: [[127, 128, { cap: 190 }]], ty: 820, art: null, extra() {} },
  // 27 In 2018, Erica Boothby and her colleagues sat strangers down for a chat.
  { lines: [[129, 132, { cap: 110, acc: [130] }], [133, 137, { cap: 100 }], [138, 141, { cap: 110 }]], ty: 400, ph: 700, py: 1210, art(t, sc) {
      cutIn('peel', 'paper', ['PSYCHOLOGICAL SCIENCE', 'THE LIKING GAP', 'in conversations', 'Boothby · Cooney · Sandstrom · Clark', '2018'], sc.a + .15, AX, AY - 60, t, { s: .82, r: -.02 });
      const u1 = popFig(3, AX - 230, AY + 420, .38, t, T(137), { face: 'grin', handR: [200, -520] }), u2 = popFig(4, AX + 230, AY + 420, .38, t, T(137) + .15, { face: 'grin', handL: [-200, -520] });
      popC('msg', ['so… hi', 'cream', 180, 30, 'left'], T(141) - .1, AX - 150, AY + 80, t, { s: .8 }); popC('msg', ['hey!', 'red', 150, 30, 'right'], T(141) + .25, AX + 150, AY + 140, t, { s: .8 });
    } },
  // 28 Afterward, people underestimated how much their partner liked them.
  { lines: [[142, 144, { cap: 110, acc: [144] }], [145, 150, { cap: 100 }]], ty: 420, art(t, sc) {
      cutIn('peel', 'bars', ['HOW MUCH THEY LIKED YOU', 'your guess', 'actually'], sc.a + .1, AX, AY, t, { s: 1.0 });
      barPair(t, AX - 180, AY + 190, .45, .8, seg(t, T(144), .6, 'power3.out'), seg(t, T(149), .6, 'power3.out'));
    } },
  // 29 They called it the liking gap.
  { lines: [[151, 154, { cap: 120 }], [155, 156, { cap: 160, box: [155, 156] }]], ty: 430, art(t) {
      card('bars', ['HOW MUCH THEY LIKED YOU', 'your guess', 'actually'], AX, AY, { s: 1.0 }); barPair(t, AX - 180, AY + 190, .45, .8, 1, 1);
      const k = seg(t, T(155), .5, 'power2.out');
      if (k > 0) { line([AX - 100, AY + 190 - 148, AX + 80, AY + 190 - 148], HEX.navy, 6, k); line([AX + 80, AY + 190 - 148, AX + 80, AY + 190 - 264 * k], HEX.navy, 8); }
      hand('the gap', AX + 20, AY - 30, seg(t, T(156), .5, 'none'), 50, HEX.red, .5, HEX.cream);
    } },
  // 30 Devastating news for your anxiety. (sarcastic)
  { lines: [[157, 158, { cap: 130 }], [159, 161, { cap: 120, red: [161] }]], ty: 430, art(t, sc) {
      cutIn('slap', 'note', ['your anxiety', 420, 160, 54], sc.a + .1, AX, AY, t, { r: -.05, tape: true });
      const k = seg(t, T(161) + .1, .6, 'power2.in'); if (k > 0) { scribble([AX - 220, AY - 50, AX - 60, AY + 20, AX + 40, AY - 30, AX + 230, AY + 40], k, HEX.red, 10); }
    } },
  // 31 Conclusion.
  { lines: [[162, 162, { cap: 230, anim: 'drop' }]], ty: 900, art: null, extra(t) { if (t > T(162) + .2) { const k = seg(t, T(162) + .2, .35, 'power2.out'); rect(540 - 420 * k, 1040, 840 * k, 14, { fill: HEX.navy }); } } },
  // 32 You are noticed less than you think.
  { lines: [[163, 165, { cap: 120 }], [166, 169, { cap: 130, box: [166] }]], ty: 430, art(t, sc) {
      cutIn('slap', 'label', ['NOTICED', 'navy', 420], sc.a + .1, AX - 170, AY - 60, t, { s: .8, r: -.04 });
      arrow(AX - 170, AY + 20, AX - 170, AY + 290, .0, seg(t, T(166), .5, 'power2.inOut'), HEX.red, 14);
    } },
  // 33 And liked more than you think.
  { lines: [[170, 171, { cap: 130 }], [172, 175, { cap: 120, box: [172] }]], ty: 430, art(t) {
      card('label', ['NOTICED', 'navy', 420], AX - 170, AY - 60, { s: .8, r: -.04 }); arrow(AX - 170, AY + 20, AX - 170, AY + 290, 0, 1, HEX.red, 14);
      cutIn('slap', 'label', ['LIKED', 'red', 340], T(171), AX + 220, AY + 260, t, { s: .8, r: .04 });
      arrow(AX + 220, AY + 180, AX + 220, AY - 100, 0, seg(t, T(172), .5, 'power2.inOut'), HEX.navy, 14);
    } },
  // 34 That audience you're terrified of?
  { lines: [[176, 177, { cap: 140, acc: [177] }], [178, 180, { cap: 120 }]], ty: 430, art(t) {
      [AX - 320, AX - 110, AX + 110, AX + 320].forEach((x, i) => popFig(i + 2, x, AY + 330, .4, t, T(177) + i * .1, STAND));
    } },
  // 35 They're under their own spotlights,
  { lines: [[181, 183, { cap: 120 }], [184, 185, { cap: 130, acc: [185] }]], ty: 430, art(t) {
      [AX - 320, AX - 110, AX + 110, AX + 320].forEach((x, i) => {
        const k = seg(t, T(185) - .2 + i * .1, .4, 'power2.out');
        if (k > 0) { cone(x, AY - 230, x, AY + 330, 10, 90 * k, .45); oval(x, AY + 330, 90 * k, 16, { fill: 0xE9B44C, a: .6 }); }
        pf(CAST[i + 2], { face: k > .5 ? 'shock' : 'flat' }, x, AY + 330, .4);
      });
    } },
  // 36 worrying about their own Manilow shirts.
  { lines: [[186, 188, { cap: 120 }], [189, 191, { cap: 130, acc: [190] }]], ty: 430, art(t) {
      [AX - 320, AX - 110, AX + 110, AX + 320].forEach((x, i) => {
        cone(x, AY - 230, x, AY + 330, 10, 90, .45); oval(x, AY + 330, 90, 16, { fill: 0xE9B44C, a: .6 });
        pf(CAST[i + 2], { face: 'shock' }, x, AY + 330, .4);
        popC('shirt', ['ME?', ['cream', 'red'][i % 2], 'note'], T(190) + i * .12, x, AY - 140 - (i % 2) * 50, t, { s: .34, r: (i - 1.5) * .06 });
      });
    } },
  // 37 Post the thing.
  { lines: [[192, 192, { cap: 220, box: [192] }], [193, 194, { cap: 140 }]], ty: 430, art(t, sc) {
      cutIn('pop', 'phone', ['NEW POST'], sc.a + .1, AX, AY + 10, t, { s: .62, r: .02 });
      if (t > sc.a + .4) card('post', [], AX, AY - 20, { s: .44 });
      const d = t - (T(194) + .1), k = d < 0 ? clamp(1 + d / .35) : 1 - clamp((d - .3) / .5);
      if (k > 0) pp('finger', [], AX + 90, AY + 210 + (1 - k) * 520, { s: .62, r: -.25, ay: .06 });
      if (d > 0 && d < .4) circle(AX + 70, AY + 210, 40 + d * 260, { sw: 10, stroke: HEX.red, sa: 1 - d / .4 });
      if (d > .1) popC('label', ['POSTED', 'red', 340], T(194) + .2, AX, AY + 200, t, { s: .7, r: -.05 });
    } },
  // 38 If that study is anything to go by, most people won't notice.
  { lines: [[195, 199, { cap: 110 }], [200, 202, { cap: 110 }], [203, 206, { cap: 120, acc: [205] }]], ty: 420, art(t, sc) {
      [AX - 300, AX, AX + 300].forEach((x, i) => popFig(i + 5, x, AY + 330, .42, t, sc.a + .15 + i * .12, LOOK, true));
    } },
  // 39 And the ones who do?
  { lines: [[207, 211, { cap: 130 }]], ty: 440, art(t, sc) {
      const u = popFig(4, AX, AY + 330, .46, t, T(209), WAVE); if (!u) return;
    } },
  // 40 They probably like you.
  { lines: [[212, 213, { cap: 120 }], [214, 215, { cap: 160, acc: [214] }]], ty: 430, art(t) {
      pf(CAST[4], WAVE, AX, AY + 330, .46);
      for (let i = 0; i < 5; i++) { const u = popUp(t, T(214) + i * .1); if (u) pp('thumb', [['light', 'red'][i % 2]], AX - 380 + i * 190, AY - 150 + (i % 2) * 110 + u.dy, { s: .5, r: (rnd(i + 4) - .5) * .5 + u.r }); }
    } },
  // 41 Well, anyway. (end)
  { full: 'Well, anyway.', tok: [216, 217], host: 'bored' },
  ],
  sarcastic: [3, 6, 8, 9, 14, 16, 19, 21, 24, 25, 26, 30, 41],
  fullTokens: { 'Exciting!': [46, 46], 'Brave.': [76, 76], 'Wild concept!': [96, 97] },
  light: [],
  sequences: [[0, 1, 2, 3], [4, 5, 6], [7, 8], [9], [10], [11, 12, 13], [14], [15, 16, 17], [18], [19], [20, 21], [22], [23, 24, 25], [26], [27], [28, 29], [30], [31], [32, 33], [34, 35, 36], [37], [38], [39, 40], [41]],
  panels: {},
  actCuts: [6, 26, 30],
  hosts: [],
  fullHosts: { 'Exciting!': 'e_bored', 'Brave.': 'sarc', 'Wild concept!': 'e_confused' },
  sfx: [],
};
// host reactions, matched to the performance tags in the script: [scene, cutout, time, x, y, width px, { ay, r }]
EP.hosts = [
  [2, 'e_surprised', T(8) + .1, 800, 1540, 300, { ay: 1, r: .03 }],
  [3, 'e_sarcastic', T(9) + .1, 210, 1540, 300, { ay: 1, r: -.03 }],
  [6, 'e_teasing', T(36), 800, 1540, 300, { ay: 1, r: .03 }],
  [8, 'e_smug', T(45), 210, 1540, 300, { ay: 1, r: -.03 }],
  [12, 'e_laughing', T(67), 800, 1540, 300, { ay: 1, r: .03 }],
  [16, 'e_teasing', T(85), 210, 1540, 300, { ay: 1, r: -.03 }],
  [17, 'surp', T(87) + .5, 830, 1090, 260, { ay: 1, r: .03 }],
  [21, 'e_relieved', T(105) + .2, 800, 1540, 300, { ay: 1, r: .03 }],
  [24, 'irr', T(121), 800, 1300, 280, { ay: 1, r: .03 }],
  [26, 'e_exhausted', T(127) + .25, 540, 1260, 420, { r: -.03 }],
  [29, 'e_blushing', T(154), 810, 1540, 290, { ay: 1, r: .03 }],
  [30, 'e_sulking', T(158), 800, 1540, 300, { ay: 1, r: .03 }],
  [37, 'e_laughing', T(192) + .2, 210, 1540, 300, { ay: 1, r: -.03 }],
  [40, 'e_teasing', T(213), 800, 1300, 280, { ay: 1, r: .03 }],
];
// sound cues for the art moments (word taps, stamps, glides, wipes and host pops are added automatically)
EP.sfx = [
  [.25, 'pop'], [T(2) + .05, 'scribble'], [T(2) + .25, 'scribble'], [T(3), 'stamp'], [T(8) + .05, 'slap'], [T(10), 'pop'],
  [T(20), 'slide_in'], [T(32), 'click_hard'], ...Array.from({ length: 10 }, (_, i) => [T(36) + i * .06, 'pop']),
  [T(43) + .1, 'scribble'], [T(45) - .05, 'pop'], [T(45) + .45, 'slap'],
  [T(48), 'slap'], [T(50) + .1, 'slap'], [T(52) + .1, 'slap'], [T(55) + .1, 'slap'], [T(60), 'slap'], [T(69), 'stamp'], [T(70) - .05, 'pop'], [T(72) - .1, 'rustle'],
  [T(80), 'slide_in'], [T(86), 'pop'], [T(87) + .3, 'slide_in'], [T(87) + 1.0, 'scribble'], [T(88), 'pop'], [T(92), 'pop'], [T(92) + .3, 'pop'], [T(92) + .6, 'pop'],
  [T(101), 'slap'], [T(104), 'pop'], [T(104) + .2, 'pop'], [T(105), 'slap'],
  [T(117), 'whoosh'], [T(121) - .1, 'pop'], [T(124), 'slide_out'], [T(125), 'pop'],
  [T(137), 'pop'], [T(141) - .1, 'send'], [T(141) + .25, 'send'], [T(144), 'slide_in'], [T(149), 'slide_in'], [T(155), 'scribble'],
  [T(161) + .1, 'scribble'], [T(166), 'slide_out'], [T(171), 'slap'], [T(172), 'slide_in'], [T(177), 'rustle'],
  [T(185) - .2, 'click'], [T(185) - .1, 'click'], [T(185), 'click'], [T(185) + .1, 'click'], ...Array.from({ length: 4 }, (_, i) => [T(190) + i * .12, 'pop']),
  [T(194) + .1, 'tap_glass'], [T(194) + .2, 'send'], [T(209), 'pop'], ...Array.from({ length: 5 }, (_, i) => [T(214) + i * .1, 'pop']),
];
