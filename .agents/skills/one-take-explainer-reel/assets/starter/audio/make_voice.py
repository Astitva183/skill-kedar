"""Voice-over plus exact word times. Reads script.txt, writes public/voice.wav and src/voice.json; the film re-times itself.

  python audio/make_voice.py hi-IN-MadhurNeural +28%   # Edge TTS: natural, but sends the script text to Microsoft
  ELEVENLABS_API_KEY=... python audio/make_voice.py eleven:Liam 1.1   # ElevenLabs: uses credits, never write the key in a file
  python audio/make_voice.py hm_omega 1.36             # Kokoro: runs offline

Needs ffmpeg, numpy, soundfile, and edge-tts or kokoro. Lines are cached in out/voice-cache, so only changed lines are made again.
"""
import asyncio, base64, hashlib, io, json, os, pathlib, subprocess, sys, time, urllib.error, urllib.request
import numpy as np, soundfile as sf
root = pathlib.Path(__file__).parent; SR = 24000; LEAD = 0.1; PAUSE = 0.3  # longest pause allowed inside one line
voice = sys.argv[1] if len(sys.argv) > 1 else "hi-IN-MadhurNeural"
speed = sys.argv[2] if len(sys.argv) > 2 else ("+28%" if "Neural" in voice else "1.1" if voice.startswith("eleven:") else "1.36")
if voice.startswith("eleven:"): SR = 44100

def kokoro():
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="h", repo_id="hexgrad/Kokoro-82M")
    def say(text):
        res = list(pipe(text, voice=voice, speed=float(speed))); assert len(res) == 1, text
        r = res[0]; ph = r.phonemes; edge = np.concatenate([[0], np.cumsum(r.pred_dur.numpy())]) * 600 / SR; words = []; start = None
        for i, c in enumerate(ph + " "):
            if c == " ":
                if start is not None: words.append((edge[start + 1], edge[i + 1])); start = None
            elif start is None: start = i
        return r.audio.numpy(), words
    return say

def edge():
    import edge_tts
    async def go(text):
        mp3 = io.BytesIO(); words = []
        async for c in edge_tts.Communicate(text, voice, rate=speed, boundary="WordBoundary").stream():
            if c["type"] == "audio": mp3.write(c["data"])
            elif c["type"] == "WordBoundary": words.append((c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7))
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=mp3.getvalue(), capture_output=True, check=True).stdout
        return np.frombuffer(pcm, np.float32).copy(), words
    cache = root.parent / "out" / "voice-cache"; cache.mkdir(parents=True, exist_ok=True)
    def say(text):
        f = cache / ("edge-" + hashlib.sha1((voice + speed + text).encode()).hexdigest()[:16] + ".npz")
        if f.exists(): d = np.load(f); return d["a"], [tuple(w) for w in d["w"]]
        for wait in (4, 10, 20, 40, None):  # the service sometimes drops a connection
            try: a, w = asyncio.run(go(text)); np.savez(f, a=a, w=np.array(w)); return a, w
            except (edge_tts.exceptions.EdgeTTSException, TimeoutError, OSError):
                if wait is None: raise
                time.sleep(wait)
    return say

ELEVEN = {"Liam": "TX3LPaxmHKxFdv7VOQHJ", "Chris": "iP95p4xoKVk53GoZ742B", "Brian": "nPczCjzI2devNBz1zQrb", "George": "JBFqnCBsd6RMkjVDRZzb", "Jessica": "cgSgspJ2msm6clMCkdW9"}
MODEL = os.environ.get("ELEVEN_MODEL", "eleven_multilingual_v2")
def eleven():
    cache = root.parent / "out" / "voice-cache"; cache.mkdir(parents=True, exist_ok=True); vid = ELEVEN[voice.split(":")[1]]
    def say(text):
        body = {"text": text, "model_id": MODEL, "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.3, "speed": float(speed)}}
        f = cache / (hashlib.sha1((vid + json.dumps(body, sort_keys=True)).encode()).hexdigest()[:16] + ".json")
        if not f.exists():  # a line already paid for is never requested again
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128", json.dumps(body).encode(), {"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
            try: f.write_bytes(urllib.request.urlopen(req, timeout=120).read())
            except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")
        d = json.loads(f.read_text()); al = d["alignment"]; words = []; start = None
        for c, a, b in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
            if c.isspace():
                if start is not None: words.append((start, last)); start = None
            else:
                if start is None: start = a
                last = b
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], input=base64.b64decode(d["audio_base64"]), capture_output=True, check=True).stdout
        return np.frombuffer(pcm, np.float32).copy(), words
    return say

