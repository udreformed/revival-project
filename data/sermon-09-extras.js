/* 제09회 전용: 주해·조직신학 연구 각주, 원고 동기 TTS, 카카오톡 공유. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('sermon') !== '9') return;

  function init() {
    const documentRoot = document.getElementById('sermonDocument');
    const manuscript = document.getElementById('sermonFullText');
    if (!documentRoot || !manuscript || manuscript.dataset.sermon09Extras === '1') return;
    manuscript.dataset.sermon09Extras = '1';

    const css = document.createElement('style');
    css.textContent = `
      .sermon09-notes {margin-top:20px}
      .sermon09-notes h2 {margin-bottom:10px}
      .sermon09-note {margin:12px 0;padding:12px 14px;border-left:3px solid #438a70;border-radius:4px;background:#f5f8f6;color:#26473e;line-height:1.8}
      .sermon09-note strong {display:block;margin-bottom:4px}
      .sermon09-note small {display:block;color:#4f685e;margin-top:5px}
      .sermon09-note a {color:#165d4b;text-decoration:underline}
      .sermon09-footnote {font-size:.75em;vertical-align:super;white-space:nowrap;margin-left:4px}
      .sermon09-footnote a {color:#19765b}
      .sermon09-note-intro {font-size:13px;color:#576e65}
      .sermon09-toolbar {display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0 2px}
      .sermon09-toolbar button,.sermon09-tts button,.sermon09-tts select,.sermon09-section-play {
        padding:8px 11px;border:1px solid #96b9aa;border-radius:8px;background:white;color:#1d5949;
        font:700 14px/1.5 system-ui,sans-serif;cursor:pointer}
      .sermon09-toolbar button:hover,.sermon09-tts button:hover,.sermon09-section-play:hover {background:#e8f5ee}
      .sermon09-tts {padding:14px 16px;margin:8px 0 25px;border:1px solid #bfd8cc;border-radius:12px;background:#f2f9f5;color:#214b3d}
      .sermon09-tts-title {font-weight:850;font-size:16px;margin-bottom:9px}
      .sermon09-tts-actions {display:flex;gap:8px;flex-wrap:wrap;align-items:center}
      .sermon09-tts label {font-weight:700;font-size:13px}
      .sermon09-tts-status {font-size:13px;margin-top:8px;color:#386153}
      .sermon09-tts button:disabled {opacity:.55;cursor:not-allowed}
      .sermon09-tts button.active,.sermon09-section-play.active {background:#1f755c;color:white}
      .sermon09-section-play {font-size:12px;margin:3px 0 10px}
      .sermon09-reading-heading {outline:3px solid #a7d8bb;outline-offset:5px;border-radius:3px}
    `;
    document.head.appendChild(css);

    // 본문 자체에는 연구자의 판단이나 주석을 삽입하지 않고,
    // 승인된 강단용 아웃라인의 제목에만 자료 각주 번호를 붙입니다.
    const footnotes = [
      {
        title:'[1] 잠언 8:22–31 · 영원한 지혜의 의인화와 창조의 기쁨',
        author:'Bruce K. Waltke, The Book of Proverbs: Chapters 1–15 (NICOT); Tremper Longman III, Proverbs (BCOTWP)',
        text:'두 주석은 지혜의 시적 의인화와 창조의 기쁨을 해설하지만 8:22 및 8:30의 세부 번역에는 차이가 있습니다. 지혜를 독립된 신이나 창조된 성자의 자서전으로 해석하지 않습니다.'
      },
      {
        title:'[2] 잠언 8:32–36 · 지혜의 생명 초청',
        author:'Bruce K. Waltke (NICOT); Tremper Longman III (BCOTWP)',
        text:'지혜를 듣는 삶과 거부하는 삶의 대조를 잠언 자체의 문맥에서 우선 해석합니다. 잠언의 생명·죽음 표현을 신약의 칭의 교리와 직접 동일시하지 않습니다.'
      },
      {
        title:'[3] 고린도전서 1:18–24 · 십자가가 하나님의 지혜임',
        author:'Gordon D. Fee, The First Epistle to the Corinthians (NICNT, 2014); Roy E. Ciampa · Brian S. Rosner, The First Letter to the Corinthians (PNTC)',
        text:'고린도 교회의 인간적 자랑과 세상 지혜를 배경으로, 십자가에 나타난 구원의 지혜가 인간의 수양이나 기발한 처세법이 아니라 하나님의 구원 행위임을 확인합니다.'
      },
      {
        title:'[4] 고린도전서 1:30 · 하나님 주도적 구원과 그리스도와의 연합',
        author:'Anthony C. Thiselton, The First Epistle to the Corinthians (NIGTC, 2000); David E. Garland, 1 Corinthians (BECNT, 2003)',
        text:'하나님께서 우리를 그리스도 안에 있게 하셨다는 선언이 우선합니다. 의로움·거룩함·구원함은 그리스도를 떠나 독립적으로 소유하는 공로가 아닙니다. 문장 구조에 대한 해석상의 차이는 있지만 두 주석 모두 은혜와 그리스도께 속함을 강조합니다.'
      },
      {
        title:'[5] 고린도전서 2:7 · 만세 전에 정하신 구원 지혜',
        author:'Anthony C. Thiselton, NIGTC (1 Cor 2:6–9); David E. Garland, BECNT',
        text:'십자가의 구원은 인간의 죄를 보고 급히 마련한 임시방편이 아닙니다. 다만 이 구절의 구원 지혜와 잠언 8장의 시적 창조 이전 지혜를 동일한 문장 의미로 취급하지 않습니다.'
      },
      {
        title:'[6] 십자가의 대속과 하나님의 공의·사랑',
        author:'Stephen Charnock, The Existence and Attributes of God, Discourse on Divine Wisdom',
        text:'죄에 대한 거룩하신 반대와 죄인을 향한 사랑이 그리스도의 구속 안에서 함께 드러난다는 주제의 신학적 배경입니다. 설교에 실린 차녹 언급은 연구 내용을 한국어로 요약한 것으로, 검증되지 않은 영문 문장을 따옴표로 제시하지 않습니다.'
      },
      {
        title:'[7] 결론 · 하나님을 경외하고 하나님만 자랑함',
        author:'Anthony C. Thiselton (NIGTC); David E. Garland (BECNT); 잠언 9:10 및 고린도전서 1:31의 정경적 연결',
        text:'고린도전서 1:31은 예레미야 9:23–24의 인간의 지혜를 자랑하지 말라는 맥락과 연결됩니다. 잠언 9:10은 고린도전서 1:31의 직접 인용이 아니므로 별개의 본문이라는 구분을 유지합니다. 하나님 경외는 구원의 공로가 아니라 은혜를 받은 삶의 근본적 지향입니다.'
      }
    ];

    const outline = documentRoot.querySelector('.sermon-outline-detail');
    if (outline) {
      const hs = Array.from(outline.querySelectorAll('h3'));
      const anchors = {1:[1,2],2:[3,6],3:[4,2,7],4:[5,7],5:[5],6:[7]};
      hs.forEach((h,i) => {
        h.id = 'sermon09-section-' + i;
        (anchors[i] || []).forEach(n => {
          const sup = document.createElement('sup');
          sup.className = 'sermon09-footnote';
          const a = document.createElement('a');
          a.href = '#sermon09-note-' + n;
          a.textContent = '[' + n + ']';
          a.setAttribute('aria-label', '연구 각주 ' + n + ' 읽기');
          sup.appendChild(a);
          h.appendChild(sup);
        });
      });
    }
    const bookSection = documentRoot.querySelector('.sermon-reference-books-section');
    const notesSection = document.createElement('section');
    notesSection.className = 'section sermon09-notes';
    notesSection.innerHTML = '<h2>주해 참고 주석 · 신학 연구 각주</h2>' +
      '<p class="sermon09-note-intro">확정 설교 원고는 변경하지 않았습니다. 아래 내용은 사용자가 제공한 원전 발췌 및 비교연구의 출처·해석상의 주의점입니다. 직접 인용문이 아닌 연구 요약입니다.</p>';
    const safe = window.KRVBible && window.KRVBible.safe || (s => String(s));
    footnotes.forEach((f,i) => {
      const el = document.createElement('div');
      el.className = 'sermon09-note';
      el.id = 'sermon09-note-' + (i+1);
      el.innerHTML = '<strong>' + safe(f.title) + '</strong>' +
        '<div><em>' + safe(f.author) + '</em></div><div>' + safe(f.text) + '</div>';
      notesSection.appendChild(el);
    });
    const theo = document.createElement('div');
    theo.className = 'sermon09-note';
    theo.innerHTML = '<strong>조직신학·고전 연구 참고</strong><div>' +
      '<a href="https://theo10.pages.dev/books/bavinck/" target="_blank" rel="noopener noreferrer">바빙크, 개혁교의학 · Theo10 도서별 요약</a> · ' +
      '<a href="https://theo10.pages.dev/books/brakel/" target="_blank" rel="noopener noreferrer">아 브라켈, 그리스도인의 합당한 예배 · Theo10 요약</a>' +
      '</div><small>조직신학적 연결을 위한 관련 자료이며, 각주 [1]–[7]의 성경 주해와 동일한 직접 증거로 취급하지 않습니다.</small>';
    notesSection.appendChild(theo);
    if (bookSection) bookSection.insertAdjacentElement('afterend',notesSection);
    else documentRoot.querySelector('.document-body')?.appendChild(notesSection);

    // 카카오톡 링크 미리보기에 제목·설명·고유 로고를 제공하는 정적 페이지를 공유합니다.
    // 링크 페이지를 실제 브라우저로 열면 제9회 상세페이지로 자동 이동합니다.
    const header = documentRoot.querySelector('.document-header');
    if (header) {
      const tools = document.createElement('div');
      tools.className = 'sermon09-toolbar';
      tools.innerHTML = '<button type="button" id="sermon09Copy">제9회 링크 복사 · 카카오톡 공유</button><span id="sermon09CopyStatus" role="status" aria-live="polite"></span>';
      header.appendChild(tools);
      tools.querySelector('button').addEventListener('click', async () => {
        const shareUrl = new URL('sermon-09-share.html',location.href).href;
        const status = document.getElementById('sermon09CopyStatus');
        try {
          if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(shareUrl);
          else {
            const input = document.createElement('textarea');
            input.value = shareUrl;input.style.position='fixed';input.style.left='-9999px';
            document.body.appendChild(input);input.select();
            if (!document.execCommand('copy')) throw new Error('복사 실패');
            input.remove();
          }
          status.textContent = '링크를 복사했습니다. 카카오톡에 붙여넣으시면 됩니다.';
        } catch (e) {
          status.textContent = '자동 복사가 제한됩니다. 주소창의 링크를 복사해 주세요.';
        }
      });
    }

    // 공통 낭독 사용 시 연구 각주와 공유 기능까지만 설치합니다.
    if(window.SERMON_SHARED_TTS)return;
    // 원고 DOM을 그대로 읽어 원고 변경과 음성 낭독 불일치가 발생하지 않도록 합니다.
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
    const synth = window.speechSynthesis;
    const tts = document.createElement('div');
    tts.className = 'sermon09-tts';
    tts.innerHTML = '<div class="sermon09-tts-title">설교 원고 음성 듣기</div>' +
      '<div class="sermon09-tts-actions">' +
      '<button type="button" data-action="all">전체 듣기</button>' +
      '<button type="button" data-action="pause">일시정지</button>' +
      '<button type="button" data-action="stop">정지</button>' +
      '<label>속도 <select data-action="speed" aria-label="낭독 속도"><option value="0.8">0.8배</option><option value="0.9">0.9배</option><option value="1" selected>1.0배</option><option value="1.1">1.1배</option><option value="1.2">1.2배</option></select></label>' +
      '<label>목소리 <select data-action="voice" aria-label="한국어 음성 선택 (Jinho 기본)"><option value="">Jinho 기본</option></select></label>' +
      '</div><p class="sermon09-tts-status" role="status" aria-live="polite">화면의 확정 원고를 직접 낭독합니다.</p>';
    manuscript.insertBefore(tts,manuscript.firstChild);
    const status=tts.querySelector('.sermon09-tts-status');
    const allBtn=tts.querySelector('[data-action="all"]');
    const pauseBtn=tts.querySelector('[data-action="pause"]');
    const stopBtn=tts.querySelector('[data-action="stop"]');
    const speed=tts.querySelector('[data-action="speed"]');
    const voiceSelect=tts.querySelector('[data-action="voice"]');
    // Jinho 기본: 실제 브라우저 음성 목록에서 이름으로 찾고 수동 선택은 보존합니다.
    const isJinho = v => /(?:^|[^a-z])jinho(?:$|[^a-z])|진호/i.test(String(v?.name||''));
    let koreanVoices=[], jinhoVoice=null, manualVoice=null;
    function refreshVoices() {
      koreanVoices=synth.getVoices().filter(v=>/^ko(?:[-_]|$)/i.test(v.lang||'')||isJinho(v));
      koreanVoices.sort((a,b)=>Number(isJinho(b))-Number(isJinho(a)));
      jinhoVoice=koreanVoices.find(isJinho)||null;
      voiceSelect.innerHTML='<option value="">Jinho 기본</option>';
      koreanVoices.forEach((v,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=v.name;voiceSelect.appendChild(o);});
      const ix=manualVoice?koreanVoices.findIndex(v=>v.voiceURI===manualVoice.voiceURI&&v.name===manualVoice.name):koreanVoices.indexOf(jinhoVoice);
      voiceSelect.value=ix>=0?String(ix):'';
      if(!speaking)status.textContent=ix>=0?'선택 음성: '+koreanVoices[ix].name:'Jinho 음성이 제공되지 않습니다. 기기 설정을 확인하거나 목록에서 다른 한국어 음성을 직접 선택해 주세요.';
    }
    voiceSelect.addEventListener('change',()=>{manualVoice=voiceSelect.value===''?null:koreanVoices[Number(voiceSelect.value)]||null;refreshVoices();});
    if(synth.addEventListener)synth.addEventListener('voiceschanged',refreshVoices);
    const headings=Array.from(manuscript.querySelectorAll('h3'));
    headings.forEach((h,i)=>{
      const b=document.createElement('button');b.type='button';b.className='sermon09-section-play';
      b.textContent='이 대지 듣기';b.setAttribute('aria-label',h.textContent+' 낭독');
      h.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>start(i));
    });
    // 전체 원고는 모든 소제목과 단락을 DOM 순서대로 낭독합니다.
    // 대지(H3) 선택 시 다음 대지 전까지 모든 소제목과 단락을 읽습니다.
    function snapshot(sectionIndex) {
      const result=[];let current=null,include=sectionIndex<0;
      const target=headings[sectionIndex];
      for(const el of manuscript.querySelectorAll('h3,h4,p,blockquote')){
        if(el.closest('.sermon09-tts') || (el.tagName==='P'&&el.closest('blockquote')))continue;
        if(/^H[34]$/.test(el.tagName)){
          if(target){if(el===target)include=true;else if(include&&el.tagName==='H3')break;}
          if(el.tagName==='H3')current=el;
        }
        if(include&&current){const t=el.textContent.replace(/\s+/g,' ').trim();if(t)result.push({header:current,text:t});}
      }
      return result;
    }
    function chunks(s) {
      const sentences=s.replace(/([.!?。！？]+[”"’']?)(\s+|$)/g,'$1\u241e').split('\u241e').map(v=>v.trim()).filter(Boolean);
      const parts=[];
      sentences.forEach(t=>{while(t.length>140){let at=t.lastIndexOf(' ',140);if(at<65)at=140;parts.push(t.slice(0,at));t=t.slice(at).trim();}if(t)parts.push(t);});
      return parts;
    }
    let seq=0,queue=[],pos=0,active=-1,paused=false,speaking=false,currentUtterance=null;
    refreshVoices();
    function repaint() {
      pauseBtn.disabled=!speaking;stopBtn.disabled=!speaking;
      pauseBtn.textContent=paused?'이어서 듣기':'일시정지';
      headings.forEach(h=>h.classList.remove('sermon09-reading-heading'));
      if(speaking && queue[pos]?.header)queue[pos].header.classList.add('sermon09-reading-heading');
    }
    function endPlayback() {seq++;currentUtterance=null;speaking=false;paused=false;synth.cancel();queue=[];pos=0;status.textContent='낭독이 종료되었습니다.';repaint();}
    function playNext(generation) {
      if(generation!==seq||!speaking||paused)return;
      if(pos>=queue.length){endPlayback();return;}
      const item=queue[pos];
      const utterance=new SpeechSynthesisUtterance(item.text);
      utterance.lang='ko-KR';utterance.rate=Number(speed.value);
      const v=voiceSelect.value===''?jinhoVoice:koreanVoices[Number(voiceSelect.value)];
      if(!v){endPlayback();status.textContent='Jinho 음성이 없습니다. 기기에서 Jinho를 추가하거나 다른 한국어 음성을 직접 선택해 주세요.';return;}
      utterance.voice=v;currentUtterance=utterance;
      utterance.onend=()=>{if(generation!==seq||currentUtterance!==utterance)return;currentUtterance=null;pos++;if(!paused)playNext(generation);};
      utterance.onerror=event=>{if(generation!==seq||currentUtterance!==utterance)return;endPlayback();status.textContent='낭독 오류: '+event.error+' · 음성을 확인하고 다시 시작해 주세요.';};
      status.textContent=(active<0?'전체 원고':'선택한 부분')+' 낭독 중 · '+(pos+1)+' / '+queue.length;
      repaint();
      try{synth.speak(utterance);}catch(e){endPlayback();status.textContent="이 브라우저에서 낭독을 시작하지 못했습니다.";}
    }
    function start(sectionIndex) {
      seq++;currentUtterance=null;speaking=false;synth.cancel();if(synth.paused)synth.resume();paused=false;active=sectionIndex;refreshVoices();
      queue=snapshot(sectionIndex).flatMap(part=>chunks(part.text).map(text=>({text,header:part.header})));
      pos=0;speaking=queue.length>0;
      if(!speaking){status.textContent='낭독할 원고가 없습니다.';return;}
      playNext(seq);
    }
    allBtn.addEventListener('click',()=>start(-1));
    stopBtn.addEventListener('click',endPlayback);
    pauseBtn.addEventListener('click',()=>{
      if(!speaking)return;
      if(!paused){synth.pause();paused=true;status.textContent='낭독을 일시정지했습니다.';}
      else{paused=false;synth.resume();status.textContent='낭독을 이어갑니다.';if(!currentUtterance)playNext(seq);}
      repaint();
    });
    ['sermonReadToggle','sermonReadClose'].forEach(id=>document.getElementById(id)?.addEventListener('click',()=>{if(manuscript.hidden&&speaking)endPlayback();}));
    window.addEventListener('pagehide',()=>{if(speaking)endPlayback();});
    repaint();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
