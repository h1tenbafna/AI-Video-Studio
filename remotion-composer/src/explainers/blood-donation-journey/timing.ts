// Episode timing for "One Bag, Three Patients".
// SECTIONS (seconds on the final timeline) are written by projects/blood-donation-journey/work/gen_timing.py:
// estimates before narration, real placements after. Scene actions look up WORD times (wt) so they re-sync automatically.
import type { Palette } from "../../blueprint/lib";
import { WORDS } from "./words";

// Palette A: scrub mint + blood red (approved at the proposal gate)
export const PALETTE: Palette = {
  paper: "#A8D5CA",
  navy: "#0E3B36",
  mid: "#1B5E56",
  tag: "#E6F5F0",
  white: "#FFFFFF",
  orange: "#E0313F",
  faceLeft: "#F4FBF9",
  faceRight: "#C3E4DB",
};
// blood component colours (shapes only, never text)
export const BLOOD = { whole: "#B3122A", red: "#8E1324", platelets: "#F3E3AE", plasma: "#E8B54A" };
export const TITLE = "BLOOD JOURNEY";

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// start time (s) of the n-th occurrence of a word, optionally searching from a time
export const wt = (word: string, n = 1, from = 0): number => {
  let k = 0;
  for (const w of WORDS) {
    if (w.startMs / 1000 < from - 0.6) continue; // Whisper can start a word slightly before its clip
    if (norm(w.word) === norm(word) && ++k === n) return w.startMs / 1000;
  }
  throw new Error(`word not found in WORDS: ${word} #${n}`);
};
export const wend = (word: string, n = 1, from = 0): number => {
  let k = 0;
  for (const w of WORDS) {
    if (w.startMs / 1000 < from - 0.6) continue; // Whisper can start a word slightly before its clip
    if (norm(w.word) === norm(word) && ++k === n) return w.endMs / 1000;
  }
  throw new Error(`word not found in WORDS: ${word} #${n}`);
};

export const SECTIONS: Record<string, [number, number]> = {
  s1: [0.2, 2.85],
  s2: [3.44, 6.0],
  s3: [6.71, 12.79],
  s4: [13.59, 19.47],
  s5: [20.27, 29.34],
  s6: [30.34, 39.45],
  s7: [40.35, 44.94],
  s8: [45.94, 54.13],
};
