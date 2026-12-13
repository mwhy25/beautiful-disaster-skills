#!/usr/bin/env python3
"""Word timings for the kinetic type: force-align the voiceover to the script.

  python3 tools/align.py EPISODE_DIR VOICEOVER.mp3

EPISODE_DIR/script.txt   one line of narration per line, exactly as it should appear on screen
                         (strip performance tags like [sarcastic] first).
EPISODE_DIR/spoken.json  optional: how display tokens are spoken, e.g. {"9:47": "nine forty seven", "p.m.,": "p m"}
EPISODE_DIR/lexicon.json optional: pronunciations for words the dictionary lacks (CMU phones),
                         e.g. {"ringelmann": "R IH NG G AH L M AH N"}
Writes EPISODE_DIR/tokens.json: [[display token, start s, end s], ...] and prints each line's span.
Needs: pip install pocketsphinx (offline, CMU US English model), ffmpeg.
"""
import json, re, subprocess, sys, os
from pocketsphinx import Decoder
ep, vo = sys.argv[1], sys.argv[2]
lines = [l.strip() for l in open(os.path.join(ep, 'script.txt'), encoding='utf8') if l.strip()]
spoken = json.load(open(os.path.join(ep, 'spoken.json'))) if os.path.exists(os.path.join(ep, 'spoken.json')) else {}
lex = json.load(open(os.path.join(ep, 'lexicon.json'))) if os.path.exists(os.path.join(ep, 'lexicon.json')) else {}
def norm(tok):
    t = spoken.get(tok, tok).replace('-', ' ').replace('’', "'").replace('‘', "'")
    return re.sub(r"[^a-z' ]", ' ', t.lower()).split()
toks = [d for l in lines for d in l.split()]
words = [w for d in toks for w in norm(d)]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
d = Decoder(samprate=16000, bestpath=False, beam=1e-100, wbeam=1e-80, pbeam=1e-100, loglevel='FATAL')
for w, p in lex.items(): d.add_word(w.lower(), p, True)
miss = sorted({w for w in words if d.lookup_word(w) is None})
if miss: sys.exit('Not in the dictionary, add to lexicon.json: ' + ', '.join(miss))
d.set_align_text(' '.join(words)); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [(x.start_frame / 100, (x.end_frame + 1) / 100, re.sub(r'\(\d\)', '', x.word)) for x in d.seg() if not x.word.startswith(('<', '[', '+'))]
if len(segs) != len(words): sys.exit(f'alignment returned {len(segs)} words for {len(words)}; check the script matches the voiceover')
out, i = [], 0
for tok in toks:
    n = len(norm(tok)); out.append([tok, segs[i][0], segs[i + n - 1][1]]); i += n
json.dump(out, open(os.path.join(ep, 'tokens.json'), 'w'), ensure_ascii=False)
k = 0
for l in lines:
    n = len(l.split()); print(f'{k:4d}-{k + n - 1:<4d} {out[k][1]:6.2f}-{out[k + n - 1][2]:6.2f}  {l}'); k += n
print(len(out), 'tokens ->', os.path.join(ep, 'tokens.json'))
