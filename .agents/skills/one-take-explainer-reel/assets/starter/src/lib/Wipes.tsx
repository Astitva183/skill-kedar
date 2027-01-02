/**
 * Hidden cuts. Swap the world exactly at `at`: every wipe covers the whole picture then (the `Wipes` composition tests it).
 * Pick the one that belongs to the story: cloud to change place, fire for heat, water for water, porthole for in and out of a room, slash for a turn.
 */
import { AbsoluteFill, Easing } from "remotion";
import { ramp, rnd } from "./motion";
import { C } from "../style";

/** Flying through a cloud hides the change of place: puffs rush in from the travel side, cover everything, and rush out the other. */
export const CloudWipe = ({ t, at, half = 0.25 }: { t: number; at: number; half?: number }) => {
  if (t < at - half || t > at + half + 0.1) return null; const x = t < at ? 1 - ramp(t, at - half, at - 0.01, Easing.linear) : -ramp(t, at + 0.01, at + half, Easing.linear); const W = 1080, H = 1920, off = x * 2150;
  const puffs = Array.from({ length: 70 }, (_, i) => { const e = i < 18 ? -1 : i < 36 ? 1 : 0; const y = e ? ((i % 18) / 17) * H : rnd(i + 3) * H, r = 190 + rnd(i) * 120; return { x: W / 2 + (e ? e * (700 + rnd(i + 9) * 90) : (rnd(i + 5) - 0.5) * 1300), y, r }; });
  return <AbsoluteFill><svg width={W} height={H} style={{ position: "absolute", transform: `translateX(${off}px)`, overflow: "visible" }}>
    {puffs.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r + 7} fill="#8FA9CC" />)}<rect x={-170} y={-50} width={1420} height={2020} fill="#DCE8F5" />
    {puffs.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={p.r} fill={i % 3 ? "#DCE8F5" : "#CFDFF1"} /><circle cx={p.x + 16} cy={p.y - 26} r={p.r * 0.84} fill="#F7FAFD" /></g>)}
    {puffs.filter((_, i) => i % 4 === 0).map((p, i) => <path key={i} d={`M ${p.x - p.r * 0.5} ${p.y + p.r * 0.3} q ${p.r * 0.5} ${p.r * 0.4} ${p.r} 0`} stroke="#A9C1DF" strokeWidth={7} fill="none" strokeLinecap="round" />)}
  </svg></AbsoluteFill>;
};
/** A wall of fire rises past the lens. */
export const FireWipe = ({ t, at }: { t: number; at: number }) => {
  const a = at - 0.3, b = at + 0.42; if (t < a || t > b) return null; const q = Math.floor(t * 15), up = ramp(t, a, at - 0.05, Easing.out(Easing.quad)), out = ramp(t, at + 0.06, b, Easing.in(Easing.quad)); const H = 1920;
  const layer = (n: number, c: string, lag: number, amp: number) => { const top = H - (H + 520) * Math.min(1 - lag * 4.2, up * 1.15 - lag), bot = H + 300 - (H + 1100) * Math.max(0, out * 1.2 - lag * 0.6); if (bot <= top) return null; let d = `M -80 ${bot}`; for (let i = 0; i <= n; i++) { const x = -80 + (i / n) * 1240; d += ` L ${x} ${bot + (i % 2 ? 1 : -1) * 130 * (0.5 + rnd(i + q))}`; } for (let i = n; i >= 0; i--) { const x = -80 + (i / n) * 1240, w = 1240 / n; const y = top + (i % 2 ? -amp : amp * 0.5) * (0.5 + rnd(i * 3 + q + n)); d += ` Q ${x + w * 0.6} ${y + 60} ${x} ${y}`; } return <path key={c} d={d + " Z"} fill={c} stroke={C.ink} strokeWidth={c === "#D9432A" ? 10 : 0} strokeLinejoin="round" />; };
  return <AbsoluteFill><svg width={1080} height={H} style={{ position: "absolute", overflow: "visible" }}>{layer(9, "#D9432A", 0, 260)}{layer(8, "#F58A2B", 0.05, 300)}{layer(7, "#FFC24A", 0.1, 340)}{layer(5, "#FFE9A6", 0.17, 380)}</svg></AbsoluteFill>;
};
/** A brass porthole closes over the picture and opens on the next place. `cx, cy`: where it closes. */
export const PortWipe = ({ t, at, cx = 540, cy = 1000 }: { t: number; at: number; cx?: number; cy?: number }) => {
  const a = at - 0.26, b = at + 0.32; if (t < a || t > b) return null; const r = t < at ? 1500 * (1 - ramp(t, a, at - 0.03, Easing.in(Easing.quad))) : 1500 * ramp(t, at + 0.03, b, Easing.in(Easing.quad)), turn = (t - at) * 260;
  return <AbsoluteFill><svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}><defs><mask id="port"><rect x={-20} y={-20} width={1120} height={1960} fill="#fff" /><circle cx={cx} cy={cy} r={Math.max(0, r)} fill="#000" /></mask></defs><rect x={-20} y={-20} width={1120} height={1960} fill="#8F5A32" mask="url(#port)" />
    <g mask="url(#port)">{Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={-20} y={i * 168 - 20} width={1120} height={150} fill={["#DB9A50", "#C98540", "#E6AC66"][i % 3]} /><path d={`M -20 ${i * 168 + 40} q 300 ${26 - rnd(i) * 50} 620 0 t 620 0`} stroke="#9A5E2C" strokeWidth={6} fill="none" /></g>)}</g>
    <g transform={`rotate(${turn} ${cx} ${cy})`}><circle cx={cx} cy={cy} r={r + 46} fill="none" stroke={C.ink} strokeWidth={124} /><circle cx={cx} cy={cy} r={r + 46} fill="none" stroke="#E3A92C" strokeWidth={100} /><circle cx={cx} cy={cy} r={r + 24} fill="none" stroke="#FFD86B" strokeWidth={18} />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={cx + Math.cos(i * 0.5236) * (r + 50)} cy={cy + Math.sin(i * 0.5236) * (r + 50)} r={15} fill="#8F6A1E" stroke={C.ink} strokeWidth={5} />)}</g></svg></AbsoluteFill>;
};
/** A splash of water fills the picture from below and drains out at the top. */
export const WaterWipe = ({ t, at }: { t: number; at: number }) => {
  const a = at - 0.3, b = at + 0.4; if (t < a || t > b) return null; const up = ramp(t, a, at - 0.05, Easing.out(Easing.quad)), out = ramp(t, at + 0.05, b, Easing.in(Easing.quad)), H = 1920;
  const layer = (c: string, lag: number, ph: number) => { const top = H + 200 - (H + 560) * Math.min(1, up * (1.25 - lag) ), bot = H + 300 - (H + 900) * Math.max(0, out * 1.15 - lag * 0.4); let d = `M -60 ${bot + 200}`; const wave = (y: number, x: number, k: number) => y + Math.sin(x * 0.011 * k + t * 16 + ph) * 62 + Math.sin(x * 0.023 * k - t * 11 + ph) * 26; d = `M -60 ${wave(bot, -60, 1)}`; for (let x = -60; x <= 1140; x += 30) d += ` L ${x} ${wave(bot, x, 1)}`; for (let x = 1140; x >= -60; x -= 30) d += ` L ${x} ${wave(top, x, 1.2)}`; return <path key={c} d={d + " Z"} fill={c} stroke={lag ? "none" : C.ink} strokeWidth={10} />; };
  return <AbsoluteFill><svg width={1080} height={H} style={{ position: "absolute", overflow: "visible" }}>{layer("#2F8FD0", 0, 0)}{layer("#4CC7F0", 0.06, 1.3)}{layer("#8FE3FA", 0.13, 2.6)}{out < 0.5 && up > 0.3 ? Array.from({ length: 26 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={H * (1.1 - up) + rnd(i + 5) * 1500} r={12 + rnd(i + 8) * 34} fill="none" stroke="#E4FAFF" strokeWidth={7} />) : null}</svg></AbsoluteFill>;
};
/** Comic-book slash: coloured bands cut across on the diagonal. */
export const SlashWipe = ({ t, at, flip = false }: { t: number; at: number; flip?: boolean }) => {
  const a = at - 0.22, b = at + 0.3; if (t < a || t > b) return null; const x = t < at ? -2300 * (1 - ramp(t, a, at - 0.03, Easing.out(Easing.quad))) : 2300 * ramp(t, at + 0.04, b, Easing.in(Easing.quad));
  return <AbsoluteFill style={{ transform: flip ? "scaleX(-1)" : undefined }}><svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}><g transform={`translate(${x} 0)`}>{([[-760, 2600, C.ink], [-700, 2480, "#FFE11A"], [-560, 2200, "#F6F8FB"], [-130, 1340, "#2F6686"]] as [number, number, string][]).map(([q, w, c]) => <path key={c} d={`M ${q + 420} -40 H ${q + w + 420} L ${q + w - 0} 1960 H ${q} Z`} fill={c} />)}{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${-300 + rnd(i) * 1500} ${60 + i * 118} h ${320 + rnd(i + 5) * 500}`} stroke="#8FC0E8" strokeWidth={6 + rnd(i + 2) * 10} strokeLinecap="round" opacity={0.7} />)}</g></svg></AbsoluteFill>;
};
