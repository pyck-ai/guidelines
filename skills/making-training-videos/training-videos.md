<!-- Generated from docs/training-videos.md (sha256 4fc8b9d80e8d) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/training-videos.md and run task generate. -->
# Training Video Guidelines

<!-- toc
## Contents

- [The video teaches the work, not the app](#the-video-teaches-the-work-not-the-app)
- [Every video has the same look](#every-video-has-the-same-look)
- [Build a video in this order](#build-a-video-in-this-order)
- [Check what a viewer would notice](#check-what-a-viewer-would-notice)
- [The voice](#the-voice)
-->

How to build a Pyck training video: a few minutes of narrated video that teaches the people on the warehouse floor one
flow, in the look every Pyck training video shares. Start every video from [the training video
template](~/.pyck/guidelines/templates/training-video). It holds the frame, the drawings, the phone, the voice pipeline
and the checks, with the fonts, the logo and the colours inside, so a video needs no other repository and no network to
render.

The scenes are React components that draw one frame from its number. HyperFrames (Apache 2.0, free at any company size)
renders them: it asks the page for each frame, and `src/main.tsx` answers as a HyperFrames frame source. The template
pins the HyperFrames version, since it releases almost daily. Switch its usage telemetry off once per machine with
`bunx hyperframes telemetry disable`. The voice comes from ElevenLabs and needs an API key in
`~/.config/elevenlabs/api_key`.

## The video teaches the work, not the app

The viewer stands in the hall with a scanner, a label roll and a cart. They want to know what to do with the goods in
front of them and why. A video that reads out screens and buttons teaches nothing the screen does not already say, and
the floor stops watching.

- **A logistician walks the viewer through one delivery.** One thread from the papers to the shelf, not a list of
  topics. The narrator says where we stand, what we hold, what comes next and why.
- **Say "wir"** (or the equivalent in the language of the floor): a colleague shows the work.
- **Give every step its why.** "Booked does not mean available: only goods on their place can be picked." The reasons
  come from the flow's `PROCESS.md`, the cheat sheet and the screen sources of the project. Invent nothing; a fact you
  cannot point to stays out.
- **Say what really happens to which thing.** The goods go into the compartment and the pallet onto its place; the cart
  only carries the goods. A photo of damage is asked for after the label or cart scan, not when the box is ticked.
  Before the voicing, read every sentence and every chip on the stage against `PROCESS.md` once more: who acts, on what,
  in which order.
- **Name a button only where the viewer would not find it otherwise.** The screen shows the rest: the tap appears on the
  real button while the voice talks about the goods.
- **Speak the language of the floor** and show the same words as subtitles. App screens stay in the language of the app.
- **Use made-up references, numbers and EANs.** Real article names only when the customer agrees.
- **Aim for four to five minutes for one flow**, about 150 spoken words per minute. Cut special cases before you cut
  reasons.

## Every video has the same look

The template draws all of it; a video changes only `src/video/config.ts`, `script.ts`, `scenes.tsx`, `src/Root.tsx` and
`capture/states.ts`.

```text
┌──────────────────────────────────────────────────────────────┐
│ KICKER · STEP                                           pyck │  header: kicker, scene title, logo
│ Scene title                                                  │
├──────────────────────────────────────────────────────────────┤
│                                              ┌──────────┐    │
│  the stage: drawings of the work             │  phone   │    │  body, 1788 × 798
│  (pallet, cart, rack, label roll, signs)     │  real    │    │
│  big callouts, chips, the scan laser         │  screens │    │
│                                              └──────────┘    │
├──────────────────────────────────────────────────────────────┤
│ PROJECT · Topic        ● Chapter ● Chapter    Made with ♥ by │  footer
└──────────────────────────────────────────────────────────────┘
```

- **1920 × 1080 at 30 fps**, white canvas, Geist and Geist Mono, the Pyck colours of `src/brand.ts`: blue for actions,
  green for the floor and for "done", purple for the office, red for damaged goods and refusals, amber for "not yet".
- **The golden section, φ ≈ 1.618, cuts the frame and sets every size** (`GRID`, `TYPE` and `SPACE` in
  `src/brand.ts`). The stage and the phone column split the width at W/φ (1187 px), the stage being the larger part.
  The header ends at H/φ⁴ (158 px), the footer takes H/φ⁶ (60 px), the side margins are W/φ⁷ (66 px). Type
  sizes are 20·φⁿ: 20, 32, 52 and 85 px; spacing steps 12, 20, 32, 52, 85 px. A scene uses only these sizes and
  places things in `BODY` coordinates; the stage of a scene with the phone ends at `STAGE_W` (1069 px). A size between
  two steps is a sign the scene needs another layout, not another number.
- **Subtitles are a track of their own, never drawn into the picture.** `bun run render` writes one subtitle per spoken
  sentence into the MP4 as a soft track (on by default, switchable in the player) and next to it as `.srt` and `.vtt`
  for web players. The body gets the room a caption bar would take.
- **The stage shows the work.** Draw the goods and the places with the pieces of `src/video/art.tsx`: `Pallet`, `Cart`,
  `Rack`, `Carton`, `Pack`, `LabelRoll`, `Sheet`, `Sign`. Text on the stage is big (at least 26 px) and short: a chip, a
  callout, a step number.
- **The phone shows the real screens.** `capture/run.ts` renders the screens of the project's
  `workflows/*/mobile/*.rfwtxt` with `pyck ui preview` and sample data from `capture/states.ts`; the scene shows them
  with `PhoneShots`. Never redraw a screen by hand: a mock drifts from the app.
- **A scan is a red laser** from the phone to the code, a beep and a green ring (`Beam`). **A tap is a finger on the
  real button** of the screen (`taps` of `PhoneShots`, positions as fractions of the screen). A button name the voice
  says appears big on the stage (`BigBtn`) in the colour of the real button.
- **Everything moves on the spoken word.** A scan, a tap, a card or a chip starts at the cue of the word it belongs to
  (`cue(scene, line, n)`), never at a fixed frame. When the voice changes, the pictures follow.
- **Scenes cross-fade for 12 frames** while the voice runs on.

## Build a video in this order

1. **Collect the facts.** Read the `PROCESS.md` of every flow the video covers, its screen sources and the floor's cheat
   sheet. Note the reason behind every rule you want to say.
2. **Write the script** in `src/video/script.ts`: one entry per scene, one line per sentence, a `^` before every word a
   picture hangs on. Put all scenes in one entry of `CHUNKS`. Read it aloud once.
3. **Get the script approved before you voice it.** The person who asked for the video reads the full text. A voicing
   costs about 5,000 characters of ElevenLabs credit, and every later text change costs a new one.
4. **Capture the screens:** `REPO=<project checkout> bun capture/run.ts`. Look at every PNG in `public/screens/`; a
   screen the preview cannot render shows a lint error instead of the screen.
5. **Voice it:** `bun voice/build.ts`. The whole script is one ElevenLabs request, so the sentences flow. The script
   brings the recording to -16 LUFS, cuts it between sentences, writes one track per scene to `public/voice/` and the
   frame of every line and cue to `src/video/timing.json`. Only changed chunks are spoken again.
6. **Build the scenes** in `src/video/scenes.tsx` and list them in `src/Root.tsx`. Hang every picture on a cue. Where a
   picture needs time the voice does not give it, add `pause` frames to the line in the script, not a fixed delay in the
   scene.
7. **Render and check** (next section): `bun run render`, then fix what the checks find and render again. `bun run dev`
   opens the HyperFrames preview while you build a scene.

## Check what a viewer would notice

A video that type-checks has been tested for nothing. Run all four checks before you call it done:

- **Layout:** `STEP=15 bun run check` renders every scene every 15 frames and reports text that overlaps, leaves the
  frame or runs out of the body. Fix every finding. `hyperframes lint` reports `Date.now()`, `Math.random()` and
  `performance.now()` in `public/app.js`; they come from React, not from the scenes, and change no frame.
- **Speech:** `bun run verify-voice` sends every spoken chunk to ElevenLabs speech to text and prints where the heard
  words differ from the script. Read every difference: a skipped, doubled or garbled word needs a new voicing, a
  respelling from `SAY` explains itself.
- **Pictures:** after `bun run render`, `bun run stills` puts frames of every scene, taken at each cue and a little
  after it, on contact sheets in `out/stills/`. Look at every sheet: a tap on the wrong button, a laser that misses the
  code, a chip under the caption, an empty stage while the voice talks.
- **Loudness:** measure each track in `public/voice/` with `ffmpeg -i <track> -af ebur128 -f null -`; the tracks lie
  within about 1 LU of each other.

Then a person watches the whole video once with sound before it ships.

## The voice

- **Model `eleven_v4`, the whole script in one request.** One request per sentence starts every sentence cold and ends
  it with the same falling tone; the result sounds like a robot. Separate requests also drift in pitch: with `eleven_v3`
  and one request per chapter, two scenes of one video lay more than three semitones apart. `eleven_v4` takes up to
  100,000 characters in one request and held the scenes of the first video closer together.
- **No pause tags.** `eleven_v4` ignores SSML `<break>`. A pause the picture needs is silence that `voice/build.ts`
  inserts between two sentences (`pause` in the script).
- **Respell words the voice trips on** in `SAY` of `src/video/script.ts`: abbreviations it reads as words, English names
  in a German text, brand names. Keep the written form for the subtitles.
- **The voice id and its settings** live in `src/video/config.ts`. Use the same voice for every video of a customer, so
  the floor hears one colleague.
