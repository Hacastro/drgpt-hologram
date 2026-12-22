/* DR GPT Hologram v4.5. ES5. (c) 2026 Harvey Castro, MD, MBA. All rights reserved. */
(function () {
'use strict';
/* DR GPT Hologram v2. ES5 only. Original code for DR GPT Labs. */
var FM = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/';
var IPD = 6.3;          /* average adult interpupillary distance, cm */
var CAM_FOV = 60;       /* assumed horizontal field of view of the front camera, degrees */
var CARD_W = 8.56;      /* ISO ID-1 card width, cm */
var KEY = 'drgpt-holo-v2';
var isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

function $(id) { return document.getElementById(id); }
/* the app builds its own screen, so the Webflow page only needs the script tags */
var SHELL = "<div id=\"drgpt-hologram\">\n<canvas id=\"stage\" aria-label=\"3D hologram view\"></canvas>\n<div id=\"fold\"></div>\n<canvas id=\"cam\" width=\"120\" height=\"90\" aria-label=\"Camera preview with the tracked eye marked. Stays on this device.\"></canvas>\n<div id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n<div id=\"hud\" aria-live=\"polite\">\n  <span class=\"pill\"><span id=\"dot\"></span><b id=\"hMode\">Touch</b> <span id=\"hEye\"></span></span>\n  <span class=\"pill\" id=\"hModel\">Rocket launch and booster catch. 3D illustration, not to scale</span>\n</div>\n<div id=\"bar\" role=\"toolbar\" aria-label=\"Controls\">\n  <label class=\"pick\"><span class=\"vh\">Model</span>\n    <select id=\"mSel\" aria-label=\"Choose a model\">\n      <optgroup label=\"Science and AI\">\n        <option value=\"face\">AI Harvey Castro, MD, speaks (new)</option>\n        <option value=\"rocket\">Rocket launch and catch</option>\n        <option value=\"poker\">Royal flush, best poker hand (new)</option>\n        <option value=\"hands\">Poker hands ranked 1 to 10 (new)</option>\n        <option value=\"neural\">Neural network (AI)</option>\n        <option value=\"earth\">Earth and satellites</option>\n        <option value=\"dna\">DNA double helix</option>\n        <option value=\"atom\">Atom and orbits</option>\n        <option value=\"mol\">Molecule</option>\n      </optgroup>\n      <optgroup label=\"Meet Harvey\">\n        <option value=\"harvey\">Harvey Castro, MD (3D scan)</option>\n        <option value=\"body\">Harvey, full body scan</option>\n        <option value=\"portrait\">Harvey, photo relief</option>\n        <option value=\"logo\">DR GPT™ logo</option>\n      </optgroup>\n      <optgroup label=\"Medicine\">\n        <option value=\"holoheart\">Hologram heart</option>\n        <option value=\"virus\">Virus with spike proteins</option>\n        <option value=\"cells\">Red blood cells flowing</option>\n        <option value=\"heart\">Beating heart</option>\n        <option value=\"pills\">Medication capsules</option>\n      </optgroup>\n      <optgroup label=\"Your own\">\n        <option value=\"photo\">Load a photo…</option>\n        <option value=\"stl\">Load a 3D model (GLB, OBJ, STL)…</option>\n        <option value=\"custom\" hidden>Your file</option>\n      </optgroup>\n    </select>\n  </label>\n  <input id=\"file\" type=\"file\" accept=\".glb,.gltf,.obj,.stl\" hidden>\n  <input id=\"pfile\" type=\"file\" accept=\"image/*\" hidden>\n    <button id=\"bTrack\" class=\"primary\" aria-pressed=\"false\" title=\"Start or stop eye tracking\">Eyes</button>\n  <button id=\"bLayout\" class=\"wide\" aria-pressed=\"false\">Fold mode</button>\n  <button id=\"bSet\" aria-expanded=\"false\" aria-controls=\"set\">Settings</button>\n  <button id=\"bFull\" class=\"wide\">Full screen</button>\n  <button id=\"bHide\" class=\"wide\" title=\"Double-tap the scene to bring the controls back\">Hide</button>\n</div>\n<div id=\"intro\">\n  <div id=\"card\">\n    <span class=\"tag\">Demo</span>\n    <h1>A 3D hologram that floats above your screen</h1>\n    <p>Your phone watches where your eye is and redraws the scene from that exact spot, so the model looks like it stands in real space behind the glass.</p>\n    <p class=\"mv-hint\"><b>Keep moving:</b> lean side to side to look around it.</p>\n    <div class=\"pose\" role=\"group\" aria-label=\"How is your screen set up?\">\n      <button id=\"pFlat\" aria-pressed=\"true\">\n        <svg viewBox=\"0 0 160 90\" aria-hidden=\"true\"><rect x=\"48\" y=\"8\" width=\"64\" height=\"72\" rx=\"8\" fill=\"none\" stroke=\"#7fd6c9\" stroke-width=\"3\"/><circle cx=\"80\" cy=\"15\" r=\"2.5\" fill=\"#7fd6c9\"/><path d=\"M80 58c-10-8-16-13-16-19a7 7 0 0 1 16-3 7 7 0 0 1 16 3c0 6-6 11-16 19z\" fill=\"#ff5a4e\"/><line x1=\"20\" y1=\"84\" x2=\"140\" y2=\"84\" stroke=\"#3b5552\" stroke-width=\"2\"/></svg>\n        <b>Flat screen</b><span>Phone standing up, tablet or laptop</span>\n      </button>\n      <button id=\"pFold\" aria-pressed=\"false\">\n        <svg viewBox=\"0 0 160 90\" aria-hidden=\"true\"><path d=\"M44 80 L60 12\" stroke=\"#7fd6c9\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M44 80 L130 80\" stroke=\"#7fd6c9\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"58\" cy=\"19\" r=\"2.5\" fill=\"#7fd6c9\"/><path d=\"M92 74c-9-7-14-11-14-16a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-5 9-14 16z\" fill=\"#ff5a4e\"/><ellipse cx=\"92\" cy=\"79\" rx=\"16\" ry=\"2.5\" fill=\"#ff5a4e\" opacity=\".35\"/></svg>\n        <b>Folded like a laptop</b><span>Foldable phone, fold running left to right</span>\n      </button>\n    </div>\n    <ol>\n      <li>Allow the camera, sit centered, about an arm's length away.</li>\n      <li><b>Keep moving.</b> Close one eye and lean slowly side to side, up and down. The 3D only appears while your view changes. Holding still makes it look flat.</li>\n      <li>Optional: for true-to-life size, match a bank card in Settings.</li>\n    </ol>\n    <details class=\"tips\"><summary>Tips for the best 3D</summary>\n      <ul>\n        <li><b>Close one eye.</b> With one eye, your brain stops seeing a flat screen and trusts the motion.</li>\n        <li><b>Prop the phone up</b> at arm's length, centered on your face. Move your head slowly side to side.</li>\n        <li><b>Light your face evenly.</b> Avoid a bright window behind you.</li>\n        <li><b>Turn brightness up and dim the room.</b> The hologram pops on a dark screen.</li>\n        <li><b>Match a bank card once</b> in Settings for true real-world scale.</li>\n        <li><b>Start with the strongest scenes:</b> the rocket launch and catch, Harvey's 3D scan, the hologram heart, neural network, virus.</li>\n      </ul></details>\n    <div class=\"go\">\n      <button id=\"iCam\" class=\"primary\">Start eye tracking</button>\n      <button id=\"iTouch\">Use tilt or touch instead</button>\n    </div>\n    <div id=\"msg\" role=\"status\"></div>\n    <small>Demonstration only. Not a medical device. Camera frames are processed on this device and are never uploaded.</small>\n    <a class=\"cta\" href=\"https://www.harveycastromd.com/speaker\">Want this live at your event? Book Harvey for a stage demo</a>\n    <small>DR GPT™ Labs · <a href=\"https://www.harveycastromd.com\">https://www.harveycastromd.com</a> · /HarveyCastroMD</small>\n  </div>\n</div>\n<div id=\"set\" role=\"dialog\" aria-label=\"Settings\">\n  <div class=\"head\"><h2>Settings</h2><button id=\"sClose\" aria-label=\"Close settings\">Close</button></div>\n  <h3>Present</h3>\n  <div class=\"row\">\n    <button id=\"sHide\">Clean view</button>\n    <button id=\"sLoop\">Stage loop</button>\n  </div>\n  <div class=\"row\">\n    <button id=\"sFull\">Full screen</button>\n    <button id=\"sShare\">Share</button>\n  </div>\n  <div class=\"row\"><button id=\"sRec\">Record a 10-second clip</button></div>\n  <p class=\"note\">Stage loop runs the rocket launch and catch (its full 26-second flight), then the AI version of Harvey that speaks, Harvey's 3D scan, the hologram heart, neural network, virus, Earth, blood cells, DNA and logo, 12 seconds each. Double-tap to stop.</p>\n  <h3>Best results</h3>\n  <p class=\"note\">Close one eye, keep the phone steady at arm's length and keep your head moving slowly side to side, light your face evenly, screen brightness up. Strongest scenes: the AI version of Harvey that speaks, the rocket launch and catch, Harvey's 3D scan, the hologram heart, neural network, virus.</p>\n  <h3>Layout</h3>\n  <div class=\"row\" role=\"group\" aria-label=\"Layout\">\n    <button id=\"lFlat\" aria-pressed=\"true\">Flat screen</button>\n    <button id=\"lFold\" aria-pressed=\"false\">Folded</button>\n  </div>\n  <div id=\"foldOpts\">\n    <label for=\"sA\">Fold opening <span id=\"vA\"></span></label>\n    <input id=\"sA\" type=\"range\" min=\"95\" max=\"170\" step=\"1\">\n    <label for=\"sF\">Fold line, from top <span id=\"vF\"></span></label>\n    <input id=\"sF\" type=\"range\" min=\"30\" max=\"70\" step=\"1\">\n    <p class=\"note\">90° is an upright L. Match the angle you see from the side.</p>\n  </div>\n  <h3>Calibrate</h3>\n  <label for=\"sW\">Screen width <span id=\"vW\"></span></label>\n  <input id=\"sW\" type=\"range\" min=\"4\" max=\"60\" step=\"0.1\">\n  <div class=\"row\"><button id=\"bCard\">Match a bank card</button></div>\n  <label for=\"sK\">Distance scale <span id=\"vK\"></span></label>\n  <input id=\"sK\" type=\"range\" min=\"50\" max=\"200\" step=\"5\">\n  <label for=\"sS\">Smoothing <span id=\"vS\"></span></label>\n  <input id=\"sS\" type=\"range\" min=\"0\" max=\"90\" step=\"5\">\n  <div class=\"row\">\n    <button id=\"tFlip\" aria-pressed=\"false\">Flip left/right</button>\n    <button id=\"tEye\">Eye: both</button>\n  </div>\n  <div class=\"row\"><button id=\"tPrev\" aria-pressed=\"true\">Camera preview</button><button id=\"tFace\" aria-pressed=\"false\">Hide my face</button></div>\n  <p class=\"note\">Hide my face keeps eye tracking on and shows only your eye dots. You can also tap the preview itself.</p>\n  <h3>Scene</h3>\n  <label for=\"sD\">Depth behind the glass <span id=\"vD\"></span></label>\n  <input id=\"sD\" type=\"range\" min=\"2\" max=\"40\" step=\"0.5\">\n  <label for=\"sP\">Bring forward <span id=\"vP\"></span></label>\n  <input id=\"sP\" type=\"range\" min=\"0\" max=\"100\" step=\"5\">\n  <div class=\"row\">\n    <button id=\"tRoom\" aria-pressed=\"true\">Room grid</button>\n    <button id=\"tSpin\" aria-pressed=\"true\">Auto spin</button>\n  </div>\n  <div class=\"row\">\n    <button id=\"tTurn\">Turn model 90°</button>\n    <button id=\"tReset\">Reset all</button>\n  </div>\n  <p class=\"note\">Keys: 0 hologram heart, 1 heart, 2 logo, 3 Harvey, 4 DNA, 5 virus, 6 neural, 7 Earth, 8 blood cells, 9 atom. F fold, H clean view, S stage loop, Esc close.</p>\n  <h3>About</h3>\n  <a class=\"cta\" href=\"https://www.harveycastromd.com/speaker\">Book Harvey for a live stage demo</a>\n  <div class=\"row\"><button id=\"sPrivacy\">Analytics preferences</button></div>\n  <p class=\"note\">Demonstration only. Not a medical device. Camera frames stay on this device.</p>\n</div>\n<div id=\"cal\" role=\"dialog\" aria-label=\"Screen calibration\">\n  <div id=\"calBox\">\n    <h2 style=\"margin:0 0 6px\">Match a bank card</h2>\n    <p>Hold any bank card or ID card flat on the screen. Drag the slider until the outline is exactly the card's size.</p>\n    <div id=\"cardShape\"></div>\n    <input id=\"calW\" type=\"range\" min=\"4\" max=\"60\" step=\"0.05\" aria-label=\"Screen width in centimeters\">\n    <p id=\"calV\" style=\"margin-top:6px\"></p>\n    <div class=\"row\"><button id=\"calDone\" class=\"primary\">Done</button></div>\n  </div>\n</div>\n<a id=\"back\" href=\"https://www.harveycastromd.com/dr-gpt-labs\">DR GPT™ Labs</a>\n</div>";
if (!document.getElementById('drgpt-hologram')) {
  var shellHost = document.createElement('div'); shellHost.innerHTML = SHELL;
  document.body.appendChild(shellHost.firstChild);
} else {
  /* older pages still carry the markup: add what this version expects */
  (function () {
    var sh = document.getElementById('sShare');
    if (sh && !document.getElementById('sRec')) { var row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<button id="sRec">Record a 10-second clip</button>'; sh.parentNode.parentNode.insertBefore(row, sh.parentNode.nextSibling); }
    var it = document.getElementById('iTouch'); if (it) { it.textContent = 'Use tilt or touch instead'; }
  })();
}
var APP_BASE = (function () {
  var ss = document.getElementsByTagName('script'), i, m;
  for (i = 0; i < ss.length; i++) { m = (ss[i].src || '').match(/^(https:\/\/cdn\.jsdelivr\.net\/gh\/Hacastro\/drgpt-hologram@[^\/]+\/)/); if (m) { return m[1]; } }
  return 'https://cdn.jsdelivr.net/gh/Hacastro/drgpt-hologram@main/';
})();
function track(name, params) { try { if (typeof window.gtag === 'function') { window.gtag('event', name, params || {}); } } catch (e) {} }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

/* ---------- settings ---------- */
var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var DEF = {
  sw: Math.round(window.innerWidth / (isTouch ? 60 : 40) * 10) / 10,
  depth: 0, pop: 45, smooth: 50, k: 100, flip: false, eye: 'both',
  room: true, spin: !RM, model: 'rocket', v38: false, layout: 'flat', angle: 110, fold: 50, preview: true
};
DEF.depth = Math.min(40, Math.max(4, Math.round(DEF.sw * 1.2)));
var S = {};
(function load() {
  var saved = null, old = null, k;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  try { old = JSON.parse(localStorage.getItem('drgpt-holo-v1') || 'null'); } catch (e2) {}
  for (k in DEF) {
    if (DEF.hasOwnProperty(k)) {
      if (saved && saved.hasOwnProperty(k)) { S[k] = saved[k]; }
      else if (old && old.hasOwnProperty(k)) { S[k] = old[k]; }
      else { S[k] = DEF[k]; }
    }
  }
  S.depth = clamp(S.depth, 2, 40); S.sw = clamp(S.sw, 4, 60); S.pop = clamp(S.pop, 0, 100);
  /* v3.8: the rocket launch becomes the opening scene, once, for visitors still on the old default */
  if (!S.v38) { if (S.model === 'holoheart') { S.model = 'rocket'; } S.v38 = true; }
})();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- one euro filter (low jitter, low lag) ---------- */
function OneEuro() { this.x = null; this.dx = 0; this.t = 0; }
OneEuro.prototype.alpha = function (cut, dt) { var tau = 1 / (2 * Math.PI * cut); return 1 / (1 + tau / dt); };
OneEuro.prototype.reset = function () { this.x = null; this.dx = 0; };
OneEuro.prototype.f = function (v, t, minCut, beta) {
  if (this.x === null) { this.x = v; this.t = t; return v; }
  var dt = Math.max((t - this.t) / 1000, 0.001);
  this.t = t;
  var dv = (v - this.x) / dt;
  this.dx += this.alpha(1, dt) * (dv - this.dx);
  var cut = minCut + beta * Math.abs(this.dx);
  this.x += this.alpha(cut, dt) * (v - this.x);
  return this.x;
};
var fx = new OneEuro(), fy = new OneEuro(), fz = new OneEuro();

/* ---------- state ---------- */
var mode = 'touch';             /* touch | camera */
var rel = { x: 0, y: 0, z: 40 };    /* eye in device-camera frame, cm */
var goal = { x: 0, y: 0, z: 40 };
var lastInput = 0, lastFace = 0;
var G = null;                   /* geometry of the current layout */

/* ---------- three.js ---------- */
var canvas = $('stage');
var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x0b1a1d, 1);
renderer.setScissorTest(true);
var scene = new THREE.Scene();
var cam = new THREE.PerspectiveCamera(50, 1, 0.5, 2000);
cam.matrixAutoUpdate = true;
scene.add(new THREE.HemisphereLight(0xdff6f2, 0x1a2a2c, 0.75));
var keyL = new THREE.DirectionalLight(0xffffff, 0.9);
keyL.position.set(10, 30, 30);
scene.add(keyL);
var rim = new THREE.PointLight(0xff8a7a, 0.6, 0);
rim.position.set(-20, 5, -25);
scene.add(rim);
var rim2 = new THREE.PointLight(0x7fd6c9, 0.5, 0);
rim2.position.set(22, 10, -30);
scene.add(rim2);
/* depth haze: the far wall fades, so near and far separate at a glance */
scene.fog = new THREE.Fog(0x0b1a1d, 60, 200);
/* floating dust spread through the whole room depth: the strongest parallax cue there is */
var dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0x9fe3d9, size: 0.12, transparent: true, opacity: 0.55, depthWrite: false }));
scene.add(dust);

var room = new THREE.Group(), holder = new THREE.Group(), shadow = null;
scene.add(room); scene.add(holder);
var current = null, beating = false, turn = 0;

function v3(x, y, z) { return new THREE.Vector3(x, y, z); }

/* Shadow: soft radial blob that grounds the model on the floor. */
(function () {
  var c = document.createElement('canvas');
  c.width = c.height = 128;
  var g = c.getContext('2d');
  var gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  var tex = new THREE.CanvasTexture(c);
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
})();

/* ---------- layout geometry ---------- */
function computeLayout() {
  var w = window.innerWidth, h = window.innerHeight, hw = S.sw / 2;
  var X = v3(1, 0, 0);
  if (S.layout === 'fold') {
    var f = S.fold / 100;
    var L1 = S.sw * h * f / w, L2 = S.sw * h * (1 - f) / w;
    var b = (S.angle - 90) * Math.PI / 180;
    var U = v3(0, Math.cos(b), -Math.sin(b));
    var N = v3(0, Math.sin(b), Math.cos(b));
    G = {
      fold: true, L1: L1, L2: L2, floorY: 0, X: X, U: U, N: N,
      camPos: U.clone().multiplyScalar(L1 + 0.6),
      panels: [
        { pa: v3(-hw, 0, 0), pb: v3(hw, 0, 0), pc: v3(-hw, 0, 0).add(U.clone().multiplyScalar(L1)), vp: [0, h * (1 - f), w, h * f] },
        { pa: v3(-hw, 0, L2), pb: v3(hw, 0, L2), pc: v3(-hw, 0, 0), vp: [0, 0, w, h * (1 - f)] }
      ]
    };
    G.base = { x: 0, y: -L1 * 0.15, z: Math.max(30, S.sw * 1.6) };
    var fl = $('fold');
    fl.style.display = 'block';
    fl.style.top = (h * f) + 'px';
  } else {
    var sh = S.sw * h / w, hh = sh / 2;
    G = {
      fold: false, sh: sh, floorY: -hh, X: X, U: v3(0, 1, 0), N: v3(0, 0, 1),
      camPos: v3(0, hh + 0.6, 0),
      panels: [{ pa: v3(-hw, -hh, 0), pb: v3(hw, -hh, 0), pc: v3(-hw, hh, 0), vp: [0, 0, w, h] }]
    };
    G.base = { x: 0, y: -(hh + 0.6), z: Math.max(30, S.sw * 2.2) };
    $('fold').style.display = 'none';
  }
}

/* Generalized off-axis projection (screen corners pa, pb, pc; eye pe). */
var _vr = v3(0, 0, 0), _vu = v3(0, 0, 0), _vn = v3(0, 0, 0), _va = v3(0, 0, 0), _vb = v3(0, 0, 0), _vc = v3(0, 0, 0), _m = new THREE.Matrix4();
function offAxis(p, pe) {
  var n = 0.5, far = 2000;
  _vr.subVectors(p.pb, p.pa).normalize();
  _vu.subVectors(p.pc, p.pa).normalize();
  _vn.crossVectors(_vr, _vu).normalize();
  _va.subVectors(p.pa, pe); _vb.subVectors(p.pb, pe); _vc.subVectors(p.pc, pe);
  var d = -_va.dot(_vn);
  if (d < 1) { return false; }
  var l = _vr.dot(_va) * n / d, r = _vr.dot(_vb) * n / d;
  var b = _vu.dot(_va) * n / d, t = _vu.dot(_vc) * n / d;
  cam.position.copy(pe);
  _m.makeBasis(_vr, _vu, _vn);
  cam.quaternion.setFromRotationMatrix(_m);
  cam.updateMatrixWorld(true);
  cam.projectionMatrix.makePerspective(l, r, t, b, n, far);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  return true;
}

/* ---------- room ---------- */
function clearGroup(g) {
  while (g.children.length) { var c = g.children.pop(); if (c.geometry) { c.geometry.dispose(); } }
}
function lines(pts, op, color) {
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: color || 0x7fd6c9, transparent: true, opacity: op }));
}
function buildRoom() {
  clearGroup(room);
  var hw = S.sw / 2, d = S.depth, pts = [], i, n = 8, x, y, z, t;
  if (G.fold) {
    var zf = G.L2, H = G.L1 * 1.25;
    /* floor from the near edge of the lower screen back to the far wall */
    for (i = 0; i <= n; i++) { x = -hw + S.sw * i / n; pts.push(x, 0, zf, x, 0, -d); }
    for (z = zf; z > -d - 0.001; z -= Math.max(0.5, (zf + d) / 12)) { pts.push(-hw, 0, z, hw, 0, z); }
    /* back wall and side posts */
    for (i = 0; i <= n; i++) { x = -hw + S.sw * i / n; pts.push(x, 0, -d, x, H, -d); y = H * i / n; pts.push(-hw, y, -d, hw, y, -d); }
    room.add(lines(pts, 0.22));
  } else {
    var hh = G.sh / 2;
    for (i = 0; i <= n; i++) {
      t = -d * i / n;
      pts.push(-hw, -hh, t, hw, -hh, t, hw, -hh, t, hw, hh, t, hw, hh, t, -hw, hh, t, -hw, hh, t, -hw, -hh, t);
    }
    for (i = 0; i <= n; i++) {
      x = -hw + S.sw * i / n; y = -hh + G.sh * i / n;
      pts.push(x, -hh, 0, x, -hh, -d, x, hh, 0, x, hh, -d);
      pts.push(-hw, y, 0, -hw, y, -d, hw, y, 0, hw, y, -d);
      pts.push(x, -hh, -d, x, hh, -d, -hw, y, -d, hw, y, -d);
    }
    room.add(lines(pts, 0.22));
  }
  room.visible = S.room;
  /* dust fills the room volume, front glass to back wall */
  var dp = [], q, n2 = Math.round(90 + S.sw * 4);
  for (q = 0; q < n2; q++) {
    if (G.fold) { dp.push((Math.random() - 0.5) * S.sw, Math.random() * G.L1 * 1.1, G.L2 - Math.random() * (G.L2 + d)); }
    else { dp.push((Math.random() - 0.5) * S.sw, (Math.random() - 0.5) * G.sh, -Math.random() * d); }
  }
  dust.geometry.dispose(); dust.geometry = new THREE.BufferGeometry();
  dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  dust.material.size = Math.max(0.06, S.sw / 160);
  dust.visible = S.room;
  scene.fog.near = G.base.z + d * 0.4; scene.fog.far = G.base.z + d * 2.6;
}

/* dotted stage disc under the model */
var stage = null;
function buildStage(cx, cz, R) {
  if (stage) { scene.remove(stage); stage.geometry.dispose(); }
  var dp = [], r, a;
  for (r = R / 5; r <= R + 0.001; r += R / 5) {
    for (a = 0; a < Math.PI * 2; a += (Math.PI * 2) / Math.max(14, Math.round(r * 8))) {
      dp.push(cx + Math.cos(a) * r, G.floorY + 0.03, cz + Math.sin(a) * r);
    }
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  stage = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xff5a4e, size: Math.max(0.06, S.sw / 140), transparent: true, opacity: 0.85 }));
  scene.add(stage);
}

