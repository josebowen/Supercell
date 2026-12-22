# Supercell

A 3D storm warning demo that runs as a coach or as an exam. Three storms are on the radar. The player finds the one that is rotating, measures it, draws a 30 minute tornado warning, then flies in and sees which towns were covered.

**Live:** https://josebowen.github.io/Supercell/

Built with AI (Claude Opus 5.6, Anthropic) for José Antonio Bowen, [weteachwithai.com](https://weteachwithai.com/vibe-coding/), as a workshop demo. An invented county and invented storms. **Never use it for real weather.**

- **Coach:** a first guess on the rain picture, three storms to sort by their wind, two pins to measure rotation, a warning to draw, the storm, and a debrief. Hints only on request. The same storm can be run again with no tornado.
- **Exam:** a version from a five-character code, a clock, one attempt, four parts, 20 points, and an instructor's report with a map of the student's warning and three oral questions. The score rests on the evidence the student had, not on whether a tornado formed.

**Not a secure exam.** The model and the scoring run in the browser.

## What is real, computed and simplified
See `data/sources-verified.md` and the About panel. The point values and the size limits for the warning were chosen for this demo. No meteorologist has reviewed them.

## How it is made
No 3D models, images or recordings were downloaded. The page makes no outside requests.

- `src/model.js`: storms, wind and rain fields, the radar scan (720 beams, a gate every 0.25 km), versions and answer keys, all computed.
- `src/sky.js`: ray-marched volumetric clouds, rain, funnel and dust. `src/scene.js`: land, radar overlay, towns, cameras.
- `src/main.js`: screens. `src/content.js`: teaching text and links. `src/effort.js`: rough effort report, not scored.
- Build: `npm install && node build.mjs`
- Tests: `node test/model.test.mjs 60`, then `node test/play.mjs 1600 900 desk coach` and `... desk exam` (needs Chrome)

Typeface: Overpass, SIL Open Font License.
