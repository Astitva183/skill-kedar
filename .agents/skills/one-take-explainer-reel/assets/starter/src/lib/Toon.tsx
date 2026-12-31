import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { C } from "../style";

const steps = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter;
steps.needsUpdate = true;

/** Ink line: the mesh drawn again inside-out, pushed along its normals. Same thickness at any distance. */
const makeInk = (px: number, opacity: number) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: opacity < 1, depthWrite: opacity >= 1,
    uniforms: { w: { value: px / 960 }, o: { value: opacity }, c: { value: new THREE.Color(C.ink) } },
    vertexShader: `uniform float w; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.);
      vec3 n = normalize(normalMatrix * normal); vec2 d = normalize((projectionMatrix * vec4(n,0.)).xy + 1e-5);
      p.xy += d * w * p.w * vec2(1920./1080., 1.); gl_Position = p; }`,
    fragmentShader: `uniform vec3 c; uniform float o; void main(){ gl_FragColor = vec4(c,o);
      #include <colorspace_fragment>
    }`,
  });

type ToonProps = Omit<React.ComponentProps<"mesh">, "ref"> & {
  color: string; children: ReactNode; ink?: number; opacity?: number;
  /** 0..1 gold tint: flash the part while the voice names it. */
  gold?: number; flat?: boolean; double?: boolean;
};

export const Toon = ({ color, children, ink = 3, opacity = 1, gold = 0, flat = false, double = false, ...mesh }: ToonProps) => {
  const inkMat = useMemo(() => makeInk(ink, opacity < 1 ? opacity * 0.35 : 1), [ink, opacity]);
  const col = useMemo(() => new THREE.Color(color).lerp(new THREE.Color(C.gold), gold * 0.75), [color, gold]);
  const common = { color: col, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: double ? THREE.DoubleSide : THREE.FrontSide };
  return (
    <group position={mesh.position} rotation={mesh.rotation} scale={mesh.scale}>
      <mesh castShadow={opacity >= 1} receiveShadow>
        {children}
        {flat ? <meshBasicMaterial {...common} /> : <meshToonMaterial {...common} gradientMap={steps} />}
      </mesh>
      {ink > 0 ? <mesh material={inkMat}>{children}</mesh> : null}
    </group>
  );
};