/* ---------- models ---------- */
function heartModel() {
  var s = new THREE.Shape();
  s.moveTo(0, -1.2);
  s.bezierCurveTo(-0.3, -0.85, -1.35, -0.3, -1.35, 0.45);
  s.bezierCurveTo(-1.35, 1.05, -0.9, 1.35, -0.55, 1.35);
  s.bezierCurveTo(-0.2, 1.35, 0, 1.1, 0, 0.85);
  s.bezierCurveTo(0, 1.1, 0.2, 1.35, 0.55, 1.35);
  s.bezierCurveTo(0.9, 1.35, 1.35, 1.05, 1.35, 0.45);
  s.bezierCurveTo(1.35, -0.3, 0.3, -0.85, 0, -1.2);
  var g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.32, bevelSegments: 12, curveSegments: 48 });
  g.center();
  var mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xd8312a, roughness: 0.28, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25, emissive: 0x3a0603 }));
  var grp = new THREE.Group(); grp.add(mesh);
  grp.userData = { size: 3.0, beat: true, label: 'Stylized heart, 72 bpm. Illustration' };
  return grp;
}
/* v4.4: premium card faces shared by the poker scenes. Original design drawn in code. */
var PRO_RED = '#b3122a', PRO_INK = '#14181a', PRO_GOLD = '#b8913a';
function proSuit(x, s, cx, cy, sz, flip, col) {
  x.save(); x.translate(cx, cy); if (flip) { x.rotate(Math.PI); } x.scale(sz / 100, sz / 100); x.fillStyle = col; x.beginPath();
  if (s === 'H') { x.moveTo(0, 42); x.bezierCurveTo(-70, -4, -52, -62, 0, -26); x.bezierCurveTo(52, -62, 70, -4, 0, 42); }
  else if (s === 'D') { x.moveTo(0, -50); x.quadraticCurveTo(18, -18, 38, 0); x.quadraticCurveTo(18, 18, 0, 50); x.quadraticCurveTo(-18, 18, -38, 0); x.quadraticCurveTo(-18, -18, 0, -50); }
  else if (s === 'S') { x.moveTo(0, -50); x.bezierCurveTo(-70, 0, -50, 50, -6, 22); x.lineTo(-18, 50); x.lineTo(18, 50); x.lineTo(6, 22); x.bezierCurveTo(50, 50, 70, 0, 0, -50); }
  else { x.arc(0, -22, 21, 0, Math.PI * 2); x.moveTo(-20, 10); x.arc(-22, 10, 21, 0, Math.PI * 2); x.moveTo(42, 10); x.arc(22, 10, 21, 0, Math.PI * 2); x.moveTo(-7, 12); x.lineTo(-17, 50); x.lineTo(17, 50); x.lineTo(7, 12); }
  x.closePath(); x.fill(); x.restore();
}
function proRR(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + w - r, Y); x.quadraticCurveTo(X + w, Y, X + w, Y + r); x.lineTo(X + w, Y + h - r); x.quadraticCurveTo(X + w, Y + h, X + w - r, Y + h); x.lineTo(X + r, Y + h); x.quadraticCurveTo(X, Y + h, X, Y + h - r); x.lineTo(X, Y + r); x.quadraticCurveTo(X, Y, X + r, Y); x.closePath(); }
var PIPS = {
  2: [[0.5, 0.2], [0.5, 0.8]], 3: [[0.5, 0.2], [0.5, 0.5], [0.5, 0.8]],
  4: [[0.3, 0.2], [0.7, 0.2], [0.3, 0.8], [0.7, 0.8]], 5: [[0.3, 0.2], [0.7, 0.2], [0.5, 0.5], [0.3, 0.8], [0.7, 0.8]],
  6: [[0.3, 0.2], [0.7, 0.2], [0.3, 0.5], [0.7, 0.5], [0.3, 0.8], [0.7, 0.8]],
  7: [[0.3, 0.2], [0.7, 0.2], [0.5, 0.35], [0.3, 0.5], [0.7, 0.5], [0.3, 0.8], [0.7, 0.8]],
  8: [[0.3, 0.2], [0.7, 0.2], [0.5, 0.35], [0.3, 0.5], [0.7, 0.5], [0.5, 0.65], [0.3, 0.8], [0.7, 0.8]],
  9: [[0.3, 0.2], [0.7, 0.2], [0.3, 0.4], [0.7, 0.4], [0.5, 0.5], [0.3, 0.6], [0.7, 0.6], [0.3, 0.8], [0.7, 0.8]],
  10: [[0.3, 0.2], [0.7, 0.2], [0.5, 0.3], [0.3, 0.4], [0.7, 0.4], [0.3, 0.6], [0.7, 0.6], [0.5, 0.7], [0.3, 0.8], [0.7, 0.8]]
};
function proCardTex(code, W) {
  var H = Math.round(W * 1.4), c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d'), u = W / 100, r = code.charAt(0) === 'T' ? '10' : code.charAt(0), s = code.charAt(1);
  var col = (s === 'H' || s === 'D') ? PRO_RED : PRO_INK, i, half;
  /* card stock */
  proRR(x, 0, 0, W, H, 6 * u); var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fffefa'); g.addColorStop(1, '#f3efe4'); x.fillStyle = g; x.fill();
  x.strokeStyle = 'rgba(184,145,58,.55)'; x.lineWidth = 0.6 * u; proRR(x, 2.4 * u, 2.4 * u, W - 4.8 * u, H - 4.8 * u, 4.5 * u); x.stroke();
  /* corner indices, both ends */
  function idx() {
    x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '700 ' + (r === '10' ? 15 : 17) * u + 'px "Playfair Display", "Times New Roman", Georgia, serif';
    if (r === '10') { x.save(); x.scale(0.82, 1); x.fillText(r, 11 * u / 0.82, 20 * u); x.restore(); } else { x.fillText(r, 11 * u, 20 * u); }
    proSuit(x, s, 11 * u, 29 * u, 11 * u, false, col);
  }
  idx(); x.save(); x.translate(W, H); x.rotate(Math.PI); idx(); x.restore();
  var L = 22 * u, T = 14 * u, PW = W - 44 * u, PH = H - 28 * u;
  if (r === 'A') {
    x.strokeStyle = 'rgba(184,145,58,.6)'; x.lineWidth = 0.5 * u;
    for (i = 0; i < 3; i++) { x.beginPath(); x.arc(W / 2, H / 2, (26 + i * 3) * u, 0, Math.PI * 2); x.stroke(); }
    proSuit(x, s, W / 2, H / 2, 46 * u, false, col);
  } else if (PIPS[r]) {
    var P = PIPS[r];
    for (i = 0; i < P.length; i++) { proSuit(x, s, L + P[i][0] * PW, T + P[i][1] * PH, 15 * u, P[i][1] > 0.55, col); }
  } else {
    /* court card: gold frame, double-ended */
    x.save(); proRR(x, L, T, PW, PH, 2 * u); x.clip();
    var bg = x.createLinearGradient(0, T, 0, T + PH); bg.addColorStop(0, '#fbf3df'); bg.addColorStop(0.5, '#f0e2bf'); bg.addColorStop(1, '#fbf3df'); x.fillStyle = bg; x.fillRect(L, T, PW, PH);
    x.strokeStyle = 'rgba(184,145,58,.22)'; x.lineWidth = 0.35 * u;
    for (i = -PH; i < PW + PH; i += 3.2 * u) { x.beginPath(); x.moveTo(L + i, T); x.lineTo(L + i - PH * 0.6, T + PH); x.stroke(); x.beginPath(); x.moveTo(L + i, T); x.lineTo(L + i + PH * 0.6, T + PH); x.stroke(); }
    half = function () {
      var cx = W / 2, cy = T + PH * 0.25, k = (r === 'K') ? '#1f3a5f' : (r === 'Q' ? '#6b1f3a' : '#1f4f46');
      /* crown */
      x.beginPath(); x.moveTo(cx - 14 * u, cy - 6 * u); x.lineTo(cx - 16 * u, cy - 20 * u); x.lineTo(cx - 7 * u, cy - 12 * u); x.lineTo(cx, cy - 24 * u); x.lineTo(cx + 7 * u, cy - 12 * u); x.lineTo(cx + 16 * u, cy - 20 * u); x.lineTo(cx + 14 * u, cy - 6 * u); x.closePath();
      var cg = x.createLinearGradient(0, cy - 24 * u, 0, cy - 6 * u); cg.addColorStop(0, '#f6dc8a'); cg.addColorStop(1, '#a87a22'); x.fillStyle = cg; x.fill(); x.strokeStyle = '#6e4f14'; x.lineWidth = 0.5 * u; x.stroke();
      x.fillStyle = PRO_RED; x.beginPath(); x.arc(cx, cy - 10 * u, 1.6 * u, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1f5fa8'; x.beginPath(); x.arc(cx - 8 * u, cy - 9 * u, 1.2 * u, 0, Math.PI * 2); x.arc(cx + 8 * u, cy - 9 * u, 1.2 * u, 0, Math.PI * 2); x.fill();
      /* monogram medallion */
      x.fillStyle = k; x.beginPath(); x.ellipse(cx, cy + 12 * u, 17 * u, 15 * u, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = PRO_GOLD; x.lineWidth = 1.1 * u; x.stroke(); x.lineWidth = 0.4 * u; x.beginPath(); x.ellipse(cx, cy + 12 * u, 14.5 * u, 12.5 * u, 0, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#f6e3a8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 ' + 20 * u + 'px "Playfair Display", "Times New Roman", Georgia, serif'; x.fillText(r, cx, cy + 13.5 * u);
      proSuit(x, s, cx + 22 * u, cy - 14 * u, 8 * u, false, col);
    };
    half(); x.save(); x.translate(W, H); x.rotate(Math.PI); half(); x.restore();
    x.strokeStyle = 'rgba(110,79,20,.6)'; x.lineWidth = 0.5 * u; x.beginPath(); x.moveTo(L, T + PH * 0.62); x.lineTo(L + PW, T + PH * 0.38); x.stroke();
    x.restore();
    x.strokeStyle = PRO_GOLD; x.lineWidth = 1.2 * u; proRR(x, L, T, PW, PH, 2 * u); x.stroke();
    x.lineWidth = 0.4 * u; proRR(x, L + 1.6 * u, T + 1.6 * u, PW - 3.2 * u, PH - 3.2 * u, 1.5 * u); x.stroke();
  }
  var tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; return tx;
}
var PRO_EDGE = null;
function proEdge() { if (!PRO_EDGE) { PRO_EDGE = new THREE.MeshStandardMaterial({ color: 0xd4b05a, metalness: 0.7, roughness: 0.3, emissive: 0x5a4210, emissiveIntensity: 0.4 }); } return PRO_EDGE; }
/* v4.2: royal flush, the best hand in poker. Original card art drawn in code. */
function pokerModel() {
  var grp = new THREE.Group(), RED = '#d7263d', W = 512, H = 716;
  function heart(x, cx, cy, s, flip) {
    x.save(); x.translate(cx, cy); if (flip) { x.rotate(Math.PI); } x.scale(s / 100, s / 100);
    x.beginPath(); x.moveTo(0, 35); x.bezierCurveTo(-60, -5, -50, -55, 0, -28); x.bezierCurveTo(50, -55, 60, -5, 0, 35); x.closePath();
    x.fillStyle = RED; x.fill(); x.restore();
  }
  function rr(x, w, h, r) { x.beginPath(); x.moveTo(r, 0); x.lineTo(w - r, 0); x.quadraticCurveTo(w, 0, w, r); x.lineTo(w, h - r); x.quadraticCurveTo(w, h, w - r, h); x.lineTo(r, h); x.quadraticCurveTo(0, h, 0, h - r); x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0); x.closePath(); }
  function face(rank) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), i;
    x.fillStyle = '#0b1a1d'; x.fillRect(0, 0, W, H); rr(x, W, H, 40); x.fillStyle = '#fbfaf6'; x.fill();
    x.fillStyle = RED; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 88px Georgia, serif';
    x.fillText(rank, 58, 70); heart(x, 58, 140, 52, false);
    x.save(); x.translate(W - 58, H - 70); x.rotate(Math.PI); x.fillText(rank, 0, 0); x.restore(); heart(x, W - 58, H - 140, 52, true);
    if (rank === 'A') { heart(x, W / 2, H / 2, 300, false); }
    else if (rank === '10') {
      var px = [W * 0.33, W * 0.67], py = [0.2, 0.39, 0.61, 0.8], k;
      for (k = 0; k < 4; k++) { for (i = 0; i < 2; i++) { heart(x, px[i], H * py[k], 88, py[k] > 0.5); } }
      heart(x, W / 2, H * 0.29, 88, false); heart(x, W / 2, H * 0.71, 88, true);
    } else {
      x.strokeStyle = RED; x.lineWidth = 6; x.strokeRect(110, 120, W - 220, H - 240);
      x.fillStyle = 'rgba(215,38,61,.08)'; x.fillRect(110, 120, W - 220, H - 240);
      x.beginPath(); x.moveTo(176, 300); x.lineTo(196, 220); x.lineTo(226, 268); x.lineTo(256, 205); x.lineTo(286, 268); x.lineTo(316, 220); x.lineTo(336, 300); x.closePath();
      x.fillStyle = rank === 'J' ? '#7fd6c9' : (rank === 'Q' ? '#ff9f43' : '#f2c94c'); x.fill(); x.strokeStyle = '#0b1a1d'; x.lineWidth = 4; x.stroke();
      x.fillStyle = RED; x.font = '800 210px Georgia, serif'; x.fillText(rank, W / 2, 430);
      heart(x, W / 2, 545, 70, false);
    }
    return new THREE.CanvasTexture(c);
  }
  var bc = document.createElement('canvas'); bc.width = W; bc.height = H;
  (function (x) {
    rr(x, W, H, 40); x.fillStyle = '#0d2f33'; x.fill(); x.strokeStyle = '#7fd6c9'; x.lineWidth = 10; rr(x, W, H, 40); x.stroke();
    x.save(); rr(x, W, H, 40); x.clip(); x.strokeStyle = 'rgba(127,214,201,.25)'; x.lineWidth = 3;
    for (var d = -H; d < W + H; d += 32) { x.beginPath(); x.moveTo(d, 0); x.lineTo(d + H, H); x.stroke(); x.beginPath(); x.moveTo(d, H); x.lineTo(d + H, 0); x.stroke(); }
    x.restore(); x.strokeStyle = '#d4b05a'; x.lineWidth = 6; rr(x, W, H, 40); x.save(); x.translate(26, 26); x.scale((W - 52) / W, (H - 52) / H); rr(x, W, H, 30); x.restore(); x.stroke();
    x.fillStyle = '#0b1a1d'; x.beginPath(); x.arc(W / 2, H / 2, 110, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#d4b05a'; x.lineWidth = 5; x.beginPath(); x.arc(W / 2, H / 2, 118, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#ff5a4e'; x.font = '800 70px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DR', W / 2, H / 2 - 32); x.fillText('GPT', W / 2, H / 2 + 38);
  })(bc.getContext('2d'));
  var backTex = new THREE.CanvasTexture(bc);
  var edge = proEdge();
  var backM = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.5, emissive: 0xffffff, emissiveMap: backTex, emissiveIntensity: 0.35, transparent: true, alphaTest: 0.5 });
  var geo = new THREE.BoxGeometry(1, 1.4, 0.018), ranks = ['10', 'J', 'Q', 'K', 'A'], cards = [], i;
  for (i = 0; i < 5; i++) {
    var ft = proCardTex(['TH', 'JH', 'QH', 'KH', 'AH'][i], 640);
    var fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.45, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: 0.28, transparent: true, alphaTest: 0.5 });
    var card = new THREE.Mesh(geo, [edge, edge, edge, edge, fm, backM]);
    var a = (i - 2) * 0.26;
    card.userData.fan = { x: Math.sin(a) * 2.5, y: Math.cos(a) * 2.5 - 2.35, z: -0.6 + i * 0.3, rz: -a };
    grp.add(card); cards.push(card);
  }
  /* chips */
  var chipGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.07, 32), cols = [0xff5a4e, 0x7fd6c9, 0xf2f0ea], s, n;
  for (s = 0; s < 3; s++) {
    var cm = new THREE.MeshStandardMaterial({ color: cols[s], roughness: 0.35, metalness: 0.1 });
    for (n = 0; n < 4 + s * 2; n++) { var ch = new THREE.Mesh(chipGeo, cm); ch.position.set(-0.75 + s * 0.75, -1.3 + n * 0.075, 0.7 - s * 0.2); ch.rotation.y = n * 0.4; grp.add(ch); }
  }
  /* felt table under the hand */
  var fc = document.createElement('canvas'); fc.width = fc.height = 256;
  (function (x) { var g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(18,96,74,.95)'); g.addColorStop(0.8, 'rgba(10,60,48,.9)'); g.addColorStop(0.93, 'rgba(242,201,76,.75)'); g.addColorStop(1, 'rgba(242,201,76,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); })(fc.getContext('2d'));
  var felt = new THREE.Mesh(new THREE.CircleGeometry(1.9, 64), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false }));
  felt.rotation.x = -Math.PI / 2; felt.scale.set(1.25, 0.8, 1); felt.position.set(0, -1.34, 0.2); grp.add(felt);
  /* floating title */
  var lc = document.createElement('canvas'); lc.width = 1024; lc.height = 300;
  (function (x) {
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(255,90,78,.6)'; x.shadowBlur = 24;
    x.fillStyle = '#ffffff'; x.font = '800 140px system-ui, -apple-system, sans-serif'; x.fillText('ROYAL FLUSH', 512, 90);
    x.shadowBlur = 0; x.fillStyle = '#7fd6c9'; x.font = '600 60px system-ui, -apple-system, sans-serif'; x.fillText('The best hand in poker', 512, 200);
    x.fillStyle = '#ffb3ad'; x.font = '600 44px system-ui, -apple-system, sans-serif'; x.fillText('A · K · Q · J · 10, all one suit', 512, 268);
  })(lc.getContext('2d'));
  var title = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(lc), transparent: true, opacity: 0, depthWrite: false }));
  title.scale.set(3.0, 0.88, 1); title.position.set(0, 1.5, 0.6); grp.add(title);
  var deck = { x: 0, y: -0.2, z: 1.2 }, clk = 0, lastTk = null, LOOP_S = 14;
  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function place(cd, u, out) {
    var f = cd.userData.fan, e = ease(u);
    cd.position.set(deck.x + (f.x - deck.x) * e, deck.y + (f.y - deck.y) * e + Math.sin(e * Math.PI) * 0.6, deck.z + (f.z - deck.z) * e);
    cd.rotation.set(0, Math.PI * (1 - e), f.rz * e);
  }
  grp.userData = {
    size: 3.3, sway: true, swayAmp: 0.4, loopSecs: LOOP_S,
    label: 'Royal flush: A, K, Q, J and 10 of one suit. The best hand in poker, about 1 in 650,000 five-card deals',
    tick: function (t, dt) {
      if (lastTk === null || t < lastTk) { lastTk = t; } clk = (clk + Math.min(0.1, t - lastTk)) % LOOP_S; lastTk = t; var c = clk, j, u;
      for (j = 0; j < 5; j++) {
        if (c < 11.5) { u = (c - 0.4 - j * 0.45) / 0.7; } else { u = 1 - (c - 11.5 - (4 - j) * 0.2) / 0.6; }
        place(cards[j], u);
        if (c > 3.4 && c < 11.5) { cards[j].position.y += Math.sin(t * 1.6 + j * 0.9) * 0.03; }
      }
      title.material.opacity = c < 3.2 ? 0 : (c < 4 ? (c - 3.2) / 0.8 : (c < 11 ? 1 : Math.max(0, 1 - (c - 11) / 0.6)));
      title.position.y = 1.5 + Math.sin(t * 1.2) * 0.04;
      for (j = 0; j < 5; j++) { u = c - 4 - j * 0.22; cards[j].material[4].emissiveIntensity = 0.28 + (u > 0 && u < 0.6 ? Math.sin(u / 0.6 * Math.PI) * 0.45 : 0); }
    }
  };
  grp.userData.tick(0, 0);
  return grp;
}
/* v4.3: all ten poker hands, best to worst, as a 3D ladder. Original card art drawn in code. */
function handsModel() {
  var grp = new THREE.Group();
  var HANDS = [
    ['Royal flush', 'AH KH QH JH TH'], ['Straight flush', '9S 8S 7S 6S 5S'], ['Four of a kind', 'QC QD QH QS 7D'],
    ['Full house', 'KS KH KD 4C 4H'], ['Flush', 'AD JD 8D 6D 2D'], ['Straight', 'TC 9H 8D 7S 6H'],
    ['Three of a kind', '8C 8D 8S KH 3C'], ['Two pair', 'JH JC 5D 5S AC'], ['One pair', 'TD TS KC 6H 3D'], ['High card', 'AS JD 8C 5H 2S']
  ];
  var SUIT = { H: '♥', D: '♦', S: '♠', C: '♣' };
  function cardTex(code) {
    var c = document.createElement('canvas'); c.width = 160; c.height = 224; var x = c.getContext('2d');
    var r = code.charAt(0) === 'T' ? '10' : code.charAt(0), s = code.charAt(1), col = (s === 'H' || s === 'D') ? '#d7263d' : '#111a1c';
    x.fillStyle = '#fbfaf6'; x.beginPath(); x.moveTo(14, 0); x.lineTo(146, 0); x.quadraticCurveTo(160, 0, 160, 14); x.lineTo(160, 210); x.quadraticCurveTo(160, 224, 146, 224); x.lineTo(14, 224); x.quadraticCurveTo(0, 224, 0, 210); x.lineTo(0, 14); x.quadraticCurveTo(0, 0, 14, 0); x.fill();
    x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 44px Georgia, serif'; x.fillText(r, 30, 30); x.font = '36px Georgia, serif'; x.fillText(SUIT[s], 30, 68);
    x.font = '800 70px Georgia, serif'; x.fillText(r, 92, 112); x.font = '64px Georgia, serif'; x.fillText(SUIT[s], 92, 172);
    return new THREE.CanvasTexture(c);
  }
  function labelTex(n, name, best) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128; var x = c.getContext('2d');
    x.fillStyle = best ? 'rgba(255,90,78,.95)' : 'rgba(127,214,201,.9)'; x.beginPath(); x.arc(56, 64, 44, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0b1a1d'; x.font = '800 52px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 56, 66);
    x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = '700 50px system-ui, -apple-system, sans-serif'; x.fillText(name, 120, 66);
    return new THREE.CanvasTexture(c);
  }
  var cg = new THREE.PlaneGeometry(0.36, 0.504), lg = new THREE.PlaneGeometry(1.7, 0.425), rows = [], i, j;
  for (i = 0; i < 10; i++) {
    var row = new THREE.Group(), codes = HANDS[i][1].split(' '), mats = [];
    var lm = new THREE.MeshBasicMaterial({ map: labelTex(i + 1, HANDS[i][0], i === 0), transparent: true });
    var lab = new THREE.Mesh(lg, lm); lab.position.set(-1.0, 0, 0); row.add(lab);
    var gm = new THREE.MeshBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0, depthWrite: false });
    var glow = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.56), gm); glow.position.set(0.12, 0, -0.02); row.add(glow); row.userData.gm = gm;
    for (j = 0; j < 5; j++) {
      var m = new THREE.MeshBasicMaterial({ map: proCardTex(codes[j], 256), color: 0xd9e2e0, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5 });
      var cd = new THREE.Mesh(cg, m); cd.position.set(0.32 + j * 0.4, 0, j * 0.004); row.add(cd); mats.push(m);
    }
    row.position.set(0, 2.5 - i * 0.56, 0.9 - i * 0.2); row.userData.mats = mats; row.userData.lm = lm;
    grp.add(row); rows.push(row);
  }
  var clk = 0, lastTk = null, LOOP_S = 12;
  grp.userData = {
    size: 3.3, sway: true, swayAmp: 0.3, loopSecs: LOOP_S,
    label: 'Poker hands ranked, best (1) to worst (10). A royal flush beats everything; high card is the weakest',
    tick: function (t) {
      if (lastTk === null || t < lastTk) { lastTk = t; } clk = (clk + Math.min(0.1, t - lastTk)) % LOOP_S; lastTk = t;
      var k, q, u, g, cur = Math.floor(clk / 1.0);
      for (k = 0; k < 10; k++) {
        u = clk - k * 1.0; g = (u >= 0 && u < 1.0) ? Math.sin(u * Math.PI) : 0;
        if (clk >= 10) { g = 0.25; }
        rows[k].scale.setScalar(1 + g * 0.12);
        rows[k].position.x = g * 0.12;
        for (q = 0; q < 5; q++) { rows[k].userData.mats[q].color.setScalar(0.85 + g * 0.15); }
        rows[k].userData.lm.opacity = 0.75 + g * 0.25;
        rows[k].userData.gm.opacity = g * 0.28;
      }
    }
  };
  grp.userData.tick(0);
  return grp;
}
function dnaModel() {
  var grp = new THREE.Group();
  var sph = new THREE.SphereGeometry(0.12, 16, 12), cyl = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);
  var mA = new THREE.MeshStandardMaterial({ color: 0x7fd6c9, roughness: 0.4 });
  var mB = new THREE.MeshStandardMaterial({ color: 0xff5a4e, roughness: 0.4 });
  var mR = new THREE.MeshStandardMaterial({ color: 0xeaf3f1, roughness: 0.6 });
  var i, n = 26, y, a, p1, p2, s1, s2, rung;
  for (i = 0; i < n; i++) {
    y = (i - n / 2) * 0.13; a = i * 0.45;
    p1 = v3(Math.cos(a) * 0.55, y, Math.sin(a) * 0.55);
    p2 = v3(-Math.cos(a) * 0.55, y, -Math.sin(a) * 0.55);
    s1 = new THREE.Mesh(sph, mA); s1.position.copy(p1); grp.add(s1);
    s2 = new THREE.Mesh(sph, mB); s2.position.copy(p2); grp.add(s2);
    rung = new THREE.Mesh(cyl, mR);
    rung.scale.set(1, p1.distanceTo(p2), 1);
    rung.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
    rung.quaternion.setFromUnitVectors(v3(0, 1, 0), p2.clone().sub(p1).normalize());
    grp.add(rung);
  }
  grp.userData = { size: 3.4, label: 'DNA double helix. Illustration, not to scale' };
  return grp;
}
function molModel() {
  var grp = new THREE.Group(), atoms = [], i, a, r = 0.9;
  for (i = 0; i < 6; i++) { a = i * Math.PI / 3; atoms.push([Math.cos(a) * r, Math.sin(a) * r, 0, 'C']); }
  for (i = 0; i < 6; i++) {
    a = i * Math.PI / 3;
    atoms.push([Math.cos(a) * r * 1.75, Math.sin(a) * r * 1.75, (i % 2 ? 0.25 : -0.25), i === 0 ? 'O' : (i === 3 ? 'N' : 'H')]);
  }
  var col = { C: 0x3a4a4c, O: 0xff5a4e, N: 0x5b8cff, H: 0xeaf3f1 }, rad = { C: 0.28, O: 0.3, N: 0.3, H: 0.18 };
  var bondM = new THREE.MeshStandardMaterial({ color: 0xbfd3cf, roughness: 0.5 }), cyl = new THREE.CylinderGeometry(0.07, 0.07, 1, 10);
  function bond(p, q) {
    var a1 = v3(p[0], p[1], p[2]), a2 = v3(q[0], q[1], q[2]), bm = new THREE.Mesh(cyl, bondM);
    bm.scale.set(1, a1.distanceTo(a2), 1);
    bm.position.copy(a1.clone().add(a2).multiplyScalar(0.5));
    bm.quaternion.setFromUnitVectors(v3(0, 1, 0), a2.clone().sub(a1).normalize());
    grp.add(bm);
  }
  for (i = 0; i < 6; i++) { bond(atoms[i], atoms[(i + 1) % 6]); bond(atoms[i], atoms[i + 6]); }
  for (i = 0; i < atoms.length; i++) {
    var t = atoms[i][3];
    var m = new THREE.Mesh(new THREE.SphereGeometry(rad[t], 24, 16), new THREE.MeshStandardMaterial({ color: col[t], roughness: 0.3, metalness: 0.05 }));
    m.position.set(atoms[i][0], atoms[i][1], atoms[i][2]);
    grp.add(m);
  }
  grp.userData = { size: 3.6, label: 'Ring molecule, ball and stick. Illustration' };
  return grp;
}

