import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {brandingTheme} from './branding.theme';
/** A brief dip to the shared background. Picture-only overlay; audio and frame coordinates stay untouched. */
export const BrandingTransition: React.FC = () => {
 const frame = useCurrentFrame();
 const {fps} = useVideoConfig();
 return <AbsoluteFill style={{pointerEvents: 'none', background: brandingTheme.background, opacity: interpolate(frame, [0, Math.round(fps*0.267), 2*Math.round(fps*0.267)], [0,1,0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}/>;
};
