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
} from 'remotion';

const WORDS = ['বিশ্বাস', 'করুন,', 'Remotion', 'দিয়ে', 'ভিডিও', 'তৈরি', 'হচ্ছে!'];
const FRAMES_PER_WORD = 16;

export const KineticTextDemo = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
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

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(160deg, #1a2a6c 0%, #b21f1f 55%, #fdbb2d 130%)',
        justifyContent: 'flex-start',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          marginTop: '19%',
          width: '92%',
          textAlign: 'center',
          fontFamily: "'Noto Sans Bengali', sans-serif",
          fontWeight: 700,
          fontSize: 96,
          lineHeight: 1.35,
          color: '#ffffff',
          WebkitTextStroke: '10px #000000',
          paintOrder: 'stroke fill',
          textShadow:
            '0 6px 0 #000, 6px 0 0 #000, -6px 0 0 #000, 0 -6px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000',
        }}
      >
        {WORDS.map((word, i) => {
          const start = i * FRAMES_PER_WORD;
          const progress = spring({
            frame: frame - start,
            fps,
            config: {damping: 12, stiffness: 200, mass: 0.6},
          });
          const scale = interpolate(progress, [0, 1], [0.3, 1]);
          const opacity = frame >= start ? 1 : 0;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                margin: '0 14px',
                opacity,
                transform: `scale(${scale})`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
