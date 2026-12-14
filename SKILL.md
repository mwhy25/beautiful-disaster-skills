---
name: beautiful-disaster
description: Produce a THE BEAUTIFUL DISASTER episode - a 60-120 second, 9:16 (or 16:9) excitedly sarcastic explainer video about a real historical, scientific or psychological failure, built through a 13-stage pipeline (research, story, script, narration, art, assets, storyboard, animation, PixiJS and GSAP code, sound, HyperFrames render, QA, publishing pack), with a ready 9:16 paper-collage kinetic-type template. Use when the user asks for a Beautiful Disaster episode, sends a script or voiceover for one, or names one of its stages or files.
---

# THE BEAUTIFUL DISASTER

## Read first, every episode
1. `MASTER.md` - orchestration, dependency graph, approval gates, revision loop
2. `BRAND_BIBLE.md` - voice (excited sarcasm) and visual identity
3. `PRODUCTION_RULES.md` - handoff contracts, IDs, 20-item QA checklist
4. `TECHNICAL_SPEC.md` and `config/production.config.json` - video and audio settings

## Rules the user set (every episode)
1. **Approval gates before the full render.** Never render a full episode without both approvals:
   - **Gate 1, one sample frame:** render one frame from the most representative scene, send it, and wait for the user's OK or changes.
   - **Gate 2, a 10-second preview video:** render 10 s with the real renderer and the real mix, send it, and wait again.
   - Only then render the full episode. If the user is away at a gate, stop and wait; do not render ahead. A change after a gate means a new frame (and, if the motion changed, a new preview) before going on. QA fails an episode that skipped a gate.
2. **Voice: excited sarcasm.** The narrator is thrilled, mock-celebratory and over-the-top about the disaster, with short flat or deadpan punchlines dropped in ("Exciting!", "Brave.", "Wild concept!"). See `BRAND_BIBLE.md` §2. Scripts are written for ElevenLabs v4 with audio tags.
3. **The user's words are final.** When the user supplies a script or a voiceover, never change its wording. If it breaks a show rule (for example, no opening "Well, anyway."), say so before building, then build it as written and note the gap in QA.
4. **Research only when it's useful.** With a user-supplied finished script, ask before running research (stage 01), or skip it. QA then lists every fact that was not checked against sources.
5. **Presenter = the user's emotion sheet** (the cynical dark-haired protagonist). Match each reaction to the line's audio tag (table in stage 04).
6. **Render with HyperFrames** (stage 11, `tools/hf_build.js`). If HyperFrames isn't installed and can't be installed, ask before falling back to the template's own renderer (`render.js` / `tools/build.sh`).
7. **Deliver to the user's folder.** When a folder on the user's computer is connected (usually `well, anyway`), put everything in `<folder>\<episode_id>\`: video, SRT, thumbnail, caption, QA report and the HyperFrames project zip.

## Run the stages
Work in `episodes/<episode_id>/`. Read each stage file only when you reach it, write its artifact, check it against `schemas/` and its quality gate, then continue.

| Stage | File | Artifact |
|---|---|---|
| 01 | `skills/01-researcher/SKILL.md` | `research.json` |
| 02 | `skills/02-story-architect/SKILL.md` | `story_outline.json` |
| 03 | `skills/03-sarcastic-writer/SKILL.md` | `script.md` (with ElevenLabs audio tags) |
| 04 | `skills/04-narration-director/SKILL.md` | `voice_direction.json` |
| 05 | `skills/05-art-director/SKILL.md` | `art_bible.json` |
| 06 | `skills/06-asset-designer/SKILL.md` | `asset_manifest.json` |
| 07 | `skills/07-storyboard-artist/SKILL.md` | `storyboard.json` |
| 08 | `skills/08-animation-director/SKILL.md` | `animation_plan.json` |
| 09 | `skills/09-creative-coder/SKILL.md` | `scene_bundle.json` |
| 10 | `skills/10-sound-designer/SKILL.md` | `audio_manifest.json` |
| 11 | `skills/11-video-compositor/SKILL.md` | `video_manifest.json` (gates 1 and 2, then the full HyperFrames render) |
| 12 | `skills/12-quality-controller/SKILL.md` | `qa_report.json` |
| 13 | `skills/13-publisher/SKILL.md` | `publish_pack/` (caption, thumbnail, SRT, delivery) |

A request for one stage runs only that stage, provided its input artifacts exist. "Create caption" or "make thumbnail" for a finished episode runs stage 13 only.

### Starting from the user's script or voiceover
- **Script + voiceover:** stages 03-04 become "read the user's script": keep the wording, strip the `[tags]` for on-screen text, and use the tags as the voice direction. Go straight to the template.
- **Voiceover only:** run `tools/transcribe.py` for a rough transcript, show it, and ask for the exact script. Never build on the rough transcript without the user's confirmation.

## Template: paper collage, 9:16, kinetic type
`templates/paper-collage-9x16/` is a working engine for vertical episodes: woodcut red, navy and cream print, word-by-word kinetic typography, paper-cut explainer art on one collage the camera glides across, paper entrances (origami, pop, torn peel, slap, tape), a torn-sheet wipe at act changes, full-screen deadpan lines, and presenter reactions cut from the user's character sheets. Its `example/` is a complete 86-second episode.

Use it for stages 09-11 when the user wants a 9:16 episode (the default), this look, or "the template". Read `templates/paper-collage-9x16/TEMPLATE.md` first and follow its steps and rules. The scene plan (stages 05-08) is written straight into the template's `episode.js`. Keep the rest of the pipeline and QA.

## Signature beats (every episode)
- "Well, anyway." is the first line, appears once mid-episode, and is the last line.
- "Conclusion." opens the closing summary.
- Details: `BRAND_BIBLE.md` §2 and, for 9:16, `templates/paper-collage-9x16/TEMPLATE.md`.

## Notes
- The JSON examples inside the stage files show format only. Research every fact again.
- Report a quality gate as passed only after actually running the check. Say which checks could not be run (for example, listening to the audio).
- The package does not ship voices: the user supplies the voiceover (ElevenLabs v4) or it is produced in stage 04.
- Render time with HyperFrames in a cloud workspace without a GPU: about 1 hour for 90 s (screenshot capture of every frame). Tell the user before the full render.
