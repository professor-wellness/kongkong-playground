/* 콩콩 놀이터 모션 인식 안정화 모듈
   - 1-Euro 필터로 관절 떨림을 줄이고, 빠른 움직임에는 지연을 줄인다
   - 포즈 추론은 15~20fps로 스로틀하고, 렌더(60fps)에는 추론 사이를 선형 보간한 좌표를 준다
   - 몸이 화면에 너무 가깝거나 멀거나 벗어나면 아이콘 말풍선으로 안내한다
   모든 처리는 기기 안에서만 한다(영상과 좌표를 어디에도 보내지 않는다). */
const MOTION_CONFIG = {
  /* 1-Euro 필터. 좌표는 화면 비율(0~1) 단위
     minCutoff: 가만히 있을 때의 떨림 제거 정도(낮을수록 더 매끈, 더 느림)
     beta: 빠르게 움직일 때 지연을 줄이는 정도(높을수록 빠른 동작을 더 바로 따라감)
     dCutoff: 속도 추정에 쓰는 필터(보통 1) */
  filter: { minCutoff: 1.2, beta: 2.5, dCutoff: 1.0 },
  /* 추론 속도. 실제 간격은 max(1000/fps, 추론에 걸린 시간 × loadFactor)라서 느린 기기는 저절로 더 쉰다 */
  inferFps: 20, lowEndFps: 15, vsFps: 12, handsFps: 15, loadFactor: 1.6,
  /* 보간: 새 추론 결과에 이전 추론 간격의 몇 배 시간 동안 다가갈지. 작을수록 지연이 적고, 클수록 매끈 */
  lerpLead: 0.5,
  /* 인식이 잠깐 끊겨도 이 시간 동안은 마지막 자세를 유지한다(ms) */
  holdMs: 300,
  /* 위치 안내 기준. 좌표는 카메라 원본 기준(0~1) */
  guide: {
    minVis: 0.5,
    closeShoulder: 0.42,  /* 어깨너비가 화면 너비의 이 비율보다 크면 너무 가까움 */
    farShoulder: 0.09,    /* 이보다 작으면 너무 멂 */
    farHeight: 0.38,      /* 전신이 필요할 때 머리~발목 높이가 이보다 작으면 너무 멂 */
    offCenter: 0.27,      /* 몸 가운데가 화면 가운데에서 이만큼 넘게 벗어나면 안내 */
    edge: 0.03,           /* 필요한 관절이 화면 가장자리에 이만큼 붙으면 화면 밖으로 나가는 중 */
    showAfterMs: 600, hideAfterMs: 400, playShowAfterMs: 1200
  }
};

