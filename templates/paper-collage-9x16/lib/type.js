// 9:16 kinetic typography, timed word by word to the voiceover. Cutout art on selected beats.
// Every spoken word appears on screen (verbatim), so the type is also the caption.
const ANTON = 'Anton', MONO = 'PlayfairItalic';
let ti = 0;
// ---------- beats ----------  lines are '|' separated; tokens are consumed in order
const B = [];
let BEAT_OFF = false;   // set when the tokens belong to another episode: the legacy example beats below are skipped
function beat(lines, o) {
  if (BEAT_OFF) return; const ti0 = ti;
  try {
  const ls = lines.split('|').map(l => l.trim().split(' ').map(w => { const k = TOK[ti++]; if (!k || k[0] !== w) throw new Error('token mismatch ' + w + ' vs ' + (k && k[0])); return { w, s: k[1], e: k[2] }; }));
  B.push({ ls, at: ls[0][0].s, ...o });
  } catch (e) { BEAT_OFF = true; ti = ti0; }
}
const X = (bg, o = {}) => ({ bg, ...o });                          // excited
const S = (o = {}) => ({ sarc: true, ...o });                          // sarcastic
const cream = o => X('cream', o), ochre = o => X('red', o), red = o => X('red', o), cobalt = o => X('red', o), night = o => X('navy', o);

beat('Over a|century ago,|a French agricultural|engineer named', cream({ art: 'ring' }));
if (B[0] && !BEAT_OFF) B[0].ls.push(...['Max', 'Ringelmann'].map(w => { const k = TOK[ti++]; return [{ w, s: k[1], e: k[2], acc: true }]; }));
beat('wanted to measure|how hard|people pull|on a rope.', ochre({ art: 'pull', acc: { 'rope.': 1, pull: 1 } }));
beat('Thrilling|stuff.', S());
beat('He tested|them alone.', cream({ art: 'alone', acc: { 'alone.': 1 } }));
beat('Then he tested|them in|groups.', cobalt({ art: 'groups', acc: { 'groups.': 1 }, echo: 'groups.' }));
beat('Groundbreaking.', S());
beat('Each person|pulled a little|less|as the group|grew.', ochre({ art: 'bars', acc: { less: 1, 'grew.': 1 }, shrink: 'less', grow: 'grew.' }));
beat('Beautiful.', S());
beat('Which is basically|the premise of every|work|group chat.', red({ art: 'phone', acc: { work: 1, group: 1, 'chat.': 1 } }));
beat('A manager|creates a|group.', cream({ art: 'boss', acc: { 'group.': 1 } }));
beat('Then a|second|group.', cream({ art: 'boss2', acc: { second: 1 }, dupe: 'group.' }));
beat('For the|same|project.', ochre({ art: 'cards', acc: { same: 1 }, echo: 'same' }));
beat('Now there are|two sources|of truth.', S({ art: 'two' }));
beat('Neither|is true.', red({ art: 'stampNo', big: true }));
beat('Forty-seven|messages|arrive|at once.', cobalt({ art: 'flood', acc: { 'Forty-seven': 1 } }));
beat('All marked|urgent.', S({ art: 'flag' }));
beat('Someone|opens the chat|and replies|“noted.”', cream({ art: 'noted', acc: { '“noted.”': 1 } }));
beat('To a message|from Friday.', S({ art: 'web', scroll: true }));
beat('Momentum.', ochre({ art: 'pendulum', big: true }));
beat('Someone posts|“quick|question.”', cobalt({ art: 'ask', acc: { '“quick': 1, 'question.”': 1 } }));
beat('It is|not quick.', S({ art: 'endless' }));
beat('Someone|tags|everyone.', red({ art: 'tags', acc: { 'everyone.': 1 } }));
beat('Three people|send a|thumbs-up.', S({ art: 'thumbs' }));
beat('One person|writes|“sounds good.”', cream({ art: 'sleeper', acc: { '“sounds': 1, 'good.”': 1 } }));
beat('Nobody knows|what was|decided.', S({ art: 'quest' }));
beat('So a|meeting is|scheduled.', ochre({ art: 'calendar', acc: { 'scheduled.': 1 } }));
beat('To discuss|the chat.', S());
beat('At 9:47|p.m.,|“just a|thought”|arrives.', night({ art: 'bed', acc: { '9:47': 1 } }));
beat('The group|is muted.', S({ art: 'mute', dim: true }));
beat('Then checked|manually.', night({ art: 'thumb', acc: { 'manually.': 1 } }));
beat('Discipline.', S({ art: 'medal' }));
beat('Ringelmann’s|rope teams|pulled less|as they grew.', ochre({ art: 'team', acc: { less: 1 } }));
beat('Inspiring.', S({ art: 'sunrise' }));
beat('The work chat|does the|same thing.', cobalt({ art: 'mirror', acc: { same: 1, 'thing.': 1 } }));
beat('Except now|it has a|reminder function.', S({ art: 'bell' }));
beat('Conclusion.', red({ art: null, big: true, stampIn: true }));
beat('The work|group chat is|chaotic.|Noisy.|Poorly|organized.', cream({ art: 'mess', messy: true, acc: { 'chaotic.': 1, 'Noisy.': 1, 'organized.': 1 } }));
beat('And somehow|indispensable.', ochre({ art: 'hold', acc: { 'indispensable.': 1 } }));
beat('Like a|team.', S());
beat('But with|more|“noted.”', ochre({ art: 'finale', acc: { '“noted.”': 1 } }));
if (!BEAT_OFF && ti !== TOK.length) throw new Error('unused tokens ' + (TOK.length - ti));
B.forEach((b, i) => { b.i = i; b.end = i + 1 < B.length ? B[i + 1].at - .04 : 86.1; });
if (B[0]) B[0].at = 0;
window.BEATS = B.map(b => ({ i: b.i, at: b.at, end: b.end, sarc: !!b.sarc, art: b.art || '', words: b.ls.flat().map(w => [w.w, w.s]) }));

