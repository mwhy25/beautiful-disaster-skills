# PRODUCTION_RULES.md — Handoff Contracts, Governance & Universal QA Checklist

## 1. Universal Handoff Rules

Every stage transition in **THE BEAUTIFUL DISASTER** is governed by seven non-negotiable rules:

1. **Never silently discard information:** Every verified claim, scene ID, timing constraint, or asset dependency passed from an upstream skill must either be explicitly mapped into the downstream artifact or logged in `omitted_items` with justification.
2. **Never modify another skill's approved deliverable without recording the change:** Downstream skills treat upstream artifacts as read-only. If an adjustment is needed (e.g., trimming 1.5s from a scene during animation), record a formal `change_request` or trigger a versioned revision of the upstream file.
3. **Every asset must have a unique identifier:** Use deterministic snake_case prefixes (`chr_`, `bg_`, `prp_`, `tex_`, `ui_`).
4. **Every scene must have a unique identifier:** Use sequential zero-padded IDs (`sc_01`, `sc_02`, ..., `sc_14`).
5. **All timestamps use seconds or explicitly specified frame numbers:** Express time in floating-point seconds rounded to 3 decimal places (`t_sec`, e.g., `12.500`) and/or integer frames at `30 FPS` (`frame`, e.g., `375`), where `frame = round(t_sec * 30)`.
6. **All revisions have version numbers:** Follow Semantic Versioning (`MAJOR.MINOR.PATCH`, starting at `1.0.0`) in the `metadata.version` field of every deliverable.
7. **All final deliverables must pass their quality gates:** No artifact may advance to the next pipeline stage with `quality_gate.passed = false`.

---

## 2. Standard Inter-Skill Handoff Matrix

| Stage | From Skill | To Skill | Deliverable File | Schema / Format |
|---|---|---|---|---|
| 01 | `01-researcher` | `02-story-architect` | `research.json` | `schemas/research.schema.json` |
| 02 | `02-story-architect` | `03-sarcastic-writer` & `05-art-director` | `story_outline.json` | `schemas/story_outline.schema.json` |
| 03 | `03-sarcastic-writer` | `04-narration-director` | `script.md` | `schemas/script.template.md` |
| 04 | `04-narration-director` | `07-storyboard-artist` & `10-sound-designer` | `voice_direction.json` | `schemas/voice_direction.schema.json` |
| 05 | `05-art-director` | `06-asset-designer` | `art_bible.json` | `schemas/art_bible.schema.json` |
| 06 | `06-asset-designer` | `07-storyboard-artist` & `09-creative-coder` | `asset_manifest.json` | `schemas/asset_manifest.schema.json` |
| 07 | `07-storyboard-artist` | `08-animation-director` | `storyboard.json` | `schemas/storyboard.schema.json` |
| 08 | `08-animation-director` | `09-creative-coder` | `animation_plan.json` | `schemas/animation_plan.schema.json` |
| 09 | `09-creative-coder` | `10-sound-designer` & `11-video-compositor` | `scene_bundle.json` | `schemas/scene_bundle.schema.json` |
| 10 | `10-sound-designer` | `11-video-compositor` | `audio_manifest.json` | `schemas/audio_manifest.schema.json` |
| 11 | `11-video-compositor` | `12-quality-controller` | `video_manifest.json` | `schemas/video_manifest.schema.json` |
| 12 | `12-quality-controller` | Master Orchestrator / Publisher | `qa_report.json` | `schemas/qa_report.schema.json` |

---

## 3. Canonical ID Naming Conventions

| Entity | Prefix | Format Example | Notes |
|---|---|---|---|
| Episode | `ep_` | `ep_001_1904_marathon` | Unique per production |
| Research Source | `src_` | `src_01`, `src_02` | Linked to verified facts |
| Verified Fact | `fact_` | `fact_01`, `fact_02` | Referenced by Story, Script & QA |
| Narrative Beat | `beat_` | `beat_01` .. `beat_06` | Structural story unit |
| Scene | `sc_` | `sc_01` .. `sc_12` | Atomic visual sequence |
| Character Asset | `chr_` | `chr_lorz_runner` | Articulated SVG/PNG rig |
| Background Asset | `bg_` | `bg_st_louis_dust_road` | Multi-layer environment |
| Prop Asset | `prp_` | `prp_rat_poison_glass` | Scene object or metaphor prop |
| Texture / Overlay | `tex_` | `tex_paper_grain_01` | Global or local texture |
| Audio Cue | `cue_` | `cue_vo_01`, `cue_sfx_01`, `cue_mus_01` | Timeline audio event |

---

## 4. Universal Episode Quality-Control Checklist (20 Criteria)

Every episode must be inspected by `12-quality-controller` against all **20 criteria** below before publishing. All 20 must pass (`20/20 passed`) for `APPROVED` status.

### A. Story and Writing (5 checks)
- [ ] **QC-01:** Opening hook is compelling (captures attention within the first 5 seconds).
- [ ] **QC-02:** Narrative is coherent and complete (clear beginning, escalation, twist/revelation, resolution).
- [ ] **QC-03:** Facts are verified (100% of claims trace back to `research.json` with zero distortion).
- [ ] **QC-04:** Sarcasm feels natural, not forced (excited, mock-celebratory channel voice with deadpan punchlines, no motivational fluff, rhythmic pacing). Signature beats present: "Well, anyway." first, mid and last; "Conclusion." opens the summary.
- [ ] **QC-05:** Punchline has a clear payoff (resolves or reinterprets the opening premise cleanly).

### B. Visuals (5 checks)
- [ ] **QC-06:** Character design is consistent (matches `art_bible.json` silhouettes, strokes, and proportions).
- [ ] **QC-07:** Backgrounds have appropriate detail (layered depth without cluttering character focal areas).
- [ ] **QC-08:** Composition directs attention (rule-of-thirds / focal framing aligns with narrative focus).
- [ ] **QC-09:** Camera movements are intentional (pans, zooms, and shakes serve emphasis, never random drift).
- [ ] **QC-10:** Transitions are clean (deliberate cuts/wipes with zero unintentional flash frames).

### C. Animation (5 checks)
- [ ] **QC-11:** Character movement is natural within the chosen style (snappy limited 2D editorial motion).
- [ ] **QC-12:** Expressions match narration (eyebrow, eye, and mouth states align with vocal emotion).
- [ ] **QC-13:** Timing supports jokes (anticipation before action; stillness/holds on punchlines).
- [ ] **QC-14:** No unnecessary movement (idle elements stay calm while primary subject acts).
- [ ] **QC-15:** No missing frames or assets (zero broken textures, placeholder boxes, or dropped frames).

### D. Audio and Video (5 checks)
- [ ] **QC-16:** Narration is intelligible (clear diction, consistent EQ/compression, `-16` to `-13 LUFS`).
- [ ] **QC-17:** Music does not overpower dialogue (proper ducking under voiceover; clean frequency separation).
- [ ] **QC-18:** Sound effects are synchronized (SFX peaks align within `±1 frame` / `±33ms` of visual events).
- [ ] **QC-19:** Subtitles match narration (100% verbatim match to spoken words, properly segmented & timed).
- [ ] **QC-20:** Final video plays correctly (1080×1920 for 9:16 or 1920×1080 for 16:9, 30 FPS, H.264/AAC, 60–120s duration, zero corruption), and the user approved a sample frame and a 10-second preview before the full render.
