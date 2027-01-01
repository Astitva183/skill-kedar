import { Composition } from "remotion";
import { InkDemo } from "./ink/InkDemo";
import { OneTake } from "./OneTake";
import { DURATION, FPS } from "./timeline";

export const Root = () => (
  <>
    <Composition id="OneTake" component={OneTake} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(DURATION * FPS)} />
    <Composition id="InkDemo" component={InkDemo} width={1080} height={1920} fps={FPS} durationInFrames={4 * FPS} />
  </>
);
