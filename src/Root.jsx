import React from 'react';
import {Composition} from 'remotion';
import {KineticTextDemo} from './KineticTextDemo.jsx';
import {MotionDemo} from './MotionDemo.jsx';
import {EffectsDemo} from './EffectsDemo.jsx';
import {NarrationExample} from './NarrationExample.jsx';

export const Root = () => {
  return (
    <>
      <Composition
        id="KineticTextDemo"
        component={KineticTextDemo}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MotionDemo"
        component={MotionDemo}
        durationInFrames={210}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EffectsDemo"
        component={EffectsDemo}
        durationInFrames={312}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NarrationExample"
        component={NarrationExample}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
