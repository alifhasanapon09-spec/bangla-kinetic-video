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

// Motion-skill rules demo (UIW entry 55):
// 1. Spring motion instead of linear movement
// 2. Elements enter one by one (staggered), not all at once
// 3. Slow-in / fast-out timing (gentle spring entrance, quick exit)
// 4. Five depth layers: background / mid shapes / main text /
//    foreground accents / vignette overlay
// 5. Slow Ken Burns zoom on the background

const WORDS = ['স্প্রিং', 'মোশনে', 'সবকিছু', 'জীবন্ত', 'হয়ে', 'উঠছে!'];
const WORD_START = 24; // first word frame
const FRAMES_PER_WORD = 18; // stagger between words
const EXIT_START = 192; // fast-out begins (duration 210)

// Layer 2: mid-ground shapes (parallax circles/rings)
const MID_SHAPES = [
  {x: 120, y: 980, size: 340, color: 'rgba(255,183,77,0.35)', delay: 0, drift: 26},
  {x: 760, y: 760, size: 260, color: 'rgba(100,181,246,0.32)', delay: 10, drift: 18},
  {x: 620, y: 1320, size: 420, color: 'rgba(240,98,146,0.28)', delay: 20, drift: 34},
  {x: 60, y: 1480, size: 220, color: 'rgba(129,199,132,0.30)', delay: 30, drift: 14},
  {x: 830, y: 1620, size: 180, color: 'rgba(255,241,118,0.30)', delay: 40, drift: 22},
];

// Layer 4: foreground accents (small diamonds/dots)
const ACCENTS = [
  {x: 140, y: 300, size: 34, color: '#ffd54f', delay: 50},
  {x: 920, y: 260, size: 26, color: '#4fc3f7', delay: 62},
  {x: 860, y: 640, size: 40, color: '#f06292', delay: 74},
  {x: 110, y: 700, size: 24, color: '#aed581', delay: 86},
  {x: 500, y: 180, size: 22, color: '#ffffff', delay: 98},
  {x: 700, y: 1050, size: 30, color: '#ffb74d', delay: 110},
];

export const MotionDemo = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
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

  // Rule 5: slow Ken Burns zoom + gentle pan on the background layer
  const bgScale = interpolate(frame, [0, durationInFrames], [1, 1.18], {
    easing: Easing.inOut(Easing.ease),
  });
  const bgPanX = interpolate(frame, [0, durationInFrames], [0, -36], {
    easing: Easing.inOut(Easing.ease),
  });

  // Rule 3 (fast-out): everything leaves quickly in the last ~18 frames
  const exit = interpolate(frame, [EXIT_START, durationInFrames - 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  // Layer 5: vignette fades in slowly
  const vignetteOpacity = interpolate(frame, [0, 45], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Underline bar under the text springs in after the last word
  const barProgress = spring({
    frame: frame - (WORD_START + WORDS.length * FRAMES_PER_WORD),
    fps,
    config: {damping: 14, stiffness: 90, mass: 0.8},
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#0d1b3e', overflow: 'hidden'}}>
      {/* Layer 1 — background with Ken Burns zoom */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 30% 25%, #3f51b5 0%, transparent 55%), radial-gradient(circle at 78% 72%, #ad1457 0%, transparent 55%), linear-gradient(165deg, #16265c 0%, #311b92 55%, #4a148c 100%)',
          transform: `scale(${bgScale}) translateX(${bgPanX}px)`,
        }}
      />

      {/* Layer 2 — mid-ground shapes: staggered spring entrance + parallax float */}
      {MID_SHAPES.map((s, i) => {
        const enter = spring({
          frame: frame - s.delay,
          fps,
          config: {damping: 16, stiffness: 60, mass: 1},
        });
        const floatY = Math.sin((frame + i * 40) / 38) * s.drift;
        const y = interpolate(enter, [0, 1], [260, 0]) + floatY;
        const scale = interpolate(enter, [0, 1], [0.5, 1]);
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
              opacity: enter * (1 - exit),
              transform: `translateY(${y}px) scale(${scale})`,
            }}
          />
        );
      })}

      {/* Layer 3 — main text: word-by-word staggered spring pop-in */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          opacity: 1 - exit,
          transform: `translateY(${-70 * exit}px) scale(${1 - 0.06 * exit})`,
        }}
      >
        <div
          style={{
            marginTop: '20%',
            width: '92%',
            textAlign: 'center',
            fontFamily: "'Noto Sans Bengali', sans-serif",
            fontWeight: 700,
            fontSize: 104,
            lineHeight: 1.4,
            color: '#ffffff',
            WebkitTextStroke: '10px #000000',
            paintOrder: 'stroke fill',
            textShadow:
              '0 6px 0 #000, 6px 0 0 #000, -6px 0 0 #000, 0 -6px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000',
          }}
        >
          {WORDS.map((word, i) => {
            const start = WORD_START + i * FRAMES_PER_WORD;
            const progress = spring({
              frame: frame - start,
              fps,
              config: {damping: 11, stiffness: 160, mass: 0.7},
            });
            const scale = interpolate(progress, [0, 1], [0.2, 1]);
            const y = interpolate(progress, [0, 1], [90, 0]);
            const opacity = frame >= start ? 1 : 0;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  margin: '0 14px',
                  opacity,
                  transform: `translateY(${y}px) scale(${scale})`,
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
        {/* Accent bar springs in under the text */}
        <div
          style={{
            marginTop: 36,
            width: 560 * Math.max(0, barProgress),
            height: 16,
            borderRadius: 8,
            background: 'linear-gradient(90deg, #ffd54f, #f06292)',
            boxShadow: '0 4px 18px rgba(0,0,0,0.45)',
          }}
        />
      </AbsoluteFill>

      {/* Layer 4 — foreground accents: slow spring-in, fast-out at the end */}
      {ACCENTS.map((a, i) => {
        const enter = spring({
          frame: frame - a.delay,
          fps,
          config: {damping: 9, stiffness: 120, mass: 0.6},
        });
        const floatY = Math.sin((frame + i * 55) / 26) * 16;
        const scale = Math.max(0, enter) * (1 - exit);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: a.x,
              top: a.y,
              width: a.size,
              height: a.size,
              background: a.color,
              borderRadius: i % 2 === 0 ? 6 : '50%',
              boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              opacity: frame >= a.delay ? 1 - exit : 0,
              transform: `translateY(${floatY - 120 * exit}px) rotate(${45 + frame * 0.6}deg) scale(${scale})`,
            }}
          />
        );
      })}

      {/* Layer 5 — vignette overlay */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.55) 100%)',
          opacity: vignetteOpacity,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
