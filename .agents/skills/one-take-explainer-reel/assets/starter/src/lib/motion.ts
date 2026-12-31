import { Easing, interpolate } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0 to 1 between two times (seconds). */
export const ramp = (t: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [from, to], [0, 1], { ...clamp, easing });
/** Arrives with a small overshoot: use for parts snapping into place. */
export const snap = (t: number, from: number, dur = 0.35) => ramp(t, from, from + dur, Easing.out(Easing.back(1.7)));
/** 0 → 1 → 0 pulse: gold "this is the part I am naming" flash. */
export const pulse = (t: number, at: number, dur = 0.55) => Math.sin(Math.PI * ramp(t, at, at + dur, Easing.linear));
/** Step time to `fps` so fire and splashes feel hand-drawn while the camera stays at 60. */
export const onTwos = (t: number, fps = 12) => Math.floor(t * fps) / fps;
/** Same number every render. Never use Math.random() in Remotion. */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
