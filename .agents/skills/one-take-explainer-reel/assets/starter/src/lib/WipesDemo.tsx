import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { CloudWipe, FireWipe, PortWipe, SlashWipe, WaterWipe } from "./Wipes";

const WIPES = [CloudWipe, FireWipe, WaterWipe, PortWipe, SlashWipe];
export const WIPES_LENGTH = WIPES.length * 1.4;
/** Every wipe over a plain magenta or green picture. If magenta or green shows at the swap, the wipe leaks. */
export const WipesDemo = () => {
  const t = useCurrentFrame() / useVideoConfig().fps, n = Math.floor((t + 0.7) / 1.4);
  return <AbsoluteFill style={{ background: n % 2 ? "#00FF00" : "#FF00FF" }}>{WIPES.map((W, i) => <W key={i} t={t} at={0.7 + i * 1.4} />)}</AbsoluteFill>;
};
