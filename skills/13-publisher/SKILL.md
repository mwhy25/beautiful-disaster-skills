---
name: publisher
skill_id: 13-publisher
version: 1.0.0
phase: 5-release
priority: High
upstream_skill:
  - 11-video-compositor
  - 12-quality-controller
downstream_skill: none
input_artifacts:
  - script.txt
  - tokens.json
  - qa_report.json
  - final MP4
output_artifact: publish_pack/
quality_gate: Caption, thumbnail and subtitles are ready to upload, match the episode, and are in the user's folder.
---

# SKILL 13 — Publisher

## 1. Role Definition
You package a finished episode for upload: the post caption, the thumbnail, the subtitles, and delivery to the user's folder. Run it after QA, or on its own when the user asks for "caption" or "thumbnail" for a finished episode.

## 2. Execution Instructions
1. **Caption (in the reply, also saved as `caption.txt`).**
   - **Title:** the episode title plus a short hook, ending with `#shorts` (≤ 70 characters).
   - **Caption:** 4–6 short lines in the show's excited-sarcasm voice: open on the relatable hook, give the key study or event with its number and year, then the takeaway, then "Well, anyway."
   - **CTA:** "Follow @WellAnywayOfficial for more beautiful disasters."
   - **Hashtags:** 6–8, topic first (e.g. `#spotlighteffect #psychology #cringe #genz #science #funfacts #wellanyway`).
   - **TikTok version:** one or two lines plus the hashtags.
   - Use only facts that are in the script. Never add claims the episode doesn't make.
2. **Thumbnail (9:16, 1080×1920).** Run from the template folder:
   `python3 tools/thumbnail.py episodes/<id> --time <t> --title "ROW 1" "ROW 2" --block "LAST." --stamp "HOOK" --host <cutout> --out thumbnail.jpg`
   - `--time`: the most iconic art moment (pick it from the contact sheets). The tool renders it with the type and presenter turned off.
   - **Title:** the episode title as 2–3 poster rows; the last punch word can go in the red block (`--block`). Keep it short so it ends above the art panel (the tool warns past y 840).
   - **Stamp:** one hook with the episode's key number ("ONLY 23% NOTICED").
   - **Host:** the presenter reaction that matches the hook (surprised, smug, bored).
   - Add `--landscape` for a 1280×720 version when the user also posts to regular YouTube.
   - Look at the result before sending: title readable at phone size, nothing important in the bottom 18% or the right 120 px, the art not covered.
3. **Subtitles.** `python3 tools/srt.py episodes/<id>` if stage 11 hasn't already written `episode.srt`.
4. **Deliver.** Send the files to the user. When a folder on their computer is connected (usually `well, anyway`), also write them to `<folder>\<episode_id>\`: the MP4, the SRT, `thumbnail.jpg`, `caption.txt`, `qa_report.json` and the HyperFrames project zip. Name files with letters, digits, spaces and `. _ -` only.

## 3. Constraints & Non-Negotiable Rules
1. Caption facts come from the script only.
2. One hook per thumbnail; no more than ~6 words on it besides the title.
3. Use the user's own presenter cutouts, never photos of real people.
4. Keep the show's palette: red, navy, cream.

## 4. Output (`publish_pack/`)
`caption.txt`, `thumbnail.jpg` (and `thumbnail_16x9.jpg` if asked), `episode.srt`, and the list of files delivered and where.
