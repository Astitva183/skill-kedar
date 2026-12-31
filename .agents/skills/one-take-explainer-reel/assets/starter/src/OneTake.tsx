import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "./lib/CameraRig";
import { Captions, Handle, Progress, Stamp } from "./lib/Captions";
import { ramp } from "./lib/motion";
import { C } from "./style";
import { CAMERA, DURATION, PHRASES, SFX, STAMPS, T, VOICE } from "./timeline";
import { World } from "./World";

/** Paper texture over everything: takes the plastic look off the 3D. */
const Grain = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", mixBlendMode: "multiply", opacity: 0.22 }}>
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="4" seed="4" /><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  1.3 0 0 0 -.4" /></filter>
    <rect width="100%" height="100%" filter="url(#g)" />
  </svg>
);

export const OneTake = () => {
  const { width, height, fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  // Hidden cut: the dark inside of the vent fills the frame for a few frames while the set resets.
  const dark = ramp(t, T.reset - 0.16, T.reset - 0.04) - ramp(t, T.reset + 0.02, T.reset + 0.2);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${C.sky}, ${C.skyLow} 62%)` }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 44, near: 0.02, far: 80 }}>
        <CameraRig keys={CAMERA} t={t} duration={DURATION} />
        <World t={t} />
      </ThreeCanvas>
      <Grain />
      <AbsoluteFill style={{ background: C.ink, opacity: dark }} />
      <Handle t={t} text="@yourhandle" />
      {STAMPS.map((s) => <Stamp key={s.at} t={t} {...s} />)}
      <Captions t={t} phrases={PHRASES} />
      <Progress k={t / DURATION} icon={<div style={{ width: 44, height: 24, borderRadius: "4px 4px 9px 9px", background: C.hero, border: `3px solid ${C.ink}` }} />} />
      {VOICE ? <Audio src={staticFile(VOICE)} /> : null}
      {SFX.map((s) => <Sequence key={s.at + s.file} from={Math.round(s.at * fps)}><Audio src={staticFile(s.file)} volume={s.volume ?? 0.25} /></Sequence>)}
    </AbsoluteFill>
  );
};
