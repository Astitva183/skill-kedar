import { loadFont } from "@remotion/google-fonts/Poppins";
import { AbsoluteFill } from "remotion";
import { C } from "../style";
import { ramp, snap } from "./motion";

const { fontFamily } = loadFont("normal", { weights: ["400", "700", "800"], subsets: ["latin"] });
export type Word = [start: number, text: string, key?: boolean];
export type Phrase = { end: number; words: Word[] };
const shadow = "0 3px 8px rgba(0,0,0,.55), 0 0 3px rgba(0,0,0,.5)";

/** Words appear one by one. Newest word is bold; it drops to regular when the next arrives. Key words stay bold yellow. */
export const Captions = ({ t, phrases }: { t: number; phrases: Phrase[] }) => {
  const p = phrases.find((x) => t >= x.words[0][0] && t < x.end);
  if (!p) return null;
  const shown = p.words.filter(([s]) => t >= s);
  return (
    <AbsoluteFill style={{ top: 318, height: 200, alignItems: "center", opacity: 1 - ramp(t, p.end - 0.1, p.end) }}>
      <div style={{ width: 840, textAlign: "center", fontFamily, fontSize: 68, lineHeight: "90px", color: C.text, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill", textShadow: shadow }}>
        {shown.map(([s, text, key], i) => {
          const k = ramp(t, s, s + 0.08);
          return (
            <span key={s} style={{ display: "inline-block", marginRight: i === shown.length - 1 ? 0 : 16, fontWeight: key || i === shown.length - 1 ? 700 : 400, color: key ? C.key : C.text, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined, transform: `translateY(${(1 - k) * 8}px)` }}>{text}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Big outlined term. Use only when a part or idea gets its real name, or for a counting number. */
export const Stamp = ({ t, at, end, text }: { t: number; at: number; end: number; text: string }) =>
  t < at || t >= end ? null : (
    <AbsoluteFill style={{ top: 545, height: 260, alignItems: "center" }}>
      <div style={{ maxWidth: 900, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 124, lineHeight: "118px", color: C.key, WebkitTextStroke: `20px ${C.ink}`, paintOrder: "stroke fill", filter: `drop-shadow(0 9px 0 ${C.ink})`, opacity: 1 - ramp(t, end - 0.15, end), transform: `scale(${0.7 + 0.3 * snap(t, at, 0.22)})` }}>{text}</div>
    </AbsoluteFill>
  );

/** Thin bar on the bottom edge with a small object riding it. Use your topic's object. */
export const Progress = ({ k, icon }: { k: number; icon: React.ReactNode }) => (
  <>
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${k * 100}%`, background: C.key }} />
    <div style={{ position: "absolute", left: `calc(${k * 100}% - 26px)`, bottom: 4 }}>{icon}</div>
  </>
);

export const Handle = ({ t, text }: { t: number; text: string }) => {
  // Slowly changes corner, so it is hard to crop out and never sits on the captions.
  const spots = [[620, 190], [70, 1500], [620, 1500], [70, 190]];
  const [left, top] = spots[Math.floor(t / 9) % spots.length];
  return <div style={{ position: "absolute", left, top, fontFamily, fontSize: 28, color: "#fff", opacity: 0.45, textShadow: "0 1px 3px #0008" }}>{text}</div>;
};
