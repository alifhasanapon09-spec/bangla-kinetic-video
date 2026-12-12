import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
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
import {Star, Heart, Circle} from '@remotion/shapes';
import {noise2D} from '@remotion/noise';
import {Trail} from '@remotion/motion-blur';

// Narration example: gTTS Bangla narration (public/narration.mp3,
// 19.5s) + faster-whisper base word timestamps. Whisper's Bangla TEXT was
// unusable (Roman transliteration + one hallucinated segment), but its
// sentence boundaries tracked the speech well, so word start frames below =
// script words distributed inside Whisper's sentence spans by word length.
// Visuals: spring motion, staggered entrance, slide transition, shapes +
// noise dots + motion-blur Trail, 5 depth layers, the project text style
// (large bold white Bangla, thick black outline, upper area, no box).

const WORDS = [
  {w: 'জানেন', start: 0, sent: 0},
  {w: 'কি,', start: 16, sent: 0},
  {w: 'অক্টোপাসের', start: 26, sent: 0},
  {w: 'তিনটি', start: 56, sent: 0},
  {w: 'হৃদপিণ্ড', start: 72, sent: 0},
  {w: 'আছে!', start: 95, sent: 0},
  {w: 'দুটি', start: 123, sent: 1},
  {w: 'হৃদপিণ্ড', start: 136, sent: 1},
  {w: 'ফুলকায়', start: 159, sent: 1},
  {w: 'রক্ত', start: 179, sent: 1},
  {w: 'পাঠায়,', start: 192, sent: 1},
  {w: 'আর', start: 212, sent: 1},
  {w: 'তৃতীয়টি', start: 220, sent: 1},
  {w: 'সারা', start: 243, sent: 1},
  {w: 'শরীরে।', start: 256, sent: 1},
  {w: 'মজার', start: 274, sent: 2},
  {w: 'ব্যাপার', start: 285, sent: 2},
  {w: 'হলো,', start: 303, sent: 2},
  {w: 'অক্টোপাস', start: 315, sent: 2},
  {w: 'সাঁতার', start: 335, sent: 2},
  {w: 'কাটলে', start: 351, sent: 2},
  {w: 'প্রধান', start: 365, sent: 2},
  {w: 'হৃদপিণ্ডটি', start: 381, sent: 2},
  {w: 'থেমে', start: 406, sent: 2},
  {w: 'যায়।', start: 418, sent: 2},
  {w: 'তাই', start: 447, sent: 3},
  {w: 'তারা', start: 456, sent: 3},
  {w: 'সাঁতারের', start: 467, sent: 3},
  {w: 'চেয়ে', start: 488, sent: 3},
  {w: 'হামাগুড়ি', start: 501, sent: 3},
  {w: 'দিতেই', start: 524, sent: 3},
  {w: 'বেশি', start: 537, sent: 3},
  {w: 'পছন্দ', start: 548, sent: 3},
  {w: 'করে!', start: 562, sent: 3},
];
// Sentence display windows in global frames [from, to)
const SENT_WINDOWS = [
  [0, 123],
  [123, 274],
  [274, 447],
  [447, 600],
];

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

const textStyle = {
  fontFamily: "'Noto Sans Bengali', sans-serif",
  fontWeight: 700,
  fontSize: 98,
  lineHeight: 1.4,
  color: '#ffffff',
  WebkitTextStroke: '10px #000000',
  paintOrder: 'stroke fill',
  textShadow:
    '0 6px 0 #000, 6px 0 0 #000, -6px 0 0 #000, 0 -6px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000',
};

// One sentence of word-by-word spring pop-in, timed to the narration.
// `offset` converts global frames to this scene's local frames.
const Sentence = ({sent, offset}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const global = frame + offset;
  const [from, to] = SENT_WINDOWS[sent];
  if (global < from || global >= to) return null;
  const fadeOut = interpolate(global, [to - 12, to - 2], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        top: 320,
        left: 50,
        right: 50,
        textAlign: 'center',
        opacity: fadeOut,
        ...textStyle,
      }}
    >
      {WORDS.filter((x) => x.sent === sent).map((x, i) => {
        const progress = spring({
          frame: global - x.start,
          fps,
          config: {damping: 11, stiffness: 170, mass: 0.7},
        });
        const scale = interpolate(progress, [0, 1], [0.2, 1]);
        const y = interpolate(progress, [0, 1], [80, 0]);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 13px',
              opacity: global >= x.start ? 1 : 0,
              transform: `translateY(${y}px) scale(${scale})`,
            }}
          >
            {x.w}
          </span>
        );
      })}
    </div>
  );
};

const MID_SHAPES = [
  {x: 90, y: 1050, size: 360, color: 'rgba(255,183,77,0.32)', delay: 0},
  {x: 720, y: 820, size: 280, color: 'rgba(100,181,246,0.30)', delay: 12},
  {x: 600, y: 1400, size: 440, color: 'rgba(240,98,146,0.26)', delay: 24},
  {x: 40, y: 1560, size: 230, color: 'rgba(129,199,132,0.28)', delay: 36},
];

