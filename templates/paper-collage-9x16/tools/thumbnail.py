"""9:16 thumbnail from the episode's own art (stage 13).
   python3 tools/thumbnail.py episodes/<id> --time 51.3 --title "NOBODY" "IS WATCHING" --block "YOU." \
       --stamp "ONLY 23% NOTICED" --host surp --out thumbnail.jpg [--landscape]
Renders one frame of the art with the type and presenter turned off, then prints a poster title over it:
cream Anton rows with a navy offset shadow, an optional last word in a red block, one red stamp with the hook,
and the presenter cutout in the lower-left corner. Everything stays above the bottom 18% (y < 1575).
Run from the template folder (it calls render.js). Needs: pip install fonttools brotli pillow."""
import argparse, os, shutil, subprocess, sys, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont

ap = argparse.ArgumentParser()
ap.add_argument('ep'); ap.add_argument('--time', type=float, required=True)
ap.add_argument('--title', nargs='+', required=True); ap.add_argument('--block', default='')
ap.add_argument('--stamp', default=''); ap.add_argument('--host', default='')
ap.add_argument('--out', default='thumbnail.jpg'); ap.add_argument('--landscape', action='store_true')
a = ap.parse_args()
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ep = os.path.abspath(a.ep)

# 1. art-only still
tmp = ep.rstrip('/') + '_thumb'
shutil.rmtree(tmp, ignore_errors=True); shutil.copytree(ep, tmp, ignore=shutil.ignore_patterns('stills', '*.wav', '*.mp4'))
with open(os.path.join(tmp, 'episode.js'), 'a') as f: f.write('\nEP.hosts = []; EP.fullHosts = {}; typeBlock = function () {};\n')
subprocess.run(['node', 'render.js', 'stills', str(a.time), tmp], cwd=here, check=True)
still = sorted(glob.glob(os.path.join(tmp, 'stills', '*.jpg')))[-1]
base = Image.open(still).convert('RGBA'); W, H = base.size; artonly = base.convert('RGB')

# 2. fonts (woff2 -> ttf for Pillow)
def ttf(pkg, file):
    out = f'/tmp/{file}.ttf'
    if not os.path.exists(out):
        t = TTFont(os.path.join(here, 'node_modules/@fontsource', pkg, 'files', file + '.woff2')); t.flavor = None; t.save(out)
    return out
ANTON = ttf('anton', 'anton-latin-400-normal')
CREAM, NAVY, RED = (244, 239, 227, 255), (24, 40, 80, 255), (197, 53, 31, 255)

def fit(txt, maxw, start, font=ANTON):
    s = start
    while ImageFont.truetype(font, s).getlength(txt) > maxw: s -= 4
    return ImageFont.truetype(font, s)
def shadow(im, alpha=.45, r=10):
    s = Image.new('RGBA', im.size, (8, 10, 24, 0)); s.putalpha(im.split()[3].point(lambda v: int(v * alpha))); return s.filter(ImageFilter.GaussianBlur(r))

layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
cx = lambda w: (W - 120 - w) / 2 + 60          # centred inside the phone-app safe zone (right 120 px kept clear)
def row(txt, y, maxw, size):
    f = fit(txt, maxw, size); x = cx(f.getlength(txt)); y -= d.textbbox((x, y), txt, font=f)[1] - y
    d.text((x + 12, y + 14), txt, font=f, fill=NAVY); d.text((x, y), txt, font=f, fill=CREAM, stroke_width=8, stroke_fill=NAVY)
    return d.textbbox((x, y), txt, font=f)[3]

# 3. title: first row biggest, keep the whole block above the art panel (~y 820)
y = 90
for i, t in enumerate(a.title): y = row(t, y, 840, 250 if i == 0 else 190) + (34 if i == 0 else 44)
if a.block:
    f = fit(a.block, 480, 210); x = cx(f.getlength(a.block)); bb = d.textbbox((x, y), a.block, font=f); y2 = y - (bb[1] - y)
    bb = d.textbbox((x, y2), a.block, font=f); box = [bb[0] - 40, bb[1] - 30, bb[2] + 40, bb[3] + 30]
    d.rectangle([box[0] + 14, box[1] + 16, box[2] + 14, box[3] + 16], fill=NAVY); d.rectangle(box, fill=RED, outline=CREAM, width=9)
    d.text((x, y2), a.block, font=f, fill=CREAM); y = box[3]
if y > 840: print(f'warning: title ends at y={y}; it may cover the art. Shorten it.', file=sys.stderr)
out = Image.alpha_composite(base, layer)

# 4. the hook stamp, lower right
if a.stamp:
    st = Image.new('RGBA', (500, 160), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    sd.rectangle([8, 8, 492, 152], fill=CREAM, outline=RED, width=12); sd.rectangle([26, 26, 474, 134], outline=RED, width=4)
    fs = fit(a.stamp, 410, 86); b = sd.textbbox((0, 0), a.stamp, font=fs)
    sd.text(((500 - (b[2] - b[0])) / 2 - b[0], (160 - (b[3] - b[1])) / 2 - b[1]), a.stamp, font=fs, fill=RED)
    st = st.rotate(8, expand=True, resample=Image.BICUBIC); out.alpha_composite(shadow(st), (514, 1378)); out.alpha_composite(st, (500, 1360))

# 5. presenter, lower left
if a.host:
    p = os.path.join(ep, 'cast', a.host + '.webp')
    h = Image.open(p).convert('RGBA'); h = h.resize((360, int(h.height * 360 / h.width)), Image.LANCZOS).rotate(-4, expand=True, resample=Image.BICUBIC)
    hy = 1575 - h.height; out.alpha_composite(shadow(h, .5, 14), (46, hy + 20)); out.alpha_composite(h, (30, hy))

out = out.convert('RGB'); out.save(a.out, quality=92); print('wrote', a.out)
if a.landscape:   # 1280x720: the same art, title left, presenter right
    L = Image.new('RGB', (1280, 720), (24, 40, 80)); art = artonly.crop((60, 640, 1020, 1575)); art = art.resize((int(art.width * 720 / art.height), 720), Image.LANCZOS)
    L.paste(art, (1280 - art.width, 0)); ld = ImageDraw.Draw(L); y = 70
    for t in a.title + ([a.block] if a.block else []):
        f = fit(t, 1280 - art.width - 90, 170); ld.text((50 + 8, y + 10), t, font=f, fill=(0, 0, 0)); ld.text((50, y), t, font=f, fill=CREAM[:3]); y += int(f.size * 1.08)
    lo = os.path.splitext(a.out)[0] + '_16x9.jpg'; L.save(lo, quality=92); print('wrote', lo)
shutil.rmtree(tmp, ignore_errors=True)
