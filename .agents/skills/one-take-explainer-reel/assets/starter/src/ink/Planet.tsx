import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ramp } from "../lib/motion";
import { add, G, group, Ink, mat } from "./gfx";

/** A painted planet with coast, clouds, city lights on the night side and a rim of air. Turn `g` to fly over it. */
export const makePlanet = (S: THREE.Object3D, radius: number, at: [number, number, number]) => {
  const g = group(S, { p: at }), o = { flat: true, cast: false, fog: 0, lit: true } as const;
  const ball = add(g, new THREE.SphereGeometry(radius, 220, 150), "#ffffff", { ...o, kind: "EARTH" }); ball.receiveShadow = false;
  add(g, new THREE.SphereGeometry(radius * 1.045, 160, 110), "#ffffff", { ...o, kind: "ATMO", over: true });
  g.traverse((x) => (x.frustumCulled = false)); return g;
};
/** Purple painted space with stars. Use kind "SKY" on the same sphere for daylight. */
export const makeSpaceSky = (S: THREE.Object3D, radius: number) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat("#fff", { kind: "SPACE", noInk: true, fog: 0, flat: true }));
  (m.material as THREE.Material).side = THREE.BackSide; m.frustumCulled = false; S.add(m); return m;
};

class Demo {
  ink; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(44, 9 / 16, 1, 9000); sun = new THREE.DirectionalLight(0xffffff, 1); planet; box;
  constructor(canvas: HTMLCanvasElement) {
    this.ink = new Ink(canvas, 1080, 1920, 2); const S = this.scene; S.add(this.sun, this.sun.target); this.sun.layers.enable(1); this.sun.position.set(-40, 60, 50);
    makeSpaceSky(S, 4000); this.planet = makePlanet(S, 1200, [0, -1380, 0]); this.box = add(S, new THREE.BoxGeometry(3, 2, 2), "#E0452A"); this.box.frustumCulled = false; this.cam.position.set(6, 4, 15); this.cam.lookAt(0, -1.5, 0);
  }
  render(t: number) {
    const night = ramp(t, 1.2, 2) - ramp(t, 3, 3.6); G.uNight.value = night; G.uFogG.value = 0; // no haze in space
    this.sun.position.set(-40, 60 - 140 * night, 50); this.planet.rotation.set(t * 0.05, 0, t * 0.03); this.box.rotation.set(t, t * 0.7, 0); this.ink.render(this.scene, this.cam);
  }
}

export const PlanetDemo = () => {
  const t = useCurrentFrame() / useVideoConfig().fps, ref = useRef<HTMLCanvasElement>(null), demo = useRef<Demo | null>(null);
  useLayoutEffect(() => { demo.current ??= new Demo(ref.current!); demo.current.render(t); });
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
