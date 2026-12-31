import { useMemo } from "react";
import * as THREE from "three";
import { C } from "./style";
import { T } from "./timeline";
import { Arrow, Flame, Flow, Gauge, Hand, Sparkles } from "./lib/Fx";
import { pulse, ramp, rnd, snap } from "./lib/motion";
import { Toon } from "./lib/Toon";

const pot = [[0, 0], [0.95, 0], [1.05, 0.1], [1.05, 1.3], [1.12, 1.34], [1.12, 1.4], [0.99, 1.4], [0.99, 0.12], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
const lid = [[1.1, -0.08], [1.17, -0.06], [1.17, 0.06], [1.02, 0.1], [0.6, 0.26], [0.12, 0.34]].map(([x, y]) => new THREE.Vector2(x, y));

const Backdrop = () => (
  <>
    <Toon color={C.ground} ink={0} position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 24]} /></Toon>
    {Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 14, -0.61, (rnd(i + 40) - 0.4) * 9]} rotation={[-Math.PI / 2, 0, rnd(i) * 3]} scale={[0.1 + rnd(i + 7) * 0.5, 0.06 + rnd(i + 3) * 0.12, 1]}><circleGeometry args={[1, 14]} /><meshBasicMaterial color={C.groundDark} transparent opacity={0.45} /></mesh>)}
    {[-12, -7, -2, 3.5, 8, 13].map((x, i) => <Toon key={x} color={i % 2 ? C.hill : "#3C8F4F"} ink={2.5} position={[x, -0.8, -13 - (i % 2) * 2]} scale={[4.2, 2.4 + rnd(i) * 1.6, 2]}><sphereGeometry args={[1, 32, 20]} /></Toon>)}
    {[-6, 1, 7.5].map((x, i) => <group key={x} position={[x, 7.2 + rnd(i) * 1.4, -16]}>{[[-1, 0, 0.8], [0, 0.35, 1.1], [1.1, 0, 0.75]].map(([a, b, r]) => <Toon key={a} flat ink={2} color="#FFFFFF" position={[a, b, 0]} scale={[r * 1.25, r * 0.75, 0.5]}><sphereGeometry args={[1, 24, 16]} /></Toon>)}</group>)}
  </>
);

export const World = ({ t }: { t: number }) => {
  // After the hidden cut the world is back in its opening state: that is what makes the loop seamless.
  const live = t < T.reset;
  const fill = live ? ramp(t, T.water, T.water + 1.3) : 0;
  const fire = live ? snap(t, T.fire + 0.5) : 0;
  const lidDown = live ? ramp(t, T.lid, T.lid + 0.75) : 0;
  const lidOn = live && t > T.lid;
  const press = live ? ramp(t, T.build, T.build + 1.8) : 0;
  // X-ray: metal turns see-through instead of cutting to a diagram.
  const xray = live ? 1 - 0.72 * (ramp(t, 0.35, 0.7) - ramp(t, T.term, T.term + 0.4)) : 1;
  const shake = press > 0.6 && t < T.term + 0.6 ? Math.sin(t * 95) * 0.006 : 0;
  const steamIn = live ? ramp(t, T.escape, T.escape + 0.4) : 0;
  const potGeo = useMemo(() => <latheGeometry args={[pot, 64]} />, []);
  const lidGeo = useMemo(() => <latheGeometry args={[lid, 64]} />, []);
  const lidY = 1.42 + (1 - lidDown) * 2.2;
  const gold = pulse(t, T.lid + 0.75);
  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 7, 5]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0008} />
      <Backdrop />
      {/* stove */}
      <Toon color={C.hero} position={[0, -0.42, 0]}><boxGeometry args={[3.1, 0.36, 2.3]} /></Toon>
      <Toon color={C.metalDark} position={[0, -0.18, 0]}><cylinderGeometry args={[0.6, 0.7, 0.14, 32]} /></Toon>
      {[0, 1, 2, 3].map((i) => <Toon key={i} color={C.ink} ink={1} position={[Math.cos(i * 1.57 + 0.78) * 0.85, -0.12, Math.sin(i * 1.57 + 0.78) * 0.85]}><boxGeometry args={[0.1, 0.26, 0.1]} /></Toon>)}
      <Toon color={C.marker} position={[1.15, -0.42, 1.17]} rotation={[Math.PI / 2, fire * 1.5, 0]}><cylinderGeometry args={[0.13, 0.13, 0.1, 20]} /></Toon>
      {fire > 0.01 ? Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <Flame key={i} t={t} seed={i} scale={fire * 0.4} position={[Math.cos(a) * 1.0, -0.16, Math.sin(a) * 1.0]} />; }) : null}

      <group position={[shake, 0, 0]}>
        {/* contents first, then the see-through metal */}
        {fill > 0.01 ? <Toon color={C.water} opacity={0.85} position={[0, 0.13 + fill * 0.32, 0]} scale={[1, fill, 1]}><cylinderGeometry args={[0.95, 0.95, 0.64, 48]} /></Toon> : null}
        {steamIn > 0 && !lidOn ? <Flow t={t} count={16} size={steamIn * 1.25} speed={0.8} path={(k, i) => [Math.cos(i * 2.4) * (0.55 + k * 0.7), 0.8 + k * 3.1, Math.sin(i * 2.4) * (0.55 + k * 0.5)]} /> : null}
        {lidOn && live ? <Flow t={t} count={10 + Math.round(press * 16)} size={0.85} speed={0.7} path={(k, i) => { const a = i * 2.4 + k * 5; const r = 0.3 + rnd(i) * 0.48; return [Math.cos(a) * r, 0.78 + (Math.sin(k * 6.28 + i) * 0.5 + 0.5) * 0.6, Math.sin(a) * r]; }} /> : null}
        <Toon color={C.metal} opacity={xray} double>{potGeo}</Toon>
        {/* solid rims keep the shape readable while the body is see-through */}
        {[1.38, 0.06].map((y) => <Toon key={y} color={C.metal} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[y > 1 ? 1.1 : 1.0, 0.045, 10, 72]} /></Toon>)}
        {[-1, 1].map((s) => <Toon key={s} color={C.heroDark} position={[s * 1.32, 1.05, 0]}><boxGeometry args={[0.5, 0.17, 0.26]} /></Toon>)}
        {lidOn ? (
          <group position={[0, lidY, 0]}>
            <Toon color={C.metal} gold={gold} double>{lidGeo}</Toon>
            <Toon color={C.metalDark} gold={gold} position={[0, 0.4, 0]} double><cylinderGeometry args={[0.12, 0.12, 0.22, 24, 1, true]} /></Toon>
            <Gauge value={press * 0.82} position={[0.62, 0.52, 0.4]} scale={0.95} />
          </group>
        ) : null}
        {live ? [-1, 0, 1].map((x) => <Arrow key={x} grow={snap(t, T.build + 1.0 + Math.abs(x) * 0.12) * (1 - ramp(t, T.dive - 0.3, T.dive))} position={[x * 0.55, 0.42, 1.28 - Math.abs(x) * 0.14]} />) : null}
      </group>
      {live && t > T.lid - 0.2 && t < T.lid + 1.5 ? <Hand scale={1.25} position={[0.5 + ramp(t, T.lid + 0.85, T.lid + 1.4) * 2.6, lidY - 0.12, 1.3]} rotation={[0, 0, 0.75]} /> : null}
      <group position={[0, 1.5, 0]}><Sparkles t={t} at={T.lid + 0.78} /></group>
    </>
  );
};
