#!/usr/bin/env python3
"""Contact sheet of stills, labelled by time: python3 tools/sheet.py EPISODE_DIR/stills OUT_PREFIX [per_sheet=12]"""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
f = sorted(glob.glob(sys.argv[1] + '/*.jpg')); out = sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 12
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except Exception: font = None
for k in range(0, len(f), per):
    ch = f[k:k + per]; cols = 6; rows = (len(ch) + cols - 1) // cols
    im = Image.new('RGB', (cols * 366, rows * 690), (20, 20, 20)); d = ImageDraw.Draw(im)
    for i, p in enumerate(ch):
        x, y = (i % cols) * 366, (i // cols) * 690; im.paste(Image.open(p).resize((360, 640)), (x + 3, y + 3))
        d.text((x + 10, y + 648), '%.1f s' % (int(p[-8:-4]) / 10), fill=(240, 235, 220), font=font)
    im.save(f'{out}_{k // per + 1}.jpg', quality=88); print(f'{out}_{k // per + 1}.jpg')
