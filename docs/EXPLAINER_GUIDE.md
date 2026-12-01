# /explainer: user guide

Make a short vertical explainer (Reels / Shorts / TikTok) on any topic, in one fixed look and sound:
a blueprint drafting sheet with 3D-style drawings, numbered part tags, a warm AI voice and a calm music bed.
You give the topic; Claude Code writes, draws, voices and renders it, and stops for your OK at every step.
Cost: $0 (everything runs on your computer).

Two finished examples (look at them first):

| Video | Topic | Length | Colours |
|---|---|---|---|
| `projects/ai-compute-business-explainer/renders/final.mp4` | who earns money from AI chips | 40 s | original blue sheet |
| `projects/blood-donation-journey/renders/final.mp4` | where donated blood goes | 56 s | mint + blood red (topic palette) |

The `projects/` folder is not in git. If you do not have these files, ask for the MP4s, or look at the stills in
`themes/blueprint-isometric-explainer/reference/`.

---

## 1. One-time setup

**Mac:** follow `docs/MAC_SETUP.md` first (installs ffmpeg, Node, Python, the Remotion packages). Use the `starter` branch:

```bash
git clone https://github.com/h1tenbafna/AI-Video-Studio.git OpenMontage && cd OpenMontage
git checkout starter
bash scripts/setup_mac.sh
```

Then two things the setup script does not do:

1. **Music (hand download, free).** Go to pixabay.com/music, search **"Ambient Calm" by AtlasAudio** (about 1:54), download
   it and save it as `music_library/pixabay_calm_ambient_tech.mp3`. It is not in git because of its licence.
   Do not pick a different track: the theme is built around this one.
2. **Voice.** `source .venv/bin/activate && pip install kokoro-onnx`. The first voice line downloads a ~600 MB model.

Check everything:

```bash
source .venv/bin/activate
python scripts/explainer_kit.py check      # must end with READY
```

If a line says MISSING, fix that line and run the check again. On a Mac the voice route is not tested yet. If it fails,
paste the error to Claude; it will stop and ask you rather than switch voices silently.

## 2. Every session

```bash
cd OpenMontage && git pull && source .venv/bin/activate
claude
```

Then type the command (next section).

## 3. The command

```
/explainer <length> <topic> [notes]
```

Examples:

```
/explainer 45s why airlines overbook flights; audience students; mention the 2017 United case
/explainer 1 min how a credit score is calculated; India, CIBIL; friendly tone; end with one tip
/explainer 40s where donated blood goes; use NHS figures; colours that fit the topic
```

- **length:** `40s`, `45s`, `1 min`. Missing = 40 s. 40-50 s works best. The voice reads about 2.7 words per
  second, so 40 s = about 110 words.
- **topic:** one line, as specific as you can ("how UPI moves money between banks" beats "UPI").
- **notes (optional, but the best lever):**
  - facts or numbers you want in, **with a source link** (every number on screen needs a source)
  - must-say lines (kept word for word)
  - audience and tone
  - `colours that fit the topic` if you want a topic palette instead of the blue sheet
  - `mint palette` to reuse the saved mint + blood-red look from the blood video (`themes/blueprint-mint-medical`)

Anything you write in the notes is locked: Claude will not change it without asking.

## 4. What happens: the gates

Claude works stage by stage and **stops at every gate**. Nothing moves on until you answer. Reply `approved`
(or `approved, but ...` with changes). Each stop shows what it made and what you can change.

| Gate | What you see | What to check | Typical replies |
|---|---|---|---|
| **Proposal** | the plan: angle, scene list, length, the locked look/voice/music, render tool | is this the story you want? | `approved` / `make it about X instead` / `colours: option B` |
| **Script** | the full narration, sources, on-screen numbers | facts, tone, hook in the first line, ending | `approved` / `change line 3 to "..."` / `shorter` |
| **Scene plan** | per scene: what is drawn, which word triggers each action | every object matches what is said (say "centrifuge", see a centrifuge) | `approved` / `scene 2 is too static` |
| **Assets** | the voice track (listen!), captions, music | voice speed, mispronounced names, length | `approved` / `re-read s3 slower` / `keep voice as is` |
| **Publish** | the final MP4, caption text, hashtags, cover frame | watch it on your phone with sound | `approved` / `re-render scene 4` / `change hashtags` |

Before the full render, Claude shows **stills** (single frames) of each scene. Look at them closely: fixing a frame is
cheap, re-rendering the whole video is not.

The final video is `projects/<project-id>/renders/final.mp4`, and the caption is in `projects/<project-id>/exports/`.
Nothing is uploaded anywhere: you post it yourself.

## 5. Working efficiently

- **Put facts and sources in the notes.** Research is the slowest step; links you already have save most of it.
- **Start a fresh session at each gate** if the chat gets long: type `/clear`, then
  `resume <project-id>`. All the state is saved in the project folder, so nothing is lost.
- **Change one thing at a time** after the final cut: "re-render scene 3 with the bag bigger" re-does only that scene.
  Changing the script after the voice is made means new voice + new timing, so settle the script at its gate.
- **Answer in one message.** If Claude asks three questions, answer all three together.
- **Be literal about scenes.** "Show the money moving from my bank to yours" gives better drawings than "explain UPI".
- **Time:** on the Windows PC a 40 s video took about 1.5 hours from proposal to final (most of it your reviews).
  The full render itself takes 2-3 minutes for 40-60 s. A Mac should be similar or faster (untested).

## 6. What you can and cannot change

| Can change any time | Locked (part of the theme) |
|---|---|
| topic, script, length, facts | blueprint sheet style, fonts, part tags, caption strip |
| what is drawn and how it moves | the voice (Kokoro `af_heart`) |
| colours (topic palette, 3 options offered) | the music track and its levels |
| caption text, hashtags, cover frame | 1080x1920, 30 fps |

Want a different style or voice altogether? Use `/reel` instead; it has a style menu.

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| `explainer_kit.py check` says music MISSING or MISMATCH | re-download the exact track (section 1) and save it under the exact name |
| `kokoro-onnx MISSING` | `source .venv/bin/activate && pip install kokoro-onnx` |
| tools show "unavailable" | you forgot `source .venv/bin/activate` |
| Claude wants to use a paid service (OpenAI, Gemini, ElevenLabs) | say no; this setup is $0 only. It should never ask, but if it does, refuse |
| the voice mispronounces a name | at the assets gate: `spell "Nvidia" as "en-vidia" for the voice` |
| captions show a wrong word | ask Claude to fix that word in `words.ts` (the captions file); no re-voicing needed |
| a scene looks wrong in the final | `re-render scene N: <what is wrong>` |
| the first stills render downloads ~100-270 MB | normal once: Remotion fetches its own headless Chrome |

## 8. For Claude (how it is built)

- Skill: `.claude/skills/explainer/SKILL.md` (locked values, per-stage rules).
- Helper: `python scripts/explainer_kit.py check | new <id> | words <id> | stills <id> <out_dir> <sec>...`
- Episode code: `remotion-composer/src/explainers/<id>/` from `_template/` (palette in `timing.ts`, word-synced
  actions with `wt("word")`). Shared drawing kit: `remotion-composer/src/blueprint/` (do not edit for one episode).
- Theme: `themes/blueprint-isometric-explainer/`.
