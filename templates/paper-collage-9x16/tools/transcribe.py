"""Rough offline transcript of a voiceover, for when the user sends an MP3 without its script.
   python3 tools/transcribe.py voiceover.mp3
Prints one line per stretch of speech with its time. Pocketsphinx mishears words (names, slang, numbers),
so never build from this: show it to the user and ask for the exact script, or for corrections."""
import sys, subprocess, re, tempfile, os, wave
from pocketsphinx import Decoder
src = sys.argv[1]; wav = os.path.join(tempfile.mkdtemp(), 'vo16.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ar', '16000', '-ac', '1', wav], check=True)
log = subprocess.run(['ffmpeg', '-i', wav, '-af', 'silencedetect=n=-35dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
w = wave.open(wav); sr = 16000; data = w.readframes(w.getnframes()); dur = len(data) / 2 / sr
segs, cur = [], 0.0
for a, b in zip(ss, se):
    if a - cur > .15: segs.append((cur, a))
    cur = b
if dur - cur > .15: segs.append((cur, dur))
d = Decoder(samprate=sr)
for a, b in segs:
    d.start_utt(); d.process_raw(data[int(a * sr) * 2:int(b * sr) * 2], full_utt=True); d.end_utt()
    h = d.hyp(); print(f"{a:6.2f}-{b:6.2f}  {h.hypstr if h else ''}")
