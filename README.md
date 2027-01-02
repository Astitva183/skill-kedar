# One-take explainer reel: an agent skill

Teaches a coding agent to make vertical, cartoon-3D "how it's built" reels: one unbroken camera move, Hindi, Hinglish or English voice-over, word-by-word captions and a seamless loop. It includes a style study of one successful reel and a working starter project built with Remotion and Three.js.

## Use it in Google Antigravity

Open this folder as a workspace. Antigravity finds skills in `.agents/skills/` by itself. To have it in every workspace, copy it to your personal skills folder:

```bash
mkdir -p ~/.gemini/config/skills && cp -R .agents/skills/one-take-explainer-reel ~/.gemini/config/skills/
```

Pick Gemini Helium at High, then work in stages rather than asking for the whole video at once:

1. `/one-take-explainer-reel Topic: how a fridge works, 60 seconds. Do step 1 only: the fail/fix chain and script table, with sources.`
2. `Script approved. Do step 2: the shot plan.`
3. `Approved. Build it with grey blocks and the real camera moves. Show me a contact sheet.`
4. `Camera approved. Add the real models, then effects, then captions.`
5. `Run step 5 and fix everything that fails.`

## What's inside

| Path (in `.agents/skills/one-take-explainer-reel/`) | What it is |
|---|---|
| `SKILL.md` | Rules, workflow and checklist |
| `references/script-formula.md` | Story structure and line style |
| `references/style-breakdown.md` | Look, camera, effects, captions, sound |
| `references/shot-map.md` | The reference reel, beat by beat |
| `references/build-notes.md` | How to get the painted look, and problems already solved |
| `assets/starter/` | Working 17-second example, painted-look renderer with planet and night, five hidden-cut wipes, voice maker and 95 sound effects |
| `scripts/check_reel.sh` | Checks a finished video: cuts, loop, loudness |
| `scripts/check_words.py` | Lists spoken words that the effects cover |
| `scripts/compare_reel.py` | Compares pace, detail, colour and sound with a reference |

Needs Node.js and ffmpeg. The voice, sound and comparison scripts also need Python with `numpy`, `soundfile` and `edge-tts` (or `kokoro`). Remotion is free for individuals and small teams; larger companies need a licence.

The reference reel is by [@learnwithdev.hq](https://www.instagram.com/p/DhZuqdwMbHY/). It is not included here. Learn from the method and make your own.
