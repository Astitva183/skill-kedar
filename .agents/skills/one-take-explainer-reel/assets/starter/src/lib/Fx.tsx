import { useMemo } from "react";
import * as THREE from "three";
import { C } from "../style";
import { onTwos, rnd } from "./motion";
import { Toon } from "./Toon";

/** Teardrop streaks that make an invisible flow visible. `path(k, i)` returns the position for progress k of streak i. */
export const Flow = ({ t, count, path, color = C.force, speed = 0.9, size = 1, opacity = 1 }: {
  t: number; count: number; path: (k: number, i: number) => [number, number, number]; color?: string; speed?: number; size?: number; opacity?: number;
}) => (
  <>
    {Array.from({ length: count }, (_, i) => {
      const k = (t * speed + rnd(i)) % 1;
      const a = new THREE.Vector3(...path(k, i)), b = new THREE.Vector3(...path(Math.min(1, k + 0.02), i));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
      const s = Math.sin(Math.PI * k) * size;
      return (
        <group key={i} position={a} quaternion={q} scale={[s, s, s]}>
          <Toon color={color} ink={2} opacity={opacity} scale={[0.05, 0.26, 0.05]}><sphereGeometry args={[1, 10, 10]} /></Toon>
        </group>
      );
    })}
  </>
);

const flame = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(0.55, 0.05, 0.5, 0.6, 0.12, 1.25); s.bezierCurveTo(0.12, 0.85, -0.12, 0.85, -0.2, 1.05);
  s.bezierCurveTo(-0.55, 0.6, -0.5, 0.05, 0, 0);
  return s;
};
/** Three flat nested shapes (red, orange, cream), redrawn at 12 fps. No glow, no particles. */
export const Flame = ({ t, seed = 0, scale = 1, ...g }: { t: number; seed?: number; scale?: number; position?: [number, number, number]; rotation?: [number, number, number] }) => {
  const shape = useMemo(flame, []);
  const f = Math.round(onTwos(t) * 12);
  const h = 0.85 + rnd(f + seed * 13) * 0.35, lean = (rnd(f * 3 + seed) - 0.5) * 0.35;
  return (
    <group {...g} scale={scale}>
      {[[C.ink, 1.1, -0.004], [C.hot, 1, 0], [C.hotMid, 0.7, 0.01], [C.hotCore, 0.4, 0.02]].map(([c, s, z]) => (
        <mesh key={c as string} position={[0, c === C.ink ? -0.05 : 0.02, z as number]} rotation={[0, 0, lean]} scale={[s as number, (s as number) * h, 1]}>
          <shapeGeometry args={[shape]} /><meshBasicMaterial color={c as string} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

/** Chunky 3D arrow for force and direction. Points up; rotate the parent. */
export const Arrow = ({ grow, color = C.force, ...g }: { grow: number; color?: string; position?: [number, number, number]; rotation?: [number, number, number] }) =>
  grow <= 0.01 ? null : (
    <group {...g} scale={[grow, grow, grow]}>
      <Toon color={color} position={[0, 0.3, 0]}><boxGeometry args={[0.16, 0.6, 0.1]} /></Toon>
      <Toon color={color} position={[0, 0.74, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.26, 0.34, 4]} /></Toon>
    </group>
  );

/** Four-point stars around a part that has just been fitted. */
export const Sparkles = ({ t, at, radius = 1.3, y = 0 }: { t: number; at: number; radius?: number; y?: number }) => {
  const k = (t - at) / 0.7;
  const shape = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.03 : 0.13, a = (i * Math.PI) / 4; s[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } return s; }, []);
  if (k <= 0 || k >= 1) return null;
  return (
    <>{Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2; const s = Math.max(0, Math.sin(Math.PI * Math.min(1, k * 1.3 - rnd(i) * 0.3)));
      return <mesh key={i} position={[Math.cos(a) * radius * (0.9 + k * 0.25), y + Math.sin(a) * radius * 0.6, 1.1]} scale={s * (0.8 + rnd(i + 9))}><shapeGeometry args={[shape]} /><meshBasicMaterial color={C.key} /></mesh>;
    })}</>
  );
};

/** Dial the voice can point at. `value` 0..1. Keep it on screen whenever its number matters. */
export const Gauge = ({ value, ...g }: { value: number; position?: [number, number, number]; scale?: number }) => (
  <group {...g}>
    <Toon color={C.metal} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.12, 32]} /></Toon>
    <mesh position={[0, 0, 0.065]}><circleGeometry args={[0.28, 32]} /><meshBasicMaterial color="#FFF8E7" /></mesh>
    <mesh position={[0, 0, 0.068]}><ringGeometry args={[0.21, 0.25, 32, 1, -0.75, 1.6]} /><meshBasicMaterial color={C.hot} /></mesh>
    <group position={[0, 0, 0.075]} rotation={[0, 0, 2.2 - value * 4.0]}>
      <mesh position={[0, 0.09, 0]}><planeGeometry args={[0.035, 0.24]} /><meshBasicMaterial color={C.ink} /></mesh>
    </group>
    <mesh position={[0, 0, 0.08]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color={C.hot} /></mesh>
  </group>
);

/** Stand-in arm. Swap for a modelled or generated hand; keep the sleeve and wrist detail the same all video. */
export const Hand = (g: { position: [number, number, number]; rotation?: [number, number, number]; scale?: number }) => (
  <group {...g}>
    <Toon color={C.skin} scale={[0.17, 0.2, 0.11]}><sphereGeometry args={[1, 20, 16]} /></Toon>
    {[-0.1, -0.035, 0.035, 0.1].map((x, i) => <Toon key={x} color={C.skin} position={[x, 0.2, 0.02]} rotation={[0.35, 0, -x]}><capsuleGeometry args={[0.036, 0.13 + (i === 1 || i === 2 ? 0.04 : 0), 6, 10]} /></Toon>)}
    <Toon color={C.skin} position={[-0.18, 0.04, 0.05]} rotation={[0, 0, 0.8]}><capsuleGeometry args={[0.042, 0.13, 6, 10]} /></Toon>
    <Toon color={C.skin} position={[0, -0.3, 0]}><cylinderGeometry args={[0.09, 0.1, 0.35, 16]} /></Toon>
    <Toon color="#FFF8E7" position={[0, -0.36, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.105, 0.018, 8, 24]} /></Toon>
    <Toon color={C.sleeve} position={[0, -1.6, 0]}><cylinderGeometry args={[0.16, 0.24, 2.3, 18]} /></Toon>
  </group>
);
