/* DR GPT™ Labs narration companion. ES5, no API keys, no autoplay. */
(function (root) {
  'use strict';
  function mount(opts) {
    var host=opts.host, select=opts.sceneSelect, records=opts.records || [], base=opts.audioBase || '', lang='en', panel, langSelect, note, transcript, play, audio, data={};
    if(!host || !select || host.querySelector('[data-drgpt-narration]')) return null;
    function el(type, text) { var e=document.createElement(type); if(text) e.textContent=text; return e; }
    records.forEach(function(r){ if(/^[a-z0-9-]+$/.test(r.id) && /^(en|es)$/.test(r.language)) data[r.id+':'+r.language]=r; });
    panel=el('section'); panel.setAttribute('data-drgpt-narration',''); panel.setAttribute('aria-label','DR GPT narration');
    panel.style.cssText='background:#132d36;color:#f1f7f7;padding:12px;border:1px solid #527a7b;border-radius:12px;max-width:100%;box-sizing:border-box;font:14px/1.5 system-ui,sans-serif';
    var heading=el('strong','DR GPT™ audio guide');panel.appendChild(heading);
    var description=el('p','AI-generated narration • Educational demonstration');description.style.margin='4px 0 10px';panel.appendChild(description);
    langSelect=el('select');langSelect.setAttribute('aria-label','Narration language');[['en','English'],['es','Español']].forEach(function(pair){var o=el('option',pair[1]);o.value=pair[0];langSelect.appendChild(o);});panel.appendChild(langSelect);
    play=el('button','Play narration');play.type='button';play.style.marginLeft='8px';panel.appendChild(play);
    audio=el('audio');audio.preload='none';audio.controls=true;audio.style.cssText='display:none;width:100%;margin-top:9px';panel.appendChild(audio);
    note=el('p');note.setAttribute('role','status');note.style.margin='4px 0';panel.appendChild(note);
    var details=el('details');details.appendChild(el('summary','Transcript / Transcripción'));transcript=el('p');details.appendChild(transcript);panel.appendChild(details);
    function update() {
      audio.pause();audio.removeAttribute('src');audio.load();audio.style.display='none';
      var r=data[select.value+':'+lang];
      description.textContent=lang==='es'?'Narración generada por IA • Demostración educativa':'AI-generated narration • Educational demonstration';
      play.textContent=lang==='es'?'Escuchar narración':'Play narration';
      transcript.lang=lang;transcript.textContent=r?r.text:(lang==='es'?'No hay una transcripción para este modelo.':'No transcript for this model.');
      var ready=!!(r&&base&&/^[a-z0-9-]+-(en|es)-[a-f0-9]{16}\.mp3$/.test(r.filename||''));
      play.disabled=!ready;note.textContent=ready?'':(lang==='es'?'Audio aún no disponible.':'Audio is not available yet.');
      if(ready){audio.src=base.replace(/\/$/,'')+'/'+r.filename;audio.style.display='block';}
    }
    play.addEventListener('click',function(){if(!audio.getAttribute('src'))return;var attempt=audio.play();if(attempt&&attempt.catch)attempt.catch(function(){note.textContent=lang==='es'?'No se pudo reproducir el audio.':'Audio could not be played.';});});
    audio.addEventListener('error',function(){if(audio.getAttribute('src'))note.textContent=lang==='es'?'No se pudo cargar el audio.':'Audio could not be loaded.';});
    langSelect.addEventListener('change',function(){lang=langSelect.value;update();});select.addEventListener('change',update);
    host.appendChild(panel);update();return {refresh:update,unmount:function(){audio.pause();select.removeEventListener('change',update);if(panel.parentNode)panel.parentNode.removeChild(panel);}};
  }
  root.DRGPTNarration={mount:mount};
})(typeof window!=='undefined'?window:this);
