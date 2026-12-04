# Pyck training video template

The start of every Pyck training video: React scenes rendered by [HyperFrames](https://hyperframes.heygen.com) (Apache 2.0), with the frame, the drawings, the phone with the real screens, the voice pipeline and the checks. Fonts, logo, colours and sounds are inside, so a copy needs no other repository and no network to render. The rules for the content are in [docs/training-videos.md](../../docs/training-videos.md).

## Requirements

- [Bun](https://bun.sh), ffmpeg, ImageMagick (`montage`) and Google Chrome at `/usr/bin/google-chrome`.
- HyperFrames comes pinned in `package.json`. Switch its telemetry off once per machine: `bunx hyperframes telemetry disable`.
- An ElevenLabs API key in `~/.config/elevenlabs/api_key`, with text to speech, speech to text and voice read access.
- For screens: a checkout of the project that holds `workflows/*/mobile/*.rfwtxt`, and a `pyck` CLI that has `pyck ui preview`.

## Start a video

```sh
cp -r ~/.pyck/guidelines/templates/training-video ~/videos/<customer>-<topic>
cd ~/videos/<customer>-<topic>
bun install
```

Then change only these files:

| File | What goes in |
| --- | --- |
| `src/video/config.ts` | the footer text, the chapters, the ElevenLabs voice id and its settings |
| `src/video/script.ts` | the narration, one entry per scene, cues marked with `^`, the chunks |
| `capture/states.ts` | every phone screen the video shows, with sample data |
| `src/video/scenes.tsx` | one component per scene; the four in the template are examples |
| `src/Root.tsx` | the list of scenes, in order |

## Commands

```sh
REPO=<project checkout> bun capture/run.ts   # render the phone screens into public/screens/
bun run voice                                # speak the script, write public/voice/ and src/video/timing.json
bun run dev                                  # HyperFrames preview, to look at a scene while you build it
STEP=15 bun run check                        # type check and layout check of every scene
bun run render                               # out/video.mp4 with a subtitle track, plus out/video.srt and .vtt
bun run stills                               # contact sheets of out/video.mp4 in out/stills/
bun run verify-voice                         # speech to text of the voice, compared with the script
```

`bun run voice` speaks only the chunks whose text or settings changed; the rest comes from `voice/cache/`. Keep `voice/cache/` with the video, since a new voicing costs ElevenLabs credit.

## Layout

```text
src/brand.ts         colours, fonts, the golden section grid (GRID, BODY, STAGE_W), TYPE and SPACE
src/ui.tsx           the frame of a scene (header, body, footer) and small pieces
src/frame.tsx        the frame clock: useCurrentFrame, interpolate, Easing, Sequence, Audio
src/main.tsx         the HyperFrames frame source: renders the video at the frame asked for
src/Root.tsx         the list of scenes and the cross-fades
src/video/
  config.ts          what changes per video
  script.ts          the narration
  engine.tsx         scene wrapper with voice and subtitles, the phone, cue() and lineAt()
  art.tsx            drawings: pallet, cart, rack, carton, pack, label roll, sheet, sign, scan laser
  scenes.tsx         the scenes
  timing.json        written by voice/build.ts
voice/               build.ts (ElevenLabs, loudness, cutting), tts.py, verify.ts
hf/                  build.tsx (public/index.html with every sound), subtitles.ts (the subtitle track)
capture/             run.ts and states.ts: the real screens through pyck ui preview
check/               run.ts (layout check), stills.ts (contact sheets)
public/              fonts (SIL Open Font License, fonts/OFL.txt), logo, mark, beep
```
