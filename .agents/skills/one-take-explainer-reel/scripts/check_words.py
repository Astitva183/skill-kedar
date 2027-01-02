#!/usr/bin/env python3
"""List the spoken words that sound effects cover. An agent cannot hear the mix, so measure every word.

  python check_words.py voice.wav voice.json mix.wav-or-mp4 [limit-in-dB, default 5]

Compares voice and effects between 300 and 4500 Hz, where speech is understood, during each word.
Fix covered key words first. Small words (a, the) just under the limit are usually fine. Needs numpy and ffmpeg.
"""
import json, subprocess, sys
import numpy as np

SR = 24000
def sound(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def speech_band(x):
    s, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR)
    return np.sqrt((np.abs(s[(f > 300) & (f < 4500)]) ** 2).sum()) + 1e-9

if len(sys.argv) < 4: sys.exit(__doc__)
voice, mix, limit = sound(sys.argv[1]), sound(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else 5.0
n = min(len(voice), len(mix)); voice, mix = voice[:n], mix[:n]
c = np.fft.irfft(np.fft.rfft(mix, 2 * n) * np.conj(np.fft.rfft(voice, 2 * n))); k = int(np.argmax(c)); voice = np.roll(voice, k - 2 * n if k > n else k); lag = (k - 2 * n if k > n else k) / SR
words = [(w[0], w[1], bool(w[2]), p["end"]) for p in json.load(open(sys.argv[2]))["phrases"] for w in p["words"]]; words.sort()
bad, total = [], 0
for i, (at, text, key, end) in enumerate(words):
    stop = min(end, at + 0.45, words[i + 1][0] if i + 1 < len(words) else end); a, b = int((at + lag) * SR), int((stop + lag) * SR); v, m = voice[a:b], mix[a:b]
    if len(v) < 480 or (v @ v) < 1e-9: continue
    total += 1; said = (m @ v) / (v @ v) * v; db = 20 * np.log10(speech_band(said) / speech_band(m - said))
    if db < limit: bad.append((db, at, text, key))
print(f"{len(bad)} of {total} words have less than {limit:g} dB of room")
for db, at, text, key in sorted(bad): print(f"{at:7.1f} s  {db:6.1f} dB  {text}{'   <- KEY WORD' if key else ''}")
