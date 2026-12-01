// Episode timing. REPLACE these with the real narration placement from edit_decisions
// (each narration segment's start_seconds) once the Kokoro clips exist.
// T = beat anchors (seconds on the final timeline). SCENES = [start, end] per scene.
import type { Palette } from "../../blueprint/lib";
import { WORDS } from "./words";
// Topic palette (keys: paper, navy=lines/text, mid, tag, white, orange=accent shapes only, faceLeft, faceRight).
// Leave {} to keep the original blue sheet. Text colours (navy, mid) must pass contrast on paper and tag.
export const PALETTE: Palette = {};
export const TITLE = "TOPIC SHEET"; // title-block label, about 16 chars, upper case
export const TOTAL_SECONDS = 12;
export const T = { s1: 0.2, s2: 6.0 } as const;
export const SCENES: [number, number][] = [
  [0, 6.0],
  [6.0, 12.0],
];

// Word-synced beats: wt("centrifuge") = start (s) of that narrated word, so actions re-sync when narration changes.
// n = n-th occurrence, from = only search after this time. Tolerates Whisper starting a word up to 0.6 s early.
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const findWord = (word: string, n: number, from: number) => {
  let k = 0;
  for (const w of WORDS) {
    if (w.startMs / 1000 < from - 0.6) continue;
    if (norm(w.word) === norm(word) && ++k === n) return w;
  }
  throw new Error(`word not found in WORDS: ${word} #${n}`);
};
export const wt = (word: string, n = 1, from = 0): number => findWord(word, n, from).startMs / 1000;
export const wend = (word: string, n = 1, from = 0): number => findWord(word, n, from).endMs / 1000;