def tighten(a, words):
    """Shorten long silences inside a line and move the later words to match."""
    h = SR // 100; quiet = [np.abs(a[i:i + h]).max() < 0.012 for i in range(0, len(a) - h, h)]; cuts = []; run = 0
    for i, q in enumerate(quiet + [False]):
        if q: run += 1
        else:
            s, e = (i - run) / 100, i / 100
            if run / 100 > PAUSE and s > words[0][0] and e < words[-1][1]: cuts.append((s + PAUSE / 2, e - PAUSE / 2))
            run = 0
    move = lambda t: t - sum(min(max(t - s, 0), e - s) for s, e in cuts)
    keep = np.ones(len(a), bool)
    for s, e in cuts: keep[int(s * SR):int(e * SR)] = False
    return a[keep], [(move(x), move(y)) for x, y in words]

say = eleven() if voice.startswith("eleven:") else edge() if "Neural" in voice else kokoro()
if len(sys.argv) > 3:  # try one line only
    line = next(l for l in (root / "script.txt").read_text().splitlines() if l.startswith(sys.argv[3] + " ")); a, w = say(line.split("|")[2].strip()); print(MODEL, round(len(a) / SR, 2), "s", [(round(x, 2), round(y, 2)) for x, y in w]); sys.exit()
out = [np.zeros(int(LEAD * SR), np.float32)]; pos = LEAD; lines = {}; phrases = []; bad = 0
for raw in (root / "script.txt").read_text().splitlines():
    if not raw.strip() or raw.startswith("#"): continue
    id_, gap, dev, rom = [x.strip() for x in raw.split("|")]
    a, words = say(dev); toks = [p.split() for p in rom.split("/")]; n = sum(map(len, toks))
    if n != len(words): print("MISMATCH", id_, "captions", n, "voice", len(words)); bad = 1; continue
    a = a / np.abs(a).max() * 0.9; on = a[np.abs(a) > 0.02]
    a = a * min(1, 0.135 / np.sqrt((on ** 2).mean()))  # every line equally loud, not just equally peaky
    first = np.where(np.abs(a) > 0.012)[0][0] / SR
    if words[0][0] < first < words[0][1]: words[0] = (first, words[0][1])  # some voices report the breath before the first word
    a, words = tighten(a, words)
    s0 = max(0, words[0][0] - 0.03); loud = np.where(np.abs(a) > 0.012)[0]; e0 = min(len(a) / SR, loud[-1] / SR + 0.04)
    clip = a[int(s0 * SR):int(e0 * SR)].copy(); f = int(0.008 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
    off = pos - s0; k = 0; ws = [(round(float(x + off), 3), round(float(y + off), 3)) for x, y in words]
    lines[id_] = {"start": ws[0][0], "end": round(pos + len(clip) / SR, 3), "words": [w[0] for w in ws]}
    for p in toks:
        phrases.append({"end": ws[k + len(p) - 1][1], "words": [[ws[k + j][0], w.lstrip("*"), w.startswith("*")] for j, w in enumerate(p)]}); k += len(p)
    out += [clip, np.zeros(int(float(gap) * SR), np.float32)]; pos += len(clip) / SR + float(gap)
if bad: sys.exit("Fix script.txt: each caption word needs exactly one spoken word.")
for p, q in zip(phrases, phrases[1:]): p["end"] = round(min(q["words"][0][0], p["end"] + 0.35), 3)
sf.write(root.parent / "public" / "voice.wav", np.concatenate(out), SR)
(root.parent / "src" / "voice.json").write_text(json.dumps({"voice": voice, "speed": speed, "duration": round(pos, 3), "lines": lines, "phrases": phrases}, indent=1))
nw = sum(len(l["words"]) for l in lines.values()); print(voice, speed, "duration", round(pos, 2), "words", nw, "wpm", round(nw / pos * 60), "phrases", len(phrases))
