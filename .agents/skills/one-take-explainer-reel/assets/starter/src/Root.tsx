import { Composition } from "remotion";
import { InkDemo } from "./ink/InkDemo";
import { PlanetDemo } from "./ink/Planet";
import { WipesDemo, WIPES_LENGTH } from "./lib/WipesDemo";
import { OneTake } from "./OneTake";
import { DURATION, FPS } from "./timeline";

export const Root = () => (
  <>
    <Composition id="OneTake" component={OneTake} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(DURATION * FPS)} />
    <Composition id="InkDemo" component={InkDemo} width={1080} height={1920} fps={FPS} durationInFrames={4 * FPS} />
    <Composition id="Planet" component={PlanetDemo} width={1080} height={1920} fps={FPS} durationInFrames={4 * FPS} />
    <Composition id="Wipes" component={WipesDemo} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(WIPES_LENGTH * FPS)} />
  </>
);
