import React from 'react';
import {Composition} from 'remotion';
import {TimerPwm01Branded} from './episodes/timer-pwm-01/TimerPwm01Branded';
import {brandingTiming} from './components/branding/branding.config';
import {TimerPwm01} from './episodes/timer-pwm-01/TimerPwm01';
import {TimerBasics} from './episodes/timer-basics/TimerBasics';
import {TimerIntro} from './episodes/timer-intro/TimerIntro';
import type {IntroProps} from './episodes/timer-intro/TimerIntro';
import {PesThreeSmoke} from './episodes/three-smoke/PesThreeSmoke';
import {smokeFrames} from './episodes/three-smoke/pose';
import {DesignPreview} from './episodes/design-preview/DesignPreview';
import {previewDurationInFrames, previewFps} from './episodes/design-preview/fixture';
import {FanControlDemoS04} from './episodes/fan-control-demo/FanControlDemoS04';
import {FanControlDemoS04Narrated} from './episodes/fan-control-demo/FanControlDemoS04Narrated';
import {buildNarration} from './episodes/fan-control-demo/narration';
import type {NarratedProps} from './episodes/fan-control-demo/narration';
import {demoFrames,demoFps} from './episodes/fan-control-demo/timeline';
import {FanControlEpisode01Animatic} from './episodes/fan-control-01/FanControlEpisode01Animatic';
import {FanControlEpisode01D2,FanControlEpisode01D2Master,FanControlEpisode01D2EnReview,FanControlEpisode01D2EnMaster} from './episodes/fan-control-01/d2/FanControlEpisode01D2';
import {englishMasterMetadata} from './episodes/fan-control-01/d2/english-master';
import {buildD2,buildEnglishD2} from './episodes/fan-control-01/d2/timing';
import type {D2Props,EnglishD2Props} from './episodes/fan-control-01/d2/timing';
import {FanControlEpisode01Narrated} from './episodes/fan-control-01/FanControlEpisode01Narrated';
import {buildEpisodeNarration} from './episodes/fan-control-01/narration';
import type {EpisodeNarratedProps} from './episodes/fan-control-01/narration';
import {FanPublishingIntro, FanPublishingOutro, FanPublishingThumbnail, FanPublishingIntroEn, FanPublishingOutroEn, FanPublishingThumbnailEn} from './episodes/fan-control-01/PublishingCards';
import {episodeFrames,episodeFps} from './episodes/fan-control-01/timeline';
const d2Metadata = ({props}: {props:D2Props}) => ({durationInFrames:props.narration?buildD2(props.narration).durationInFrames:episodeFrames});

export const RemotionRoot: React.FC = () => <>
  <Composition id="FanPublishingIntro" component={FanPublishingIntro} width={1920} height={1080} fps={30} durationInFrames={150}/>
  <Composition id="FanPublishingOutro" component={FanPublishingOutro} width={1920} height={1080} fps={30} durationInFrames={1140}/>
  <Composition id="FanPublishingThumbnail" component={FanPublishingThumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{artwork: ''}}/>
  <Composition id="FanPublishingIntroEn" component={FanPublishingIntroEn} width={1920} height={1080} fps={30} durationInFrames={150}/>
  <Composition id="FanPublishingOutroEn" component={FanPublishingOutroEn} width={1920} height={1080} fps={30} durationInFrames={1140}/>
  <Composition id="FanPublishingThumbnailEn" component={FanPublishingThumbnailEn} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{artwork:''}}/>
  <Composition id="FanControlEpisode01D2" component={FanControlEpisode01D2} width={1920} height={1080} fps={episodeFps} durationInFrames={episodeFrames} defaultProps={{longText:false,narration:null} as D2Props} calculateMetadata={d2Metadata}/>
  <Composition id="FanControlEpisode01D2Master" component={FanControlEpisode01D2Master} width={1920} height={1080} fps={episodeFps} durationInFrames={episodeFrames} defaultProps={{longText:false,narration:null} as D2Props} calculateMetadata={d2Metadata}/>
  <Composition id="FanControlEpisode01D2EnReview" component={FanControlEpisode01D2EnReview} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{longText:false,narration:null} as EnglishD2Props}
    calculateMetadata={({props})=>({durationInFrames:props.narration?buildEnglishD2(props.narration).durationInFrames:150})}/>
  <Composition id="FanControlEpisode01D2EnMaster" component={FanControlEpisode01D2EnMaster} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{longText:false,narration:null} as EnglishD2Props}
    calculateMetadata={({props})=>englishMasterMetadata(props)}/>
  <Composition id="FanControlEpisode01Narrated" component={FanControlEpisode01Narrated} width={1920} height={1080} fps={episodeFps} durationInFrames={episodeFrames} defaultProps={{longText:false,narration:null} as EpisodeNarratedProps} calculateMetadata={({props})=>({durationInFrames:props.narration?buildEpisodeNarration(props.narration).durationInFrames:episodeFrames})}/>
  <Composition id="FanControlEpisode01Animatic" component={FanControlEpisode01Animatic} width={1920} height={1080} fps={episodeFps} durationInFrames={episodeFrames} defaultProps={{longText:false}}/>
  <Composition id="FanControlDemoS04" component={FanControlDemoS04} width={1920} height={1080} fps={demoFps} durationInFrames={demoFrames} defaultProps={{longText:false}}/>
  <Composition id="FanControlDemoS04Narrated" component={FanControlDemoS04Narrated} width={1920} height={1080} fps={demoFps}
    durationInFrames={demoFrames} defaultProps={{longText:false,narration:null} as NarratedProps}
    calculateMetadata={({props}) => ({durationInFrames: props.narration ? buildNarration(props.narration).durationInFrames : demoFrames})}/>
  <Composition id="DesignPreview" component={DesignPreview} width={1920} height={1080} fps={previewFps} durationInFrames={previewDurationInFrames} defaultProps={{longText:false}}/>
  <Composition id="PesThreeSmoke" component={PesThreeSmoke} width={1920} height={1080} fps={30} durationInFrames={smokeFrames}/>
  <Composition id="Stm32TimerPwm01Branded" component={TimerPwm01Branded} width={1920} height={1080} fps={30} durationInFrames={9690} defaultProps={{clips: [], sections: [], fps: 30, durationInFrames: 8400, locale: 'de', introSeconds: 5, outroSeconds: 38}} calculateMetadata={({props}) => ({fps: props.fps, durationInFrames: brandingTiming(props.durationInFrames, props.fps, props.introSeconds, props.outroSeconds).durationInFrames})}/>
  <Composition id="Stm32TimerPwm01" component={TimerPwm01} width={1920} height={1080} fps={30} durationInFrames={8400} defaultProps={{clips: [], sections: [], fps: 30, durationInFrames: 8400}} calculateMetadata={({props}: {props: IntroProps}) => ({fps: props.fps, durationInFrames: props.durationInFrames})}/>
  <Composition id="Stm32TimerGrundlagen" component={TimerBasics} width={1920} height={1080} fps={30} durationInFrames={300}/>
  <Composition id="Stm32TimerIntro" component={TimerIntro} width={1920} height={1080} fps={30} durationInFrames={150} defaultProps={{clips: [], sections: [], fps: 30, durationInFrames: 150}} calculateMetadata={({props}: {props: IntroProps}) => ({fps: props.fps, durationInFrames: props.durationInFrames})}/>
</>;
