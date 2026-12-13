#!/usr/bin/env python3
"""Measure how much of the screen changes between frames: a flash test for eye strain.
  python3 tools/flashcheck.py VIDEO.mp4
Reports frames whose average change exceeds 25/255 and frames where more than 60% / 30% of the screen changes hard.
Target: zero >60% frames outside the act wipes; camera glides and sliding paper show up as moderate change, not flashes."""
import subprocess, sys, numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
d = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(float)
diff = np.abs(np.diff(d, axis=0)).mean((1, 2)); ch = (np.abs(np.diff(d, axis=0)) > 40).mean((1, 2))
print(f'frames {len(d)} | avg jump >25: {(diff > 25).sum()} | >60% of screen: {(ch > .6).sum()} | >30%: {(ch > .3).sum()} | worst {diff.max():.1f} at {diff.argmax() / 30:.2f}s')
for i in np.where(ch > .3)[0]: print(f'  {i / 30:7.2f}s  {ch[i] * 100:4.0f}% of screen')
