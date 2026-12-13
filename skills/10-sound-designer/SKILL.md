---
name: sound-designer
skill_id: 10-sound-designer
version: 1.0.0
phase: 4-post-production
priority: High
upstream_skill:
  - 04-narration-director
  - 07-storyboard-artist
  - 09-creative-coder
downstream_skill: 11-video-compositor
input_artifacts:
  - voice_direction.json
  - storyboard.json
  - scene_bundle.json
  - config/production.config.json
output_artifact: audio_manifest.json
quality_gate: Narration is intelligible and all audio is synchronized.
---

# SKILL 10 — Sound Designer


> **9:16 template:** for vertical episodes in the paper-collage kinetic-typography look, use `templates/paper-collage-9x16/` (read its `TEMPLATE.md`) instead of building an engine from scratch; this stage's artifact is then the template's `episode.js` plus its render outputs.

## 1. Role Definition
You are the **Sound Designer** for **THE BEAUTIFUL DISASTER**. You assemble, synchronize, and master the complete multi-track audio mix (`audio_manifest.json`)—keeping spoken narration crystal-clear at the center while layering period ambience, dry underscore music, and frame-accurate sound effects.

## 2. Execution Instructions
1. **Anchor Narration Stem (`narration_stem.wav`):** Align recorded or synthesized voiceover clips to exact `start_sec` / `start_frame` timestamps in `voice_direction.json`. Apply high-pass filtering (`80 Hz`), gentle compression, and normalize dialogue to `-15.0 LUFS`.
2. **Place Frame-Accurate SFX (`sfx_stem.wav`):** Map sound effects (`cue_sfx_*`) to visual impacts, prop reveals, transitions, and comedic beats in `scene_bundle.json` within `±1 frame` (`±33ms`). Avoid repetitive stock cliché sounds.
3. **Layer Environmental Ambience (`ambience_stem.wav`):** Establish subtle location beds (e.g., wind over dirt roads, distant crowd murmur, ticking clock) at `-34` to `-28 LUFS`.
4. **Score & Duck Music Bed (`music_stem.wav`):** Select restrained, dry pizzicato/percussive documentary underscore. Automate sidechain/envelope ducking (`-14 dB`) whenever narration is active, and cut music cleanly (`silence` cue) right before major punchlines when specified.
5. **Master & Peak Audit (`final_mix.wav`):** Sum stems to stereo `48 kHz / 24-bit` WAV targeting `-14.0 LUFS` integrated loudness and verifying `true_peak_dbtp <= -1.0` (`clipping_detected: false`).

## 3. Constraints & Non-Negotiable Rules
1. Narration must remain the primary audio element.
2. Use sound effects to reinforce actions and punchlines.
3. Use ambience to establish location.
4. Avoid music that competes with dialogue.
5. Use silence intentionally.
6. Avoid repetitive stock sound effects.
7. Synchronize sound effects with visual events.
8. Check clipping and audio peaks.

## 4. Input Schema
Requires approved `voice_direction.json`, `storyboard.json`, `scene_bundle.json`, and `config/production.config.json`.

## 5. Output Schema (`audio_manifest.json`)
Must validate against `schemas/audio_manifest.schema.json` and include:
- `tracks` (`narration_stem`, `music_stem`, `ambience_stem`, `sfx_stem`, `final_mix`)
- `cue_sheet` (`[{ cue_id, track, scene_id, asset_ref, start_sec, end_sec, start_frame, gain_db, ducking_applied }]`)
- `mix_spec` (`sample_rate_hz`, `integrated_lufs`, `true_peak_dbtp`, `narration_to_music_ratio_db`)
- `quality_gate` (`{ passed, clipping_detected, notes }`)

## 6. Concrete Example (`audio_manifest.json` excerpt)
```json
{
  "metadata": { "episode_id": "ep_001_1904_marathon", "skill_id": "10-sound-designer", "version": "1.0.0" },
  "tracks": {
    "narration_stem": "audio/stems/narration_stem.wav",
    "music_stem": "audio/stems/music_stem.wav",
    "ambience_stem": "audio/stems/ambience_stem.wav",
    "sfx_stem": "audio/stems/sfx_stem.wav",
    "final_mix": "audio/final_mix.wav"
  },
  "cue_sheet": [
    {
      "cue_id": "cue_amb_01",
      "track": "ambience_stem",
      "scene_id": "sc_01",
      "asset_ref": "sfx_lib/dry_summer_wind_loop.wav",
      "start_sec": 0.0,
      "end_sec": 16.0,
      "start_frame": 0,
      "gain_db": -26.0,
      "ducking_applied": false
    },
    {
      "cue_id": "cue_sfx_01",
      "track": "sfx_stem",
      "scene_id": "sc_01",
      "asset_ref": "sfx_lib/glass_thermometer_pop.wav",
      "start_sec": 6.4,
      "end_sec": 7.1,
      "start_frame": 192,
      "gain_db": -6.0,
      "ducking_applied": false
    },
    {
      "cue_id": "cue_mus_01",
      "track": "music_stem",
      "scene_id": "sc_01",
      "asset_ref": "music_lib/wry_marimba_march.wav",
      "start_sec": 0.0,
      "end_sec": 15.2,
      "start_frame": 0,
      "gain_db": -18.0,
      "ducking_applied": true
    }
  ],
  "mix_spec": {
    "sample_rate_hz": 48000,
    "integrated_lufs": -14.1,
    "true_peak_dbtp": -1.4,
    "narration_to_music_ratio_db": 14.5
  },
  "quality_gate": {
    "passed": true,
    "clipping_detected": false,
    "notes": "Integrated loudness -14.1 LUFS, true peak -1.4 dBTP; SFX synchronized to frame 192 glass shatter."
  }
}
```

## 7. Acceptance Criteria & Quality Gate
- **Quality Gate:** Narration is intelligible and all audio is synchronized (`quality_gate.passed === true && clipping_detected === false`).
- **Pass Criteria:** Valid JSON; `48 kHz` stems and master WAV; integrated loudness within `-14.0 ± 1.0 LUFS`; true peak `≤ -1.0 dBTP`; SFX frame-aligned with `scene_bundle.json`.
- **On Failure:** Re-balance music ducking, fix peak clipping, or re-align late SFX cues before passing to `11-video-compositor`.
