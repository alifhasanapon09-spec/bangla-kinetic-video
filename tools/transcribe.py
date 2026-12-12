import sys, json
from faster_whisper import WhisperModel
audio = sys.argv[1]
lang = sys.argv[2] if len(sys.argv) > 2 else None
model = WhisperModel("base", device="cpu", compute_type="int8")
segments, info = model.transcribe(audio, language=lang, word_timestamps=True)
out = []
for s in segments:
    out.append({"start": round(s.start,2), "end": round(s.end,2), "text": s.text.strip(),
                "words": [{"w": w.word.strip(), "start": round(w.start,2), "end": round(w.end,2)} for w in (s.words or [])]})
result = {"language": info.language, "segments": out}
with open(audio + ".words.json", "w") as f:
    json.dump(result, f, ensure_ascii=False, indent=1)
print(json.dumps(result, ensure_ascii=False, indent=1))
