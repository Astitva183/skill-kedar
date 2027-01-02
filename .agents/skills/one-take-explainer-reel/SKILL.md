---
name: one-take-explainer-reel
description: Makes vertical (9:16) cartoon-3D explainer reels that build a machine step by step in one unbroken camera move, with Hindi, Hinglish or English voice-over and word-by-word captions. Use when asked for a "how X works" or "how X is built" reel, a one-take or continuous-camera explainer, or a video in the style of the jet-engine reel. Covers script, shot plan, Remotion + Three.js build, captions, sound and checks. Don't use for talking-head edits, slideshows or long landscape videos.
---

# One-take explainer reel

The viewer builds the machine with you. Each part is added only because the last version failed. The camera never visibly cuts, and the last sentence runs into the first.

## The nine rules

1. **Fail, then fix.** Every new part answers a failure the viewer has just watched. Never introduce a part "because engines have one".
2. **Show, then name.** The part works on screen first. Its real name comes after, as a stamp.
3. **One camera, one hero object.** The object stays the same; the places may change. Travel to the next idea, and hide every cut inside a hole, fire, cloud, water or a passing object.
4. **One colour, one meaning.** Pink = air or force, orange/red = heat, one odd-coloured blade = "this is spinning". Never decorate with them.
5. **Move about 1 s, hold about 1 s.** The camera travels between ideas and rests while something happens.
6. **Something changes on every phrase.** A new phrase lands about every 1.2 s, and the picture answers its key word.
7. **Loop it.** The last frame matches the first; the last line is finished by the first line.
8. **Hook in five seconds.** Open on an impossible-sounding claim that is true, already happening on screen, with a face in it. See the hook section of `references/script-formula.md`.
9. **Never show the same view twice in a row.** Plan 12 or more different places or setups for a two-minute reel, and change side, height or size at every step.

## Workflow

Do the steps in order. Stop for the user's approval after steps 1 and 2: changes are cheap there and expensive later.

### 1. Script
Read `references/script-formula.md`. Write the fail/fix chain first, then the lines. Check every number and mechanism against two reliable sources and list them. Give the user the script as a table: beat, line, key word, what the viewer sees.

### 2. Shot plan
Read `references/style-breakdown.md` (look, camera, effects, captions, sound). For each line write: place, camera position, what moves, which effect, how it connects to the next shot. Then read the place and camera columns alone: if two neighbours match, change one. `references/shot-map.md` shows how the reference reel solved 25 beats.

### 3. Voice and timing
Make the voice before animating. Aim for 170 to 190 words a minute with pauses of 0.25 to 0.45 s between ideas.

Write the lines in `audio/script.txt` of the starter, then run `python audio/make_voice.py <voice> <speed>`. It makes `public/voice.wav` and `src/voice.json` with the start of every word. Tie each beat to a word with `readVoice` (`src/lib/voice.ts`), so a new voice re-times the whole film. Online voices receive the script text: ask the user first, and never write an API key in a file. For a recorded voice, get word times by forced alignment. No voice yet? Use estimated timings and say so.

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

**Choose the look first.** The starter's `World.tsx` is quick and plain. For the dense, painted look of the reference, build on `src/ink/` instead: a renderer with ink lines, painted skins, metal, flames and x-ray. Run the `InkDemo` composition to see it, and read `references/build-notes.md` before starting. Use the quick look only for short or simple reels.

Helpers in `src/lib/`: `Toon` (cel shading, ink outline, see-through, gold flash), `Flow` (streaks), `Flame`, `Arrow`, `Gauge`, `Sparkles`, `Hand`, `CameraRig`, `Captions`, `Stamp`, `Progress`, `Handle`. `Wipes.tsx` has five hidden cuts (cloud, fire, water, porthole, slash); see them in the `Wipes` composition.

For a planet, stars, air glow or day and night, start from `src/ink/Planet.tsx` (composition `Planet`).

`python audio/make_sfx.py` makes 95 sound effects in `public/sfx/`, with nothing to license.

Build order: grey blocks with the camera first, then real models, then effects, then polish. Get the camera right before adding detail.

Rules that break renders if ignored:
- Animate only from `useCurrentFrame()`. No `useFrame`, no `Math.random()` (use `rnd`), no clocks.
- `CAMERA` keys must be in time order and moves must not overlap: `t - move` has to be later than the previous `t`.
- Reset the world while the screen is fully covered, never before.
- The last camera key must equal the first.

### 5. Check
```bash
npm run typecheck
node shots.mjs OneTake out/look.jpg 0.4 - 60 250 450      # contact sheet of these frame numbers
npm run draft                                             # whole film at half size
npm run render && npm run master                          # out/final.mp4 at -14 LUFS
bash <this-skill>/scripts/check_reel.sh out/final.mp4
python <this-skill>/scripts/compare_reel.py --voice public/voice.wav reference.mp4 out/final.mp4
python <this-skill>/scripts/check_words.py public/voice.wav src/voice.json out/final.mp4   # words covered by effects
```
Look at the whole draft at 2 frames a second, write down every weak shot, fix them all, and look again. Expect two or three rounds. Targets for the comparison are in `references/style-breakdown.md`, section 9. Then go through this list and fix what fails:

- [ ] Muted, the captions and pictures alone still explain it
- [ ] The failure is visible before the fix arrives
- [ ] Captions never cover the action or sit on a busy or white background
- [ ] No visible hard cut: every row of `cuts.jpg` is explained by a wipe or an intended flash
- [ ] No more than about 3 s without a change
- [ ] Each colour keeps one meaning
- [ ] Arrows, labels and the moving part are fully inside the frame, and the subject is never edge-on or lost in shadow
- [ ] No two neighbouring shots use the same angle and size
- [ ] Contents are readable through see-through parts, not muddy
- [ ] `check_reel.sh` says the loop is ok
- [ ] No key word in the `check_words.py` list
- [ ] Captions do not cross the character's eyes
- [ ] Every fact has a source

Report what you checked and what you could not (for example, how the voice sounds).

## Working with several agents

One agent owns `timeline.ts`; everyone else only reads it. After steps 1 to 3 are approved, these can run at the same time: models for the machine, background set, effects and sound list, fact check. Join them, then have a fresh agent do step 5 without being told what to expect.

## Originality

Copy the method, not the reel. Use your own topic, script, character, clothes, colours, handle and voice. Do not trace frames, reuse the reference's lines or clone its narrator.