// ---------- sprites ----------
const HEX = { red: 0xC5351F, navy: 0x182850, cream: 0xF4EFE3 };
const TEX = new Map();
const tex = (key, make) => { let t = TEX.get(key); if (!t) { t = PIXI.Texture.from(make()); TEX.set(key, t); } return t; };
let sPool = [], sN = 0;
const _begin = begin; begin = () => { _begin(); sN = 0; };
function sprite(t, x, y, o = {}) {
  const s = sPool[sN] ||= new PIXI.Sprite(); sN++;
  s.texture = t; s.anchor.set(o.ax ?? .5, o.ay ?? .5); s.alpha = o.a ?? 1; s.tint = o.tint ?? 0xFFFFFF;
  s.setFromMatrix(M.clone().append(new PIXI.Matrix().scale(o.sx ?? o.s ?? 1, o.s ?? 1).rotate(o.r ?? 0).translate(x, y)));
  list.push(s); cur = null; return s;
}
const prop = (name, args, x, y, o = {}) => {
  const key = name + JSON.stringify(args) + (o.rim === false ? '' : 'R');
  sprite(tex(key, () => o.rim === false ? PROPS[name](...args) : rim(PROPS[name](...args), o.pad ?? 9)), x, y, o);
};
// a figure stands with its feet at (x, y)
function fig(who, pose, x, y, s, o = {}) {
  const spec = { ...who, ...pose }, key = 'fig' + JSON.stringify(spec);
  if (s > .7) s *= .85;
  sprite(tex(key, () => rim(figure(spec), 11)), x, y, { s, r: o.r ?? 0, ax: (350 + 11) / (700 + 46), ay: (950 + 11) / (1000 + 46), ...o });
}
const PULL = { handL: [-290, -420], handR: [-215, -400], stance: 96, look: -1 };
const STAND = {}, UP = { handL: [-105, -860], handR: [105, -860] };

const step = t => Math.floor(t * 12) / 12;                              // stop-motion clock for paper
const wig = (t, k = 0) => (rnd(Math.floor(t * 12) + k * 17) - .5) * .035;
function twist(p, w) { // a printed rope: cream core, navy edges and twists
  line(p, HEX.navy, w + 12); line(p, HEX.cream, w);
  let acc = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const x0 = p[i], y0 = p[i + 1], dx = p[i + 2] - x0, dy = p[i + 3] - y0, len = Math.hypot(dx, dy); if (!len) continue;
    const ux = dx / len, uy = dy / len;
    for (; acc < len; acc += w * .62) { const x = x0 + ux * acc, y = y0 + uy * acc, h = w * .46; line([x - ux * h + uy * h, y - uy * h - ux * h, x + ux * h - uy * h, y + uy * h + ux * h], HEX.navy, 5); }
    acc -= len;
  }
}
let usedFloor = false;
const sea = () => { usedFloor = true; };
const waves = (t, y, a = 1) => sprite(tex('sea', seaArt), -360 + ((t * 70) % 360) - 180, y + Math.sin(t * 2.4) * 9, { ax: 0, ay: 0, a });
const cloud = (i, x, y, s, t) => sprite(tex('cloud' + i, () => cloudArt(i)), x + Math.sin(t * .5 + i) * 26, y, { s });
function floor() { usedFloor = true; }
function team(y, n, s, t, o = {}) {       // rope team, rope tied to a post at left
  const gap = Math.min(196 * s / .5, 800 / n), x = i => 290 + i * gap, hy = y - 405 * s;
  prop('post', [], 92, y + 6, { s: s * 1.05, ay: 1 });
  twist([100, hy, x(n - 1) - 140 * s, hy], 30 * s + 6);
  for (let i = 0; i < n; i++) fig(CAST[i], { ...PULL, face: o.face ?? 'flat' }, x(i), y, s, { r: (o.lean ?? .17) + wig(t, i) * .3 });
}
const hands = (x, y, s) => { for (const d of [-1, 1]) prop('thumb', ['light'], x + d * s, y, { s: .5, sx: .5 * -d, r: d * .2 }); };

