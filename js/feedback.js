/* 콩콩 놀이터 피드백("Juice") 모듈
   - 효과음: ZzFX(vendor/zzfx.micro.js)로 코드에서 바로 만든다. 프리셋 5종 + 콤보
   - 보상 연출: canvas-confetti(vendor/confetti.browser.js)로 별·하트·색종이
   - 모바일 오디오: 첫 터치/클릭에서 AudioContext를 깨우고, 음소거 상태를 기억한다
   이 파일은 zzfx·confetti보다 먼저 불러온다(아래 AudioContext 보정 때문). */
(function () {
  'use strict';
  /* 오래된 iOS Safari는 webkitAudioContext만 있다. ZzFX가 불러올 때 new AudioContext를 하므로 미리 맞춰 둔다 */
  if (!window.AudioContext && window.webkitAudioContext) window.AudioContext = window.webkitAudioContext;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 ||
    !!(navigator.connection && navigator.connection.saveData);
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ctx = null, unlocked = false, muted = store.get('kk-mute') === 'on';

  /* 앱 전체가 함께 쓰는 AudioContext 하나. ZzFX가 만든 것이 있으면 그것을 쓴다 */
  function getCtx() {
    if (ctx) return ctx;
    try { if (typeof zzfxX !== 'undefined' && zzfxX) ctx = zzfxX; } catch (e) {}
    if (!ctx && window.AudioContext) { try { ctx = new AudioContext(); } catch (e) {} }
    try { if (ctx && typeof zzfxX !== 'undefined') zzfxX = ctx; } catch (e) {}
    if (ctx && muted) ctx.suspend().catch(() => {});
    return ctx;
  }

  /* 첫 터치에서 잠금 해제: resume + 아주 짧은 무음 재생(iOS는 사용자 동작 안에서 소리를 한 번 내야 열린다) */
  function unlock() {
    const c = getCtx();
    if (!c) return;
    if (!muted && c.state !== 'running') c.resume().catch(() => {});
    if (!unlocked) {
      try {
        const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
        s.buffer = b; s.connect(c.destination); s.start(0);
      } catch (e) {}
      /* iOS 음성 합성도 첫 동작 안에서 한 번 깨워 둔다 */
      try { if (/iP(hone|ad|od)/.test(navigator.userAgent) && window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch (e) {}
      unlocked = true;
    }
    if (c.state === 'running' || muted) ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(t => document.removeEventListener(t, unlock, true));
  }
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(t => document.addEventListener(t, unlock, { capture: true, passive: true }));
  /* 전화·다른 앱 때문에 멈췄다가 돌아오면 다시 깨운다 */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx && !muted && ctx.state !== 'running') ctx.resume().catch(() => {});
  });

  function play(params) {
    if (muted) return;
    const c = getCtx();
    if (!c || typeof zzfx !== 'function') return;
    if (c.state !== 'running') c.resume().catch(() => {});
    try { zzfx(...params); } catch (e) {}
  }

  /* ---- 효과음 프리셋 (ZzFX 매개변수 순서:
     volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide,
     pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo) ---- */
  const SND = {
    /* 버튼 터치: 짧게 아래로 미끄러지는 팝 */
    tap: () => play([.7, .03, 620, 0, .01, .06, 0, 1.6, -38, 0, 0, 0, 0, 0, 0, 0, 0, .7, .02]),
    /* 동작 성공·별: 맑은 사인 톤이 한 옥타브 위로 뛰어오른다 */
    success: (f = 784) => play([.8, .02, f, .005, .05, .22, 0, 1.2, 0, 0, f, .05, 0, 0, 0, 0, .04, .8, .02]),
    /* 카운트다운 틱: 짧고 둥근 우드블록. 마지막(시작)은 한 단계 높고 길게 */
    tick: last => play(last ? [.9, 0, 1046, 0, .02, .12, 1, 2.2, -12, 0, 0, 0, 0, .05, 0, 0, 0, .6, .03]
      : [.8, 0, 760, 0, .005, .05, 1, 2.6, -24, 0, 0, 0, 0, .08, 0, 0, 0, .5, .02]),
    /* 미션 클리어: 도·미·솔·높은 도로 올라가는 짧은 팡파레 */
    clear: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() =>
      play([.8, 0, f, .01, i === 3 ? .22 : .06, i === 3 ? .4 : .12, 1, 1.6, 0, 0, 0, 0, 0, 0, i === 3 ? 4 : 0, 0, .06, .8, .02, i === 3 ? .12 : 0]), i * 120))
  };
  /* 콤보: 장음계로 한 칸씩 올라간다(최대 두 옥타브) */
  const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24];
  const combo = { n: 0, t: 0 };
  const COMBO_GAP = 1800;
  function comboSound(n) {
    const f = 523 * Math.pow(2, SCALE[Math.min(n - 1, SCALE.length - 1)] / 12);
    play([.8, .02, f, .005, .04, .18, 0, 1.3, 0, 0, f * .5, .04, 0, 0, 0, 0, .03, .8, .02]);
  }

  /* ---- 콤보 알림 말풍선 ---- */
  let pill = null, pillTimer = 0;
  function showCombo(n) {
    if (!pill) {
      pill = document.createElement('div'); pill.id = 'comboPill'; pill.setAttribute('aria-live', 'polite');
      document.body.appendChild(pill);
    }
    pill.textContent = '🔥 ' + n + ' 콤보!';
    pill.classList.remove('show'); void pill.offsetWidth; pill.classList.add('show');
    clearTimeout(pillTimer); pillTimer = setTimeout(() => pill.classList.remove('show'), 900);
  }

  /* ---- 색종이 폭죽 ---- */
  let fire = null, heart = null, lastFire = 0;
  function cannon() {
    if (fire !== null) return fire;
    if (typeof confetti !== 'function' || reduceMotion) return (fire = false);
    const cv = document.createElement('canvas'); cv.id = 'confettiLayer'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    fire = confetti.create(cv, { resize: true, useWorker: true, disableForReducedMotion: true });
    try { heart = confetti.shapeFromPath({ path: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.6 1.2 4.6 2.8l1 1.6 1-1.6C14 6.2 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z' }); } catch (e) { heart = null; }
    return fire;
  }
  const COLORS = ['#ff6b8a', '#ffcf3f', '#47c46b', '#4dabf7', '#9775fa', '#ff9a3c'];
  /* size: 'small'은 동작 하나 성공, 'big'은 게임·체조 끝 */
  function party(size = 'small', x = .5, y = .45) {
    const f = cannon(); if (!f) return;
    const now = performance.now();
    if (size === 'small' && now - lastFire < 500) return; /* 너무 잦으면 건너뛴다 */
    lastFire = now;
    const k = lowEnd ? .5 : 1, ticks = lowEnd ? 110 : 170;
    const shapes = heart ? ['star', heart] : ['star'];
    const base = { origin: { x, y }, colors: COLORS, ticks, disableForReducedMotion: true, zIndex: 60 };
    if (size === 'big') {
      f({ ...base, particleCount: Math.round(70 * k), spread: 100, startVelocity: 42, scalar: 1.1 });
      setTimeout(() => f({ ...base, particleCount: Math.round(26 * k), spread: 70, startVelocity: 34, shapes, scalar: 1.5, origin: { x: .2, y: .6 }, angle: 60 }), 180);
      setTimeout(() => f({ ...base, particleCount: Math.round(26 * k), spread: 70, startVelocity: 34, shapes, scalar: 1.5, origin: { x: .8, y: .6 }, angle: 120 }), 320);
    } else {
      f({ ...base, particleCount: Math.round(28 * k), spread: 70, startVelocity: 30, gravity: 1.1 });
      f({ ...base, particleCount: Math.round(10 * k), spread: 60, startVelocity: 26, shapes, scalar: 1.4 });
    }
  }

  /* ---- 음소거 버튼 ---- */
  function setMuted(m) {
    muted = !!m; store.set('kk-mute', muted ? 'on' : 'off');
    const c = getCtx();
    if (c) { if (muted) c.suspend().catch(() => {}); else c.resume().catch(() => {}); }
    if (muted) { try { speechSynthesis.cancel(); } catch (e) {} }
    const b = document.getElementById('muteBtn');
    if (b) { b.setAttribute('aria-pressed', String(muted)); b.innerHTML = '<img src="img/e/' + (muted ? 'mute' : 'speaker') + '.webp" alt="">'; b.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기'); }
  }
  function mountMute() {
    if (document.getElementById('muteBtn')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'muteBtn';
    b.addEventListener('click', () => { setMuted(!muted); if (!muted) SND.tap(); });
    document.body.appendChild(b);
    setMuted(muted);
  }

  /* 모든 버튼 터치에 팝 소리(음소거 버튼은 따로 처리) */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('button, [role="button"], .book, .tile, .routine');
    if (b && !b.disabled && b.id !== 'muteBtn') SND.tap();
  }, { capture: true, passive: true });

  const init = () => { mountMute(); voiceUI(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* ---- 응원 목소리(브라우저 내장 한국어 TTS) ----
     글을 아직 못 읽는 아이를 위해 짧은 응원을 들려준다. 음소거면 말하지 않고, 다른 안내 음성이 나오는 중이면 끼어들지 않는다 */
  let voiceOn = store.get('kk-cheer') !== 'off', lastCheer = 0, koVoice;
  const CHEER = {
    hit: ['잘했어요!', '좋아요!', '최고!'], combo: ['우와, 콤보!', '계속 가요!', '대단해요!'], star: ['해냈어요!', '멋져요!', '짝짝짝!'],
    miss: { default: ['괜찮아요, 한 번 더!', '다시 해 봐요!'], hop: ['한 번 더 점프!'], balloon: ['풍선을 콕!', '손을 쫙 펴요!'], step: ['화살표를 콩!'], race: ['별을 잡아요!'], hoop: ['한 번 더 던져요!'], trace: ['자세를 맞춰요!'], balance: ['한 발로 버텨요!'] }
  };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  function gameNow() { try { return typeof G !== 'undefined' && G ? G.game : ''; } catch (e) { return ''; } }
  function talk(text, force) {
    if (!voiceOn || muted || !window.speechSynthesis || !text) return false;
    if (!force && speechSynthesis.speaking) return false;
    try {
      if (force) speechSynthesis.cancel();
      if (koVoice === undefined) { const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang)); koVoice = vs[0] || null; }
      const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; if (koVoice) u.voice = koVoice; u.rate = 1.12; u.pitch = 1.35;
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  function cheer(kind, n = 0) {
    const game = gameNow(), now = performance.now();
    if (game === 'move') return; /* 아침 체조는 숫자를 세는 목소리가 따로 있다 */
    if (now - lastCheer < 2600) return;
    let text = '';
    if (kind === 'hit') { if (n === 3 || n === 6 || n % 10 === 0) text = pickOne(CHEER.combo); else if (n === 1 && Math.random() < .35) text = pickOne(CHEER.hit); }
    else if (kind === 'star') text = pickOne(CHEER.star);
    else if (kind === 'miss') text = pickOne(CHEER.miss[game] || CHEER.miss.default);
    if (text && talk(text)) lastCheer = now;
  }
  function voiceUI() { document.querySelectorAll('[data-set="cheer"]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.val === 'on') === voiceOn))); }
  function setVoice(on) { voiceOn = !!on; store.set('kk-cheer', voiceOn ? 'on' : 'off'); voiceUI(); if (voiceOn) talk('응원할게요!', true); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-set="cheer"]'); if (b) setVoice(b.dataset.val === 'on'); });
  /* 글을 못 읽는 아이를 위해: 큰 카드를 누르면 이름을 읽어 준다 */
  function labelOf(el) {
    if (el.dataset.say) return el.dataset.say;
    const b = el.querySelector('b'); if (b) return b.textContent;
    let t = ''; el.childNodes.forEach(n => { if (n.nodeType === 3) t += n.textContent; });
    return t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim();
  }
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('.portal, .tile, .routine, .book');
    if (el && !el.disabled) talk(labelOf(el), true);
  }, { capture: true, passive: true });

  /* 마스코트 같은 다른 화면 요소가 반응할 수 있게 이벤트로 알린다 */
  const emit = kind => { try { window.dispatchEvent(new CustomEvent('kk:fb', { detail: { kind } })); } catch (e) {} };
  /* 실수: 짧게 내려가는 부드러운 소리(혼내는 느낌이 나지 않게 작고 둥글게) */
  const missSnd = () => play([.5, 0, 330, .01, .04, .14, 0, 1.4, -10, 0, 0, 0, 0, 0, 0, 0, 0, .7, .03]);

  window.FB = {
    ctx: getCtx,
    get muted() { return muted; },
    setMuted,
    tap: SND.tap,
    tick: SND.tick,
    /* 동작 인식 성공(점수 +1). 연달아 성공하면 콤보 소리와 말풍선 */
    hit() {
      /* 둘이 겨루기(화면 반반)에서는 두 사람 점수가 섞이므로 콤보를 세지 않는다 */
      let split = false; try { split = typeof SUB !== 'undefined' && !!SUB; } catch (e) {}
      if (split) { SND.success(); emit('hit'); return 0; }
      const now = performance.now();
      combo.n = now - combo.t < COMBO_GAP ? combo.n + 1 : 1; combo.t = now;
      if (combo.n >= 3) { comboSound(combo.n - 2); if (combo.n % 5 === 0 || combo.n === 3) showCombo(combo.n); }
      else SND.success();
      emit('hit'); cheer('hit', combo.n);
      return combo.n;
    },
    resetCombo() { combo.n = 0; combo.t = 0; },
    /* 목표 하나 달성(자세 성공, 체조 동작 하나 완료 등): 별 소리 + 작은 폭죽. x, y는 화면 비율(0~1) */
    star(x = .5, y = .45) { SND.success(988); party('small', x, y); emit('star'); cheer('star'); },
    /* 게임·체조 끝 */
    clear() { SND.clear(); party('big'); emit('clear'); },
    /* 실수(틀린 손, 놓친 공 등): 부드러운 소리 + 마스코트 격려 */
    miss() { combo.n = 0; missSnd(); emit('miss'); cheer('miss'); },
    setVoice, get voice() { return voiceOn; }, talk,
    party,
    lowEnd
  };
})();