/* ---------- v4 objects: picked for depth. Each has parts spread front to back, so parallax reads instantly ---------- */
function fibSphere(n, r) {
  var pts = [], i, y, rr, th, ga = Math.PI * (3 - Math.sqrt(5));
  for (i = 0; i < n; i++) { y = 1 - (i / (n - 1)) * 2; rr = Math.sqrt(1 - y * y); th = ga * i; pts.push(v3(Math.cos(th) * rr * r, y * r, Math.sin(th) * rr * r)); }
  return pts;
}
function virusModel() {
  var grp = new THREE.Group(), R = 1, pts = fibSphere(46, R), i, dir, st, tip;
  grp.add(new THREE.Mesh(new THREE.IcosahedronGeometry(R, 3), new THREE.MeshStandardMaterial({ color: 0x8fb8b2, roughness: 0.55, metalness: 0.05, flatShading: true })));
  var stalkG = new THREE.CylinderGeometry(0.035, 0.05, 0.42, 8), tipG = new THREE.SphereGeometry(0.11, 12, 10);
  var stalkM = new THREE.MeshStandardMaterial({ color: 0xd9e6e3, roughness: 0.5 }), tipM = new THREE.MeshStandardMaterial({ color: 0xff5a4e, roughness: 0.35, emissive: 0x3a0806 });
  for (i = 0; i < pts.length; i++) {
    dir = pts[i].clone().normalize();
    st = new THREE.Mesh(stalkG, stalkM); st.position.copy(dir.clone().multiplyScalar(R + 0.19)); st.quaternion.setFromUnitVectors(v3(0, 1, 0), dir); grp.add(st);
    tip = new THREE.Mesh(tipG, tipM); tip.position.copy(dir.clone().multiplyScalar(R + 0.43)); grp.add(tip);
  }
  grp.userData = { size: 3.1, label: 'Virus particle with spike proteins. Illustration, not to scale' };
  return grp;
}
function rbcGeometry() {
  var prof = [], i, n = 18, t, r, h;
  for (i = 0; i <= n; i++) {
    t = i / n; r = 0.02 + t * 0.48;
    h = 0.07 + 0.16 * Math.pow(t, 2) * (1 - Math.pow(t, 6)) + 0.05 * (1 - t);
    prof.push(new THREE.Vector2(r, h));
  }
  for (i = n; i >= 0; i--) { t = i / n; r = 0.02 + t * 0.48; h = 0.07 + 0.16 * Math.pow(t, 2) * (1 - Math.pow(t, 6)) + 0.05 * (1 - t); prof.push(new THREE.Vector2(r, -h)); }
  return new THREE.LatheGeometry(prof, 32);
}
function cellsModel() {
  var grp = new THREE.Group(), g = rbcGeometry(), cells = [], i, c;
  var m = new THREE.MeshPhysicalMaterial({ color: 0xc8241c, roughness: 0.35, clearcoat: 0.5, emissive: 0x2a0402 });
  for (i = 0; i < 34; i++) {
    c = new THREE.Mesh(g, m);
    c.userData = { x: Math.random() * 4 - 2, y: (Math.random() - 0.5) * 1.6, z: (Math.random() - 0.5) * 2.4, sp: 0.25 + Math.random() * 0.25, rx: Math.random() * 6, ry: Math.random() * 6, w: 0.4 + Math.random() };
    c.scale.setScalar(0.55 + Math.random() * 0.25);
    grp.add(c); cells.push(c);
  }
  grp.userData = { size: 3.4, label: 'Red blood cells flowing through a vessel. Illustration', noSpin: true,
    tick: function (t, dt) {
      var k, u;
      for (k = 0; k < cells.length; k++) {
        u = cells[k].userData; u.x += u.sp * dt; if (u.x > 2.1) { u.x = -2.1; }
        cells[k].position.set(u.x, u.y + Math.sin(t * u.w + u.rx) * 0.06, u.z);
        cells[k].rotation.set(u.rx + t * 0.3 * u.w, u.ry + t * 0.2, 0);
      }
    } };
  return grp;
}
function neuralModel() {
  var grp = new THREE.Group(), layers = [5, 7, 7, 4], nodes = [], L, i, j, z, y, nm, pts = [];
  var nodeG = new THREE.SphereGeometry(0.11, 16, 12);
  for (L = 0; L < layers.length; L++) {
    z = 1.2 - L * 0.8; nodes.push([]);
    for (i = 0; i < layers[L]; i++) {
      y = (i - (layers[L] - 1) / 2) * 0.36;
      nm = new THREE.Mesh(nodeG, new THREE.MeshStandardMaterial({ color: L === layers.length - 1 ? 0xff5a4e : 0x7fd6c9, emissive: 0x0d3a35, roughness: 0.3 }));
      nm.position.set((L - 1.5) * 0.25, y, z); grp.add(nm); nodes[L].push(nm);
    }
  }
  for (L = 0; L < layers.length - 1; L++) {
    for (i = 0; i < nodes[L].length; i++) { for (j = 0; j < nodes[L + 1].length; j++) {
      var a = nodes[L][i].position, b = nodes[L + 1][j].position; pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    } }
  }
  grp.add(lines(pts, 0.5, 0x9fe3d9));
  var pulse = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  var pulses = [], k; for (k = 0; k < 10; k++) { var pm = pulse.clone(); pm.userData = { L: k % 3, a: Math.floor(Math.random() * 7), b: Math.floor(Math.random() * 7), p: Math.random() }; grp.add(pm); pulses.push(pm); }
  grp.rotation.y = -0.9;
  grp.userData = { size: 3.2, label: 'Neural network: signals moving layer to layer. Illustration', sway: true, swayAmp: 0.5, swayBase: -0.9,
    tick: function (t, dt) {
      var q, u, A, B;
      for (q = 0; q < pulses.length; q++) {
        u = pulses[q].userData; u.p += dt * 0.7;
        if (u.p > 1) { u.p = 0; u.L = (u.L + 1) % 3; u.a = Math.floor(Math.random() * nodes[u.L].length); u.b = Math.floor(Math.random() * nodes[u.L + 1].length); }
        A = nodes[u.L][u.a % nodes[u.L].length].position; B = nodes[u.L + 1][u.b % nodes[u.L + 1].length].position;
        pulses[q].position.lerpVectors(A, B, u.p);
      }
      for (q = 0; q < nodes.length; q++) { for (u = 0; u < nodes[q].length; u++) { nodes[q][u].material.emissiveIntensity = 0.6 + 0.6 * Math.sin(t * 3 + q + u); } }
    } };
  return grp;
}
function atomModel() {
  var grp = new THREE.Group(), i, p, nuc = fibSphere(12, 0.22);
  var pM = new THREE.MeshStandardMaterial({ color: 0xff5a4e, roughness: 0.3 }), nM = new THREE.MeshStandardMaterial({ color: 0xd9e6e3, roughness: 0.4 }), sg = new THREE.SphereGeometry(0.16, 16, 12);
  for (i = 0; i < nuc.length; i++) { p = new THREE.Mesh(sg, i % 2 ? pM : nM); p.position.copy(nuc[i]); grp.add(p); }
  var orbits = [], k, ring, e, tilt = [[0.3, 0], [1.25, 0.6], [-1.0, -0.7]];
  var eM = new THREE.MeshBasicMaterial({ color: 0x7fd6c9 });
  for (k = 0; k < 3; k++) {
    var o = new THREE.Group(); o.rotation.set(tilt[k][0], tilt[k][1], 0);
    var rp = [], a; for (a = 0; a <= 64; a++) { rp.push(Math.cos(a / 64 * Math.PI * 2) * 1.5, 0, Math.sin(a / 64 * Math.PI * 2) * 1.5); }
    var rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
    o.add(new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0x7fd6c9, transparent: true, opacity: 0.45 })));
    e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), eM); o.add(e); orbits.push({ e: e, s: 0.9 + k * 0.35, ph: k * 2 });
    grp.add(o);
  }
  grp.userData = { size: 3.2, label: 'Atom: nucleus and electron orbits. Illustration, not to scale',
    tick: function (t) { var q; for (q = 0; q < orbits.length; q++) { var a2 = t * orbits[q].s + orbits[q].ph; orbits[q].e.position.set(Math.cos(a2) * 1.5, 0, Math.sin(a2) * 1.5); } } };
  return grp;
}
function earthModel() {
  var grp = new THREE.Group(), i, la, lo, pts = [], R = 1;
  grp.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.97, 40, 28), new THREE.MeshStandardMaterial({ color: 0x0f2d33, roughness: 0.8, emissive: 0x041214 })));
  for (la = -80; la <= 80; la += 8) { for (lo = 0; lo < 360; lo += 8 / Math.max(0.25, Math.cos(la * Math.PI / 180))) {
    var a = la * Math.PI / 180, b = lo * Math.PI / 180; pts.push(Math.cos(a) * Math.cos(b) * R, Math.sin(a) * R, Math.cos(a) * Math.sin(b) * R);
  } }
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  grp.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x7fd6c9, size: 0.035 })));
  var sats = [], k, tilts = [0.45, -0.8, 1.35], rad = [1.45, 1.75, 2.05];
  for (k = 0; k < 3; k++) {
    var o = new THREE.Group(); o.rotation.set(tilts[k], k * 0.9, 0);
    var rp = [], q; for (q = 0; q <= 72; q++) { rp.push(Math.cos(q / 72 * Math.PI * 2) * rad[k], 0, Math.sin(q / 72 * Math.PI * 2) * rad[k]); }
    var rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
    o.add(new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0xff5a4e, transparent: true, opacity: 0.35 })));
    var sat = new THREE.Group();
    sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.16), new THREE.MeshStandardMaterial({ color: 0xeaf3f1, metalness: 0.4, roughness: 0.3 })));
    var panel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.01, 0.1), new THREE.MeshStandardMaterial({ color: 0x2b5cff, emissive: 0x0a1844, roughness: 0.3 }));
    sat.add(panel); o.add(sat); sats.push({ s: sat, r: rad[k], v: 0.5 / (k + 1) + 0.2, ph: k * 2.1 }); grp.add(o);
  }
  grp.rotation.x = 0.25;
  grp.userData = { size: 3.6, label: 'Earth with satellites in orbit. Illustration, not to scale',
    tick: function (t) { var z; for (z = 0; z < sats.length; z++) { var a2 = t * sats[z].v + sats[z].ph; sats[z].s.position.set(Math.cos(a2) * sats[z].r, 0, Math.sin(a2) * sats[z].r); sats[z].s.rotation.y = -a2; } } };
  return grp;
}
function pillsModel() {
  var grp = new THREE.Group(), i, c, pills = [];
  var capG = new THREE.CapsuleGeometry(0.16, 0.42, 8, 20);
  var cols = [[0xff5a4e, 0xf3f6f5], [0x7fd6c9, 0xf3f6f5], [0x2b5cff, 0xffd24a]];
  for (i = 0; i < 16; i++) {
    var cc = cols[i % 3], pg = new THREE.Group();
    var halfA = new THREE.Mesh(capG, new THREE.MeshPhysicalMaterial({ color: cc[0], roughness: 0.25, clearcoat: 0.8 }));
    pg.add(halfA);
    var band = new THREE.Mesh(new THREE.CylinderGeometry(0.163, 0.163, 0.38, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: cc[1], roughness: 0.25, clearcoat: 0.8, side: THREE.DoubleSide }));
    band.position.y = -0.12; pg.add(band);
    var ang = i / 16 * Math.PI * 2, rr = 0.6 + (i % 4) * 0.35;
    pg.userData = { a: ang, r: rr, y: ((i * 7) % 9 - 4) * 0.22, s: 0.15 + (i % 5) * 0.05, rx: Math.random() * 6, rz: Math.random() * 6 };
    grp.add(pg); pills.push(pg);
  }
  grp.userData = { size: 3.4, label: 'Medication capsules. Illustration', noSpin: true,
    tick: function (t) { var q, u; for (q = 0; q < pills.length; q++) { u = pills[q].userData; var a2 = u.a + t * u.s; pills[q].position.set(Math.cos(a2) * u.r, u.y + Math.sin(t + q) * 0.05, Math.sin(a2) * u.r); pills[q].rotation.set(u.rx + t * 0.6, 0, u.rz + t * 0.4); } } };
  return grp;
}
/* ---------- heavy-lift rocket: stainless two-stage, procedural, no brand marks ---------- */
var _rocketEnv = null;
function rocketEnv() {
  if (_rocketEnv) { return _rocketEnv; }
  /* a small studio scene for reflections, so brushed steel reads as metal instead of black */
  var es = new THREE.Scene(), i;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: 0x55666b, side: THREE.BackSide })));
  var lp = [[0, 6, 4, 0xffffff, 9, 4], [-6, 2, 3, 0xdff7f3, 5, 6], [6, 1, 3, 0xffffff, 4, 6], [5, -1, -4, 0xffb08a, 4, 3], [0, -7, 0, 0x2a3b3f, 12, 2]];
  for (i = 0; i < lp.length; i++) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(lp[i][4], lp[i][5]), new THREE.MeshBasicMaterial({ color: lp[i][3], side: THREE.DoubleSide }));
    m.position.set(lp[i][0], lp[i][1], lp[i][2]); m.lookAt(0, 0, 0); es.add(m);
  }
  var pm = new THREE.PMREMGenerator(renderer);
  _rocketEnv = pm.fromScene(es, 0.04).texture;
  pm.dispose();
  return _rocketEnv;
}
function rocketModel() {
  var env = rocketEnv(), i, k, mats = [];
  function M(o) { var m = new THREE.MeshStandardMaterial(o); m.envMap = env; mats.push(m); return m; }
  var R = 0.22, BH = 2.2, RH = 0.12, SH = 1.3, NH = 0.62, PAD = 0.42;
  function canvasTex(w, h, draw, rx, ry) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); return tx; }
  var brushed = canvasTex(256, 64, function (x, w, h) { var j; x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h); for (j = 0; j < 900; j++) { var g = 120 + ((j * 97) % 100); x.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',.35)'; x.fillRect((j * 131) % w, 0, 1, h); } for (j = 0; j < 40; j++) { x.fillStyle = 'rgba(60,60,60,.18)'; x.fillRect((j * 389) % w, (j * 53) % h, 18, 2); } }, 3, 6);
  var hex = canvasTex(128, 128, function (x, w, h) { var r = 9, rw, rh, cx, cy, j; x.fillStyle = '#1b1e20'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,.9)'; x.lineWidth = 1.6;
    for (rh = 0; rh < 10; rh++) { for (rw = 0; rw < 9; rw++) { cx = rw * r * 1.75 + (rh % 2) * r * 0.875; cy = rh * r * 1.5; x.beginPath(); for (j = 0; j < 6; j++) { var an = Math.PI / 3 * j + Math.PI / 6; x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } x.closePath(); x.fillStyle = 'rgb(' + (24 + (rw * rh) % 9) + ',' + (27 + (rw * rh) % 9) + ',' + (29 + (rw * rh) % 9) + ')'; x.fill(); x.stroke(); } } }, 6, 10);
  var steel = M({ color: 0xe4e8ea, metalness: 0.88, roughness: 0.3, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.002, envMapIntensity: 1.55 });
  var steelDark = M({ color: 0xb4babd, metalness: 0.85, roughness: 0.38, envMapIntensity: 1.3 });
  var tile = M({ color: 0xffffff, map: hex, metalness: 0.05, roughness: 0.82, bumpMap: hex, bumpScale: 0.004, envMapIntensity: 0.3 });
  var seam = M({ color: 0x6d7376, metalness: 0.9, roughness: 0.5 });
  var engineM = M({ color: 0x3a3f42, metalness: 0.8, roughness: 0.45, side: THREE.DoubleSide });
  var padM = new THREE.MeshStandardMaterial({ color: 0x5b6266, metalness: 0.7, roughness: 0.55, envMap: env });
  var towerM = new THREE.MeshStandardMaterial({ color: 0x3d4447, metalness: 0.6, roughness: 0.6, envMap: env });
  function add(p, mesh, x, y, z) { mesh.position.set(x || 0, y || 0, z || 0); p.add(mesh); return mesh; }
  function soft(stops) {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), j;
    for (j = 0; j < stops.length; j++) { g.addColorStop(stops[j][0], stops[j][1]); }
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  }
  function flameTex(stops) {
    var c = document.createElement('canvas'); c.width = 4; c.height = 128;
    var x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128), j;
    for (j = 0; j < stops.length; j++) { gr.addColorStop(stops[j][0], stops[j][1]); }
    x.fillStyle = gr; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c);
  }
  var coreTex = flameTex([[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(235,245,255,1)'], [0.65, 'rgba(160,200,255,.55)'], [1, 'rgba(255,255,255,0)']]);
  var outTex = flameTex([[0, 'rgba(255,220,150,1)'], [0.15, 'rgba(255,170,80,.9)'], [0.55, 'rgba(255,110,40,.55)'], [1, 'rgba(255,80,20,0)']]);
  function plume(w, l) {
    var p = new THREE.Group();
    var core = add(p, new THREE.Mesh(new THREE.CylinderGeometry(w * 0.67, w * 0.08, l * 0.55, 24, 1, true), new THREE.MeshBasicMaterial({ map: coreTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), 0, -l * 0.275, 0);
    var outer = add(p, new THREE.Mesh(new THREE.CylinderGeometry(w, w * 0.2, l, 24, 1, true), new THREE.MeshBasicMaterial({ map: outTex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), 0, -l / 2, 0);
    p.userData = { core: core, outer: outer };
    return p;
  }

  /* ----- booster ----- */
  var booster = new THREE.Group();
  add(booster, new THREE.Mesh(new THREE.CylinderGeometry(R, R, BH, 48, 1), steel), 0, BH / 2, 0);
  for (i = 1; i < 12; i++) { var ring = add(booster, new THREE.Mesh(new THREE.TorusGeometry(R + 0.002, 0.0035, 6, 48), seam), 0, i * BH / 12, 0); ring.rotation.x = Math.PI / 2; }
  for (k = 0; k < 2; k++) { var ca = k * Math.PI + 0.3, ch = add(booster, new THREE.Mesh(new THREE.BoxGeometry(0.035, BH * 0.7, 0.03), steelDark), Math.cos(ca) * (R + 0.012), BH * 0.42, Math.sin(ca) * (R + 0.012)); ch.rotation.y = -ca; }
  for (k = 0; k < 4; k++) {
    var fin = new THREE.Group(), fa = k * Math.PI / 2 + Math.PI / 4;
    fin.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.02), steelDark));
    for (i = -2; i <= 2; i++) { var bar = add(fin, new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.115, 0.024), seam), i * 0.035, 0, 0); bar.rotation.z = 0.7; }
    fin.position.set(Math.cos(fa) * (R + 0.1), BH - 0.16, Math.sin(fa) * (R + 0.1)); fin.rotation.y = -fa + Math.PI / 2; booster.add(fin);
  }
  add(booster, new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.04, 0.1, 48, 1, true), steelDark), 0, 0.05, 0);
  var bellG = new THREE.CylinderGeometry(0.018, 0.034, 0.07, 18, 1, true), rings = [[0, 1], [0.07, 6], [0.15, 12]];
  for (i = 0; i < rings.length; i++) { for (k = 0; k < rings[i][1]; k++) { var ba = k / rings[i][1] * Math.PI * 2; add(booster, new THREE.Mesh(bellG, engineM), Math.cos(ba) * rings[i][0], -0.03, Math.sin(ba) * rings[i][0]); } }
  add(booster, new THREE.Mesh(new THREE.CylinderGeometry(R, R, RH, 48, 1, true), steelDark), 0, BH + RH / 2, 0);
  for (k = 0; k < 16; k++) { var va = k / 16 * Math.PI * 2, vent = add(booster, new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.01), tile), Math.cos(va) * (R + 0.004), BH + RH / 2, Math.sin(va) * (R + 0.004)); vent.rotation.y = -va + Math.PI / 2; }
  var bPlume = plume(0.26, 1.5); bPlume.position.y = -0.07; booster.add(bPlume);
  var glow = new THREE.PointLight(0xff9a50, 0, 3); glow.position.y = -0.35; booster.add(glow);

  /* ----- ship ----- */
  var ship = new THREE.Group(), y0 = BH + RH;
  add(ship, new THREE.Mesh(new THREE.CylinderGeometry(R, R, SH, 48, 1), steel), 0, SH / 2, 0);
  for (i = 1; i < 7; i++) { var r2 = add(ship, new THREE.Mesh(new THREE.TorusGeometry(R + 0.002, 0.003, 6, 48), seam), 0, i * SH / 7, 0); r2.rotation.x = Math.PI / 2; }
  add(ship, new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, SH, 40, 1, true, Math.PI / 2, Math.PI), tile), 0, SH / 2, 0);
  var np = [], np2 = [], q;
  for (q = 0; q <= 28; q++) { var tt = q / 28, rr = R * Math.pow(Math.max(0, 1 - tt * tt), 0.62); np.push(new THREE.Vector2(rr, tt * NH)); np2.push(new THREE.Vector2(rr + 0.006 * (1 - tt), tt * NH)); }
  add(ship, new THREE.Mesh(new THREE.LatheGeometry(np, 48), steel), 0, SH, 0);
  add(ship, new THREE.Mesh(new THREE.LatheGeometry(np2, 40, Math.PI / 2, Math.PI), tile), 0, SH, 0);
  function flap(w, h, y, side, top) {
    var sh = new THREE.Shape();
    if (top) { sh.moveTo(0, 0); sh.lineTo(w, h * 0.25); sh.lineTo(w * 0.8, h); sh.lineTo(0, h); }
    else { sh.moveTo(0, 0); sh.lineTo(w, 0); sh.lineTo(w * 0.75, h); sh.lineTo(0, h); }
    var g = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false }), f = new THREE.Group();
    f.add(new THREE.Mesh(g, steel)); var tf = new THREE.Mesh(g, tile); tf.position.z = -0.01; tf.scale.z = 0.4; f.add(tf);
    f.position.set(side * (R - 0.01), y, -0.007); f.scale.x = side; return f;
  }
  ship.add(flap(0.16, 0.22, SH + 0.12, 1, true)); ship.add(flap(0.16, 0.22, SH + 0.12, -1, true));
  ship.add(flap(0.22, 0.34, 0.06, 1, false)); ship.add(flap(0.22, 0.34, 0.06, -1, false));
  for (k = 0; k < 6; k++) { var sa = k / 6 * Math.PI * 2; add(ship, new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.1, 18, 1, true), engineM), Math.cos(sa) * 0.1, -0.05, Math.sin(sa) * 0.1); }
  var sPlume = plume(0.17, 0.9); sPlume.position.y = -0.1; ship.add(sPlume);

  /* ----- launch mount and tower ----- */
  var site = new THREE.Group();
  var ringM = add(site, new THREE.Mesh(new THREE.TorusGeometry(R + 0.07, 0.04, 10, 40), padM), 0, PAD, 0); ringM.rotation.x = Math.PI / 2;
  for (k = 0; k < 6; k++) { var la = k / 6 * Math.PI * 2 + 0.26; add(site, new THREE.Mesh(new THREE.BoxGeometry(0.06, PAD, 0.06), padM), Math.cos(la) * (R + 0.08), PAD / 2, Math.sin(la) * (R + 0.08)); }
  add(site, new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.04, 48), new THREE.MeshStandardMaterial({ color: 0x2a3033, roughness: 0.9 })), 0, -0.02, 0);
  var TX = 0.68, TH = 4.15, TW = 0.2, tower = new THREE.Group();
  for (k = 0; k < 4; k++) { add(tower, new THREE.Mesh(new THREE.BoxGeometry(0.025, TH, 0.025), towerM), (k % 2 ? 1 : -1) * TW / 2, TH / 2, (k < 2 ? 1 : -1) * TW / 2); }
  for (i = 0; i < 18; i++) {
    var yy = i * TH / 18 + 0.1;
    add(tower, new THREE.Mesh(new THREE.BoxGeometry(TW, 0.015, 0.015), towerM), 0, yy, TW / 2);
    add(tower, new THREE.Mesh(new THREE.BoxGeometry(TW, 0.015, 0.015), towerM), 0, yy, -TW / 2);
    var xb = add(tower, new THREE.Mesh(new THREE.BoxGeometry(0.012, TH / 18 * 1.35, 0.012), towerM), 0, yy + TH / 36, TW / 2); xb.rotation.z = 0.78;
  }
  var arms = [];
  var CATCH_Y = 3.35;
  for (k = -1; k <= 1; k += 2) {
    var piv = new THREE.Group(); piv.position.set(-TW / 2, CATCH_Y, k * 0.11);
    add(piv, new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.07), padM), -0.38, 0, 0);
    add(piv, new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.06), padM), -0.7, 0.045, -k * 0.02);  /* catch pin pad */
    piv.userData.side = k; tower.add(piv); arms.push(piv);
  }
  tower.position.x = TX; site.add(tower);

  /* ----- smoke and flash ----- */
  var smokeTex = soft([[0, 'rgba(255,255,255,.95)'], [0.45, 'rgba(235,240,242,.5)'], [1, 'rgba(235,240,242,0)']]);
  /* lighter smoke on small or older devices keeps the launch smooth */
  var lowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 3);
  var puffs = [], N = lowEnd ? 24 : 46;
  for (i = 0; i < N; i++) {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xdde4e6, transparent: true, opacity: 0, depthWrite: false }));
    sp.userData = { a: i / N * Math.PI * 2 + Math.sin(i * 7.3) * 0.4, v: 0.35 + ((i * 37) % 10) / 22, d: ((i * 53) % 17) / 17 * 1.4, up: 0.05 + ((i * 29) % 7) / 40 };
    site.add(sp); puffs.push(sp);
  }
  var flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft([[0, 'rgba(255,240,200,1)'], [0.4, 'rgba(255,150,60,.6)'], [1, 'rgba(255,120,40,0)']]), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  site.add(flash);

  var stackBase = PAD + 0.07;
  var HB = BH + RH, bp = new THREE.Group(); booster.position.y = -HB / 2; bp.add(booster);
  bp.position.y = stackBase + HB / 2; site.add(bp); site.add(ship);
  var root = new THREE.Group(), inner = new THREE.Group();
  inner.add(site); inner.position.y = -2.35; root.add(inner);
  for (i = 0; i < mats.length; i++) { mats[i].transparent = true; }

  function setFlame(p, k2, t) {
    p.visible = k2 > 0.01;
    var f1 = 1 + Math.sin(t * 31) * 0.06 + Math.sin(t * 17) * 0.05;
    p.userData.core.scale.set(k2, k2 * f1, k2);
    p.userData.outer.scale.set(k2 * (1 + Math.sin(t * 23) * 0.04), k2 * f1 * (1 + Math.sin(t * 7) * 0.05), k2);
    p.userData.outer.material.opacity = 0.72 + Math.sin(t * 19) * 0.08;
  }
  function sm(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  var CYCLE = 26, SEP = 10.2, CATCH = 19.8, clk = { acc: 0, last: null, paused: false };
  var bySep = stackBase + 0.042 * Math.pow(SEP - 4, 2);
  var byCatch = CATCH_Y + 0.07 - (BH - 0.16);
  root.userData = { size: 3.9, sway: true, swayAmp: 0.45, loopSecs: CYCLE, isRocket: true,
    restart: function () { clk.acc = 0; clk.paused = false; },
    togglePause: function () { clk.paused = !clk.paused; return clk.paused; },
    label: 'Rocket launch and booster catch: liftoff, stage separation, the booster flies back and the tower arms catch it. 3D illustration, not to scale',
    tick: function (t) {
      if (clk.last === null) { clk.last = t; }
      var dt = t - clk.last; clk.last = t; if (!clk.paused) { clk.acc += Math.max(0, Math.min(dt, 0.1)); }
      var c = clk.acc % CYCLE, by = stackBase, bx = 0, rz = 0, fl = 0, op = 1, j, s2;
      var sep = c > SEP ? c - SEP : 0;
      /* ignition and ascent */
      if (c >= 2.5 && c < 4) { fl = (c - 2.5) / 1.5; }
      if (c >= 4 && c < SEP) { fl = 1; by = stackBase + 0.042 * Math.pow(c - 4, 2); }
      /* booster: coast and flip, boostback, flip upright, fall back, landing burn, caught */
      if (c >= SEP) {
        if (c < 12.4) { var u = (c - SEP) / 2.2; by = bySep + 0.5 * sm(u); bx = 0.35 * sm(u); rz = Math.PI * sm((c - SEP) / 2.0); fl = c < 10.5 ? 1 - (c - SEP) / 0.3 : (c > 11.2 ? 0.75 : 0); }
        else if (c < 14) { by = bySep + 0.5; bx = 0.35; rz = Math.PI + Math.PI * sm((c - 12.4) / 1.6); fl = 0; }
        else if (c < CATCH) { var d = sm((c - 14) / (CATCH - 14)); by = bySep + 0.5 + (byCatch - bySep - 0.5) * d; bx = 0.35 * (1 - d); rz = 0; fl = c > 16.6 ? Math.min(1, (c - 16.6) / 0.5) * (1 - Math.max(0, (c - CATCH + 0.35) / 0.35)) : 0; }
        else { by = byCatch; bx = 0; rz = 0; fl = 0; }
      }
      if (c > 23) { op = Math.max(0, 1 - (c - 23) / 1.2); }
      if (c > 24.4) { op = Math.min(1, (c - 24.4) / 1.2); by = stackBase; bx = 0; rz = 0; fl = 0; sep = 0; }
      for (j = 0; j < mats.length; j++) { mats[j].opacity = op; }
      bp.position.set(bx, by + HB / 2, 0); bp.rotation.z = rz;
      /* ship: rides on the booster, then flies on and leaves the frame */
      if (sep > 0 && c <= 24.4) { ship.position.set(0, bySep + y0 + sep * 0.6 + sep * sep * 0.14, 0); ship.visible = sep < 7; }
      else { ship.position.set(bx, by + y0, 0); ship.visible = true; }
      setFlame(bPlume, Math.max(0, fl) * (c > 24.4 ? 0 : 1), t);
      bPlume.scale.y = (sep === 0) ? Math.max(0.12, Math.min(1, (by - 0.05) / 1.5)) : (c > 16 ? 0.55 : 0.8);
      setFlame(sPlume, sep > 0.15 && c <= 24.4 ? Math.min(1, (sep - 0.15) * 3) : 0, t + 1.7);
      glow.intensity = (Math.max(0, fl) * 1.5 + Math.sin(t * 27) * 0.25 * Math.max(0, fl)) * op;
      var fx = c - SEP;
      flash.material.opacity = fx > 0 && fx < 0.6 ? (1 - fx / 0.6) : 0;
      flash.position.set(0, bySep + y0, 0); flash.scale.setScalar(0.4 + Math.max(0, fx) * 1.8);
      for (j = 0; j < puffs.length; j++) {
        var uu = puffs[j].userData, age = c - 2.6 - uu.d;
        if (age < 0 || c > 24.4) { puffs[j].material.opacity = 0; continue; }
        var dist = 0.25 + uu.v * Math.sqrt(age) * 0.75;
        puffs[j].position.set(Math.cos(uu.a) * dist, 0.12 + uu.up * age, Math.sin(uu.a) * dist);
        s2 = 0.25 + Math.sqrt(age) * 0.45; puffs[j].scale.set(s2, s2, 1);
        puffs[j].material.opacity = Math.min(0.75, age * 1.5) * Math.max(0, 1 - age / 11);
        var warm = Math.max(0, 1 - age / 2.5) * (c < SEP ? fl : 0); puffs[j].material.color.setRGB(0.87 + warm * 0.13, 0.89 - warm * 0.25, 0.9 - warm * 0.45);
      }
      /* chopstick arms: open for launch, swing shut to catch the booster */
      var close = c > CATCH - 0.6 && c <= 24.4 ? sm((c - CATCH + 0.6) / 0.8) : 0;
      var ang = 1.1 - close * 0.9;
      arms[0].rotation.y = arms[0].userData.side * ang; arms[1].rotation.y = arms[1].userData.side * ang;
    } };
  return root;
}
function stlModel(buf, name) {
  var geo = new THREE.STLLoader().parse(buf);
  geo.computeVertexNormals(); geo.center(); geo.computeBoundingSphere();
  var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe8b7a8, roughness: 0.45, metalness: 0.05 }));
  mesh.rotation.x = -Math.PI / 2;
  var grp = new THREE.Group(); grp.add(mesh);
  grp.userData = { size: geo.boundingSphere.radius * 2, label: 'Your model: ' + name };
  return grp;
}

function meshModel(obj, name) {
  /* any loaded scene (GLB, glTF, OBJ): center it, keep its own materials, give bare meshes a skin tone */
  obj.traverse(function (o) {
    if (o.isMesh && (!o.material || o.material.type === 'MeshPhongMaterial' && !o.material.map)) {
      o.material = new THREE.MeshStandardMaterial({ color: 0xe8b7a8, roughness: 0.5, metalness: 0.05 });
    }
    /* scans often arrive marked fully metallic; with no reflections in the room that renders black */
    if (o.isMesh && o.material && o.material.metalness > 0.3 && !o.material.metalnessMap) { o.material.metalness = 0.1; o.material.roughness = Math.max(o.material.roughness, 0.5); }
  });
  var box = new THREE.Box3().setFromObject(obj), c = new THREE.Vector3(), sz = new THREE.Vector3();
  box.getCenter(c); box.getSize(sz);
  obj.position.sub(c);
  var grp = new THREE.Group(); grp.add(obj);
  grp.userData = { size: Math.max(sz.x, sz.y, sz.z) || 1, label: 'Your 3D model: ' + name };
  return grp;
}
function setModel(obj) {
  if (current) { holder.remove(current); }
  current = obj; turn = 0;
  beating = !!obj.userData.beat;
  holder.add(obj);
  $('hModel').textContent = obj.userData.label;
  placeModel();
}
function placeModel() {
  if (!current || !G) { return; }
  var fit, cz;
  if (G.fold) {
    /* pop 0: behind the fold, about 45: in the crease, 100: out on the lower screen */
    fit = Math.min(S.sw * 0.45, G.L1 * 0.7, G.L2 * 0.7);
    cz = G.L2 * (S.pop / 100 * 1.1 - 0.35);
  } else {
    fit = Math.min(S.sw, G.sh * 0.8, S.depth * 1.4) * 0.62 * (1 - Math.max(0, S.pop - 50) / 100 * 0.6);
    cz = -S.depth * 0.45 * (1 - S.pop / 100);
  }
  current.userData.base = fit / current.userData.size;
  current.scale.setScalar(current.userData.base);
  /* flat: float in the middle of the screen, shadow stays on the floor; fold: stand in the crease */
  var hy = G.fold ? G.floorY + fit * 0.53 : G.sh * 0.03;
  holder.userData.baseY = hy;
  holder.userData.bob = (G.fold || RM) ? 0 : fit * 0.025;
  holder.position.set(0, hy, cz);
  shadow.position.set(0, G.floorY + 0.02, cz);
  shadow.scale.set(fit * 1.1, fit * 0.8, 1);
  buildStage(0, cz, fit * 0.6);
}

