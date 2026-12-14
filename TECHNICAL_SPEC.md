# TECHNICAL_SPEC.md — Centralized Technical Specifications

All 12 skills must read their technical parameters from `config/production.config.json`. Individual skills are **prohibited** from overriding resolution, frame rate, codecs, color space, or engine libraries.

---

## 1. Master Technical Parameters

| Setting | Default Value | Enforcement Notes |
|---|---|---|
| **Primary format** | `9:16` | Vertical for Shorts, Reels, TikTok; `16:9` only when asked |
| **Resolution** | `1080 × 1920` | (`width: 1080`, `height: 1920`), origin `(0,0)` at top-left; 16:9 is `1920 × 1080` |
| **Frame rate** | `30 FPS` | Constant frame rate (`CFR`), `1 frame = 33.333 ms` |
| **Duration** | `60–120 seconds` | `1,800` to `3,600` total frames per episode |
| **Video codec** | `H.264` | `libx264`, `yuv420p`, `CRF 18`, `-preset slow`, `-movflags +faststart` |
| **Audio** | `AAC` | `48 kHz`, `192 kbps`, stereo, integrated loudness `-14.0 LUFS` (`±1.0 LU`), true peak `≤ -1.0 dBTP` |
| **Artwork** | `SVG + PNG` | Vector characters/props/UI in clean `SVG`; raster textures/complex backgrounds in alpha `PNG` |
| **Scene data** | `JSON` | Declarative timeline, transform, camera, and cue graphs |
| **Renderer** | `PixiJS` | WebGL/Canvas 2D deterministic stage renderer (`v8+`) |
| **Animation** | `GSAP` | Timeline-driven tweening (`gsap.timeline({ paused: true })`) scrubbed deterministically by frame clock |
| **Video render** | `HyperFrames` | Deterministic HTML-to-video (headless Chrome + FFmpeg) driving the paused GSAP timeline; `tools/hf_build.js`; delivery at `--video-bitrate 2400k` (~29 MB / 90 s) |
| **Encoding** | `FFmpeg` | Deterministic image-sequence + audio stem muxing and subtitle burn-in/stream embedding |
| **Subtitle** | `SRT` | UTF-8 SubRip (`.srt`), max 2 lines per cue, max 42 characters per line |
| **Working color space** | `sRGB` | Consistent sRGB hex values across SVG, PNG, PixiJS canvas, and FFmpeg output |

---

## 2. Deterministic Rendering Architecture (PixiJS + GSAP + FFmpeg)

To guarantee bit-identical reproducibility (`Skill 09` & `Skill 11`):

1. **No Wall-Clock Dependence:** `requestAnimationFrame`, `Date.now()`, `performance.now()`, and unseeded `Math.random()` are strictly forbidden inside scene rendering code.
2. **Master Frame Clock:** The root GSAP timeline is created paused (`const master = gsap.timeline({ paused: true })`). For each frame `f` from `0` to `totalFrames - 1`:
   - Set `t = f / 30`.
   - Advance `master.seek(t, false)`.
   - Call `app.renderer.render(app.stage)`.
   - Capture raw RGBA/PNG frame buffer `frame_${String(f).padStart(5, '0')}.png`.
3. **Reference FFmpeg Assembly Command:**
   ```bash
   ffmpeg -y \
     -framerate 30 -i frames/frame_%05d.png \
     -i audio/final_mix.wav \
     -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
     -colorspace bt709 -color_primaries bt709 -color_trc iec61966-2-1 \
     -c:a aac -b:a 192k -ar 48000 \
     -movflags +faststart \
     output/episode_master.mp4
   ```

---

## 3. Coordinate System & Safe Margins

- **Stage Dimensions:** `0 <= x <= 1920`, `0 <= y <= 1080`.
- **Action Safe Zone (90%):** `x: [96, 1824]`, `y: [54, 1026]`.
- **Title & Subtitle Safe Zone (80%):** `x: [192, 1728]`, `y: [108, 972]`.
- **Lower-Third Subtitle Reservation:** Keep primary character faces and critical visual gags above `y = 900px` whenever dialogue is active.
