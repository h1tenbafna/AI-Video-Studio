// Episode entry for the blueprint explainer theme. Render with:
//   npx remotion render src/explainers/<id>/index.tsx Episode <out.mp4> --concurrency 2
import React from "react";
import { AbsoluteFill, Composition, Sequence, getInputProps, registerRoot } from "remotion";
import { loadSpaceGrotesk } from "../../lib/localFonts";
import { FPS, applyPalette, Palette } from "../../blueprint/lib";
import { Sheet, Captions } from "../../blueprint/ui";
import { PALETTE, TITLE } from "./timing";
import { JourneyBar, SCENES, SCENE_COMPONENTS, TOTAL_SECONDS } from "./scenes";
import { WORDS } from "./words";

loadSpaceGrotesk(["500", "600", "700", "800"]);
// topic palette: timing.ts PALETTE, or --props '{"palette":{...}}' for mood-board stills
applyPalette((getInputProps() as { palette?: Palette }).palette ?? PALETTE);
const f = (s: number) => Math.round(s * FPS);

const Episode: React.FC = () => (
  <AbsoluteFill>
    <Sheet title={TITLE} />
    {SCENE_COMPONENTS.map((S, i) => (
      <Sequence key={i} from={f(SCENES[i][0])} durationInFrames={f(SCENES[i][1] - SCENES[i][0])}>
        <S />
      </Sequence>
    ))}
    <JourneyBar />
    <Captions words={WORDS} />
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <Composition id="Episode" component={Episode} durationInFrames={f(TOTAL_SECONDS)} fps={FPS} width={1080} height={1920} />
);
registerRoot(Root);
