// The narration. One entry per scene; the scenes of one CHUNK are spoken in one request, so
// the sentences flow into each other and the voice keeps one pitch. A word marked with ^ is a cue: the scene times a scan,
// a tap or an animation to the moment that word is spoken. `pause` adds frames of silence
// after the line, where a picture needs time. Subtitles show `text` without the marks.
//
// Facts: name the PROCESS.md files and the cheat sheet the text rests on.

export type Line = { k: string; text: string; pause?: number };
export type SceneScript = { id: string; lines: Line[] };

export const SCRIPT: SceneScript[] = [
  {
    id: "intro",
    lines: [
      { k: "a1", text: "Willkommen in der Halle!" },
      { k: "a2", text: "In den nächsten Minuten begleiten wir zusammen eine Lieferung, vom Lieferschein bis ins Regal." },
      { k: "a3", text: "Alles, was wir dafür brauchen, haben wir dabei: das ^MDE in der Hand, eine ^Rolle mit Palettenetiketten und, für die kleinen Teile, einen ^Wagen.", pause: 24 },
    ],
  },
  {
    id: "scan",
    lines: [
      { k: "b1", text: "Eins vorweg: Wir suchen keine Aufgaben in Menüs." },
      { k: "b2", text: "Wir scannen einfach das, wovor wir gerade stehen, und Pyck weiß, was zu tun ist." },
      { k: "b3", text: "Scannen wir das Schild am ^Buchungstisch, buchen wir Ware." },
      { k: "b4", text: "Scannen wir das ^Etikett einer gebuchten Palette, lagern wir sie ein." },
      { k: "b5", text: "Und scannen wir einen ^Wagen, räumen wir die Ware darauf in die Fächer.", pause: 24 },
    ],
  },
  {
    id: "table",
    lines: [
      { k: "e1", text: "Jetzt kommt die Ware selbst." },
      { k: "e2", text: "Gebucht wird am ^Buchungstisch." },
      { k: "e3", text: "Dort scannen wir das Schild ^„WE-Buchung“, und Pyck startet die Buchung.", pause: 24 },
    ],
  },
  {
    id: "rules",
    lines: [
      { k: "n1", text: "Zum Schluss die vier Dinge, die wir uns merken:" },
      { k: "n2", text: "^Papiere fotografieren. ^Einzelne Stücke zählen. ^Ein Artikel pro Palette und pro Fach." },
      { k: "n5", text: "Und ^Beschädigtes nur in den Bereich „Beschädigt“." },
      { k: "n6", text: "Bei Fragen hilft der ^Leitstand gern. Viel Erfolg in der Halle!", pause: 50 },
    ],
  },
];

/** Scenes spoken in one request: put the whole video in one chunk, so the voice keeps its flow and pitch. */
export const CHUNKS: string[][] = [["intro", "scan", "table", "rules"]];

/** How a word is spoken where the written form trips the voice. Check each with speech to text. */
export const SAY: Record<string, string> = {
  "WE-Buchung": "Weh-Eh-Buchung",
  MDE: "M-D-E",
  Pyck: "Pick",
};
