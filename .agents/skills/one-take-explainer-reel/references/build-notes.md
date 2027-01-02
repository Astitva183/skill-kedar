# Build notes

Learned while making a 108 s reel about a fighter jet and a 122 s reel about a space station. Read this before building with `src/ink/`.

## Contents
1. How the painted look is made  2. Making parts look drawn  3. Structure  4. Camera  5. Scene problems and fixes  6. Sound  7. Speed  8. Several places in one take  9. Review

## 1. How the painted look is made
`src/ink/gfx.ts` draws each frame in four passes at twice the size: solid parts, ink lines, see-through parts, then scaled down. Lines are found from depth, part number and creases, so every rivet and panel edge gets one without extra models. Shading is two flat steps with slightly uneven edges. Colours are used exactly as written.

| Need | Use |
|---|---|
| A part | `add(parent, geometry, "#hex", { metal: 1, map, p, r, s })` |
| Hundreds of copies (rivets, blades, trees) | `instanced(...)` |
| Smooth bodies | `latheX` for round ones, `skin` for a hull given as rows of points |
| X-ray | `setOpacity(group, 0.2)`; it moves the part to the see-through pass |
| Gold flash, heat | `setU(group, "uGold", 0..1)`, `setU(group, "uHeat", 0..1)` |
| Flame, sky, glass, water | `kind: "FLAME"`, `"SKY"`, `"GLASS"`, `"WAVE"`; set `uT` to the time |
| Planet, stars, rim of air | `kind: "EARTH"`, `"SPACE"`, `"ATMO"`, or `makePlanet` and `makeSpaceSky` in `Planet.tsx` |
| Night | `G.uNight.value = 0..1` darkens everything except parts made with `lit: true`. Dim one group more or less with `setU(group, "uDim", ...)` |
| No haze (space, indoors) | `G.uFogG.value = 0` |
| Hands held near the lens | `setU(group, "uStudio", 1)`, so the world's shadows do not fall on them |

Create `Ink` before any material. The sun needs `layers.enable(1)`, or see-through parts turn black.

## 2. Making parts look drawn
- **Paint matters more than shape.** One canvas texture with patches, panel lines, rivets, a few warning marks and a number did more than any extra modelling.
- **Detail in three sizes:** the outline, then panels and hoses, then rivets and stencils.
- **Far things are simple:** two or three flat greens, mountains in three tones, clouds as clusters of spheres with pale blue shade.
- **Flames:** long tongues along the jet in four flat colours, redrawn about 15 times a second. Even noise looks like cloth.
- **Inside parts must be real.** If a casing turns to glass, rows of blades, pipes and a burner have to be there.

## 3. Structure
- One class owns the scene, and `update(t)` sets everything from the time alone. Frames render in any order, so nothing may depend on the frame before.
- Keep slow changes (speed, angle, height, fire) as lists of `[time, value]` and read them anywhere.
- Every time comes from a spoken word. Never type a number of seconds.
- For a distance travelled, add up the speed ahead of time; do not add to it each frame.

## 4. Camera
- Write camera keys **relative to the subject**. Then it can fly, sink or turn without breaking a shot.
- Move on a curve: blend distance and the two angles, not the position. Straight blending cuts through the subject.
- If the subject drifts out of its place on purpose, the camera needs its own slower copy of that drift.
- Check the whole shape at the end of every move. Flat things (wings, blades, lids) vanish when seen edge-on.
- Close-ups need the action in the middle 60% of the width. Pull back when a flap or arrow is cropped.
- Shake the picture a little on hits: 8 to 24 px, gone in 0.45 s.
- A wipe takes about 0.5 to 0.7 s in all. Swap the world at its `at` time, when the cover is complete.

## 5. Scene problems and fixes

| What you see | Cause | Fix |
|---|---|---|
| Surface missing or inside out | Triangles wound the wrong way | Pass `flip` to `skin`, or `double: true` |
| Inside parts poke through the skin | Parts wider than the hull at that point | Measure the hull there and shrink them |
| Pale, flat distance | Too much fog | Lower `fog`; strengthen the greens and the sky |
| Arrows hidden or cropped | Placed in the world | Place them from the camera's right and towards it, scaled by distance |
| Tangled vortex | Two crossing spirals | One loose spiral that widens downstream |
| Body disappears in the x-ray | Everything made see-through | Keep the rims, nose and wings solid |
| Same view for many seconds | Keys written line by line | Read the key list as a whole and vary side, height and size |
| Smoke ring looks like a bead necklace | Puffs equal in size and evenly spaced | Random angle, distance, size and lifetime for each puff |
| Lightning looks like worms | Made as 3D tubes | Draw it on a 2D layer, placed with the camera's projection |
| Small label cut off at the edge | Placed from a 3D point | Clamp its x to stay about 190 px inside the frame |
| Caption over the character's eyes | Camera aims at the face | Aim about a head higher and pull back, so the head sits under the caption |
| Radiator, lamp or window dull at night | The night dims it too | `lit: true`, or lower its `uDim` |
| Cover frame is blank or odd | The first frame is not the promise | Render a separate cover of the most striking shot |

## 6. Sound
- Place each effect on the visible contact frame and lower it while someone speaks (`duck` in `src/lib/voice.ts`).
- Level every line of speech by itself, then bring the finished mix to -14 LUFS with `npm run master`.
- Ignition, fly-by and roar are the effects that drown words. `check_words.py` lists every covered word; `compare_reel.py --voice` gives the overall balance. Long beds (orbit, air, heat, charge) cover as many words as loud hits: start them at 0.15 to 0.25 volume.
- An agent cannot hear. Say so, and ask the user to listen once with headphones.

## 7. Speed
- On an Apple M5 the 108 s film rendered at full size in under 4 minutes with the GPU settings in `remotion.config.ts` and `--concurrency=6`.
- Check stills with `shots.mjs` while building, and render the whole film only for a review round.
- `--crf` fails together with hardware encoding. Set a bitrate instead.

## 8. Several places in one take
One object against one background gets boring, however good the camera is. The space station reel uses a meadow, a tiny globe, open space, the inside of the house, a shield cut open and a comic page.

- Each place is its own class with its own scene, light and camera keys. One `where(t)` decides which is drawn. Only one is drawn at a time, so extra places cost little.
- Carry something across every join: the house, the person, or the direction of travel.
- The wipe belongs to the story: cloud for going up, fire for heat, water for the water part, porthole for in and out of a room, slash for "but".
- Reuse the places in the recap: small panels showing them at their best moment.
- Put two sizes of the same idea next to each other, such as a house in orbit round a small globe, then the same house over a huge horizon.

## 9. Review
- Look at 2 to 3 frames a second in sheets, and at the hook and every wipe at 8 to 20 a second. A wipe can look right in the middle and still vanish in one frame on the way out; only the close look shows it.
- `check_reel.sh` lists sudden changes and puts 12 frames of each in `cuts.jpg`. Explain every row or fix it.
- A loop over a fast shot never scores 0.9, because any two frames there differ. The checker compares it with a normal step instead.
- Fix, render again, and run all checks again on the new file.
