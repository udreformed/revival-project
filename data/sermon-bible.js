/* 부흥 프로젝트 공통 성경 본문 로더 — 개역개정 4판 전용
 * 운영 규칙: 모든 설교의 주본문, 보조본문, 성경구절 팝업은 개역개정 4판만 사용.
 * 신규 회차도 동일 로더를 재사용하고 KRV(개역한글) CDN으로 되돌리지 않습니다.
 * 데이터: data/sermon-bible-krv4.json (사용자 제공 구약+신약 원문)
 * 제1~51회 설교 페이지 공통. 기존 KRVBible API를 보존합니다.
 */
(function(root){
'use strict';
const URL='data/sermon-bible-krv4.json?v=20261125c';
let biblePromise;
function safe(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function getBible(){
  if(!biblePromise){
    biblePromise=fetch(URL,{cache:'default'}).then(response=>{
      if(!response.ok)throw new Error('HTTP '+response.status);
      return response.json();
    }).then(data=>{
      if(data.version!=='개역개정 4판'||!data.books||!data.books.Romans)throw new Error('개역개정 성경 데이터가 올바르지 않습니다.');
      return data.books;
    }).catch(error=>{biblePromise=null;throw error;});
  }
  return biblePromise;
}
function rowsFor(ref,book){
  const result=[],seen=new Set();
  const chapters=book.chapters||{};
  for(const part of ref.parts||[]){
    if(part.endChapter<part.startChapter||part.endChapter-part.startChapter>20)continue;
    for(let chapter=part.startChapter;chapter<=part.endChapter;chapter++){
      const start=chapter===part.startChapter?part.startVerse:1;
      const end=chapter===part.endChapter?(part.endVerse??Number.MAX_SAFE_INTEGER):Number.MAX_SAFE_INTEGER;
      for(const entry of chapters[String(chapter)]||[]){
        const from=Number(entry.v),to=Number(entry.to||from);
        if(to<start||from>end)continue;
        const key=chapter+':'+from+'-'+to;
        if(seen.has(key))continue;seen.add(key);
        result.push({chapter,verse:from,to,text:entry.t||''});
      }
    }
  }
  return result;
}
async function show(refs,node){
  if(!node)return;
  const token=String((Number(node.dataset.bibleRequestId)||0)+1);
  node.dataset.bibleRequestId=token;
  node.innerHTML='<p class="scripture-loading">개역개정 4판 본문을 불러오는 중입니다…</p>';
  try{
    const books=await getBible();
    const body=[];
    for(const ref of refs){
      const book=books[ref.file];
      const rows=book?rowsFor(ref,book):[];
      body.push('<div class="scripture-section"><h3>'+safe(ref.text)+'</h3>'+(rows.length?
        rows.map((v,i)=>{
          const chap=(i===0||rows[i-1].chapter!==v.chapter)?'<div class="scripture-chapter">'+safe(ref.book)+' '+v.chapter+'장</div>':'';
          const num=v.to>v.verse? v.verse+'–'+v.to : String(v.verse);
          return chap+'<p class="scripture-verse"><span class="scripture-verse-number">'+num+'</span> '+safe(v.text)+'</p>';
        }).join(''):'<p class="scripture-unavailable">첨부된 개역개정 데이터에 해당 구절이 없습니다. 장·절 표기를 확인해 주세요.</p>')+'</div>');
    }
    if(node.dataset.bibleRequestId===token)node.innerHTML=body.join('');
  }catch(e){
    if(node.dataset.bibleRequestId===token)node.innerHTML='<p class="scripture-unavailable">개역개정 본문을 불러오지 못했습니다. data/sermon-bible-krv4.json 업로드 여부를 확인해 주세요.</p>';
  }
}
function commentaryUrl(ref){
  const first=ref&&ref.parts&&ref.parts[0];
  const url=new URL('https://bible-66-commentary.pages.dev/');
  if(ref){
    url.searchParams.set('passage',ref.text);
    url.searchParams.set('book',ref.file);
    url.searchParams.set('chapter',String(first?first.startChapter:ref.chapter));
    url.searchParams.set('verse',String(first?first.startVerse:1));
  }
  return url.toString();
}
root.KRVBible={show,commentaryUrl,safe};
function relabel(){
  const targets=document.querySelectorAll('#sermonDocument h2,#popoverTitle,#sermonDocument [aria-label]');
  targets.forEach(el=>{
    if(el.childElementCount===0 && el.textContent.includes('개역한글')){
      el.textContent=el.textContent.replaceAll('개역한글','개역개정 4판');
    }
    const attr=el.getAttribute('aria-label');
    if(attr&&attr.includes('개역한글'))el.setAttribute('aria-label',attr.replaceAll('개역한글','개역개정 4판'));
  });
}
function initLabels(){
  relabel();
  const rootEl=document.getElementById('sermonDocument');
  if(rootEl)new MutationObserver(relabel).observe(rootEl,{childList:true,subtree:true});
  const popup=document.getElementById('popoverTitle');
  if(popup)new MutationObserver(relabel).observe(popup,{childList:true,characterData:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initLabels,{once:true});
else initLabels();
})(window);

/* 제08회 전용 콘텐츠 파일 삽입: 기존 두 페이지(index/sermon-detail)의 스크립트 순서를 유지합니다.
 * 현재 HTML은 모두 data/sermon-bible.js 뒤에서 설교 UI 스크립트를 실행합니다.
 * 원래 개역개정 4판 성경 로더의 본문·기능은 위에서 전혀 변경하지 않았습니다.
 */
(function(){
 var src='data/sermon-08-content.js?v=20261201-short-v2';
 if(document.readyState==='loading'){
  document.write('<script src="'+src+'"><\/script>');
 }else if(!document.querySelector('script[src*="sermon-08-content.js"]')){
  var s=document.createElement('script');s.src=src;s.async=false;document.head.appendChild(s);
 }
})();

/* 제8회만: 제7회와 같은 파일 분리형 음성 낭독과 참고도서 아래 신학 각주. */
(function(){'use strict';
 if(new URLSearchParams(location.search).get('sermon')!=='8')return;
 var list=['data/sermon-08-theology-footnote.js?v=20261201-short-v2'];
 if(!window.SERMON_SHARED_TTS)list.unshift('data/sermon-08-tts-sync.js?v=20261201-short-v2');
 list.forEach(function(src){
   if(document.querySelector('script[src^="'+src.split('?')[0]+'"]'))return;
   if(document.readyState==='loading')document.write('<script src="'+src+'"><\/script>');
   else {var s=document.createElement('script');s.src=src;s.async=false;document.head.appendChild(s);}
 });
})();

/* 제09회: 제08회와 동일한 자동 연동 방식. 다른 회차의 콘텐츠·본문 로더는 그대로 둡니다. */
(function(){'use strict';
 var list=['data/sermon-09-content.js?v=20261213-outline-v3'];
 if(new URLSearchParams(location.search).get('sermon')==='9'){
   list.push('data/sermon-09-extras.js?v=20261223-jinho-v1');
 }
 list.forEach(function(src){
   if(document.querySelector('script[src^="'+src.split('?')[0]+'"]'))return;
   if(document.readyState==='loading')document.write('<script src="'+src+'"><\/script>');
   else {var s=document.createElement('script');s.src=src;s.async=false;document.head.appendChild(s);}
 });
})();


/* 2026-12-10 공통 설교 TTS/참고자료 형식: 1~8회 기본 음성 Jinho,
 * 제9회 관련 참고 도서·주해 참고 주석·Theo10 카드 형식 통일.
 * 상세페이지에서만 동작하며, 다른 설교 원고 및 성경 로더는 변경하지 않습니다.
 */
(function(){'use strict';
 if(!document.getElementById('sermonDocument'))return;
 var order=Number(new URLSearchParams(location.search).get('sermon'))||1;
 var file=(order>=1 && order<=8 && !window.SERMON_SHARED_TTS)?'sermon-jinho-01-08.js':
          order===9?'sermon-09-references-unified.js':null;
 if(!file)return;
 var src='data/'+file+'?v='+(order===9?'20261213-final-v2':'20261210-jinho-unified-v1');
 if(document.readyState==='loading')document.write('<script src="'+src+'"><\/script>');
 else if(!document.querySelector('script[src*="'+file+'"]')){
   var script=document.createElement('script');script.src=src;script.async=false;
   document.head.appendChild(script);
 }
})();

/* 원고 확정 설교의 공유 버튼과 회차별 해설영상.
 * 영상의 공개 설명에서 해당 설교 역링크를 확인한 항목만 제공합니다.
 */
(function(){'use strict';
 const videos=Object.freeze({
  1:'RDpZyVdUgx8', 2:'XOS1eHrpEeo', 3:'lzOJsopNwgE',
  4:'OWMCI3j24to', 5:'m80o0_xpaxY', 6:'vPFpRHGyX00',
  7:'SREZBtsFiCg', 8:'f_pNvyl1tXQ', 9:'fhxeIcGIznM', 10:'OuYRweNgpSM'
 });
 function init(){
  const root=document.getElementById('sermonDocument');
  if(!root||root.dataset.finalSermonOrder===undefined)return;
  if(root.dataset.sermonVideoButtons==='1')return;
  const order=Number(root.dataset.finalSermonOrder);
  const videoId=videos[order];
  root.dataset.sermonVideoButtons='1';
  const css=document.createElement('style');
  css.textContent=`
   #sermonDocument .sermon-video-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0 2px}
   #sermonDocument .sermon-video-toolbar button,#sermonDocument .sermon-video-link{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:8px 11px;border:1px solid #96b9aa;border-radius:8px;background:#fff;color:#1d5949;font:700 14px/1.5 system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}
   #sermonDocument .sermon-video-toolbar button:hover,#sermonDocument .sermon-video-link:hover{background:#e8f5ee}
   #sermonDocument .sermon-video-link:focus-visible,#sermonDocument .sermon-video-toolbar button:focus-visible{outline:2px solid #b7ebd6;outline-offset:3px}
   #sermonDocument .sermon-video-copy-status{font-size:13px;color:inherit;flex-basis:100%}
   #sermonDocument .sermon-video-copy-status:empty{display:none}
  `;
  document.head.appendChild(css);
  async function copyShare(status){
   const url=new URL('/sermon-detail',location.href);url.searchParams.set('sermon',String(order));
   try{
    if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(url.href);
    else{
     const field=document.createElement('textarea');field.value=url.href;field.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(field);field.select();
     let copied=false;try{copied=document.execCommand('copy');}finally{field.remove();}
     if(!copied)throw new Error('copy failed');
    }
    status.textContent='링크를 복사했습니다. 카카오톡에 붙여넣으시면 됩니다.';
   }catch(e){status.textContent='자동 복사가 제한됩니다. 주소창의 링크를 복사해 주세요.';}
  }
  function ensure(){
   const header=root.querySelector('.document-header');
   if(!header)return;
   const native=Array.from(header.querySelectorAll('button,a')).find(el=>!el.closest('.sermon-video-toolbar')&&el.id!=='sermonExplanationVideo'&&(/카카오톡\s*공유|링크\s*복사/.test(el.textContent)||el.id==='sermon09Copy'));
   let toolbar=header.querySelector('.sermon-video-toolbar');
   let link=header.querySelector('#sermonExplanationVideo');
   if(!link&&videoId){link=document.createElement('a');link.id='sermonExplanationVideo';link.className='sermon-video-link';link.textContent='해설영상보기';link.href='https://www.youtube.com/watch?v='+videoId;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','해설영상보기 (유튜브, 새 탭)');}
   const manuscript=root.querySelector('#sermonFullText');
   const toggle=root.querySelector('#sermonReadToggle');
   let open=header.querySelector('#sermonOpenManuscript');
   if(!open&&manuscript&&toggle){
    open=document.createElement('button');open.type='button';open.id='sermonOpenManuscript';open.className='sermon-video-link';
    open.textContent='설교원고보기';open.setAttribute('aria-controls','sermonFullText');
    open.addEventListener('click',()=>{
     const content=root.querySelector('#sermonFullText'),control=root.querySelector('#sermonReadToggle');
     if(!content||!control)return;
     if(content.hidden)control.click();
     control.scrollIntoView({behavior:'smooth',block:'start'});
     control.focus({preventScroll:true});
    });
   }
   if(open&&manuscript)open.setAttribute('aria-expanded',String(!manuscript.hidden));
   if(native){
    if(link&&native.nextElementSibling!==link)native.insertAdjacentElement('afterend',link);
    const adjacent=link||native;
    if(open&&adjacent.nextElementSibling!==open)adjacent.insertAdjacentElement('afterend',open);
    if(toolbar)toolbar.remove();
   }else{
    if(!toolbar){
     toolbar=document.createElement('div');toolbar.className='sermon-video-toolbar';
     const share=document.createElement('button');share.type='button';share.textContent=order===0?'링크 복사 · 카카오톡 공유':'제'+order+'회 링크 복사 · 카카오톡 공유';
     const status=document.createElement('span');status.className='sermon-video-copy-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
     share.addEventListener('click',()=>copyShare(status));toolbar.appendChild(share);toolbar.appendChild(status);header.appendChild(toolbar);
    }
    const status=toolbar.querySelector('.sermon-video-copy-status');
    if(link&&link.parentElement!==toolbar)toolbar.insertBefore(link,status);
    if(open&&open.parentElement!==toolbar)toolbar.insertBefore(open,status);
    if(link&&open&&link.nextElementSibling!==open)link.insertAdjacentElement('afterend',open);
   }
  }
  ensure();
  const observer=new MutationObserver(ensure);observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