// ---------- the art, one per beat that asks for it ----------
const ART = {
  ring(t, b) {
    if (t < 3.37) return; const k = pop(step(t), 3.37, .3);
    floor(1800);
    fig(RINGc, { face: 'grin', look: 1, handL: [-60, -300], handR: [260, -520] }, 330, 1815, .98 * k, { r: wig(t) });
    prop('clipboard', [], 810, 1560, { s: 1.05 * pop(step(t), 3.75, .3), r: .09 + wig(t, 2) });
  },
  pull(t) {
    const h = Math.sin(step(t) * 7) * 16;
    floor(1775);
    prop('post', [], 115, 1790, { s: 1.05, ay: 1 });
    twist([120, 1420, 640 + h, 1440], 34);
    prop('gauge', [], 170, 1270, { s: .9 }); const a = Math.PI * (.8 + (.66 + h / 70) * 1.4); line([170, 1270, 170 + Math.cos(a) * 70, 1270 + Math.sin(a) * 70], HEX.red, 12); circle(170, 1270, 14, { fill: HEX.navy });
    fig(CAST[0], PULL, 850 + h, 1795, .9, { r: .14 });
  },
  alone(t) { floor(1770); prop('post', [], 190, 1785, { s: .75, ay: 1 }); twist([196, 1505, 640, 1522], 28); fig(CAST[0], PULL, 760, 1790, .66, { r: .12 + wig(t) * .5 }); },
  groups(t) { floor(1745); const n = clamp(1 + Math.floor((t - 11.0) * 6), 1, 6); if (t > 11) team(1760, n, .5, t); },
  bars(t) {
    const sag = seg(t, 15.2, 1.6, 'power1.inOut'); floor(1755); team(1770, 6, .44, t, { lean: .17 - sag * .14 });
    for (let i = 0; i < 6; i++) { const x = 290 + i * 133, h = 210 - sag * 150; rect(x - 40, 1340 - h, 80, h, { fill: HEX.cream, sw: 9, stroke: HEX.navy }); for (let y = 1340 - h + 18; y < 1335; y += 18) line([x - 34, y, x + 34, y - 8], HEX.navy, 6); }
  },
  phone(t) {
    sea(t, 1550);
    const k = pop(step(t), 19.0, .35); if (!k) return;
    push(540, 1420, wig(t) - .03, k);
    prop('plate', ['PROJECT TEAM', 'light', 880, 190, 92], 0, -250);
    for (let i = 0; i < 3; i++) prop('bubble', [i % 2 ? 'dark' : 'light'], i % 2 ? 190 : -200, -70 + i * 96, { s: .8 });
    twist([-560, 250, -200, 278, 180, 242, 560, 272], 30);
    for (let i = 0; i < 6; i++) sprite(tex('av' + i, () => rim(avatarArt(i), 8)), -350 + i * 140, 262 + Math.sin(step(t) * 8 + i) * 12, { s: .56 });
    popm();
  },
  boss(t) { const d = Math.sin(clamp((t - 23.1) / .5) * Math.PI) > .5; floor(1780);
    fig(BOSSc, { face: 'grin', look: 1, handR: d ? [255, -520] : [215, -450], handL: [-150, -300] }, 330, 1800, .9);
    const k = pop(step(t), 23.3); if (k) prop('plate', ['PROJECT X', 'light', 420, 190, 84], 780, 1350, { s: k, r: .05 });
  },
  boss2(t) { const d = Math.sin(clamp((t - 24.5) / .5) * Math.PI) > .5; floor(1780);
    fig(BOSSc, { face: 'grin', look: 1, handR: d ? [255, -520] : [215, -450], handL: [-150, -300] }, 330, 1800, .9);
    prop('plate', ['PROJECT X', 'light', 420, 190, 84], 780, 1330, { r: .05 });
    const k = pop(step(t), 24.6); if (k) prop('plate', ['PROJECT X (NEW)', 'dark', 480, 190, 66], 790, 1575, { s: k, r: -.07 });
  },
  cards(t) { sea(t, 1600); [['PROJECT X', 'light', 290, -.09], ['PROJECT X (NEW)', 'dark', 790, .08]].forEach(([n, tone, x, r], i) => { const k = pop(step(t), 25.45 + i * .15); if (k) prop('plate', [n, tone, 460, 320, 58], x, 1430 + i * 50, { s: k, r: r + wig(t, i) }); }); },
  two(t) { [['FRIDAY', 'light', 285, -.05], ['TUESDAY', 'dark', 795, .06]].forEach(([d, tone, x, r], i) => { if (t < 27.5 + i * .5) return; prop('plate', [d, tone, 440, 300, 110], x, 1430, { r }); circle(x, 1280, 24, { fill: HEX.cream, sw: 9, stroke: HEX.navy }); }); },
  stampNo(t) { confetti(t, 29.25, 540, 1450, 110, 1.2); if (t >= 29.7) prop('stampbox', ['UNCONFIRMED', 940], 540, 1420, { s: lerp(2, 1, seg(t, 29.7, .16, 'power4.in')), r: -.11 }); },
  flood(t) {
    const n = Math.floor(47 * seg(t, 31.3, 2.1, 'power1.in'));
    for (let i = 0; i < n; i++) { const x = 90 + (i * 397) % 900, y = 1700 - Math.floor(i / 6) * 62 - rnd(i) * 40; const d = seg(t, 31.3 + 2.1 * Math.sqrt((i + 1) / 47), .25, 'power2.in');
      prop('envelope', [['light', 'dark', 'light', 'red'][i % 4]], x, lerp(-100, y, d), { s: .78, r: (rnd(i + 3) - .5) * .7 }); }
    waves(t, 1600);
    if (n) { push(540, 1150); circle(0, 0, 150, { fill: HEX.navy, sw: 14, stroke: HEX.cream }); circle(0, 0, 122, { sw: 5, stroke: HEX.cream }); text(String(n), 0, -4, { size: 170, font: ANTON, weight: 400, color: HEX.cream }); popm(); }
  },
  flag(t) { if (t < 34.45) return; rect(520, 1230, 18, 420, { fill: HEX.cream }); poly([538, 1240, 790, 1315, 538, 1392], { fill: HEX.cream, sw: 9, stroke: HEX.navy }); for (let i = 1; i < 9; i++) line([550, 1248 + i * 16, 760 - Math.abs(i - 4.5) * 50, 1248 + i * 16], HEX.navy, 5); },
  noted(t) {
    floor(1780);
    fig(NOTEDc, { look: 1, handL: [-150, -290], handR: [240, -480] }, 310, 1800, .92);
    prop('phone', [1], 800, 1500, { s: .72, r: .04 });
    const k = pop(step(t), 37.28); if (k) prop('plate', ['noted.', 'dark', 300, 150, 66], 800, 1470, { s: .74 * k, rim: false });
  },
  web(t) { push(810, 330); for (let i = 0; i < 7; i++) line([270, -330, 270 - Math.cos(i * .26) * 460, -330 + Math.sin(i * .26) * 460], HEX.cream, 3, .6); for (let r = 80; r < 460; r += 66) { const p = []; for (let i = 0; i < 7; i++) p.push(270 - Math.cos(i * .26) * r, -330 + Math.sin(i * .26) * r); line(p, HEX.cream, 3, .6); } popm(); prop('envelope', ['dark'], 540, 1450, { s: 1.3, r: -.1, a: .9 }); },
  pendulum(t) {
    const d = t - 39.9, sw = Math.sin(d * 5.5) * .7 * Math.max(0, 1 - d / 1.2);
    sea(t * .15, 1620);
    prop('wood', [640, 90], 540, 1085);
    push(540, 1100, sw); twist([0, 20, 0, 430], 14); prop('gauge', [], 0, 520, { s: .72 }); popm();
  },
  ask(t) { sea(t, 1620); const k = pop(step(t), 43.0); if (!k) return; push(540, 1420, wig(t), k); prop('bubble', ['light'], 0, 0, { s: 1.9 }); prop('qmark', ['red'], 0, -36, { s: .82, rim: false }); popm(); },
  endless(t) { const len = seg(t, 44.3, 1.2, 'power2.in') * 800; push(540, 1160); rect(-300, 0, 600, len, { fill: HEX.cream, sw: 8, stroke: HEX.navy }); for (let i = 0; i < 18; i++) if (60 + i * 42 < len) line([-240, 50 + i * 42, 140 + rnd(i) * 100, 50 + i * 42], HEX.navy, 13); popm(); rect(220, 1135, 640, 50, { fill: HEX.cream, r: 25, sw: 8, stroke: HEX.navy }); },
  tags(t) {
    const j = t >= 46.38 ? Math.sin(clamp((t - 46.38) / .4) * Math.PI) * 50 : 0;
    for (let i = 0; i < 8; i++) sprite(tex('av' + i, () => rim(avatarArt(i), 8)), 185 + (i % 4) * 237, 1340 + Math.floor(i / 4) * 265 - j, { s: .82, r: wig(t, i) });
    for (let i = 0; i < 9; i++) { const k = pop(t, 46.4 + i * .05); if (k) text('@', 90 + rnd(i) * 900, i < 4 ? 110 + (i % 2) * 60 : 1125 + (i % 2) * 36, { size: 110 * k, font: ANTON, weight: 400, color: HEX.cream, sw: 12, stroke: HEX.navy }); }
  },
  thumbs(t) { [0, 1, 2].forEach(i => { if (t >= 48.0 + i * .35) prop('thumb', ['light'], 200 + i * 340, 1400 + (i % 2) * 80, { s: .9, r: wig(t, i) }); }); },
  sleeper(t) {
    floor(1780);
    fig(CAST[6], { face: 'sleep', headX: 26 }, 460, 1800, .9, { r: -.07 + wig(t) });
    for (let i = 0; i < 3; i++) if (t > 49.6 + i * .3) text('z', 720 + i * 80, 1300 - i * 85 + Math.sin(step(t) * 3 + i) * 10, { size: 90 + i * 30, font: ANTON, weight: 400, color: HEX.red, sw: 12, stroke: HEX.navy });
  },
  quest(t) { for (let i = 0; i < 6; i++) if (t > 51.5 + i * .2) prop('qmark', ['light'], 130 + i * 164, 1400 + (i % 2) * 140, { s: .5 + rnd(i) * .2, r: (rnd(i + 2) - .5) * .4 }); },
  calendar(t) { sea(t, 1640, seg(t, 53.6, .3)); if (t < 53.9) return; const y = lerp(-900, 0, seg(t, 53.9, .45, 'bounce.out')); prop('calendar', [], 540, 1420 + y, { r: wig(t) - .02 }); },
  bed(t) {
    prop('moon', [], 900, 160, { rim: false });
    for (let i = 0; i < 70; i++) { const x = 40 + rnd(i) * 1000, y = 60 + rnd(i + 30) * 1800, r = 3 + rnd(i + 4) * 7; line([x - r, y, x + r, y], HEX.cream, 2.5); line([x, y - r, x, y + r], HEX.cream, 2.5); }
    if (t < 58.3) return;
    prop('headboard', [], 540, 1530); prop('pillow', [], 540, 1590);
    fig(CAST[3], { noLegs: true, handL: [-60, -330], handR: [60, -330] }, 540, 2250, .9);
    prop('blanket', [], 540, 1910);
    prop('phone', [1], 540, 1810, { s: .32 }); hands(540, 1840, 80);
  },
  mute(t) { if (t < 61.3) return; push(540, 1450); poly([-130, -65, -58, -65, 42, -160, 42, 160, -58, 65, -130, 65], { fill: HEX.cream, sw: 10, stroke: HEX.navy }); for (let i = -5; i < 6; i++) line([-110, i * 12, -62, i * 12 - 4], HEX.navy, 5); line([95, -75, 220, 75], HEX.cream, 30); line([220, -75, 95, 75], HEX.cream, 30); popm(); },
  thumb(t) {
    const lit = t > 62.75; prop('phone', [lit ? 1 : 0], 540, 1500, { s: .92 });
    if (lit) for (let i = 0; i < 2; i++) prop('bubble', [i ? 'dark' : 'light'], 540 + (i ? 30 : -30), 1340 + i * 130, { s: .7, rim: false });
    const d = t - 62.75, k = d < 0 ? clamp(1 + d / .4) : 1 - clamp(d / .4);
    prop('finger', [], 640, 1570 + (1 - k) * 320, { r: -.3, ay: .06 });
    if (d > 0 && d < .4) circle(620, 1575, 60 + d * 350, { sw: 12, stroke: HEX.red, sa: 1 - d / .4 });
  },
  medal(t) { if (t >= 63.85) prop('medal', [true], 540, lerp(-300, 1400, seg(t, 63.85, .55, 'bounce.out')), { r: wig(t) }); },
  team(t) { floor(1745); team(1760, 6, .5, t, { lean: .04 }); prop('plate', ['1913', 'light', 320, 160, 96], 810, 1215, { r: .07 }); },
  sunrise(t) { const k = seg(t, 68.56, .7); push(540, 1780); for (let i = 0; i < 13; i++) { const a = Math.PI + i * Math.PI / 13; poly([0, 0, Math.cos(a) * 900 * k, Math.sin(a) * 900 * k, Math.cos(a + .12) * 900 * k, Math.sin(a + .12) * 900 * k], { fill: HEX.cream }); } circle(0, 0, 250 * k, { fill: HEX.cream, sw: 12, stroke: HEX.navy }); for (let r = 60; r < 240; r += 30) circle(0, 0, r * k, { sw: 6, stroke: HEX.navy }); popm(); sea(t * .3, 1700); },
  mirror(t) {
    floor(1400); team(1415, 4, .44, t, { lean: .05 });
    if (t >= 70.6) { floor(1790); team(1805, 4, .44, t, { lean: .05 }); for (let i = 0; i < 4; i++) prop('phone', [1], 250 + i * 200, 1650, { s: .11 }); }
  },
  bell(t) { if (t < 73.0) return; const d = t - 73.0, sw = Math.sin(d * 20) * .45 * Math.max(0, 1 - d / 1.4); prop('bell', [true], 540, 1180, { s: pop(t, 73.0), r: sw, ay: .08 }); },
  mess(t) { waves(t, 1580); for (let i = 0; i < 14; i++) { if (t < 76.0 + i * .2) continue; const x = 100 + (i * 331) % 900, y = 1720 - Math.floor(i / 5) * 90 + Math.sin(t * 3 + i) * 16; prop(i % 2 ? 'envelope' : 'bubble', [['light', 'dark', 'red'][i % 3]], x, y, { s: .75, r: (rnd(i + 8) - .5) * 1.1 + wig(t, i) * 3 }); } },
  hold(t) {
    const g = seg(t, 80.45, .35, 'back.out(2)'), y = 1420 - g * 90;
    floor(1815);
    twist([-40, 1110, 190, y], 26); twist([1120, 1110, 890, y], 26); prop('wood', [820, 90], 540, y + 20);
    for (let i = 0; i < 5; i++) fig(i === 2 ? NOTEDc : CAST[i], g > .5 ? { ...UP, face: i === 2 ? 'flat' : 'shock' } : STAND, 180 + i * 180, 1835, .46);
  },
  finale(t) {
    const slip = seg(t, 84.8, .35, 'bounce.out') * 46;
    sea(t * .4, 1640);
    [[140, 1], [940, 4]].forEach(([x, i]) => fig(CAST[i], x < 540 ? { face: 'grin', look: 1, handR: [280, -420] } : { face: 'grin', look: -1, handL: [-280, -420] }, x, 1710, .48));
    twist([-60, 1400, 260, 1420, 420, 1520 + slip], 34); twist([660, 1520 + slip, 820, 1420, 1140, 1370], 34);
    fig(NOTEDc, { look: 0, stance: 74, handL: [-120, -340], handR: [120, -340] }, 540, 1850 + slip * .5, .98);
    twist([410, 1520 + slip, 540, 1545 + slip, 670, 1520 + slip], 34);
    hands(540, 1530 + slip, 116);
  },
};

