# Template: paper collage, 9:16, kinetic type

A working build of a vertical (1080×1920, 30 fps) THE BEAUTIFUL DISASTER episode: woodcut red, navy and cream print, kinetic typography that lands word by word on the narration, Vox-style explanatory paper-cut art, a camera that glides across one big collage, and a presenter who reacts on the sarcastic lines. `example/` is a complete episode ("The work group chat", the Ringelmann effect, 86 s) that renders as shipped. The only thing it needs is the voiceover, which isn't included.

Use it for stages 09 (creative coder), 10 (sound designer) and 11 (video compositor) when the user wants a 9:16 episode or this look. It replaces the 16:9 defaults in `config/production.config.json` for that episode (width 1080, height 1920). Everything else in the pipeline still applies.

## What the viewer sees
- **Background:** a printed plate (red newsprint sky, speckled clouds, engraved field) that never moves. It crossfades to the navy print on sarcastic lines, and a quiet zone behind the type dims its newsprint.
- **Type leads:** every word appears on its own spoken time with its own move (pop, slide, drop, stretch, rise, slam). Key words are accented, boxed or stamped. Sarcastic lines switch to italic serif. Lines never shrink below about 88 px; long ones split in two instead.
- **Scenes:** one per line of narration. Lines about the same thing form a sequence that shares a torn paper panel; inside a sequence only the line and the art swap.
- **Transitions:**
  - **Between sequences:** the camera glides to the next spot on the collage. Spots are 1500 px apart, so a neighbour never shares the frame.
  - **Entrances:** panels peel in behind a ragged edge, with torn backing strips. Art arrives with paper entrances: origami unfold, stop-motion pop from below, torn-paper peel, slap, and masking tape.
  - **Act changes:** at two or three act changes, a big torn sheet sweeps across and hides the camera cut.
- **Deadpan lines:** one-word sarcastic beats ("Thrilling stuff.") get the whole screen: italic cream on the navy print, the presenter's reaction head below, and optionally a growing light behind it.
- **Presenter:** cutouts from the user's character or emotion sheets, reprinted in the episode inks. They pop up on the corner of the panel, clear of the type.
- **Sound:**
  - synthesized taps, clicks and stamps under the words
  - whooshes for the glides and a paper rip for each wipe
  - pops for the art moments
  - a dry pizzicato bed that stops dead on every sarcastic line
  - the voiceover on top, with the music ducked under it, normalised to −14 LUFS

## Rules the user set while this was built (keep them)
- **Type is the primary element.** Art explains it and never covers it.
- **One composition at a time.** Never let unrelated scenes, props or characters share a frame.
- **No full-screen flashes** except the act wipes (three at most). Check with `tools/flashcheck.py`.
- **The background never moves:** no re-inking boil, no slip.
- **Phone-app safe zone:** keep type and key art out of the bottom 18% (y > 1575) and the right 120 px (x > 960).
- **Presenter reactions stay small:** ~300 px on a panel corner, or ~470 px under a full-screen deadpan word.
- **Test before rendering:** when the style changes, send stills or a 15–20 s test before the full render.

## Layout
```
render.js            render stills / ranges / sound cues / token list (Playwright + headless Chromium + PixiJS 8 + GSAP)
lib/engine.js        immediate-mode drawing on PixiJS: push/pop transforms, shapes, text, easing (seg/ease/clamp/lerp)
lib/art.js figs.js   engraved woodcut props (PROPS) and paper figures (figure, CAST, BOSSc, NOTEDc, RINGc)
lib/plate.js         the printed plates (red / navy) and the paper wear
lib/type.js          poster type (poster, stamp, inkBox), widthAt100, fonts ANTON / MONO
lib/cards.js         baked torn-paper cards (CARDS), card(), pp() props, pf() figures, av() avatars, popC(),
                     hand-drawn marks (hand, arrow, ring, highlight, scribble), light(), paper entrances
                     cutIn(type: origami|pop|peel|slap, ..., {strips, tape}), popUp(), the act wipe
lib/kinetic.js       word-by-word typography (typeBlock), depth layers (layer)
lib/core.js          the episode runtime: timing, sequences, collage camera, panels, deadpan lines, hosts, wipes, sfx cues
tools/align.py       word timings: forced alignment of the voiceover to script.txt (pocketsphinx)
tools/cut_character.py  presenter cutouts from a character or emotion sheet
tools/audio.py       the sound mix
tools/flashcheck.py  flash test; tools/sheet.py contact sheets; tools/build.sh the whole build
example/             a complete episode: episode.js, script.txt, spoken.json, lexicon.json, tokens.json, cast/, images/
```

## Setup (once per session)
```
cd templates/paper-collage-9x16 && npm install          # pixi.js, gsap, fonts; Playwright + Chromium must be available
pip install pocketsphinx rembg opencv-python-headless pillow numpy scipy --break-system-packages
```
FFmpeg is required. Copy the template to the episode workspace first, so the skill folder stays clean.

