/* 콩콩 놀이터 동작 판정기(poseActions)
   - 동작마다 "얼마나 그 자세에 가까운지"를 숫자(metric) 하나로 잰다
   - 히스테리시스: 들어가는 기준(enter)과 풀리는 기준(exit)을 따로 두고, 최소 유지 시간이 지나야 바뀐다
   - 횟수 동작은 한 번 풀렸다가(exit 아래) 다시 들어가야 1회, 그리고 쿨다운 안에는 다시 세지 않는다
   - 민감도: easy(유아용 쉬움) / normal(보통). 화면의 '판정' 버튼으로 바꾸고 기기에 저장한다
   좌표는 MediaPipe 원본(0~1, 거울 아님). 모든 계산은 기기 안에서만 한다. */
const POSE_ACTIONS_CONFIG = {
  level: 'easy',
  /* 기준을 넘은 상태가 이만큼 이어져야 '들어감'으로 본다(ms). 한 프레임짜리 튐을 걸러낸다 */
  minHoldMs: { easy: 150, normal: 250 },
  /* 기준 아래로 내려간 상태가 이만큼 이어져야 '풀림'으로 본다(ms). 잠깐 흔들려도 끊기지 않는다 */
  releaseMs: { easy: 220, normal: 150 },
  /* 횟수 동작에서 한 번 센 뒤 다음 1회까지 최소 간격(ms). 같은 동작이 두 번 세지는 것을 막는다 */
  cooldownMs: { easy: 450, normal: 400 },
  /* 선 넘기에서 새 쪽에 이만큼 머물러야 1회(ms) */
  hopDwellMs: { easy: 100, normal: 140 },
  /* 동작별 기준. zero는 '전혀 안 함'일 때의 값(진행 게이지 0%), enter에서 100% */
  actions: {
    reach:    { unit: '몸통 길이 배', zero: 0,   easy: { enter: .55, exit: .35 }, normal: { enter: .85, exit: .6 } },   /* 기지개: 두 손목이 어깨보다 얼마나 위 */
    armsUp:   { unit: '몸통 길이 배', zero: -.2, easy: { enter: .25, exit: .1 },  normal: { enter: .45, exit: .25 } },  /* 만세: 두 손목이 어깨보다 얼마나 위 */
    leanL:    { unit: '도',          zero: 0,   easy: { enter: 8, exit: 4 },     normal: { enter: 13, exit: 8 }, needArms: { easy: false, normal: true } },
    leanR:    { unit: '도',          zero: 0,   easy: { enter: 8, exit: 4 },     normal: { enter: 13, exit: 8 }, needArms: { easy: false, normal: true } },
    squat:    { unit: '내려간 정도',  zero: 0,   easy: { enter: .3, exit: .14 },  normal: { enter: .44, exit: .18 } },  /* 1 - (무릎과 골반의 높이 차 ÷ 몸통) */
    jack:     { unit: '목표 대비',    zero: 0,   easy: { enter: 1, exit: .55 },   normal: { enter: 1, exit: .5 }, gap: { easy: 1.35, normal: 1.7 } },
    oneLeg:   { unit: '몸통 길이 배', zero: 0,   easy: { enter: .2, exit: .1 },   normal: { enter: .3, exit: .16 } },  /* 두 발목 높이 차 */
    jump:     { unit: '몸통 길이 배', zero: 0,   easy: { enter: .1, exit: .04 },  normal: { enter: .16, exit: .06 }, minHoldMs: 50, cooldownMs: 380 },
    bridge:   { unit: '도',          zero: 135, easy: { enter: 155, exit: 145 }, normal: { enter: 162, exit: 150 } }, /* 어깨-골반-무릎 각 */
    plank:    { unit: '도',          zero: 120, easy: { enter: 150, exit: 140 }, normal: { enter: 160, exit: 150 } }, /* 어깨-골반-발목 각(일자) */
    legRaise: { unit: '도',          zero: 10,  easy: { enter: 45, exit: 25 },   normal: { enter: 60, exit: 30 } },   /* 180 - 어깨-골반-발목 각 */
    fold:     { unit: '도',          zero: 40,  easy: { enter: 90, exit: 75 },   normal: { enter: 100, exit: 85 } }   /* 180 - 어깨-골반-무릎 각 */
  }
};