// ---------- typography: retro poster on red and cream, letterpress slips for the deadpan ----------
const WORDS = TOK.map(k => k[0]);
const PAPER = {
  red: () => newsArt(P.red, P.cream, .46, WORDS, 11), cream: () => newsArt(P.cream, P.navy, .17, WORDS, 23),
  navy: () => newsArt(P.navy, P.cream, .15, WORDS, 37),
};
const measure = new Map();
function widthAt100(str, font) {
  const k = font + str; if (!measure.has(k)) measure.set(k, PIXI.CanvasTextMetrics.measureText(str, new PIXI.TextStyle({ fontFamily: font, fontSize: 100, fontWeight: '400' })).width);
  return measure.get(k);
}
function layout(b, top, bottom) {
  const font = b.sarc ? MONO : ANTON;
  const rows = b.ls.map(words => {
    const str = words.map(w => b.sarc ? w.w.toLowerCase() : w.w.toUpperCase()).join(' ');
    const w100 = widthAt100(str, font);
    const size = b.sarc ? Math.min(128, 830 / w100 * 100) : Math.min(b.big ? 420 : 320, 880 / (w100 + words.length * 4) * 100);
    return { words, size, h: size * (b.sarc ? 1.5 : 1.22) };
  });
  const total = rows.reduce((s, r) => s + r.h, 0), k = Math.min(1, (bottom - top) / total);
  let y = (top + bottom) / 2 - total * k / 2;
  for (const r of rows) { r.size *= k; r.h *= k; r.y = y + r.h / 2; y += r.h; }
  return rows;
}
function inkBox(x, y, w, h, fill, edge, seed, dbl = true, shadow = true) {
  if (shadow) rect(x + 12, y + 14, w, h, { fill: 0x0C1623, a: .45, r: 14 });
  rect(x, y, w, h, { fill, r: 14 });
  const j = k => (rnd(seed * 31 + k + PULL_I * 7) - .5) * 3.2;
  const ring = (i, lw) => line([x + i + j(1), y + i + j(2), x + w - i + j(3), y + i + j(4), x + w - i + j(5), y + h - i + j(6), x + i + j(7), y + h - i + j(8), x + i + j(9), y + i + j(10)], edge, lw);
  ring(4, 4.4); if (dbl) ring(11, 2);
}
let PULL_I = 0;
function slip(x, y, w, h, seed) {   // torn paper slip with a hard shadow
  const p = [], n = Math.ceil(w / 30);
  for (let i = 0; i <= n; i++) p.push(x - w / 2 + w * i / n, y - h / 2 + (rnd(seed + i) - .5) * 14);
  for (let i = n; i >= 0; i--) p.push(x - w / 2 + w * i / n, y + h / 2 + (rnd(seed + i + 60) - .5) * 14);
  poly(p.map((v, i) => v + (i % 2 ? 16 : 12)), { fill: HEX.red });
  poly(p, { fill: HEX.cream, sw: 5, stroke: HEX.navy });
  line([x - w / 2 + 16, y - h / 2 + 16, x + w / 2 - 16, y - h / 2 + 16], HEX.navy, 3);
  line([x - w / 2 + 16, y + h / 2 - 16, x + w / 2 - 16, y + h / 2 - 16], HEX.navy, 3);
}
function typeSarc(b, t) {
  const rows = layout(b, 400, 1090);
  rows.forEach((r, ri) => {
    const all = r.words.map(w => w.w.toLowerCase()).join(' '), wAll = widthAt100(all, MONO) * r.size / 100;
    const shown = r.words.filter(w => t >= w.s - .06); if (!shown.length) return;
    const off = b.scroll ? -lerp(0, 60, seg(t, b.at, 1.8, 'none')) : 0;
    push(540, r.y + off, (rnd(b.i * 9 + ri) - .5) * .035);
    const bw = wAll + 96, bh = r.size * 1.36; inkBox(-bw / 2, -bh / 2, bw, bh, HEX.cream, HEX.navy, b.i * 11 + ri);
    text(shown.map(w => w.w.toLowerCase()).join(' '), -wAll / 2, -r.size * .05, { size: r.size, font: MONO, weight: 400, ax: 0, color: HEX.navy });
    popm();
  });
}
function stamp(str, size, w) {    // a word cut into a navy block with a double cream rule
  const bw = w + size * .34, bh = size * 1.16;
  inkBox(-bw / 2, -bh / 2, bw, bh, HEX.navy, HEX.cream, str.length * 13 + size | 0);
  text(str, 0, size * .02, { size, font: ANTON, weight: 400, color: HEX.cream });
}
function poster(str, o, size, accent, bg) {   // two-pass letterpress: offset block, then keylined face
  const face = accent ? (bg === 'red' ? HEX.navy : HEX.red) : (bg === 'cream' ? HEX.navy : HEX.cream);
  const edge = face === HEX.cream ? HEX.navy : HEX.cream, block = bg === 'cream' ? (accent ? HEX.navy : HEX.red) : HEX.navy;
  const sw = Math.max(8, Math.round(size * .075 / 2) * 2), off = Math.max(6, size * .055);
  const base = { size, font: ANTON, weight: 400, sw, ...o };
  text(str, off, off, { ...base, color: block, stroke: block });
  text(str, 0, 0, { ...base, color: face, stroke: edge });
}
function typeExcited(b, t) {
  const tall = b.art === 'flood' || b.art === 'mirror';
  const rows = layout(b, tall ? 190 : 210, tall ? 920 : b.art === 'bed' ? 1270 : b.dupe ? 920 : b.art ? 1080 : 1650);
  const maxS = Math.max(...rows.map(r => r.size));
  rows.forEach((r, ri) => {
    const gapW = r.size * .22, banner = rows.length > 1 && r.size < maxS * .6;
    const ws = r.words.map(w => widthAt100(w.w.toUpperCase(), ANTON) * r.size / 100);
    if (banner && t >= r.words[0].s - .04) { const rw = ws.reduce((a, c) => a + c, 0) + gapW * (ws.length - 1), k = seg(t, r.words[0].s - .04, .2, 'back.out(1.6)'); push(540, r.y, (rnd(b.i + ri) - .5) * .04, k); inkBox(-rw / 2 - 34, -r.size * .64, rw + 68, r.size * 1.26, HEX.cream, HEX.navy, b.i * 5 + ri, false, true); popm(); }
    let x = 540 - (ws.reduce((a, c) => a + c, 0) + gapW * (ws.length - 1)) / 2;
    r.words.forEach((w, i) => {
      const cx = x + ws[i] / 2; x += ws[i] + gapW;
      const at = w.s - .04; if (t < at) return;
      const k = seg(t, at, .22, 'back.out(1.9)'), mode = b.messy ? 3 : (b.i + ri) % 4;
      let dx = 0, dy = 0, rot = 0, s = 1;
      if (mode === 0) s = lerp(1.14, 1, seg(t, at, .14, 'power2.out'));
      else if (mode === 1) dx = 900 * (1 - seg(t, at, .18, 'power4.out'));
      else if (mode === 2) { dy = 120 * (1 - k); s = k; }
      else { s = k; rot = (rnd(b.i + ri * 7 + i) - .5) * (b.messy ? .3 : .5 * (1 - k)); }
      const raw = w.w;
      if (b.shrink === raw) s *= lerp(1, .42, seg(t, w.s + .1, 1.0, 'power1.inOut'));
      if (b.grow === raw) s *= lerp(.35, 1.1, seg(t, w.s, .7, 'back.out(1.6)'));
      const accent = !!(w.acc || (b.acc && b.acc[raw]));
      const pulse = 1 + (t > w.s && t < w.e ? .05 * Math.sin((t - w.s) / (w.e - w.s) * Math.PI) : 0);
      const str = raw.toUpperCase();
      if (b.echo === raw) for (let g = 3; g > 0; g--) if (t > w.s + g * .1) text(str, cx, r.y + g * r.size * .2, { size: r.size, font: ANTON, weight: 400, color: HEX.navy, a: .2 });
      push(cx + dx, r.y + dy, rot, s * pulse);
      if (banner) text(str, 0, 0, { size: r.size, font: ANTON, weight: 400, color: HEX.navy });
      else if (accent) stamp(str, r.size * .86, ws[i] * .86);
      else poster(str, {}, r.size, false, b.bg);
      popm();
      if (b.dupe === raw && t > w.s + .22) { push(cx + 40, r.y + r.size * 1.0, .05, pop(t, w.s + .22)); poster(str, {}, r.size, true, b.bg); popm(); }
    });
  });
}

