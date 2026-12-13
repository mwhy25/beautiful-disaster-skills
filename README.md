# THE BEAUTIFUL DISASTER — Modular AI Production Skills & Pipeline Framework

**THE BEAUTIFUL DISASTER** is an AI-assisted, code-generated 2D storytelling production system engineered to produce **60–120 second (16:9, 1920×1080 @ 30 FPS)** animated explainer essays combining verified historical/scientific research, deadpan sarcastic narration, flat 2D editorial art, hybrid SVG/PNG assets, and deterministic **PixiJS + GSAP + FFmpeg** rendering.

---

## Core Production Principle

> **Each skill must be independently executable, but all skills must follow one shared creative identity and technical specification.**

Instead of relying on a single monolithic prompt that hallucinates facts, drifts visually across scenes, or breaks rendering timing, the pipeline is decomposed into **12 modular, contract-driven skills** connected by versioned JSON/Markdown handoff artifacts and strict quality gates.

---

## Directory Structure

```text
beautiful-disaster-skills/
│
├── README.md                     # Framework overview, architecture & quick-start guide
├── MASTER.md                     # Master orchestrator rules, dependency DAG & revision protocol
├── BRAND_BIBLE.md                # Shared voice, sarcasm guardrails & 2D editorial visual identity
├── PRODUCTION_RULES.md           # Handoff contracts, versioning, IDs & 20-item QA checklist
├── TECHNICAL_SPEC.md             # Centralized video, audio, PixiJS/GSAP & FFmpeg specifications
│
├── config/
│   └── production.config.json    # Machine-readable central configuration shared by all stages
│
├── schemas/                      # Formal JSON Schemas & templates for every skill handoff
│   ├── research.schema.json
│   ├── story_outline.schema.json
│   ├── script.template.md
│   ├── voice_direction.schema.json
│   ├── art_bible.schema.json
│   ├── asset_manifest.schema.json
│   ├── storyboard.schema.json
│   ├── animation_plan.schema.json
│   ├── scene_bundle.schema.json
│   ├── audio_manifest.schema.json
│   ├── video_manifest.schema.json
│   └── qa_report.schema.json
│
├── templates/
│   └── paper-collage-9x16/       # Working 9:16 engine + tools + example episode (see its TEMPLATE.md)
│
└── skills/
    ├── 01-researcher/SKILL.md
    ├── 02-story-architect/SKILL.md
    ├── 03-sarcastic-writer/SKILL.md
    ├── 04-narration-director/SKILL.md
    ├── 05-art-director/SKILL.md
    ├── 06-asset-designer/SKILL.md
    ├── 07-storyboard-artist/SKILL.md
    ├── 08-animation-director/SKILL.md
    ├── 09-creative-coder/SKILL.md
    ├── 10-sound-designer/SKILL.md
    ├── 11-video-compositor/SKILL.md
    └── 12-quality-controller/SKILL.md
```

---

## Master Pipeline Workflow (12 Skills)

| # | Skill | Domain | Primary Input | Handoff Artifact | Implementation Phase |
|---|---|---|---|---|---|
| **01** | `01-researcher` | Research & Fact Checking | Episode Topic & Brief | `research.json` | Phase 1 — Editorial (Critical) |
| **02** | `02-story-architect` | Story Development | `research.json` | `story_outline.json` | Phase 1 — Editorial (Critical) |
| **03** | `03-sarcastic-writer` | Scriptwriting | `story_outline.json`, `research.json` | `script.md` | Phase 1 — Editorial (Critical) |
| **04** | `04-narration-director` | Voice Direction | `script.md` | `voice_direction.json` | Phase 1 — Editorial (Critical) |
| **05** | `05-art-director` | Visual Art Direction | `story_outline.json`, `script.md` | `art_bible.json` | Phase 2 — Visual Dev (Critical) |
| **06** | `06-asset-designer` | Asset Production | `art_bible.json`, `script.md` | `asset_manifest.json` | Phase 2 — Visual Dev (Critical) |
| **07** | `07-storyboard-artist` | Storyboard & Scene Planning | `script.md`, `voice_direction.json`, `asset_manifest.json` | `storyboard.json` | Phase 2 — Visual Dev (Critical) |
| **08** | `08-animation-director` | Animation Direction | `storyboard.json`, `voice_direction.json` | `animation_plan.json` | Phase 3 — Animation Engine (Critical) |
| **09** | `09-creative-coder` | Animation Implementation | `animation_plan.json`, `asset_manifest.json` | `scene_bundle.json` | Phase 3 — Animation Engine (Critical) |
| **10** | `10-sound-designer` | Audio Production | `voice_direction.json`, `storyboard.json`, `scene_bundle.json` | `audio_manifest.json` | Phase 4 — Post-Production (High) |
| **11** | `11-video-compositor` | Video Rendering & Editing | `scene_bundle.json`, `audio_manifest.json`, `voice_direction.json` | `video_manifest.json` | Phase 4 — Post-Production (High) |
| **12** | `12-quality-controller` | Quality Assurance & Publishing | All Approved Artifacts + Final MP4 | `qa_report.json` | Phase 5 — QA Automation (High) |

---

## How to Use This Framework

1. **Single-Orchestrator Mode:** Feed `MASTER.md`, `BRAND_BIBLE.md`, `PRODUCTION_RULES.md`, `TECHNICAL_SPEC.md`, and `config/production.config.json` into a coordinator agent. Load one `skills/<NN>-<role>/SKILL.md` at a time, validate its output against `schemas/`, verify its quality gate, and advance.
2. **Multi-Agent Mode:** Assign each `SKILL.md` to a specialized worker agent. Each worker operates strictly from its declared input artifacts and shared governance files without relying on undocumented upstream chat history.
3. **Template Mode (9:16):** For vertical episodes, run stages 01–04 as usual, then build stages 09–11 with `templates/paper-collage-9x16/` — see the section below.
4. **Phased Rollout:** Implement and test in 5 sequential phases (Editorial → Visual Development → Animation Engine → Post-Production → QA Automation) before automating full end-to-end episode runs.

---

## Template: Paper Collage 9:16 (Kinetic Typography)

`templates/paper-collage-9x16/` is a complete, working engine for **vertical (1080×1920 @ 30 FPS)** episodes, with an example episode ("The work group chat", the Ringelmann effect, 86 s) that renders as shipped.

- **Look:** woodcut red / navy / cream print; word-by-word kinetic typography timed to the narration; Vox-style paper-cut explainer art on one collage the camera glides across; paper entrances (origami unfold, stop-motion pop, torn peel, slap, masking tape); a torn-sheet wipe at act changes; full-screen deadpan lines; presenter reactions cut from a character / emotion sheet.
- **Engine:** PixiJS 8 + GSAP, deterministic `frame(t)`, rendered headless with Playwright and piped to FFmpeg (`render.js`, `lib/`).
- **Episode data:** one file, `episode.js` — scenes (one per narration line), sarcastic lines, sequences, panels, host reactions, act changes, sound cues.
- **Tools:** forced alignment for word timings (`tools/align.py`), character cutouts (`tools/cut_character.py`), synthesized SFX + music + voice mix at −14 LUFS (`tools/audio.py`), flash / eye-strain check (`tools/flashcheck.py`), contact sheets (`tools/sheet.py`), one-command build (`tools/build.sh`).

Start with [`templates/paper-collage-9x16/TEMPLATE.md`](templates/paper-collage-9x16/TEMPLATE.md). The voiceover is not included; supply your own MP3.

