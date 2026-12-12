import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  delayRender,
  continueRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Easing,
} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {Star, Heart, Pie, Polygon, Circle} from '@remotion/shapes';
import {evolvePath} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {Trail} from '@remotion/motion-blur';

// Effects demo: demonstrates the bundled effect packages —
// @remotion/transitions (slide/wipe scene changes), @remotion/shapes,
// @remotion/paths (evolvePath stroke drawing), @remotion/noise (organic
// floating dots), @remotion/motion-blur (Trail). the project text style kept:
// large bold white Bangla, thick black outline, upper area, no box.

const useBengaliFont = () => {
  const [handle] = useState(() => delayRender('Loading Bengali font'));
  useEffect(() => {
    const font = new FontFace(
      'Noto Sans Bengali',
      `url(${staticFile('NotoSansBengali-Bold.ttf')})`,
      {weight: '700'}
    );
    font
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
};

const Headline = ({words, startAt = 10, perWord = 14}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: 300,
        left: 60,
        right: 60,
        textAlign: 'center',
        fontFamily: 'Noto Sans Bengali, sans-serif',
        fontWeight: 700,
        fontSize: 104,
        lineHeight: 1.35,
        color: '#ffffff',
        WebkitTextStroke: '10px #000000',
        paintOrder: 'stroke fill',
        textShadow: '0 6px 24px rgba(0,0,0,0.55)',
      }}
    >
      {words.map((word, i) => {
        const pop = spring({
          frame: frame - (startAt + i * perWord),
          fps,
          config: {damping: 12, stiffness: 140, mass: 0.7},
        });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: 26,
              opacity: pop,
              transform: `translateY(${interpolate(pop, [0, 1], [70, 0])}px) scale(${interpolate(pop, [0, 1], [0.6, 1])})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// Scene 1 — @remotion/shapes springing in one by one
const ShapesScene = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const items = [
    {el: <Star points={5} innerRadius={70} outerRadius={150} fill="#ffd54f" />, x: 90, y: 900, delay: 16},
    {el: <Heart width={260} height={240} fill="#f06292" />, x: 410, y: 880, delay: 30},
    {el: <Pie radius={140} progress={0.75} fill="#4fc3f7" />, x: 730, y: 900, delay: 44},
    {el: <Polygon points={6} radius={140} fill="#aed581" />, x: 240, y: 1280, delay: 58},
    {el: <Circle radius={120} fill="#ba68c8" />, x: 620, y: 1300, delay: 72},
  ];
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 25% 20%, #283593 0%, transparent 55%), linear-gradient(165deg, #101d4d 0%, #311b92 60%, #4a148c 100%)',
      }}
    >
      <Headline words={['নতুন', 'ইফেক্ট', 'এসেছে!']} />
      {items.map((it, i) => {
        const enter = spring({
          frame: frame - it.delay,
          fps,
          config: {damping: 11, stiffness: 110, mass: 0.8},
        });
        const floatY = Math.sin((frame + i * 45) / 34) * 16;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: it.x,
              top: it.y + floatY,
              opacity: enter,
              transform: `scale(${interpolate(enter, [0, 1], [0.3, 1])}) rotate(${interpolate(enter, [0, 1], [-24, 0])}deg)`,
            }}
          >
            {it.el}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Scene 2 — @remotion/paths stroke drawing + @remotion/noise floating dots
const PathScene = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [12, 96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.ease),
  });
  const wave =
    'M 60 1150 C 260 880, 420 1420, 560 1150 S 860 880, 1020 1150';
  const ring =
    'M 540 820 m -230 0 a 230 230 0 1 0 460 0 a 230 230 0 1 0 -460 0';
  const dots = Array.from({length: 26}, (_, i) => {
    const baseX = 70 + (i % 6) * 190;
    const baseY = 760 + Math.floor(i / 6) * 210;
    const dx = noise2D('showcase-x', i * 0.7, frame * 0.012) * 46;
    const dy = noise2D('showcase-y', i * 0.7, frame * 0.012) * 46;
    return {x: baseX + dx, y: baseY + dy, r: 9 + (i % 4) * 4};
  });
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 80% 18%, #00695c 0%, transparent 55%), linear-gradient(170deg, #0b2e2a 0%, #004d40 55%, #1b5e20 100%)',
      }}
    >
      <Headline words={['পথ', 'আঁকা', 'হচ্ছে', 'ধীরে', 'ধীরে']} />
      {dots.map((d, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: d.x,
            top: d.y,
            width: d.r * 2,
            height: d.r * 2,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.35)',
          }}
        />
      ))}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path
          d={ring}
          fill="none"
          stroke="#ffd54f"
          strokeWidth={16}
          strokeLinecap="round"
          {...evolvePath(progress, ring)}
        />
        <path
          d={wave}
          fill="none"
          stroke="#4fc3f7"
          strokeWidth={20}
          strokeLinecap="round"
          {...evolvePath(progress, wave)}
        />
      </svg>
    </AbsoluteFill>
  );
};

// Scene 3 — @remotion/motion-blur Trail behind a fast-moving ball.
// The ball reads useCurrentFrame() itself so Trail can re-render it at
// past frames (computing position in the parent would defeat the trail).
const Ball = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  // Fast side-to-side sweep so the Trail motion blur is clearly visible
  const x = 455 + Math.sin(frame * 0.085) * 375;
  const y = 1080 - Math.abs(Math.cos(frame * 0.085)) * 300;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 170,
        height: 170,
        borderRadius: '50%',
        background:
          'radial-gradient(circle at 35% 30%, #fff9c4 0%, #ffd54f 45%, #f57f17 100%)',
        opacity: enter,
        boxShadow: '0 0 70px rgba(255,213,79,0.8)',
      }}
    />
  );
};

const BlurScene = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 30% 22%, #ad1457 0%, transparent 55%), linear-gradient(165deg, #2a0a2e 0%, #6a1b9a 55%, #311b92 100%)',
      }}
    >
      <Headline words={['গতি', 'মানেই', 'ঝাপসা', 'সৌন্দর্য']} />
      <Trail layers={16} lagInFrames={0.9} trailOpacity={0.6}>
        <Ball />
      </Trail>
    </AbsoluteFill>
  );
};

export const EffectsDemo = () => {
  useBengaliFont();
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={120}>
        <ShapesScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({direction: 'from-right'})}
        timing={linearTiming({durationInFrames: 24})}
      />
      <TransitionSeries.Sequence durationInFrames={120}>
        <PathScene />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({direction: 'from-left'})}
        timing={linearTiming({durationInFrames: 24})}
      />
      <TransitionSeries.Sequence durationInFrames={120}>
        <BlurScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
