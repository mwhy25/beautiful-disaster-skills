#!/usr/bin/env python3
"""Cut a presenter's poses and expressions out of a character or emotion sheet and reprint them as paper cutouts
in the episode inks (blacks -> navy, paper -> cream, reds stay red), with a scissored cream edge and a soft shadow.

  python3 tools/cut_character.py SHEET.png BOXES.json OUT_DIR [--mode rembg|flood] [--scale 2]

BOXES.json: {"e_bored": [x0, y0, x1, y1], ...} in sheet pixels; crop above any printed labels.
--mode rembg  (default) background removal tuned for anime line art (pip install rembg; downloads isnet-anime once).
              Best when figures sit on coloured comic panels. Busy panels may leave some backing: it reads as torn paper.
--mode flood  removes light, low-saturation paper connected to the crop border. Best for figures on plain paper.
Writes OUT_DIR/<name>.webp. Check every cutout on a dark background before using it.
"""
import argparse, json, os, numpy as np, cv2
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('sheet'); ap.add_argument('boxes'); ap.add_argument('out')
ap.add_argument('--mode', default='rembg'); ap.add_argument('--scale', type=int, default=2); A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
navy = np.array([16, 27, 58.]); cream = np.array([244, 239, 227.]); red = np.array([197, 53, 31.])
src = Image.open(A.sheet).convert('RGB'); S = A.scale
sess = None
if A.mode == 'rembg':
    from rembg import new_session, remove; sess = new_session('isnet-anime')
def mask_of(crop):
    c = np.asarray(crop).astype(int); h, w, _ = c.shape
    if A.mode == 'rembg':
        a = np.asarray(remove(crop, session=sess))[..., 3].astype(float) / 255
        fg = (cv2.GaussianBlur(a, (0, 0), 2) > .45).astype(np.uint8)
    else:
        mx, mn = c.max(2), c.min(2); light = ((mx > 185) & ((mx - mn) < 38)).astype(np.uint8)
        n, lab = cv2.connectedComponents(light, connectivity=4); bg = np.zeros((h, w), np.uint8)
        for b in set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}: bg[lab == b] = 1
        fg = (1 - bg).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg); fg = (lab == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    pd = np.pad(fg, 1); m = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(pd, m, (0, 0), 2)
    return (pd[1:-1, 1:-1] != 2).astype(np.uint8)
for name, (x0, y0, x1, y1) in json.load(open(A.boxes)).items():
    crop = src.crop((x0, y0, x1, y1)); c = np.asarray(crop).astype(float); h, w, _ = c.shape; fg = mask_of(crop)
    big = cv2.resize(c.astype(np.uint8), (w * S, h * S), interpolation=cv2.INTER_CUBIC).astype(float)
    big = cv2.addWeighted(big, 1.4, cv2.GaussianBlur(big, (0, 0), 1.6), -.4, 0)
    fgb = (cv2.GaussianBlur(cv2.resize(fg * 255, (w * S, h * S)), (5, 5), 0) > 127).astype(np.uint8)
    r, g, b = big[..., 0], big[..., 1], big[..., 2]; l = np.clip((.3 * r + .59 * g + .11 * b) / 255, 0, 1)
    redness = np.clip((r - np.maximum(g, b)) / 255 * 2.4, 0, 1)
    l2 = (np.clip((l - .1) * 1.3, 0, 1) ** 1.35)[..., None]
    out = (navy + (cream - navy) * l2) * (1 - redness[..., None]) + np.clip(red * np.clip(l[..., None] * 1.7, .6, 1.1), 0, 255) * redness[..., None]
    pad = 50; H, Wd = h * S + pad * 2, w * S + pad * 2
    mask = np.zeros((H, Wd), np.uint8); mask[pad:pad + h * S, pad:pad + w * S] = fgb
    edge = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
    cnt = max(cv2.findContours(edge, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)
    poly = cnt[::12, 0, :] + np.random.default_rng(len(name)).integers(-3, 4, (len(cnt[::12]), 2))
    e2 = np.zeros_like(edge); cv2.fillPoly(e2, [poly.astype(np.int32)], 1)
    rgba = np.zeros((H, Wd, 4)); sh = np.roll(cv2.GaussianBlur(e2.astype(float), (0, 0), 15), (22, 8), (0, 1)); rgba[..., 3] = sh * .45 * 255
    p = e2.astype(bool); rgba[p, :3] = [247, 243, 233]; rgba[p, 3] = 255
    inner = mask.astype(bool); full = np.zeros((H, Wd, 3)); full[pad:pad + h * S, pad:pad + w * S] = out; rgba[inner, :3] = full[inner]
    Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(A.out, name + '.webp'), quality=90, method=6)
    print(name, Wd, H)
