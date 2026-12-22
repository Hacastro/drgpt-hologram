/* DR GPT(TM) hologram feature v1.4, 2026-12-21. ES5.
   Homepage band for the Living AI face, plus one Explore menu link on every page. */
(function () {
  'use strict';
  var URL_FACE = '/tools/hologram?scene=face', me = document.currentScript, base = 'https://cdn.jsdelivr.net/gh/Hacastro/drgpt-hologram@main/';
  if (me && me.src) { base = me.src.replace(/holo-feature\.js.*$/, ''); }
  function band() {
    if (location.pathname.replace(/\/+$/, '') !== '' || document.getElementById('hologram-feature')) { return; }
    var before = document.querySelector('section.hk-final') || document.getElementById('newsletter');
    if (!before) { return; }
    var st = document.createElement('style');
    st.textContent = '#hologram-feature{background:#0b1a1d;color:#eaf3f1;padding:72px 24px}' +
      '#hologram-feature .hf-w{max-width:1120px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:56px;align-items:center}' +
      '#hologram-feature h2{color:#fff;font-size:clamp(30px,4.2vw,48px);line-height:1.08;margin:0 0 16px}' +
      '#hologram-feature p{color:#c5d9d5;font-size:18px;line-height:1.55;margin:0 0 24px;max-width:33em}' +
      '#hologram-feature .hf-b{display:inline-block;background:#ff5a4e;color:#101818;font-weight:700;font-size:17px;text-decoration:none;padding:14px 24px;border-radius:12px}' +
      '#hologram-feature .hf-b:hover{background:#ff7a70}#hologram-feature a:focus-visible{outline:3px solid #7fd6c9;outline-offset:3px}' +
      '#hologram-feature .hf-n{font-size:14px;color:#9db9b4;margin:18px 0 0}' +
      '#hologram-feature .hf-i{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:20px}' +
      '@media(max-width:767px){#hologram-feature{padding:48px 20px}#hologram-feature .hf-w{grid-template-columns:1fr;gap:28px}#hologram-feature .hf-m{order:-1;max-width:340px}}';
    document.head.appendChild(st);
    var s = document.createElement('section');
    s.id = 'hologram-feature'; s.setAttribute('aria-labelledby', 'hf-t');
    s.innerHTML = '<div class="hf-w"><div><h2 id="hf-t">Meet the AI version of me</h2>' +
      '<p>Open my 3D hologram on your phone or laptop. It looks you in the eye, smiles, and introduces itself in English or Spanish. No glasses and no app to install.</p>' +
      '<a class="hf-b" href="' + URL_FACE + '">Open the hologram</a>' +
      '<p class="hf-n">It asks to use your camera so it can look at you. Say no or turn it off any time, and it still works. The face comes from my own 3D scan and the voice is an AI copy of mine.</p></div>' +
      '<a class="hf-m" href="' + URL_FACE + '" tabindex="-1" aria-hidden="true"><img class="hf-i" width="800" height="800" loading="lazy" alt="" src="' + base + 'exports/hologram-ai-harvey-800_v8.webp"></a></div>';
    before.parentNode.insertBefore(s, before);
  }
  var tries = 0;
  function menu() {
    var m = document.getElementById('dgx-m'), ref, a;
    ref = m && m.querySelector('a[href="/live-labs"]');
    if (!ref) { if (++tries < 40) { setTimeout(menu, 150); } return; }
    if (m.querySelector('a[href^="/tools/hologram"]')) { return; }
    a = document.createElement('a'); a.href = URL_FACE;
    a.innerHTML = '3D Hologram<small>The AI version of me that speaks</small>';
    ref.parentNode.insertBefore(a, ref);
  }
  function go() { band(); menu(); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', go); } else { go(); }
})();
