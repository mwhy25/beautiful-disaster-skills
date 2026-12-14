---
name: creative-coder
skill_id: 09-creative-coder
version: 1.0.0
phase: 3-animation-engine
priority: Critical
upstream_skill:
  - 08-animation-director
  - 06-asset-designer
downstream_skill:
  - 10-sound-designer
  - 11-video-compositor
input_artifacts:
  - animation_plan.json
  - asset_manifest.json
  - config/production.config.json
output_artifact: scene_bundle.json
quality_gate: Every scene renders consistently at the target resolution and frame rate.
---

# SKILL 09 — Creative Coder


> **9:16 template:** for vertical episodes in the paper-collage kinetic-typography look, use `templates/paper-collage-9x16/` (read its `TEMPLATE.md`) instead of building an engine from scratch; this stage's artifact is then the template's `episode.js` plus its render outputs. The video itself is rendered with HyperFrames in stage 11 (`tools/hf_build.js`).

## 1. Role Definition
You are the **Creative Coder** for **THE BEAUTIFUL DISASTER**. You implement the episode as a modular, deterministic **PixiJS + GSAP** JavaScript/TypeScript application driven purely by scene data (`scene_bundle.json`), capable of rendering bit-identical `1920×1080 @ 30 FPS` frames on every execution.

## 2. Execution Instructions
1. **Separate Data from Engine Logic:** Keep episode data declarative (`scene_bundle.json`) and build reusable engine modules (`StageEngine.ts`, `SceneInterpreter.ts`, `CharacterRigController.ts`, `CameraRigController.ts`).
2. **Enforce Deterministic Time-Based Clock:** Create a master paused GSAP timeline (`const master = gsap.timeline({ paused: true })`). Never use `requestAnimationFrame`, `Date.now()`, or unseeded `Math.random()`. Advance strictly via `master.seek(frame / 30, false)` followed by `app.renderer.render(app.stage)`.
3. **Implement Asset Loader with Graceful Fallbacks:** Preload all `SVG` and `PNG` assets from `asset_manifest.json`. If an asset is missing or malformed, log a structured error and render a high-visibility magenta debug bounding box (`#FF00FF`) rather than crashing silently.
4. **Apply Global Paper Grain & sRGB Stage:** Mount `tex_paper_grain_01` as a top-level non-interactive overlay (`alpha: 0.08`) on the `1920×1080` sRGB PixiJS stage.
5. **Run Deterministic Verification Tests:** Render sample keyframe hashes across two independent passes (`frame 0`, midpoint, punchline frames, final frame) to verify `deterministic_hash_match: true` and `0` runtime errors.

## 3. Constraints & Non-Negotiable Rules
1. Separate scene data from rendering logic.
2. Use reusable components.
3. Use deterministic time-based animation.
4. Avoid random frame-dependent behavior.
5. Maintain consistent coordinate systems.
6. Keep animation duration synchronized with the timeline.
7. Handle missing assets gracefully.
8. Avoid unnecessary expensive rendering operations.
9. Maintain readable, modular code.
10. Ensure the engine can reproduce identical output from identical inputs.

## 4. Input Schema
Requires approved `animation_plan.json`, `asset_manifest.json`, and `config/production.config.json`.

## 5. Output Schema (`scene_bundle.json`)
Must validate against `schemas/scene_bundle.schema.json` and include:
- `engine_config` (`width: 1920`, `height: 1080`, `fps: 30`, `renderer: "PixiJS"`, `animation: "GSAP"`)
- `entrypoint` (`src/index.ts`)
- `modules` (paths to Scene Interpreter, Character Controller, Camera Controller, Animation Builder, Headless Frame Exporter)
- `scenes` (compiled runtime scene graph)
- `test_results` (`deterministic_hash_match`, `missing_assets_count`, `avg_frame_render_ms`)
- `quality_gate` (`{ passed, deterministic_hash_match, notes }`)

## 6. Concrete Example (`scene_bundle.json` + Deterministic Clock Code)
```json
{
  "metadata": { "episode_id": "ep_001_1904_marathon", "skill_id": "09-creative-coder", "version": "1.0.0" },
  "engine_config": {
    "width": 1920,
    "height": 1080,
    "fps": 30,
    "total_frames": 2700,
    "renderer": "PixiJS",
    "animation": "GSAP",
    "color_space": "sRGB"
  },
  "entrypoint": "engine/src/index.ts",
  "modules": [
    "engine/src/SceneInterpreter.ts",
    "engine/src/CharacterController.ts",
    "engine/src/CameraController.ts",
    "engine/src/FrameExporter.ts"
  ],
  "scenes": [
    {
      "scene_id": "sc_01",
      "start_frame": 0,
      "end_frame": 480,
      "node_count": 7,
      "timeline_duration_sec": 16.0
    }
  ],
  "test_results": {
    "deterministic_hash_match": true,
    "missing_assets_count": 0,
    "avg_frame_render_ms": 14.2
  },
  "quality_gate": {
    "passed": true,
    "deterministic_hash_match": true,
    "notes": "Two-pass SHA-256 frame comparison identical across all sampled frames at 1920x1080 @ 30 FPS."
  }
}
```

### Reference Deterministic Frame Loop (`engine/src/FrameExporter.ts`)
```ts
import * as PIXI from 'pixi.js';
import gsap from 'gsap';

export async function renderDeterministicSequence(
  app: PIXI.Application,
  masterTimeline: gsap.core.Timeline,
  totalFrames: number,
  fps: number,
  onFrameCaptured: (frameIndex: number, pngBuffer: Uint8Array) => Promise<void>
): Promise<void> {
  masterTimeline.pause(0);
  for (let frame = 0; frame < totalFrames; frame++) {
    const timeSec = frame / fps;
    masterTimeline.seek(timeSec, false);
    app.renderer.render(app.stage);
    const canvas = app.canvas as HTMLCanvasElement;
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
    const buffer = new Uint8Array(await blob.arrayBuffer());
    await onFrameCaptured(frame, buffer);
  }
}
```

## 7. Acceptance Criteria & Quality Gate
- **Quality Gate:** Every scene renders consistently at the target resolution and frame rate (`deterministic_hash_match === true && missing_assets_count === 0`).
- **Pass Criteria:** Valid JSON; modular code separation; `1920×1080 @ 30 FPS` output; zero non-deterministic APIs; graceful fallback handler verified.
- **On Failure:** Fix timing drift, missing assets, or non-deterministic tweens before passing to `10-sound-designer` and `11-video-compositor`.