(function () {
  'use strict';
  const C = MOTION_CONFIG;
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;

  /* ---------- 1-Euro 필터 (Casiez, Roussel, Vogel 2012) ---------- */
  function smoothing(cutoff, dt) { const tau = 1 / (2 * Math.PI * cutoff); return 1 / (1 + tau / dt); }
  class OneEuroFilter {
    constructor(cfg = C.filter) { this.cfg = cfg; this.reset(); }
    reset() { this.x = null; this.dx = 0; this.t = null; }
    /* v: 값, t: 초 단위 시각 */
    filter(v, t) {
      if (this.t === null || this.x === null) { this.t = t; this.x = v; this.dx = 0; return v; }
      const dt = Math.max(1e-3, t - this.t); this.t = t;
      const d = (v - this.x) / dt;
      this.dx += smoothing(this.cfg.dCutoff, dt) * (d - this.dx);
      const cutoff = this.cfg.minCutoff + this.cfg.beta * Math.abs(this.dx);
      this.x += smoothing(cutoff, dt) * (v - this.x);
      return this.x;
    }
  }

  /* ---------- 포즈 트랙: 필터 → 보간 → 끊김 보정 ---------- */
  class PoseTrack {
    constructor(n = 33) {
      this.f = Array.from({ length: n }, () => [new OneEuroFilter(), new OneEuroFilter(), new OneEuroFilter()]);
      this.vis = new Float32Array(n);
      this.cur = null; this.from = null; this.at = 0; this.gap = 66; this.lastSeen = 0; this.shown = null; this.raw = null;
    }
    reset() { this.f.forEach(a => a.forEach(q => q.reset())); this.cur = this.from = this.shown = null; }
    /* 추론 결과 하나를 넣는다. lm이 없으면(사람이 안 보이면) 잠깐 유지했다가 지운다 */
    push(lm, now = performance.now()) {
      this.raw = lm || null;
      if (!lm) { if (now - this.lastSeen > C.holdMs) this.reset(); return; }
      if (this.cur && now - this.lastSeen > C.holdMs) this.reset();
      const t = now / 1000, out = new Array(lm.length);
      for (let i = 0; i < lm.length; i++) {
        const p = lm[i], fl = this.f[i];
        this.vis[i] = this.cur ? this.vis[i] * .4 + (p.visibility ?? 1) * .6 : (p.visibility ?? 1);
        out[i] = { x: fl[0].filter(p.x, t), y: fl[1].filter(p.y, t), z: fl[2].filter(p.z || 0, t), visibility: this.vis[i] };
      }
      if (this.cur) this.gap = Math.min(150, Math.max(16, now - this.at));
      this.from = this.shown || out; this.cur = out; this.at = now; this.lastSeen = now;
    }
    /* 렌더 시각의 좌표: 지금 화면에 보이는 자세에서 최신 추론 결과로 부드럽게 다가간다 */
    sample(now = performance.now()) {
      if (!this.cur) return null;
      if (now - this.lastSeen > C.holdMs) return null;
      const a = Math.max(0, Math.min(1, (now - this.at) / (this.gap * C.lerpLead)));
      if (a >= 1 || !this.from) return (this.shown = this.cur);
      const A = this.from, B = this.cur, out = new Array(B.length);
      for (let i = 0; i < B.length; i++) {
        const p = A[i] || B[i], q = B[i];
        out[i] = { x: p.x + (q.x - p.x) * a, y: p.y + (q.y - p.y) * a, z: p.z + (q.z - p.z) * a, visibility: q.visibility };
      }
      return (this.shown = out);
    }
  }

  /* ---------- 스로틀 추론 루프 ---------- */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
  const stats = { inferMs: 0, inferFps: 0, renderFps: 0 };
  /* alive(): 계속 돌지, step(): 추론 한 번(비동기). 추론이 끝나면 최소 한 번은 렌더에 양보한다 */
  async function loop(alive, step, fps) {
    let avg = 0, last = performance.now();
    while (alive()) {
      const t0 = performance.now();
      try { await step(); } catch (e) {}
      const took = performance.now() - t0;
      avg = avg ? avg * .8 + took * .2 : took;
      stats.inferMs = avg;
      const interval = Math.max(1000 / fps, avg * C.loadFactor);
      /* 기다린 뒤 렌더 한 번에 양보하므로, 그 몫(약 반 프레임)을 미리 빼 둔다 */
      const wait = interval - (performance.now() - t0) - 8;
      if (wait > 4) await sleep(wait);
      await nextFrame();
      const now = performance.now(); stats.inferFps = stats.inferFps * .8 + (1000 / (now - last)) * .2; last = now;
    }
  }
  function fps(kind) { return kind === 'vs' ? C.vsFps : kind === 'hands' ? C.handsFps : lowEnd ? C.lowEndFps : C.inferFps; }

  /* ---------- 위치 진단 ---------- */
  const NEED_JOINTS = { full: [0, 11, 12, 23, 24, 27, 28], upper: [0, 11, 12], waist: [0, 11, 12, 23, 24], side: [] };
  /* lm: 카메라 원본 좌표(거울 아님). need: full | upper | waist | side
     돌려주는 값: ok | none | close | far | left | right (left/right는 화면에서 아이가 움직일 방향) */
  function assess(lm, need = 'full') {
    const G = C.guide;
    if (!lm) return 'none';
    const v = i => (lm[i] && lm[i].visibility || 0) >= G.minVis;
    if (need === 'side') {
      const pick = [11, 13, 15, 23, 25, 27].map(i => [i, i + 1].sort((a, b) => (lm[b].visibility || 0) - (lm[a].visibility || 0))[0]);
      const seen = pick.filter(v);
      if (seen.length < 3) return 'none';
      const xs = seen.map(i => lm[i].x);
      if (Math.min(...xs) < G.edge || Math.max(...xs) > 1 - G.edge) return 'close';
      if (seen.length < 5) return 'close';
      if (Math.max(...xs) - Math.min(...xs) < 0.3) return 'far';
      return 'ok';
    }
    if (!v(11) && !v(12)) return 'none';
    const sw = Math.abs(lm[11].x - lm[12].x), cx = (lm[11].x + lm[12].x) / 2;
    const headCut = lm[0].y < G.edge || !v(0);
    if (sw > G.closeShoulder || headCut) return 'close';
    if (need === 'full') {
      const feet = v(27) && v(28) && Math.max(lm[27].y, lm[28].y) < 1 - G.edge * .5;
      if (!feet) return 'close';
      if (Math.max(lm[27].y, lm[28].y) - lm[0].y < G.farHeight) return 'far';
    } else if (need === 'waist') {
      if (!(v(23) && v(24))) return 'close';
    }
    if (sw < G.farShoulder) return 'far';
    const sx = 1 - cx; /* 화면은 거울이므로 */
    if (sx < 0.5 - G.offCenter) return 'right';
    if (sx > 0.5 + G.offCenter) return 'left';
    const edgeHit = NEED_JOINTS[need].some(i => v(i) && (lm[i].x < G.edge || lm[i].x > 1 - G.edge));
    if (edgeHit) return sx < 0.5 ? 'right' : 'left';
    return 'ok';
  }

  /* ---------- 아이콘 말풍선 ---------- */
  const LOOK = {
    none: { pic: '<img class="mg-img mg-big" src="img/e/hand.webp" alt="">', word: '앞에 서요!', speak: '화면 앞에 서 주세요' },
    close: { pic: '<img class="mg-img" src="img/e/camera.webp" alt=""><img class="mg-img mg-feet mg-away" src="img/e/feet.webp" alt="">', word: '한 걸음 뒤로!', speak: '한 걸음 뒤로 가요' },
    far: { pic: '<img class="mg-img" src="img/e/camera.webp" alt=""><img class="mg-img mg-feet mg-near" src="img/e/feet.webp" alt="">', word: '한 걸음 앞으로!', speak: '한 걸음 앞으로 와요' },
    left: { pic: '<span class="mg-arrow mg-l">◀</span><img class="mg-img mg-big" src="img/e/child.webp" alt="">', word: '가운데로 와요!', speak: '가운데로 와요' },
    right: { pic: '<img class="mg-img mg-big" src="img/e/child.webp" alt=""><span class="mg-arrow mg-r">▶</span>', word: '가운데로 와요!', speak: '가운데로 와요' }
  };
  let el = null;
  function mount() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'moveGuide'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.hidden = true;
    el.innerHTML = '<span class="mg-who" aria-hidden="true">'+(window.Mascot?Mascot.SVG.replace(/kkG/g,'kkGg'):'')+'</span><span class="mg-pic" aria-hidden="true"></span><b class="mg-word"></b>';
    (document.getElementById('play') || document.body).appendChild(el);
    return el;
  }
  /* 상태가 일정 시간 이어질 때만 보이고 숨긴다(깜빡임 방지). speak(text)는 소리로 한 번 알려 줄 때 */
  function guide(g, lm, need, phase, speak) {
    const e = mount(), now = performance.now(), G = C.guide;
    const s = need ? assess(lm, need) : 'ok';
    const st = g._guide || (g._guide = { s: 'ok', since: now, shown: null });
    if (s !== st.s) { st.s = s; st.since = now; }
    const wait = s === 'ok' ? G.hideAfterMs : phase === 'play' ? G.playShowAfterMs : G.showAfterMs;
    if (now - st.since < wait) return st.shown;
    const want = s === 'ok' ? null : s;
    if (want !== st.shown) {
      st.shown = want;
      if (!want) { e.hidden = true; } else {
        const L = LOOK[want];
        e.querySelector('.mg-pic').innerHTML = L.pic; e.querySelector('.mg-word').textContent = L.word;
        e.dataset.kind = want; e.hidden = false;
        if (speak && phase !== 'play') speak(L.speak);
      }
    }
    return st.shown;
  }
  function hide(g) { if (el) el.hidden = true; if (g) g._guide = null; }

  /* 화면 구석 디버그 표시: 주소 뒤에 ?debug=1 */
  const debug = /[?&]debug=1/.test(location.search);
  let rl = 0;
  function tickRender(now) { if (rl) stats.renderFps = stats.renderFps * .9 + (1000 / Math.max(1, now - rl)) * .1; rl = now; return debug; }

  window.MOTION = { config: C, OneEuroFilter, PoseTrack, track: () => new PoseTrack(), loop, fps, assess, guide, hide, stats, tickRender, debug, lowEnd };
})();