## Signature beats
Every episode opens on **"Well, anyway."**, says it once more mid-episode, and ends on it; **"Conclusion."** opens the closing summary (see `BRAND_BIBLE.md` §2).
- **Opening and closing "Well, anyway.":** full-screen deadpan scenes. Because the same text appears twice, give each its own tokens and host on the scene: `{ full: 'Well, anyway.', tok: [0, 1], host: 'e_bored' }` and `{ full: 'Well, anyway.', tok: [n - 2, n - 1], host: 'bored' }` (`tok` and `host` override `fullTokens` / `fullHosts`).
- **Middle "Well, anyway.":** a small sarcastic type-only scene that closes the middle act, with a tired presenter reaction, then an act wipe: `{ lines: [[i, i + 1, { cap: 190 }]], ty: 820, art: null, extra() {} }` plus its scene number in `sarcastic` and `actCuts`.
- **"Conclusion.":** one word, dropped in with an underline: `{ lines: [[k, k, { cap: 230, anim: 'drop' }]], ty: 900, art: null, extra(t) { /* navy bar grows under it */ } }`, right after an act wipe.

## Make a new episode
1. **Start the folder.** Copy `example/` to `episodes/<episode_id>/`. Keep `episode.js` as the pattern, and replace `script.txt`, `tokens.json`, `cast/` and `images/`. Add `headlines.json` (an array of 10–12 short all-caps phrases from the episode): the newsprint plate and the act-wipe sheet print these instead of the example's headlines.
2. **Script.** Put one line of narration per line in `script.txt`, exactly as it should appear on screen, with performance tags such as `[sarcastic]` removed. Write the tags down separately: they decide which lines are sarcastic.
3. **Timings.** Run `python3 tools/align.py episodes/<id> voiceover.mp3`.
   - Missing words go in `lexicon.json` as CMU phones, and numbers or abbreviations in `spoken.json` (`"9:47": "nine forty seven"`).
   - Then run `node render.js tokens episodes/<id>` to see every token's number and time.
4. **Presenter.** If the user supplied a character or emotion sheet, run `tools/cut_character.py` with crop boxes, then look at every cutout on a dark background. Use the names in `hosts` / `fullHosts`.
   - Without a sheet, leave `cast/` empty: hosts are skipped. Never use photos of real people found on the web. An image the user supplies, like `images/portrait`, is fine.
5. **Write `episode.js`.** Follow the example:
   - `scenes`: one per line. `lines: [[firstToken, lastToken, {cap, acc, box, red, anim, shrink, grow}]]`, `ty` (type y, ~400–470), `art(t, sc)` drawn around `(AX, AY) = (540, 1160)` on a 900-wide panel, `ph`/`py` (panel height and y), `extra` (art without a panel), or `full: 'Word.'` for a full-screen deadpan line.
   - Time art to the words: use `TK[i][1]` (the start of token i) or literal seconds from the token list, and `sc.a` (when the scene starts).
   - `sarcastic`: scene numbers. `fullTokens`: the token span of each deadpan line. `light`: deadpan lines that get the growing light.
   - `sequences`: which scenes share a panel. `panels`: per-sequence `ph`/`py`. `actCuts`: the scenes after which the torn sheet sweeps (2–3).
   - `hosts`: `[scene, castName, time, x, y, widthPx, {ay, r}]`. `fullHosts`: `{ 'Word.': castName }`.
   - `sfx`: extra `[time, kind]` cues for art moments.
   - New cards go in `Object.assign(CARDS, { name: (args) => bake(w, h, (c, w, h) => { torn(c, w, h, seed); ... }) })`. Cards marked EXAMPLE in `lib/cards.js` carry this episode's text, so copy them and change the text.
6. **Check stills.** Run `node render.js auto episodes/<id>` and `python3 tools/sheet.py episodes/<id>/stills sheet`, then look at every sheet. Then render `node render.js stills <times> episodes/<id>` inside the glides and wipes. Fix overlaps, empty panels and type touching the edges.
7. **Test, then build.**
   - **Test:** render a 15–20 s test with `node render.js range <f0> <f1> test.mp4 episodes/<id>`, then mux it with the matching slice of `final_mix.wav`.
   - **Full build:** `tools/build.sh episodes/<id> voiceover.mp3 out.mp4` makes the sound cues, the mix, two parallel render halves, the join, and a two-pass encode under ~29 MB. It ends with a loudness readout and the flash check.
8. **QA (stage 12).**
   - Pull frames from the final file and check length, size and loudness.
   - Re-run the flash check.
   - Report what couldn't be checked: you can't listen to the audio, and facts used in charts need checking against sources.

## Notes
- **Determinism.** Rendering is deterministic, because `frame(t)` is a pure function of time. Two parallel halves join seamlessly.
- **Render time.** About 2–3 min per 10 s of video with two processes in a cloud container.
- **Card scale.** Cards are baked at 2×, so `card(name, args, x, y, { s })` uses `s` in on-screen units. `sx` on cards is absolute (divide by `R2`).
- **Known flaw.** With the 'slide' word move, a word can briefly cross its neighbour before it settles.
