/* 반응형 마스코트 '콩콩이' — 대기(idle), 동작 중(active), 성공(cheer), 격려(encourage)
   기본은 가벼운 인라인 SVG + CSS 애니메이션이다.
   Lottie나 Rive로 바꾸고 싶으면 Mascot.use(adapter)로 갈아 끼운다.
     adapter = { mount(el) {...}, play(state) {...}, destroy() {...} }
   피드백 모듈(FB)이 보내는 'kk:fb' 이벤트(hit·star·clear·miss)를 듣고 바로 반응한다. */
(function () {
  'use strict';
  const STATES = ['idle', 'active', 'cheer', 'encourage'];
  const WORDS = { cheer: ['최고야!', '잘했어!', '멋져!', '우와!'], encourage: ['할 수 있어!', '천천히 다시!', '거의 다 왔어!'] };
  const SVG = `<svg viewBox="0 0 120 140" aria-hidden="true">
    <g class="kk-body">
      <g class="kk-ear l"><ellipse cx="44" cy="28" rx="10" ry="26" fill="#fffdf5" stroke="#23395b" stroke-width="4"/><ellipse cx="44" cy="30" rx="4.5" ry="17" fill="#ffb3c6"/></g>
      <g class="kk-ear r"><ellipse cx="76" cy="28" rx="10" ry="26" fill="#fffdf5" stroke="#23395b" stroke-width="4"/><ellipse cx="76" cy="30" rx="4.5" ry="17" fill="#ffb3c6"/></g>
      <ellipse cx="60" cy="108" rx="30" ry="26" fill="#fffdf5" stroke="#23395b" stroke-width="4"/>
      <g class="kk-arm l"><ellipse cx="30" cy="100" rx="9" ry="15" fill="#fffdf5" stroke="#23395b" stroke-width="4"/></g>
      <g class="kk-arm r"><ellipse cx="90" cy="100" rx="9" ry="15" fill="#fffdf5" stroke="#23395b" stroke-width="4"/></g>
      <circle cx="60" cy="66" r="30" fill="#fffdf5" stroke="#23395b" stroke-width="4"/>
      <ellipse cx="44" cy="74" rx="6" ry="4" fill="#ffb3c6" opacity=".8"/><ellipse cx="76" cy="74" rx="6" ry="4" fill="#ffb3c6" opacity=".8"/>
      <g class="kk-eyes"><circle cx="50" cy="62" r="4.2" fill="#23395b"/><circle cx="70" cy="62" r="4.2" fill="#23395b"/></g>
      <g class="kk-happy"><path d="M45,63 q5,-6 10,0 M65,63 q5,-6 10,0" stroke="#23395b" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
      <path class="kk-mouth" d="M53,74 q7,7 14,0" stroke="#23395b" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <ellipse class="kk-open" cx="60" cy="76" rx="7" ry="6" fill="#ff6b8a" stroke="#23395b" stroke-width="3"/>
    </g>
    <g class="kk-spark"><path d="M14,30 l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3z" fill="#ffcf3f"/><path d="M104,20 l2.5,6 6,2.5 -6,2.5 -2.5,6 -2.5,-6 -6,-2.5 6,-2.5z" fill="#ffcf3f"/></g>
  </svg>`;

  /* 기본 어댑터: SVG에 상태 클래스를 붙인다 */
  const svgAdapter = {
    mount(el) { el.querySelector('.kk-stage').innerHTML = SVG; },
    play(state, el) { STATES.forEach(s => el.classList.toggle('kk-' + s, s === state)); },
    destroy() {}
  };

  let el = null, adapter = svgAdapter, base = 'idle', cur = 'idle', timer = 0;
  function mount(parent) {
    parent = parent || document.getElementById('play') || document.body;
    if (el && el.parentNode === parent) return el;
    if (!el) {
      el = document.createElement('div'); el.id = 'mascot'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="kk-stage"></div><b class="kk-bubble"></b>';
      adapter.mount(el);
    }
    parent.appendChild(el); adapter.play(cur, el);
    return el;
  }
  function bubble(text) {
    if (!el) return;
    const b = el.querySelector('.kk-bubble');
    if (!text) { b.classList.remove('show'); return; }
    b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  /* 상태 바꾸기. cheer와 encourage는 잠깐 보였다가 기본 상태(base)로 돌아간다 */
  function set(state, opt = {}) {
    if (!STATES.includes(state)) return;
    mount();
    if (state === 'idle' || state === 'active') { if (state === base && state === cur) return; base = state; if (cur === 'cheer' || cur === 'encourage') return; }
    clearTimeout(timer);
    cur = state; adapter.play(state, el);
    if (state === 'cheer' || state === 'encourage') {
      bubble(opt.text === undefined ? pick(WORDS[state]) : opt.text);
      timer = setTimeout(() => { cur = base; adapter.play(base, el); bubble(''); }, opt.ms || (state === 'cheer' ? 1100 : 1800));
    } else bubble(opt.text || '');
  }
  function show(on) { if (el) el.hidden = !on; }
  function use(a) { if (el) { adapter.destroy(el); el.querySelector('.kk-stage').innerHTML = ''; } adapter = a || svgAdapter; if (el) { adapter.mount(el); adapter.play(cur, el); } }

  /* 피드백 모듈과 연결: 성공하면 바로 환호, 실수하면 격려 */
  let lastEnc = 0;
  window.addEventListener('kk:fb', e => {
    if (!el || el.hidden) return;
    const k = e.detail && e.detail.kind;
    if (k === 'hit') set('cheer', { ms: 700, text: '' });
    else if (k === 'star') set('cheer');
    else if (k === 'clear') set('cheer', { ms: 2500, text: '최고야!' });
    else if (k === 'miss') { const now = performance.now(); if (now - lastEnc > 2500) { lastEnc = now; set('encourage'); } }
  });

  window.Mascot = { mount, set, show, use, bubble, get state() { return cur; }, STATES };
})();
