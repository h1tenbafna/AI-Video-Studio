// Bundle the episode once and render stills at given seconds. Usage: node scripts/explainer_stills.cjs <project_id> <outDir> <sec> [sec...]  (or: explainer_kit.py stills)
const path = require("path");
const RC = path.resolve(__dirname, "../remotion-composer");
const { createRequire } = require("module");
const req = createRequire(path.join(RC, "package.json"));
const { bundle } = req("@remotion/bundler");
const { selectComposition, renderStill } = req("@remotion/renderer");
(async () => {
  const [pid, outArg, ...secs] = process.argv.slice(2);
  const out = path.resolve(outArg);
  require("fs").mkdirSync(out, { recursive: true });
  const props = process.env.STILL_PROPS ? JSON.parse(process.env.STILL_PROPS) : {};
  const serveUrl = await bundle({ entryPoint: path.join(RC, `src/explainers/${pid}/index.tsx`) });
  const comp = await selectComposition({ serveUrl, id: "Episode", inputProps: props });
  for (const s of secs) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(parseFloat(s) * comp.fps));
    const file = path.join(out, `f_${String(frame).padStart(4, "0")}.png`);
    await renderStill({ composition: comp, serveUrl, output: file, frame, inputProps: props });
    console.log("still", s, file);
  }
  console.log("duration_s", comp.durationInFrames / comp.fps);
})().catch((e) => { console.error(e); process.exit(1); });
