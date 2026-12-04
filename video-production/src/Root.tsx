import React from "react";
import { Composition, Sequence } from "remotion";
import { ColdOpen as ColdOpenScene } from "./scenes/01-ColdOpen";
import { SystemTourScene } from "./scenes/02-SystemTour";
import { NLPPipeline as NLPPipelineScene } from "./scenes/04-NLPPipeline";
import { FinalShowcaseScene } from "./scenes/11-FinalShowcase";
import { MultilingualScene as LiveDemoScene } from "./scenes/05-Multilingual";
import { CreditsScene } from "./scenes/12-Credits";
import { FPS, W, H, TOTAL_FRAMES, SCENES } from "./constants";

const CategorAIzeFull: React.FC = () => (
  <>
    <Sequence from={SCENES.COLD_OPEN.start}      durationInFrames={SCENES.COLD_OPEN.frames}>
      <ColdOpenScene />
    </Sequence>
    <Sequence from={SCENES.SYSTEM_TOUR.start}    durationInFrames={SCENES.SYSTEM_TOUR.frames}>
      <SystemTourScene />
    </Sequence>
    <Sequence from={SCENES.NLP_PIPELINE.start}   durationInFrames={SCENES.NLP_PIPELINE.frames}>
      <NLPPipelineScene />
    </Sequence>
    <Sequence from={SCENES.INBOX_SHOWCASE.start} durationInFrames={SCENES.INBOX_SHOWCASE.frames}>
      <FinalShowcaseScene />
    </Sequence>
    <Sequence from={SCENES.LIVE_DEMO.start}      durationInFrames={SCENES.LIVE_DEMO.frames}>
      <LiveDemoScene />
    </Sequence>
    <Sequence from={SCENES.CREDITS.start}        durationInFrames={SCENES.CREDITS.frames}>
      <CreditsScene />
    </Sequence>
  </>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="CategorAIzeFull"
      component={CategorAIzeFull}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition id="Scene01-ColdOpen"      component={ColdOpenScene}      durationInFrames={SCENES.COLD_OPEN.frames}      fps={FPS} width={W} height={H} />
    <Composition id="Scene02-SystemTour"    component={SystemTourScene}    durationInFrames={SCENES.SYSTEM_TOUR.frames}    fps={FPS} width={W} height={H} />
    <Composition id="Scene03-NLPPipeline"   component={NLPPipelineScene}   durationInFrames={SCENES.NLP_PIPELINE.frames}   fps={FPS} width={W} height={H} />
    <Composition id="Scene04-InboxShowcase" component={FinalShowcaseScene} durationInFrames={SCENES.INBOX_SHOWCASE.frames} fps={FPS} width={W} height={H} />
    <Composition id="Scene05-LiveDemo"      component={LiveDemoScene}      durationInFrames={SCENES.LIVE_DEMO.frames}      fps={FPS} width={W} height={H} />
    <Composition id="Scene06-Credits"       component={CreditsScene}       durationInFrames={SCENES.CREDITS.frames}        fps={FPS} width={W} height={H} />
  </>
);
