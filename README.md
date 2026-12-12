# bangla-kinetic-video

**Conjunct-correct Bangla kinetic-text videos with Remotion** — word-by-word
animated captions synced to narration, rendered locally as vertical
1080×1920 Shorts/Reels. Free and fully offline after setup (except the
optional TTS step).

## Why this exists

Bangla is one of the most-spoken languages in the world, yet most video
caption tooling breaks it. The usual subtitle routes (ASS/libass, ffmpeg
`drawtext`) split Bangla conjuncts (যুক্তাক্ষর) like শ্ব, চ্ছ, ক্ট into broken
glyphs, which makes captions look wrong to every Bangla reader.

This project renders text through the browser's text shaping instead:
Noto Sans Bengali is loaded with the FontFace API and `delayRender`, so
conjuncts stay intact — verified by frame extraction (বিশ্বাস, হচ্ছে,
অক্টোপাসের, সৌন্দর্য all render correctly).

On top of correct shaping it adds the motion language short-form video
needs: spring-based word pop-ins timed to the narration, staggered
entrances, scene transitions, shapes, noise, motion blur, and layered
depth — all composited in React with [Remotion](https://www.remotion.dev).

![Demo frame: word-by-word Bangla kinetic text with intact conjuncts](docs/demo-frame.png)

## Features

- **Word-by-word kinetic text** in a clean short-form style: large bold
  white Bangla, thick black outline, upper area, no background box.
- **Narration sync pipeline**: Bangla TTS → faster-whisper word timings →
  script words distributed inside whisper's sentence spans (whisper's
  Bangla transcript text is unreliable, but its timing is good — see
  "Known limitations").
- **Motion rules built in**: `spring()` motion instead of linear moves,
  staggered one-by-one entrances, slow-in/fast-out timing, 5 depth
  layers, slow background zoom.
- **Effect demos**: scene transitions (slide/wipe), animated shapes,
  SVG path drawing, noise-floating particles, motion-blur trails.
- **Everything local & free**: Remotion (free for individuals/small
  teams), faster-whisper (MIT), gTTS. No accounts, no API keys.

## Quick start

Requirements: Node.js 18+ and FFmpeg.

```sh
git clone https://github.com/alifhasanapon09-spec/bangla-kinetic-video
cd bangla-kinetic-video
npm install
node tools/fetch-font.mjs   # one-time: download the free Bangla font into public/

# Render the demos
npm run render:demo        # kinetic text demo (5s)
npm run render:motion      # motion-rules demo (7s)
npm run render:effects     # effects demo (10.4s)
npm run render:narration   # full narration example (20s, with audio)

# Or explore interactively
npm run studio
```

Outputs land in `out/`.

## Make your own video

1. Write a short Bangla script (see `examples/script.txt`).
2. Generate narration audio:

   ```sh
   pip install -r tools/requirements.txt
   python tools/tts.py examples/script.txt public/narration.mp3
   ```

   (Any Bangla TTS or your own recorded voice works — the pipeline only
   needs an audio file.)
3. Get word timings:

   ```sh
   python tools/transcribe.py public/narration.mp3 bn
   # writes public/narration.mp3.words.json
   ```
4. Put your script words and their start frames into a composition
   (copy `src/NarrationExample.jsx` as a starting point — words are
   distributed inside whisper's sentence spans by word length).
5. Render:

   ```sh
   npx remotion render src/index.js NarrationExample out/my-video.mp4
   ```

## Project layout

```
src/
  index.js               entry (registerRoot)
  Root.jsx               composition registry
  KineticTextDemo.jsx    word-by-word pop-in demo
  MotionDemo.jsx         spring motion / stagger / depth demo
  EffectsDemo.jsx        transitions, shapes, paths, noise, motion blur
  NarrationExample.jsx   full TTS -> whisper -> synced captions example
tools/
  tts.py                 Bangla narration via gTTS
  transcribe.py          faster-whisper word timestamps (JSON)
  requirements.txt
examples/
  script.txt             example Bangla script
public/
  NotoSansBengali-Bold.ttf   (SIL OFL 1.1, see public/FONT-LICENSE.md)
  narration.mp3              example narration audio
```

## Known limitations

- **Whisper Bangla text**: the `base` model transliterates Bangla into
  Roman script and can hallucinate segments, so its transcript *text* is
  not used for captions. Its sentence *timing* tracks speech well, so
  captions use the script's own words placed inside whisper's sentence
  spans. Try the `small` model if you need transcript text.
- **gTTS voice** is intelligible but robotic. Any better Bangla TTS or a
  human recording can be dropped in.
- **PyAV pin**: `av==15.1.0` is pinned in `tools/requirements.txt`
  because av 19 breaks faster-whisper 1.2.1. Do not upgrade blindly.
- `@remotion/motion-blur`'s `Trail` only works when the moving child
  reads `useCurrentFrame()` itself; computing position in the parent
  defeats the trail (learned the hard way, noted in the demo code).

## License

MIT — see [LICENSE](LICENSE). The bundled font is Noto Sans Bengali
under the SIL Open Font License 1.1 (see `public/FONT-LICENSE.md`).
Remotion itself is free for individuals and small teams under the
Remotion License; larger companies need a company license from Remotion.
