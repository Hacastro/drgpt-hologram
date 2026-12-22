/* DR GPT(TM) hologram: the AI face introduces itself, v1.0, 2026-12-21. ES5.
   AI version of Harvey Castro's voice (ElevenLabs), cached recordings, no live generation.
   Mouth tracks come from the recording's own letter timings; see tools_face/make_tracks.py. */
(function () {
  'use strict';
  var T = {"en":{"fps":25,"dur":36.76,"o":"0000013541000011127972000113344310159843321221223212232000212321111243211111441000000001222100000000027620000000112125532111043221000000001110000011110000000000000002211114345210034200000322210000001221211121122110000001210011110253110011001110121223441114310022333222100123210011100011100000000000000000000000023358421424412211122242133233323413221101210222233321112223101104212232023431122121024320122321222221123211100132112100021111000000000000000000000002334332100004553343100123210011011122243211222222332111000023211100111222355311002122010001111000000000000000000000000013320111100123223443100011121112442200111210101233222221110000000110000001023223431000014431243211121000111000000000000000000012221012111112123432244222212222111110000000000012322212101210021121111002101145432123310100111113311210000122211100000000000000000000000000000000000145425534321111114333210012210133111222011000114421111110000000000","r":"0000002562000000000000000000000000000000000001102210242000011000000000000112562000000000000000000000000000000000142000000001052012011000000000000000000000000000000000000000000012010000110200000001000000001234420000000000000000000000000000000000132100000000000000000000000124100012100000000000000000000000000000022000000001210000000000000001210000000000000000000000231123100000000154000121100000000000000000000000000000000000000000001100000000000000000000000003202584100002662000000134321001123110242000000000000000000000000000012200266200000000000001222100000000000000000000000000000000000000000000000000000001441000013611101331000000000000000000000000014222420000000000000000121000000000000000000000000000000000000000002420000000000000001121000000000000002410000111000000000000000026520000000000000000112210000000110000000000000000000000000000000000000242002420121000000000000000000000000012010111312000000010000000000","w":"0000013100001023101110000111244310011367762221134111001100002532200012111000000000000001122100000000001100000000001111111100001210000000001110000010010000000000000014420002356210012100000432210000000233210000012100000000110011110011110010012310000233542212110000014665100000131110000012210000000000000000000000001222211101112323332111143244213423232200100464463110000000001102210000011100246362046210243321234321123312100121111000000011000000000000000000000000254100000001001344100000000011000011001101322444432111000001111101222321100100002110000002000000000000000000000000000032110011100266323454100122110001001100110000000025522331100000000110000002110001110000015531111123100000221000000000000000000012210014432101121111245110144232121000000000000003531113101200021221112101001120011111110000111113310000000000001100000000000000000000000000000000000013434212310111124344210001110011111110000000004421112100000000000","caps":[[0.27,"Hello."],[0.56,"I am the AI version of Harvey Castro, MD, MBA, known as DR GPT™."],[6.62,"My face was built from his own 3D scan, and my voice is an AI copy of his."],[11.86,"The real Harvey is an emergency physician who speaks about artificial intelligence in health care."],[18.36,"Move your phone, or turn on Eyes, and I will look back at you."],[23.12,"I can smile."],[24.11,"I can look surprised."],[25.73,"But I do not feel any of it."],[27.73,"And I cannot examine you."],[29.85,"That is why people still belong at the center of care."],[34.13,"Explore the other scenes, and ask good questions."]],"smile":23.39,"wow":24.66},"es":{"fps":25,"dur":44.84,"o":"02653246641000000123221367312343111121322122112121221111112323121100110121122731113212221112211015831110131000000000000002235522212354211243112222222100121000000000110011000000000000000000000000233433222112242222111134678720008421002222122100110103213324211344421222111111011111123333321100000000000000000022101256532111111113763211231054552111111223669622210123141210112222212122111343244101100111118731000000000000000000000012324885445411112242211232211111011333334112222343222112222224222100110265331211121142223421023100431222212122111343243101100123222112441123431222100000000000000000000000000000000144223102321334442111122232100001254210019852122112212332224302431014531111100000000000000012114335532333531366200135463234421000000000000000000000000000135642113321232222111000000000000454122144332211111212000211111123431000000000000000014354235411111214321111220000000244111104344212101212443211100100000000000000000024442223530000341111453366311111333333343211122122421144457720121122110012222221101200000000000000000000000000002211000368844642012122153111211224422244321100000246421001344200000222122111124211000","r":"03862000000000000033100000000012100011410000000000000000000000011000000000000000000000000100000000000011141000000000000002126610000266201355101221001100221000000000000000000000000000000000000000135642001123262000012112662000001110002210025310210102211000000014410110000000000000013320000000000000000000000000000268620000002310000112200000000000142200000000000000000000000000000000000000001000000000000000000000000000000000000000111000147620000033310000000000000000025100000011100000000000000000000000022210010000000000013100100000000000000000011000000000000000000000001562000000000000000000000000000000000000027500000000000111111333100001100000000000000122000000014400000026620111000000000000000000000026620111000000000111000000000000000000000000000000000000026863113221000001221100000000000266200010000012101212110000000002531000000000000000015366226620000000000011331000000155222004200000000000002210000000000000000000000010023320000000011101562000000001520000000000000013531000000000000012100000000000000000000000000000000000000000000000000242000000012012010000000000000000000000000000000011200000000002452000000000000","w":"00001221110000000001242111112441011320011122222121223221113100000000311332221111113311000113321011211100000000000000000000110012433100000000011001221000000000000000100010000000000000000000000000420001221000000232110034101100001111011023110000000014102311001431011112111112112111221024431100000000000000000166201100012111110011111100231034310011100354211101111111011210132212215322111321011001310221123111000000000000000000000002311223310000000000011244431111011446630013333442222111235532011101210111110011220152355211010000442322313323111320011002310221123111110111111001100000000000000000000000000000000254210001321334552000011000000000012211001342122114524642110002431000010001000000000000000012114420012333641111001211112111100000000000000000000000000000010000001101255564100000000000000200000045332210011000000211123321000000000000000000000100010000113425321110000000000100001100145201014421110001000100000000000000000014520001210000441011001211110121233343343111122110000155311110121221110012225421000000000000000000000000000000003211000111222221000010011111311225421111111000000011210000221100000221001111001000000","caps":[[0.07,"Hola."],[0.7,"Soy la versión de inteligencia artificial de Harvey Castro,"],[4.79,"conocido como DR GPT™."],[7.74,"Mi rostro se creó a partir de su propio escaneo en tres dimensiones,"],[12.12,"y mi voz es una copia de la suya hecha con inteligencia artificial."],[16.51,"El verdadero Harvey es médico de emergencias y da conferencias sobre inteligencia artificial en la salud."],[24.22,"Mueve tu teléfono, o activa el seguimiento de ojos,"],[27.56,"y te devolveré la mirada."],[30.36,"Puedo sonreír."],[31.45,"Puedo parecer sorprendido."],[33.74,"Pero no lo siento, y no puedo examinarte."],[36.49,"Por eso las personas siguen en el centro de la atención médica."],[41.46,"Explora las otras escenas, y haz buenas preguntas."]],"smile":30.61,"wow":32.3}};
  var me = document.currentScript, base = me && me.src ? me.src.replace(/face-voice\.js.*$/, '') : '';
  var tries = 0, lang = null, audio, cur, box, cap, say, note, bEn, bEs, stop, eyes, info, msg = '';
  /* app.js reads this every frame while the face scene is on */
  window.DG_FACE = {
    playing: function () { return !!(cur && lang && !cur.paused && !cur.ended); },
    mouth: function () {
      if (!window.DG_FACE.playing()) { return null; }
      var k = T[lang], c = cur.currentTime, x = c * k.fps, i = Math.floor(x), f = x - i;
      function at(s) { var a = +s.charAt(i) || 0, b = +s.charAt(i + 1) || 0; return (a + (b - a) * f) / 9; }
      return { open: at(k.o), round: at(k.r), wide: at(k.w), smile: c > k.smile - 0.1 && c < k.smile + 1.3, wow: c > k.wow - 0.1 && c < k.wow + 1.4 };
    },
    play: start, tracks: T,
    /* the guided tour plays the same recordings through its own player */
    attach: function (a, l) { cur = a; lang = l; }
  };
  function el(t, txt) { var x = document.createElement(t); if (txt) { x.textContent = txt; } return x; }
  function halt() { wanted += 1; if (audio) { audio.pause(); } paint(); }
  /* if the recording is slow to arrive, try again quietly before asking for another tap */
  var tryNo = 0, wanted = 0;
  function start(l) { tryNo = 0; wanted += 1; lang = l; cur = audio; load(wanted); }
  function load(id) {
    audio.src = base + 'exports/audio/2026-12-21-v3/hologram/face-' + lang + '.mp3' + (tryNo ? '?r=' + tryNo : '');
    note.textContent = lang === 'es' ? 'Cargando la voz\u2026' : 'Loading the voice\u2026';
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function (e) {
        if (id !== wanted || (e && e.name === 'AbortError')) { return; }
        tryNo += 1;
        if (tryNo < 4 && !(e && e.name === 'NotAllowedError')) { setTimeout(function () { if (id === wanted) { load(id); } }, 900 * tryNo); return; }
        note.textContent = lang === 'es' ? 'Toca otra vez para escuchar.' : 'Tap again to listen.';
      });
    }
    paint();
  }
  function paint() {
    var on = window.DG_FACE.playing(), i, k, s = '';
    box.classList.toggle('on', on);
    say.hidden = on; bEn.hidden = on; bEs.hidden = on; stop.hidden = !on; cap.hidden = !on;
    stop.textContent = lang === 'es' ? 'Detener' : 'Stop';
    if (on) { note.textContent = lang === 'es' ? 'Rostro y voz de IA de Harvey Castro, MD, DR GPT\u2122. La imagen de la c\u00e1mara no sale de tu dispositivo.' : 'AI face and voice of Harvey Castro, MD, DR GPT\u2122. The camera view stays on your device.'; note.lang = lang; }
    paintEyes();
    if (on) {
      k = T[lang].caps;
      for (i = 0; i < k.length; i++) { if (cur.currentTime >= k[i][0] - 0.15) { s = k[i][1]; } }
      cap.lang = lang; if (cap.textContent !== s) { cap.textContent = s; }
    }
  }
  /* Eyes are on by default: the page asks for the camera when it opens. The browser's own Allow
     question is always the visitor's choice. Turning Eyes off, or saying no, is remembered. */
  var PREF = 'dg_eyes', autoAsk = false;
  function getPref() { try { return window.localStorage.getItem(PREF); } catch (e) { return null; } }
  function setPref(v) { try { window.localStorage.setItem(PREF, v); } catch (e) { return; } }
  function autoEyes() {
    var ua = navigator.userAgent || '';
    if (getPref() === 'off' || tracking() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { return; }
    if (/LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Twitter|MicroMessenger|Line\//i.test(ua)) { return; }
    function ask() { if (!tracking() && !document.hidden) { autoAsk = true; document.getElementById('iCam').click(); } }
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'camera' }).then(function (p) { if (p.state !== 'denied') { ask(); } }, ask);
    } else { ask(); }
  }
  /* one tap eye tracking, right under the face */
  function tracking() { var b = document.getElementById('bTrack'); return !!(b && b.getAttribute('aria-pressed') === 'true'); }
  function paintEyes() {
    var t = tracking(), ic = document.getElementById('iCam'), wait = !!(ic && ic.disabled);
    eyes.textContent = t ? 'Turn off Eyes' : (wait ? 'Starting camera\u2026' : 'Turn on Eyes');
    eyes.disabled = wait; eyes.className = t ? 'b2' : 'eyes'; eyes.setAttribute('aria-pressed', t ? 'true' : 'false');
    var m = t ? 'I am looking at you. Move side to side.' : msg;
    if (info.textContent !== m) { info.textContent = m; }
    info.hidden = !m || (window.DG_FACE.playing() && !msg);
  }
  function mount() {
    var root = document.getElementById('drgpt-hologram'), sel = document.getElementById('mSel'), strip = document.getElementById('strip'), intro = document.getElementById('intro');
    if (!root || !sel || !intro) { if (tries++ < 60) { setTimeout(mount, 100); } return; }
    var st = el('style');
    /* controls sit at the sides so the face stays clear; words run along the bottom */
    st.textContent = '#dg-say{position:fixed;left:50%;transform:translateX(-50%);z-index:20;width:min(860px,calc(100vw - 20px));box-sizing:border-box;display:none;grid-template-columns:auto 1fr auto;align-items:end;gap:10px;pointer-events:none;color:#eaf6f3;font:500 15px/1.35 system-ui,-apple-system,sans-serif}' +
      '#dg-say.show{display:grid}#dg-say [hidden]{display:none!important}#dg-say .l{grid-column:1}#dg-say .r{grid-column:3;display:flex;flex-direction:column;align-items:stretch;gap:8px;text-align:center}#dg-say .r span{font-size:13px;color:#d5ece7;text-shadow:0 1px 4px #04100f}' +
      '#dg-say button{pointer-events:auto;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid transparent;background:#ff5a4e;color:#101818;font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
      '#dg-say button.b2{background:rgba(6,20,22,.86);color:#fff;border-color:rgba(255,255,255,.5)}#dg-say button.eyes{background:#7fd6c9;color:#08201f}#dg-say button[disabled]{opacity:.75}#dg-say button:focus-visible{outline:3px solid #7fd6c9;outline-offset:2px}' +
      '#dg-say .w{grid-column:1/-1;padding:7px 12px;border-radius:12px;background:rgba(6,20,22,.86);text-align:center}#dg-say .w p{margin:0}#dg-say .cap{font-size:17px;font-weight:600;min-height:2.7em;display:flex;align-items:center;justify-content:center}#dg-say .i{font-size:14px;color:#fff;padding-bottom:3px}#dg-say .n{font-size:12.5px;color:#a9c9c3}' +
      'body.bare #dg-say:not(.on){display:none}body.dg-talk .mv-sign,body.dg-talk .mv-coach{display:none!important}#drgpt-hologram #cam{transform:translateY(60px)}';
    document.head.appendChild(st);
    box = el('section'); box.id = 'dg-say'; box.setAttribute('aria-label', 'Hear AI Harvey speak');
    cap = el('p'); cap.className = 'cap'; say = el('span', 'Hear me'); bEn = el('button', 'English'); bEs = el('button', 'Espa\u00f1ol'); bEs.className = 'b2'; bEs.lang = 'es';
    stop = el('button', 'Stop'); stop.className = 'b2'; note = el('p', 'AI face and voice of Harvey Castro, MD, DR GPT\u2122. The camera view stays on your device.'); note.className = 'n';
    eyes = el('button', 'Turn on Eyes'); eyes.id = 'dg-eyes'; info = el('p'); info.className = 'i'; info.setAttribute('role', 'status');
    bEn.type = bEs.type = stop.type = eyes.type = 'button';
    var gl = el('div'), gr = el('div'), gw = el('div'); gl.className = 'l'; gr.className = 'r'; gw.className = 'w';
    gl.appendChild(eyes); gr.appendChild(say); gr.appendChild(bEn); gr.appendChild(bEs); gr.appendChild(stop);
    gw.appendChild(cap); gw.appendChild(info); gw.appendChild(note); box.appendChild(gl); box.appendChild(gr); box.appendChild(gw);
    audio = el('audio'); audio.preload = 'none'; audio.id = 'dg-face-audio'; box.appendChild(audio); root.appendChild(box);
    bEn.onclick = function () { start('en'); }; bEs.onclick = function () { start('es'); }; stop.onclick = halt;
    eyes.onclick = function () {
      msg = ''; autoAsk = false;
      if (tracking()) { document.getElementById('bTrack').click(); } else { document.getElementById('iCam').click(); }
      paintEyes();
    };
    /* remember the visitor's own choice, whichever button they use */
    document.getElementById('bTrack').addEventListener('click', function () { if (tracking()) { setPref('off'); } }, true);
    document.getElementById('iCam').addEventListener('click', function (e) { if (e.isTrusted) { autoAsk = false; } setPref('on'); }, true);
    document.getElementById('iTouch').addEventListener('click', function (e) { if (e.isTrusted) { setPref('off'); } }, true);
    setTimeout(autoEyes, 1500);
    /* camera messages were written for the welcome panel; repeat them here */
    var src = document.getElementById('msg');
    if (src && window.MutationObserver) { new MutationObserver(function () { msg = src.textContent;
      if (/^Asking/.test(msg)) { msg = 'Tap Allow so I can look at you. The camera view stays on your device.'; }
      if (/permission was not given/.test(msg) && autoAsk) { setPref('off'); msg = 'Eyes are off. Drag to look around, or tap Turn on Eyes any time.'; }
      paintEyes(); }).observe(src, { childList: true, characterData: true, subtree: true }); }
    audio.addEventListener('timeupdate', paint); audio.addEventListener('playing', paint); audio.addEventListener('ended', paint); audio.addEventListener('pause', paint);
    /* only one voice at a time */
    document.addEventListener('play', function (e) { if (e.target !== audio) { halt(); } }, true);
    audio.addEventListener('play', function () { var a = document.querySelectorAll('audio,video'), i; for (i = 0; i < a.length; i++) { if (a[i] !== audio && a[i].id !== 'v' && !a[i].muted) { a[i].pause(); } } });
    /* a visitor sent straight to the face sees the face, not the welcome panel */
    if (/[?&]scene=face/.test(location.search)) { var tb = document.getElementById('iTouch'); if (tb) { tb.click(); } }
    setInterval(function () {
      var guide = document.getElementById('dg-guide'), show = sel.value === 'face' && /gone/.test(intro.className) && !(guide && !guide.classList.contains('dg-collapsed'));
      if (sel.value !== 'face' && window.DG_FACE.playing()) { halt(); }
      box.classList.toggle('show', show); document.body.classList.toggle('dg-talk', show);
      if (show) { paintEyes(); var r = strip && strip.getBoundingClientRect(); box.style.bottom = (r && r.height ? Math.max(12, window.innerHeight - r.top + 8) : 84) + 'px'; }
    }, 300);
    paint();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mount); } else { mount(); }
})();