/* ---------- image models: DR GPT logo plaque, portrait hologram, your photo ---------- */
var IMG_LOGO = 'data:image/webp;base64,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';
var IMG_HARVEY = 'data:image/webp;base64,UklGRkh0AABXRUJQVlA4WAoAAAAQAAAAfwIAZgIAQUxQSDIxAAABEUeOJEWOqtoGRl38/8GzQJeXc0T/JwDrEgBpLi9NCdc+qFFE3HFxZdqQ5F+jZ6jIz+gqeD3j4gKeqQRPXqwZ4+44XMSalnGDUTP15L1vAhEPGjDnFiGFjbFhf2suaM0FaP2kqAO9SAPZkAAtQECZLrIQkLD0SchESBvIxlNfiAJJgNu4DTH4/6+1AUnaa0RMwFwDGFCatZzmUDWY7BwqdO7kz9JFUpdujejsO2L2IVMrZouzJ6ZVNchGTwFd274C9NjmBPB7mVOHtVHhQlO4qFQ1lQt1zrT0DjX6b0FuJMmRM6QBWr7ov4+8raKc2WxgCkS/IiZgAnBJsq1akiRb+5z73nN/DsHJzNnMNIMaUw+oR9ATKWZmjAzHd+/Z68M9vNvvDRF3OV8RMQG+tm1b5LbWtvO87ruoUepuqcVohtiyE8fhZDAzP8zMzAyL/Dw/gJmWJjPzkwwIDbITs7ixqu77WnAelkuuXoqICcBr27YqSZL2OfeZmWNWNTMzM3drrOEfdEv9A6WV3iozMyVzMGMGOjNDmJmbG9t7796zhUjZzI8WERMwDv+soRk2ol0zBhDkgZ9q7FS+rj7MvqqR3pAO8Q3nQxPrgPSYSCU9mNpggIc7+1ZFevpG6OVzKPPKdBwAEKsZTT6hIi73+J/bHPXYV0/4tdWDL3xH48hmv1Apej0FCAWM18kTEw18EPf9e4XJYOvJ2lf+7y6Kzq98/8sXA3zjr37n8x8YUoHp4WhtdM9PnIjJ0F24sQtVBEF68vWLX46+6dXNhf3Z3/+mJwdbw5//7R+99y/eoEPt4vfSc8E37hBQBQEFxE+ApGPxZ679j29mJibd0pf/9f0/OJ76rd23Hn3PT871qLWv/8rvPP0f373/2veXr90+eDH5z9/Fw/R42GMik0oVmwcpjFcNgxQXruU/difUWrfyWz7973/tU/cGvzu6++jr5/CVc9/1tZ3G1FR0+41f240YjM5P/cCPJI3q/m1UK1l/bNe/PzYONp+sIJWeJjdeja+05t1gPHv+xe1fefeN+IOfeTJTf3/whR8YyElrIF/5ha82WOsrKje/U7kY/632hZ+9yH9+YmXm9R/fvfDFN3/m5hOrPzJuH7qIqXo3CcGHiLye7MhMbweQauVEs4rh9NLm0v6v/FLv4gfiKLahVOasm8d+pl+YzczO55PsMIrSm8D9Tvr2RvaOnHn9zNwPhC9s/qVplzR5mPrMiKpONlDfgwpfteiciQ5fn27J+B29nqqJl8b54aC3snHPR7VEQCElN6mqmPYkcj7COIHuJMzr4+8nnQsPHkS/2f5IVN9x2N8dRTMHnjkmG0UTygEBlYNxY6U93/bj0cHOXo4WHWYORnUXNgF48RR8rkEBCsyDLnd1IMvibDduru6au/534K1/86en4lv76XeHJ0b9nUj0PfIJBboYNezRKdgfRhLX5963/8ahTveRJBlsBTjYaTWU+D+tuQ+h9BjthN36ZuZR0eB8dSpLuqN3a1PvvrqfhoRCkU0oKEwQ7MCLAXytMe7JdBhW6Hs9IAEwNlb3UbP4Pwd6UoFxmleiemOsYqaWMDvtbWtl/sHua1/Pg9AEFO1NKJCj2pNb+9/5+g6j5W4t/kbgUmlMhVmuAMBMjDKn+T/3v6jIvSK3CLKkjqAB1Uthzqvxm63g9t1eBqqUSm1dgWUm9Z3+c6dODQ6+e3dHpCWjUa+uKgaqIN5bif93jQVMZACoS6uqi5evxvfTwfatw91teCeu2REYqJdOtbazM9p6oTsY/Oj3uh7ZIBQAnsT/lwQgUCpSXRwhSOqz631fNw++db8+ZAkzDCJ7AILe5zDjg6e23rmnzerCYqW/98SmIKUljkJbApCnUdJ+/dqV58ehMpekzKdUBizpf1Hieg4elf1eZW5KnQOu04VRCCWOUGLUHyTrrj/cq2h+un2UsjLLyqw09wObM9Gwf7iy+SvfjKb28zgIqxCfIwBx1BaRqXsav8fK1vOnJ+3tk7bMdEuh83nTnJkPTNsdcNDX2HhPeBJwao+c1w0CAey0vr92e6H7NSev4PZRsq9sLQX+9bfXzkinf3jewyUAFAYAlDii+coqg5gNNqqN64+Wc62WyqRCV+ND8DRTq8gf3Hvbvf/lH41ywFkAII76khrzoqJ55+WLJ5/NfOfeWlKDr9PQYzQEKyO3cbF29zfelasHHjAeSjwaydSYhvZOm/dv7TTPCADiaXTNMMuTVrSzf2/zlbO33u1HHlAKiEfFKFeZ0UF/ev/NDxfxbcemoKOJ1pgvP12t8d5o+11Mz+E9iUfpCFMAk3Xy+p3len/b4OmkD1J1cWspjvIsRw7jDPHIpQAwDIeobGb/DBH6GGkUgUgtTG9EzDTup01YJaB81LxuzfmaoY+fuNPqYobJvayqdE7PvG6nFi9O2+q2B7Ku9oMsiKDEI9m015+3nH+4uzA31xs4FzEdjiqt1auf4UFy+J1vbQeZgXU+8aIA8ahuF9OjyvS3fd28HsG64lwSpxjdvPOpqglzaadjABSQeKQb+ntzOv2ts9u9pG3fAkYjpIODB73zm28drtc9vKAQ2rA75NGo0W8l+DUJ0FQctHp24+BSa/8GQaqCRSBhNJzG9Hd998zhZjCvek918QjZ/s5lz/lolAdEMXReNpnr71f6T/71KnyaMM1Kz02/fH2lXemuPXF6fHdk+6aCopgTQbvleX3x4YPB4Nj8SQgnQTWtke2tJ7cuzuVZD6oojhYxSLHL5u0PcLAbPUqr3MXM3q8MzPz5uWwQVwRQLQ5YAM/j+r/9/xcPh4AyORMMa60astmTz3du7tqExgDGFAlAjIOw/29vFbsEppg7k4nMfuVjVyv18/PoZ7UooIKCgjkY7iGcrn2ws1nAnyNLzLzy/HLCm3KykXuqAiwaQNHB4vWD3bt9COhLNrTjU888qK3OeO1EGEBIFM+kRr5YP7h/+xQ1Fr7EqBIOf/0Xf36wcXEUhRQQhZXc+rf/Xc1mYipcCTShHpgXp74ftHtMLJQFhRCevPX28ajZL+DJVEDSkWyOfvTXPlUfVCyJ4pKOlxZWF1bOxJFYH3mn0Pnu6/2ld6dPJx7FNp5vL1z6oANA3ah1mCmg9bnXu7918Y1mgiJLCNBb//Sf95mx9CKQRoOgvhjNdDvdaoaim2vWe3jr2qmOotGJYMLOSuNDL/NcfXs61KKTutm07D3/t+cZSjeyNX9y9eWtH7qTpctRisCz0ABEsfTs7++WFDgxp8f3B7cP/8c//Xv/5p+8zSyDovgeHfzPpaZYy3JIx2PspDu/8/dvXtlFzecowqPR4QdzPoeWQzgA8ihZ/r1zJ3sIWYxAWV6D5iiPkwa+2bkRpQxMIUoK2WjVIFISWUmbA7d95jDM4dQXoWI0v35z5sJsKyiJxEfx6uFr86lJA6IQx+7c8dt3FtbT2YilUAqTnFu+ETKElWKEVEw/SF/75sE2pBSicjqZhkeBtrI1fGl0mAwylMHmbD8ebmfUIpXCsze+8Ie/8qFNKYcazWQ83M59kSIbtebW/H5aChm+Nbs8M+jngBYoSOpHw9du+hLImMHt9lpz1D9AsWZqXvsDH4w9yx/m9Re6u9+70fIsVAaxoX/qC7Ou/IGYDaTY//4daLFS+Kx3NydoWe6oHPzQ+jmbyC4LFUBvT3f3esrQoNx1LkiC3s7gNIo2MwQzlZGqZ8kDlWs7g6UO8hIEnSvLEZ2XkofuN+zJ5UbxSvH2yh/9/Bn6zJQ5BKjhB58Z7wZxITqK1z7+qbMBGJY3xjjAPDGvUwHydrlN9578c3/nlKZ5iQOo7dRa82IKmA0QBj/74+/Oimp54xSYnn1hHlBYXBAR2fnJnx41UeJAwYWF6UFYcxoYRPXK+Gff0jAucYjO2tKr43ozMIlBorMXavsuQmkrNJha656fEqf5RWI0cvWVmXFvVOKEmxcW5tcA5CKBqert9Y9dyGQaLGlUpi490RmkhoAdAifZuxuvLdUJLWkid/hNd+WUB0CEvn73J4cXkh2Us0S7r1lyoaUEwNBs3RjvUNr26qc/9OKtvRoBIvXNZ5sPdssbY/O4XWkYFHitnV0VW94AtYXmPFHobX1lrVbeuOb163tvSKHTXm/9+Y2KkVKGmO3qdlJBrgUuN9F4ZzQkSlp3+Oqvx7PfuT0qcIwq2f6eQksZxfb3v3VD+O50VOCMcvHMxZZnKQOwtnz1dHu+JgVOJGhdun66tBF/8kPL4bKiyNNI7yBgSUNwccHtmGGhU7gH72wHUsoEjWD5/O7XExtpkfNZfK6124qCMgaQ7/zyaLlyQBY5SlzrdDxRyqoqfIxEfZGTPO+cWctRylLrWy8s7rrEoci7bCQbGyosYwDTXbD7KbTQSWjdQd9Ayxg1h7/8U98y0UGxY1Thm9+0KGX9OBvtJouS20IHrxJkvZGnw7ihnD67mWRTVgqdc9Xl6d7YifgLUWkE4yxLUfBVK1MQqMMAcycWp6oVyYodXV6br0fw8Nj9m/fu7x8cBsUOqlPrUwFg/qK4/Y1bO8OMWbEjtbPcMCA8NuxMr860W4Nih9xX68ZAHSaodFemm9ZrrdiZQA9McCjJlLgLrUByEKbYwcInNvdMDuObpADUgmcE0bTBKMFfBSEBTVH0GYWRhRrdhWoasYLDwheFUd0A8BfAKCP1LHiq1LBmUcZSaELBUFnsAITWSCkTTS+ef3bKJTUUe8Kj2m1A/IWZIxwEWvDeUwkA4izqvei+ku44AAXhr+rE9XOqPw4ISlnva9geA8cCZSmjqJjMA+4YIAZlLCN76/uhVYbFzw/21ZQxCX75jU6FjIsemW7f9mEJA686b7Jx1i96qjQWCoi7ANWT1QdeDooeFVCUsarZ9GyrEdlG0QOgYBlD4ez4fiKoFj8FAPoLxOS/8S03GGjh8yBI+Kv2x7fGc9bnLHzIsvEwdQ6T5uP1ZQYJCr96sYGzIJ0Fou22H1s7OAaEnXoSQtVb6KtEIKkrfFRpsmLhr0Q86ss4i4sf/ZCZcxiVnX0BJSh8imx30MtAuou5MZDcJCj8Hu6w7zP4q9s/seYGmSt+NozTPj1IbwFIqEjxU4dOYuCyLodSC5+6YdaeTugyAIQo/oNeZkxoXEasEc/C58bp3u5eTyEOEybiUPg1G2Wjd7bHDh4bxIGChS8Pw727hLrMaEDR4oeZZNvUIKDDVKfjkCj8kaXNPcrZJEEuxU/EGJSzBJQu1aLHsQ9DQ9BhgGw8OBwdA5wbUlHGKnqH2SjLi56nZr3MlzTZ4b2+Z9GjOzi8PyS9ZFVxl8PeQSq28Elg5HuwRghvAUa7mYQserlJuvMxvMxKNGdR7D3YGzsUfuY9nqlHtYqZiLoKsH3LiUALnvb73/jRVw9Xt/7oJ7qqKixRFL291LHw+dHha/99+9Mvdf/sP/3TTyQKy/IEcIFPFSx4o5xvvnrqmlEz/9XftQhVlKYE8BuvqxS+dKdl1cDTHMgnf9+aQksTheGgD4FqsdPcEg/TOJ2bhrcsQ4Rl6LR3a9Q7VBa7/0UqzcIioFqG4AI0qc+6O9sUX+wUfC8Nkub6pihKUSvTnfyj/+Dvf/ZkK0y12P0vMqxUVzYSw1JEtHj5b/7l3/k7fsezc5L644KEgVkxQbUUCfvzP/yVmkKMtQbHRSHQimhKkRb6jxc9CAXU2OMCqGg1B0MpQ9SePAscACoQ4DgZV5BpGQJPt6MhFEqQPE40uvAoQyNjNe4pQBw36yeIUjQpQ+z6HsdMBeJ1q6VIyRX1yOIYwpqUIiFiUx5s4q4hZvjpb4c4iLCGWHHnFCW+75ugDoLICN89KAr5StBBHLQM3T0EwOy3uwjGKe6k1G+omPiHzJSA7h5imA/wUJM77qrTLtLEixHfQQhgmHsIMDV0BxEI2tFFRJvwHQQUtiE+MjV09yAgvR2ADgLTaN89YMT5OhQOKrlJdw8DUK+DHoLazr57kIKTtsBDm/MPTHcPSeCTZtVFiHY6cheVzgsk85HiVV8mDqpgp4EEDyV40qdNGgLgmYi5CARHbUuTBhDaT6FiLgJ0SyPACQONRZBwUUPzCLlBJgvTewGEiypwujgcRJCTBLV4DD+VwUKzLDBZMmwVEDqJVvMXh2oTBvDSUImgi5jhcDXLAJsgGPpPgCSEhzJpaD/uVY0yScjOCSQp6CEQmyqWugDIycG02UFWwkkpUTfvDDRSJgZn5TsacjgpQVpvrYOJUvIWlF4CCJEv7lNkgkBHAIB+onF5bRgwSe5Mw+CnFMHpSlvICSERtmfgqYFW4mJDLNqEEMHDhkD8BCTDYR0WZTIQxuFJroSnFiPsLpTBOBEwltnxJRD0FEAGm6eqMhEISzSGcFcdPVuxQOP4R4pguwF6C7i12AuMmADNpvmiLf6CVwsNRjOOfcJUOV2gwF+LvYYmS+OfIcrZPuguFsJOnUWZbNwjwhSW9+CupMjxZhSzsU8oU/HhGegtQIzFyvm8RHDMgxIHy6Lw2HxxV2uS0rgHYusRKx4j2Fu0WgXk+Nc9Az0GaD1tqSTKuAdUa4geQwy36mDKbdxTfOErQY/Jgj17NCxVxj0boHkGp9XmSgMiGPPV0As+kxBGi9sQcMxDDYMKIA5DS1jdDRpk3MuKI4XCY0k5bQQlxnlCKCdNAPQY0dAvg4axTkwo9SYyg8NKIFkVEXCMIyjYrUHhsjSWZ5mZYlwnhChl/xKkoMeQArSHJuR4RopAQmhd/j4AEIeBgTisZwEypplVIeg/eTkFgbgMKLKzlYIKOI5pnrIM8eEWVAWgywDYvX0GgBi/KWh/Fbh3rT4P1krQZ4jQuHkaEyDjl4BfuDvYW8sg1bwM8FoCS0/OjSTBMcvK2o1L/VrQACPNb0xP/vkBoCKQz+G4RKTKXwMQAUsQfkutPXpzUwCSAMxkXIJOxRDEEiBwXTIrb/zHLiA0oj0ExybqacLrpO8QCMzaxz59njRIflbCxiQTYv8QAgcmKRpd/8dryxsPbrxsjqKNR8mIrQ7oQTD1QWrwx1/60h/9wZf/q8VyTCpRYDiED9PmavT0yYeXllfe/WxKhiXHIVqteykpXei9VS2bDf16iQgZi1LorEHgyGawGOX8LIaM41AkN7ugJwFgnrh7JBWMxUUWn9ThzARG2DlIgIxDg9B90lX6EmjEzkkOJI5BIznfSOJNgEnzOB+VMv7Qeuh34NK8cWRDFY47Ju340ZqYR+FVXRgN4y61OFsrq+pQxNFqqQXJYkMQK09QCQ4FdJZOiUQUXInybBkQl+LCak6aabEBmwsjjCgeFda3I5IRxZbYWg+1WNCjZFzZTByVLDBOUVn2EsKylPL7S9WMigIjY7WV4fYo94mUUKQm7QSGgsKqAdle7oiNMpTRFnC9Vp0KkYJCiHLePfBB5F0ZRaXvdWoAoAUFhEfLjT1pUEarp6QmiHMaYSEhaEwlyZTqUFJbn+3PbAaBIYqJKu1Ga6iRVZZUlKp/a+pQKFJIQLHtyq7LUo+ymmLN7Y4yEwULCH0mU6MdzZ2WVupd6qTO3OZaPEhJh7XD2yTKbFVN951UXBaIFg3A2qi610PJrc7n+6j2EShYMJTeVXjXJCUXAHnQozMBiqeYfP/OWG355Ua96ozJ6YsFFYg6w3uawZZeDG78+jDOcyVYHNRp3rN7d30FTksvhXFOIEYVBdL0xkZvpi4AWHqJcP/7e30IFNCioJLJvZ8CKiMVqHvZpQc3t5PAGvHKYpCa3lL27zw4AhSld+AjefdOOjKkoBhqFvenXvs66vnAAVp62XDZ4J1vb6eHSgiLAKN++7u/2DEuBaAovyXqufv6nXFPsxxaBMBh+9U3a8k2wFIMBcHdX74VVQeOnkVAEtx1ABWKklwBO/zuyEhFUAQ8bTquhUEPZboiu3HztppcyP0pvGaxsWmpBrXy7XfsaOxRAMhhD3E1R6luLcN0nBhkRADO0VujIKClGTSQbP/0ptrI7M+DaY+NLFeU6KrIkmzzOYwz7o+om8b27sjU4Qd5WQY4TKXd9ykD2Z8yqnYbP8HEVdzYlWcIpDfzdFCxZn8I1D995le+cyDIZ3SU+RgZxsEovNyx42B/BggXL/hfSIfD2CSDTFxMbCRhqucXYe3+AHrWLo77h7eikXXwce+ypDp7v+d8HiRA5J3G4/fzvbPB3FmHpRg8wnj+tU7lnjQSAI4bXxH/4qCz0K10ByjHu9033vzifwmG1XFgAZAYTbUff/PjL+8qrRyzuOmufCzvxhhyyDBm5+dfWHnzgxXAWlOCybb/9O8yjQq9RQqhx6jnb/7ZtoaR0dKLqXn2T81/e4a5VQ3BtMOs+3WH//k3G/kwLb2I6MxvuXqzMpXnMIixQDr5Nrb+5G8NbYVll5/+HU9/K1lxYQgpDkyhMaNh/R9rPoiSsiva+hLvR+2x0sPHAMpoWOX0ozprFUnLqyg55Nqfa40v3jbTcKqwGICy/0WM5NmVpHIw1NJKBeh8ZmXU90EKNSiYRRWI07PjQ0GJLQTPfGbVB6PEgCiapJLJUrVvUi2zzv7WBafVcTVAMS33TWPUH/rSqlL5wHPwAA0LCr1GifcorQvnPtryw8SrQVGNQq1V97WUUinmwW+5RqFKhIJKqKqs5haElVDKJRPlHs9NQ/Mwr7KoYHg9bCHwtLGNoeVSrtj64EA9AlUUV9KJDeMxokAk92VSlOcIftspKCgotj6XlUV11jm6MknoEF/+oILeFhwa+MZMJQ3i3JRKEOXlD1YBCIquIqhXa0ZiUzIZg6c+mLkQxhcdhlElj3BPIvWeLI1Cn578nA6Q09qiA4hJG6vR/u7+2Fspg/iQpMkn1uCpzqD4qnP0DI0aehuw/DHGA7n9+MvqvPFWi5CXTC5da7paDCcofQ2hkPDqJ6yOQ6pFAaaFby8vnxDNcu9Z8tAKYDlz9eUY8IEGKMR0Wgv95qXp1KhqyQMQJglfeKXrkUVOUJAZ+fGhvXB9vZqTZKlDwGP25CttwPtATVES443pT730bNORAhgJSpsgGGHt878fABiAKMw0Nqwl9TO/90WfQxEmVS1rnK9f/dJ65omHCxREvNrMn/7tv7UzjnQ0HihYztjlj3ypCk8UbzGm3mwGm7/lt1yK+xKDLGNslLeeWwyVTgsYOFCIhv13/v/xYHpoACB0E1qondu6MNPpg4Yo5gJrEKSl/35voaqFESE6CQWqC9deevZCaPt5pijqIkWhlPbtK//dqxQjoHQQ6xWKRuMzF55dq3vElmOvRQ0LSZUsWP2rG88ObNY6BlQYHYKAeH3IOKBy6tmLX2xaeBWYWFDoBTCBMO1d+fBuS0toVDG6AxUgACiQzJy/du3cAgnQAKoo/AQAC+nl/3263MPUbOwbCQgdQaBKQAE7u3D1/PNnEiAnvYoSPBYIYpxC69HTpZWVbk0ZLSk9gVQFYKrLl66eX5ltA8BYRcQ74jhIQFoztViO2N+5e3WhXgIQgfmBABpj9fr62aW5bmihzlC9GuLYSImBCYHdrKw/vntnrxymLOR0AwALT5x78lpSS5yYVJFXDY6dBARWlKlCW7v3+P52CR+kAqivX3vqykK1oqCB5ICQx4/Pt1giqyE1tu7cXNgGQErs1Fj/WI4CBRqL6x/qri01LA00AEgcZxMSRSUAvfWTdxfW9lVi4yH6GI4CgEln8/L1s1NRFbBQiAUAHmdAAlACAvQ2Hw0f3NvNAHiAfEwm+h6khw2fPXfx/HwcKI2K2BgGII69BBUACEG8slLDr/qxEwghj8VoPABRaGXjuWefmgU8w6oEhpSQOC7TBCIApbG5tbXo79/aVVXwMRkesp1rH7i+0NqjTxFGDEMhjtUETDQFKmz12sUT7cHt+0MopApJhO+rCDiFbeJjX2h0amqy2GxjspO7+ZiqglSAW68+eat9VGIKESKJJuAFFOlB0zxx/vmT7QBhbI2dnIC5sxtiUAoAdF7cuPf8JKpWsmHKKhxeHBEKUAlF2Fy7Pn92cc6kfio0EbKSadDdDQpBEYAQ9Ffvb12tt7uAioIJYhdDoAIQj/b82YunzvhAnE5VYIQIuBe01wBCOAi3F58+2usBgBLgBdHD4k+uXT61Ml0JjI2qYSAKAnI/8LmEMKmCo70Xdx8dbePCmKRSq+3l2sfWK21ro6ZIEAgUxONF0qJVFAGwg43Df2men+SKBF7o0ILeqXQWNs6da3caAaPpMFelQonHkmlU1LIU1LC0u/LZi70hoOTFDKPMAU41ajXPnppfWar7Vj0U1dziYeLxJEsSZcgEZOtwa//OxymHgBISL1isdxCvmrTWtrZO11mpVMIIHo9JkxmgFQA77zx/sF4CEixYuhihihCaEkJpnJ59YmM2aU1JEljxAMHHIiQhyURiqDRf3nmwsAO1QCFI4r4DIlRwjCCePT2nh0tTSdyIIMRj12QShBAU2/tvPdhtQCqRRA7lnsMYl2UerHXOz+W3vuvmalULBRXgYxZShDmqIkBr6/bVhycQIUfiniP3XpKEl1fr925sm2BYE6USj2UpNAQALLJQ7t+/unQPUCf3nT5oz63M4s79g8wDgIcAyscxAAjkrGQoU1XRefXmiwcbvFT3C0IGoXR7aW46Tofjw4ED1AvxuDdRVEiJkgGdxetfeysAUWu9PwgSEJHDo2er9fFwuDvEw0oQj4dJIUGrYvS///Pf/3Jk49WKWJX7AYCEQqOZc9dPfbB9cLyt8hW4NwKMfLmyFPVnKzcfnJQQCYwXBKTkCE6evn5+pXq4z37SBhnEffOutJbiUKT37PK9nTYgarwQAMxM+9THuvONyvSqAknhXnpXCsVQqi3RVvPW/ecHJS4AqUA0d3rr1InTWVAPUMW9dhJLMRaQmraeX7v/smMQcBIjPQjQA5w9de36yUZtSpAxUCvoHgtSTgvTSPXpeR1uXX3yfwNCQTEAwgnKBJmEGDmZObXxu6Zbrch7JagMiXtvI0kzqmiQj298vDZCZapvATAKj0ugMU7j7tZLl2eacUWFQgLEPTmNYiaAQHqrlz5eagFz1V6EmuhxyKgadQifeOryk6cSgKCCCj4+AyHx84YyE/ev3L7bPhdJoOmxiArY5tmzHznbbhqKoxCP4UkFiBFYYey+vH35cQ4AtHrsIQHTuXT12fN1SULCEYLH+mU+yqozrbUbnyw1o5jA+2ONQBVY/vTqldNTQeBzWEKgfIzHNKpkkjTqYG/h3fvtzDp3HCEg4jxBj6mTZ5/5bKWqeRZb5C4QPN5nDArAZDCcmlt9vJi6HkQBHisIEdJ7r0D30tMvPRcDCipRIjIJYpxls17N43c8jcAqAehOAAKIXYrq7MtbV05MZxIrASXLBCQQSCXq1bk7+Ti1QI5jIilKRJqG5z98/UolUaU1CgBEmUgAECAIonnbTUa9oTfKY4GEHilQ6Vz+6PNrsVWfIRQ8RJSMBKiAz4O8PjVd4/gAAO8AIDRoV5/88PtWc6UFCL4mcEgjAKayyEOn/fQvhrs9sdTCBwTnXrr4/hX41IajSgbfNJBiJoOUzQzubd16uKEeRZ30MMyBztln3rfZbjKzAu9UxTcAKIAJkedlc/3Fyb1dAjSFi1Qg5AiVJ7+6/MQyHEkFQApclEJiqNmwfbF3WOvnCoJSrEJ1DjJz7bmXt4zxfhRbxUNwVINEsqELp+N0O6MHFSxMBBTV6adefH6jkZNKNQ8R5SoBoaMyqs2u3cydktSiBGB65jNnzy1XEhglBQqibCVpqhzteo26W7sz5nCAIkQARuL2iWfPbHWqLpWqBRREKUuCGKc2iAhdWG7bwcBL4RFVmO6TLz6zVDMqYnIJIBalrhVJ+5lE1anGzMzPx5mCUkREFSAUqPBz77vSMmEtVAgABVHqkrQ2aVQi51lbnL7axI6zYQ5AtFAY5hB421jdWn//QhAzigkQZTHp1NGnGtZqVtEf5gLCirI4wKiHdE9fPXdirkUmgQFAlMYKrwBz04pCN3U+GboDRRxrhsJIBarTl17prncrQRwZITyJEpkkwNQ21OVhEk0lfR27PMsBmAJA0qFx6sqVJ1adRDaMDEppiuYm8KDH7sHm5YX+wa4nGTziBJAO6Fx86cL6QuADawIzRkApoQAIQ6rLZWRXokG6IOG4p1nAR5YMRaGozW98bX6pFVsv1oiHpwjKalGIIK6GeR8Lrpofdm1fYY0A5CNHILnAxyeuf3xrXr2xEJTmFphfTyc/qElwIEE1GNMQ+ggRqJooGQ917fnnLszGTUhowdLMMpn61WWc2ZVTt8J9SuoEjxRa58V6i5ff//71UBlDDaCgkwHGPm2mOdver97d2/WaCwB9FNCqegUjn8rFra8sdGcIpYIo240gwzg4iDM/2j/0FJB65FElcQSR5Rpc+OrnF0XFBYJS3iLlPTLv43R310U+s4HTow5gbCTLXattL3zs+VXvBWlsFCzhrhpijB3u3a/c/TXs57QOR7sJw2EaYnbrRHRmCTPdKQcxAUp9kg7ZYFTb/m5+Y4igYgAeYbZq9/OFE08+fz4Oay5SC9IoWOYB8NBcORxI2Gm1+iNA9agKvUnGw8Zvvvpcsx6DIAFAQZT+9IBE86c3ZrtBvpsD1h9Nwkh9+NIf2egaREK8txKTgMKomlgv0yerD3YBj6M5IkbdT3/kbGUmcGoCpVKJCUGFyHhvbJOo0ek9yHBEJy6LPv/7LqZh3WCIBBOFhNCNAmv2Kiut/G56RJHh+T/3YRMGgHe0kwUA4b3JgwjSbt+/cVTpqb/+cnT7rEKIiURSJVCO4rX4m6I2UD1qwC/9iVVxXS+cUACQ5yZBWElfy7y3Hkcsde3vP18NmHghJhcZhLZSrfzqYEAeOWqvh/usd6JrDAJbqdTWnuqATvVooS5toHfBeedAqDW2eWnBKo7eha4LxvGc7pGBDc+1qXrk2Kff6dfLxdg/eFi7vpwQRyz99NfyLDuodI8USLTwwspRQ29bdywwZf/wsKbxhlEeKUD9xB4Au4eggV89WYceKdTKyTGgSRdJ11u52ASPFKC5AXBCgl4a1bPL1CNFETaRC/sIEDmmqThSKaf3QZBOkoGb/1j7SKFLlsYQTEpSDGpPzx4pQBJlmKCkyzRqHSFGHRoNKCcnAM+lFTk6EDg/VYNS2U341LXPVY8OsSlqD2Fy0iNP1qvgUeEhc01fSSNoEkfmdEr9lx1yRxHVnHvuY/bIUMIxjp4CBCqdQHlEBDkcYdRTQH0wX8GRaR5XbEo/QRgvKzPgEZFiv4LS0SaAXNGdOjIsVLiIldUnPBRTAY7QY+Vu33SUhKaVVTAIeCSYL6aT9Ya+wj0wz0C7M+GRUKemSlNPoVEQWjW+n/MoEF5NJF0lxUam0dTMpUeBa5NJqacAJKg2FsUN/FEApFopdBbWdKY4cjgKNXJemdbRV8DAOK/pkeDC+1PZS7pKqvPLLyaA2CNA08Ez6oreUrW91QYjcwQYV21imKlOVohWNiDlK4BozmPgiclKCz0Fwq8A4WwbNgcnK8Cr7SrsVwFks47Qe0xWymoPVyjzFeDCZoCAOmEB5F4t2MtjvvhSZ//WyExalKFNf/deXpZYHDC9bpEZTFqK2Ct7WHoFrC8jN5WJC0DbPXAujRpfbkMqMomxOnwMZnGYOwNUQjN5EebgGIZYGInmPEFMZGozMJALg6AzC9BwEsPrh+H0wjTAKxs5ghomL8VU/mk7jSycOYwCACcvgI2DV2GND01m+uExWpzaBOonMkSsnz5i6YK9AwB1GMDm8GF4YZgwTvpMsaZoYY588ADJvcbh3w2lLEuRB0dErwH7n7nWZQGtAbjLMANlasuyPYLpNuvh0LwsEq5Rj+HmYbPy0kB0m5liu2F5Nuo0aElLli3B89O8yD4jBvjgU7QoEHsHzfSZCjh+zMJjxd+/76HTwObg0ZBaUpSy/q+3LqLbSPbfWrFkpfKdfw8s9RnYw9t7iwpr/OxThhB9ZgDHa7Sk0vjkDYfoNjMPV3gxRhBnZ38rKOSkxm58/uR9YjGg7+P0IiY5x7o+foKXA6L+4VkFCE5mGOLo/SG1pHMfUkAwqWm1KZ/usWBf+eAiAZITGuS0W7+2WY4aNF8xSkxwJvXozYqWIjDPXoJiktMDX733IarEMrLqZ9sqADmxkaHfPP5rVNAioM2OKgBiclNZdwNu5DJkc4MPTXKanB5tEF6EDy7OgRMeZLanRw3QAugrlyp+4gPa0REgLwCeM3QEdKLD026/sEwx2Lq+7RTgJId8ePzBYxLH/LzDYicw3ismOhiG/WOlWKKyJVUhJjvDtN0T23gB6ExDdJ8mN29sJTQ3QrHUBAJ1HYbU3gcxFGtmILkQQ5boOoV9siERnpvAzGSIpPesmo6fHnp/bWau6mvnAJXu40Dr9fuPaa/VuQEILTzdp9343Q/39l/8jgXW4kmQTPSr7dMtJ9PsFFOhRw/SWsZBEMyeOosM6kCcY3n/GQsMUxumGt2Hrc23297ZAuhlcS+X7D4yv/pd/fUvj9aeHcbRqf7QdCD86TvvfPc7H+1bc6MGQxJW95G15KZOYoFh9UBBqvNwWk6m1exo8iTY94TsPDI9cdpKLZZmBWqiA0yAZppaxrEMzF087XgSBBcP6117sZ94VpojGXpOgmBdnp0Pf3c6jpl2HXhwHOgkiCZ72uVr065IzNtTMQGqMb3dO9UfAjF7D06AAO3dF7/XELI8M6/ERGikD05LUYu05+XgYXoQtBv3xtV29VUyc/VUdiAu9fdlpagxMusws9/BSmZ6kMs3fvbu3unJ6Vkl55SHWXWQVtMOhEjCrQgjz0iYbhzcjn0XQgornDIzjvu1kzfvKTsQYWSoycyz5dmbt4xR/0EY4VaYeYal5mtiM9R92NFMoYBnRIymNr5zoDnpPr1a/2XvaHd5XkvTnMSfr/5ia2eUhHuPtn34/advn5w+z5rM2cOblTYJ1Huo5ZBTRG0K49nIj//2mexm+k/RVO3SBGa2zg8+2XhXN039B4kCGTHr+Psnqd3apv9UhowDrBmpvbNvT+nsQSCLiifmKyv/+rOdPJDuQOy99pdyOoTmA/izo8yo2ehBvfJZ2TFny+s3wihxH9KiZkl5PpTp+JMYi1PZh6gpxKzN268TmKQLjdVJC+H5iFbf3Msm0Ye6DqMv0Jys1eMyZTcCWGLOKb/515HCfYhyfXTx06/96tdtPsBqW8agG1XErtKYsdlUt9qP2NWTmLNiJbfsRyBSIDwbsxpaJlYfks7iyczag+yE7EQynQI0F1mrVdtd6UQTVvWPBBJ4DmHU8mTjnuTh0dejOtJOF3BM5xdZM7sRtYvaVlMLsJmpgtKRxLSdJowNeCaHrzvdohdpQ/1D46qZZ9X6y08ZpexFcI6pK3N1Dh9+dDGVnsSMU4DmUi/f/ZvqaNGR6FflyQ8iR2G5wBgfvXGGWpRuhPHpwf75/mUWZqnp2Tu2J5TqRtp2uARFmwd64z0mMkx2I5o+LWXXzDy9+fhRRtvVEL2o2STbF2Kekq+9S1OOe85+RG39IM1c2D4k3S7S7kfCwzbxHMIe4t/fvBTDPo2O9Nfn/zycv5Bvz4gHx84A2f1I2mxwcvsy2j07mpw4nP0ICK8nzwF7/839nYVFVyoixQwNZf+tVZKQfQlhZhLtwcMmulPZZdiBfFuStb+x+xOvmY7GyzbYNjKsLjYHW2d3UsbX48XHZ398Pga3nFZRK3Sn1qRoXh2c+raaNawxBnUmGXV8/WI847bd2FQSo+xKgMHVT/58fmsktSZA0pWKMqJaH/7e+JaAiFH0p+uYqi/Wk7ld4Xr4fEf2J8MPTx6yPa4Tty3X4XwqdKeuvzg91uZ41K2BrYmVu5M4a0lO5dacxDov1kl/2poQ3BqwWYeyO7GowdXptkLt8KhosjsTiOcTGIWMCYaL9bbKjc5ULi+yGShg7i1cmTKHb+VfNuumzgS8ygp4Ani2sJgPH5R2sbdyfyIAKwy8m7PfdN2w2l8nmfSngYVsybyZW61axzRNPYqQZWGLG4RV3EyivsRCIINBXJuzFWc2sjsBFwA5MBzmFjPLbnSRyb5EIMlKrhWAYjtQ0p9GVNycAgwwOButdCiSibQtJADQnMrsT1xlkTYAlLbcoRACbG7L1zgT1JXYruEbfACQbbDpTetql0LJtUJgWyBwTzLV5z99b5uQvubiDN0EWXSm0/Dnn7y+nyIRBjvDL5HpUeVhfcb1BuSMl8tG/YllAlnYAEZg+lRJIJtraxj1JViCnIWRkt7UCrumXiKEDKSwehKvHCr1VNOj+NMVIwBjIXA/gqygTPaghvFA2mCZ3tRFidCkJ2OO7UDIkKJDLcZYznBgBAbj/kQFSOQwGLEB05+W4jRIfy4hCYExwn2J1ep6TMKTDGAQkBaoG8lpGodHf8lBJ6OEQZCrFqIjFQqRGZetpKG/AUkxlek8Gte2G8mS/mjJ1xliro2exAL0nBLJ9YJctVBPAhJlQslLrUJXKjKms6My8XLBetOwNX51WA3Ic1I3kkjU1gpgZiM6UgHYSpnIK1YBUDdiQEg2MlcPkLAQHakwIprAzNLIfQkSFhjwNQdIWHSkaq0B7NeJlxvUndpKgiLfQDh1JYDA4qaMAKOeRIAVqW7nenEjQ26qTsQgEMqbSAXRj4qrsm5iFbpSWQA3kmaDZMSNGQHuTQCB5qXuBOSbGNKj6oq4sRRRL2J0xZqVrnSj4lrR7Vwb5sbGWT2JrjhuJlxvKgDdyLrNVVk3kWYjsMLMT52IuSrkXud6Yc1FgBH9qK5B3NiQDlXXgG4ivQYQCPc8IG5uDef/Ks1G/w9WUDgg8EIAAHBxAZ0BKoACZwI+YTCUR6Qioici0gmA4AwJZ27YKXdv6uqoIOaXzV1J4yFjniQJxJTF2RRDwIeVf/pY8963lfdj7k3L/lvFtxbP5H2v+p7Cv7X+5fAH/eH1Sf0T/a/tz7tn/h/cb3m/2r1Bv6h/wvXA/7/tH/4r/zexD/Jv8j///ae/9fsrf2r/nfuT7Tv/z9gD/7+oB/5+qn8M7j3Y7qEMa/r00RvFotX/d+cj+N/6v0q/ITl36hP68emP7Kv3H9i/9QBiZx2WVUsoiqaIoCtTzjw9a/SKEHfUf5b4gY6NznWfrW6TklCovyYVF+TCovyYVFx4afyoFkB+yZXP2o53ueiWaWJpYMI39VpjW8I5a3WjHHXysUJALhM74DssqpZRFVLKIqpZRBMk/TNG43EjNM/XYC2euByuheuat6LLFvmvE/JKwazm+nSCRj6vPHfQm/2hqOm6GLHSBWC4hu4T7Oa6EOYfww6vyYVF+TCovyYVF+N9nVxbZ0eYPwdfQfHl0IZR5CfUZWVszuLTFfzLfV0QmWeB3E/iRQ89f3Ac820XBHdojKWgEvSpSTFWD4JUDssqpZRFVLKIqpZQf6cXNo/3VDE6Bp/lcgQAn8uJ0+gd8TLXZ6BQbF5sFBFh5LBrXgyS1M1VuuDpWFlbUHZFRNZPupgQGX1UZQnSzxCAMFfjR49OgU9HNUX5MKi/JhUX5MKi+Tpv2BzMD88Y/Gm4Drgz3H8qAKXG1tnqaOkbEsRjj0yAX+XLuicdVjNLVSdtlavrVWR5D84xNZ84NIjt9vyYVF+TCovyYVF+Sojv6Hv4U3RNCHEPkLpXbjwtogyk9gpyaZOKId60PRzxKyNqob4jIeHRRkCftyOFbZRFVLKIqpZRFVLKHWhFQm2iW37m0SuZjJC/V8ZzvrTW6tkNBVC7g5HDIuguTygniSmRQwNwFc8tkgQLl/h2WVUsoiqllEVUsZxzp2cPqk+En9QpLqZ6Qxms/+Nw7SgDOH2+Un6fEFWauLYp5zvofIJLzrtBWKHABo2cFSBOYn2ePFFLKIqpZRFVLKIqpSvvEgBUiM3wRgBYoTazfNbGLllWAxg/YaWNVWtzbuAxPeRaxFdAnufyyP58grn5APnmedhGHsHqCgwYYzKVQaNbrTeaKze8zorxnqXx+m5pvY4HZZVSyiKqWURVSizRQylfLPM0+M8G01je2J4NPMbTiLgnvznupw2CaqqQ3kQSz+3g59UCd7lvm3aQ33hRRag7SA8G7NaurkrOhDtLDxIMIYzf70pF10RVPFuETsqpZRFVLKIqpZOoUX6VlsVmB+6H+rBVAYKX7S/zns5qiaPp+Kd/DuILuVSFYSTSJdIvC7k5WnfY1ej2F2ctB2v4iVaMiBPWVyR3gkVOrNvJKFRfkwqL8mFRZ9mFpbiww8tv8KgENffXdssfvTqPdhRdTu3o1oEzJB7JhNfRIhTUX7Bv7KG12v1/VsBiVhhAGvLocGHbUhd7XrhOghPfJhUX5MKi/JhUXyYoHqW3Doqhe1ehFvHZyKt94Yaqt8Lki2R6+D6hpFeSdjW4uoth9juP6IGKVmu3bKn5s6hfTYyg9srhFG0WGXeogAjWKpZRFVLKIqpZRFU9GNYIg3WZlBDnduUBZfxHkM80p8bgaQ/rB+9yfIDvZUPch323VPixnAYfzXqx5wQU+PibzsGRfUKAI+RgZ27TcyuMOEBLRRhMKi/JhUX5MKi/JhUBa30tm1Sbky9K2/vntrNYmdcQCHMxIjSbfD/nn92zL/G53CItGKDY/0UsICmi5Sur6fiRspTzNCqWURVSyiKqWURVSyeDx6CzL0cc3xIqARMHQ3Blr52nSSc0v3U2CC+Lim9f7BlEuD94M3rzA7aqREPIyEWR0/jeagJqw1lAsqpZRFVLKIqpZRFU+f53lGYcn76H5VQDUXzt4YpWo9ZGDB+X2FRy4O9ImrleieNJQNP5MACnn4jo6962rIhs2nkwmSwmpdgd5Ke6YVF+TCovyYVF+TCoCAlnArJAUK1PmXOeYRjLB6d+3cznKL17sOkFDdR8lEHdVzG9gZHiLAx02khKmqbp8zVsVg+uBUBPO07LKqWURVSyiKqUjlTI9nPwoiH0vI4KZF1BOdjAkt5n3VOQ0ZuWY1YVHzyCNzGDIXJ20+Usrt3IPgv6/9nG1G88fXYBBRIut+SUKi/JhUX47SYhg3ILq98CRvTwAIAmo/+jFBLI1H3gPNz9srm394zXRReXUusn50sHU8gdWdvkfOF0JArNz/ELK80w9QlJ28g1VpaDWzjssqpZO46FgiczUXlgKktU75+ITOXW1fKzrwsx85ioZZNQ09SDJcgKFVmS8mt3yBqA034kri8kozXae7atkIOdEyd8OyyV6jzaATERORpW/BSqjFlXTCTx09cOtgSuV7fyj8k2pbVAJ08l7d/MwoWHk5BFyWc3/tO6ehhFMDFtS1mdW8KHwkewgf1nljtBcnuIT4C3fQtln6E5KOW7hgAWHVy4LyQj/UvtMMIBzoVIzbt3NWZym0NCxIuGmcxK/4hdEk+UP9hLqa2Fd4iST0jeW8WoaBYj4l/KErNMa/4YffAgRJToHKzWcn6EjHI0gNql42RNxmk6Y1sKnWaNHQL7aE1f5JiEs/lnXZhFnaG3+AgFTIxM4tmFECI/4UjtgbOg/8hd3AwSBJs+LzuCe7a7rjLi93b7yQ7oF0UNO/ovcHqCXb8rcki8GpJdGIYrgEov1WXf829W9/xbmXOzON2shGN3jXUFA/ihHgakmBCSfRewhvZbavlOj7xVImBhBTm4CJ1UbwwXh4nrtWnxRCgu4a6VK0Fk4asXqsUmSQ+UqohBxLkeyhkCOeORd44eLZ9K58Tf3xDgd77PXJzCcg4WZD0bHmfuIIm8TpD1grVTRksMSLI+QGk5WEBBfNaZ5JhYGkeQwS1DndwS3w9UckHZkYnB+cNKl9uc+k2OaQLO1VhoaXD+oMnqzObgsU66AuwLzXnOmcHs5DSvADy0IW2Jj4zZDwdrbKq4RBIj5GR+6fQ0sExVsGfe1qSHYNPVyx5VQrPYFhp93N1eEr7dFSQ+kFu7NdUadVy6/tzFu8XhTiUomgZYtDmugp4+wKL2LtAkBCmqY0EaHw/7Ws7BoaDRJ40JFOilIwYTnBOB2EXZoXlM7X0Nx+I50kXupv9htNGVD7g8s/zg/qi67K7cWTr6a7IojXurMKwlSQu7VhPfFtTAYCDcs2J8Xvz864qxVU1eGpcPBCPVYgNpacaCOF+CUd4uvH9GGKME/aqqRkgTIu98prUwd1dVgOS3YyCTktyEEYE+OtIjgg+0AQ+37R7eyukxj7xu6OcVtz+AQ6Ju68qYb3ixKeBs4BYKKk9aazoE6IzNlDhq28FaEUvBYzUSUHZAR8WQJT+nlnCm9nqK9nsqqbQ+XjiX+N6CUvKcMPN+fzhIKMvUKbmNAmXViwJYvJrIZ3g3qvG68KA7lGQZoIDTMksFg++FbgsPWHBtrH3vzy1HMLVOc40bdHcw9MDLgU5+Vb2CQEh3SstRTnhITsyx+M9WTKdhLBfhlxOookGl7kKMooQfBJW3GPDCKpJT6rLWlaIIb2R1gb97f8FTdrciunDZgIy86mvmUaL+T8xnrg8FYem19YgcbumzNp6QWw58ymYPH9eW195f7GBFzJQIODRaNFqXd5OGSv/Elyun3ryphWDguGpvGoviA2rnTjlNSNRysO7OIop81x86OkmVXOGQBh2R54WE/qZw4uNvBbh7wQCvgJWj2irzdj9jv0GOZE0S+IqqlD/lnit9wO5m7BUofQq+Ha4RoFg6gA2Tt/C+QzNDfBJj6oidWWA0AC9hE47ijPt8+UHlWD1wpDWOMIs5GWV/IrHclu1g3jAbbdYn2q6aOFQq5n0xc1r/TT5pVvGtbVJcvQDWSl9yGNXG4umiGFWUAAD++m9wAACilRABfeKTimxbjrw6IkkSiLwCPGPen+09V3QsK3kIz/twj+Bkcsj6IyI8aJkzHs2ZsOAhXdwuPasYZa2IDu5hijc9AtsdeFHgH3HD2mvRET7oJ6d8bMzKyLYGefswG8yWCqseOSR38ErgBSLQLgZgyoluVS6M4QJkTSchw8I9/rxqjZaB5XZ1pa12HNb98h3G4q8H4u65o3nOqzXscpdkfBG7Wi1wRjisAysA/YXq/i/GQOluq890qtIjrWkzjokdg1FpS5ljf7avRcpuoZezGsXziRLl+FaVLc+zkI6U+AKaF2eIkahbKghcL4Vs384AQ4P/Oba3W1g38VOKmI/LnHIOekf9/1UbR//Jnub0e4Yvwoz/f6MAAAAAHG77bpesKCy0rQT6dhnPh97OTo6661cD1U8tmiLJHIFp/q+42W0SdiGG/axG3j1MAkuL+Astis31kyMI0/CTZWWioqhb4IvTGg+spRrv/UmjIRazdezZTcvEitGL/NWFnGfoqMSSu3BYjT60rCazirDK2C7T1sRSlm2Ofn/unthKt81UfdhszTOh3bKCSYgQQo+QMvSGec+/culS0gk9sWcbRc6s5bgwKAWQH9cGlF0Hy/gpO/we2bBVnEqAST3vCdgU7FeBU5XoUCSf3bAczqkDvZeWJi8yhdf5SGmCwjegq/0JtZmFxk7xSTb3fNT/1irol5sidoFNmcYAXvcJA9TuwOS86noiL9t8a23RsxoAAAADKJczGxZfOuzYjAr4JZV8IPYm8vYEDnQFapRCQaRJYCpTBPwbCZ7Uyjd+bcO4pmIGGepO+5awiUMIq5HmqBfgnxFzcD7Mb268qrQIwamx+ZqwXDZtZXb6+g9GI45zKmGcuZ9Rho462wr2h4Tiz8/85YCLiQzztCYAewobBEQxkHQ/8JVeCU3BkdHOGHTWjF0X2k3NWihx77zOdZNPCkZYjJ9bwe/O9NXNIYdDQDZq+CKaiZJYMrLpsVCu3iaAhghXVH7zNqvQ8nxcYRhqWgDZKprr1yrL4rv9hoKr3OFz/ArgCZwjgwiR2NHi+SWPX0uNsKCvJ952KhRvjNM+Vb5u/5k635iFXZZUfmT3g3zKNzEK+9Np3B1P3ujVNInK7pmELdLjE10Ju/A5ra6m3NI3bMLqh9K97nrw7Sraqm6vp2RNGn5fVjghedFlx+FCGSuyLARmo7speJO5LuTJ/H5uxKCtoJZM8/e5V9jLJgt1WEsxDQYAAAAASS5paGAAS0b1xtujzyaOqdj1QnHct0y1PIUEYZ+2FFbCPZRri+u0Fg7jaaSdJSG04ZImMfl0e665vBtGXUM6BLqlycdxasDcS4gGUh5CvMhDgL/0yHJ6jZnb4QjVY8IStLqie+NxQpP6m3MZsY76+Mfx9jIJA47HMkrRBQz2NkIOnXwtLYSU6ocIhyrbCoprUOiiAghj2cCpn4HSmZnq2u9SCBuVPQtc4x3+VlXJQe1pMkLiSBM+7IaEkPhXkbTcyxDPq/edWytKInOBrCmmmAPTmJfwkng4lZjngv/e70LQSHRxp5sFgt/4Q16ncHot1ble5jw//yY5/q5MloNnt2VTT5PpjtEy0c8NLqkerdZis5HdwzCQUGtQ0LvznmmNmczTZa3NZ9/8eHlOlV/w4GPJ2j125RpUiF2BgAAAAAEbWe9o8pP8mimDpp99VC0AQTs8/GxneK9bL0exvwVvb+2+4Agr+wuEiRdXtiZRY/X1/oYBkXM3gG+wQRiXEhOFdSf+K5/50w764pwAOQcuNiE7VUXby0nKbC4+mnbOrktNcppkrSDjuzW0XkbQVCfkfCG9g6qdX74iR+Pi6ndqEF6Nuobrpc7JOcCsnFH7EhbzYB0jrRHPxjoNuruNa4CwX0y2Cv5QUmAUeF/J+2DBiDNPTF7L6X6EX/Y0TZW/No1ROaQoc0KHIfQkkBNIdujN0TPkZmXXeVpIQJKx3ZDbt2NsQhYHGxNx4Lsz75+85lVy4RQhFchW5g3zLPlOgNgQ1vI/n7ufuGnLA+PCTQX/IQzKdK4l7TauG6I90F7Y/15Wxu015IRYxr6ZCdCEfo/yiaQjw5/Hk4TZST7Pd1WMwNSZJOZWYm3Jdssfig4G9hVZcNgdALfbQhITMlhNRhCQvPtYjHqfze1ifZi6Aw+iggixRSEfcehi9OstvUfIHunj+Mri/Ngi7k+tampxKpuMfUiF/FulEbzI36LooMnMbyePlDGZFddgXpKPAAAAAcGZ42H/wcgIJi7ZH/8bmAgP1QwmeGgTfjc6I2W6okX/BErQ1wURwZR0jfNkPXJkSR5OOMbtFuu2B7VuCuH5EiqIwhMN4q2yG/uonIHOoMQLKW0xSr+a6ewpAa8zT0U1o0K6Lp9OtWIDOKf8zF5C4Q3+GtewBoyzOq9JZ0pzSutZnBcadvhIAT+QchB2C8MQQhEdXyxYEh4bsQuNMmGEwXjl8+xs09qyhbQk9QcV6bEQq4FmhIyZoT13byhRwYNufeY2ahloV8Bmh/3KlSF4QAAAAAAyO03RP+kLXJWODR7feM7BO+xuoMDjGGYjD+COd7ZBF2085C3K3WsB5morz2GrS8HlKFHnJIvAuvxq3C1uFe3/3hWaa9vkNwNNzehqsQUn5wgtzvqVcA/LFxCsVlIJG4OA11OQYTYmpyDmZmPd8EZQel6bl3Auz29ZfMC4I7gcCed9LWEhV7JPHBGuyySrVZLi6AD+W9Tz50lOzuBB7z5lKz5DoPSGf7uARbbF2uanFSPGI/BZfOqsQ26JI2CMK1qpBBC+9b5iB2BSZmgPgAAAAEFQbBnvl6W2P3CCJro4sFQBXtrvmDhQgApjMqUcWFwHU46q1z/8oYNqembhctdBAku6RgNceAGnFC8D+iavMED2v30FZiMln97BlOz7YYJGO4yELJ5Dqn2JQXbdQs5DgT6K6gm7z100aIPg0H2BpP/UcX78FaIKHuFTXho7zBX4lR8FnrjUFdpjCve0C20ZA7WCgbZs/SSVnuN/QdDNUBWlWek288sFzvoqZUPZiOSctClPzRAAAAANPVyxy4BAndj5SuqUIGcwEcALs+SQcwEv1wB4Os8XcQX391fXsdgUbyno+w9oc3yQcPeMSsnqIrB4D8x2/YdZtbBIs1Lx+U0K6/XQu0cmzN9TmBr8hL9oc36u75OJWpaSbBXRD43/BzKvwN9mu79KEgls2OgiBdsxJKvjZ1KI+kX6OhIFFOb5WuJMkeC6MEXS84SrOar0qA12BEPdz3Em3b67UU7pQdazuwh7fYYwdtOX+GK+9w649yWaftipLi3fpHEgl+3pZO0zlqR9aTx1LqkDe4y9FCCMcQoAAAAC4kGX3kly+r+yQ59/FWYE9DXb+NzdzkKdGwsk/OS9C7z4h8TjaqZXI0Op2v9jl+SvPir9ro1axIxX0zN+ViZf+nLF+gGUXpbARsHlnYH3lK9iiUM3jE7bjsLD1WupaatP3V8z77uQLayhu9a8qBYdTZydbbQalDvlngWfZkGKdfuJ/woxclIEYhohOWl9uVg5BLrK1ZYI/oXR3hhllwTdXrbMRWr8gxbZqE/P4wvCYt/LfWp1j6yhYhf2Xdkbgt2Yfv5kkRHJIPb2x8faRttmvnwZvrHohlPuTu7k6295mqolMGqmMHpFpicH4ngTN2oIgtlQfHZtcFjk4BYEjOOpipO5weQ3mYPlrWTgkZvVJ82Kxda18z7TCGWNDyR9bKrV+Crr57d+ewHm152JW6knOYQK4L7nMKOiNVStAlzEggwXIGdFiXVt3n8GvPJ9x4fvbJzbfLUWus0s2cn/rC5v1NfYGcD5Su4kVkxvYNzq+VIhfebNPOFc4l5BJztnqqJOUS8c2K3jTOh/7v1QsqLLKxpr8Nep+Dz9HvV5MVlrBWHb7nJQvobos+14JZ3zBXP8Gr20yCBxg1Rzv4tK+GXOGMd7CdMR3u+iG37XUleOS2zypXl4ffFVGLZ9NtV9fMac+NBRg5AduYfBtYKc+m5FvUXResYwWf0plqFVokrbGFG1Axc/Lz81HBn5unNtkwjhSrMES+vcTsGZDiV3DMAAAACC9Kaxh44j0QKzgdwW1oCGTMTzedus/ByUR8z1+DXX5j++U8paaekF+h0GZKl14pwXtiKlZBOad1xSfntZc4LKa+omOu66P4uRKbHBa3GRyrEL98pWbNBFoYhxO1OaSTrIaDFakmYLXEJHKWqC3DkUlyvzcXjFZi5ITriHhkXILEUv5ji186/3Og/gA2xmzCBuuhLiAgtO4mF4eGp0b3edL2te4mQT/4RaJKs1tH+6p+iGXmqZSLaNHMQIr6fSjj88H/WA5FIftHMvFaGAIZBTx1wga05g4LDSrVPv/TlONcqswgqnwFEZ8CrADmbLOKJKa7uD3TLdp4E0WFyvBmg0h2c4VP+BR7CELswz3KQ/vf/YjFLwK9MzxIYsUGV+aXI6VJkogv562H/HnvMvQhrPOc/tAVa6CUDgaiu93rzZ+Nb6M/QBJSZSGn4Hvq9rCe7E3+pRk8bYPChXXhNtsndg1tbWnrAmxr/tpX5W26RETFgPqMlWMv4Cdxu9+aIZsajTdqftq8OQCZX3w4no6cvVmXZKzgomwJb+9rg8HtNRbDbt07lXKUSV5wHFHpFiRo8/Xnq0IvJJliw0HilAc80nYsOnS6bKAV4BHkRl35I/bL208VVzu8YBCNZ48XZ/X59Gr5CeP01PaS3ZEqUoEGv4uN1EFvPyBaCQaONEAqcrIFADsa7JsFErBTJ12L8pou9mupIrjhAdm10Kfpxj0CmWhTJHGAN87LqpiGZ4JIk5IcWDFR+nw6A0Q+48cGSBjdY1rVLbMpTOrH1GZE/wvkcCCuoAAAAFTktdDStLFss8lJlrlo9Y3rGiz6coe+Of2vYJhjr99+uzzeBlXvoVoaicGzYIRWv1IqZf0SrYLNk2tP0vTfESXVb15fd0RXE5iXnQH1641ap3YHVU/t5fxujsVhZWlqSd7JTyIF6hpV+4yVWkwCQ5HMF4uH/4i12rNZgVr3WaMZ3HKd1khtHhQ01h8cwmdgvY/2O8GAQjSAEVubzPlzHm7Aod0uH7rebjfF2jv3mT7avk2fCU8Ye0Ky98J3le0rDfVWaD4sWDh8fvh2adaI5pxEHJsmPvEgU/qXtbKonPrezBQiPZAoYPqb6yIakF8CB/xFQGPpBPKLWtUHdXYG9Um8H1r4oXdClc0FQmbHQTvmyVydJl+PV4ao7As/6axcm21BHnzYfsHCdFAYlRHT6KC68+I5f4X78HGRzZnchurIPBSt5XsNMLp00tEaX706wjT2kzkaBtw5gAAAAa/+nenhOZGHpE27gMXVORUXDmjreqLVeb/1d4x1ge+vRT7YU3/7O3JN5bqHftDRXikrgP3G5QlbfEuOlu0jZDVicTGbhEoX4pERd/3ju+p+Dh7tGeenL6BoROP40GPxaEKJvM57hAeDNGRsJc74QssJnC8D+jB2OhPimbhNQEIzcjYPDSvNgxQWRGbff+v6hugA+0+a7btpazezR/sEq+kKBtCXlYLiwAbgHyVvXREaeiaShGvOyl3aWw8ieuBfPdpFW8C5zxHbQVWNwUNg6Vxy5GDd3ojLuJbgVE5L0tp0CcWvDEFLKeexIFMQecV0kWBzY/ZNpdjbj+hXuHhIi2x64G77WZQaPhsKg6mLUoCsHMFrVm71T8LTuPrRIZv4Le4lp39ygiCT7KSrs4+aLDgzyS8204HJh54MtDJ8hjcBqBib5Ti4ZAvBk0BOekIwGAz+e8YXNuvT7YZnkEW8IZTEAVo5EAAAADvMd9Nv5VPpnTsfstFhoL6EXk/2XEHW4sEVfoynO5cw8lRyFx6wAcwkT0GrtVyzUerJ29U5VJhcdWZDZjTAIP2hnyTJZTBSKGfP89Dm+/gMGA9q1ivEyVsKPnAvomWbtwVXNrtTvDsL9fTOnDTAoa7ITNYa2cR6Zz2+SWfZZzWI//M2WK5R66b1aRZQrVQbjNVsFZNWEZLkoZCrZRo9mz1O2sVct30gV0kRbgFnRzLD/ahQ0pQA/HRDb6MxACMpqAqRf6eJGmRjPrhiwVcRrVAPHBskLuFfk83Im1RCBfDoyn7jDQ1r1wv4dissvwjo3LU/DkwrjGo0K1lM0MnXbN1YiwMQvaz4lAqi7njWW6Gfqwi0uk14oYEvTn09GI/UeetSWS/EgeKpPv0Z5PZVCZ+WdU7yIthKgilr+86Hb9MZriI3Ua+laljQauyOvUNMVBOxO0Po/OM1W4+ScZ1HayH3YwAmtJhWcq87mv43IV+iBNcdIL87y9sN4Oy/zf/f/+dnnUzJD3tjdz3Tl5XBrFkkHCyRWAAAABY7+1nh6n4A4p/4Dj+OkXUhmdGu+dNLL4DYMR6BO/hN6+r75aUlOGHuBRD6l/LcBuKvu7j6xEaayDpvVjoqW8ZdKs97uM9TcZiHzQ61AphvZCSkKrnoHZ9go2W7fNaMZQD3InoXPRChuZceat6GVegPNeMrXBXy3UyJ6uNoHpM8BDVb2oG7RdoRG3MT16GRtFQ+FngXRtBpdWQB+neNVE7mm2tsRtqwT5F6a16xaBU7fvuGtgnCEnsipQDlgbglIxPSJAsGR5S2bmasXumnKh2a8aALwGr1AkYRsuzXsOdqpWf+RBG5GULfoFXkJ29I+ycpDDDXbYmANoB/uIDBUNl6vFGjyfHuo/5ql2HTOivXNMgw1kYtMAbluhsilTqlitrphZ9WKspQK2Tpo3vW03qSvOCntFMhCYBIW6p2gJ3GTqj/u1ras9ZEE4qMpJWHrfuZixWauvtUVhXCZtvphTOdgm6kAAAAAh/+Z6KF4hFEHgmZkVBf15tVCDfPe6nzChrr5DuxM52DhZZj++STJABMbPXd9ygWTbIPPp1laTjpVO/NmJQ3WRfyRqgTwIJ+9Itnj6dPiEqGRX+usU+qCypwOlmDGlOJF6Y/UeAWh69H4vtt62g9kfvJ1YxlqtMDE/zq2mmZxZCR+Q7DZWpngKt1EdDZXwmFEZ+pnwOMWMC/DjYZzg8xDAOGZbquQbS5Nh3E7SZhSIc9LEdVB2sC4URa3Ki2QH0/csTUHaHOosSsEsnPon3M9dIc1Vv7UcI3Ep2ZXy2TvpirSiIhRN2i0P4PNohLHbsjLUlye/TnWwNmfH9uyyvlzBY5hOIMETNHFacxpw95JcUvLtXHZbWWe72KAieBiNA+hMzON0aYDncq9i98mbxT7Hsvw5w+t+lyWKMnNGaJXUDXe7sJ+3CK+iKw//gBRfcSZnbw8OKQ54hBnp/zAafmEXGgAAAAQ/a0BWAnQqIRTCqpDGFBAwOhJ8ameK9u6y/fT/u0w/EMAEa/qzTKs+1BB2pPJm+U4VbiL4H8o1vpOtgiSlTldL+W0UDM2uskEIJohYgmjwkxfOo+zocU/lOWeV+3CONXNTSjk9aZ12PqE9MBjUj0E+NV/JyZeKOb1s5/RblhL99FfjYFnrI7VJTCk8xj6Bq7O6Arv22yrcj1uA3SkFlN8GvnUyvYn0YRf2E1EZTJ3zrLASd+B63L3ePgEndnWw1KWPZ+Qu6nbYeXDkb+Fn0fRva2ALl7um0C42+6pxDm4WwcBEwLN/yUo5uXTFM53Ah/etGBhswEzEVeWtSzSpFQgJMRDJOmldMnW2HNTmuSNbOsfAIkje8n70GnplYAAAADj94E4RhUSOl5snu/7N4B/rYsA+ZShO70f4yj+FFeRqLPyvuJfWhPS5ykloW3P6bUNPuE3mzm7SNptvlnvr1FrDZEvJVRgGCcLGXzKxnKfclSr/ZB52Uw7+jToWqKW74rm27k7oyer3zazvfzFsmGPnDAKJv4q9gW5FIE3HNO1k0BeXsRrj3b4jUz8Yq2ggy96RB4P5L1Is0MPhJ/pxR20racfzNiiMjZwHd1HRkIqln1PLmgXFU/C+YpmAmpn03sl3heZ2wh8C5RXmElNJAhzEF6452t0YtwjHZw1I15XjJOG9/gAlQql8+jUYPGrXUQv6etU5F4dlCHUqSBEXzJWC373VmD02ylMjLeGmaIYkBdbFGNUcS5hF7EIT1JOn1arRDuU5A5F1MxM5L3eoweQAsE9V//kMi2AAAAC8hAgVJklaf+yQOmmNs2Ajngws3NPrTum6qPue/SaMA5afvNIdRgXkvLapQH7djdMR2ggS+nVsyF+MtKgeBHVxbMXnviTfTD5qI9vhN4tQg3rC3NA5fHBkuRNZATGznW1fzLwPrwtBaHjly/oGLYSDnEoTzvdaLFG76Y0vj6gRGcAIvl9Y8yw8k0FzCwn72D2igdlW71xKVO1yPoFkjTvsNscIsT0q8IpV6FgK/K/FLfJQHVtvjWg8Qp5A55UuFALlWg1h+ljqv3EbVv/laX+LO9ZFXZUoNTMVmHCticbi1tEhGqn6Fjz7Sl2pq6/lSmsxGVK0Aaue8jRfA1OKYGZ14ncK1TOw6D9lSJM8hiHxMHrZbp6ttlaCC7KELBFr2JDHxJBYT/gCJx6MxcZkAnzRyTGZ3uvlf7KQ5URquhS0EetvWPyKA986jwnXeJFeYwLBibp+aWRBSL3oAAAAJXl7FbqdYGbGO8JQlQ2ZCs7yfElMe5xf/5hd6QHSx9J5HCdbxm8v2jvYk/cEuRRmpsdrW3gGzfTGPVBJL62Nsnc52jEPWfaNlgJw7kiBWqu0o/FJcLfEN9z+xzpMPAgH42lMvt3HCUaiVC6Xg589X1TzrnKtSSGVFqeGdgkMREKhR3P+bR7/afakeBhDG5kY7AoCgiAk+yfgeduwNy6iWODUQL216sCoC9ME3ufeKnUC0/Wpm6Q1RpKtL+KWHwkyoBs7vaBGf7Z5ZmLFTeWvj30IN3mycZYgNBx6o5c3OLkEhjlArse8Z0bH2IIyhCbCCoJkds1NIToYKIlgDO5J/Os+sayN7avWtPqK3CwOfqS0lKSo2vJp7U6YJI32YkbrV2rlA/01v23Hn1Ztqe9TTjo5PkXIPlTaBmSWi0lJTx+tPNdjFAu2RcoYRDmrdZIh5nAoc7ehCi3Oap+jnZFJqjLcDKWaaKfMo+L60XSA0Wc7zTT+EUdyFU656PaZzxLk2hn5NK/zEAAAAJDgDCkj8khTjd+RBtFEx5/UwECCKKrSXmow350YC96D9m91Bnquy5Vv7CFy//iyoLL39w1pvzxbxxF7+F1JHraEh0Hc/kHj+yboKYk1JRcyYL5PM2nx8r+1MIjBdofqzsyVWLDPWoBaxOGnUTXrepXGz3j+KpiysGdpMm3hFRuwx4VAi0Ehdj+gPIHsC9BNe6jHDLX9vBGZPFLp3qaiLcLDRkNxbhfEPf/KKfSaS6LhyMwbsvgYpZqfgKYW5JiKLpXVQSLKNr4FmX3bHsvK3ieYSwPhZyiJPewZnt6n60lj/BzT8vAlIsinWI/TbgcLY6JeZhORu46off9MGDzmt4azNvs6agAWchNuTbZdClPfKY9s9hsHO7wF7JLiLvkjVF4V4Kk8peRLb/WOsMFCOayLUceKgn6sXVRXLyK9XZRtOiMEJYJ3O6UAZI/TZ5WxtPniOJwxjQ+B9DjbealF7YB9aA3cpNCwovfrMmKCDd1yIL3ESOIvkBPhtUU8yPW526dxT7Tk6YfS/I7pbgZexXMhIRTKvacD488hLmSjB8j+xd7Q7sNSIHJvGIaiInWFJseVWkLntA44YG3cUAABY5tJx95gs+70/8U1gUtToXy86nRbyor6Gqd0HzfBtKdavnSVCy1m9D1cmsZ9MUpvom2pr9RvKm8sp7HY45lHLpenexkh+Q2+L07ewrQQydSn7++5JDMk+evNvef2L2vjhIUS7WUnYLKuSHSpnG8srU4CarBYGNQb28OVqsmNtie348QMbvdUoYczG5WdO2hVllXgljsnp5AJTS+tWgOAif21ICdUY6Udj5PC4AlvWUMgOm2L1d6YTzRx4HnsGJRHdByt1EBf9kyrl3zRUi1Xk1J3CbTR0o8TfHsc3JTZpc9xuORbJhqCvUlGMdK70k1ziUBi8yksIlf7Uy81J1F5nmuug67FqlVNDjU+5E+/5W2a/hKJMYhNPo8evqkh8kZq4baurtlk4uMUeYcoF0aDOiGuR5L+tWK2JxXO9vvY/kF2nGhwKW3Ij4pgfj5lnXUOzDA3qTl8bv3JAGYK/ZbAZ9GWwJxrb0StF1tYf8JeTIKWsfkdXL4E6OKx8h9/EonPDvFcsEMZLuCQ2/A2FOd/aN1u15YQXKKp25UKi9EWZnNRwu7CSi3PypzcFfjupfkeqjdLTFI9eDoPRCll+9SwarzlZgciEAAEt5PqAEsFGvtL2iEJLh5BvgNV78ijxjW8Pyh+wYR1/JM0DwyS9xRg4xhTWm1e6LKhmhjwEjQqGyo6rxoM3PegSTg2em2SQkWhpCIRWiNOgwwR7c3cV8lD0ALZDrvhAspCkgO2dUYa0H6VWn/xpRNLiPLRMsN2UADNHUKPwroKdSvHKi79u/jX1taS6KkbzDxUK7NNeq5ONhVBXys/zn9uvNAnnj0mtil+E2dtql9r2E8Xlcl647yefwfuu73ySBLpvorPRIQ6x/xfYa2gWEeINZZYUA1eq0b3q2r0JX9mKqse6S7pYN++F36d/5Y+/H5TOBuz+Yr0QhJ1NRiXrFzWQV6r864IPkqpFWeZaMl0u8OZR11bZYaBhvQce8Hbv1VWPbo+H7U0ooydrPtT0X1+77ihI2p16ENu6LEPw0Qrxxpb19iNCLijdGGzkZg3dCsJl0l76djdlBSrHpSjz2/gkuItn7VDQ5Terw/xrZkuOQrHfpFL5N0GD2/j8iM7ZYhhNQEt8ME3kwJgC+RxQd8vr7bTh1jtYKgYDsRxZwpa1DV3Kcmg9rAzR1iv+lwR4k0lzBM940T1ojHqPxaF/7N4wPoANrnPf+tXZ4V5kUO6mk8klUG6XFLCTFEH1f7DI53GsSszrc8ga5Yt4QaVuYDih+mMFDQPQ5q0EkgmvdPBrF76O/A37MO7n4M566NPY9fwv2/iEvl3YiqTRxi4AATlVyxCHlM9SyC1l8ENuFKO6uQIePFAXuB1dqvErUtM2/IszdcfkZ4QuJFsi2XlnP6Tc9R/M6r4JStfniWYSG3n+hnzGKxoCS19WDQ1tblumIfVZmk/ecd3D5qvVuaeyk7Jhu9DYVPvZ1Iqi7ZKspPFbStB1KGiqKbh5LerdROlz7RSY93FE7OPs4/lBdM3usDA8IWXq5UNcN/Laq6wlMbILPGNJ0n2rxcgy//B0oE9qN8SXSutpwVyPhUXl1S9sMsmr5c+Re4Su//wnVILJBRaFHA+UqfVCqCOMp/qI0V+HM2rHUj04sWEbqRzxnnwrxUc1awXjh/Emv4+B93hLCoguZLYMYJFf19hnFF3zegbv3jUTS4XdpUivKP3o0kfW7hJFxgky9UN8RjUsbVIaRHvz3VUCujsSGs+LCk1JjGGoZFuWY/jxskyN4f37Tx6aFqKKOefYsWjGXI0+0ApkJ6xP3yu6l2/qeHMwf7459smOHfUe/UTen0Cl4Q12qeHpzfZfwJ9ksFPrrhAODt0pwwmAois01jRx0htah5ZUZKr7NMX8Gx1XpNamZO2zN7K8YWUFYavX4o3fIQzdYFLEpPZ+j8grIZ04uQWEpAgSlH+oIFaASrtrMp/CcqUzZ1ISzHhwlkpnMZzBd7okG8yMjedpey5w5itpo7kWJdHUg3C3ua8lI6aIKMs1SQ7zny7/uajianjlkDAKZWzHamKZcjNw26y42LyVcDcURbDlUX7JSLcohA2U9RiDFjy2UdwSe+lyaK9YfB8YgQS7Tg+22vZNF+rbXN9IYN2GqIKf8GnALKJ+YSzx0u4KbWwqoWwjtboBixXYZECyOzZaBONijmxR2XHqELNhk0DBaInDkTK/l2fEq9icvCVbRGXlJK4U2nooFyyfxkm2Okm2bbUmYG9g6bGV9V0KFLugRllhFmecnffMhNIcjDKhc9RKglWi1++UJ2odgGRwu/q2uVyfhlcKZI8GiQTqzWXGwYiIkk3Omt9oLAqlkEjo6jHNSnSrG5ZtV0DzlCFKBEY6xNlfOH9ea16ES2zioGlE9yaIMwLxjspQ86CtAnHwkMMkEpaPd7cCIPtkpQMiNsYtxTwZvU4UWDIRgjAN8h+4RerfHMR14nX9un7qMxPI+Bm6HXsxA13mT40tX979DzzdyA3SdFACORmW+2xNO1YBLTNkP30v5w581MCd6d3tH3YESmmsy/eewWdiiXFyY/HTOVXdiTnAeMDiG0M00IuJvNxF+rGWAM2p9v6Nel7PyFnU0xR6fUWF+7OkU9vVp7AmVo+z8wQkur/8kLfU4C2XtRrOgAavsvbTk6gEzp8UHenQU35lp2GvRJprzrTEscSWzUwp02/HeVkckt6XiF7hGayklB6i2TmvXEmp/uwalTZm55Ibws3Y1b0hUsIvHr+T5PzZIV6HAVnzMU3E3FpIesLpulasDY2nhxukW3vKSzzPHrAjZm9Z39uOH+bIH36wHoCh21Z7oIT/KNj9Yk5N580cgWMbrKQhHayXdxIzEBsi4mJ9Q+a2H9NAvHwyUED+fvpVmXstjAn4i/lwpkdjxsDFoNBIXRyh609PbzGZ1YAGQSzRQ7l3Q6JfteQNIk5VxM4VR4X4m5Sxs0ZsySz+U2C32u3FtmS3m6+v7mzopFqPus1ifgmEkilUGeqqCaVAKNc8WISQAf+CUSbcoj6JWkcMKpcVdgMYa8ZhY/XynDuapqLcn47Fuq/Spnqp9XiVYKeEudK+cS596p/JgpB4iBBkKaKDHX+CmxHhNPbyXBx5NlEzVW8Xd3GRCK2wGMDqj7+5YOXroxU+t8RUO4RL5bykzdWS0/Wwv2Uwi2FVvu26rl8r1UASqKE1e0BN5zTa5ugdAxh9U9PmPsgQ8duYkzIgMRNjArYWab6bWkPBTjyLC8ki+Kn6Oca2WndCHsR5oGApkKV+TiYGM9QzjtPn1DR/Fe5TMjspOaG+tInDN/wBBPGUx140hmzZz651QlMqdH8P2Vg96kN92jx2/iGM+JUMDvXSzeXbEEsei5nfR0BBbjXd1FKiB8lenPxXAVj6DDboUBdDQCkLimYFyyb+2Ch4D3ze0H0Gq3HCqFn7qNzxx5cnyRExqwVC8uN3CWSJw5WmPiZmxb1L5qEqLIbjb/Bt5eJTvGVqSNavfLEgXKnWhLei9e1ULE7BIBvQPecgRvooOidu5AcYpZCBeoPw3GHuziFnoIKNPM2cUFRnLdHwKi8lKNpb3qswU4FeoP+yduMPWSl0kblL7FSNaC0kWFudK7ZhBTjPaFui+19G8w6q6ohLstBgVf+w5FHS3PWxqF5/+1lompDOEHgkIR20UQmAO9vh1l13C546WLn5+OlAY24OUVo/H3H60B2hGQA7IC5TDuU7C1r2AYZRLisxyvdt68ASwkgKxuHXAnazYgAzL241DXG0Iztf6DW9UzkBUj/BJ2mtwE0mw5jopAxbRkB9vShQPfs0qoSo6juzHfQWi9Z7OLN1FAeGanE/cH++ZhkYpFjc66arRY6xmqWeaGTSoKEG8JdnYolY20XnTQ+SZnKDqYVvjbQCeRVA+xGv2QS1jmabtfl7IeKamqvnYUqvXOwSG+JCGzu4zJNJ/DhHthq0l7gauqiRLtDPRzjFezD8H9+2QALpdbgrrUzQ8w49XAV/69wvqxzmEOWNPjkUp/VjJW2AmARoq9SOOXJM7PUo/tvxY/03XxguILHYU9F4TJ6AXaxsisUInnp+VWh1Osk5eaYimJmTlOjvojfgvoH4ovD+R+8uOWle7MSxl2LRiuLbo3qywmyVvgEhdL9dCGuEugf94JVNHwT88Xxa+HoaC73nMVtQIeiM+5iWf96x3DDQPRETBpzo5w+dSTRouoftFDTNpHzty3ed6LDtSbNcgLBoAeGT0aw71nfsw1QSKG7taTPa3yiX/xdIi7XEMSNlgf9GAiq1Joz+zbqzp0g0ACpf3NFGAjmGM7dybzLJCPNMIgLKwg7OewR6EjCHUWaaSQxtWtCManyJ3W1vH8xJo/nSYNZ8iouSZAmyiD9Q9DaSG9dIManxRPJidWuuS8VwRh4oVPR+qvsbspTi4few+8hbddSIC+vPq5etaaP/SYPhgjAkPTQHHFCkhyRppYDR7Nvlja0DGQzKuTYgy9WSO7wOUTncWGFJY/QWO+4Obmm2dyuFogmHMfIKzpDnaNME69Bv7sRuVwuXBETgALAQophzCrSW69BctLkyjJ3QVxU5ReEqVD2cgcTl5IqchqKCSDwY/oRVKdKLft6B3cIIVGUys8YqU7fqYij1XatzPDj7dGSScjjGnOHlhYOR3de0cPz3ZbcQn6n4qCxhnyUrzI180rLqgHFPhiAW1uB/2kcku+DcbUYZNFvuuN8DzTkcybT+jr91DbNo9bPZL6Kk408G9YC0J+J6vSEQ/9yzVMEJQjDGClWixdpRnJgDNQlazqY3J3AO9hkx/8wnRlmBOr0c/ReevS4JhDGYI4C3saI/mOPlCQ0c3zkg6vSdlUMxG5dFrgxSCFFWJKUfys1BB/qg8ArZOxcUlOGe0LZC+O0t1eDX1n0IinbWqR6nisRqFtl4GodMjR0fJ3Dz7Ug3Kq1qToamAAZm+87y+rUHUoYo/QU+3MDpzXS+DJDtJoEtSvsZDY9wiewt6oZsiRxZpRuD3TkQWHJkPt2+S2fKDGZyCabYQHbZCYK4+nEmVPtQ/1vw/AVuqrtrXuj99hR41IsQFRtFt/BDYDUIlHN5xblZTh8xO9LeY8F0+FMPupyXUgD/iLnGAPRFh/qc6dFO4HTOWPkmnCaD4vvd2em3ZXmTnm0CAAeflHkiYzP60OSxlVHiAe30ZKfwLDhuVoGK3nlAOvGRL2S71oizjXcueZloi7qmf2Mu/vdJGRkWs1VMUBiUiZV+rRrj8ANCrAdNx4nGfXuqal8yV8QDwzHq5LvNzU55UpIz/ioXeqTm8iFSDatyyLrzsHzzMPTI0XvCu1y9mK5gAV+Ud18DUHd+dPIwBZyYVNYyirL7NIjCGOqfnVX8OW75g74Svlnm3TS8Hk5SmE5mR+lX5zL+OcbTDWjaGfDdoxFgIuKgcpJw+dRyPTiRXyp8rEkCr085v4yRo+P7tGWAdRpNffRrM28QOovBGCioSOMJpR/TvGtCOceUd4UnYIuUKJEdPjnTVIHPGQ3j//WIql2kfvjJQhvaHU98uWx8ZHYBWe5CwUPq/aCN642b7FfUUQ5eqZNayPlaYV97DA5LN90f/O0JrrGQQOAGo3oeJE4OJp67lwjbmr9ql8flT9JqR6PSTONvnxrFiMHzBdNHyhB3IjMTBH5WOuWnsxpeE1r5bqAm8ZqzM6jCUexHkOuY/gP5go78BnQo86S7sNjew397j9PyZs8RLTO1x0j4vrOf1ovue9Yx6++CVMXRgsKs+wF/N5Mm9fz2eDfQTMdwpCDOalFnLoQWxVtPdx2b8gs8vyQ0FRL3q4dPMy2Ko16GeV09+DhwDjZKcolEJ7z6/6Q41RkGRF1RkNufJWiEFWwyUJA4D4iBKbs75FEP6dgp1zISMXg/9enB9y6897pSVg8l5z1AZIcWTkm7NpjloDwT9e2dsdbn7CFP/vYAifoEMU4MOCCFeYWY0rwBuicCPMhRmEoKstDtJ+r99BtlUpCPUZEEu8nXZ1ZR0O86lyEBndq5iczMeG7UHVAWu1fZk8F7Cllw62dTnI//UzeaWmY3fozV3wQQQs2Z4QifGT98RhahO8wcG23qQj2iVp6HwWE4BqIojJ3ycjv5lrfO1d8X/JAwMQpn5ydcLzk0K37ppvUd9TQfwWR+BS0ABta38ivFn2IeKLOqWWJl6M7r1909dBsK05zs0X7ddPtNhgfm+N6qmfN0NigbFLRHZUKVaz2AbdNi7dNLjCzGv8ELMI2+c7X0lLFbmj33dWO2bVCr0+5fy9pGHdS16b5bni8zUQbAQDBqz/KnSczmxW4dJEK66JAlkarHhH5SIsRLxkaalW5PoGurQZ7cVK/lnJVY37jZu6wJna/rkz+G65NjxxuSV1t0iZCko83/LPBAEo5PNxs5ej5rht+ED5tMI0Lo2kjV/m/UAarzakUbkpsMQLthGEnWUuPclwXPrwje2JMHgf3kKuATcS43ZmaG6UJ3IxmwKoZ0rbWp4ABWzgeWhJm0epmBGF+Tlao0cApLr5s3Ey6pCCzbHKIpWC64zLV48JSdeCJ5ArRixJeIugJSR0WS/53ke3klN3ESFSrdwvAZp2P4WqkTkekVa5VBxFg4EdPGD8yq/IGc7n8+ilpkJ0C8t7jgRiCBBHW27U18as1zKkGtCjCPvoNcxCCDsqLmwYNmbOGg3TTXULPKCJZWC9Y+mLgIetGkYA9J+c4xvv/qXKHr6kPFy3pvKSZFylcjzbbq2gMmPOYiKq/FjXYXo2QYVz7nN89FY1ZBKIFq25kTmesH1HIH0gzTz38TCYs8+9ioZVYjVk8NH0TcsIx5dh/N/2YHawVp0ZIW/aOZK7nPvU7EXzhaaXRAfK00MMpiRw/vkW1a6JtLvKioNu4uV42J6TO2hmJYXz4921PiEyOk0v+ehMh3UEj5dEPcGSde8u11e1gWJPVe1m44pMHMHYRphuvIMI8lXmQ5mt4yoFtzRKprcY/HMb4CRZposYQbhZ3qEYjhVawhWUH8u/b/ng2YQK3ni74qhJjk9EWNFQ1lxZE9e3iBrsSeMjB5GNqnEt76bsQP10AzYeSAn2Mr170Q3246Mnmeqeiob+0MtvKi9imSOpi+lTZEZGCiKC6Hx5imVUU7OdQ36Ni+A//mKdO3WFb6c/L6ZSRaugV9MzHK53u6dNNu1GeLQmiXp9CAUNo0jd761k0KjM2rF0CYBB/LVODiA9ik5T6vOBL1HsFbX1cI7e4m1OkgG4On4yO7XiKZhkJrqIrlRY1bEz7uuIkuTz9O6Q/OdcRj0TvAEoerrtlP5SeX0oJDSGftSeCS+3Fst+MZ/8az8zhz5TCRA/6YGOVns7/VAedkvVICF07pTWU2THaLtsC5g2gqAx9lvDCq+s+sv09Dp+zBRr7jsR5G9a2yPDiBMCzDWSBTh+EguYBQMVOIweaVByZR+K1QwxhShc5+75aZ5SK3SdAA5LOCfED610Wa6WLc2hfJn+MyyEcjIiI+B//fflsc3akx9uCc6sLt7wCXqjS2Svsw1wnhnh+KSCJgoEOUtQY/N7ZnYI+yA04kaF/YqreiQYN+A4PRXLJuIX8+fLOiadZ67UJ9nRMOsm5OuGAnS60K8XKeo7QZLfZ938GjtyMBo5q740KZ1N1oVFhw9ITeDPg+0e/kaBqDxTleRb82bXeq2uVbBTAAwdX3zjQUT9/PgX+/To+Z4Wdf2fH9X9iJRcch73QlRVVLDya4u9oBqDjf+NJqijadiN28pYvmVTuHCWekAwugkKPb9ESzSogX7c+LLwaJAoWFD7Jp9LDsIi+HDqVlaLcYKxoOmu/6bJEbA3J2wLs04/YvkZ2I7azo5zR77tRlBrYVfM+12I5AHCVbIRb0HNtHDLHJeOW4ncjhXSMavLALLrcI5hAFWqRd2eVvXbBrswvbv5Z42u2EBZKGAHpfqgyFGnR/gI2jhnrZhgls5EGZzmVmCWhoKty1mJT90k/yEeUGmvAjjsvQDkVWI6rKgh3InfbCWCXwFEungTStQoT0wTWyrnsgJAe/mn+GNit5gV2lg7A7wOs0ABKDnndpnS8L/Za4rBdSwnv96hNlUxRNq9v3Ezf0sR7IiQQl4ZgffrT4jTZNSqyNSEnqhxvQfOiV0MLpEcNC+NulSAYC6OEjHAkbrySRfzU8rPHNZuqUNhzAjRDsqYRy0pAmYZzrmBq2c5Vtrowg284tWtMuW01Yc/ZxQixj7cWYKp3omzysXCDTzkaV4wUfZ6mNpchqbPCa6BosAJPCPpADWUfQV3eeXPYJw5z22vY98QpkC7jIK3Sjsu5TQhKz7uyQcy4qqjMQjRNgGcCJkuYNcM+i+Dp1BqlfQ2nhEmyQjF6HmdwcOkNY+fKIvncCP6XS5OtYHLAwlgGH7JuQxo4Wx7nLhYPPfyiX6lcaY8XeyLlNCMaiS9EIcoaZrnIyonTIKPxtEklapd6oEtnKxWV0tS+pKfGW8GnHiwDjsRwgj7gY2DYUGvylR/XOsnWhhRqME2yUYOkxpINH/GwnUD1QeQ+wUxEXmgkrtsyd2/u7A1neN59v8dH3VAaA5rSTCExtqGQs3BYJmL5/6rvywIPSLebyDL42pQEvLf8b+BJ8aOL3EfQt/zh1A5L+Veq/x1d5AMWYROWF27JMS0Xbi9UPJXf9Wzpp+TpzKEIq5MpOc9/82bRhKlvPnhL5aFuP30DXlrNitIxF7lr2U9NsBwCW+0OrDf/WKbyNPV5P+LkuT+dTvJuhQZf/jkou+0JHb3dmHsfubTf/Gu3YDxfqCbCkCZmKblq+Q3fq2Q7JPhgzmIdTKT8vHAb/jW7+5Mkk6r0nzlOajQEPDO6v18zI1Ly2rhYwB8gfJjuLUXaS5fb7D+LW/UETSo9Ek/apI79iYj+PVezPqeSy4/YxXVrWD8zd+h3xK8H88f3BdX33wCr15zRf3ISvm8PX4iptNygD6GzIVl2oUq/9IKx7xAzxsttO4BfQo+iPXtQdEF3zmfa4yGxFORK5SWWlGD5j9OwsLJUIWWlpg/xDDBxnRj3vbx8zTwgw9oqoh3v2aarEzp/KlAPCUm2OWm/yEJ4L001/DO6fmbpAg+SfoNl+VwihwMptk6MO7DEIB/fs1z8MG9Gcl/T93gEshjBE9hJKR3bzFKPNquNH2+pIeucoj3H3EtH17h0xfbzh2IKUdlwMZgAAA==';
var texLoader = new THREE.TextureLoader();
function roundRect(w, h, r) {
  var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function logoModel() {
  var grp = new THREE.Group();
  var body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roundRect(2.6, 2.6, 0.5), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 6, curveSegments: 24 }),
    new THREE.MeshPhysicalMaterial({ color: 0x0d0d0d, roughness: 0.25, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 })
  );
  body.position.z = -0.11;
  grp.add(body);
  var tex = texLoader.load(IMG_LOGO);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  var faceGeo = new THREE.PlaneGeometry(2.6, 2.6);
  var faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  var front = new THREE.Mesh(faceGeo, faceMat); front.position.z = 0.175; grp.add(front);
  var back = new THREE.Mesh(faceGeo, faceMat); back.position.z = -0.175; back.rotation.y = Math.PI; grp.add(back);
  grp.userData = { size: 2.2, label: 'DR GPT™ logo' };
  return grp;
}
function photoModel(src, label, aspect, glow) {
  var grp = new THREE.Group();
  var tex = texLoader.load(src);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  var w = aspect, h = 1;
  var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.02 });
  var plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  grp.add(plane);
  if (glow) {
    /* faint teal hologram halo behind the cutout */
    var halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.04, h * 1.02), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.35, color: 0x7fd6c9, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.position.z = -0.03; grp.add(halo);
  }
  grp.userData = { size: h * 0.72, label: label, sway: true };
  return grp;
}
function harveyModel() { return reliefModel(IMG_HARVEY, IMG_HARVEY_DEPTH, 'Harvey Castro, MD, MBA. 3D relief from a photo', 640 / 615); }
/* photo plus a depth map becomes a real 3D surface: the face, nose and shoulders stand out as you move */
var IMG_HARVEY_DEPTH = 'data:image/png;base64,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';
function reliefModel(src, depthSrc, label, aspect) {
  var grp = new THREE.Group();
  var W = 160, H = 154, w = aspect, h = 1, DEPTH = 0.3;
  var tex = texLoader.load(src);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  var geo = new THREE.PlaneGeometry(w, h, W - 1, H - 1);
  /* unlit on purpose: the photo keeps its own studio light, the depth only moves the surface */
  var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  var mesh = new THREE.Mesh(geo, mat);
  grp.add(mesh);
  var halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.04, h * 1.02), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.3, color: 0x7fd6c9, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.z = -0.04; grp.add(halo);
  var im = new Image();
  im.onload = function () {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, W, H);
    var px = cx.getImageData(0, 0, W, H).data, pos = geo.attributes.position, i;
    for (i = 0; i < pos.count; i++) { pos.setZ(i, px[i * 4] / 255 * DEPTH); }
    pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  im.src = depthSrc;
  grp.userData = { size: h * 0.72, label: label, sway: true, swayAmp: 0.28 };
  return grp;
}

