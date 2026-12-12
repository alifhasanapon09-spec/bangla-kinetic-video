"""Generate Bangla narration audio from a text script using gTTS (free).

Usage:
    python tools/tts.py examples/script.txt public/narration.mp3

gTTS needs internet access (it calls Google Translate's TTS endpoint).
The voice is intelligible but somewhat robotic; swap in any other TTS
engine you prefer — the rest of the pipeline only needs an MP3/WAV file.
"""
import sys

from gtts import gTTS


def main() -> None:
    script_path = sys.argv[1] if len(sys.argv) > 1 else "examples/script.txt"
    out_path = sys.argv[2] if len(sys.argv) > 2 else "public/narration.mp3"
    text = open(script_path, encoding="utf-8").read().strip()
    gTTS(text=text, lang="bn").save(out_path)
    print(f"saved {out_path}")


if __name__ == "__main__":
    main()
