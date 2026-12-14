// What changes per video. Everything else in the template stays as it is.

/** Left of the footer: the project and the topic of the video. */
export const FOOTER = "KUNDE · Wareneingang";

/** The chapters in the footer; a scene marks its own with `chapter={i}`. */
export const CHAPTERS = ["Papiere", "Ware buchen", "Einlagern", "Wenn etwas klemmt"];

/** The ElevenLabs voice and model. The key is read from ~/.config/elevenlabs/api_key. */
export const VOICE = { id: "VOICE_ID", model: "eleven_v4", language: "de" };
export const VOICE_SETTINGS = { stability: 1.0, similarity_boost: 0.8, speed: 1.0 };
