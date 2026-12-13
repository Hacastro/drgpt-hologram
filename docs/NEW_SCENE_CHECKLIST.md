# New scene checklist (DR GPT Hologram)

Use this for every new model so it matches the rocket's standard.

1. **Depth first.** Parts spread from front to back. Flat objects look like cardboard.
2. **Honest label.** The HUD label says what it is and ends with "illustration, not to scale" for medical and science models. No brand names or logos of other companies. No medical claims.
3. **Motion.** Gentle motion or a sequence. If it has a sequence, set `userData.loopSecs` so the stage loop shows the whole thing, and give it `restart`/`togglePause` if people will want to replay it.
4. **Phones.** Keep it light: under about 200k triangles, and reduce particles when `navigator.hardwareConcurrency <= 4`.
5. **ES5 only.** `var` and `function`, no arrow functions, `let`, `const` or template strings. Check: `node -e "require('acorn').parse(src,{ecmaVersion:5})"`.
6. **Menu rank.** Add it to `pickModel`, the menu in `SHELL`, `STRIP` (best first in its group), the opening-scene whitelist and `SCENE_NAMES` for sharing. Decide its place in `LOOP`.
7. **Thumbnail.** 160 x 160 JPG in `thumbs/<scene>.jpg`.
8. **Test.** `python3 tools/smoke_test.py` must print `errors: none`.
9. **Videos.** `python3 tools/render_videos.py <scene> <seconds> "<footer line>"`, then add the three clips to the video gallery.
10. **Release.** Commit, push, then point the one script tag on the Webflow page at the new commit and publish.
11. **Tell people.** Update the Labs card, the hologram blog post scene list and the Grok captions.
