/* 부흥 프로젝트 제1~8회: 한국어 Jinho 음성을 기본 TTS로 통일합니다.
 * 구 설교 본문, 기존 낭독 기능 및 사용자가 직접 선택한 음성은 유지합니다.
 * 다른 회차(제9회 포함)에는 적용되지 않습니다.
 */
(function () {
  'use strict';
  if (!/sermon-detail(?:\.html)?\/?$/.test(location.pathname)) return;
  const sermon = Number(new URLSearchParams(location.search).get('sermon')) || 1;
  if (!(sermon >= 1 && sermon <= 8)) return;
  const synth = window.speechSynthesis;
  if (!synth || !('SpeechSynthesisUtterance' in window)) return;
  const isJinho = name => /(?:^|[^a-z])jinho(?:[^a-z]|$)|진호/i.test(String(name || ''));
  const isKorean = voice => /^ko(?:[-_]|$)/i.test(voice.lang || '') || isJinho(voice.name);
  function findJinho() {
    return synth.getVoices().find(v => isKorean(v) && isJinho(v.name)) || null;
  }

  // 제1~6회는 원고별 음성 선정 로직이 각각 달라 마지막 speak 시점에
  // 실제 Jinho를 우선 지정합니다. 기본 음성이 없는 기기는 원래 기능으로 되돌립니다.
  // 제7~8회에서 목소리를 직접 바꾼 경우에는 그 선택을 존중합니다.
  const originalSpeak = synth.speak.bind(synth);
  const manualVoice = { chosen: false };
  const wrappedSpeak = function (utterance) {
    try {
      if (utterance && /^ko(?:[-_]|$)/i.test(utterance.lang || 'ko-KR') && !manualVoice.chosen) {
        const jinho = findJinho();
        if (jinho) utterance.voice = jinho;
      }
    } catch (e) {
      // 브라우저 내장 음성 객체에 대한 쓰기가 거부되어도 기존 낭독을 막지 않습니다.
    }
    return originalSpeak(utterance);
  };
  try {
    synth.speak = wrappedSpeak;
    if (synth.speak !== wrappedSpeak) {
      Object.defineProperty(synth, 'speak', {configurable:true, writable:true, value:wrappedSpeak});
    }
  } catch (e) {
    // 브라우저가 내장 API의 재정의를 금지할 경우에는 기존 낭독을 보존합니다.
  }

  function relevantSelect(el) {
    return el && el.tagName === 'SELECT' &&
      (/한국어 음성 선택/.test(el.getAttribute('aria-label') || '') ||
       (/sermon0[78]-sync/.test(el.closest('[class]')?.className || '') &&
        /음성/.test(el.parentElement?.textContent || '')));
  }
  // 음성 목록이 비동기적으로 나타나는 7·8회에서는 메뉴 표시도 Jinho로 통일합니다.
  function setDefaultVoice() {
    if (sermon < 7) return;
    if (!findJinho()) return;
    document.querySelectorAll('select').forEach(select => {
      if (!relevantSelect(select) || select.dataset.jinhoManual === '1') return;
      const options = Array.from(select.options);
      const matching = options.find(o => isJinho(o.textContent));
      if (matching && select.value !== matching.value) select.value = matching.value;
    });
  }
  // 사용자가 음성 선택 메뉴를 직접 조작하면 자동 설정을 중단합니다.
  document.addEventListener('change', e => {
    if (!e.isTrusted || !relevantSelect(e.target)) return;
    e.target.dataset.jinhoManual = '1';
    manualVoice.chosen = e.target.value !== '' && !isJinho(e.target.options[e.target.selectedIndex]?.textContent);
  }, true);
  function init() {
    setDefaultVoice();
    const root = document.getElementById('sermonDocument');
    if (!root) return;
    const observer = new MutationObserver(setDefaultVoice);
    observer.observe(root, {childList:true, subtree:true});
    // 기존 7·8회 음성 UI가 비동기 로딩될 때 새 음성 목록을 반영합니다.
    if (synth.addEventListener) synth.addEventListener('voiceschanged',setDefaultVoice);
    window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
