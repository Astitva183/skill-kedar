# Style breakdown

Studied from a 132.6 s jet-engine reel (1080 x 1920, 60 fps): whole video at 2 frames a second, key moments at 7 to 15 a second, one caption change at all 60. Numbers marked (m) are measured; the rest are observations. How the creator made it is not known. Real parallax and faceted hole edges point to a 3D scene with cartoon shading.

## Contents
1. Look  2. Colour  3. Camera  4. Hidden cuts  5. Effects  6. Captions and graphics  7. Hands and character  8. Sound  9. Numbers to match

## 1. Look
- 3D shapes that read as a hand-drawn cartoon: 2 or 3 flat shade steps, thin dark-brown ink lines (about 3 px at 1080 wide), a faint paper or paint texture over everything.
- The machine is dense with believable detail: rivets, straps, patches, pipes, pressure gauge. The background is simpler: painted ground, puddles, bushes, mountains, big clouds.
- Bright midday light, hard shadows, no bloom, no lens effects, almost no motion blur. Fast spinning parts swap to a see-through smear disc instead.
- Used and repaired, not showroom-new. The first version looks home-made; each fix looks more engineered. The object's finish tells the story too.
- Scene stays 60 fps smooth, but fire and splashes change shape in steps (12 a second in the starter).

## 2. Colour (m: main clusters)
| Role | Colours |
|---|---|
| Big calm mass (the vehicle) | teal `#0C8E81`, shadow `#1A493D` |
| Ground | tan `#DCA55C`, `#AE8251`, brown `#84573B` |
| Sky | `#3D93E2` |
| Machine | greys `#7E8177`, `#566555`, cream `#DBD2C5` |
| Air, pressure, force | hot pink: exists nowhere else in the scene |
| Heat, exhaust | red, orange, cream in flat layers |
| Fuel | lime green |
| Rotation marker | one orange blade in each grey fan |

For your own reel choose a different main colour, but keep the logic: a calm world, and meaning colours that appear nowhere else.

## 3. Camera
- **Rhythm (m):** about 58 separate moves in 132 s. Typical move 1.0 s, long ones about 2 s. Typical hold 0.95 s, longest about 4.7 s. Longer holds are for comedy and for reading a process.
- **Feel:** slow start, fast middle, soft landing. During a hold it is nearly still, with a very small drift.
- **Curved paths.** It swings around the object, so near and far things slide past each other. Straight zooms are rare.
- **Move starts with the sentence** and lands on the key word.
- **Lens:** a normal-to-slightly-wide view, low to the ground, looking slightly up at big things. Vehicle edges make diagonals that point at the subject.
- **Framing:** subject in the middle and lower half. The top 30% stays calm for captions.

| Move | Use it for |
|---|---|
| Push in (0.8 to 1.2 s) | "Look at this part" |
| Pull back fast | Failure, scale, punchline |
| Arc 30 to 60 degrees | Going from front (what goes in) to side (what happens) |
| Track along the machine | Following air through the stages |
| Whip along the body (under 0.5 s) | Jumping to the far end |
| Dive through a hole | Going inside |
| Fly through the middle | Showing two ends are linked |
| Big orbit out | The ending, full size |

## 4. Hidden cuts
Sudden scene changes are almost absent. The set is swapped while something fills the frame:

| Trick | Length | Notes |
|---|---|---|
| Into a hole, black, out the other side | about 0.3 s covered | Match direction of travel on both sides |
| Wall of fire rises and drops | about 0.9 s | Caption stays on top and carries the eye |
| Tunnel to bright light, dissolve | about 1.6 s | Swirling walls keep the speed up |
| Panel or part passes the lens | 0.2 to 0.4 s | Good for "one part held up close" |
| Haze dissolve | about 0.4 s | Used once, for the loop |

The starter adds cloud, water, porthole and slash wipes in the same spirit (`src/lib/Wipes.tsx`). They are not from the reference.

In the starter: `T.dive` and `T.reset` in `timeline.ts`, and `dark` in `OneTake.tsx`.