/* Harvey's real 3D scan (BlueVishnu, NextMed Health 2025), slimmed for phones */
var SCAN_BASE = 'https://cdn.jsdelivr.net/gh/Hacastro/drgpt-hologram@c51a7949f7070bb0824002a89fe6a02e6dc276f6/';
var HOLO_BASE = 'https://cdn.jsdelivr.net/gh/Hacastro/drgpt-hologram@73b7b1c5108561e59e9e2f0ce22d7f47900fcca1/';
var scanCache = {};
function scanModel(file, label) {
  var grp = new THREE.Group();
  grp.userData = { size: 1, label: 'Loading the 3D scan…', sway: true, swayAmp: 0.6 };
  function show(scene) {
    var obj = scene.clone(true);
    obj.traverse(function (o) {
      if (o.isMesh) {
        /* the scan carries its own captured light, so show it unlit, as it was recorded */
        var map = o.material && o.material.map;
        o.material = new THREE.MeshBasicMaterial({ map: map, color: map ? 0xffffff : 0xe8b7a8 });
        if (map) { map.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
      }
    });
    var box = new THREE.Box3().setFromObject(obj), c = new THREE.Vector3(), sz = new THREE.Vector3();
    box.getCenter(c); box.getSize(sz);
    obj.position.sub(c);
    grp.add(obj);
    grp.userData.size = Math.max(sz.x, sz.y) * 0.8 || 1;
    grp.userData.label = label;
    if (current === grp) { $('hModel').textContent = label; placeModel(); }
  }
  if (scanCache[file]) { show(scanCache[file]); }
  else {
    new THREE.GLTFLoader().load(SCAN_BASE + file, function (g) { scanCache[file] = g.scene; show(g.scene); },
      undefined, function () { if (current === grp) { $('hModel').textContent = 'The 3D scan could not load. Check the connection.'; } });
  }
  return grp;
}
var GNM_BASE = 'https://cdn.jsdelivr.net/gh/Hacastro/drgpt-hologram@c2a0f3e85510734cf69457d7d218b05471702b78/';
/* v6.0: the talking AI face is Harvey Castro's own likeness, made from his 3D scan and photo and
   fitted to Google's GNM Head (Apache 2.0) so it can move. Always labelled as an AI version of him.
   It looks at you: the head turns toward your tracked eye and each eyeball aims straight at it. */
var GNM_FILE = 'harvey_talking_v6.glb';
var GNM_NAME = 'AI version of Harvey Castro, MD, DR GPT\u2122';
var GNM_MOODS = [
  ['Smiling at you', { happy: 0.75 }],
  ['Listening', { squint: 0.25 }],
  ['Surprised', { surprise: 0.8 }],
  ['Big grin', { smile_wide: 0.95, squint: 0.2 }],
  ['Thinking it over', { squint: 0.6, sad: 0.4 }],
  ['Winking', { wink_left: 1.3, happy: 0.5 }]
];
function gnmHoloMaterial(part, uni, map) {
  /* natural skin, with a thin teal light on the edges so it still reads as a hologram */
  var eye = part === 'eye_l' || part === 'eye_r', m = new THREE.MeshStandardMaterial({
    map: map || null, vertexColors: eye || part === 'inner' || part === 'teeth' || part === 'strands', side: THREE.DoubleSide, metalness: 0,
    color: { teeth: 0xcfc6b8, tongue: 0x94473f, body: 0xd8d8dc }[part] || 0xffffff,
    roughness: eye ? 0.14 : (part === 'skin' ? 0.86 : 1)
  });
  /* fill light carried by the material, so skin keeps its true light olive tone in the dark room */
  if (map) {
    /* this renderer outputs colours as they are, so read the photo colours as they are too */
    if (map.encoding !== THREE.LinearEncoding) { map.encoding = THREE.LinearEncoding; map.needsUpdate = true; }
    m.emissiveMap = map; m.emissive = new THREE.Color(0xffffff);
    m.emissiveIntensity = part === 'skin' ? 0.50 : 0.42;
    m.color.setScalar(part === 'skin' ? 0.40 : (part === 'hair' ? 0.8 : 0.42));
  } else if (eye) { m.color.setScalar(1.15); m.emissive = new THREE.Color(0x0d0a08); }
  else if (part === 'tongue') { m.color.setHex(0x5a2c28); }
  else if (part === 'teeth') { m.color.setHex(0x9a958c); /* shaded toward the back, so no teeth show at the corners */ }
  if (part === 'skin' || part === 'hair' || part === 'body') {
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uTime = uni.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHy;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvHy = position.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vHy;')
        .replace('#include <dithering_fragment>', [
          'float fres = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 3.4);',
          /* black hair stays black: take the coloured room light out of dark areas */
          'float gy = dot(gl_FragColor.rgb, vec3(0.33)); gl_FragColor.rgb = mix(vec3(gy), gl_FragColor.rgb, smoothstep(0.10, 0.34, gy));',
          'float sweep = exp(-pow((vHy - (-0.1 + mod(uTime * 0.07, 0.8))) * 90.0, 2.0));',
          /* dark hair keeps its colour at the edges; the light sweep stays faint on the face */
          'gl_FragColor.rgb += vec3(0.30, 0.90, 0.82) * (fres * ' + (part === 'skin' ? '0.22 * mix(0.22, 1.0, smoothstep(0.10, 0.34, gy))' : '0.16') + ' + sweep * ' + (part === 'skin' ? '0.045' : '0.10') + ');',
          /* the jacket dissolves into light */
          'float edge = smoothstep(-0.13, 0.01, vHy);',
          'if (edge < 0.99 && fract(vHy * 170.0 - uTime * 0.4) > edge) { discard; }',
          '#include <dithering_fragment>'].join('\n'));
    };
    m.customProgramCacheKey = function () { return 'dgface-' + part; };
  }
  return m;
}
function gnmHeadModel() {
  var grp = new THREE.Group();
  grp.userData = { size: 1, noSpin: true, label: 'Loading AI Harvey…' };
  var uni = { uTime: { value: 0 } };
  function show(scene) {
    var obj = scene.clone(true), parts = {}, morphs = [];
    obj.traverse(function (o) {
      if (o.isMesh) {
        o.material = gnmHoloMaterial(o.name, uni, o.material.map);
        parts[o.name] = o;
        if (o.morphTargetDictionary) { morphs.push(o); }
      } else if (o.name && !parts[o.name]) { parts[o.name] = o; }
    });
    /* GLTFLoader names the node and the mesh alike; pivots are the nodes holding each eye */
    var eyeL = obj.getObjectByName('eye_l'), eyeR = obj.getObjectByName('eye_r');
    var head = new THREE.Group(), torso = obj.getObjectByName('body'); head.add(obj);
    if (torso) { torso.parent.remove(torso); }
    /* turn about the neck, which sits about 0.13 up in model units */
    obj.position.y = -0.21; head.position.y = 0.21;
    var box = new THREE.Box3().setFromObject(head), c = new THREE.Vector3(), sz = new THREE.Vector3();
    box.getCenter(c); box.getSize(sz);
    c.y -= sz.y * 0.1; /* leave room for the shoulders */
    head.position.sub(c);
    grp.add(head);
    /* the jacket stays still while the head turns */
    if (torso) { torso.position.copy(c).multiplyScalar(-1); grp.add(torso); }
    /* soft halo ring under the chin, so it reads as a projection */
    var ring = new THREE.Mesh(new THREE.RingGeometry(sz.x * 0.86, sz.x * 0.94, 72),
      new THREE.MeshBasicMaterial({ color: 0x7fd6c9, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -sz.y * 1.02; grp.add(ring);
    var w = {}, goalW = {}, mood = -1, nextMood = 0, blinkAt = 1.5, blinkT = -1, yaw = 0, pitch = 0, tmp = new THREE.Vector3();
    function setW(name, v) {
      var i, m, k;
      for (i = 0; i < morphs.length; i++) {
        m = morphs[i]; k = m.morphTargetDictionary[name];
        if (k !== undefined) { m.morphTargetInfluences[k] = v; }
      }
    }
    /* eye contact: point one eyeball exactly at the viewer, in the head's own frame, with no lag */
    function aim(eye) {
      if (!eye) { return; }
      var r = eye.userData.rest || [0, 0], p = eye.parent.worldToLocal(tmp.copy(eyeWorld())).sub(eye.position);
      eye.rotation.order = 'YXZ';
      eye.rotation.y = Math.max(-0.6, Math.min(0.6, Math.atan2(p.x, Math.max(0.001, p.z)))) - r[0];
      eye.rotation.x = Math.max(-0.42, Math.min(0.42, -Math.atan2(p.y, Math.max(0.001, Math.sqrt(p.x * p.x + p.z * p.z))))) - r[1];
    }
    var NAMES = ['happy', 'smile_wide', 'surprise', 'wink_left', 'wink_right', 'sad', 'pucker', 'squint', 'blink', 'open', 'round', 'wide'];
    var j, talking = false;
    for (j = 0; j < NAMES.length; j++) { w[NAMES[j]] = 0; goalW[NAMES[j]] = 0; }
    grp.userData.tick = function (t, dt) {
      var n, k, lv, ty, tp;
      uni.uTime.value = t;
      /* v5.2: face-voice.js supplies the mouth while the face is speaking */
      var mo = window.DG_FACE ? window.DG_FACE.mouth() : null;
      if (mo) {
        if (!talking) { $('hModel').textContent = GNM_NAME + '. Speaking'; }
        talking = true; nextMood = t + 1.2;
        for (k in goalW) { goalW[k] = 0; }
        goalW.happy = 0.15;
        if (mo.smile) { goalW.happy = 1.3; }
        if (mo.wow) { goalW.surprise = 0.8; goalW.happy = 0; }
      } else if (talking) { talking = false; w.open = w.round = w.wide = 0; for (k in goalW) { goalW[k] = 0; } goalW.happy = 0.8; }
      if (!mo && t > nextMood) {
        mood = (mood + 1) % GNM_MOODS.length;
        nextMood = t + 3.2;
        for (k in goalW) { goalW[k] = 0; }
        for (k in GNM_MOODS[mood][1]) { goalW[k] = GNM_MOODS[mood][1][k]; }
        $('hModel').textContent = GNM_NAME + '. ' + GNM_MOODS[mood][0];
      }
      /* natural blinks every 2 to 5 seconds */
      if (t > blinkAt) { blinkT = t; blinkAt = t + 2 + Math.random() * 3; }
      var b = blinkT >= 0 ? Math.max(0, 1 - Math.abs((t - blinkT) - 0.09) / 0.09) : 0;
      for (k in w) {
        if (mo && (k === 'open' || k === 'round' || k === 'wide')) { w[k] += (mo[k] * (k === 'open' ? 0.36 : 0.62) - w[k]) * Math.min(1, dt * 26); }
        else { w[k] += (goalW[k] - w[k]) * Math.min(1, dt * 5); }
        setW(k, k === 'blink' ? Math.min(1.45, w[k] + b * 1.45) : w[k]);
      }
      /* look at the viewer: your tracked eye, or the drifting touch view */
      if (G && typeof eyeWorld === 'function') {
        lv = grp.worldToLocal(tmp.copy(eyeWorld()));
        ty = Math.max(-0.7, Math.min(0.7, Math.atan2(lv.x, Math.max(0.01, lv.z))));
        tp = Math.max(-0.4, Math.min(0.4, -Math.atan2(lv.y, Math.max(0.01, Math.sqrt(lv.x * lv.x + lv.z * lv.z)))));
        yaw += (ty - yaw) * Math.min(1, dt * 4); pitch += (tp - pitch) * Math.min(1, dt * 4);
        head.rotation.set(pitch * 0.6, yaw * 0.6, 0);
        head.updateMatrixWorld(true); aim(eyeL); aim(eyeR);
      }
    };
    grp.userData.size = Math.max(sz.x, sz.y) * 0.98 || 1;
    grp.userData.label = GNM_NAME;
    if (current === grp) { $('hModel').textContent = grp.userData.label; placeModel(); }
  }
  if (scanCache[GNM_FILE]) { show(scanCache[GNM_FILE]); }
  else {
    new THREE.GLTFLoader().load(GNM_BASE + GNM_FILE, function (g) { scanCache[GNM_FILE] = g.scene; show(g.scene); },
      undefined, function () { if (current === grp) { $('hModel').textContent = 'The AI face could not load. Check the connection.'; } });
  }
  return grp;
}
/* Hologram heart: a mesh made from Harvey's Higgsfield concept frame, drawn as glowing light */
var HOLO_VS = [
  'varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying float vY;',
  'void main(){',
  '  vUv = uv;',
  '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
  '  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);',
  '  vY = (modelMatrix * vec4(position, 1.0)).y;',
  '  gl_Position = projectionMatrix * mv;',
  '}'].join('\n');
var HOLO_FS = [
  'uniform sampler2D map; uniform float hasMap; uniform float uTime;',
  'varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying float vY;',
  'void main(){',
  '  vec3 tex = hasMap > 0.5 ? texture2D(map, vUv).rgb : vec3(0.5);',
  '  float lum = dot(tex, vec3(0.299, 0.587, 0.114));',
  '  float warm = clamp((tex.r - tex.b) * 2.5, 0.0, 1.0);',
  '  float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);',
  '  vec3 teal = vec3(0.50, 0.95, 0.88); vec3 coral = vec3(1.0, 0.42, 0.32);',
  '  float side = clamp(-normalize(vN).x * 1.3 - 0.05, 0.0, 1.0);',
  '  vec3 body = mix(teal, coral, max(warm * 0.9, side * 0.9)) * (0.25 + lum * 0.9);',
  '  float scan = 0.85 + 0.15 * sin(vY * 70.0 - uTime * 3.0);',
  '  vec3 col = (body + mix(teal, coral, side * 0.75) * fres * 1.6) * scan;',
  '  float a = clamp(0.16 + lum * 0.35 + fres * 0.9, 0.0, 1.0);',
  '  gl_FragColor = vec4(col * a, a);',
  '}'].join('\n');
function holoHeartModel() {
  var file = 'holo_heart.glb';
  var grp = new THREE.Group();
  grp.userData = { size: 1, beat: true, sway: true, swayAmp: 0.5, label: 'Loading the hologram heart…' };
  var uni = { uTime: { value: 0 } };
  function show(scene) {
    var obj = scene.clone(true), pts = [], k, pos;
    obj.traverse(function (o) {
      if (o.isMesh) {
        var map = o.material && o.material.map;
        o.material = new THREE.ShaderMaterial({
          uniforms: { map: { value: map || null }, hasMap: { value: map ? 1 : 0 }, uTime: uni.uTime },
          vertexShader: HOLO_VS, fragmentShader: HOLO_FS,
          transparent: true, depthWrite: false, side: THREE.DoubleSide,
          blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
        });
        pos = o.geometry.attributes.position;
        o.updateMatrixWorld(true);
        for (k = 0; k < pos.count; k += 9) {
          pts.push(new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld));
        }
      }
    });
    var box = new THREE.Box3().setFromObject(obj), c = new THREE.Vector3(), sz = new THREE.Vector3();
    box.getCenter(c); box.getSize(sz);
    obj.position.sub(c);
    grp.add(obj);
    /* sparkle dust on the surface, like the concept frame */
    var arr = new Float32Array(pts.length * 3), i;
    for (i = 0; i < pts.length; i++) {
      arr[i * 3] = pts[i].x - c.x; arr[i * 3 + 1] = pts[i].y - c.y; arr[i * 3 + 2] = pts[i].z - c.z;
    }
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    var pm = new THREE.PointsMaterial({ color: 0xd9fff8, size: Math.max(sz.x, sz.y) * 0.006, transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false });
    var sparks = new THREE.Points(pg, pm);
    grp.add(sparks);
    grp.userData.tick = function (t) { uni.uTime.value = t; pm.opacity = 0.55 + 0.2 * Math.sin(t * 2.3); };
    grp.userData.size = Math.max(sz.x, sz.y) * 0.8 || 1;
    grp.userData.label = 'Hologram heart, 72 bpm. AI-made illustration, not to scale';
    if (current === grp) { $('hModel').textContent = grp.userData.label; placeModel(); }
  }
  if (scanCache[file]) { show(scanCache[file]); }
  else {
    new THREE.GLTFLoader().load(HOLO_BASE + file, function (g) { scanCache[file] = g.scene; show(g.scene); },
      undefined, function () { if (current === grp) { $('hModel').textContent = 'The hologram heart could not load. Check the connection.'; } });
  }
  return grp;
}
function pickModel(m) {
  if (m === 'photo') { $('mSel').value = S.model; $('pfile').click(); return; }
  if (m === 'stl') { $('mSel').value = S.model; $('file').click(); return; }
  S.model = m; save();
  if (typeof syncStrip === 'function') { syncStrip(m); }
  track('hologram_scene', { scene: m });
  $('mSel').value = m;
  if (m === 'dna') { setModel(dnaModel()); }
  else if (m === 'mol') { setModel(molModel()); }
  else if (m === 'logo') { setModel(logoModel()); }
  else if (m === 'harvey') { setModel(scanModel('harvey_scan_bust.glb', 'Harvey Castro, MD, MBA. Real 3D scan, NextMed Health 2025')); }
  else if (m === 'body') { setModel(scanModel('harvey_scan_full.glb', 'Harvey Castro, MD, MBA. Full body 3D scan')); }
  else if (m === 'portrait') { setModel(harveyModel()); }
  else if (m === 'virus') { setModel(virusModel()); }
  else if (m === 'cells') { setModel(cellsModel()); }
  else if (m === 'neural') { setModel(neuralModel()); }
  else if (m === 'atom') { setModel(atomModel()); }
  else if (m === 'earth') { setModel(earthModel()); }
  else if (m === 'rocket') { setModel(rocketModel()); }
  else if (m === 'pills') { setModel(pillsModel()); }
  else if (m === 'poker') { setModel(pokerModel()); }
  else if (m === 'hands') { setModel(handsModel()); }
  else if (m === 'holoheart') { setModel(holoHeartModel()); }
  else if (m === 'face') { setModel(gnmHeadModel()); }
  else { setModel(heartModel()); }
}
function paintModels() { $('mSel').value = 'custom'; }

/* ---------- eye: camera frame to world ---------- */
var _eye = v3(0, 0, 0);
function eyeWorld() {
  _eye.copy(G.camPos)
    .add(G.X.clone().multiplyScalar(rel.x))
    .add(G.U.clone().multiplyScalar(rel.y))
    .add(G.N.clone().multiplyScalar(rel.z));
  return _eye;
}

/* ---------- touch / mouse ---------- */
function onPoint(e) {
  if (mode === 'camera') { return; }
  var p = e.touches ? e.touches[0] : e;
  if (!p) { return; }
  var nx = p.clientX / window.innerWidth - 0.5, ny = p.clientY / window.innerHeight - 0.5;
  goal.x = G.base.x + nx * S.sw * 1.8;
  goal.y = G.base.y - ny * S.sw * 1.2;
  goal.z = G.base.z;
  lastInput = Date.now();
}
canvas.addEventListener('pointermove', onPoint);
canvas.addEventListener('pointerdown', onPoint);
canvas.addEventListener('touchmove', function (e) { onPoint(e); e.preventDefault(); }, { passive: false });
var lastTap = 0, toastTimer = null;
function toast(msg, ms) {
  var t = $('toast');
  t.textContent = msg; t.className = 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.className = ''; }, ms || 2600);
}
function showUI() { document.body.classList.remove('bare'); stopLoop(); }
canvas.addEventListener('pointerup', function () {
  var now = Date.now();
  if (now - lastTap < 320 && document.body.classList.contains('bare')) { showUI(); }
  lastTap = now;
});

