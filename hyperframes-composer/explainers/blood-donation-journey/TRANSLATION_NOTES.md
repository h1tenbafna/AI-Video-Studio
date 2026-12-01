# Translation notes: blood-donation-journey (Remotion -> HyperFrames)

Source: `remotion-composer/src/explainers/blood-donation-journey/` + kit `remotion-composer/src/blueprint/`.
Route: `remotion-to-hyperframes` skill. Lint on the source: 0 blockers, 2 warnings (kit `useFade` hook, `useMemo`
in `Captions`), both pure and inlined.

## How it was ported
- Not tween-by-tween. Every Remotion component here is a pure function of the frame, so each one was ported line by
  line to a JS function that returns markup (`hyperframes-composer/blueprint/kit.js`, `geo.js`, `scenes.js`).
  One paused GSAP timeline drives a proxy `{g}` from 0 to the duration; its `onUpdate` redraws the frame for that time.
  This keeps every curve (back overshoot, draw-on dashes, word-synced beats) numerically identical.
- `<Sequence>` semantics copied exactly: start and length rounded to whole frames, local time = frames since start.
- Palette, section times and Whisper word timings are NOT copied by hand: `scripts/explainer_hf.cjs` bundles the
  Remotion `timing.ts` + `words.ts` with esbuild and writes `data.js`. Change them in one place.
- Font: the same Space Grotesk woff2 file and weights (500-800) as `remotion-composer/src/lib/localFonts.ts`.

## Measured parity (SSIM vs Remotion stills, same frames, 2026-12-01)
| t (s) | 1.9 | 11 | 18 | 27.6 | 37 | 43.5 | 50.5 |
|---|---|---|---|---|---|---|---|
| SSIM | 0.996 | 0.995 | 0.995 | 0.995 | 0.995 | 0.986 | 0.985 |

Skill threshold for this tier is 0.90. Remaining differences: ~1 px vertical offset of text inside `Callout`
boxes, sub-pixel text anti-aliasing, and the paper grain (feTurbulence) rasterising slightly differently.

## Gaps / gotchas found
- Remotion's `AbsoluteFill` needs `box-sizing: border-box` in the port, or `paddingBottom` pushes captions 108 px down
  (first snapshot had captions over the title block; fixed in `kit.js`).
- HyperFrames refuses `../` asset paths, so the kit is copied into each render workspace (the build step does it).
- `hyperframes check` reports `outside_safe_zone` warnings for the journey bar, title block, captions and some tags.
  These positions are identical in the approved Remotion version (the port does not change layout).
- Audio is not in the composition: render silent, then mux `final_mix.wav` with `-ac 2`, as in the Remotion route.