(function () {
  'use strict';
  const C = POSE_ACTIONS_CONFIG;
  try { const s = localStorage.getItem('kk-sens'); if (s === 'easy' || s === 'normal') C.level = s; } catch (e) {}
  const lv = () => C.level;
  const V = (lm, i, m = .4) => lm[i] && (lm[i].visibility ?? 1) > m;

  /* ---------- 기하 ---------- */
  function ang(lm, a, b, c, asp = 1) {
    const ax = (lm[a].x - lm[b].x) * asp, ay = lm[a].y - lm[b].y, cx = (lm[c].x - lm[b].x) * asp, cy = lm[c].y - lm[b].y;
    const d = Math.hypot(ax, ay) * Math.hypot(cx, cy) || 1e-6;
    return Math.acos(Math.max(-1, Math.min(1, (ax * cx + ay * cy) / d))) * 180 / Math.PI;
  }
  /* 몸통 길이: 골반이 안 보이면 어깨너비로 어림한다(좁은 방에서 상반신만 보일 때) */
  function torsoLen(lm, asp = 1) {
    if (V(lm, 23) && V(lm, 24)) return Math.hypot(((lm[11].x + lm[12].x) - (lm[23].x + lm[24].x)) / 2 * asp, ((lm[11].y + lm[12].y) - (lm[23].y + lm[24].y)) / 2) || .001;
    return Math.abs(lm[11].x - lm[12].x) * asp * 1.4 || .001;
  }
  function lean(lm, asp = 1) {
    if (!(V(lm, 23) && V(lm, 24))) return -Math.atan2(lm[11].y - lm[12].y, Math.abs(lm[11].x - lm[12].x) * asp) * 180 / Math.PI;
    const sx = 1 - (lm[11].x + lm[12].x) / 2, hx = 1 - (lm[23].x + lm[24].x) / 2, sy = (lm[11].y + lm[12].y) / 2, hy = (lm[23].y + lm[24].y) / 2;
    return Math.atan2((sx - hx) * asp, hy - sy) * 180 / Math.PI;
  }
  /* 한 팔이 어깨보다 얼마나 위(몸통 길이 단위). 손목이 잘렸으면 팔꿈치로 대신(팔꿈치는 손목보다 낮으니 0.5 더해 준다) */
  function armHeight(lm, s, e, w, T) {
    if (V(lm, w)) return (lm[s].y - lm[w].y) / T;
    if (V(lm, e)) return (lm[s].y - lm[e].y) / T + .5;
    return -1;
  }
  function side(lm) {
    const L = [11, 13, 15, 23, 25, 27], R = [12, 14, 16, 24, 26, 28], s = a => a.reduce((t, i) => t + (lm[i].visibility ?? 0), 0);
    const k = s(L) >= s(R) ? L : R; return { sh: k[0], el: k[1], wr: k[2], hip: k[3], kn: k[4], an: k[5] };
  }

  /* ---------- 동작별 값 ---------- */
  const METRIC = {
    reach: (lm, c) => { const T = torsoLen(lm, c.asp); return Math.min(armHeight(lm, 11, 13, 15, T), armHeight(lm, 12, 14, 16, T)); },
    armsUp: (lm, c) => METRIC.reach(lm, c),
    leanL: (lm, c) => { const d = -lean(lm, c.asp); return C.actions.leanL.needArms[lv()] && METRIC.armsUp(lm, c) < C.actions.armsUp[lv()].exit ? Math.min(d, 0) : d; },
    leanR: (lm, c) => { const d = lean(lm, c.asp); return C.actions.leanR.needArms[lv()] && METRIC.armsUp(lm, c) < C.actions.armsUp[lv()].exit ? Math.min(d, 0) : d; },
    squat: (lm, c) => 1 - (((lm[25].y + lm[26].y) - (lm[23].y + lm[24].y)) / 2) / torsoLen(lm, c.asp),
    jack: (lm, c) => {
      const a = C.actions, arms = METRIC.armsUp(lm, c) / a.armsUp[lv()].enter;
      const gap = Math.abs(lm[27].x - lm[28].x) / (Math.abs(lm[11].x - lm[12].x) || .05), g = a.jack.gap[lv()];
      return Math.min(arms, (gap - 1) / (g - 1));
    },
    oneLeg: (lm, c) => Math.abs(lm[27].y - lm[28].y) / torsoLen(lm, c.asp),
    /* 점프: 서 있을 때 골반 높이를 천천히 따라가는 기준선과 비교 */
    jump: (lm, c) => {
      const hy = (lm[23].y + lm[24].y) / 2, T = torsoLen(lm, c.asp), st = c.state;
      if (st.base == null) st.base = hy;
      const v = (st.base - hy) / T;
      if (v < C.actions.jump[lv()].exit) st.base += (hy - st.base) * .08;
      return v;
    },
    bridge: (lm, c) => { const S = side(lm); return ang(lm, S.hip, S.kn, S.an, c.asp) < 130 ? ang(lm, S.sh, S.hip, S.kn, c.asp) : 0; },
    plank: (lm, c) => {
      const S = side(lm), T = Math.hypot((lm[S.sh].x - lm[S.hip].x) * c.asp, lm[S.sh].y - lm[S.hip].y);
      const flat = Math.abs(lm[S.sh].y - lm[S.an].y) < Math.abs(lm[S.sh].x - lm[S.an].x) * c.asp * .7, arm = lm[S.el].y - lm[S.sh].y > T * .35;
      return flat && arm ? ang(lm, S.sh, S.hip, S.an, c.asp) : 0;
    },
    legRaise: (lm, c) => { const S = side(lm), lying = Math.abs(lm[S.sh].y - lm[S.hip].y) < Math.abs(lm[S.sh].x - lm[S.hip].x) * c.asp * .7; return lying ? 180 - ang(lm, S.sh, S.hip, S.an, c.asp) : 0; },
    fold: (lm, c) => { const S = side(lm); return ang(lm, S.hip, S.kn, S.an, c.asp) > 140 ? 180 - ang(lm, S.sh, S.hip, S.kn, c.asp) : 0; }
  };
  function th(name) { const a = C.actions[name]; return { ...a[lv()], zero: a.zero }; }
  function progress(name, v) { const t = th(name); return Math.max(0, Math.min(1, (v - t.zero) / (t.enter - t.zero))); }

  /* ---------- 히스테리시스 판정기 ---------- */
  class Detector {
    constructor(name) { this.name = name; this.state = {}; this.reset(); }
    reset() { this.on = false; this.pend = 0; this.rel = 0; this.value = 0; this.progress = 0; this.onSince = 0; this.count = 0; this.lastRep = -1e9; this.armed = true; }
    /* lm이 없으면(안 보이면) 풀림 쪽으로 간다 */
    update(lm, now, asp = 1) {
      const name = this.name, a = C.actions[name], t = th(name);
      const hold = a.minHoldMs ?? C.minHoldMs[lv()], rel = C.releaseMs[lv()], cool = a.cooldownMs ?? C.cooldownMs[lv()];
      const v = lm ? METRIC[name](lm, { asp, state: this.state }) : -1e9;
      this.value = v; this.progress = lm ? progress(name, v) : 0;
      let changed = false, rep = false;
      if (!this.on) {
        if (v >= t.enter) { this.pend = this.pend || now; if (now - this.pend >= hold) { this.on = true; this.onSince = now; this.pend = 0; changed = true; } }
        else this.pend = 0;
      } else {
        if (v < t.exit) { this.rel = this.rel || now; if (now - this.rel >= rel) { this.on = false; this.rel = 0; changed = true; this.armed = true; } }
        else this.rel = 0;
      }
      /* 횟수: 풀렸다가 다시 들어갈 때 + 쿨다운 지남 */
      if (changed && this.on && this.armed && now - this.lastRep >= cool) { this.count++; this.lastRep = now; this.armed = false; rep = true; }
      return { on: this.on, changed, rep, value: v, progress: this.progress };
    }
  }

  /* ---------- 목표 영역(타겟 존) 그리기 ---------- */
  /* map(p) → 화면 좌표 {x, y}. on: 지금 자세가 맞는지, p: 진행 0~1 */
  const ZONE = {
    reach(x, lm, map, p, on, asp, enter) {
      const T = torsoLen(lm, asp), sy = Math.min(lm[11].y, lm[12].y), ty = sy - enter * T;
      const a = map({ x: lm[11].x + (lm[11].x - lm[12].x) * .3, y: ty }), b = map({ x: lm[12].x - (lm[11].x - lm[12].x) * .3, y: ty }), s = map({ x: lm[11].x, y: sy });
      band(x, Math.min(a.x, b.x), a.y - 22, Math.abs(a.x - b.x), 44, p, on);
      star(x, a.x, a.y, on); star(x, b.x, b.y, on);
      [15, 16].forEach(i => { if (V(lm, i)) dot(x, map(lm[i]), on); });
      return s;
    },
    armsUp(x, lm, map, p, on, asp, enter) { return ZONE.reach(x, lm, map, p, on, asp, enter); },
    leanL(x, lm, map, p, on, asp, enter, dir = -1) {
      const hip = V(lm, 23) && V(lm, 24) ? { x: (lm[23].x + lm[24].x) / 2, y: (lm[23].y + lm[24].y) / 2 } : { x: (lm[11].x + lm[12].x) / 2, y: (lm[11].y + lm[12].y) / 2 + .2 };
      const sh = { x: (lm[11].x + lm[12].x) / 2, y: (lm[11].y + lm[12].y) / 2 };
      const h = map(hip), s = map(sh), len = Math.hypot(s.x - h.x, s.y - h.y) * 1.25, r = (enter + 4) * Math.PI / 180 * dir;
      const tx = h.x + Math.sin(r) * len, ty = h.y - Math.cos(r) * len;
      x.save(); x.lineCap = 'round';
      x.strokeStyle = on ? 'rgba(71,196,107,.85)' : 'rgba(255,253,245,.55)'; x.lineWidth = 26; x.setLineDash([2, 16]);
      x.beginPath(); x.moveTo(h.x, h.y); x.lineTo(tx, ty); x.stroke(); x.setLineDash([]);
      x.strokeStyle = on ? '#47c46b' : '#ffcf3f'; x.lineWidth = 8; x.beginPath(); x.moveTo(h.x, h.y); x.lineTo(s.x, s.y); x.stroke();
      x.restore(); star(x, tx, ty, on);
      return s;
    },
    leanR(x, lm, map, p, on, asp, enter) { return ZONE.leanL(x, lm, map, p, on, asp, enter, 1); },
    squat(x, lm, map, p, on, asp, enter) {
      const T = torsoLen(lm, asp), ky = (lm[25].y + lm[26].y) / 2, hipY = ky - (1 - enter) * T, w = Math.abs(lm[11].x - lm[12].x) * 1.8;
      const cx = (lm[23].x + lm[24].x) / 2, a = map({ x: cx + w, y: hipY }), b = map({ x: cx - w, y: hipY });
      band(x, Math.min(a.x, b.x), a.y - 14, Math.abs(a.x - b.x), 28, p, on);
      const hp = map({ x: cx, y: (lm[23].y + lm[24].y) / 2 });
      dot(x, hp, on); arrow(x, hp.x, hp.y + 18, a.y - 18, on);
      return hp;
    },
    jack(x, lm, map, p, on, asp) {
      const T = torsoLen(lm, asp), sw = Math.abs(lm[11].x - lm[12].x), cx = (lm[11].x + lm[12].x) / 2, sy = Math.min(lm[11].y, lm[12].y), fy = Math.max(lm[27].y, lm[28].y);
      [[cx + sw * 1.1, sy - T * .55], [cx - sw * 1.1, sy - T * .55], [cx + sw * 1.1, fy], [cx - sw * 1.1, fy]].forEach(([px, py]) => ring(x, map({ x: px, y: py }), on, p));
      return map({ x: cx, y: sy });
    },
    oneLeg(x, lm, map, p, on) {
      const low = lm[27].y > lm[28].y ? 27 : 28, kn = low === 27 ? 25 : 26;
      ring(x, map({ x: lm[kn].x, y: lm[kn].y }), on, p);
      return map(lm[kn]);
    },
    jump(x, lm, map, p, on, asp, enter, st) {
      if (st.base == null) return null;
      const T = torsoLen(lm, asp), cx = (lm[23].x + lm[24].x) / 2, w = Math.abs(lm[11].x - lm[12].x) * 1.6;
      const a = map({ x: cx + w, y: st.base - enter * T }), b = map({ x: cx - w, y: st.base - enter * T });
      band(x, Math.min(a.x, b.x), a.y - 10, Math.abs(a.x - b.x), 20, p, on);
      return a;
    }
  };
  function band(x, bx, by, bw, bh, p, on) {
    x.save();
    x.fillStyle = on ? 'rgba(71,196,107,.45)' : `rgba(255,207,63,${.18 + p * .35})`;
    x.strokeStyle = on ? '#47c46b' : 'rgba(255,253,245,.9)'; x.lineWidth = 4; x.setLineDash(on ? [] : [12, 10]);
    x.beginPath(); x.roundRect(bx, by, bw, bh, bh / 2); x.fill(); x.stroke(); x.restore();
  }
  function star(x, cx, cy, on) { x.save(); x.font = '34px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = on ? 1 : .75; x.fillText(on ? '🌟' : '⭐', cx, cy); x.restore(); }
  function dot(x, p, on) { x.save(); x.fillStyle = on ? '#47c46b' : '#ffcf3f'; x.strokeStyle = '#fffdf5'; x.lineWidth = 4; x.beginPath(); x.arc(p.x, p.y, 13, 0, 7); x.fill(); x.stroke(); x.restore(); }
  function ring(x, p, on, prog) {
    x.save(); x.lineWidth = 6; x.strokeStyle = 'rgba(255,253,245,.7)'; x.setLineDash([8, 8]); x.beginPath(); x.arc(p.x, p.y, 30, 0, 7); x.stroke(); x.setLineDash([]);
    x.strokeStyle = on ? '#47c46b' : '#ffcf3f'; x.beginPath(); x.arc(p.x, p.y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog); x.stroke(); x.restore();
  }
  function arrow(x, ax, y0, y1, on) {
    if (y1 - y0 < 20) return;
    x.save(); x.strokeStyle = on ? '#47c46b' : '#fffdf5'; x.fillStyle = x.strokeStyle; x.lineWidth = 6; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ax, y0); x.lineTo(ax, y1 - 10); x.stroke();
    x.beginPath(); x.moveTo(ax - 12, y1 - 14); x.lineTo(ax + 12, y1 - 14); x.lineTo(ax, y1 + 2); x.closePath(); x.fill(); x.restore();
  }
  /* 동작 하나의 목표 영역을 그린다. 목표 영역이 없는 동작(매트 운동)은 아무것도 안 그린다 */
  function drawZone(x, det, lm, map, asp) {
    const f = ZONE[det.name]; if (!f || !lm) return null;
    try { return f(x, lm, map, det.progress, det.on, asp, th(det.name).enter, det.state); } catch (e) { return null; }
  }

  /* ---------- 진행 게이지 ---------- */
  /* 세로 막대: 지금 자세가 목표에 얼마나 가까운지. 목표선(100%)을 넘으면 초록 */
  function drawBar(x, bx, by, bw, bh, p, on) {
    x.save();
    x.fillStyle = 'rgba(255,253,245,.85)'; x.strokeStyle = '#23395b'; x.lineWidth = 3;
    x.beginPath(); x.roundRect(bx, by, bw, bh, bw / 2); x.fill(); x.stroke();
    const fh = Math.max(0, Math.min(1, p)) * (bh - 8);
    const grad = x.createLinearGradient(0, by + bh, 0, by);
    grad.addColorStop(0, '#ff9a3c'); grad.addColorStop(1, on ? '#47c46b' : '#ffcf3f');
    x.fillStyle = on ? '#47c46b' : grad;
    x.beginPath(); x.roundRect(bx + 4, by + bh - 4 - fh, bw - 8, fh, (bw - 8) / 2); x.fill();
    x.font = Math.round(bw * .9) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(on ? '🌟' : '⭐', bx + bw / 2, by - bw * .7);
    x.restore();
  }

  function setLevel(l) {
    if (l !== 'easy' && l !== 'normal') return;
    C.level = l; try { localStorage.setItem('kk-sens', l); } catch (e) {}
    document.querySelectorAll('[data-sens]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sens === l)));
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sens]'); if (b) setLevel(b.dataset.sens); });
  const sync = () => setLevel(C.level);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();

  window.PA = { config: C, Detector, detector: name => new Detector(name), metric: (name, lm, asp = 1, state = {}) => METRIC[name](lm, { asp, state }), progress, th, drawZone, drawBar, setLevel, get level() { return C.level; } };
})();
