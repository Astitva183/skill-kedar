import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { onTwos, pulse, ramp } from "../lib/motion";
import { C } from "../style";
import { add, canvasTex, cylX, group, Ink, instanced, latheX, mat, mx, setOpacity, setU, tube, type V3 } from "./gfx";

/** Painted skin: patches, panel lines and rivets. This is most of what makes a part look drawn by hand. */
const paint = () => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#4C8DA8"; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#2F6480"; for (const [x, y, w, h] of [[0, 90, 420, 250], [560, 300, 380, 300], [120, 700, 520, 220]]) { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 12; i++) g.lineTo(x + (w * i) / 12, y + (i % 2) * 26); for (let i = 12; i >= 0; i--) g.lineTo(x + (w * i) / 12, y + h + (i % 2) * 26); g.fill(); }
  g.strokeStyle = "rgba(20,35,48,.75)"; g.lineWidth = 4; g.fillStyle = "rgba(20,35,48,.7)";
  for (const y of [200, 460, 720, 940]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); for (let x = 16; x < 1024; x += 32) { g.beginPath(); g.arc(x, y + 16, 3.5, 0, 7); g.fill(); } }
  for (const x of [128, 512, 840]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 720); g.stroke(); }
});

/** One class owns the scene. `update(t)` sets everything from the time alone, so any frame renders on its own. */
class Demo {
  ink; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(44, 9 / 16, 0.1, 400); sun = new THREE.DirectionalLight(0xffffff, 1);
  pod; shell; fan; ring; flame;
  constructor(canvas: HTMLCanvasElement) {
    this.ink = new Ink(canvas, 1080, 1920, 2); const S = this.scene, sh = this.sun.shadow;
    S.add(this.sun, this.sun.target); this.sun.castShadow = true; this.sun.layers.enable(1); this.sun.position.set(-7, 13, 9); sh.mapSize.set(2048, 2048); Object.assign(sh.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sh.bias = -0.0006; sh.normalBias = 0.035;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 30), mat("#fff", { kind: "SKY", noInk: true, fog: 0, flat: true })); (sky.material as THREE.Material).side = THREE.BackSide; S.add(sky);
    add(S, new THREE.CircleGeometry(120, 60).rotateX(-Math.PI / 2), C.ground, { p: [0, -2.1, 0], noInk: true, cast: false });
    this.pod = group(S); this.shell = group(this.pod);
    add(this.shell, latheX([[-2, 0.78], [-1, 1.02], [0.4, 1.12], [1.6, 1.05], [2, 0.92]]), "#fff", { map: paint(), double: true });
    this.ring = add(this.pod, latheX([[1.9, 0.86], [1.95, 1.0], [2.12, 1.02], [2.2, 0.92], [2.1, 0.84]]), C.metal, { metal: 1 });
    add(this.pod, latheX([[-2.5, 0.56], [-2, 0.8], [-1.9, 0.8]]), "#6B5A4E", { metal: 0.6, double: true });
    add(this.pod, cylX(0.12, 0.12, 4), C.metalDark, { metal: 1 }); add(this.pod, tube([[0.9, 1.05, 0.5], [0.5, 1.5, 0.6], [-0.7, 1.4, 0.6], [-1, 0.95, 0.5]], 0.06), C.hot);
    this.fan = group(this.pod); const blade = new THREE.BoxGeometry(0.06, 0.62, 0.17).rotateY(0.6).translate(0, 0.44, 0), blades: THREE.Matrix4[] = [];
    for (const x of [1.5, 0.8, 0.2, -0.3]) for (let i = 0; i < 14; i++) blades.push(mx([x, 0, 0], [(i / 14) * Math.PI * 2, 0, 0]));
    instanced(this.fan, blade, "#fff", blades, { colors: [C.marker, ...Array(13).fill(C.metal)] });
    const l = 3.2, f = new THREE.CylinderGeometry(0.52, 0.2, l, 48, 40, true), uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); // v runs from nozzle to tip
    this.flame = add(this.pod, f.rotateZ(-Math.PI / 2).translate(-l / 2, 0, 0), C.hotMid, { kind: "FLAME", double: true, cast: false, p: [-2.4, 0, 0] });
    add(this.pod, new THREE.BoxGeometry(0.3, 1.2, 0.4), C.metalDark, { p: [0, -1.55, 0] }); S.traverse((o) => (o.frustumCulled = false));
  }
  render(t: number) {
    const k = ramp(t, 0.3, 1.5), a = -0.9 + 1.5 * k, pos: V3 = [Math.sin(a) * 12.5, 1.9 + k, Math.cos(a) * 12.5]; this.cam.position.set(...pos); this.cam.lookAt(-0.3, 0.1, 0);
    this.fan.rotation.x = t * 7; setU(this.flame, "uT", t); this.flame.scale.set(0.95 + 0.1 * Math.sin(onTwos(t, 15) * 40), 1, 1); setU(this.ring, "uGold", pulse(t, 0.1));
    setOpacity(this.shell, 1 - 0.8 * (ramp(t, 1.7, 2.0) - ramp(t, 3.3, 3.6))); // the x-ray
    this.ink.render(this.scene, this.cam);
  }
}

export const InkDemo = () => {
  const t = useCurrentFrame() / useVideoConfig().fps, ref = useRef<HTMLCanvasElement>(null), demo = useRef<Demo | null>(null);
  useLayoutEffect(() => { demo.current ??= new Demo(ref.current!); demo.current.render(t); });
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
