---
name: one-take-explainer-reel
description: Makes vertical (9:16) cartoon-3D explainer reels that build a machine step by step in one unbroken camera move, with Hinglish voice-over and word-by-word captions. Use when asked for a "how X works" or "how X is built" reel, a one-take or continuous-camera explainer, or a video in the style of the jet-engine reel. Covers script, shot plan, Remotion + Three.js build, captions, sound and checks. Don't use for talking-head edits, slideshows or long landscape videos.
---

# One-take explainer reel

The viewer builds the machine with you. Each part is added only because the last version failed. The camera never visibly cuts, and the last sentence runs into the first.

## The seven rules

1. **Fail, then fix.** Every new part answers a failure the viewer has just watched. Never introduce a part "because engines have one".
2. **Show, then name.** The part works on screen first. Its real name comes after, as a stamp.
3. **One world, one camera.** Same set and same object throughout. Travel to the next idea; hide any cut inside a hole, fire, bright light or a passing object.
4. **One colour, one meaning.** Pink = air or force, orange/red = heat, one odd-coloured blade = "this is spinning". Never decorate with them.
5. **Move about 1 s, hold about 1 s.** The camera travels between ideas and rests while something happens.
6. **Something changes on every phrase.** A new phrase lands about every 1.2 s, and the picture answers its key word.
7. **Loop it.** The last frame matches the first; the last line is finished by the first line.

## Workflow

Do the steps in order. Stop for the user's approval after steps 1 and 2: changes are cheap there and expensive later.

### 1. Script
Read `references/script-formula.md`. Write the fail/fix chain first, then the lines. Check every number and mechanism against two reliable sources and list them. Give the user the script as a table: beat, line, key word, what the viewer sees.

### 2. Shot plan
Read `references/style-breakdown.md` (look, camera, effects, captions, sound). For each line write: camera position, what moves, which effect, how it connects to the next shot. `references/shot-map.md` shows how the reference reel solved 25 beats.

### 3. Voice and timing
Record or generate the voice before animating. Aim for 170 to 190 words a minute with pauses of 0.25 to 0.45 s between ideas. Get start times for every word (forced alignment, or a transcription tool with word timestamps), then correct the spelling by hand. No voice yet? Use estimated timings and say the video is timed to a placeholder.

### 4. Build
```bash
cp -R <this-skill>/assets/starter ./my-reel && cd my-reel && npm install && npm run studio
```
The starter is a working 17-second reel about a pressure cooker. Keep `src/lib/`, replace the rest:

| File | What to change |
|---|---|
| `src/timeline.ts` | Beat times `T`, caption words, stamps, camera keys, voice and effects |
| `src/World.tsx` | The set and the machine. Every animation reads a time from `T` |
| `src/style.ts` | Colours. Keep the meanings |
| `src/OneTake.tsx` | Handle, progress-bar object, hidden cuts |

Helpers in `src/lib/`: `Toon` (cel shading, ink outline, see-through, gold flash), `Flow` (streaks), `Flame`, `Arrow`, `Gauge`, `Sparkles`, `Hand`, `CameraRig`, `Captions`, `Stamp`, `Progress`, `Handle`.

Build order: grey blocks with the camera first, then real models, then effects, then polish. Get the camera right before adding detail.

Rules that break renders if ignored:
- Animate only from `useCurrentFrame()`. No `useFrame`, no `Math.random()` (use `rnd`), no clocks.
- `CAMERA` keys must be in time order and moves must not overlap: `t - move` has to be later than the previous `t`.
- Reset the world while the screen is fully covered, never before.
- The last camera key must equal the first.

### 5. Check
```bash
npm run typecheck
npx remotion render OneTake out/seq --sequence --every-nth-frame=30 --scale=0.4   # quick look
npm run render
bash <this-skill>/scripts/check_reel.sh out/final.mp4
```
Open the contact sheet the script makes and look at it. Then go through this list and fix what fails:

- [ ] Muted, the captions and pictures alone still explain it
- [ ] The failure is visible before the fix arrives
- [ ] Captions never cover the action or sit on a busy or white background
- [ ] No visible hard cut; no more than about 3 s without a change
- [ ] Each colour keeps one meaning
- [ ] Contents are readable through see-through parts, not muddy
- [ ] First and last frames match apart from captions and progress bar
- [ ] Every fact has a source

Report what you checked and what you could not (for example, how the voice sounds).

## Working with several agents

One agent owns `timeline.ts`; everyone else only reads it. After steps 1 to 3 are approved, these can run at the same time: models for the machine, background set, effects and sound list, fact check. Join them, then have a fresh agent do step 5 without being told what to expect.

## Originality

Copy the method, not the reel. Use your own topic, script, character, clothes, colours, handle and voice. Do not trace frames, reuse the reference's lines or clone its narrator.
