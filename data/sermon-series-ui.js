(function(){
"use strict";
const all=[window.SERMON_SERIES_INTRO,...(window.SERMON_SERIES_DATA?.sermons||[])].filter(Boolean).sort((a,b)=>a.order-b.order);
const card=document.getElementById('sermonSingleCard');
const board=document.getElementById('sermonBoard');
if(!card||!board||all.length===0)return;
const safe=window.KRVBible?.safe||((s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
let idx=0,timer=null,paused=false; // 1회부터 시작, 5초마다 순차 이동
const wrap=i=>(i+all.length)%all.length;
function stop(){paused=true;if(timer){clearInterval(timer);timer=null;}}
function next(delta){idx=wrap(idx+delta);render();}
function render(){
 const s=all[idx];
 card.href='sermon-detail.html?sermon='+encodeURIComponent(s.order);
 const final=s.manuscriptFinalized===true&&typeof s.manuscriptHtml==='string'&&s.manuscriptHtml.trim().length>0;
 card.setAttribute('aria-label','설교 '+s.order+'회: '+s.title+(final?' · 원고확정':' · 설교 개요'));

 card.innerHTML='<div class="sermon-card-left">'
   +'<span class="sermon-single-number">SERMON '+String(s.order).padStart(2,'0')+'</span>'
   +(final?'<span class="sermon-final-badge">원고확정</span>':s.draft===true?'<span class="sermon-draft-badge">초안 · 검토 전</span>':'')
   +'<h3>'+safe(s.title)+'</h3>'
   +'<span class="sermon-card-open" aria-hidden="true">'+(final?'원고보기':'설교 개요 보기')+'</span>'
   +'</div><div class="sermon-card-right">'
   +'<section class="sermon-card-panel">'
   +'<p class="sermon-single-question">'+safe(s.question||'')+'</p></section>'
   +'<section class="sermon-card-panel"><h4 class="sermon-panel-title">주제문</h4>'
   +'<p class="sermon-single-thesis">'+safe(s.mainStatement||'')+'</p></section>'
   +'</div>';
}
function interact(){stop();}
board.addEventListener('pointerdown',interact,{passive:true});
board.addEventListener('touchstart',interact,{passive:true});
board.addEventListener('focusin',interact);
document.getElementById('sermonLeft').addEventListener('click',()=>{stop();next(-1)});
document.getElementById('sermonRight').addEventListener('click',()=>{stop();next(1)});
let sx=null,swiped=false;
card.addEventListener('touchstart',e=>{stop();sx=e.changedTouches[0].clientX;swiped=false},{passive:true});
card.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>42){swiped=true;next(dx<0?1:-1)}},{passive:true});
card.addEventListener('click',e=>{if(swiped){e.preventDefault();swiped=false;}else stop()});
board.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){stop();next(e.key==='ArrowLeft'?-1:1);e.preventDefault()}});
render();
if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){timer=setInterval(()=>{if(!paused)next(1)},5000)}
})();