// ---------- frame ----------
const ACTS = [[0, 'SPECIAL REPORT: FRENCH ENGINEER MEASURES ROPE. NATION GRIPPED.'], [22.35, 'BREAKING: ONE PROJECT, TWO GROUP CHATS, ZERO SOURCES OF TRUTH'],
  [31.07, 'TRAFFIC ALERT: 47 UNREAD  •  ALL URGENT  •  NONE IMPORTANT'], [42.08, 'FORECAST: SCATTERED THUMBS-UP, NO DECISIONS EXPECTED'],
  [57.44, 'AFTER HOURS: CHAT MUTED. CHAT CHECKED. CHAT CHECKED AGAIN.'], [65.72, 'SCIENCE DESK: THE 1913 ROPE DATA STILL HOLDS. SO DOES THE CHAT.'],
  [74.86, 'EDITION COMPLETE  •  REPLY “NOTED” TO CONFIRM']];
const PLATES = { red: () => plateArt('red', WORDS), navy: () => plateArt('navy', WORDS) };
function burst(t, at, cx, cy) {
  const d = t - at; if (d < 0 || d > .75) return;
  const R = 420 * seg(t, at, .4, 'power2.out'), a = 1 - clamp((d - .45) / .3);
  for (let i = 0; i < 26; i++) {
    const ang = rnd(at * 100 + i) * TAU, dist = R * (.35 + rnd(at * 100 + i + 50) * .65), x = cx + Math.cos(ang) * dist, y = cy + Math.sin(ang) * dist, colr = rnd(i + 9) > .3 ? HEX.navy : HEX.cream;
    if (rnd(i + 3) > .4) circle(x, y, 3 + rnd(i + 5) * 6, { fill: colr, a }); else line([x, y, x + Math.cos(ang) * (14 + rnd(i) * 22), y + Math.sin(ang) * (14 + rnd(i) * 22)], colr, 4, a);
  }
}
function frame(t) {
  begin();
  let i = 0; while (i + 1 < B.length && t >= B[i + 1].at - .04) i++;
  const b = B[i];
  if (b.bg !== 'navy') b.bg = 'red';
  DRAIN = 0; PULL_I = Math.floor(t * 10) % 4; usedFloor = false;
  const theme = b.sarc || b.bg === 'navy' ? 'navy' : 'red';
  sprite(tex('plate' + theme, PLATES[theme]), 0, 0, { ax: 0, ay: 0 });
  sprite(tex('boil' + theme + PULL_I, () => boilArt(theme, PULL_I)), 0, 0, { ax: 0, ay: 0 });
  let ai = 0; while (ai + 1 < ACTS.length && t >= ACTS[ai + 1][0] - .04) ai++;
  let shake = 0;
  if (!b.sarc) for (const w of b.ls.flat()) { const d = t - w.s; if (b.big && d > 0 && d < .2) shake = Math.sin(d * 90) * 22 * (1 - d / .2); }
  { const d = t - ACTS[ai][0]; if (d > 0 && d < .32) shake += Math.sin(d * 60) * 11 * (1 - d / .32) ** 2; }
  push(shake, 0);
  push(27, 10, 0, .95); if (b.art) ART[b.art](t, b); popm();
  if (usedFloor) sprite(tex('grass', () => rim(grassArt(), 0, P.navy)), 540, 1795, { ay: 1, s: .95 });
  burst(t, ACTS[ai][0], 540, 640); if (b.big) burst(t, b.at, 540, 700);
  if (b.sarc) typeSarc(b, t);
  else if (b.stampIn) { if (t >= b.at - .02) prop('stampbox', ['CONCLUSION.', 940], 540, 900, { s: lerp(2.2, 1, seg(t, b.at - .02, .16, 'power4.in')), r: -.1 }); }
  else typeExcited(b, t);
  popm();
  // masthead, ticker and the edition's progress
  inkBox(56, 48, 968, 74, HEX.cream, HEX.navy, 3, false, false);
  text(`THE GROUP CHAT GAZETTE  •  PART ${ai + 1}/7  •  RE-INKED EDITION`, 540, 86, { size: 25, font: 'Inter', weight: 800, color: HEX.navy, spacing: 1 });
  inkBox(56, 1748, 968, 66, HEX.navy, HEX.cream, 5, false, false);
  const tk = ACTS[ai][1], tw = widthAt100(tk, 'Inter') * .22;
  text(tk, 540, 1782, { size: Math.min(22, 22 * 900 / tw), font: 'Inter', weight: 800, color: HEX.cream });
  rect(64, 1830, 952 * clamp(t / 86), 8, { fill: HEX.cream });
  sprite(tex('wear', wearArt), 0, 0, { ax: 0, ay: 0, a: .7 });
  // paper rip between sections
  for (const at of [22.28, 31.0, 57.36, 65.62, 74.8]) {
    const d = (t - at) / .13; if (Math.abs(d) >= 1) continue;
    const y = d * 2400, p = [];
    for (let j = 0; j <= 20; j++) p.push(j * 60 - 60, y - 120 + rnd(j + at) * 90);
    for (let j = 20; j >= 0; j--) p.push(j * 60 - 60, y + 2040 + rnd(j + at + 40) * 90);
    poly(p, { fill: HEX.cream, sw: 14, stroke: HEX.navy });
  }
  if (t > 85.35) { const k = seg(t, 85.35, .6, 'power2.in'); rect(0, 0, W, H * k / 2, { fill: HEX.navy }); rect(0, H - H * k / 2, W, H * k / 2, { fill: HEX.navy }); }
  end();
}
