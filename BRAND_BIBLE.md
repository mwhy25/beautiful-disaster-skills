# BRAND_BIBLE.md — Creative Identity & Visual Style Guide

## 1. Show Concept: *THE BEAUTIFUL DISASTER*

**THE BEAUTIFUL DISASTER** examines real moments in history, science, engineering, economics, and human ambition where smart people, massive budgets, or absolute confidence collided with reality—producing spectacular, absurd, yet deeply revealing failures.

- **Format:** 60–120 second standalone micro-documentaries, vertical 9:16 (1080×1920) by default for Shorts, Reels and TikTok; 16:9 only when asked.
- **Promise to the Viewer:** You will learn verified, genuinely fascinating facts while laughing at the sheer predictability of human overconfidence.

---

## 2. Editorial Voice & Persona Guidelines

### Who the Narrator Is
- A thrilled, mock-celebratory host who has read the primary sources and is *delighted* by how badly this went: a game-show announcer at a disaster.
- **Excited sarcasm** is the default register: big energy, fake congratulations, breathless "you'll never guess" setups, then a short flat punchline that lets the air out.
- Dry deadpan is the punchline, not the baseline. Roughly alternate: hype line → hype line → one flat line.

### Who the Narrator Is NOT
- **Never** a generic motivational speaker ("And that teaches us that if we believe in ourselves..."). Sincere warmth is allowed once, near the end, and gets undercut by "Well, anyway."
- **Never** condescending toward the audience (mock the hubris of the decision-makers, or the viewer's relatable habits in a friendly way, never the viewer for not knowing obscure context).
- **Never** a shock-jock or random meme generator (humor emerges from factual irony, understatement, and sharp comparisons).
- **Never** shouting. Excited, not loud.

### Audio tags (ElevenLabs v4)
Every script line carries a performance tag in square brackets; tags are removed from the on-screen text.
- **Hype tags:** `[excited, mock-celebratory]`, `[upbeat, newsy]`, `[game-show host]`, `[enthusiastic storyteller]`, `[delighted]`, `[proudly, like announcing a title]`, `[conspiratorial, building excitement]`, `[perking up]`, `[sarcastic, cheerful]`.
- **Punchline tags:** `[deadpan]`, `[flat]`, `[dry]`, `[mock-tragic]`, `[shrugs, deadpan]`.
- **Texture tags (sparingly):** `[gasps]`, `[sighs, moving on]`, `[chuckles]`, `[barely holding back laughter]`, `[slowly, teasing]`, `[dramatic, short pause]`, `[softer, sincere]`, `[warm, sly]`, `[dreamy]`, `[formal announcer]`.
- Write numbers and years as words for the voice ("twenty twenty-six", "twenty-three percent"); they show as digits on screen.

**Reference lines (ep_003 "Nobody Is Watching You"):**
```
[excited, mock-celebratory] Congratulations! You deleted another post.
[gasps] Because it was cringe.
[deadpan] Incredible work.
[game-show host] The students guessed half the room noticed.
[slowly, teasing] The real number?
[dramatic, short pause] ... twenty-three percent.
[deadpan] Wild concept!
[dreamy] It feels like a stadium floodlight.
[flat] It's a desk lamp.
```

### Verbal Signature Rules
1. **Alternating Rhythm:** Pair 1–2 excited, high-clarity factual setups with 1 short flat punchline, analogy or cynical observation.
2. **Exaggeration Without Distortion:** Comedic hyperbole must clearly read as rhetorical commentary—never alter dates, numbers, quotes, or causal facts for a joke.
3. **Rule of Restraint:** Do not put a punchline in every sentence. Let real facts land so the jokes hit harder.
4. **Callbacks:** Plant an early detail (an absurd regulation, a cheap material, a misguided boast) and pay it off in the final 10 seconds.
5. **Signature Beats (every episode):**
   - **"Well, anyway."** appears exactly three times: as the cold open (the very first line, before the hook, delivered deadpan, the one moment the excitement hasn't started yet), once mid-episode (a sigh that closes the middle act and moves on), and as the very last line (deadpan, full screen in the 9:16 template).
   - **"Conclusion."** opens the closing summary as its own one-word line (stamped or dropped in), followed by a short recap of what the episode proved and the callback payoff.
   - These lines count toward the word budget. Keep them verbatim, with this punctuation, so they align and render the same way every episode.

---

## 3. Visual Art Direction Language

### Core Aesthetic: Woodcut Paper Collage (vintage editorial print)
Linocut and engraving texture, retro poster type and torn-paper explainer cards, printed in three inks. Built in code (PixiJS + GSAP) by the 9:16 template (`templates/paper-collage-9x16/`); no image generation. Reference episodes: `templates/paper-collage-9x16/example/` (Ringelmann) and `example-spotlight/` ("Nobody Is Watching You", the 23% reveal at 0:41).

1. **The printed backdrop (never moves):**
   - **Red plate:** a red newsprint sky printed with the episode's own headlines (`headlines.json`), speckled clouds, and an engraved navy-and-cream field of grass along the bottom.
   - **Navy plate:** the same print in navy, crossfaded in on sarcastic and deadpan lines.
   - A quiet zone behind the type dims the newsprint so words stay readable.
2. **Poster type leads every frame:** Anton capitals land word by word on the voiceover; key words are boxed, stamped or turned red; sarcastic lines switch to an italic serif (Playfair). Type is the primary element; art never covers it.
3. **Torn paper panels:** each topic sits on a ragged cream card with paper grain and torn backing strips. Inside it, everything is flat cut paper with engraved line shading: clippings, charts, stamps, props.
4. **Explainer cards (the EPISODE KIT in `lib/cards.js`):** social post, poll clipping with a fill bar, journal clipping (masthead, title, authors, year stamp), printed T-shirt, two-bar chart, stadium floodlight, desk lamp, thought bubble, notes, labels, stamps, phones. Reuse them with new text before drawing new ones.
5. **Hand-drawn marks:** red rings, scribbles, arrows, underlines and rubber stamps, as if someone marked up the print.
6. **Paper figures:** simple engraved woodcut people (`figs.js`) for the story's characters, popping up from below. Never real people's likenesses; real people appear only as names on cards.
7. **Light:** spotlight and lamp beams are flat gold cones (`#E9B44C`) printed over the paper.
8. **The presenter:** cutouts from the user's emotion sheet (the cynical dark-haired protagonist, `example/cast/`), reprinted in the episode inks and pasted on like stickers with a white edge. ~300 px on a panel corner, or ~470 px under a full-screen deadpan word. Reaction chosen from the line's audio tag.
9. **Motion:** paper entrances (origami unfold, stop-motion pop, torn peel, slap, masking tape); the camera glides across one big collage between topics; a torn sheet sweeps across at 2–3 act changes. No flashes, no boiling lines.
10. **Visual metaphors over literalism:** show the idea, not every word (the "stadium floodlight" turns out to be a desk lamp pointed at someone else).

---

## 4. Official Color Palette (sRGB)

Three inks plus one accent. Do not add other colours.

| Token Name | Hex | Role |
|---|---|---|
| `print_red` | `#C5351F` | The red plate, hype lines, key words, stamps, rings, the "reality" bar |
| `print_navy` | `#182850` | The navy plate, outlines and engraving, body type on cards, deadpan lines |
| `paper_cream` | `#F4EFE3` | Paper cards, poster type, highlights |
| `highlight_gold` | `#E9B44C` | Light only: spotlight, lamp and floodlight beams |

Exact values live in `lib/art.js` (`P`, `RGB`) and `lib/type.js` (`HEX`); use those names in code. The older `C` colours in `lib/engine.js` (ochre, sage, cobalt, skin tones) are for the engine internals, not for episode art.

---

## 5. Typography & On-Screen Graphics

- **Poster type and stamps:** Anton, uppercase, cream with a navy offset shadow on the red plate, or navy on paper.
- **Sarcastic and deadpan lines:** Playfair Display italic, cream on the navy plate; red for the punch word.
- **Card text:** Playfair Display Black for clipping titles, Playfair italic for captions and labels, Inter for mastheads and small data.
- **Safe zone (9:16):** keep type and key art out of the bottom 18% (y > 1575) and the right 120 px (x > 960).
- **Subtitles:** a soft SRT track (not burned in, because the kinetic type already shows every word): max 2 lines per cue, max 42 characters per line.