// Shared 5-layer scene shell: Ken Burns bg / mid shapes / text /
// foreground noise dots + shape accents / vignette.
const SceneShell = ({bg, offset, sentences, seed, children}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const bgScale = interpolate(frame, [0, durationInFrames], [1, 1.16], {
    easing: Easing.inOut(Easing.ease),
  });
  const vignette = interpolate(frame, [0, 40], [0, 1], {
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#0d1b3e', overflow: 'hidden'}}>
      {/* Layer 1 — background, slow zoom */}
      <AbsoluteFill style={{background: bg, transform: `scale(${bgScale})`}} />
      {/* Layer 2 — mid-ground blurred shapes, staggered spring entrance */}
      {MID_SHAPES.map((s, i) => {
        const enter = spring({
          frame: frame - s.delay,
          fps,
          config: {damping: 16, stiffness: 60, mass: 1},
        });
        const floatY = Math.sin((frame + i * 40) / 38) * 24;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              borderRadius: '50%',
              background: s.color,
              filter: 'blur(6px)',
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [260, 0]) + floatY}px) scale(${interpolate(enter, [0, 1], [0.5, 1])})`,
            }}
          />
        );
      })}
      {/* Layer 3 — narration-synced word-by-word text */}
      {sentences.map((sent) => (
        <Sentence key={sent} sent={sent} offset={offset} />
      ))}
      {children}
      {/* Layer 4 — foreground noise-floating dots + shape accents */}
      {Array.from({length: 26}).map((_, i) => {
        const baseX = (i * 173) % 1020 + 30;
        const baseY = 700 + ((i * 211) % 1050);
        const dx = noise2D(`${seed}-x`, i * 0.7, frame * 0.012) * 52;
        const dy = noise2D(`${seed}-y`, i * 0.7, frame * 0.012) * 52;
        const enter = spring({
          frame: frame - i * 4,
          fps,
          config: {damping: 12, stiffness: 120, mass: 0.6},
        });
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: baseX + dx,
              top: baseY + dy,
              width: 12 + (i % 4) * 6,
              height: 12 + (i % 4) * 6,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.55)',
              opacity: Math.max(0, enter) * 0.8,
              transform: `scale(${Math.max(0, enter)})`,
            }}
          />
        );
      })}
      <div style={{position: 'absolute', left: 110, top: 150}}>
        <Star
          points={5}
          innerRadius={34}
          outerRadius={72}
          fill="#ffd54f"
          style={{
            transform: `rotate(${frame * 0.7}deg) scale(${Math.max(0, spring({frame: frame - 20, fps, config: {damping: 9, stiffness: 120}}))})`,
          }}
        />
      </div>
      <div style={{position: 'absolute', right: 110, top: 170}}>
        <Heart
          height={110}
          fill="#f06292"
          style={{
            transform: `scale(${Math.max(0, spring({frame: frame - 45, fps, config: {damping: 8, stiffness: 140}})) * (1 + Math.sin(frame / 9) * 0.08)})`,
          }}
        />
      </div>
      {/* Layer 5 — vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.55) 100%)',
          opacity: vignette,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

// Motion-blur ball sweeping the lower third (reads useCurrentFrame itself
// so Trail can re-render past positions).
const TrailBall = () => {
  const frame = useCurrentFrame();
  const x = 540 + Math.sin(frame / 16) * 400;
  const y = 1620 + Math.cos(frame / 11) * 60;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 45,
        top: y - 45,
        width: 90,
        height: 90,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 35%, #fff59d, #ffb300)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
      }}
    />
  );
};

const SceneA = () => (
  <SceneShell
    offset={0}
    sentences={[0, 1]}
    seed="pipe-a"
    bg="radial-gradient(circle at 30% 22%, #1565c0 0%, transparent 55%), radial-gradient(circle at 80% 75%, #00838f 0%, transparent 55%), linear-gradient(165deg, #0d2a5c 0%, #123a7a 55%, #004d5c 100%)"
  />
);

const SceneB = () => (
  <SceneShell
    offset={285}
    sentences={[2, 3]}
    seed="pipe-b"
    bg="radial-gradient(circle at 75% 20%, #6a1b9a 0%, transparent 55%), radial-gradient(circle at 22% 78%, #ad1457 0%, transparent 55%), linear-gradient(165deg, #1a0f4a 0%, #311b92 55%, #4a148c 100%)"
  >
    <Trail layers={14} lagInFrames={0.9} trailOpacity={0.55}>
      <TrailBall />
    </Trail>
  </SceneShell>
);

export const NarrationExample = () => {
  useBengaliFont();
  return (
    <AbsoluteFill>
      <Audio src={staticFile('narration.mp3')} />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={315}>
          <SceneA />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({direction: 'from-right'})}
          timing={linearTiming({durationInFrames: 30})}
        />
        <TransitionSeries.Sequence durationInFrames={315}>
          <SceneB />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