/* ---------- eye tracking ---------- */
var video = document.createElement('video');
video.setAttribute('playsinline', ''); video.muted = true;
var fm = null, busy = false, stream = null;
var pv = $('cam'), pctx = pv.getContext('2d'), faceTipShown = false;
pv.setAttribute('role', 'button'); pv.setAttribute('tabindex', '0');
pv.setAttribute('aria-label', 'Camera preview. Tap to hide or show your face. Tracking keeps running.');
function faceToggle() {
  S.noface = !S.noface; save(); pressed('tFace', S.noface);
  toast(S.noface ? 'Face hidden. Eye tracking is still on.' : 'Face preview on.');
}
pv.addEventListener('click', faceToggle);
pv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); faceToggle(); } });
function drawPreview(A, B) {
  if (!S.preview || !video.videoWidth) { pv.className = ''; return; }
  pv.className = 'on';
  var w = pv.width, h = pv.height;
  if (S.noface) {
    /* privacy view: tracking keeps running, only the eye dots and a face outline show */
    pctx.fillStyle = '#0b1a1d'; pctx.fillRect(0, 0, w, h);
    pctx.strokeStyle = 'rgba(127,214,201,.5)'; pctx.lineWidth = 1.5;
    var cxp = (1 - (A.x + B.x) / 2) * w, cyp = (A.y + B.y) / 2 * h, rr = Math.max(14, Math.abs(A.x - B.x) * w * 1.6);
    pctx.beginPath(); pctx.ellipse(cxp, cyp + rr * 0.35, rr, rr * 1.3, 0, 0, Math.PI * 2); pctx.stroke();
  } else {
    pctx.save();
    pctx.translate(w, 0); pctx.scale(-1, 1); /* mirror, like a selfie */
    pctx.drawImage(video, 0, 0, w, h);
    pctx.restore();
  }
  if (!faceTipShown) { faceTipShown = true; toast('Tip: tap the preview to hide your face. Tracking keeps running.', 4200); }
  var pts = S.eye === 'left' ? [B] : (S.eye === 'right' ? [A] : [A, B]), i;
  pctx.fillStyle = '#ff5a4e';
  for (i = 0; i < pts.length; i++) {
    pctx.beginPath(); pctx.arc((1 - pts[i].x) * w, pts[i].y * h, 4, 0, Math.PI * 2); pctx.fill();
  }
}

