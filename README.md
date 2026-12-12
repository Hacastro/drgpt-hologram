# DR GPT™ Hologram

An eye-tracked 3D viewer for phones, foldables and laptops. A beating heart, a DNA helix, a molecule or your own STL model stands in a box behind the screen, or in the crease of a folded phone. The view shifts as your eye moves.

Live: https://hacastro.github.io/drgpt-hologram/
Version 1 (flat screen only): https://hacastro.github.io/drgpt-hologram/v1.html

## How to use

1. Open the link in Safari or Chrome.
2. Pick **Flat screen** (phone standing up, tablet, laptop) or **Folded like a laptop** (foldable phone, fold running left to right).
3. Tap **Start eye tracking** and allow the camera. Sit centered, about an arm's length away.
4. Close one eye and lean slowly side to side.
5. In **Settings**, tap **Match a bank card** and size the outline to a real card. In fold mode, set **Fold opening** to the angle you see from the side.

Keys on a laptop: 1, 2, 3 switch models, F toggles fold mode, H hides the controls, Esc closes panels.

## What changed in v2

- Fold mode: each half of a folded screen gets its own off-axis view, and the model stands in the crease.
- Bank card calibrator for the true screen width.
- One Euro filter on the eye position for less jitter without lag, and an easy return to center when the face is lost.
- Redesigned start screen with a posture picker, clearer status and labels.

Eye tracking runs on the device with MediaPipe Face Mesh. Camera frames are never uploaded. Rendering uses three.js with generalized off-axis projection.

Demonstration only. Not a medical device.

© 2026 Harvey Castro, MD, MBA. All rights reserved.
https://www.harveycastromd.com · /HarveyCastroMD
