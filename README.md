# DR GPT™ Hologram

An eye-tracked 3D viewer for phones, foldables and laptops. A beating heart, a DNA helix, a molecule or your own STL model stands in a box behind the screen, or in the crease of a folded phone. The view shifts as your eye moves.

Live: https://www.harveycastromd.com/tools/hologram (this github.io address now forwards there)
Archived builds: https://hacastro.github.io/drgpt-hologram/v3.html, https://hacastro.github.io/drgpt-hologram/v2.html and https://hacastro.github.io/drgpt-hologram/v1.html

## How to use

1. Open the link in Safari or Chrome.
2. Pick **Flat screen** (phone standing up, tablet, laptop) or **Folded like a laptop** (foldable phone, fold running left to right).
3. Tap **Start eye tracking** and allow the camera. Sit centered, about an arm's length away.
4. Keep moving: close one eye and lean slowly side to side. The 3D only appears while your view changes.
5. In **Settings**, tap **Match a bank card** and size the outline to a real card. In fold mode, set **Fold opening** to the angle you see from the side.

Keys on a laptop: 1 heart, 2 DR GPT™ logo, 3 Harvey portrait, 4 DNA, 5 molecule, F toggles fold mode, H hides the controls, Esc closes panels.

## Files

- `app.js` is the app code loaded by the page on harveycastromd.com, served through jsDelivr pinned to a commit.
- `index.html` forwards to the page on harveycastromd.com.
- `v1.html`, `v2.html`, `v3.html` are archived standalone builds.

## What changed in v4.0

- The app builds its own screen. The Webflow page only needs the three.js scripts and app.js, so an update is one commit and one changed script line.
- The start card sits low and see-through, so the rocket is already flying behind it.
- Tilt mode: choose "Use tilt or touch instead" and tilt the phone to look around the scene.
- Scene strip: swipe through pictures of every scene, best first, plus a Record button.
- Record a 10-second clip of the scene and share or save it.
- Rocket controls: Launch again and Pause.
- Easy sharing: a Share button on screen opens one sheet with your phone's share menu, WhatsApp, Text, Email, X, LinkedIn, Facebook and Copy link. Links open on the scene you were watching (?scene=rocket). On a computer the sheet shows a QR code to open it on your phone.
- Bank card setup is optional.
- Opt-in analytics events (only when the site's analytics are allowed): scene picks, camera, touch or tilt, shares and recordings.
- Tools: tools/smoke_test.py, tools/render_videos.py, docs/NEW_SCENE_CHECKLIST.md.

## What changed in v3.10

- Lighter smoke (24 clouds instead of 46) on phones with 4 or fewer CPU cores or 3 GB or less memory, so the launch stays smooth.

## What changed in v3.9

- Booster catch: after stage separation the upper stage flies on, the booster flips, burns back toward the pad, turns upright, lights its engines for landing and the tower arms swing shut to catch it. The full flight lasts 26 seconds, and the stage loop now gives the rocket its whole flight.

## What changed in v3.8

- The rocket launch is the opening scene. The model menu now lists each group best first: Science and AI (rocket launch first), Meet Harvey (3D scan first), Medicine (hologram heart first). Stage loop starts with the rocket, then Harvey's 3D scan.
- Videos of the launch in 9:16, 4:5 and 16:9 in exports/video/.

## What changed in v3.7

- The rocket now launches: launch mount and tower with arms that swing open, ignition with billowing smoke lit by the flame, liftoff, hot staging with a flash, the booster flipping back and the upper stage flying on, then a reset. Brushed steel and hexagon heat tiles for a more real look.

## What changed in v3.6

- New model: a stainless steel two-stage heavy-lift rocket with grid fins, flaps, a heat shield and a live engine plume. Built in code, no brand marks. In the Science and AI group and in the stage loop.

## What changed in v3.5

- Move sign: when eye tracking starts, a track with a red dot follows your head. Lean left and right until both ends light up, then a small reminder stays on screen: keep moving to see it in 3D. Touch mode shows a drag hint until the first drag. Hidden in clean view.

## What changed in v3.4

- Keep-moving coach: if your head stays still for a few seconds while eye tracking, a short animated card asks you to lean side to side, then gets out of the way as soon as you move.
- Clearer start screen: the 3D only appears while your view changes, so the steps now say to keep moving.

## What changed in v3

- DR GPT™ logo plaque, made from the official logo file.
- Hologram portrait of Harvey Castro, MD, MBA (background removed, used with permission).
- Load a photo: any picture becomes a floating card.
- One model picker instead of a row of buttons, so the phone bar stays tidy.

## What changed in v2

- Fold mode: each half of a folded screen gets its own off-axis view, and the model stands in the crease.
- Bank card calibrator for the true screen width.
- One Euro filter on the eye position for less jitter without lag, and an easy return to center when the face is lost.
- Redesigned start screen with a posture picker, clearer status and labels.

Eye tracking runs on the device with MediaPipe Face Mesh. Camera frames are never uploaded. Rendering uses three.js with generalized off-axis projection.

Demonstration only. Not a medical device.

© 2026 Harvey Castro, MD, MBA. All rights reserved.
https://www.harveycastromd.com · /HarveyCastroMD

## v4.1 (2026-12-12)
- Visitors inside the LinkedIn, Facebook or Instagram app see a short note under the headline: the in-app browser often blocks the camera, use the menu to open in a browser, or copy the link. Tilt and touch becomes the first button for them.
- Desktop visitors see a "Best on a phone" QR under the headline.
- Share sheet now sits above the cookie bar.

## v4.2 (2026-12-12)
- New scene: Royal flush, the best hand in poker. Original card art drawn in code (hearts, A K Q J 10, DR GPT card back), deals face down, flips into a fanned hand at different depths, light sweep, ROYAL FLUSH label, chips on a felt table. 14-second loop. Second in the strip and the stage loop. Link: ?scene=poker
- v4.3: new scene "Poker hands ranked 1 to 10": all ten hands as a 3D ladder, best in front, a highlight walks down from royal flush to high card. Link: ?scene=hands
- v4.4: premium card faces for both poker scenes: serif corner indices both ends, drawn suit shapes, standard pip layouts, double-ended gold-framed court cards with crown and monogram, gilded edges, gold border on the DR GPT back.
- v4.5: on the hologram page the cookie choice shows at the top, so it no longer covers the start buttons, scene row or Share sheet.

## Living AI face (added Dec 2026)

The "AI face" scene uses Google's GNM Head model (https://github.com/google/GNM), Apache License 2.0, copyright Google.
It is the model's average face, not a real person. `gnm_head_holo_v3.glb` was exported from GNM Head v4 with expression morph targets
(happy, smile wide, surprise, winks, sad, pucker, squint, blink); the head and eyes turn toward the viewer's tracked eye.


## The AI face speaks (2026-12-21)

`face-voice.js` plays two cached recordings (English, Spanish) of an AI version of Harvey Castro's voice and moves the face's mouth from the recording's own letter timings. `tools_face/` holds the model builder and the track maker. The face is Google's GNM Head model (Apache 2.0), not a real person.


## AI Harvey (2026-12-21)

The `face` scene now shows `harvey_talking_v2.glb`: Harvey Castro's own likeness, made at his request from his 3D scan and photo, fitted to Google's GNM Head (Apache 2.0) so it can speak. Always label it as an AI version of him. Build steps are in `tools_face/harvey/`.


Eyes are on by default: `face-voice.js` asks for the camera when the page opens. Turning Eyes off, or declining, is remembered on that device (`localStorage` key `dg_eyes`).
