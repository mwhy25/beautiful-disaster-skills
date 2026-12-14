// Turn a paper-collage episode into a HyperFrames project (stage 11, default renderer).
//   node tools/hf_build.js EPISODE_DIR OUT_DIR [--test START DURATION]
// The engine's frame(t) is a pure function of time, so HyperFrames drives it two ways at once:
// a paused GSAP master timeline registered on window.__timelines (onUpdate draws the frame) and
// an hf-seek listener. Async setup (fonts, cutouts, Pixi init) is one window.__hf.buildReady promise.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const [epArg, outArg, flag, tStart, tDur] = process.argv.slice(2);
const ep = path.resolve(epArg), out = path.resolve(outArg);
const test = flag === '--test', OFF = test ? +tStart : 0;
const src = fs.readFileSync(path.join(ep, 'episode.js'), 'utf8');
const FULL = +src.match(/duration:\s*([\d.]+)/)[1], DUR = test ? +tDur : FULL;
const LIB = ['engine.js', 'art.js', 'figs.js', 'plate.js', 'type.js', 'cards.js', 'kinetic.js'];
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };

fs.mkdirSync(out, { recursive: true });
cp(path.join(dir, 'node_modules/pixi.js/dist/pixi.min.js'), path.join(out, 'vendor/pixi.min.js'));
cp(path.join(dir, 'node_modules/gsap/dist/gsap.min.js'), path.join(out, 'vendor/gsap.min.js'));
for (const f of LIB) cp(path.join(dir, 'lib', f), path.join(out, 'lib', f));
cp(path.join(dir, 'lib/core.js'), path.join(out, 'lib/core.js'));
fs.writeFileSync(path.join(out, 'episode/data.js'.replace('episode/', '')), 'const TOK = ' + fs.readFileSync(path.join(ep, 'tokens.json'), 'utf8') + ';\n' +
  (fs.existsSync(path.join(ep, 'headlines.json')) ? 'window.HEADLINES = ' + fs.readFileSync(path.join(ep, 'headlines.json'), 'utf8') + ';\n' : ''));
cp(path.join(ep, 'episode.js'), path.join(out, 'episode.js'));
const faces = [['Oswald', 'oswald', 700], ['Inter', 'inter', 600], ['Inter', 'inter', 700], ['Inter', 'inter', 800], ['Anton', 'anton', 400], ['PlayfairBlack', 'playfair-display', 900, 'normal', 400], ['PlayfairItalic', 'playfair-display', 700, 'italic', 400], ['FellItalic', 'im-fell-english', 400, 'italic', 400]];
for (const [, pkg, w, st = 'normal'] of faces) cp(path.join(dir, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-${st}.woff2`), path.join(out, `fonts/${pkg}-latin-${w}-${st}.woff2`));
const imgs = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.(png|webp|jpg)$/.test(f)) : [];
const cast = imgs(path.join(ep, 'cast')), pics = imgs(path.join(ep, 'images'));
cast.forEach(f => cp(path.join(ep, 'cast', f), path.join(out, 'cast', f)));
pics.forEach(f => cp(path.join(ep, 'images', f), path.join(out, 'images', f)));
if (fs.existsSync(path.join(ep, 'final_mix.wav'))) cp(path.join(ep, 'final_mix.wav'), path.join(out, 'audio/final_mix.wav'));

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>The Beautiful Disaster — ${path.basename(ep)}</title>
<style>html,body{margin:0;background:#182850;overflow:hidden}#root{position:relative;width:1080px;height:1920px;overflow:hidden}#root canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}</style>
</head>
<body>
<div id="root" data-composition-id="root" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920" data-fps="30">
  <audio id="mix" src="audio/final_mix.wav" data-start="0" data-duration="${DUR}" data-media-start="${OFF}" data-volume="1"></audio>
</div>
<script src="vendor/pixi.min.js"></script>
<script src="vendor/gsap.min.js"></script>
<script src="data.js"></script>
${LIB.map(f => `<script src="lib/${f}"></script>`).join('\n')}
<script src="episode.js"></script>
<script src="lib/core.js"></script>
<script>
(() => {
  const OFF = ${OFF}, DUR = ${DUR};
  const CAST = ${JSON.stringify(cast)}, PICS = ${JSON.stringify(pics)};
  const FACES = ${JSON.stringify(faces)};
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  let app = null, draw = () => {};
  async function setup() {
    window.CHAR_IMG = {}; for (const f of CAST) CHAR_IMG[f.replace(/\\.\\w+$/, '')] = await load('cast/' + f);
    window.IMAGES = {}; for (const f of PICS) IMAGES[f.replace(/\\.\\w+$/, '')] = await load('images/' + f);
    window.PORTRAIT = IMAGES.portrait;
    for (const [fam, pkg, w, st = 'normal', as = w] of FACES) { const ff = new FontFace(fam, \`url(fonts/\${pkg}-latin-\${w}-\${st}.woff2)\`, { weight: String(as) }); await ff.load(); document.fonts.add(ff); }
    app = new PIXI.Application();
    await app.init({ width: W, height: H, background: C.ink, antialias: true, preference: 'webgl', autoStart: false, preserveDrawingBuffer: true, resolution: 1 });
    document.getElementById('root').appendChild(app.canvas);
    root = new PIXI.Container(); app.stage.addChild(root);
    // paper grain and vignette, seeded (same as render.js)
    const g = document.createElement('canvas'); g.width = W; g.height = H; const x = g.getContext('2d'), im = x.createImageData(W, H);
    let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) { const v = 120 + rand() * 135;
      for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((yy + oy) * W + xx + ox) * 4; im.data[i] = v; im.data[i + 1] = v - 4; im.data[i + 2] = v - 12; im.data[i + 3] = 255; } }
    x.putImageData(im, 0, 0);
    const grain = new PIXI.Sprite(PIXI.Texture.from(g)); grain.alpha = .14; grain.blendMode = 'multiply'; app.stage.addChild(grain);
    const v = document.createElement('canvas'); v.width = W; v.height = H; const vx = v.getContext('2d');
    const gr = vx.createRadialGradient(540, 960, 500, 540, 960, 1200); gr.addColorStop(0, 'rgba(28,27,24,0)'); gr.addColorStop(1, 'rgba(28,27,24,.22)');
    vx.fillStyle = gr; vx.fillRect(0, 0, W, H); app.stage.addChild(new PIXI.Sprite(PIXI.Texture.from(v)));
    draw = t => { frame(OFF + t); app.renderer.render(app.stage); };
    draw(0);
  }
  const ready = setup();
  window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady.engine = ready;
  // the master clock: a paused GSAP timeline the HyperFrames runtime seeks frame by frame
  const clock = { t: 0 }, tl = gsap.timeline({ paused: true });
  tl.to(clock, { t: DUR, duration: DUR, ease: 'none', onUpdate: () => draw(clock.t) }, 0);
  window.__timelines = window.__timelines || {}; window.__timelines.root = tl;
  window.addEventListener('hf-seek', e => draw(e.detail.time));
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('wrote', path.join(out, 'index.html'), 'duration', DUR, 'offset', OFF);