function say(t) { $('msg').textContent = t; }
function status(kind, text, extra) {
  $('dot').className = kind;
  $('hMode').textContent = text;
  $('hEye').textContent = extra || '';
}
function loadScript(src, cb) {
  var s = document.createElement('script');
  s.src = src; s.crossOrigin = 'anonymous';
  s.onload = function () { cb(true); };
  s.onerror = function () { cb(false); };
  document.head.appendChild(s);
}
function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.isSecureContext) {
    say('The camera is not available on this page. Open https://www.harveycastromd.com/tools/hologram in Safari, or use touch.');
    return;
  }
  say('Asking for the camera...');
  $('iCam').disabled = true; $('iCam').textContent = 'Starting…';
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
    .then(function (st) {
      stream = st;
      video.srcObject = stream;
      video.play();
      say('Loading the eye tracker...');
      loadScript(FM + 'face_mesh.js', function (ok) {
        if (!ok || !window.FaceMesh) { say('The eye tracker could not load. Check the connection and try again.'); $('iCam').disabled = false; $('iCam').textContent = 'Start eye tracking'; return; }
        fm = new window.FaceMesh({ locateFile: function (f) { return FM + f; } });
        fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
        fm.onResults(onFace);
        mode = 'camera';
        fx.reset(); fy.reset(); fz.reset();
        status('warn', 'Looking for your face');
        $('intro').className = 'gone';
        trackBtn(true);
        $('iCam').disabled = false; $('iCam').textContent = 'Start eye tracking';
        say('');
        mv.camStart = Date.now(); mv.samples = []; mv.lastHint = 0;
        mgStartCamera();
        toast('Keep moving: close one eye and lean slowly side to side', 3600);
        pump();
      });
    }, function () {
      say('Camera permission was not given. You can still use touch, or allow the camera in your browser settings and try again.');
      $('iCam').disabled = false; $('iCam').textContent = 'Start eye tracking';
    });
}
function trackBtn(on) {
  var b = $('bTrack');
  b.className = on ? 'on' : 'primary';
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.textContent = on ? 'Stop eyes' : 'Eyes';
}
function stopCamera() {
  mode = 'touch';
  if (stream) { var tr = stream.getTracks(), i; for (i = 0; i < tr.length; i++) { tr[i].stop(); } stream = null; }
  video.srcObject = null;
  pv.className = '';
  trackBtn(false);
  lastFace = 0; lastInput = 0;
  status('', 'Touch', 'drag to look around');
  mgSet('off');
  toast('Eye tracking stopped. The camera is off.');
}
function pump() {
  if (mode !== 'camera') { return; }
  if (video.readyState >= 2 && !busy) {
    busy = true;
    fm.send({ image: video }).then(function () { busy = false; }, function () { busy = false; });
  }
  requestAnimationFrame(pump);
}
function onFace(res) {
  var lm = res.multiFaceLandmarks && res.multiFaceLandmarks[0];
  if (!lm || !lm[473]) { return; }
  var now = Date.now();
  lastFace = now;
  var vw = video.videoWidth || 640, vh = video.videoHeight || 480;
  var A = lm[468], B = lm[473];
  var dx = (A.x - B.x) * vw, dy = (A.y - B.y) * vh, d = Math.sqrt(dx * dx + dy * dy);
  if (d < 2) { return; }
  var f = (vw / 2) / Math.tan(CAM_FOV * Math.PI / 360);
  var z = f * IPD / d * (S.k / 100);
  var px = S.eye === 'left' ? B : (S.eye === 'right' ? A : { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
  var sx = S.flip ? 1 : -1;
  var minCut = 3 - S.smooth / 100 * 2.6, beta = 0.04;
  goal.x = fx.f(sx * (px.x - 0.5) * vw * z / f, now, minCut, beta);
  goal.y = fy.f(-(px.y - 0.5) * vh * z / f, now, minCut, beta);
  goal.z = fz.f(z, now, minCut * 0.6, beta);
  status('ok', 'Eye tracking', Math.round(goal.z) + ' cm');
  mvSample(goal.x, now);
  mgOnEye(goal.x);
  drawPreview(A, B);
}

/* stronger start-screen wording: movement is what makes the 3D appear */
(function () {
  var intro = $('intro'); if (!intro) { return; }
  var li = intro.querySelectorAll('ol li'), i;
  for (i = 0; i < li.length; i++) {
    if (/lean slowly side to side/i.test(li[i].textContent)) {
      li[i].innerHTML = '<b>Keep moving.</b> Close one eye and lean slowly side to side, up and down. The 3D only appears while your view changes. Holding still makes it look flat.';
    }
  }
  var ul = intro.querySelector('.tips ul');
  if (ul) {
    var first = document.createElement('li');
    first.innerHTML = '<b>Move to see it.</b> Peek around the sides of the model like you would around a real object. Slow, steady moves look best.';
    ul.insertBefore(first, ul.firstChild);
  }
})();

/* ---------- v4: start screen over the live scene, tilt, scene strip, recording, rocket controls ---------- */
(function () {
  var st = document.createElement('style');
  st.textContent =
    '#intro{background:linear-gradient(to top,rgba(4,10,11,.97) 0%,rgba(4,10,11,.9) 48%,rgba(4,10,11,.15) 78%,rgba(4,10,11,0) 100%)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;place-items:end center!important}' +
    '#card{background:rgba(8,16,18,.9)!important;margin:0 auto!important;max-height:58vh;overflow:auto}' +
    '#card .mv-hint{margin:8px 0 0!important;color:#c9efe8!important}#card .mv-hint b{color:#7fd6c9}' +
    '#strip{position:fixed;left:0;right:0;bottom:66px;z-index:20;display:flex;gap:8px;overflow-x:auto;padding:6px max(12px,env(safe-area-inset-left));scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
    '#strip::-webkit-scrollbar{display:none}#intro:not(.gone)~#strip,body.bare #strip{display:none}' +
    '#strip button{flex:0 0 auto;scroll-snap-align:start;width:64px;height:64px;padding:0;border-radius:14px;border:2px solid rgba(127,214,201,.25);background:#0b1a1d center/cover no-repeat;position:relative;overflow:hidden;color:#fff}' +
    '#strip button[aria-pressed=true]{border-color:#ff5a4e;box-shadow:0 0 0 2px rgba(255,90,78,.35)}' +
    '#strip button span{position:absolute;left:0;right:0;bottom:0;font:600 9px/1.2 system-ui,sans-serif;padding:2px 3px;background:rgba(0,0,0,.6);text-align:center}' +
    '#strip button.rec{background:#2a0f0d;border-color:rgba(255,90,78,.6)}#strip button.rec i{display:block;width:16px;height:16px;border-radius:50%;background:#ff5a4e;margin:14px auto 0}' +
    '#drgpt-hologram .mv-sign{bottom:146px!important}' +
    '#rk{position:fixed;right:max(12px,env(safe-area-inset-right));top:62px;z-index:21;display:none;gap:6px}#rk.on{display:flex}body.bare #rk,#intro:not(.gone)~#rk{display:none!important}' +
    '#rk button{min-height:40px;padding:0 12px;border-radius:999px;border:1px solid rgba(127,214,201,.5);background:rgba(6,14,16,.8);color:#f2fbf9;font:600 13px system-ui,sans-serif}' +
    '#recDot{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:40;display:none;padding:6px 12px;border-radius:999px;background:rgba(160,20,10,.85);color:#fff;font:700 13px system-ui,sans-serif}#recDot.on{display:block}';
  document.head.appendChild(st);
})();

/* scene strip: pictures instead of a dropdown, best first, same order as the menu */
var STRIP = [['face', 'AI Harvey'], ['rocket', 'Rocket'], ['poker', 'Royal flush'], ['hands', 'Poker hands'], ['harvey', 'Harvey 3D'], ['holoheart', 'Heart'], ['neural', 'AI network'], ['virus', 'Virus'], ['earth', 'Earth'], ['cells', 'Blood cells'], ['dna', 'DNA'], ['body', 'Full body'], ['logo', 'DR GPT™'], ['atom', 'Atom'], ['mol', 'Molecule'], ['heart', 'Heart beat'], ['pills', 'Capsules'], ['portrait', 'Photo 3D']];
(function () {
  var host = $('drgpt-hologram') || document.body, bar = document.createElement('div'), i, b;
  bar.id = 'strip'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Scenes');
  for (i = 0; i < STRIP.length; i++) {
    b = document.createElement('button'); b.type = 'button';
    b.setAttribute('data-m', STRIP[i][0]); b.setAttribute('aria-label', STRIP[i][1]); b.setAttribute('aria-pressed', 'false');
    b.style.backgroundImage = 'url(' + APP_BASE + 'thumbs/' + STRIP[i][0] + '.jpg)';
    b.innerHTML = '<span>' + STRIP[i][1] + '</span>';
    b.addEventListener('click', function () { pickModel(this.getAttribute('data-m')); });
    bar.appendChild(b);
  }
  var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'rec'; rb.setAttribute('aria-label', 'Record a 10-second clip');
  rb.innerHTML = '<i></i><span>Record</span>'; rb.addEventListener('click', function () { recordClip(); });
  bar.appendChild(rb);
  host.appendChild(bar);
  var rk = document.createElement('div'); rk.id = 'rk';
  rk.innerHTML = '<button type="button" id="rkAgain">↻ Launch again</button><button type="button" id="rkPause">Pause</button>';
  host.appendChild(rk);
  var rd = document.createElement('div'); rd.id = 'recDot'; rd.setAttribute('role', 'status'); rd.setAttribute('aria-live', 'polite'); host.appendChild(rd);
  $('rkAgain').addEventListener('click', function () { if (current && current.userData.restart) { current.userData.restart(); $('rkPause').textContent = 'Pause'; track('hologram_rocket', { action: 'replay' }); } });
  $('rkPause').addEventListener('click', function () { if (current && current.userData.togglePause) { var p = current.userData.togglePause(); this.textContent = p ? 'Play' : 'Pause'; } });
})();
function syncStrip(m) {
  var bs = document.querySelectorAll('#strip button[data-m]'), i;
  for (i = 0; i < bs.length; i++) { bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-m') === m ? 'true' : 'false'); }
  var rk = $('rk'); if (rk) { rk.className = m === 'rocket' ? 'on' : ''; $('rkPause').textContent = 'Pause'; }
}

/* tilt: for people who skip the camera, tilting the phone moves the view */
var tilt = { on: false, b0: null, g0: null, lastDrag: 0 };
function onTilt(e) {
  if (mode !== 'touch' || e.gamma === null || e.beta === null) { return; }
  if (Date.now() - tilt.lastDrag < 1500) { return; }
  if (tilt.g0 === null) { tilt.g0 = e.gamma; tilt.b0 = e.beta; }
  var gx = Math.max(-1, Math.min(1, (e.gamma - tilt.g0) / 22)), by = Math.max(-1, Math.min(1, (e.beta - tilt.b0) / 22));
  goal.x = G.base.x + gx * S.sw * 0.9;
  goal.y = G.base.y - by * S.sw * 0.6;
  goal.z = G.base.z;
  lastInput = Date.now();
  if (!tilt.on) { tilt.on = true; track('hologram_mode', { mode: 'tilt' }); }
}
function startTilt() {
  tilt.g0 = null; tilt.b0 = null;
  function go() { window.addEventListener('deviceorientation', onTilt); }
  try {
    if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission === 'function') {
      window.DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') { go(); } }, function () {});
    } else if (window.DeviceOrientationEvent) { go(); }
  } catch (e) {}
}
canvas.addEventListener('pointerdown', function () { tilt.lastDrag = Date.now(); });
canvas.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') { tilt.lastDrag = Date.now(); } });
$('iTouch').addEventListener('click', function () { startTilt(); track('hologram_mode', { mode: 'touch' }); });
$('iCam').addEventListener('click', function () { track('hologram_mode', { mode: 'camera' }); });

/* record a 10-second clip of the scene, then share or save it */
var recBusy = false;
function recordClip() {
  if (recBusy) { return; }
  if (!canvas.captureStream || !window.MediaRecorder) { toast('Recording is not supported in this browser. Try Chrome or Safari.', 4200); return; }
  var types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], type = '', i;
  for (i = 0; i < types.length; i++) { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { type = types[i]; break; } }
  var stream, rec, chunks = [];
  try { stream = canvas.captureStream(30); rec = type ? new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6000000 }) : new MediaRecorder(stream); }
  catch (e) { toast('Recording could not start on this device.', 4200); return; }
  recBusy = true; openSet(false);
  var dot = $('recDot'), left = 10;
  dot.textContent = '● Recording 10'; dot.className = 'on';
  var tmr = setInterval(function () { left--; dot.textContent = '● Recording ' + left; if (left <= 0) { clearInterval(tmr); } }, 1000);
  rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) { chunks.push(ev.data); } };
  rec.onstop = function () {
    dot.className = ''; recBusy = false;
    var mt = rec.mimeType || type || 'video/webm', ext = /mp4/.test(mt) ? 'mp4' : 'webm';
    var blob = new Blob(chunks, { type: mt.split(';')[0] }), name = 'dr-gpt-hologram-' + (S.model || 'scene') + '.' + ext;
    track('hologram_record', { scene: S.model });
    var file = null; try { file = new File([blob], name, { type: blob.type }); } catch (e2) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'DR GPT™ Hologram', text: 'Made with the free DR GPT™ Hologram: https://www.harveycastromd.com/tools/hologram' }).then(null, function () { saveBlob(blob, name); });
    } else { saveBlob(blob, name); }
  };
  rec.start(500);
  setTimeout(function () { try { rec.stop(); } catch (e3) {} }, 10000);
}
function saveBlob(blob, name) {
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 4000);
  toast('Clip saved. Share it and tag /HarveyCastroMD', 4200);
}
if ($('sRec')) { $('sRec').addEventListener('click', function () { recordClip(); }); }

