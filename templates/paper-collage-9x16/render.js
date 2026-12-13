// Paper-collage 9:16 renderer. Usage (EP = episode folder, default ./example):
//   node render.js stills 1.5,8.2,30      [EP]   -> EP/stills/tNNNN.jpg
//   node render.js auto                   [EP]   -> one still per scene, once all its words are on screen
//   node render.js range <f0> <f1> out.mp4 [EP]  -> frames f0..f1-1 (30 fps), silent H.264
//   node render.js cues                   [EP]   -> EP/cues.json (sound cues + sarcastic spans) for tools/audio.py
//   node render.js tokens                 [EP]   -> prints every word token with its number and time
// Episode folder: episode.js, tokens.json, cast/*.png|webp (host cutouts, named by file), images/*.png|webp
// (window.IMAGES[name]; images/portrait.* also becomes PORTRAIT for the 'portrait' card).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const dir = __dirname;
const LIB = ['engine.js', 'art.js', 'figs.js', 'plate.js', 'type.js', 'cards.js', 'kinetic.js'];
const FPS = 30;

const dataURL = f => `data:image/${f.endsWith('.webp') ? 'webp' : f.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64');
const imgMap = d => fs.existsSync(d) ? Object.fromEntries(fs.readdirSync(d).filter(f => /\.(png|webp|jpg)$/.test(f)).map(f => [f.replace(/\.\w+$/, ''), dataURL(path.join(d, f))])) : {};

async function boot(ep) {
  const srv = http.createServer((q, r) => {
    const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]));
    if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><meta charset=utf-8><body></body>'); }
    fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'font/woff2'); r.end(d); });
  });
  await new Promise(res => srv.listen(0, res));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://localhost:${srv.address().port}/`);
  for (const s of ['node_modules/pixi.js/dist/pixi.min.js', 'node_modules/gsap/dist/gsap.min.js']) await page.addScriptTag({ url: '/' + s });
  await page.addScriptTag({ content: 'const TOK = ' + fs.readFileSync(path.join(ep, 'tokens.json'), 'utf8') });
  const hl = path.join(ep, 'headlines.json'); if (fs.existsSync(hl)) await page.addScriptTag({ content: 'window.HEADLINES = ' + fs.readFileSync(hl, 'utf8') });
  for (const s of LIB) await page.addScriptTag({ url: '/lib/' + s });
  await page.addScriptTag({ content: fs.readFileSync(path.join(ep, 'episode.js'), 'utf8') });
  await page.addScriptTag({ url: '/lib/core.js' });
  await page.addScriptTag({ content: `window.CHAR_SRC = ${JSON.stringify(imgMap(path.join(ep, 'cast')))}; window.IMG_SRC = ${JSON.stringify(imgMap(path.join(ep, 'images')))};` });
  await page.evaluate(async (dur) => {
    const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    window.CHAR_IMG = {}; for (const [n, s] of Object.entries(CHAR_SRC)) CHAR_IMG[n] = await load(s);
    window.IMAGES = {}; for (const [n, s] of Object.entries(IMG_SRC)) IMAGES[n] = await load(s);
    window.PORTRAIT = IMAGES.portrait;
    const faces = [['Oswald', 'oswald', 700], ['Inter', 'inter', 600], ['Inter', 'inter', 700], ['Inter', 'inter', 800], ['Anton', 'anton', 400], ['PlayfairBlack', 'playfair-display', 900, 'normal', 400], ['PlayfairItalic', 'playfair-display', 700, 'italic', 400], ['FellItalic', 'im-fell-english', 400, 'italic', 400]];
    for (const [fam, pkg, w, st = 'normal', as = w] of faces) {
      const f = new FontFace(fam, `url(/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-${st}.woff2)`, { weight: String(as) });
      await f.load(); document.fonts.add(f);
    }
    const app = new PIXI.Application();
    await app.init({ width: W, height: H, background: C.ink, antialias: true, preference: 'webgl', autoStart: false });
    root = new PIXI.Container(); app.stage.addChild(root);
    // paper grain and vignette, seeded
    const g = document.createElement('canvas'); g.width = W; g.height = H; const x = g.getContext('2d');
    const im = x.createImageData(W, H);
    let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) {
      const v = 120 + rand() * 135;
      for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((yy + oy) * W + xx + ox) * 4; im.data[i] = v; im.data[i + 1] = v - 4; im.data[i + 2] = v - 12; im.data[i + 3] = 255; }
    }
    x.putImageData(im, 0, 0);
    const grain = new PIXI.Sprite(PIXI.Texture.from(g)); grain.alpha = .14; grain.blendMode = 'multiply'; app.stage.addChild(grain);
    const v = document.createElement('canvas'); v.width = W; v.height = H; const vx = v.getContext('2d');
    const gr = vx.createRadialGradient(540, 960, 500, 540, 960, 1200); gr.addColorStop(0, 'rgba(28,27,24,0)'); gr.addColorStop(1, 'rgba(28,27,24,.22)');
    vx.fillStyle = gr; vx.fillRect(0, 0, W, H); app.stage.addChild(new PIXI.Sprite(PIXI.Texture.from(v)));
    const master = gsap.timeline({ paused: true }), clock = { t: 0 };
    master.to(clock, { t: dur, duration: dur, ease: 'none' });
    window.renderAt = f => { master.seek(f / 30, false); frame(clock.t); app.renderer.render(app.stage); return app.canvas.toDataURL('image/jpeg', .94); };
  }, 600);
  return { page, browser, srv, errors };
}

(async () => {
  const args = process.argv.slice(2), mode = args[0];
  const epArg = { stills: args[2], auto: args[1], cues: args[1], tokens: args[1], range: args[4] }[mode];
  const ep = path.resolve(epArg || path.join(dir, 'example'));
  if (mode === 'tokens') { JSON.parse(fs.readFileSync(path.join(ep, 'tokens.json'))).forEach((t, i) => console.log(i, t[0], t[1].toFixed(2))); return; }
  const { page, browser, srv, errors } = await boot(ep);
  const grab = async f => Buffer.from((await page.evaluate(f => renderAt(f), f)).split(',')[1], 'base64');
  const stillDir = path.join(ep, 'stills'), save = async (t, name) => { fs.mkdirSync(stillDir, { recursive: true }); fs.writeFileSync(path.join(stillDir, name), await grab(Math.round(t * FPS))); };
  if (mode === 'auto') {
    const ts = await page.evaluate(() => SCN.map(s => +Math.max(s.a + .3, Math.min(s.T - .45, TK[s.i1][1] + .4)).toFixed(2)));
    for (const t of ts) await save(t, `t${String(Math.round(t * 10)).padStart(4, '0')}.jpg`);
  } else if (mode === 'stills') {
    for (const t of args[1].split(',').map(Number)) await save(t, `t${String(Math.round(t * 10)).padStart(4, '0')}.jpg`);
  } else if (mode === 'cues') {
    fs.writeFileSync(path.join(ep, 'cues.json'), JSON.stringify(await page.evaluate(() => { frame(0); return { cues: sfxCues(), sarc: sarcSpans(), duration: EP.duration }; })));
    console.log('wrote', path.join(ep, 'cues.json'));
  } else if (mode === 'range') {
    const [f0, f1, out] = [+args[1], +args[2], args[3]];
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      if (!ff.stdin.write(await grab(f))) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log('frame', f);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  } else console.log('modes: stills | auto | range | cues | tokens');
  if (errors.length) console.log('ERRORS', errors.slice(0, 5)); else console.log('no page errors');
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
