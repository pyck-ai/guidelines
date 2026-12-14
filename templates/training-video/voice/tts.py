"""Speak each job with ElevenLabs; write <out>/<hash>.mp3 and <hash>.json (the character
alignment: characters, character_start_times_seconds, character_end_times_seconds).

stdin: JSON {"voice": voice_id, "model": model_id, "language", "settings": voice_settings, "out",
"jobs": [{"hash", "say"}]}.
The key is read from ~/.config/elevenlabs/api_key. Run: python3 tts.py
"""
import base64, json, pathlib, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

KEY = (pathlib.Path.home() / ".config/elevenlabs/api_key").read_text().strip()

def speak(job, voice, model, language, settings, out):
    body = json.dumps({"text": job["say"], "model_id": model, "language_code": language, "voice_settings": settings}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    for attempt in range(5):
        try:
            d = json.load(urllib.request.urlopen(req, timeout=300))
            (out / f'{job["hash"]}.mp3').write_bytes(base64.b64decode(d["audio_base64"]))
            (out / f'{job["hash"]}.json').write_text(json.dumps(d["alignment"], ensure_ascii=False))
            print("spoke", job["hash"], job["say"][:50], file=sys.stderr)
            return
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            print("retry", job["hash"], e.code, msg, file=sys.stderr)
            if e.code in (400, 401, 403, 422):
                raise SystemExit(f"failed: {e.code} {msg}")
        except Exception as e:
            print("retry", job["hash"], e, file=sys.stderr)
        time.sleep(3 * (attempt + 1))
    raise SystemExit(f'failed: {job["say"]}')

req = json.load(sys.stdin)
out = pathlib.Path(req["out"]); out.mkdir(parents=True, exist_ok=True)
with ThreadPoolExecutor(3) as ex:
    list(ex.map(lambda j: speak(j, req["voice"], req["model"], req["language"], req["settings"], out), req["jobs"]))