/* ---------- easy sharing: one tap, the scene comes along, desktop visitors get a QR for their phone ---------- */
var SHARE_BASE = 'https://www.harveycastromd.com/tools/hologram';
var SCENE_NAMES = { face: 'the AI version of Harvey Castro, MD, that looks back at you', rocket: 'a rocket launch', poker: 'a royal flush, the best hand in poker,', hands: 'every poker hand ranked from best to worst', harvey: 'a 3D scan of Harvey Castro, MD', body: 'a full body 3D scan', holoheart: 'a glowing hologram heart', neural: 'an AI neural network', virus: 'a virus', earth: 'Earth and satellites', cells: 'blood cells', dna: 'a DNA helix', logo: 'the DR GPT™ logo', atom: 'an atom', mol: 'a molecule', heart: 'a beating heart', pills: 'capsules', portrait: 'a 3D photo' };
function shareUrl(src) { return SHARE_BASE + '?scene=' + encodeURIComponent(S.model || 'rocket') + '&utm_source=' + src + '&utm_medium=share&utm_campaign=hologram'; }
function shareText() { return 'Try this free 3D hologram on your phone: ' + (SCENE_NAMES[S.model] || 'a 3D scene') + ' floats above your screen. Lean side to side.'; }
(function () {
  var st = document.createElement('style');
  st.textContent = '#shp{position:fixed;inset:0;z-index:50;display:none;place-items:end center;background:rgba(0,0,0,.55);padding:12px}#shp.on{display:grid}' +
    '#shp .box{width:100%;max-width:420px;background:#0b1a1d;border:1px solid rgba(127,214,201,.4);border-radius:22px;padding:18px 16px;color:#f2fbf9;font:500 15px/1.4 system-ui,-apple-system,sans-serif}' +
    '#shp h2{margin:0 0 4px;font-size:20px}#shp p{margin:0 0 12px;color:#b9cfcb}#shp .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '#shp .gr a,#shp .gr button{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:14px;border:1px solid rgba(127,214,201,.35);background:#10262a;color:#f2fbf9;font:600 14px system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '#shp .gr .pri{grid-column:1/-1;background:#ff5a4e;border-color:#ff5a4e;color:#fff;font-size:16px}' +
    '#shp .qr{display:none;margin-top:12px;text-align:center}#shp .qr img{width:160px;height:160px;border-radius:10px;background:#fff}#shp .qr small{display:block;color:#b9cfcb;margin-top:4px}' +
    '#shp .x{margin-top:12px;width:100%;min-height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#f2fbf9;font:600 15px system-ui,sans-serif}' +
    '#shareFab{position:fixed;right:max(12px,env(safe-area-inset-right));top:60px;z-index:22;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:#ff5a4e;color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 6px 18px rgba(255,90,78,.35)}' +
    'body.bare #shareFab{display:none}#rk{top:108px!important}' +
    '@media (min-width:900px){#shp{place-items:center}#shp .qr{display:block}}';
  document.head.appendChild(st);
  var host = $('drgpt-hologram') || document.body;
  var p = document.createElement('div'); p.id = 'shp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'shpT');
  p.innerHTML = '<div class="box"><h2 id="shpT">Share the hologram</h2><p id="shpP">Send it to a friend. It opens on the scene you are looking at.</p><div class="gr">' +
    (navigator.share ? '<button type="button" class="pri" id="shNative">Share…</button>' : '') +
    '<a id="shWa" target="_blank" rel="noopener">WhatsApp</a><a id="shSms">Text</a><a id="shMail">Email</a>' +
    '<a id="shX" target="_blank" rel="noopener">X</a><a id="shLi" target="_blank" rel="noopener">LinkedIn</a><a id="shFb" target="_blank" rel="noopener">Facebook</a>' +
    '<button type="button" id="shCopy" style="grid-column:1/-1">Copy link</button></div>' +
    '<div class="qr"><img alt="QR code: scan with your phone to open the DR GPT Hologram" src="' + APP_BASE + 'share_qr.png"><small>On a computer? Scan to open it on your phone, where the 3D works best.</small></div>' +
    '<button type="button" class="x" id="shClose">Close</button></div>';
  host.appendChild(p);
  var fab = document.createElement('button'); fab.type = 'button'; fab.id = 'shareFab'; fab.textContent = 'Share';
  fab.setAttribute('aria-haspopup', 'dialog'); host.appendChild(fab);
  fab.addEventListener('click', openShare);
  p.addEventListener('click', function (e) { if (e.target === p) { closeShare(); } });
  $('shClose').addEventListener('click', closeShare);
  if ($('shNative')) {
    $('shNative').addEventListener('click', function () {
      navigator.share({ title: 'DR GPT™ Hologram', text: shareText(), url: shareUrl('native') }).then(function () { track('hologram_share', { channel: 'native', scene: S.model }); closeShare(); }, function () {});
    });
  }
  $('shCopy').addEventListener('click', function () {
    var u = shareUrl('copy'), btn = this;
    function done() { btn.textContent = 'Link copied'; track('hologram_share', { channel: 'copy', scene: S.model }); setTimeout(function () { btn.textContent = 'Copy link'; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(done, function () { toast(u, 8000); }); } else { toast(u, 8000); }
  });
  var ids = ['shWa', 'shSms', 'shMail', 'shX', 'shLi', 'shFb'], k;
  for (k = 0; k < ids.length; k++) { $(ids[k]).addEventListener('click', function () { track('hologram_share', { channel: this.id.slice(2).toLowerCase(), scene: S.model }); }); }
})();
function openShare() {
  var t = shareText();
  $('shWa').href = 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + shareUrl('whatsapp'));
  $('shSms').href = 'sms:?&body=' + encodeURIComponent(t + ' ' + shareUrl('sms'));
  $('shMail').href = 'mailto:?subject=' + encodeURIComponent('A free 3D hologram for your phone') + '&body=' + encodeURIComponent(t + '\n\n' + shareUrl('email'));
  $('shX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(shareUrl('x'));
  $('shLi').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(shareUrl('linkedin'));
  $('shFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl('facebook'));
  $('shp').className = 'on'; track('hologram_share_open', { scene: S.model });
  setTimeout(function () { var f = $('shNative') || $('shWa'); if (f) { f.focus(); } }, 30);
}
function closeShare() { $('shp').className = ''; $('shareFab').focus(); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('shp').className === 'on') { closeShare(); } });

/* ---------- move sign: a live track that mirrors the head, plus a standing reminder ---------- */
var mg = { el: null, dot: null, L: null, R: null, txt: null, phase: 'off', cx: null, cxN: 0, cxSum: 0, left: false, right: false, doneAt: 0, touchUsed: false };
(function () {
  var host = $('drgpt-hologram') || document.body;
  var st = document.createElement('style');
  st.textContent = '#drgpt-hologram .mv-sign{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:25;width:calc(100% - 32px);max-width:360px;padding:10px 14px 12px;border-radius:18px;background:rgba(6,14,16,.82);border:1px solid rgba(127,214,201,.45);color:#f2fbf9;font:600 15px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .4s}' +
    '#drgpt-hologram .mv-sign.on{opacity:1}#drgpt-hologram .mv-sign.mini{opacity:.72;max-width:280px;padding:8px 12px}' +
    'body.bare #drgpt-hologram .mv-sign{display:none}' +
    '#drgpt-hologram .mv-track{position:relative;height:30px;margin:8px 6px 2px;border-radius:999px;background:rgba(127,214,201,.12);border:1px solid rgba(127,214,201,.3)}' +
    '#drgpt-hologram .mv-end{position:absolute;top:50%;transform:translateY(-50%);font:700 13px system-ui,sans-serif;color:#9fb8b4;padding:0 10px}' +
    '#drgpt-hologram .mv-end.l{left:0}#drgpt-hologram .mv-end.r{right:0}#drgpt-hologram .mv-end.hit{color:#062a24;background:#7fd6c9;border-radius:999px;padding:3px 10px}' +
    '#drgpt-hologram .mv-dot{position:absolute;top:50%;left:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#ff5a4e;box-shadow:0 0 12px rgba(255,90,78,.8);transition:left .08s linear}' +
    '#drgpt-hologram .mv-sign.mini .mv-track{display:none}';
  document.head.appendChild(st);
  var d = document.createElement('div');
  d.className = 'mv-sign'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
  d.innerHTML = '<span class="mv-txt"></span><div class="mv-track" aria-hidden="true"><span class="mv-end l">&#9664; Left</span><span class="mv-end r">Right &#9654;</span><span class="mv-dot"></span></div>';
  host.appendChild(d);
  mg.el = d; mg.txt = d.querySelector('.mv-txt'); mg.dot = d.querySelector('.mv-dot');
  mg.L = d.querySelector('.mv-end.l'); mg.R = d.querySelector('.mv-end.r');
})();
function mgSet(phase, text, mini) {
  mg.phase = phase;
  if (phase === 'off') { mg.el.className = 'mv-sign'; return; }
  if (mg.txt.textContent !== text) { mg.txt.textContent = text; }
  mg.el.className = 'mv-sign on' + (mini ? ' mini' : '');
}
function mgStartCamera() {
  mg.cx = null; mg.cxN = 0; mg.cxSum = 0; mg.left = false; mg.right = false; mg.doneAt = 0;
  mg.L.className = 'mv-end l'; mg.R.className = 'mv-end r';
  mgSet('guide', 'Move your head left and right. The red dot follows you.', false);
}
function mgOnEye(x) {
  if (mg.phase === 'off' || mode !== 'camera') { return; }
  if (mg.cx === null) {
    mg.cxSum += x; mg.cxN++;
    if (mg.cxN >= 12) { mg.cx = mg.cxSum / mg.cxN; }
    return;
  }
  var dx = x - mg.cx, reach = 4;   /* 4 cm each way counts */
  var p = Math.max(-1, Math.min(1, dx / (reach * 1.25)));
  mg.dot.style.left = (50 + p * 36) + '%';
  if (mg.phase !== 'guide') { return; }
  if (dx < -reach && !mg.left) { mg.left = true; mg.L.className = 'mv-end l hit'; }
  if (dx > reach && !mg.right) { mg.right = true; mg.R.className = 'mv-end r hit'; }
  if (mg.left && mg.right) {
    mg.doneAt = Date.now();
    mgSet('praise', 'You have got it. Keep moving to look around the model.', false);
    setTimeout(function () { if (mg.phase === 'praise' && mode === 'camera') { mgSet('remind', '↔ Keep moving to see it in 3D', true); } }, 3200);
  }
}
function mgStartTouch() {
  mg.touchUsed = false;
  mgSet('touch', 'Tilt your phone or drag your finger to look around the model.', true);
}
canvas.addEventListener('pointerdown', function () {
  if (mg.phase === 'touch' && !mg.touchUsed) { mg.touchUsed = true; setTimeout(function () { if (mg.phase === 'touch') { mgSet('off'); } }, 1500); }
});

/* ---------- move coach: the 3D only shows when the viewer moves ---------- */
var mv = { samples: [], camStart: 0, shown: false, shows: 0, lastHint: 0, praised: false, el: null };
(function () {
  var host = $('drgpt-hologram') || document.body;
  var st = document.createElement('style');
  st.textContent = '#drgpt-hologram .mv-coach{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.96);z-index:30;max-width:300px;width:calc(100% - 48px);padding:18px 20px 16px;border-radius:20px;background:rgba(6,14,16,.86);border:1px solid rgba(127,214,201,.45);color:#f2fbf9;text-align:center;font:500 16px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;box-shadow:0 12px 40px rgba(0,0,0,.45)}' +
    '#drgpt-hologram .mv-coach.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}' +
    '#drgpt-hologram .mv-coach b{display:block;font-size:19px;margin:8px 0 4px;color:#7fd6c9}' +
    '#drgpt-hologram .mv-coach svg{width:120px;height:64px;display:block;margin:0 auto}' +
    '#drgpt-hologram .mv-coach .mv-head{animation:mvSway 2.2s ease-in-out infinite;transform-origin:60px 60px}' +
    '#drgpt-hologram .mv-coach button{margin-top:12px;min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid rgba(127,214,201,.6);background:transparent;color:#f2fbf9;font:600 15px system-ui,sans-serif}' +
    '@keyframes mvSway{0%,100%{transform:translateX(-26px) rotate(-6deg)}50%{transform:translateX(26px) rotate(6deg)}}' +
    '@media (prefers-reduced-motion:reduce){#drgpt-hologram .mv-coach .mv-head{animation:none}}';
  document.head.appendChild(st);
  var d = document.createElement('div');
  d.className = 'mv-coach'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
  d.innerHTML = '<svg viewBox="0 0 120 64" aria-hidden="true"><path d="M18 34h-12m6-6l-6 6 6 6M102 34h12m-6-6l6 6-6 6" stroke="#7fd6c9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="mv-head"><circle cx="60" cy="28" r="16" fill="none" stroke="#f2fbf9" stroke-width="3"/><circle cx="54" cy="26" r="2.4" fill="#f2fbf9"/><path d="M63 26h6" stroke="#f2fbf9" stroke-width="2.4" stroke-linecap="round"/><path d="M40 62c2-10 10-16 20-16s18 6 20 16" fill="none" stroke="#f2fbf9" stroke-width="3"/></g></svg>' +
    '<b>Keep moving</b><span>Lean slowly side to side, like peeking around a corner. Standing still makes it look flat.</span><br><button type="button">Got it</button>';
  host.appendChild(d);
  d.querySelector('button').addEventListener('click', function () { mvHide(); mv.lastHint = Date.now() + 8000; });
  mv.el = d;
})();
function mvShow() { if (!mv.el || mv.shown) { return; } mv.shown = true; mv.shows++; mv.lastHint = Date.now(); mv.el.className = 'mv-coach on'; }
function mvHide() { if (!mv.el) { return; } mv.shown = false; mv.el.className = 'mv-coach'; }
function mvRange(ms, now) {
  var lo = 1e9, hi = -1e9, i, s, n = 0;
  for (i = mv.samples.length - 1; i >= 0; i--) {
    s = mv.samples[i]; if (now - s.t > ms) { break; }
    if (s.x < lo) { lo = s.x; } if (s.x > hi) { hi = s.x; } n++;
  }
  return n < 3 ? 0 : hi - lo;
}
function mvSample(x, now) {
  mv.samples.push({ t: now, x: x });
  while (mv.samples.length && now - mv.samples[0].t > 5000) { mv.samples.shift(); }
}
setInterval(function () {
  var now = Date.now();
  if (mode !== 'camera' || !lastFace || now - lastFace > 1200) { if (mode !== 'camera') { mvHide(); } return; }
  var still = mvRange(4000, now) < 1.5;      /* less than 1.5 cm of head travel in 4 s */
  var moving = mvRange(1500, now) > 3;       /* 3 cm or more in the last 1.5 s */
  if (mv.shown && moving) {
    mvHide();
    if (!mv.praised) { mv.praised = true; toast('That is it. Keep moving to look around the sides.', 3200); }
    return;
  }
  var wait = mv.shows === 0 ? 2500 : (mv.shows < 4 ? 9000 : 20000);
  if (mg.phase === 'guide' && now - mv.camStart < 12000) { return; }
  if (!mv.shown && still && now - mv.camStart > 2500 && now - mv.lastHint > wait) { mvShow(); }
}, 400);

/* ---------- render loop ---------- */
var t0 = Date.now(), lastT = Date.now();
function frame() {
  var now = Date.now(), t = (now - t0) / 1000, a;
  if (mode === 'touch' && now - lastInput > 3500) {
    goal.x = G.base.x + Math.sin(t * 0.5) * S.sw * 0.5;
    goal.y = G.base.y + Math.sin(t * 0.9) * S.sw * 0.2;
    goal.z = G.base.z;
  }
  if (mode === 'camera' && lastFace && now - lastFace > 1500) {
    goal.x += (G.base.x - goal.x) * 0.03; goal.y += (G.base.y - goal.y) * 0.03; goal.z += (G.base.z - goal.z) * 0.03;
    if (now - lastFace > 1600) { status('warn', 'Face lost', 'easing to center'); }
  }
  a = mode === 'camera' ? 0.6 : 0.12;
  rel.x += (goal.x - rel.x) * a; rel.y += (goal.y - rel.y) * a; rel.z += (goal.z - rel.z) * a;
  rel.z = Math.max(rel.z, 8);

  dust.rotation.y = t * 0.01;
  if (holder.userData.bob) { holder.position.y = holder.userData.baseY + Math.sin(t * 1.3) * holder.userData.bob; }
  if (current) {
    var calm = mode === 'camera' ? 0.3 : 1;
    if (current.userData.sway) { current.rotation.y = (current.userData.swayBase || 0) + (S.spin ? Math.sin(t * 0.6) * (current.userData.swayAmp || 0.35) * calm : 0); }
    else if (S.spin && !current.userData.noSpin) { current.rotation.y += 0.006 * calm; }
    if (current.userData.tick) { current.userData.tick(RM ? t * 0.3 : t, Math.min(0.05, (now - lastT) / 1000) * (RM ? 0.3 : 1)); }
    current.rotation.x = turn;
    if (beating) {
      var ph = (t * 1.2) % 1; /* 72 beats per minute */
      var p = Math.exp(-Math.pow((ph - 0.08) / 0.05, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.3) / 0.06, 2));
      current.scale.setScalar(current.userData.base * (1 + 0.07 * p));
    }
  }
  var pe = eyeWorld(), i, P;
  for (i = 0; i < G.panels.length; i++) {
    P = G.panels[i];
    renderer.setViewport(P.vp[0], P.vp[1], P.vp[2], P.vp[3]);
    renderer.setScissor(P.vp[0], P.vp[1], P.vp[2], P.vp[3]);
    if (offAxis(P, pe)) { renderer.render(scene, cam); }
    else { renderer.clear(); }
  }
  lastT = now;
  requestAnimationFrame(frame);
}

function relayout() {
  var w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  computeLayout();
  buildRoom();
  placeModel();
  if (mode === 'touch') { goal.x = G.base.x; goal.y = G.base.y; goal.z = G.base.z; }
}

/* ---------- controls ---------- */
function pressed(id, on) { $(id).setAttribute('aria-pressed', on ? 'true' : 'false'); }
function bindRange(id, keyName, out, fmt) {
  var el = $(id);
  el.value = S[keyName];
  $(out).textContent = fmt(S[keyName]);
  el.addEventListener('input', function () {
    S[keyName] = parseFloat(el.value);
    $(out).textContent = fmt(S[keyName]);
    save(); relayout();
  });
}
function cm(v) { return (Math.round(v * 10) / 10) + ' cm'; }
function pct(v) { return v + '%'; }
function deg(v) { return v + '°'; }
bindRange('sW', 'sw', 'vW', cm);
bindRange('sD', 'depth', 'vD', cm);
bindRange('sP', 'pop', 'vP', pct);
bindRange('sS', 'smooth', 'vS', pct);
bindRange('sK', 'k', 'vK', pct);
bindRange('sA', 'angle', 'vA', deg);
bindRange('sF', 'fold', 'vF', pct);

function toggle(id, keyName) {
  pressed(id, S[keyName]);
  $(id).addEventListener('click', function () {
    S[keyName] = !S[keyName]; save(); pressed(id, S[keyName]);
    room.visible = S.room; dust.visible = S.room;
  });
}
toggle('tFlip', 'flip'); toggle('tRoom', 'room'); toggle('tSpin', 'spin');

$('tEye').textContent = 'Eye: ' + S.eye;
$('tEye').addEventListener('click', function () {
  S.eye = S.eye === 'both' ? 'left' : (S.eye === 'left' ? 'right' : 'both');
  $('tEye').textContent = 'Eye: ' + S.eye; save();
});
$('tTurn').addEventListener('click', function () { turn = (turn + Math.PI / 2) % (Math.PI * 2); });
$('tReset').addEventListener('click', function () {
  try { localStorage.removeItem(KEY); localStorage.removeItem('drgpt-holo-v1'); } catch (e) {}
  location.reload();
});

function setLayout(l) {
  S.layout = l; save();
  pressed('lFlat', l === 'flat'); pressed('lFold', l === 'fold');
  pressed('pFlat', l === 'flat'); pressed('pFold', l === 'fold');
  pressed('bLayout', l === 'fold');
  $('foldOpts').style.display = l === 'fold' ? 'block' : 'none';
  relayout();
}
$('lFlat').addEventListener('click', function () { setLayout('flat'); });
$('lFold').addEventListener('click', function () { setLayout('fold'); });
$('pFlat').addEventListener('click', function () { setLayout('flat'); });
$('pFold').addEventListener('click', function () { setLayout('fold'); });
$('bLayout').addEventListener('click', function () { setLayout(S.layout === 'fold' ? 'flat' : 'fold'); });

$('mSel').addEventListener('change', function () { pickModel(this.value); });
$('pfile').addEventListener('change', function () {
  var f = this.files && this.files[0];
  if (!f) { return; }
  var url = URL.createObjectURL(f);
  var img = new Image();
  img.onload = function () {
    setModel(photoModel(url, 'Your photo: ' + f.name, img.naturalWidth / img.naturalHeight, false));
    paintModels();
  };
  img.onerror = function () { $('hModel').textContent = 'That file could not be read as a picture.'; };
  img.src = url;
  this.value = '';
});
$('file').addEventListener('change', function () {
  var f = this.files && this.files[0];
  if (!f) { return; }
  var rd = new FileReader();
  var ext = (f.name.split('.').pop() || '').toLowerCase();
  function bad() { toast('That file could not be read. Try a GLB, glTF, OBJ or STL export.'); }
  function ok(grp) { setModel(grp); paintModels(''); toast('Loaded ' + f.name); }
  rd.onload = function () {
    try {
      if (ext === 'stl') { ok(stlModel(rd.result, f.name)); }
      else if (ext === 'obj') { ok(meshModel(new THREE.OBJLoader().parse(rd.result), f.name)); }
      else if (ext === 'glb' || ext === 'gltf') {
        new THREE.GLTFLoader().parse(rd.result, '', function (g) { ok(meshModel(g.scene, f.name)); }, bad);
      } else { bad(); }
    } catch (e) { bad(); }
  };
  if (ext === 'obj' || ext === 'gltf') { rd.readAsText(f); } else { rd.readAsArrayBuffer(f); }
});

function openSet(on) {
  var was = $('set').className === 'open';
  $('set').className = on ? 'open' : '';
  $('bSet').setAttribute('aria-expanded', on ? 'true' : 'false');
  pressed('bSet', on);
  if (on && !was) { $('sClose').focus(); }
  else if (!on && was) { $('bSet').focus(); }
}
$('bSet').addEventListener('click', function () { openSet($('set').className !== 'open'); });
$('sClose').addEventListener('click', function () { openSet(false); });
$('bFull').addEventListener('click', function () {
  var el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (fn) { try { var r = fn.call(el); if (r && r.then) { r.then(null, function () {}); } } catch (e) {} }
});
function hideUI(quiet) {
  openSet(false);
  document.body.classList.add('bare');
  if (!quiet) { toast('Clean view. Double-tap anywhere to bring the controls back.', 3400); }
}
$('bHide').addEventListener('click', function () { hideUI(false); });
$('sHide').addEventListener('click', function () { hideUI(false); });
$('sFull').addEventListener('click', function () { $('bFull').click(); });
$('bTrack').addEventListener('click', function () {
  if (mode === 'camera') { stopCamera(); return; }
  $('intro').className = ''; say('');
});
toggle('tPrev', 'preview');
$('tFace').addEventListener('click', faceToggle); pressed('tFace', !!S.noface);

/* ---------- Sprint 3: stage loop, share, analytics preferences ---------- */
var loopTimer = null, LOOP = ['rocket', 'face', 'poker', 'harvey', 'holoheart', 'neural', 'virus', 'earth', 'cells', 'dna', 'logo'], loopI = 0;
function startLoop() {
  stopLoop();
  loopI = Math.max(0, LOOP.indexOf(S.model));
  hideUI(true);
  toast('Stage loop on. A new model every 12 seconds. Double-tap to stop.', 3400);
  function nextIn() { return (current && current.userData.loopSecs ? current.userData.loopSecs : 12) * 1000; }
  function step() { loopI = (loopI + 1) % LOOP.length; pickModel(LOOP[loopI]); loopTimer = setTimeout(step, nextIn()); }
  loopTimer = setTimeout(step, nextIn());
}
function stopLoop() { if (loopTimer) { clearTimeout(loopTimer); loopTimer = null; toast('Stage loop stopped'); } }
$('sLoop').addEventListener('click', startLoop);
$('sShare').addEventListener('click', function () { openSet(false); openShare(); });
$('sPrivacy').addEventListener('click', function () {
  var bs = document.querySelectorAll('button'), i;
  for (i = 0; i < bs.length; i++) {
    if (/Analytics preferences/.test(bs[i].textContent) && bs[i].id !== 'sPrivacy') { openSet(false); bs[i].click(); return; }
  }
  toast('Analytics preferences are not available on this page');
});
$('iCam').addEventListener('click', startCamera);
$('iTouch').addEventListener('click', function () { $('intro').className = 'gone'; lastInput = 0; status('', 'Touch', 'drag to look around'); mgStartTouch(); });

/* bank card calibrator */
function drawCard() {
  var pxPerCm = window.innerWidth / S.sw, w = CARD_W * pxPerCm;
  var shp = $('cardShape');
  shp.style.width = w + 'px';
  shp.style.height = (w * 0.6306) + 'px';
  $('calV').textContent = 'Screen width: ' + cm(S.sw);
}
$('bCard').addEventListener('click', function () {
  $('calW').value = S.sw; drawCard(); $('cal').className = 'open'; $('calW').focus();
});
$('calW').addEventListener('input', function () { S.sw = parseFloat(this.value); drawCard(); });
$('calDone').addEventListener('click', function () {
  $('cal').className = ''; save();
  $('sW').value = S.sw; $('vW').textContent = cm(S.sw);
  relayout();
});

document.addEventListener('keydown', function (e) {
  if (e.target && e.target.tagName === 'INPUT') { return; }
  var k = e.key;
  if (k === '1') { pickModel('heart'); }
  if (k === '0') { pickModel('holoheart'); }
  else if (k === '2') { pickModel('logo'); }
  else if (k === '3') { pickModel('harvey'); }
  else if (k === '4') { pickModel('dna'); }
  else if (k === '5') { pickModel('virus'); }
  else if (k === '6') { pickModel('neural'); }
  else if (k === '7') { pickModel('earth'); }
  else if (k === '8') { pickModel('cells'); }
  else if (k === '9') { pickModel('atom'); }
  else if (k === 'f' || k === 'F') { setLayout(S.layout === 'fold' ? 'flat' : 'fold'); }
  else if (k === 'h' || k === 'H') {
    if (document.body.classList.contains('bare')) { showUI(); } else { hideUI(false); }
  }
  else if (k === 's' || k === 'S') { if (loopTimer) { showUI(); } else { startLoop(); } }
  else if (k === 'Escape') {
    if ($('cal').className === 'open') { $('cal').className = ''; $('bCard').focus(); }
    else if ($('set').className === 'open') { openSet(false); }
    else { showUI(); }
  }
});

window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', function () { setTimeout(relayout, 300); });

setLayout(S.layout === 'fold' ? 'fold' : 'flat');
(function () {
  var ok = /^(face|rocket|poker|hands|harvey|body|portrait|logo|holoheart|heart|virus|cells|pills|neural|dna|atom|mol|earth)$/, q = (location.search.match(/[?&]scene=([a-z]+)/) || [])[1];
  pickModel(q && ok.test(q) ? q : (ok.test(S.model) ? S.model : 'rocket'));
})();
status('', 'Touch', '');
frame();
/* ---------- v4.1: visitors from LinkedIn and other in-app browsers, desktop QR, share sheet above the cookie bar ---------- */
(function () {
  var ua = navigator.userAgent || '';
  var inApp = /LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Twitter|MicroMessenger|Line\//i.test(ua);
  var appName = /LinkedInApp/i.test(ua) ? 'LinkedIn' : (/FBAN|FBAV|FB_IAB/i.test(ua) ? 'Facebook' : (/Instagram/i.test(ua) ? 'Instagram' : 'this app'));
  var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  var wide = window.matchMedia && window.matchMedia('(min-width:900px)').matches;
  var st = document.createElement('style');
  st.textContent = '#shp{z-index:2147483600!important}' +
    '#card .inapp{margin:12px 0 0;padding:12px 14px;border-radius:14px;background:rgba(255,90,78,.12);border:1px solid rgba(255,90,78,.5);color:#f2fbf9;font:500 14px/1.4 system-ui,-apple-system,sans-serif}' +
    '#card .inapp b{color:#ffb3ad}#card .inapp button{margin-top:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:600 14px system-ui,sans-serif}' +
    '#card .deskqr{display:flex;gap:14px;align-items:center;margin:12px 0 0;padding:12px;border-radius:14px;background:rgba(127,214,201,.08);border:1px solid rgba(127,214,201,.35)}' +
    '#card .deskqr img{width:112px;height:112px;border-radius:10px;background:#fff;flex:0 0 auto}#card .deskqr p{margin:0;color:#dff3ef;font:500 14px/1.4 system-ui,sans-serif}#card .deskqr b{color:#7fd6c9}';
  document.head.appendChild(st);
  var go = document.querySelector('#card .go'), top = document.querySelector('#card .mv-hint');
  if (!go || !top) { return; }
  if (inApp) {
    var n = document.createElement('div'); n.className = 'inapp'; n.setAttribute('role', 'note');
    n.innerHTML = '<b>Opened inside ' + appName + '?</b> Its built-in browser often blocks the camera. For eye tracking, tap the <b>•••</b> menu and choose <b>Open in browser</b>. Tilt and touch work right here.<br><button type="button" id="iaCopy">Copy link to open in your browser</button>';
    top.parentNode.insertBefore(n, top);
    $('iaCopy').addEventListener('click', function () {
      var u = SHARE_BASE + '?scene=' + S.model + '&utm_source=' + (appName === 'this app' ? 'inapp' : appName.toLowerCase()) + '&utm_medium=social&utm_campaign=hologram', b = this;
      function ok() { b.textContent = 'Copied. Paste it in Safari or Chrome'; }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(ok, function () { toast(u, 9000); }); } else { toast(u, 9000); }
      track('hologram_inapp_copy', { app: appName });
    });
    var iTouch = $('iTouch'), iCam = $('iCam');
    if (iTouch && iCam) { iTouch.className = 'primary'; iCam.className = ''; iTouch.textContent = 'Start with tilt and touch'; iCam.textContent = 'Try eye tracking'; go.insertBefore(iTouch, iCam); }
    track('hologram_inapp', { app: appName });
  } else if (wide && !touch) {
    var q = document.createElement('div'); q.className = 'deskqr';
    q.innerHTML = '<img alt="QR code: scan with your phone to open the DR GPT Hologram" src="' + APP_BASE + 'share_qr.png"><p><b>Best on a phone.</b> Scan with your phone camera to open it there, or start below with your laptop camera.</p>';
    top.parentNode.insertBefore(q, top);
  }
})();
/* v4.5: on this page, show the site's cookie choice at the top so it does not cover the start buttons. The choice itself is unchanged. */
(function () {
  var tries = 0;
  function moveCb() {
    var el = document.getElementById('hc-analytics-choice');
    if (el) { el.style.setProperty('bottom', 'auto', 'important'); el.style.setProperty('height', 'auto', 'important'); el.style.setProperty('top', 'calc(env(safe-area-inset-top, 0px) + 12px)', 'important'); el.style.setProperty('margin', '0 auto', 'important'); keepClear(); return; }
    if (++tries < 40) { setTimeout(moveCb, 250); }
  }
  function keepClear() {
    var el = document.getElementById('hc-analytics-choice'), fab = document.getElementById('shareFab'), rk = document.getElementById('rk');
    var on = el && document.body.contains(el) && el.getBoundingClientRect().height > 0 && getComputedStyle(el).display !== 'none';
    var y = on ? Math.round(el.getBoundingClientRect().bottom + 10) : 0;
    if (fab) { if (on) { fab.style.setProperty('top', y + 'px', 'important'); } else { fab.style.removeProperty('top'); } }
    if (rk) { if (on) { rk.style.setProperty('top', (y + 52) + 'px', 'important'); } else { rk.style.removeProperty('top'); } }
    if (on) { setTimeout(keepClear, 400); }
  }
  moveCb();
})();
})();
