# BRAND_BIBLE.md — Creative Identity & Visual Style Guide

## 1. Show Concept: *THE BEAUTIFUL DISASTER*

**THE BEAUTIFUL DISASTER** examines real moments in history, science, engineering, economics, and human ambition where smart people, massive budgets, or absolute confidence collided with reality—producing spectacular, absurd, yet deeply revealing failures.

- **Format:** 60–120 second standalone micro-documentaries (16:9 widescreen).
- **Promise to the Viewer:** You will learn verified, genuinely fascinating facts while laughing at the sheer predictability of human overconfidence.

---

## 2. Editorial Voice & Persona Guidelines

### Who the Narrator Is
- A sharp, exhausted, well-read observer who has already read the primary sources and cannot believe this actually happened.
- Deadpan, conversational, dryly sarcastic, and allergic to corporate jargon or cheap hype.

### Who the Narrator Is NOT
- **Never** a generic motivational speaker ("And that teaches us that if we believe in ourselves...").
- **Never** condescending toward the audience (mock the hubris of historical decision-makers, never the viewer for not knowing obscure context).
- **Never** a shock-jock or random meme generator (humor emerges from factual irony, understatement, and sharp comparisons).

### Verbal Signature Rules
1. **Alternating Rhythm:** Pair 1–2 sentences of crisp, high-clarity factual setup with 1 dry, unexpected analogy or cynical observation.
2. **Exaggeration Without Distortion:** Comedic hyperbole must clearly read as rhetorical commentary—never alter dates, numbers, quotes, or causal facts for a joke.
3. **Rule of Restraint:** Do not put a punchline in every sentence. Let real facts land so the jokes hit harder.
4. **Callbacks:** Plant an early detail (an absurd regulation, a cheap material, a misguided boast) and pay it off in the final 10 seconds.
5. **Signature Beats (every episode):**
   - **"Well, anyway."** appears exactly three times: as the cold open (the very first line, before the hook, delivered deadpan as if the narrator is already tired of the topic), once mid-episode (a sigh that closes the middle act and moves on), and as the very last line (deadpan, full screen in the 9:16 template).
   - **"Conclusion."** opens the closing summary as its own one-word line (stamped or dropped in), followed by a short recap of what the episode proved and the callback payoff.
   - These lines count toward the word budget. Keep them verbatim, with this punctuation, so they align and render the same way every episode.

---

## 3. Visual Art Direction Language

### Core Aesthetic: Flat 2D Editorial Illustration
Inspired by mid-century editorial printmaking, modern animated explainers, and archival diagrams—built for **PixiJS + GSAP** modular animation.

1. **Characters (Simple & Iconic):**
   - Flat 2D geometric silhouettes with expressive eyes, eyebrows, mouths, and articulated limbs.
   - Readable at small scale; distinct posture and prop silhouettes per historical figure.
   - 2–3 tone shading max per character (base fill + 1 shadow plane).
2. **Environments (Rich & Atmospheric):**
   - Prefer detailed, layered backgrounds (foreground, midground, background, sky/backdrop) over overly complex character anatomy.
   - Architectural blueprints, maps, newspapers, gauges, and historical signage carry visual density.
3. **Linework & Surface Texture:**
   - Imperfect ink outlines (`#1C1B18`, `2px–4px` variable-weight organic stroke) rather than sterile CAD lines.
   - Global subtle warm paper grain overlay (`opacity: 0.06–0.10`, multiply/overlay blend) so pure code renders feel tactile.
4. **Dramatic Lighting & Mood:**
   - Use spotlight cones, vignette gradients, warm-to-cold color shifts, and cast shadows to signal tonal pivots (e.g., optimism in warm ochre → impending catastrophe in slate/vermilion).
5. **Visual Metaphors Over Literalism:**
   - Never illustrate every spoken word literally. If the narrator says *"the budget evaporated,"* show a stack of gold coins sublimating into steam while an accountant calmly sips coffee.

---

## 4. Official Color Palette (sRGB)

All episodes must use the core palette below (with at most 2 episode-specific accent colors approved in `art_bible.json`):

| Token Name | Hex | RGB | Role |
|---|---|---|---|
| `paper_cream` | `#F4EFE6` | `244, 239, 230` | Primary light background, paper stock, clean typography |
| `charcoal_ink` | `#1C1B18` | `28, 27, 24` | Outlines, dark backgrounds, primary body text |
| `slate_shadow` | `#2E323B` | `46, 50, 59` | Mid-dark environments, evening/disaster mood, cast shadows |
| `muted_ochre` | `#D49A42` | `212, 154, 66` | Historical warmth, hubris/optimism scenes, brass/gold props |
| `burnt_vermilion` | `#C84B31` | `200, 75, 49` | Danger, failure alerts, red stamps, catastrophic turning points |
| `sage_olive` | `#6B7F6E` | `107, 127, 110` | Landscapes, bureaucracy, muted secondary props |
| `dusty_cobalt` | `#3D5A80` | `61, 90, 128` | Blueprints, water/sky, analytical diagrams, cold contrast |
| `highlight_gold` | `#E9B44C` | `233, 180, 76` | Focal callouts, spotlight rims, key statistic badges |

---

## 5. Typography & On-Screen Graphics

- **Display / Title Cards & Stamps:** Condensed bold geometric sans-serif (e.g., *Oswald* / *Bebas Neue* / *Archivo Black*), uppercase, tight tracking, subtle distress mask.
- **Diagrams, Dates & Labels:** Clean grotesque sans-serif (e.g., *Inter* / *IBM Plex Sans*) or monospace (*IBM Plex Mono*) for telemetry, years, and counters.
- **Subtitles:** Sans-serif bold (`42px` at 1080p), `#F4EFE6` text over `#1C1B18` 75%-opacity pill box, bottom-center safe zone (`y = 940px–1020px`), max 2 lines, max 42 chars/line.
