# example-spotlight: "Nobody Is Watching You" (ep_003, 93 s, excited sarcasm)

The reference episode for the excited-sarcasm voice and the explainer cards in `lib/cards.js` (EPISODE KIT).
- `script_tagged.txt`: the user's script with ElevenLabs v4 audio tags, exactly as recorded.
- `script.txt`: the same words with the tags removed and numbers as digits (`spoken.json` maps them back).
- `episode.js`: 42 scenes, one per line. Shows the tag-to-look mapping (sarcastic list, full-screen deadpan lines),
  host reactions matched to tags, three act wipes, and every kit card in use.
- No opening "Well, anyway.": the user's script didn't have one, and their wording is final.
- The voiceover isn't included. Facts on screen (2026 Yahoo/YouGov poll; Gilovich, Medvec & Savitsky 2000; Boothby et al. 2018)
  were not checked against sources for this episode.
Copy it to `episodes/<id>/`, copy `../example/cast/` into it (the same presenter cutouts from the user's emotion sheet), add `voiceover.mp3`, and follow TEMPLATE.md from step 3.
