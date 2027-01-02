import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Colours are used exactly as written (no colour conversion), so hex values match the painted look.
// `Ink` switches the conversion off, so create it before any material, and do not mix it with ThreeCanvas in one composition.
export type V3 = [number, number, number];
export const INK = "#1E1712";

const NOISE = /* glsl */ `
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08; }
float ridge(vec3 p){ float a=.5,s=0.,w=1.; for(int i=0;i<5;i++){ float n=1.-abs(vn(p)*2.-1.); n*=n; s+=n*a*w; w=clamp(n*1.6,0.,1.); p=p*2.07+vec3(11.3,5.1,2.7); a*=.5; } return s; }
`;

const VERT = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vN, vW, vO, vC, vV; varying vec2 vUv2; varying float vD; flat varying float vId; uniform float uId;
#ifdef WAVE
uniform float uT, uAmp;
#endif
void main(){
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #ifdef WAVE
   transformed.y += uAmp*(sin(position.x*3.1+uT*9.)*.5+sin(position.z*4.3-uT*7.)*.35);
  #endif
  vO = position; vN = transformedNormal; vUv2 = uv; vC = vec3(1.); vId = uId;
  #ifdef USE_INSTANCING
   vId += mod(float(gl_InstanceID), 97.)*.0031;
  #endif
  #ifdef USE_COLOR
   vC *= color.rgb;
  #endif
  #ifdef USE_INSTANCING_COLOR
   vC *= instanceColor.rgb;
  #endif
  #include <project_vertex>
  vD = -mvPosition.z; vV = mvPosition.xyz;
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vec4 wp = vec4(transformed,1.);
  #ifdef USE_INSTANCING
   wp = instanceMatrix*wp;
  #endif
  vW = (modelMatrix*wp).xyz;
}`;

const FRAG = /* glsl */ `
layout(location = 1) out highp vec4 gInfo;
uniform vec3 color, uGoldC, uFog; uniform float opacity, uGold, uHeat, uMetal, uFlat, uSoft, uT, uNoInk, uMapOn, uFogK, uRough, uCut, uStudio, uNight, uFogG, uDim;
uniform sampler2D map; uniform vec2 uRep;
varying vec3 vN, vW, vO, vC, vV; varying vec2 vUv2; varying float vD; flat varying float vId;
#include <common>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${NOISE}
void main(){
  vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  vec3 base = color*vC; float alpha = opacity; float flatK = uFlat;
  if(uMapOn > .5){ vec4 m = texture2D(map, vUv2*uRep); if(m.a < .35) discard; base *= m.rgb; }
  vec3 Lv = directionalLights[0].direction;
  float sh = getShadowMask(); if(uStudio > .5){ Lv = normalize(vec3(-.38,.62,.68)); sh = 1.; }
#ifdef FLAME
  float a = vUv2.x, v = vUv2.y, st = floor(uT*14.)/14.;
  vec2 ac = vec2(sin(a*6.2832), cos(a*6.2832));
  float n = vn(vec3(ac*2.4, v*1.7 - st*6.)), n2 = vn(vec3(ac*6.5, v*.9 - st*9.)+9.);
  float e = 1.06 - v - n*.34*smoothstep(.0,.5,v) - n2*.42*smoothstep(.05,.8,v);
  if(e < 0. || v < .0) discard;
  float lick = n2*.62 + n*.38 + (v-.35)*.42; // long tongues running down the plume
  base = e < .07 ? vec3(.80,.20,.10) : lick > .68 ? vec3(.91,.33,.12) : lick > .53 ? vec3(.97,.53,.14) : lick > .36 ? vec3(.99,.74,.27) : vec3(1.,.93,.66);
  if(color.b > .5) base = mix(base, vec3(.62,.78,1.), smoothstep(.55,.9,e)*.9);
  flatK = 1.;
#endif
#ifdef EARTH
  vec3 p = normalize(vO); float cst = (vn(p*9.)-.5)*.10 + (vn(p*31.)-.5)*.045 + (vn(p*95.)-.5)*.018; float c0 = fbm(p*2.3+vec3(3.1,1.7,8.2)) + cst; float k = c0 - .515;
  float nl0 = dot(normalize(vN), directionalLights[0].direction);
  vec3 sea = k < -.11 ? vec3(.085,.33,.68) : k < -.045 ? vec3(.12,.44,.80) : k < -.014 ? vec3(.20,.58,.89) : vec3(.42,.80,.93);
  float g1 = fbm(p*13.+4.), lat = abs(p.z), rg = ridge(p*16.);
  vec3 land = g1 < .44 ? vec3(.20,.52,.25) : g1 < .54 ? vec3(.36,.66,.27) : vec3(.60,.76,.32);
  float dry = fbm(p*4.1+17.); land = mix(land, g1 < .5 ? vec3(.85,.63,.34) : vec3(.93,.77,.47), smoothstep(.54,.57,dry)); land = mix(land, rg > .86 ? vec3(.94,.95,.97) : vec3(.55,.44,.38), smoothstep(.70,.74,rg)*smoothstep(.02,.05,k));
  land *= .94 + .12*step(.5, vn(p*190.)); land = k < .008 ? vec3(.97,.87,.62) : land;
  base = k < 0. ? sea : land; if(lat > .86 + cst) base = vec3(.93,.97,1.);
  float bl = 1.-abs(vn(p*34.)*2.-1.), bl2 = 1.-abs(vn(p*85.)*2.-1.); vec3 q = p*vec3(5.2,8.5,5.2) + 1.6*fbm(p*3.3) + vec3(uT*.012,0.,0.); float w = fbm(q) + (bl-.5)*.085 + (bl2-.5)*.04;
  float w2 = fbm(q + vec3(-.05,.10,.10)) + (bl-.5)*.085; if(w > .558) base = w < .57 ? base*vec3(.55,.66,.86) : (w2 > w + .012 ? vec3(.74,.84,.96) : vec3(.97,.985,1.));
  float day = smoothstep(-.06,.10,nl0); vec3 nightC = base*vec3(.10,.14,.30) + vec3(.012,.02,.07); if(k > .004 && w < .56){ float ct = vn(p*210.)*.6 + vn(p*60.+3.)*.5; if(ct > .78) nightC = vec3(1.,.80,.36); else if(ct > .71) nightC = vec3(.55,.36,.20); }
  base *= nl0 > .42 ? 1. : .86; base = mix(nightC, base, day); base = mix(base, vec3(1.,.52,.22), (1.-smoothstep(.0,.10,abs(nl0-.03)))*.55); flatK = 1.;
#endif
#ifdef SPACE
  vec3 d = normalize(vO); vec3 wv = d*2.1 + 1.3*fbm(d*2.6+5.); float nb = fbm(wv), nc = fbm(d*3.1+21.), nz = nb + (vn(d*23.)-.5)*.05;
  base = nz < .40 ? vec3(.070,.085,.270) : nz < .47 ? vec3(.095,.120,.350) : nz < .54 ? vec3(.135,.165,.440) : nz < .60 ? vec3(.20,.20,.52) : vec3(.30,.24,.58); base = mix(base, vec3(.10,.33,.56), smoothstep(.56,.60,nc)*.6);
  for(int L=0; L<2; L++){ float S = L==0 ? 46. : 105.; vec3 g = d*S, ig = floor(g); float r1 = h31(ig + 3.); if(r1 > (L==0 ? .965 : .93)){ vec3 cc = ig + .3 + .4*vec3(h31(ig+1.),h31(ig+2.),h31(ig+7.)); float ds = length(g-cc)*(L==0 ? 1. : .8); float tw = .75 + .25*sin(uT*3.+r1*900.); float rr = (L==0 ? .13 : .11)*tw; if(ds < rr) base = r1 > .985 ? vec3(1.,.90,.62) : vec3(.97,.98,1.); else if(ds < rr*1.9) base += vec3(.10,.12,.18); } }
  flatK = 1.;
#endif
#ifdef ATMO
  float av = dot(normalize(vN), normalize(-vV)), ad = smoothstep(-.12,.22,dot(normalize(vN), directionalLights[0].direction));
  float a0 = av < .07 ? .16 : av < .14 ? .34 : av < .215 ? .58 : av < .29 ? .86 : .62*(1.-smoothstep(.29,.60,av)); alpha = a0*mix(.10,1.,ad); base = av < .14 ? vec3(.30,.62,.98) : av < .215 ? vec3(.45,.76,1.) : vec3(.70,.90,1.); base = mix(vec3(1.,.55,.28), base, smoothstep(.0,.35,ad)); flatK = 1.;
#endif
#ifdef SKY
  float y = normalize(vO).y; base = mix(vec3(.62,.82,.95), vec3(.235,.565,.885), smoothstep(-.02,.28,y)); base = mix(base, vec3(.16,.43,.80), smoothstep(.3,.95,y));
  vec3 d = normalize(vO); float wisp = fbm(vec3(d.x*3./max(.12,d.y+.1), d.z*9./max(.12,d.y+.1), 1.)); base = mix(base, vec3(.72,.86,.97), smoothstep(.58,.72,wisp)*.35*smoothstep(.08,.3,y)); flatK = 1.;
#endif
  float b = fbm(vO*uRough) - .5;
  vec3 c = base;
  if(flatK < .5){
    float nl = dot(N, Lv) + b*.22;
    float lit = smoothstep(.0,.07,nl)*mix(.0,1.,sh);
    float hi = smoothstep(.70,.78,nl)*sh;
    vec3 shade = base*mix(mix(vec3(.40,.45,.56), vec3(.56,.60,.68), smoothstep(-.9,.5,N.y+b*.5)), vec3(.77,.83,.93), uSoft*step(1.9,base.r+base.g+base.b));
    c = mix(shade, base, lit); c = mix(c, base*1.07+vec3(.055), hi);
    if(uMetal > 0.){ float r = reflect(vec3(0.,0.,-1.), N).y + b*.35; float s1 = smoothstep(.28,.34,r)*(1.-smoothstep(.52,.6,r)), s2 = smoothstep(-.5,-.42,r)*(1.-smoothstep(-.2,-.12,r));
      c = mix(c, c*1.18+.10, s1*uMetal*mix(.4,1.,lit)); c = mix(c, c*.70, s2*uMetal); }
    c *= 1. + b*.16;
  } else c *= 1. + b*.05*(1.-step(.5,uNoInk));
  c = mix(c, mix(vec3(.93,.33,.12), vec3(1.,.72,.26), smoothstep(.45,1.,uHeat+b*.5)), smoothstep(0.,1.,uHeat)*.9);
  c = mix(c, uGoldC*(.85+.3*smoothstep(0.,.7,dot(N,Lv))), uGold*.72);
  c = mix(c, c*vec3(.25,.30,.52) + vec3(.008,.014,.045), uNight*uDim);
  float fog = uFogG*uFogK*(1.-exp(-vD*vD*1.1e-7 - vD*5.5e-5)); c = mix(c, uFog, clamp(fog,0.,.9));
#ifdef GLASS
  float fr = 1.-abs(N.z); float band = smoothstep(.48,.5,fract(vO.x*.55+vO.y*.9))*(1.-smoothstep(.72,.74,fract(vO.x*.55+vO.y*.9)));
  alpha = opacity*(.55+fr*.9); c = mix(c, vec3(1.), band*.28);
#endif
  if(uCut > 0.){ float q = fbm(vO*2.3)*.8; if(q < uCut) discard; }
  gl_FragColor = vec4(c, clamp(alpha,0.,1.));
  gInfo = vec4(N.xy, uNoInk > .5 ? 0. : (uSoft > .5 ? -vId : vId), vD);
}`;

let nextId = 1;
/** Shared by every material: night 0..1 and haze on or off. */
export const G = { uNight: { value: 0 }, uFogG: { value: 1 } };
export type Opt = { metal?: number; flat?: boolean; soft?: boolean; noInk?: boolean; map?: THREE.Texture; rep?: [number, number]; double?: boolean; opacity?: number; lit?: boolean; kind?: "FLAME" | "EARTH" | "SPACE" | "ATMO" | "SKY" | "GLASS" | "WAVE"; vcol?: boolean; fog?: number; rough?: number; over?: boolean; cast?: boolean };
export type InkMat = THREE.ShaderMaterial;
export const mat = (color: string, o: Opt = {}): InkMat => {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true, defines: o.kind ? { [o.kind]: 1 } : {},
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
      color: { value: new THREE.Color(color) }, opacity: { value: o.opacity ?? 1 }, uGold: { value: 0 }, uHeat: { value: 0 }, uMetal: { value: o.metal ?? 0 }, uFlat: { value: o.flat ? 1 : 0 },
      uSoft: { value: o.soft ? 1 : 0 }, uT: { value: 0 }, uAmp: { value: 0 }, uNoInk: { value: o.noInk ? 1 : 0 }, uMapOn: { value: o.map ? 1 : 0 }, map: { value: null }, uRep: { value: new THREE.Vector2(...(o.rep ?? [1, 1])) },
      uId: { value: nextId = (nextId % 900) + 1 }, uGoldC: { value: new THREE.Color("#FFC928") }, uFog: { value: new THREE.Color("#8FC0E8") }, uFogK: { value: o.fog ?? 1 }, uRough: { value: o.rough ?? 1.6 }, uCut: { value: 0 }, uStudio: { value: 0 }, uNight: { value: 0 }, uFogG: { value: 1 }, uDim: { value: o.flat || o.lit || o.kind === "FLAME" ? 0 : 1 },
    }]),
    side: o.double ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.over, depthWrite: !o.over, vertexColors: !!o.vcol,
  });
  m.uniforms.map.value = o.map ?? null; m.uniforms.uNight = G.uNight; m.uniforms.uFogG = G.uFogG;
  return m;
};
export type Place = { p?: V3; r?: V3; s?: V3 | number };
export const place = <T extends THREE.Object3D>(o: T, { p, r, s }: Place): T => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(...s); return o; };
export type InkMesh = THREE.Mesh<THREE.BufferGeometry, InkMat>;
export const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, o: Opt & Place = {}): InkMesh => {
  const m = new THREE.Mesh(geo, mat(color, o)) as InkMesh; m.castShadow = o.cast ?? (!o.over && !o.flat); m.receiveShadow = true;
  if (o.over) m.layers.set(1); place(m, o); parent.add(m); return m;
};
export const group = (parent: THREE.Object3D, o: Place = {}) => { const g = new THREE.Group(); place(g, o); parent.add(g); return g; };
export const instanced = (parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, mats: THREE.Matrix4[], o: Opt & { colors?: string[] } = {}) => {
  const m = new THREE.InstancedMesh(geo, mat(color, o), mats.length); mats.forEach((x, i) => m.setMatrixAt(i, x));
  if (o.colors) { const c = new THREE.Color(); mats.forEach((_, i) => m.setColorAt(i, c.set(o.colors![i % o.colors!.length]))); }
  m.castShadow = o.cast ?? !o.flat; m.receiveShadow = true; m.frustumCulled = false; if (o.over) m.layers.set(1); parent.add(m); return m;
};
const tmp = new THREE.Object3D();
export const mx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1, order: THREE.EulerOrder = "XYZ") => { tmp.position.set(...p); tmp.rotation.set(r[0], r[1], r[2], order); typeof s === "number" ? tmp.scale.setScalar(s) : tmp.scale.set(...s); tmp.updateMatrix(); return tmp.matrix.clone(); };
export const setU = (o: THREE.Object3D, k: string, v: number) => o.traverse((x) => { const m = (x as InkMesh).material as InkMat | undefined; if (m?.uniforms?.[k]) m.uniforms[k].value = v; });
/** Moves a part between the solid pass (with ink lines) and the see-through pass. */
export const setOpacity = (o: THREE.Object3D, v: number) => o.traverse((x) => { const m = (x as InkMesh).material as InkMat | undefined; if (!m?.uniforms) return; const over = v < 0.995; m.uniforms.opacity.value = v; m.transparent = over; m.depthWrite = !over; x.layers.set(over ? 1 : 0); x.castShadow = v > 0.5; x.visible = v > 0.01; });

// ---- geometry helpers ----
export const box = (x: number, y: number, z: number, b = 0) => { if (!b) return new THREE.BoxGeometry(x, y, z); const s = new THREE.Shape(); const w = x / 2 - b, h = y / 2 - b; s.moveTo(-w, -h - b); s.lineTo(w, -h - b); s.quadraticCurveTo(w + b, -h - b, w + b, -h); s.lineTo(w + b, h); s.quadraticCurveTo(w + b, h + b, w, h + b); s.lineTo(-w, h + b); s.quadraticCurveTo(-w - b, h + b, -w - b, h); s.lineTo(-w - b, -h); s.quadraticCurveTo(-w - b, -h - b, -w, -h - b); const g = new THREE.ExtrudeGeometry(s, { depth: z - b * 0.8, bevelSize: b * 0.4, bevelThickness: b * 0.4, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -(z - b * 0.8) / 2); return g; };
export const cyl = (r0: number, r1: number, h: number, n = 28, open = false) => new THREE.CylinderGeometry(r1, r0, h, n, 1, open);
/** Cylinder along x. r0 at -x end. */
export const cylX = (r0: number, r1: number, h: number, n = 32, open = false) => cyl(r0, r1, h, n, open).rotateZ(-Math.PI / 2);
export const sph = (r: number, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);
export const tube = (pts: V3[], r: number, seg = 40, rs = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs);
export const latheX = (pts: [number, number][], n = 48) => { const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), n); return g.rotateZ(-Math.PI / 2); };
/** Skin over a grid of points. rows x cols; `wrap` closes the columns. */
export const skin = (rows: V3[][], wrap = false, flip = false, uv?: (p: V3, i: number, j: number) => [number, number]) => {
  const R = rows.length, N = rows[0].length, pos: number[] = [], uvs: number[] = [], idx: number[] = [], cols = wrap ? N + 1 : N;
  rows.forEach((row, i) => { for (let j = 0; j < cols; j++) { const p = row[j % N]; pos.push(...p); uvs.push(...(uv ? uv(p, i, j) : [j / (cols - 1), i / (R - 1)])); } });
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1; flip ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (wrap) { const n = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * cols, b = a + cols - 1; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
};
export const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!["position", "normal", "uv"].includes(k)) h.deleteAttribute(k); return h; }))!;
/** Smooth curve through [x, y] points. */
export const curve = (pts: [number, number][]) => (x: number) => {
  if (x <= pts[0][0]) return pts[0][1]; const n = pts.length; if (x >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0; while (x > pts[i + 1][0]) i++; const d = (k: number) => (pts[k + 1][1] - pts[k][1]) / (pts[k + 1][0] - pts[k][0]);
  const m = (k: number) => { if (k === 0) return d(0); if (k === n - 1) return d(n - 2); const a = d(k - 1), b = d(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = pts[i + 1][0] - pts[i][0], u = (x - pts[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pts[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * pts[i + 1][1] + (u3 - u2) * h * m(i + 1);
};
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

// ---- renderer: solid pass → ink lines → see-through pass → downsample ----
const quadV = `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }`;
const INKF = /* glsl */ `varying vec2 v; uniform sampler2D tC, tI; uniform vec2 px; uniform float w, fd;
vec3 nn(vec4 i){ return vec3(i.xy, sqrt(max(0.,1.-dot(i.xy,i.xy)))); }
void main(){
  vec4 c = texture2D(tC, v), i0 = texture2D(tI, v); float sil = 0., cre = 0.; float soft = i0.z < 0. ? 1. : 0.; float dm = i0.w; vec3 n0 = nn(i0);
  for(int k=0;k<8;k++){ float a = float(k)*.785398; vec2 d = vec2(cos(a),sin(a));
    vec4 s = texture2D(tI, v + d*px*w); float dz = abs(s.w-i0.w)/max(.05,min(s.w,i0.w));
    float e = max(step(.0005, abs(abs(s.z)-abs(i0.z))), smoothstep(.05,.09,dz)); if(s.z == 0. && i0.z == 0.) e = 0.; sil += e; if(e > .5 && s.w < dm){ dm = s.w; soft = s.z < 0. ? 1. : 0.; }
    vec4 s2 = texture2D(tI, v + d*px*w*.62); if(abs(s2.z-i0.z) < .0005 && i0.z != 0.) cre += smoothstep(.32,.62, 1.-dot(nn(s2),n0));
  }
  float l = max(smoothstep(.6,2.6,sil), smoothstep(.8,2.6,cre)*.8*(1.-smoothstep(25.,90.,i0.w*fd)));
  l *= 1.-smoothstep(300.,2200.,dm*fd)*.85;
  vec3 ink = mix(c.rgb*.24, vec3(.085,.062,.05), .55); ink = mix(ink, c.rgb*vec3(.60,.66,.76), soft); 
  gl_FragColor = vec4(mix(c.rgb, ink, l*.94), 1.);
}`;
const OUTF = /* glsl */ `varying vec2 v; uniform sampler2D tC; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(float(i%2)-.5, float(i/2)-.5); c += texture2D(tC, v+o*px).rgb; } c*=.25; float g = dot(c, vec3(.3,.59,.11)); c = clamp(mix(vec3(g), c, 1.17), 0., 1.); gl_FragColor = vec4(c,1.); }`;

export class Ink {
  r: THREE.WebGLRenderer; a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget; quad: THREE.Mesh; qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); ink: THREE.ShaderMaterial; out: THREE.ShaderMaterial;
  constructor(canvas: HTMLCanvasElement, public w: number, public h: number, ss: number) {
    THREE.ColorManagement.enabled = false;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false; this.r.autoClear = false; this.r.info.autoReset = true;
    const W = Math.round(w * ss), H = Math.round(h * ss), depth = new THREE.DepthTexture(W, H, THREE.FloatType);
    this.a = new THREE.WebGLRenderTarget(W, H, { count: 2, depthTexture: depth, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); this.a.textures[1].type = THREE.HalfFloatType;
    this.a.textures[1].type = THREE.FloatType;
    this.b = new THREE.WebGLRenderTarget(W, H, { depthTexture: depth, generateMipmaps: false });
    const px = new THREE.Vector2(1 / W, 1 / H);
    const q = (f: string, u: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: quadV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    this.ink = q(INKF, { tC: { value: this.a.textures[0] }, tI: { value: this.a.textures[1] }, px: { value: px }, w: { value: 1.55 * ss * (w / 1080) }, fd: { value: 1 } });
    this.out = q(OUTF, { tC: { value: this.b.texture }, px: { value: px.clone().multiplyScalar(ss / 2) } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);
  }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera) {
    const r = this.r; cam.layers.set(0); r.shadowMap.needsUpdate = true; r.setRenderTarget(this.a); r.setClearColor(0x3d93e2, 1); r.clear(); r.render(scene, cam);
    r.setRenderTarget(this.b); this.quad.material = this.ink; r.render(this.qs, this.qc);
    cam.layers.set(1); r.shadowMap.needsUpdate = false; r.render(scene, cam);
    r.setRenderTarget(null); this.quad.material = this.out; r.render(this.qs, this.qc);
  }
}
