/* DR GPT(TM) hologram: the AI face introduces itself, v1.0, 2026-12-21. ES5.
   AI version of Harvey Castro's voice (ElevenLabs), cached recordings, no live generation.
   Mouth tracks come from the recording's own letter timings; see tools_face/make_tracks.py. */
(function () {
  'use strict';
  var T = {"en":{"fps":25,"dur":36.28,"o":"0000000012343100000000000000000000003522531023464332100005631001220000012487224542100111111210000000000000000000000000000000004332334311211111158842001100010001122684321221223211121000212321110124311111121000000000000011122100000000000000269864100000000000001211332321221101101221223321111221011220122111312223101221210044211222211222111232010014421110101121000000000000000000000000000000000000000000000000014542221000035532321000000121111123321012122223321111001100012222134432010321211111101000000000000000000000000000000000000000000000144101210002223332000000000000000003310255320011211111121101111000000000000000000000000213531234321001133236211112100011000000000000121322223332234443222222111111000000000000000000022211121132100211221111021012445532210132001102221122211210000022212100000000000000000000000000000000000001310000344444343344211011112211111000110001432222210110011000112311111111100010000","r":"0000000000254100000000000000000000000000000000000000000000000000000000011000121000000001001210000000000000000000000000000000000243200001232000000132100000000000000000000001212210131000011000000000000011121000000000000000000000000000000000000000000000000000000000133100000000000000000000154221000000000001522001100000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000024223441000026520000001000023110023200000000000000000000000025200025520000000000000002200000000000000000000000000000000000000000000000000000000000000000000000000000000000266200001521111220000000000000000000000000000000002641024200000000000000012100000000000000000000000002320000000000000001232100000000000000000000023100001110000000000000000026620000000000000000001112210000000110000000000000000000000000000000000000000000000441000132001221000000000000000000000000000000110000120211000000001100000000","w":"0000000001100000000000000000000000012100110001126775200001111001221000001221013221000111100000000000000000000000000000000000004201445311100001143100012200010000100136752221034111001000002542100001111100000000000000000001122100000000000000011111000000000000001311310221222210001332364211000000011110111000001110001453620162111432221232111232121012211100000021000000000000000000000000000000000000000000000000001441000000010012331000000110000100110012123444321110000000134431110011000111100111100000000000000000000000000000000000000000000000331000110016632442000000000000000011100100110011000000013211111000000000000000000000001421000111111111133111012310001111000000000001442100121111245311144332121000000000000000000000043100131141000211211121010012520011110010001102321122100000000000012100000000000000000000000000000000000001310000014545221223100011112311111000000000100112210000010000002311111210000000000","caps":[[0.4,"Hello."],[1.0,"I am an AI face, not a real person."],[4.98,"The voice you hear is an AI version of Harvey Castro, MD, MBA,"],[10.0,"an emergency physician who speaks about artificial intelligence in health care."],[16.34,"Move your phone, or turn on Eyes, and I will look back at you."],[21.52,"I can smile."],[22.6,"I can look surprised."],[24.95,"But I do not feel any of it."],[26.48,"And I cannot examine you."],[28.21,"That is why people still belong at the center of care."],[33.03,"Explore the other scenes, and ask good questions."]],"smile":21.78,"wow":23.36},"es":{"fps":25,"dur":36.16,"o":"0000145410000000000221333212333322211123222341323311135323710020011111662100000000332222479621102123225410112354210000000000000000000000000064453222014321013534432112122346324432112231002443133221113322410021101123322213421012211113531111110000000000000000004433332255411332111122224332111113662112221133212244211223124311221132221112332341002101112232223310124342111100000000000000000000000000000002332231023113442211233454100000254210006852121212212322431144113321112111000000013102334222432343442001222354100000000000000000000000000000035663114221242222210000000000000000005410211344421111123431013211222222100000000000000000000014442354111112242211011000000000124411210154233133101244211110000000000000000000000001234312631011032223247741111123233223311223122342124444342111222100122111110000000000000000000000000000000000000045873363221241322212122232354211000000024642121234310000112111111011000000","r":"0000242000000000000210025213543201212210000000000000000000100000000000000000000000444772000000001013310001110000000000000000000000000000000002562231000001010000000000024200000133001220000000000000000000210000000000000000000000000000000022120000000000000000000000022220000122000000000000131000000012011010000000000134111000000000000000000021000000000000000000000000133100000000000000000000000000000000000274100000000211222575200000100000000000000227200001441000014411112100000000000000024100012310000001210000000000000000000000000000000000026884114221000012320000000000000000006620000310001110013652011000000133100000000000000000000024442266200000000001011000000000015522620166100000000000121000000000000000000000000001102310000000033233100000000132000000000000001352100000000000121000000000000000000000000000000000000000000000000054100000221120000000000000000000000000000000231000000000015410000000000000","w":"0000001100000000000023642100000121000013343351444311142101100141022111211100000000000001221101101110011100002311110000000000000000000000000011001112115310001111112112111111125410133111002454143332123200001043112321122211100023321101121100000000000000000000004546630046411310111122222111000111110001221033212311111100014424421132231012310000104211333112321100111011100100000000000000000000000000000002332100013113552100011000000000012111001332122202324421000144100010000110000000014102421122431144210012100111000000000000000000000000000000010000001101255541000000000000000000000000000145421000110000003212342100000000000000000000000000100100001233342111000000000001110000000100143110012211000000010000000000000000000000132001210011010100121121112113234223311224121000025521111112211000122233210000000000000000000000000000000000000000111121001110112222122231111111000000001121011221110000110011111000000000","caps":[[0.2,"Hola."],[0.54,"Soy un rostro de inteligencia artificial, no una persona real."],[5.58,"La voz que escuchas es una versión de inteligencia artificial de Harvey Castro,"],[10.3,"médico de emergencias que da conferencias sobre inteligencia artificial en la salud."],[15.98,"Mueve tu teléfono, o activa el seguimiento de ojos,"],[19.04,"y te devolveré la mirada."],[21.57,"Puedo sonreír."],[22.68,"Puedo parecer sorprendido."],[25.33,"Pero no lo siento, y no puedo examinarte."],[28.12,"Por eso las personas siguen en el centro de la atención médica."],[33.14,"Explora las otras escenas, y haz buenas preguntas."]],"smile":21.8,"wow":23.68}};
  var me = document.currentScript, base = me && me.src ? me.src.replace(/face-voice\.js.*$/, '') : '';
  var tries = 0, lang = null, audio, cur, box, cap, say, note, bEn, bEs, stop;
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
  function halt() { if (audio) { audio.pause(); } paint(); }
  function start(l) {
    lang = l; cur = audio; audio.src = base + 'exports/audio/2026-12-21/hologram/face-' + l + '.mp3'; audio.currentTime = 0;
    var p = audio.play(); if (p && p.catch) { p.catch(function () { note.textContent = l === 'es' ? 'Toca otra vez para escuchar.' : 'Tap again to listen.'; }); }
    paint();
  }
  function paint() {
    var on = window.DG_FACE.playing(), i, k, s = '';
    box.classList.toggle('on', on);
    say.hidden = on; bEn.hidden = on; bEs.hidden = on; stop.hidden = !on; cap.hidden = !on;
    stop.textContent = lang === 'es' ? 'Detener' : 'Stop';
    if (on) { note.textContent = lang === 'es' ? 'Versi\u00f3n de IA de la voz de Harvey Castro. Rostro creado por computadora.' : 'AI version of Harvey Castro\u2019s voice. Computer-made face.'; note.lang = lang; }
    if (on) {
      k = T[lang].caps;
      for (i = 0; i < k.length; i++) { if (cur.currentTime >= k[i][0] - 0.15) { s = k[i][1]; } }
      cap.lang = lang; if (cap.textContent !== s) { cap.textContent = s; }
    }
  }
  function mount() {
    var root = document.getElementById('drgpt-hologram'), sel = document.getElementById('mSel'), strip = document.getElementById('strip'), intro = document.getElementById('intro');
    if (!root || !sel || !intro) { if (tries++ < 60) { setTimeout(mount, 100); } return; }
    var st = el('style');
    st.textContent = '#dg-say{position:fixed;left:50%;transform:translateX(-50%);z-index:20;width:max-content;max-width:min(560px,calc(100vw - 24px));box-sizing:border-box;display:none;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 10px;padding:10px 14px;border-radius:18px;background:rgba(6,20,22,.86);border:1px solid rgba(127,214,201,.4);color:#eaf6f3;font:500 15px/1.35 system-ui,-apple-system,sans-serif;text-align:center}' +
      '#dg-say.show{display:flex}#dg-say [hidden]{display:none!important}#dg-say button{min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#ff5a4e;color:#101818;font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
      '#dg-say button.b2{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5)}#dg-say button:focus-visible{outline:3px solid #7fd6c9;outline-offset:2px}' +
      '#dg-say .cap{flex:1 1 100%;margin:0;font-size:18px;font-weight:600;min-height:2.7em;display:flex;align-items:center;justify-content:center}#dg-say .n{flex:1 1 100%;margin:0;font-size:12.5px;color:#a9c9c3}' +
      'body.bare #dg-say:not(.on){display:none}body.dg-talk .mv-sign.mini{display:none!important}';
    document.head.appendChild(st);
    box = el('section'); box.id = 'dg-say'; box.setAttribute('aria-label', 'Hear the AI face speak');
    cap = el('p'); cap.className = 'cap'; say = el('span', 'Hear me speak'); bEn = el('button', 'English'); bEs = el('button', 'Espa\u00f1ol'); bEs.className = 'b2'; bEs.lang = 'es';
    stop = el('button', 'Stop'); stop.className = 'b2'; note = el('p', 'AI version of Harvey Castro\u2019s voice. Computer-made face.'); note.className = 'n';
    bEn.type = bEs.type = stop.type = 'button';
    box.appendChild(say); box.appendChild(bEn); box.appendChild(bEs); box.appendChild(cap); box.appendChild(stop); box.appendChild(note);
    audio = el('audio'); audio.preload = 'none'; audio.id = 'dg-face-audio'; box.appendChild(audio); root.appendChild(box);
    bEn.onclick = function () { start('en'); }; bEs.onclick = function () { start('es'); }; stop.onclick = halt;
    audio.addEventListener('timeupdate', paint); audio.addEventListener('playing', paint); audio.addEventListener('ended', paint); audio.addEventListener('pause', paint);
    audio.addEventListener('error', function () { note.textContent = lang === 'es' ? 'El audio no se pudo cargar. Int\u00e9ntalo de nuevo.' : 'The audio could not load. Please try again.'; paint(); });
    /* only one voice at a time */
    document.addEventListener('play', function (e) { if (e.target !== audio) { halt(); } }, true);
    audio.addEventListener('play', function () { var a = document.querySelectorAll('audio,video'), i; for (i = 0; i < a.length; i++) { if (a[i] !== audio && a[i].id !== 'v' && !a[i].muted) { a[i].pause(); } } });
    /* a visitor sent straight to the face sees the face, not the welcome panel */
    if (/[?&]scene=face/.test(location.search)) { var tb = document.getElementById('iTouch'); if (tb) { tb.click(); } }
    setInterval(function () {
      var guide = document.getElementById('dg-guide'), show = sel.value === 'face' && /gone/.test(intro.className) && !(guide && !guide.classList.contains('dg-collapsed'));
      if (sel.value !== 'face' && window.DG_FACE.playing()) { halt(); }
      box.classList.toggle('show', show); document.body.classList.toggle('dg-talk', show);
      if (show) { var r = strip && strip.getBoundingClientRect(); box.style.bottom = (r && r.height ? Math.max(12, window.innerHeight - r.top + 8) : 84) + 'px'; }
    }, 300);
    paint();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mount); } else { mount(); }
})();
