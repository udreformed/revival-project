/* 공통 설교 낭독 — 모든 확정 회차에 하나의 진호(Jinho) 음성 및 같은 조작판.
 * 실제 브라우저에 등록된 한국어 Jinho 음성만 허용하며 다른 음성은 대체하지 않습니다.
 * 원고는 현재 표시된 확정 HTML에서 읽고 MP3·진행 막대·음성 선택은 사용하지 않습니다. */
(function () {
  'use strict';
  function init() {
    const documentRoot = document.getElementById('sermonDocument');
    const reading = document.getElementById('sermonFullText');
    if (!documentRoot || documentRoot.dataset.finalSermonOrder === undefined || !reading ||
        reading.dataset.jinhoUnifiedReady === '1') return;
    reading.dataset.jinhoUnifiedReady = '1';

    const synth = window.speechSynthesis;
    const supported = !!(synth && window.SpeechSynthesisUtterance);
    const noteSelector = '.sermon-source-notes,.sermon09-notes,.sermon-incarnation-research,.sermon-research-section,.sermon-narration';
    const omitTitle = /^(?:주석|참고문헌|편집자주|연구 각주|주해 참고 주석)(?:\s|$|[·:])/;
    const headings = Array.from(reading.querySelectorAll('h3')).filter(el =>
      !el.closest(noteSelector) && !omitTitle.test((el.textContent || '').trim()));
    const style = document.createElement('style');
    style.id = 'sermon-unified-jinho-styles';
    style.textContent = [
      '.sermon-narration-controls .sermon-jinho-full{background:#196e5b;border-color:#196e5b;color:#fff;font-weight:800}',
      '.sermon-narration-controls button:focus-visible,.sermon-narration-part:focus-visible,.sermon-narration-controls select:focus-visible{outline:2px solid #1b806c;outline-offset:2px}',
      '.sermon-narration-part{display:block;margin:-6px 0 12px}',
      '.sermon-manuscript .sermon-jinho-reading{background:#e2f4e8;box-shadow:inset 3px 0 #1e856b;padding-left:9px}',
      '#sermonDocument.sermon-jinho-following{overflow:visible}',
      '#sermonDocument.sermon-jinho-following .document-header{border-radius:14px 14px 0 0}',
      '#sermonNarration.is-following{position:sticky;top:0;top:env(safe-area-inset-top,0px);z-index:110;box-shadow:0 5px 15px #17394422;background:#f2f9f5}',
      '#sermonNarration .sermon-current-heading{font:800 15px/1.5 system-ui,sans-serif;margin:7px 0 0!important;color:#214f46;padding:7px 0 0;border-top:1px solid #bfd8cc;overflow-wrap:anywhere}',
      '#sermonNarration .sermon-current-heading[hidden]{display:none!important}',
      '.sermon-manuscript .sermon-narration-status[data-unavailable="1"]{color:#843e23}',
      '.sermon-narration button,.sermon-narration select,.sermon-narration-part{touch-action:manipulation}',
      '@media(max-width:700px){.sermon-narration{padding:12px}.sermon-narration button,.sermon-narration select,.sermon-narration-part{font-size:13px;padding:8px 9px}}'
    ].join('');
    document.head.appendChild(style);

    const panel = document.createElement('section');
    panel.id = 'sermonNarration';
    panel.className = 'sermon-narration';
    panel.setAttribute('aria-labelledby','sermonNarrationHeading');
    panel.innerHTML = '<h3 id="sermonNarrationHeading">설교 원고 음성 듣기</h3>' +
      '<div class="sermon-narration-controls">' +
      '<button type="button" class="sermon-jinho-full" data-play-full>전체 듣기</button>' +
      '<button type="button" data-pause disabled>일시정지</button>' +
      '<button type="button" data-stop disabled>정지</button>' +
      '<label>속도 <select aria-label="낭독 속도"><option value="0.8">0.8배</option><option value="0.9">0.9배</option><option value="1" selected>1.0배</option><option value="1.1">1.1배</option><option value="1.2">1.2배</option></select></label>' +
      '<button type="button" data-copy-manuscript>원고전체복사하기</button>' +
      '</div><p class="sermon-current-heading" aria-label="현재 낭독 대지" hidden></p><p class="sermon-narration-status" role="status" aria-live="polite"></p>';
    reading.prepend(panel);
    const full = panel.querySelector('[data-play-full]');
    const pause = panel.querySelector('[data-pause]');
    const stop = panel.querySelector('[data-stop]');
    const rate = panel.querySelector('select');
    const status = panel.querySelector('[role=status]');
    const currentHeading = panel.querySelector('.sermon-current-heading');
    const copyButton = panel.querySelector('[data-copy-manuscript]');

    function findJinho() {
      if (!supported) return null;
      try {
        return Array.from(synth.getVoices()).find(v =>
          /^ko(?:[-_]|$)/i.test(v.lang || '') &&
          /(?:^|[^a-z])jinho(?:[^a-z]|$)|진호/i.test(String(v.name || ''))) || null;
      } catch (_) { return null; }
    }
    function sayStatus(message, unavailable = false) {
      if (status.textContent !== message) status.textContent = message;
      status.dataset.unavailable = unavailable ? '1' : '0';
    }
    const noVoice = '이 기기의 브라우저에서 Jinho(진호) 한국어 음성을 찾을 수 없습니다. 기기의 음성 설정을 확인해 주세요. 다른 목소리로 자동 낭독하지 않습니다.';
    function readyStatus() {
      if (!supported) sayStatus('이 브라우저에서는 음성 낭독 기능을 사용할 수 없습니다.', true);
      else if (findJinho()) sayStatus('진호 음성 · 원고 전체 또는 각 대지를 선택해 듣습니다.');
      else sayStatus(noVoice, true);
    }

    function cleanText(el) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('button,select,audio,video,script,style,.sermon-incarnation-note-link,.sermon09-footnote,.sermon-source-notes').forEach(n=>n.remove());
      return (clone.textContent || '').replace(/\s+/g,' ').trim();
    }
    // Copy the current rendered manuscript, not a cached or separate copy of the draft.
    // Word receives styled HTML plus a plain-text representation for messaging apps.
    const copyLabel = '원고전체복사하기';
    let copyTimer;
    function copyNotice(text) {
      window.clearTimeout(copyTimer);
      copyButton.textContent=text;
      copyTimer=window.setTimeout(()=>{copyButton.textContent=copyLabel;},2500);
    }
    function manuscriptClipboard() {
      const clone=reading.cloneNode(true);
      clone.removeAttribute('hidden');
      clone.querySelectorAll('.sermon-narration,button,select,input,audio,video,script,style,[hidden],.sermon-incarnation-note-link,.sermon09-footnote,.sermon-source-notes,.sermon-incarnation-research,.sermon-research-section,.sermon09-notes').forEach(el=>el.remove());
      clone.querySelectorAll('*').forEach(el=>{
        el.removeAttribute('id');
        el.removeAttribute('class');
        el.removeAttribute('aria-hidden');
        el.removeAttribute('style');
      });
      clone.querySelectorAll('h1,h2,h3').forEach(el=>el.style.cssText='font-size:18pt;font-weight:bold;line-height:1.4;margin:18pt 0 10pt;color:#214f46');
      clone.querySelectorAll('h4,h5,h6').forEach(el=>el.style.cssText='font-size:14pt;font-weight:bold;line-height:1.4;margin:14pt 0 8pt;color:#214f46');
      clone.querySelectorAll('p').forEach(el=>el.style.cssText='font-size:12pt;line-height:1.65;margin:0 0 12pt');
      clone.querySelectorAll('blockquote').forEach(el=>el.style.cssText='font-size:12pt;border-left:2pt solid #267f71;padding-left:12pt;margin:12pt 0;line-height:1.65');
      clone.querySelectorAll('ul,ol').forEach(el=>el.style.cssText='margin:0 0 12pt;padding-left:24pt');
      clone.querySelectorAll('li').forEach(el=>el.style.cssText='font-size:12pt;line-height:1.65;margin:0 0 6pt');
      const blocks=Array.from(clone.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,blockquote')).filter(el=>!(el.tagName==='P'&&el.closest('li,blockquote'))&&!(el.tagName==='LI'&&el.parentElement?.closest('li,blockquote')));
      const plain=blocks.map(el=>(el.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean).join('\n\n') || (clone.textContent||'').trim();
      const html='<div style="font-family:Malgun Gothic,Apple SD Gothic Neo,sans-serif;font-size:12pt;line-height:1.65;color:#273e39">'+clone.innerHTML+'</div>';
      return {plain,html};
    }
    function copyFallback(data) {
      const field=document.createElement('textarea');
      field.value=data.plain;field.style.cssText='position:fixed;left:-9999px;top:0';
      document.body.appendChild(field);
      const prior=document.activeElement;
      let rich=false;
      const handler=e=>{if(e.clipboardData){e.preventDefault();e.clipboardData.setData('text/plain',data.plain);e.clipboardData.setData('text/html',data.html);rich=true;}};
      document.addEventListener('copy',handler,{once:true});field.select();
      let ok=false;
      try{ok=document.execCommand('copy');}catch(_){}
      finally{document.removeEventListener('copy',handler);field.remove();prior?.focus({preventScroll:true});}
      if(!ok)throw new Error('copy failed');
      return rich;
    }
    copyButton.addEventListener('click',async()=>{
      const data=manuscriptClipboard();
      try{
        if(navigator.clipboard?.write&&window.ClipboardItem&&window.isSecureContext){
          try {
            await navigator.clipboard.write([new ClipboardItem({
              'text/html':new Blob([data.html],{type:'text/html'}),
              'text/plain':new Blob([data.plain],{type:'text/plain'})
            })]);
            copyNotice('원고 복사 완료');
            return;
          } catch(_){}
        }
        copyNotice(copyFallback(data)?'원고 복사 완료':'텍스트 복사 완료');
      }catch(_){copyNotice('복사 실패 · 다시 시도');}
    });
    // 문단 내부의 인용과 목록은 한 번만 읽고, 후첨 연구·버튼은 낭독하지 않습니다.
    function snapshot(section) {
      const result = [];
      let heading = null;
      let omit = false;
      for (const el of reading.querySelectorAll('h3,h4,h5,p,li,blockquote')) {
        if (el.closest(noteSelector) || (el.tagName === 'P' && el.closest('blockquote,li')) ||
            (el.tagName === 'LI' && el.parentElement?.closest('li,blockquote'))) continue;
        if (el.tagName === 'H3') {
          heading = el;
          omit = !headings.includes(el);
        } else if (/^H[45]$/.test(el.tagName)) {
          if (omitTitle.test(cleanText(el))) omit = true;
        }
        if (omit || (section && section !== heading)) continue;
        const t = cleanText(el);
        if (t) result.push({text:t,heading,element:el});
      }
      return result;
    }
    function chunks(text) {
      const sentences = text.replace(/([.!?。！？]+[”"’']?)(\s+|$)/g,'$1\u241e').split('\u241e').map(s=>s.trim()).filter(Boolean);
      const result = [];
      for (let s of sentences) {
        while (s.length > 150) {
          let at = s.lastIndexOf(' ',150);
          if (at < 65) at = 150;
          result.push(s.slice(0,at).trim());
          s = s.slice(at).trim();
        }
        if (s) result.push(s);
      }
      return result;
    }

    let generation = 0, queue = [], pos = 0, playing = false, paused = false;
    let active = null, currentUtterance = null, timer = null, highlighted = null;
    const partButtons = new Map();
    let followFrame = null;
    // Only scroll on a new paragraph, not on each short TTS chunk within it.
    function follow(el) {
      if (followFrame !== null) window.cancelAnimationFrame(followFrame);
      followFrame = window.requestAnimationFrame(()=>{
        followFrame = null;
        if (!playing || paused || highlighted !== el || !el.isConnected) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const offset = panel.getBoundingClientRect().height + (parseFloat(getComputedStyle(panel).top)||0) + 12;
        window.scrollTo({top:Math.max(0,top-offset),behavior:'auto'});
      });
    }
    function paint(forceFollow = false) {
      documentRoot.classList.toggle('sermon-jinho-following',playing);
      panel.classList.toggle('is-following',playing);
      pause.disabled = !playing;
      stop.disabled = !playing;
      pause.textContent = paused ? '이어서 듣기' : '일시정지';
      full.classList.toggle('is-playing',playing && active === null);
      full.setAttribute('aria-pressed',String(playing && active === null));
      partButtons.forEach((btn,heading)=>{
        const state = playing && active === heading;
        btn.classList.toggle('is-playing',state);
        btn.setAttribute('aria-pressed',String(state));
      });
      const item = playing ? queue[pos] : null;
      const next = paused && highlighted ? highlighted : item?.element || null;
      if (!paused || !currentHeading.textContent) {
        const title = playing ? (item?.heading ? cleanText(item.heading) : (active ? cleanText(active) : '설교 원고')) : '';
        if(currentHeading.textContent !== title) currentHeading.textContent = title;
      }
      currentHeading.hidden = !playing;
      const changed = highlighted !== next;
      if (changed) {
        if (highlighted) highlighted.classList.remove('sermon-jinho-reading');
        highlighted = next;
        if (highlighted) highlighted.classList.add('sermon-jinho-reading');
      }
      if (highlighted && playing && !paused && (changed || forceFollow)) follow(highlighted);
      if (!playing && followFrame !== null) {window.cancelAnimationFrame(followFrame);followFrame=null;}
    }
    function finish(message, unavailable = false) {
      generation++;
      playing = false;
      paused = false;
      currentUtterance = null;
      if (timer !== null) { window.clearTimeout(timer); timer = null; }
      if (supported) {
        try { synth.cancel(); if (synth.paused) synth.resume(); } catch (_) {}
      }
      queue = [];
      pos = 0;
      active = null;
      paint();
      if (message) sayStatus(message,unavailable);
    }
    function describe() {
      return active ? '선택한 대지' : '원고 전체';
    }
    function speakNext(token) {
      timer = null;
      if (token !== generation || !playing || paused || currentUtterance) return;
      if (pos >= queue.length) { finish('낭독을 마쳤습니다.'); return; }
      const voice = findJinho();
      if (!voice) { finish(noVoice,true); return; }
      const item = queue[pos];
      let u;
      try {
        u = new window.SpeechSynthesisUtterance(item.text);
        u.lang = voice.lang;
        u.rate = Number(rate.value)||1;
        u.voice = voice;
        if (!u.voice || !/(?:^|[^a-z])jinho(?:[^a-z]|$)|진호/i.test(String(u.voice.name || ''))) {
          finish(noVoice,true);
          return;
        }
      } catch (_) {
        finish('진호 음성을 준비하지 못했습니다. 기기의 음성 설정을 확인해 주세요.',true);
        return;
      }
      currentUtterance = u;
      u.onend = () => {
        if (token !== generation || currentUtterance !== u) return;
        currentUtterance = null;
        pos++;
        if (!paused) timer = window.setTimeout(()=>speakNext(token),60);
      };
      u.onerror = () => {
        if (token !== generation || currentUtterance !== u) return;
        finish('진호 음성 낭독을 시작하지 못했습니다. 기기의 음성 설정을 확인하고 다시 눌러 주세요.',true);
      };
      sayStatus(describe()+' · 낭독 중');
      paint();
      try { synth.speak(u); } catch (_) { u.onerror(); }
    }
    function start(section = null) {
      if (!supported) { readyStatus(); return; }
      finish();
      if (!findJinho()) { sayStatus(noVoice,true); return; }
      active = section;
      queue = snapshot(section).flatMap(item=>chunks(item.text).map(text=>({...item,text})));
      if (!queue.length) { sayStatus('낭독할 원고가 없습니다.',true); return; }
      playing = true;
      speakNext(generation);
    }
    full.disabled = !supported;
    rate.disabled = !supported;
    headings.forEach((h,i)=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sermon-narration-part';
      const headingText = cleanText(h);
      btn.textContent = /^(?:본문 낭독|성경 본문)/.test(headingText) ? '본문 듣기' : /^(?:도입|서론)/.test(headingText) ? '도입 듣기' : /^결론/.test(headingText) ? '결론 듣기' : /^기도/.test(headingText) ? '기도 듣기' : '이 대지 듣기';
      btn.setAttribute('aria-label',headingText+' 듣기');
      btn.setAttribute('aria-pressed','false');
      btn.disabled = !supported;
      h.insertAdjacentElement('afterend',btn);
      partButtons.set(h,btn);
      btn.addEventListener('click',()=>start(h));
    });
    full.addEventListener('click',()=>start());
    stop.addEventListener('click',()=>finish('낭독을 정지했습니다.'));
    pause.addEventListener('click',()=>{
      if (!playing) return;
      if (!paused) {
        paused = true;
        if (timer !== null) { window.clearTimeout(timer); timer = null; }
        try { synth.pause(); } catch (_) { finish('낭독을 일시정지하지 못했습니다.',true); return; }
        sayStatus(describe()+' · 일시정지');
      } else {
        paused = false;
        try { synth.resume(); } catch (_) { finish('낭독을 재개하지 못했습니다.',true); return; }
        if (!currentUtterance) speakNext(generation);
        else sayStatus(describe()+' · 낭독 중');
      }
      paint(!paused);
    });
    if (supported && synth.addEventListener) synth.addEventListener('voiceschanged',()=>{if(!playing)readyStatus();});
    new MutationObserver(()=>{if(reading.hidden && playing) {finish();readyStatus();}}).observe(reading,{attributes:true,attributeFilter:['hidden']});
    window.addEventListener('pagehide',()=>{if(playing)finish();});
    readyStatus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