## 5. Effects
- **See-through casing.** Metal fades to smoky glass and back in about 0.3 s, instead of cutting to a diagram. Keep rims solid. In the starter: `xray`.
- **Cutaway.** A panel slides or peels off. Use when the inside is the point.
- **Pink streaks.** Tapered darts show air speed and direction. Few and slow = weak; many, long and straight = strong. In a tight space they become curls or pipes.
- **One air parcel followed.** A big pink drop with dots shrinks as it passes each stage. Shows compression without a formula.
- **Force arrows.** Chunky 3D arrows that grow. Two opposite arrows = cancelled out. One = it moves.
- **Gold flash** (about 0.5 s) on a part as it is named or fitted, sometimes with small yellow four-point stars.
- **Gauge** bolted to the machine, visible in most close shots. A number the story can point at.
- **Counting stamp**: 2x, 10x, 23x, 35x, 40x in about 0.7 s while the gauge climbs.
- **Heat** spreads as an orange gradient over the metal, edges droop, one drip falls, smoke puffs.
- **Water splash** when something heavy is mounted. **Smoke puffs** when something stalls.
- **Reveal cloth** pulled over and off: a cheap transformation and a joke.

## 6. Captions and graphics
**Captions** (sizes at 1080 x 1920, estimated from frames)
- Poppins-style rounded sans, about 68 px, line height about 90 px, centred, first line about 19% from the top. Two lines at most.
- Words arrive one by one with the voice. Each fades in from a blur in about 4 frames at 60 fps (m).
- The newest word is bold white; it turns regular when the next arrives. The key word is bold yellow and stays so.
- The line re-centres as it grows. Soft dark shadow, no box. The phrase fades out fast in the pause.

**Stamp:** the term again, about twice as big, yellow with a thick dark outline and a small drop edge. Pops in with overshoot, stays about 1 s. The reference uses it for four terms and one number. Rare is what makes it work.

**Progress bar:** thin yellow line on the bottom edge with a tiny engine riding it.

**Handle:** small, about 45% opacity, changes corner every few seconds.

**Cover:** a designed title frame shown for about 0.1 s at the very start, so the feed has a thumbnail but viewers go straight into the action.

## 7. Hands and character
- Hands come in from the bottom or side, do one job in under a second, and leave. Hand arrives, part snaps, hand goes.
- Same sleeve and wristband every time, so hands alone identify the person.
- Full body appears a handful of times: for scale, for effort, for being caught out, and to install a big part.

## 8. Sound
- **Loudness (m):** -14 LUFS overall, range 2.6 LU: even and phone-friendly.
- **Voice leads.** Nearly mono and centred. Pauses between ideas are 0.26 to 0.46 s (m).
- **No steady music bed was detected (m):** pauses drop to about -50 dB. Effects appear as short stereo events well below the voice. This comes from measurements, not listening, so check by ear.
- **Suggested effects list:** clunk for a fitted part, whoosh for a fast move, cloth, ignition, hiss, ratchet for the counter, stall and wheeze for failure, low rumble for the payoff. Place them on the visible contact frame.
- Leave the pause before a name silent.

## 9. Numbers to match
From `scripts/compare_reel.py`. They mean nothing alone, so run it on your video and compare. The second column is a 108 s jet reel made with this skill that its owner judged good. The third is a 122 s space station reel with six different places.

| | Reference (m) | Jet reel (m) | Space reel (m) | If yours is off |
|---|---|---|---|---|
| Motion, average | 10.4 | 9.0 | 11.3 | Low: holds too long, or the background is empty |
| Motion, calm half | 8.4 | 8.0 | 6.2 | Low: nothing moves during holds |
| Motion, fastest tenth | 22.4 | 19.5 | 28.2 | Low: moves are too gentle |
| Moves per minute | 30 | 35 | 44 | 25 to 45 is fine |
| Typical move | 0.77 s | 0.70 s | 0.57 s | Above 1.2 s feels slow |
| Fine detail | 12.9 | 13.9 | 12.4 | Low: surfaces are plain; paint them |
| Colour strength | 0.53 | 0.51 | 0.57 | Low: haze or pale hills; cut the fog first |
| Brightness | 0.59 | 0.67 | 0.61 | |
| Voice above effects | not known | 13 dB | 15 dB | Under 10: lower the effects |

The space reel moves more often but its holds are calmer than the reference (6.2 against 8.4): plain dark space gives the eye little to follow. In empty settings, keep something moving behind the subject, such as the planet turning, drifting parts or speed lines.
