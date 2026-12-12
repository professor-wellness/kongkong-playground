/* 반응형 마스코트 '콩콩이' — 대기(idle), 동작 중(active), 성공(cheer), 격려(encourage)
   기본은 가벼운 인라인 SVG + CSS 애니메이션이다.
   Lottie나 Rive로 바꾸고 싶으면 Mascot.use(adapter)로 갈아 끼운다.
     adapter = { mount(el) {...}, play(state) {...}, destroy() {...} }
   피드백 모듈(FB)이 보내는 'kk:fb' 이벤트(hit·star·clear·miss)를 듣고 바로 반응한다. */
(function () {
  'use strict';
  const STATES = ['idle', 'active', 'cheer', 'encourage'];
  const WORDS = { cheer: ['최고야!', '잘했어!', '멋져!', '우와!'], encourage: ['할 수 있어!', '천천히 다시!', '거의 다 왔어!'] };
  /* 콩콩이: 새싹이 난 초록 콩. 창작 캐릭터 */
  const SVG = `<svg class="bean-svg" viewBox="0 0 120 150" aria-hidden="true">
    <defs><radialGradient id="kkG" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#7ff0b0"/><stop offset=".55" stop-color="#34cf7f"/><stop offset="1" stop-color="#1c9a58"/></radialGradient></defs>
    <ellipse cx="60" cy="144" rx="34" ry="5" fill="rgba(43,37,96,.18)"/>
    <g class="kk-body">
      <g class="kk-leaf"><path d="M60,30 q-2,-12 4,-20" stroke="#1c9a58" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M63,13 q14,-14 28,-6 q-12,14 -28,6z" fill="#5fe39a"/><path d="M62,15 q-16,-12 -26,-2 q12,10 26,2z" fill="#3fcf83"/></g>
      <ellipse cx="44" cy="136" rx="11" ry="7" fill="#1c9a58"/><ellipse cx="76" cy="136" rx="11" ry="7" fill="#1c9a58"/>
      <g class="kk-arm l"><ellipse cx="17" cy="88" rx="9" ry="15" fill="#2bbf72" transform="rotate(20 17 88)"/></g>
      <g class="kk-arm r"><ellipse cx="103" cy="88" rx="9" ry="15" fill="#2bbf72" transform="rotate(-20 103 88)"/></g>
      <path d="M60,28 C92,28 104,52 102,82 C100,116 84,134 60,134 C36,134 18,116 18,84 C16,52 28,28 60,28Z" fill="url(#kkG)"/>
      <ellipse cx="42" cy="50" rx="12" ry="7" fill="#fff" opacity=".45" transform="rotate(-30 42 50)"/>
      <ellipse cx="36" cy="92" rx="8" ry="5" fill="#ff8fb0" opacity=".75"/><ellipse cx="84" cy="92" rx="8" ry="5" fill="#ff8fb0" opacity=".75"/>
      <g class="kk-eyes"><g class="kk-lid"><ellipse cx="46" cy="77" rx="7.5" ry="9" fill="#fff"/><circle cx="47" cy="79" r="5" fill="#2b2560"/><circle cx="49" cy="76" r="1.8" fill="#fff"/></g><g class="kk-lid"><ellipse cx="74" cy="77" rx="7.5" ry="9" fill="#fff"/><circle cx="75" cy="79" r="5" fill="#2b2560"/><circle cx="77" cy="76" r="1.8" fill="#fff"/></g></g>
      <g class="kk-happy"><path d="M39,79 q7,-9 14,0 M67,79 q7,-9 14,0" stroke="#2b2560" stroke-width="4" fill="none" stroke-linecap="round"/></g>
      <path class="kk-mouth" d="M52,94 q8,8 16,0" stroke="#2b2560" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="kk-open" d="M50,92 q10,16 20,0z" fill="#ff5c8a" stroke="#2b2560" stroke-width="3" stroke-linejoin="round"/>
    </g>
    <g class="kk-spark"><path d="M12,34 l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3z" fill="#ffc531"/><path d="M106,22 l2.5,6 6,2.5 -6,2.5 -2.5,6 -2.5,-6 -6,-2.5 6,-2.5z" fill="#ffc531"/></g>
  </svg>`;

  /* 그라디언트 id가 겹치면 숨은 화면의 것을 가리켜 몸이 안 보이므로 그릴 때마다 새 id를 쓴다 */
  let gid = 0;
  const uniq = () => { const id = 'kkG' + (++gid); return SVG.replace(/kkG/g, id); };

  /* 기본 어댑터: SVG에 상태 클래스를 붙인다 */
  const svgAdapter = {
    mount(el) { el.querySelector('.kk-stage').innerHTML = uniq(); },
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

  /* 첫 화면·결과 화면처럼 따로 놓는 콩콩이 */
  function paint(host, state = 'idle') { if (!host) return; if (!host.firstChild) host.innerHTML = uniq(); STATES.forEach(s => host.classList.toggle('kk-' + s, s === state)); }
  window.Mascot = { mount, set, show, use, bubble, paint, SVG, get state() { return cur; }, STATES };
})();
