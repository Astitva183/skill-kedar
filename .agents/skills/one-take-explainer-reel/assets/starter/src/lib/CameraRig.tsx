import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { Easing } from "remotion";
import * as THREE from "three";
import { ramp } from "./motion";

type V3 = [number, number, number];
export type CamKey = { t: number; move: number; pos: V3; look: V3; ease?: "in" | "out" | "inOut" };
const EASE = { in: Easing.in(Easing.cubic), out: Easing.out(Easing.cubic), inOut: Easing.inOut(Easing.cubic) };

/** Moves on a curve around the subject (not a straight line), so every move shows parallax. */
export const cameraAt = (keys: CamKey[], t: number) => {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1].t - keys[i + 1].move) i++;
  const b = keys[i], a = keys[Math.max(0, i - 1)];
  const k = b.move === 0 ? 1 : ramp(t, b.t - b.move, b.t, EASE[b.ease ?? "inOut"]);
  const look = new THREE.Vector3(...a.look).lerp(new THREE.Vector3(...b.look), k);
  const sa = new THREE.Spherical().setFromVector3(new THREE.Vector3(...a.pos).sub(new THREE.Vector3(...a.look)));
  const sb = new THREE.Spherical().setFromVector3(new THREE.Vector3(...b.pos).sub(new THREE.Vector3(...b.look)));
  const mix = THREE.MathUtils.lerp;
  const pos = new THREE.Vector3().setFromSpherical(new THREE.Spherical(mix(sa.radius, sb.radius, k), mix(sa.phi, sb.phi, k), mix(sa.theta, sb.theta, k))).add(look);
  return { pos, look };
};

export const CameraRig = ({ keys, t, duration }: { keys: CamKey[]; t: number; duration: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { pos, look } = cameraAt(keys, t);
  // Whole number of cycles over the video, so the drift also loops.
  const w = (2 * Math.PI) / duration;
  pos.x += Math.sin(t * w * 3) * 0.03;
  pos.y += Math.sin(t * w * 4) * 0.02;
  useLayoutEffect(() => {
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
  });
  return null;
};
