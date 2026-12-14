# MASTER.md — Master Orchestration & Pipeline Governance

## 1. Purpose

This document defines how the **Master Orchestrator** coordinates all 13 skills in **THE BEAUTIFUL DISASTER** production system to transform a raw topic prompt into a verified, broadcast-ready 60–120 second MP4 episode.

Every episode execution must load and enforce:
1. `BRAND_BIBLE.md` (creative voice & visual consistency)
2. `PRODUCTION_RULES.md` (handoff contracts, IDs, versioning, QA rules)
3. `TECHNICAL_SPEC.md` & `config/production.config.json` (resolution, FPS, codecs, stack)

---

## 2. Master Orchestrator Responsibilities

1. **Receive Topic & Target Duration:** Initialize an episode workspace (`episodes/<episode_id>/`) with a unique `episode_id` (e.g., `ep_001_1904_marathon`) and target runtime (`60`–`120` seconds).
2. **Determine Research Requirements:** Define scope, temporal boundaries, and primary verification questions before invoking Skill 01.
3. **Execute Skills in Dependency Order:** Respect the directed acyclic graph (DAG) of dependencies; never execute a downstream skill before its required upstream artifacts pass validation.
4. **Validate Every Handoff:** Verify that every produced artifact conforms to its JSON Schema (`schemas/*.schema.json`) or template (`schemas/script.template.md`), contains valid IDs, and satisfies its skill-specific **Quality Gate**.
5. **Request Revisions When a Quality Gate Fails:** Reject failing artifacts with explicit defect notes, increment the artifact `version` (`1.0.0` → `1.1.0`), and re-run only the responsible skill (plus any invalidated downstream dependents).
6. **Keep Approved Brand Identity Consistent:** Prevent mid-pipeline drift in narrator persona, color palette, typography, or animation style.
7. **Generate the Production Package:** Ensure all intermediate manifests, source code bundles, SVG/PNG assets, audio stems, SRT subtitles, and master MP4 are archived cleanly.
8. **Submit Final Video to QA:** Pass the complete production package to `12-quality-controller` for inspection against the 20-item Universal Episode QA Checklist.
9. **Enforce Release Gate:** Mark an episode `APPROVED_FOR_PUBLISH` **only** after `qa_report.json` records `status: "APPROVED"` (or `"APPROVED_WITH_NOTES"` when the only notes are unchecked facts in a user-supplied script) with zero unresolved critical defects.
10. **Enforce the Approval Gates:** Before the full render, get the user's approval on one sample frame, then on a 10-second preview video. Wait at each gate.
11. **Publish:** Run `13-publisher` for the caption, thumbnail and delivery to the user's folder.

---

## 3. Execution Dependency Graph (DAG)

```text
[Topic + Target Duration]
          │
          ▼
   01-researcher ──────────► research.json
          │
          ▼
  02-story-architect ──────► story_outline.json
          │
          ├──────────────────────────┐
          ▼                          ▼
  03-sarcastic-writer        05-art-director
      (script.md)            (art_bible.json)
          │                          │
          ▼                          ▼
 04-narration-director       06-asset-designer
 (voice_direction.json)     (asset_manifest.json)
          │                          │
          └────────────┬─────────────┘
                       ▼
              07-storyboard-artist ──► storyboard.json
                       │
                       ▼
              08-animation-director ─► animation_plan.json
                       │
                       ▼
               09-creative-coder ────► scene_bundle.json
                       │
          ┌────────────┴─────────────┐
          ▼                          │
   10-sound-designer                 │
  (audio_manifest.json)              │
          │                          │
          └────────────┬─────────────┘
                       ▼
              11-video-compositor ───► video_manifest.json (MP4 + SRT)
                       │
                       ▼
             12-quality-controller ──► qa_report.json
                       │
                       ▼
               13-publisher ─────────► publish_pack/ (caption, thumbnail, SRT, delivery)
                       │
                       ▼
               [PUBLISH / REVISE]
```

> **Note on Parallelization:** Once `story_outline.json` is approved, Track A (`03-sarcastic-writer` → `04-narration-director`) and Track B (`05-art-director` → `06-asset-designer`) may execute concurrently before converging at `07-storyboard-artist`.

> **Approval gates inside stage 11:** `09/10 done` → **Gate 1: one sample frame, user approves** → **Gate 2: 10-second HyperFrames preview, user approves** → full render. The orchestrator stops and waits at each gate; it never renders ahead of an approval.

> **User-supplied script or voiceover:** stages 01–04 shrink to "read the user's script" (wording final, audio tags = voice direction, research only if the user wants it). Missing signature beats are reported, not added.

---

## 4. Handoff Validation & Revision Loop Protocol

1. **Schema Check:** Validate JSON structure, required keys, enums, and timestamp formats.
2. **Referential Integrity Check:** Confirm all referenced `fact_id`, `beat_id`, `scene_id`, `asset_id`, and `cue_id` values exist in upstream approved artifacts.
3. **Quality Gate Evaluation:** Evaluate the skill's explicit acceptance criteria.
4. **Failure Routing:**
   - **Minor / Local Defect (e.g., typo in subtitle timing, missing SFX cue):** Re-run the producing skill (`max_retries = 3`).
   - **Upstream Root-Cause Defect (e.g., QA detects a factual distortion introduced in `script.md`):** Re-open `03-sarcastic-writer`, bump version, and cascade updates through `04`, `07`, `08`, `09`, `10`, `11`, and `12`.
   - **Escalation:** If a skill fails its quality gate 3 consecutive times, halt automated execution and flag human review with the structured `defect_report`.

---

## 5. Recommended 5-Phase Implementation Roadmap

Do not build or automate all 12 stages simultaneously. Stand up and validate the system in five incremental phases:

| Phase | Skills | Priority | Milestone Deliverable | Exit Criteria |
|---|---|---|---|---|
| **Phase 1: Editorial** | `01`–`04` | **Critical** | Verified `research.json`, `story_outline.json`, `script.md`, `voice_direction.json` | Table-read test passes: script is factually accurate, 60–120s timed, and entertaining aloud with zero visuals. |
| **Phase 2: Visual Development** | `05`–`07` | **Critical** | `art_bible.json`, `asset_manifest.json` (SVGs/PNGs), `storyboard.json` | Visual board test passes: static storyboard frames tell the story clearly and match `BRAND_BIBLE.md`. |
| **Phase 3: Animation Engine** | `08`–`09` | **Critical** | `animation_plan.json`, `scene_bundle.json` (PixiJS + GSAP deterministic app) | Deterministic render test passes: headless browser captures identical 1920×1080 @ 30 FPS frames across repeated runs. |
| **Phase 4: Post-Production** | `10`–`11` | **High** | `audio_manifest.json`, `video_manifest.json` (Master MP4, WAV stems, SRT) | Sync & loudness test passes: `-14 LUFS` integrated audio, crisp narration, accurate SRT, zero black frames. |
| **Phase 5: QA Automation** | `12` | **High** | Automated & manual `qa_report.json` | End-to-end gate test passes: all 20 checklist items verified with automated defect detection. |
