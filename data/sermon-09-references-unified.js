/* 제09회: 앞선 회차와 동일한 "관련 참고 도서 → 주해 참고 주석 → 조직신학 연구" 표준 형식.
 * 확정 원고·상세 아웃라인 본문과 자료 각주 [1]~[7] 번호는 유지합니다.
 */
(function () {
  'use strict';
  if (Number(new URLSearchParams(location.search).get('sermon')) !== 9) return;
  const commentaries = [
    {
      author:'브루스 K. 월트키 · 트렘퍼 롱맨 3세',
      title:'The Book of Proverbs: Chapters 1–15 · Proverbs',
      series:'NICOT · BCOTWP · 잠언 8:22–31',
      note:'지혜의 시적 의인화와 창조의 기쁨을 설명합니다. 8:22와 8:30의 세부 해석에는 차이가 있으므로, 지혜를 또 하나의 신이나 창조된 성자와 직접 동일시하지 않습니다.'
    },
    {
      author:'브루스 K. 월트키 · 트렘퍼 롱맨 3세',
      title:'잠언 8:32–36 주해',
      series:'NICOT · BCOTWP',
      note:'지혜의 초청과 생명·죽음의 대조는 먼저 잠언의 문학적·윤리적 문맥에서 해석합니다. 이를 신약의 칭의 개념과 곧바로 동일시하지 않습니다.'
    },
    {
      author:'고든 D. 피 · 로이 E. 시암파 · 브라이언 S. 로스너',
      title:'The First Epistle to the Corinthians · The First Letter to the Corinthians',
      series:'NICNT · PNTC · 고린도전서 1:18–24',
      note:'인간의 지혜와 자랑에 대한 바울의 비판을 살피며, 십자가를 단순한 처세법이 아니라 하나님께서 이루신 구원의 사건으로 읽습니다.'
    },
    {
      author:'앤서니 C. 디셀턴 · 데이비드 E. 갈런드',
      title:'The First Epistle to the Corinthians · 1 Corinthians',
      series:'NIGTC · BECNT · 고린도전서 1:30',
      note:'하나님께서 우리를 그리스도 안에 있게 하셨다는 문장이 선행합니다. 의로움·거룩함·구원함은 그리스도와의 연합으로 받는 은혜이지 독립적인 자기 공로가 아닙니다.'
    },
    {
      author:'앤서니 C. 디셀턴 · 데이비드 E. 갈런드',
      title:'고린도전서 2:6–16 주해',
      series:'NIGTC · BECNT',
      note:'만세 전에 정하신 구원의 지혜와 성령을 통한 계시·분별을 살핍니다. 2:7의 구원 지혜와 잠언 8장의 창조 지혜는 각 본문의 의미를 구분하여 연결하며, 2:16의 그리스도의 마음은 모든 판단의 무오성을 뜻하지 않습니다.'
    },
    {
      author:'스티븐 차녹',
      title:'The Existence and Attributes of God',
      series:'Discourse on Divine Wisdom · 신론 원전 연구',
      note:'그리스도의 대속을 통해 하나님의 거룩하심과 공의, 죄인을 향한 사랑이 함께 드러난다는 신학적 설명을 참고합니다. 원고의 언급은 직접 인용이 아닌 요약입니다.'
    },
    {
      author:'앤서니 C. 디셀턴 · 데이비드 E. 갈런드',
      title:'하나님을 경외하고 주 안에서 자랑함',
      series:'고린도전서 1:31; 잠언 9:10 비교',
      note:'사람의 지혜를 자랑하지 않고 하나님을 경외하는 주제를 검토합니다. 잠언 9:10은 고린도전서 1:31의 직접 인용이 아니라 별개 본문이므로 구별합니다.'
    }
  ];
  const systematic = [
    {author:'헤르만 바빙크',title:'Reformed Dogmatics',url:'https://theo10.pages.dev/books/bavinck/',note:'하나님의 지혜와 창조·구속의 신학적 연결 — Theo10 도서별 연구 요약'},
    {author:'빌헬무스 아 브라켈',title:'The Christian’s Reasonable Service',url:'https://theo10.pages.dev/books/brakel/',note:'하나님 경외와 신자의 순종, 그리스도 안에서 받는 구원의 은혜 — Theo10 도서별 연구 요약'}
  ];
  const books = [
    {id:'book01',title:'하나님의 존재와 속성',author:'스티븐 차녹',category:'하나님의 지혜·창조·구속'},
    {id:'book04',title:'개혁조직신학 1: 계시와 하나님',author:'조엘 비키·폴 스몰리',category:'신론·하나님의 속성'},
    {id:'book14',title:'그리스도 우리의 생명',author:'마이클 리브스',category:'그리스도와의 연합·구원'}
  ];
  const safe = window.KRVBible?.safe || (v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch])));

  function init() {
    const root=document.getElementById('sermonDocument');
    if(!root || root.querySelector('[data-sermon09-unified="yes"]'))return;
    const old=root.querySelector('.sermon09-notes');
    if (!old) return;
    const parent=old.parentNode;
    const section=document.createElement('section');
    section.className='section sermon-research-section';
    section.dataset.sermon09Unified='yes';
    const h2=document.createElement('h2');h2.textContent='주해 참고 주석';section.appendChild(h2);
    const grid=document.createElement('div');grid.className='sermon-reference-grid';
    commentaries.forEach((c,i)=>{
      const card=document.createElement('div');
      card.className='reference-book sermon-research-entry';
      card.id='sermon09-note-'+(i+1); // 상세 아웃라인의 기존 자료 각주 연결 보존
      card.innerHTML='<strong>'+safe(c.author)+' — <i>'+safe(c.title)+'</i></strong>'+
        '<small>'+safe(c.series)+'</small><p>'+safe(c.note)+'</p>';
      grid.appendChild(card);
    });
    section.appendChild(grid);
    const theo=document.createElement('h2');theo.className='sermon-research-theo-heading';
    theo.textContent='조직신학 연구 참고 · Theo10';section.appendChild(theo);
    const theoGrid=document.createElement('div');theoGrid.className='sermon-reference-grid';
    systematic.forEach(c=>{
      const link=document.createElement('a');
      link.className='reference-book sermon-research-entry';
      link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';
      link.innerHTML='<strong>'+safe(c.author)+' — <i>'+safe(c.title)+'</i></strong>'+
        '<p>'+safe(c.note.replace(/\s*[—–-]\s*Theo10 도서별 연구 요약\s*$/,''))+'</p>'+
        '<span class="reference-book-link">Theo10 연구 요약 읽기</span>';
      theoGrid.appendChild(link);
    });
    section.appendChild(theoGrid);
    parent.replaceChild(section,old);

    // 제9회 원고로 확정되기 전의 일반 참고도서 설명 대신, 회차 내용과 맞는 분류로 통일합니다.
    const related=root.querySelector('.sermon-reference-books-section .sermon-reference-grid');
    if(related){
      related.replaceChildren();
      books.forEach(b=>{
        const card=document.createElement('a');
        card.className='reference-book';
        card.href='core-book-summaries-reader.html#book-'+b.id.slice(-2);
        card.setAttribute('aria-label',b.title+' 도서요약보기');
        card.innerHTML='<strong>'+safe(b.author)+' — '+safe(b.title)+'</strong>'+
          '<span class="reference-book-meta"><small>'+safe(b.category)+'</small>'+
          '<span class="reference-book-link">도서요약보기</span></span>';
        related.appendChild(card);
      });
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
