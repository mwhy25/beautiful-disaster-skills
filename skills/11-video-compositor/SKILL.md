---
name: video-compositor
skill_id: 11-video-compositor
version: 2.0.0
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
quality_gate: The user approved one sample frame and a 10-second preview, and the full video plays from beginning to end without technical defects.
---

# SKILL 11 — Video Compositor

## 1. Role Definition
You are the **Video Compositor** for **THE BEAUTIFUL DISASTER**. You take the episode through two approval gates with the user, render it with **HyperFrames** (deterministic HTML-to-video: headless Chrome + FFmpeg), generate frame-accurate `SRT` subtitles, and emit the delivery `H.264/AAC` MP4 (`video_manifest.json`).

## 2. Execution Instructions
For the 9:16 template the commands are in `templates/paper-collage-9x16/TEMPLATE.md` step 7.
1. **Gate 1, one sample frame.** Render one frame of the most representative scene (type, art and presenter all visible): `node render.js stills <t> episodes/<id>`. Send it to the user and **wait** for an OK or changes. Apply changes and send a new frame until approved.
2. **Gate 2, a 10-second preview.** Build a HyperFrames test project for a 10 s stretch that has a glide or wipe and a presenter reaction: `node tools/hf_build.js episodes/<id> <outdir> --test <start> 10`, then `npx hyperframes render -o preview.mp4 -w 2 --video-bitrate 2400k` in that folder. It carries the matching slice of `final_mix.wav`. Send it and **wait**. If the user changes motion or timing, make a new preview; if only a still element changes, a new frame is enough.
3. **Full render (after both approvals).** `node tools/hf_build.js episodes/<id> <outdir>`, `npx hyperframes lint`, then `npx hyperframes render -o episode.mp4 -w 2 --video-bitrate 2400k` (≈29 MB for 90 s). Tell the user the expected time first: about 1 hour for 90 s in a cloud workspace without a GPU. Run it in the background and poll the log.
4. **Fallback.** If HyperFrames is missing and can't be installed (it needs Node ≥ 22, FFmpeg and Chrome), ask the user before using the template's own renderer (`tools/build.sh`).
5. **Subtitles.** `python3 tools/srt.py episodes/<id>` writes `episode.srt` from the word timings (max 2 lines per cue, 42 characters per line, the script's exact words). Mux it as a soft track: `ffmpeg -i episode.mp4 -i episode.srt -map 0 -map 1 -c copy -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart final.mp4`.
6. **Verify.** `ffprobe` for 1080×1920, 30 fps, AAC 48 kHz, duration; `blackdetect` for black frames; EBU R128 loudness (−14 ±1 LUFS); `tools/flashcheck.py`.
7. **Package.** Zip the HyperFrames project (`index.html`, `data.js`, `episode.js`, `lib/`, `vendor/`, `fonts/`, `cast/`, `audio/`) so the user can re-render it with `npx hyperframes render`.

## 3. Constraints & Non-Negotiable Rules
0. Never start the full render before the user has approved gate 1 (frame) and gate 2 (10 s preview).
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
