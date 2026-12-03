import React from "react";
import { Composition, Sequence } from "remotion";
import { ColdOpen as ColdOpenScene } from "./scenes/01-ColdOpen";
import { ResearchProblem as ResearchProblemScene } from "./scenes/02-ResearchProblem";
import { DatasetScene } from "./scenes/03-Dataset";
import { NLPPipeline as NLPPipelineScene } from "./scenes/04-NLPPipeline";
import { MultilingualScene } from "./scenes/05-Multilingual";
import { ComparisonScene } from "./scenes/06-Comparison";
import { FeedbackScene } from "./scenes/07-Feedback";
import { RobustnessScene } from "./scenes/08-Robustness";
import { EvaluationScene } from "./scenes/09-Evaluation";
import { ContributionScene } from "./scenes/10-Contribution";
import { FinalShowcaseScene } from "./scenes/11-FinalShowcase";
import { CreditsScene } from "./scenes/12-Credits";
import { FPS, W, H, TOTAL_FRAMES, SCENES } from "./constants";

// Full 12-scene composition using <Sequence> for proper frame offsetting.
// Each <Sequence> resets useCurrentFrame() to 0 for the enclosed scene component.
const CategorAIzeFull: React.FC = () => (
  <>
    <Sequence from={SCENES.COLD_OPEN.start}       durationInFrames={SCENES.COLD_OPEN.frames}>
      <ColdOpenScene />
    </Sequence>
    <Sequence from={SCENES.RESEARCH_PROBLEM.start} durationInFrames={SCENES.RESEARCH_PROBLEM.frames}>
      <ResearchProblemScene />
    </Sequence>
    <Sequence from={SCENES.DATASET.start}          durationInFrames={SCENES.DATASET.frames}>
      <DatasetScene />
    </Sequence>
    <Sequence from={SCENES.NLP_PIPELINE.start}     durationInFrames={SCENES.NLP_PIPELINE.frames}>
      <NLPPipelineScene />
    </Sequence>
    <Sequence from={SCENES.MULTILINGUAL.start}     durationInFrames={SCENES.MULTILINGUAL.frames}>
      <MultilingualScene />
    </Sequence>
    <Sequence from={SCENES.COMPARISON.start}       durationInFrames={SCENES.COMPARISON.frames}>
      <ComparisonScene />
    </Sequence>
    <Sequence from={SCENES.FEEDBACK.start}         durationInFrames={SCENES.FEEDBACK.frames}>
      <FeedbackScene />
    </Sequence>
    <Sequence from={SCENES.ROBUSTNESS.start}       durationInFrames={SCENES.ROBUSTNESS.frames}>
      <RobustnessScene />
    </Sequence>
    <Sequence from={SCENES.EVALUATION.start}       durationInFrames={SCENES.EVALUATION.frames}>
      <EvaluationScene />
    </Sequence>
    <Sequence from={SCENES.CONTRIBUTION.start}     durationInFrames={SCENES.CONTRIBUTION.frames}>
      <ContributionScene />
    </Sequence>
    <Sequence from={SCENES.FINAL_SHOWCASE.start}   durationInFrames={SCENES.FINAL_SHOWCASE.frames}>
      <FinalShowcaseScene />
    </Sequence>
    <Sequence from={SCENES.CREDITS.start}          durationInFrames={SCENES.CREDITS.frames}>
      <CreditsScene />
    </Sequence>
  </>
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* Quick preview: first 3 scenes at 720p */}
    <Composition
      id="Preview"
      component={ColdOpenScene}
      durationInFrames={SCENES.COLD_OPEN.frames}
      fps={FPS}
      width={1280}
      height={720}
    />

    {/* Full silent master — 11,100 frames (~6:10 at 30fps) */}
    <Composition
      id="CategorAIzeFull"
      component={CategorAIzeFull}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />

    {/* Individual scene previews */}
    <Composition id="Scene01-ColdOpen"        component={ColdOpenScene}        durationInFrames={SCENES.COLD_OPEN.frames}        fps={FPS} width={W} height={H} />
    <Composition id="Scene02-ResearchProblem" component={ResearchProblemScene} durationInFrames={SCENES.RESEARCH_PROBLEM.frames} fps={FPS} width={W} height={H} />
    <Composition id="Scene03-Dataset"         component={DatasetScene}         durationInFrames={SCENES.DATASET.frames}          fps={FPS} width={W} height={H} />
    <Composition id="Scene04-NLPPipeline"     component={NLPPipelineScene}     durationInFrames={SCENES.NLP_PIPELINE.frames}     fps={FPS} width={W} height={H} />
    <Composition id="Scene05-Multilingual"    component={MultilingualScene}    durationInFrames={SCENES.MULTILINGUAL.frames}     fps={FPS} width={W} height={H} />
    <Composition id="Scene06-Comparison"      component={ComparisonScene}      durationInFrames={SCENES.COMPARISON.frames}       fps={FPS} width={W} height={H} />
    <Composition id="Scene07-Feedback"        component={FeedbackScene}        durationInFrames={SCENES.FEEDBACK.frames}         fps={FPS} width={W} height={H} />
    <Composition id="Scene08-Robustness"      component={RobustnessScene}      durationInFrames={SCENES.ROBUSTNESS.frames}       fps={FPS} width={W} height={H} />
    <Composition id="Scene09-Evaluation"      component={EvaluationScene}      durationInFrames={SCENES.EVALUATION.frames}       fps={FPS} width={W} height={H} />
    <Composition id="Scene10-Contribution"    component={ContributionScene}    durationInFrames={SCENES.CONTRIBUTION.frames}     fps={FPS} width={W} height={H} />
    <Composition id="Scene11-FinalShowcase"   component={FinalShowcaseScene}   durationInFrames={SCENES.FINAL_SHOWCASE.frames}   fps={FPS} width={W} height={H} />
    <Composition id="Scene12-Credits"         component={CreditsScene}         durationInFrames={SCENES.CREDITS.frames}          fps={FPS} width={W} height={H} />
  </>
);
