#!/usr/bin/env python3
"""Put numbers on a reel's look and pace, so "like the reference" can be checked instead of guessed.

  python compare_reel.py reference.mp4 mine.mp4        # one column per video
  python compare_reel.py --voice voice.wav mine.mp4    # also: how far the voice sits above the effects

Needs numpy, ffmpeg and ffprobe. Only compare the numbers with each other: they have no meaning alone.
"""
import subprocess, sys
import numpy as np

def frames(path, w, h, fps):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32)

def sound(path, sr=24000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def measure(path):
    f = frames(path, 108, 192, 30); gray = f.mean(-1)[:, 50:]  # the caption band is left out
    d = np.abs(np.diff(gray, axis=0)).mean((1, 2)); secs = len(f) / 30
    jumps = [(i + 1) / 30 for i in range(1, len(d) - 1) if d[i] > 30 and d[i] > 3 * np.median(d[max(0, i - 6):i + 7])]
    groups = []  # frames that belong to one cut or one fast wipe are reported once
    for t in jumps:
        if not groups or t - groups[-1][-1] > 0.6: groups.append([t])
        else: groups[-1].append(t)
    runs, c = [], 0
    for moving in list(np.convolve(d, np.ones(5) / 5, "same") > 6) + [False]:
        if moving: c += 1
        elif c: runs.append(c / 30); c = 0
    b = frames(path, 540, 960, 0.5); g = b.mean(-1)
    lap = np.abs(4 * g[:, 1:-1, 1:-1] - g[:, :-2, 1:-1] - g[:, 2:, 1:-1] - g[:, 1:-1, :-2] - g[:, 1:-1, 2:]).mean()
    hi, lo = b.max(-1), b.min(-1)
    return {"length (s)": f"{secs:.1f}", "motion, average": f"{d.mean():.1f}", "motion, calm half": f"{np.percentile(d, 50):.1f}", "motion, fastest tenth": f"{np.percentile(d, 90):.1f}",
            "moves per minute": f"{len(runs) / secs * 60:.0f}", "typical move (s)": f"{np.median(runs) if runs else 0:.2f}", "fine detail": f"{lap:.1f}",
            "colour strength": f"{np.where(hi > 0, (hi - lo) / np.maximum(hi, 1), 0).mean():.2f}", "brightness": f"{(hi / 255).mean():.2f}", "sudden changes at (s)": " ".join(f"{x[0]:.1f}" for x in groups) or "none"}

def voice_over_effects(path, voice, sr=24000):
    m, v = sound(path), sound(voice); n = min(len(m), len(v)); m, v = m[:n], v[:n]
    c = np.fft.irfft(np.fft.rfft(m, 2 * n) * np.conj(np.fft.rfft(v, 2 * n))); k = int(np.argmax(c)); v = np.roll(v, k - 2 * n if k > n else k)
    w, out = sr // 2, []
    for i in range(0, n - w, w):
        a, b = v[i:i + w], m[i:i + w]
        if np.sqrt((a * a).mean()) < 0.02: continue
        said = (a @ b) / (a @ a) * a; rest = b - said
        out.append((20 * np.log10(np.sqrt((said ** 2).mean()) / max(np.sqrt((rest ** 2).mean()), 1e-9)), i / sr))
    db = np.array([x[0] for x in out]); print(f"\nVoice above effects while speaking: median {np.median(db):.1f} dB, quietest tenth {np.percentile(db, 10):.1f} dB")
    low = [f"{t:.1f}" for x, t in out if x < 0]; print("Effects louder than the voice at (s):", " ".join(low) or "none")

if __name__ == "__main__":
    args = sys.argv[1:]; voice = None
    if "--voice" in args: i = args.index("--voice"); voice = args[i + 1]; del args[i:i + 2]
    if not args or args[0] in ("-h", "--help"): sys.exit(__doc__)
    cols = [measure(p) for p in args]
    print(f"{'':24}" + "".join(f"{p.split('/')[-1][:22]:>24}" for p in args))
    for key in cols[0]: print(f"{key:24}" + "".join(f"{c[key]:>24}" for c in cols))
    if voice: voice_over_effects(args[-1], voice)
