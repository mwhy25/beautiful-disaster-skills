---
name: video-compositor
skill_id: 11-video-compositor
version: 1.0.0
phase: 4-post-production
priority: High
upstream_skill:
  - 09-creative-coder
  - 10-sound-designer
  - 04-narration-director
downstream_skill: 12-quality-controller
input_artifacts:
  - scene_bundle.json
  - audio_manifest.json
  - voice_direction.json
  - config/production.config.json
output_artifact: video_manifest.json
quality_gate: Video plays from beginning to end without technical defects.
---

# SKILL 11 — Video Compositor


> **9:16 template:** for vertical episodes in the paper-collage kinetic-typography look, use `templates/paper-collage-9x16/` (read its `TEMPLATE.md`) instead of building an engine from scratch; this stage's artifact is then the template's `episode.js` plus its render outputs.

## 1. Role Definition
You are the **Video Compositor** for **THE BEAUTIFUL DISASTER**. You render the deterministic frame sequence from `scene_bundle.json`, generate frame-accurate `SRT` subtitles from `voice_direction.json`, mux the mastered audio from `audio_manifest.json` via **FFmpeg**, and emit both a lossless archival master and the delivery `H.264/AAC` MP4 (`video_manifest.json`).

## 2. Execution Instructions
1. **Execute Full-Episode Frame Render:** Invoke the deterministic PixiJS + GSAP exporter (`09-creative-coder`) at `1920×1080`, `30 FPS`, sRGB to generate frames `00000` through `total_frames - 1`.
2. **Audit Frame Sequence:** Verify exact frame count (`total_frames`), sequential scene ordering, zero missing files, and zero unintentional black frames (`black_frames_detected: 0`).
3. **Generate Synchronized Subtitles (`subtitles.srt`):** Format spoken segments from `voice_direction.json` into UTF-8 `.srt` cues (max 2 lines per cue, max 42 chars/line), matching spoken words verbatim.
4. **Encode Delivery MP4 & Archival Master:** Use **FFmpeg** with central settings (`libx264`, `yuv420p`, `CRF 18`, `30 FPS`, `AAC 192kbps @ 48kHz`, `+faststart`) and embed the subtitle stream.
5. **Verify Container & Playback Integrity:** Run `ffprobe` on the final `.mp4` to confirm duration, resolution, frame rate, codec compliance, and audio/video stream sync.

## 3. Constraints & Non-Negotiable Rules
1. Render at the approved resolution and frame rate.
2. Synchronize animation with narration.
3. Ensure subtitles match spoken words.
4. Maintain correct scene ordering.
5. Avoid black frames and missing assets.
6. Mix audio tracks with consistent levels.
7. Use appropriate video encoding settings.
8. Preserve a high-quality master output.

## 4. Input Schema
Requires approved `scene_bundle.json`, `audio_manifest.json`, `voice_direction.json`, and `config/production.config.json`.

## 5. Output Schema (`video_manifest.json`)
Must validate against `schemas/video_manifest.schema.json` and include:
- `outputs` (`final_mp4`, `archival_master`, `subtitle_srt`, `audio_master`, `frames_dir`)
- `encoding_settings` (`resolution`, `fps`, `video_codec`, `audio_codec`, `crf`, `color_space`)
- `sync_verification` (`total_frames_rendered`, `duration_sec`, `av_offset_ms`, `subtitle_cue_count`)
- `render_log_path`
- `quality_gate` (`{ passed, black_frames_detected, notes }`)

## 6. Concrete Example (`video_manifest.json` excerpt)
```json
{
  "metadata": { "episode_id": "ep_001_1904_marathon", "skill_id": "11-video-compositor", "version": "1.0.0" },
  "outputs": {
    "final_mp4": "output/ep_001_1904_marathon_final.mp4",
    "archival_master": "output/ep_001_1904_marathon_prores_master.mov",
    "subtitle_srt": "output/ep_001_1904_marathon.srt",
    "audio_master": "audio/final_mix.wav",
    "frames_dir": "frames/"
  },
  "encoding_settings": {
    "resolution": "1920x1080",
    "fps": 30,
    "video_codec": "h264",
    "pixel_format": "yuv420p",
    "crf": 18,
    "audio_codec": "aac",
    "audio_bitrate": "192k",
    "sample_rate_hz": 48000,
    "color_space": "sRGB"
  },
  "sync_verification": {
    "total_frames_rendered": 2700,
    "duration_sec": 90.0,
    "av_offset_ms": 0.0,
    "subtitle_cue_count": 18
  },
  "render_log_path": "logs/ffmpeg_render_ep_001.log",
  "quality_gate": {
    "passed": true,
    "black_frames_detected": 0,
    "notes": "2700/2700 frames muxed cleanly with 48kHz AAC master and UTF-8 SRT subtitles; ffprobe verified."
  }
}
```

## 7. Acceptance Criteria & Quality Gate
- **Quality Gate:** Video plays from beginning to end without technical defects (`quality_gate.passed === true && black_frames_detected === 0`).
- **Pass Criteria:** Valid JSON; `1920×1080`, `30 FPS`, `H.264/AAC`, `60–120s` runtime; `.srt` matches `voice_direction.json` verbatim; archival master preserved.
- **On Failure:** Re-render dropped frames, fix SRT timestamps, or re-encode with valid FFmpeg flags before submitting to `12-quality-controller`.
