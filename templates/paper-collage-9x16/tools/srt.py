"""Subtitles from the word timings.
   python3 tools/srt.py episodes/<id>          -> episodes/<id>/episode.srt
One cue per script line (two cues if it needs more than 2 rows), max 42 characters per row."""
import json, sys, os
ep = sys.argv[1]
tok = json.load(open(os.path.join(ep, 'tokens.json')))
lines = [l.strip() for l in open(os.path.join(ep, 'script.txt'), encoding='utf-8') if l.strip()]
def ts(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{sec:02},{ms:03}"
def rows(words):
    r = ['']
    for x in words:
        if r[-1] and len(r[-1]) + len(x) + 1 > 42: r.append(x)
        else: r[-1] = (r[-1] + ' ' + x).strip()
    return r
out, k = [], 0
for l in lines:
    words = l.split(); n = len(words); a, b = tok[k][1], tok[k + n - 1][2]
    rr = rows(words)
    if len(rr) <= 2: out.append((a, b, '\n'.join(rr)))
    else:
        h = n // 2; mid = tok[k + h][1]
        out.append((a, mid - .02, '\n'.join(rows(words[:h])))); out.append((mid, b, '\n'.join(rows(words[h:]))))
    k += n
assert k == len(tok), f'script has {k} words, tokens.json has {len(tok)}'
open(os.path.join(ep, 'episode.srt'), 'w', encoding='utf-8').write('\n'.join(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n" for i, (a, b, t) in enumerate(out, 1)))
print(len(out), 'cues ->', os.path.join(ep, 'episode.srt'))
