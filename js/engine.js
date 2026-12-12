/* 콩콩 놀이터 판정 로직(순수 함수) — 화면과 상관없이 관절 좌표만으로 동작을 판정한다 */
function coverView(vw, vh, W, H) { const k = Math.max(W / vw, H / vh), dw = vw * k, dh = vh * k; return { dw, dh, ox: (W - dw) / 2, oy: (H - dh) / 2, W }; }
/* 자동 줌: 기본은 화면을 꽉 채우고(cover), 머리나 발이 잘리면 영상 전체가 보일 때까지(contain) 천천히 물러난다 */
function bodyBox(lm) {
  if (!lm) return null;
  let x0 = 1, x1 = 0, y0 = 1, y1 = 0;
  lm.forEach((p, i) => { if (i > 10 && i < 17 || i > 22) { if (p.visibility < .3) return; } else if (i !== 0) return; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
  if (x1 <= x0) return null;
  const head = torso(lm) * .55;
  return { x0: Math.max(0, x0 - .04), x1: Math.min(1, x1 + .04), y0: Math.max(0, y0 - head), y1: Math.min(1, y1 + .04) };
}
/* 화면 위 HUD(점수·그만)와 아래 안내 말풍선이 차지하는 높이(px). 몸을 이 사이에 둔다 */
const UI_TOP = 68, UI_BOTTOM = 96;
function zoomTarget(box, vw, vh, W, H, top = 0, bottom = 0) {
  const k1 = Math.max(W / vw, H / vh), k0 = Math.min(W / vw, H / vh), Ha = Math.max(H * .5, H - top - bottom);
  if (!box) return { k: k1, cx: .5, cy: .5 };
  const k = Math.max(k0, Math.min(k1, W / ((box.x1 - box.x0) * vw * 1.1), Ha / ((box.y1 - box.y0) * vh * 1.08)));
  return { k, cx: (box.x0 + box.x1) / 2, cy: (box.y0 + box.y1) / 2 };
}
function autoView(g, vw, vh, W, H) {
  const top = Math.min(UI_TOP, H * .12), bottom = Math.min(UI_BOTTOM, H * .16);
  const t = zoomTarget(bodyBox(g.lm), vw, vh, W, H, top, bottom), z = g.zoom || (g.zoom = { ...t });
  const f = g.lm ? .04 : .01;
  z.k += (t.k - z.k) * f; z.cx += (t.cx - z.cx) * f; z.cy += (t.cy - z.cy) * f;
  const dw = vw * z.k, dh = vh * z.k;
  const fit = (want, size, full) => size >= full ? Math.min(0, Math.max(full - size, want)) : (full - size) / 2;
  /* 몸 가운데를 HUD와 말풍선 사이의 가운데에 맞춘다. 영상 비율은 그대로(가로세로 같은 배율) */
  const ox = fit(W / 2 - z.cx * dw, dw, W), oy = fit(top + (H - top - bottom) / 2 - z.cy * dh, dh, H);
  return { dw, dh, ox, oy, W };
}
function mapPoint(l, v) { return { x: v.W - (v.ox + l.x * v.dw), y: v.oy + l.y * v.dh }; }
function torso(lm) { return Math.hypot((lm[11].x + lm[12].x - lm[23].x - lm[24].x) / 2, (lm[11].y + lm[12].y - lm[23].y - lm[24].y) / 2) || .001; }
function fullBody(lm) { return !!lm && [0, 11, 12, 23, 24, 27, 28].every(i => lm[i].visibility > .4); }
/* 상반신 핵심(머리·두 어깨)만 보여도 되는 동작용: 좁은 실내에서 발이 화면에 안 들어와도 판정한다 */
function upperCore(lm) { return !!lm && [0, 11, 12].every(i => lm[i].visibility > .4); }
function upperBody(lm) { return !!lm && [11, 12, 15, 16].every(i => lm[i].visibility > .4); }
function oneLeg(lm) { return Math.abs(lm[27].y - lm[28].y) / torso(lm) > .12; }
/* 기린: 두 손 머리 위, 비행기: 양팔 옆으로, 개구리: 쪼그려 앉기 */
const POSES = {
  giraffe: lm => lm[15].y < lm[0].y && lm[16].y < lm[0].y,
  plane: lm => { const t = torso(lm), sy = (lm[11].y + lm[12].y) / 2; return Math.abs(lm[15].y - sy) < t * .4 && Math.abs(lm[16].y - sy) < t * .4 && Math.abs(lm[15].x - lm[16].x) > Math.abs(lm[11].x - lm[12].x) * 2.2; },
  frog: lm => ((lm[25].y + lm[26].y) / 2 - (lm[23].y + lm[24].y) / 2) < torso(lm) * .35
};
/* 콩콩 스텝: 거울 좌표 기준 발 상태. 한쪽으로 치우치면 좌우, 양쪽으로 벌리면 벌리기, 나머지는 모으기 */
function footState(lx, rx, center, unit) {
  const spread = Math.abs(lx - rx), off = (lx + rx) / 2 - center;
  if (Math.abs(off) > unit * .4) return off < 0 ? 'left' : 'right';
  return spread > unit * 1.4 ? 'both' : 'center';
}
/* 폴짝 선 넘기: 거울 좌표 기준. 초급은 두 발목이 모두 선을 넘어야, 고급은 디딘 발(아래쪽 발목)이 넘어야 그쪽에 있다고 본다. 선 근처는 어느 쪽도 아님 */
function hopSide(lm, center, unit, level) {
  const m = unit * .2, a = 1 - lm[27].x, b = 1 - lm[28].x;
  if (level === 'hard') { const f = lm[27].y > lm[28].y ? a : b; return f < center - m ? 'L' : f > center + m ? 'R' : null; }
  return Math.max(a, b) < center - m ? 'L' : Math.min(a, b) > center + m ? 'R' : null;
}
function makeChart(n, rnd = Math.random) {
  const out = []; let t = 2200, prev = 'center';
  for (let i = 0; i < n; i++) {
    const opts = ['center', 'both', 'left', 'right'].filter(k => k !== prev);
    const kind = prev === 'center' ? opts[rnd() * opts.length | 0] : 'center';
    out.push({ t, kind, done: false }); prev = kind;
    t += Math.max(1300, 1800 - i * 25);
  }
  return out;
}
/* 자세 틀: 관절 방향(도)으로 정의. 0=위, 90=화면 오른쪽, 180=아래, 270=화면 왼쪽. 틀 그림과 판정이 같은 값을 쓴다 */
const SEGS = [['aL', 11, 13], ['fL', 13, 15], ['aR', 12, 14], ['fR', 14, 16], ['tL', 23, 25], ['sL', 25, 27], ['tR', 24, 26], ['sR', 26, 28]];
/* 자세 틀: 쉬움(lv 1), 보통(lv 2, 다리·몸통 힘), 어려움(lv 3, 한 발 균형). fit은 화면에 보여 주는 운동 효과 */
const SHAPES = [
  { id: 'rocket', lv: 1, fit: '쭉 펴기', name: '로켓 발사', T: 0, aL: 350, fL: 5, aR: 10, fR: 355, tL: 180, sL: 180, tR: 180, sR: 180 },
  { id: 'star', lv: 1, fit: '쭉 펴기', name: '반짝 별', T: 0, aL: 318, fL: 318, aR: 42, fR: 42, tL: 205, sL: 205, tR: 155, sR: 155 },
  { id: 'warrior', lv: 2, fit: '다리 힘', name: '용감한 장군', T: 0, aL: 270, fL: 270, aR: 90, fR: 90, tL: 250, sL: 180, tR: 125, sR: 125 },
  { id: 'sumo', lv: 2, fit: '다리 힘', name: '씩씩한 스모 선수', T: 0, aL: 270, fL: 270, aR: 90, fR: 90, tL: 228, sL: 180, tR: 132, sR: 180 },
  { id: 'sidelunge', lv: 2, fit: '다리 힘', name: '옆으로 쭉 앉아 만세', T: 0, aL: 345, fL: 0, aR: 15, fR: 0, tL: 215, sL: 175, tR: 125, sR: 125 },
  { id: 'squat', lv: 2, fit: '다리 힘', name: '의자에 앉은 척', side: true, T: 15, aL: 90, fL: 90, aR: 90, fR: 90, tL: 95, sL: 195, tR: 95, sR: 195 },
  { id: 'ski', lv: 2, fit: '다리 힘', name: '스키 타기', side: true, T: 35, aL: 150, fL: 165, aR: 150, fR: 165, tL: 105, sL: 205, tR: 105, sR: 205 },
  { id: 'lunge', lv: 2, fit: '다리 힘', name: '높이 뻗기', side: true, T: 350, aL: 15, fL: 15, aR: 15, fR: 15, tL: 262, sL: 180, tR: 118, sR: 118 },
  { id: 'bend', lv: 2, fit: '옆구리 늘이기', name: '옆으로 기울이기', T: 340, aL: 200, fL: 190, aR: 10, fR: 325, tL: 188, sL: 188, tR: 172, sR: 172 },
  { id: 'tree', lv: 3, fit: '균형', name: '나무 자세', T: 0, aL: 335, fL: 25, aR: 25, fR: 335, tL: 245, sL: 125, tR: 180, sR: 180 },
  { id: 'flamingo', lv: 3, fit: '균형', name: '플라밍고', T: 0, aL: 270, fL: 270, aR: 90, fR: 90, tL: 235, sL: 170, tR: 180, sR: 180 },
  { id: 'sideleg', lv: 3, fit: '균형 · 엉덩이 힘', name: '옆으로 다리 들기', T: 0, aL: 270, fL: 270, aR: 90, fR: 90, tL: 180, sL: 180, tR: 135, sR: 135 },
  { id: 'stork', lv: 3, fit: '균형 · 배 힘', name: '무릎 높이 황새', side: true, T: 0, aL: 90, fL: 90, aR: 90, fR: 90, tL: 90, sL: 180, tR: 180, sR: 180 },
  { id: 'glide', lv: 3, fit: '균형 · 등 힘', name: '날아가는 비행기', side: true, T: 65, aL: 70, fL: 70, aR: 70, fR: 70, tL: 280, sL: 280, tR: 180, sR: 180 },
  { id: 'comet', lv: 3, fit: '균형 · 옆구리 힘', name: '별똥별', T: 335, aL: 225, fL: 225, aR: 30, fR: 30, tL: 185, sL: 185, tR: 115, sR: 115 }
];
const SHAPE_LEVEL = { easy: [1, 1, 2, 2, 2], mid: [1, 2, 2, 3, 3], hard: [2, 3, 3, 3, 3] };
function pickShapes(level = 'easy', rnd = Math.random) {
  const bag = {}, out = [];
  [1, 2, 3].forEach(l => { bag[l] = SHAPES.filter(p => p.lv === l).sort(() => rnd() - .5); });
  (SHAPE_LEVEL[level] || SHAPE_LEVEL.easy).forEach(l => out.push(bag[l].pop()));
  return out;
}
const dirVec = d => [Math.sin(d * Math.PI / 180), -Math.cos(d * Math.PI / 180)];
function shapeJoints(p) {
  const hw = p.side ? .03 : .13, sw = p.side ? .03 : .22, tv = dirVec(p.T), sc = [tv[0] * .62, tv[1] * .62];
  const J = { sc, hc: [0, 0], hL: [-hw, 0], hR: [hw, 0], sL: [sc[0] - sw, sc[1]], sR: [sc[0] + sw, sc[1]] };
  const go = (a, d, l) => { const v = dirVec(d); return [a[0] + v[0] * l, a[1] + v[1] * l]; };
  J.eL = go(J.sL, p.aL, .3); J.wL = go(J.eL, p.fL, .27); J.eR = go(J.sR, p.aR, .3); J.wR = go(J.eR, p.fR, .27);
  J.kL = go(J.hL, p.tL, .42); J.aL = go(J.kL, p.sL, .42); J.kR = go(J.hR, p.tR, .42); J.aR = go(J.kR, p.sR, .42);
  J.head = go(sc, p.T, .27);
  return J;
}
const angDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
function userDirs(lm, aspect) {
  const dir = (a, b) => { const dx = -(b.x - a.x) * aspect, dy = b.y - a.y; return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; };
  const o = {};
  SEGS.forEach(([k, a, b]) => { o[k] = dir(lm[a], lm[b]); });
  const hip = { x: (lm[23].x + lm[24].x) / 2, y: (lm[23].y + lm[24].y) / 2 }, sh = { x: (lm[11].x + lm[12].x) / 2, y: (lm[11].y + lm[12].y) / 2 };
  o.T = dir(hip, sh);
  return o;
}
function variantOf(p, flip, swapLegs) {
  const f = d => flip ? (360 - d) % 360 : d, o = { T: f(p.T) };
  const L = flip ? 'R' : 'L', R = flip ? 'L' : 'R';
  o.aL = f(p['a' + L]); o.fL = f(p['f' + L]); o.aR = f(p['a' + R]); o.fR = f(p['f' + R]);
  const tl = f(p['t' + L]), sl = f(p['s' + L]), tr = f(p['t' + R]), sr = f(p['s' + R]);
  o.tL = swapLegs ? tr : tl; o.sL = swapLegs ? sr : sl; o.tR = swapLegs ? tl : tr; o.sR = swapLegs ? sl : sr;
  return o;
}
/* 좌우 반전까지 인정. 틀린 부위 이름을 돌려줘 화면에 표시한다 */
function matchShape(lm, p, aspect, tol = 40) {
  const u = userDirs(lm, aspect);
  let best = null;
  const opts = p.side ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0, 0], [1, 0]];
  for (const [fl, sw] of opts) {
    const v = variantOf(p, !!fl, !!sw), bad = [];
    SEGS.forEach(([k]) => { if (angDiff(u[k], v[k]) > tol) bad.push(k); });
    if (angDiff(u.T, v.T) > 30) bad.push('T');
    if (!best || bad.length < best.bad.length) best = { bad, ok: !bad.length };
  }
  return best;
}
/* 씽씽 레이싱: 화면에 보이는 양손을 잇는 선의 기울기가 핸들 각도. 오른손이 내려가면 시계 방향 */
function steerAngle(lm, aspect) {
  let dx = (lm[15].x - lm[16].x) * aspect, dy = lm[16].y - lm[15].y;
  if (Math.hypot(dx, dy) < .05) return 0;
  if (dx < 0) { dx = -dx; dy = -dy; }
  return Math.atan2(dy, dx) * 180 / Math.PI;
}
function steerValue(deg) {
  const a = Math.abs(deg);
  if (a < 7) return 0;
  return Math.sign(deg) * Math.min(1, (a - 7) / 28);
}
/* 쏙쏙 농구: 손을 내렸다가 머리 위로 올리면 슛. 그때 골반이 평소보다 올라가 있으면 점프 슛 */
function bodyVisible(lm) { return !!lm && [0, 11, 12, 15, 16, 23, 24].every(i => lm[i].visibility > .4); }
function shotStep(st, lm) {
  const shY = (lm[11].y + lm[12].y) / 2, hipY = (lm[23].y + lm[24].y) / 2, handY = Math.max(lm[15].y, lm[16].y);
  const torso = Math.abs(hipY - shY) || .1;
  if (st.base === undefined) st.base = hipY;
  if (!st.armed && lm[15].y > shY && lm[16].y > shY) st.armed = true;
  if (st.armed) {
    if (hipY > st.base - torso * .1) st.base += (hipY - st.base) * .12;
    if (handY < lm[0].y) { st.armed = false; return { fire: true, jump: st.base - hipY > torso * .12 }; }
  }
  return { fire: false, jump: false };
}
function aimX(lm) { const x = 1 - (lm[23].x + lm[24].x) / 2; return Math.max(.12, Math.min(.88, .5 + (x - .5) * 2.2)); }
function isBasket(ballX, hoopX, hoopW, jump) { return Math.abs(ballX - hoopX) <= hoopW * (jump ? .8 : .55); }
/* 손 표시: 손목, 검지, 새끼 위치의 가운데를 손바닥으로 보고 원으로 그린다 */
function palmsOf(lm, view) {
  if (!lm) return [];
  const out = [];
  [[15, 19, 17], [16, 20, 18]].forEach(ids => {
    const pts = ids.filter(i => lm[i] && lm[i].visibility > .3).map(i => mapPoint(lm[i], view));
    if (!pts.length) return;
    const cx = pts.reduce((a, q) => a + q.x, 0) / pts.length, cy = pts.reduce((a, q) => a + q.y, 0) / pts.length;
    const r = pts.length > 1 ? Math.max(12, Math.min(34, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) * .6)) : 16;
    out.push({ x: cx, y: cy, r, hand: ids[0] === 15 ? 'L' : 'R' });
  });
  return out;
}
/* 둘이 겨루기: 영상 반쪽에서 찾은 관절을 전체 영상 좌표로 되돌린다 */
/* 손 전용 인식: 손바닥 중심과 크기, 주먹 여부. 셀카 영상을 뒤집지 않고 넣으므로 왼손/오른손 표시는 바꿔 읽는다 */
function handInfo(lm, label, aspect) {
  const d = (a, b) => Math.hypot((lm[a].x - lm[b].x) * aspect, lm[a].y - lm[b].y);
  const ids = [0, 5, 9, 13, 17];
  const cx = ids.reduce((s, i) => s + lm[i].x, 0) / 5, cy = ids.reduce((s, i) => s + lm[i].y, 0) / 5;
  let closed = 0;
  [[8, 6], [12, 10], [16, 14], [20, 18]].forEach(([tip, pip]) => { if (d(tip, 0) < d(pip, 0) * 1.05) closed++; });
  return { x: cx, y: cy, size: d(0, 9), fist: closed >= 3, hand: label === 'Left' ? 'R' : 'L' };
}
function fromHalf(lm, x0) { return lm ? lm.map(q => ({ x: x0 + q.x * .5, y: q.y, visibility: q.visibility })) : null; }
function vsResult(a, b) { return a === b ? 'tie' : a > b ? 'blue' : 'orange'; }
function judge(ms) { const a = Math.abs(ms); return a <= 200 ? 2 : a <= 400 ? 1 : 0; }
/* 아침 몸풀기: 관절 각도로 동작을 판정한다. asp는 영상 가로/세로 비율로, x를 늘려 각도를 실제 모양대로 잰다 */
function jAng(lm, a, b, c, asp = 1) {
  const ax = (lm[a].x - lm[b].x) * asp, ay = lm[a].y - lm[b].y, cx = (lm[c].x - lm[b].x) * asp, cy = lm[c].y - lm[b].y;
  const d = Math.hypot(ax, ay) * Math.hypot(cx, cy) || 1e-6;
  return Math.acos(Math.max(-1, Math.min(1, (ax * cx + ay * cy) / d))) * 180 / Math.PI;
}
/* 옆모습: 카메라에 더 잘 보이는 쪽 팔다리를 쓴다 */
const SIDE_IDS = { L: { sh: 11, el: 13, wr: 15, hip: 23, kn: 25, an: 27 }, R: { sh: 12, el: 14, wr: 16, hip: 24, kn: 26, an: 28 } };
function bestSide(lm) {
  const v = s => Object.values(SIDE_IDS[s]).reduce((a, i) => a + (lm[i].visibility || 0), 0);
  return SIDE_IDS[v('L') >= v('R') ? 'L' : 'R'];
}
function sideBody(lm) { if (!lm) return false; const S = bestSide(lm); return [S.sh, S.hip, S.kn, S.an].every(i => lm[i].visibility > .5); }
function lying(lm, S, asp) { return Math.abs(lm[S.sh].y - lm[S.hip].y) < Math.abs(lm[S.sh].x - lm[S.hip].x) * asp * .7; }
function leanDeg(lm, asp) {
  /* 골반이 화면 밖이면 어깨선 기울기로 대신 잰다(몸통이 기울면 어깨선도 같은 각도로 기운다) */
  if ((lm[23].visibility ?? 1) < .4 || (lm[24].visibility ?? 1) < .4) return -Math.atan2(lm[11].y - lm[12].y, Math.abs(lm[11].x - lm[12].x) * asp) * 180 / Math.PI;
  const sx = 1 - (lm[11].x + lm[12].x) / 2, hx = 1 - (lm[23].x + lm[24].x) / 2, sy = (lm[11].y + lm[12].y) / 2, hy = (lm[23].y + lm[24].y) / 2;
  return Math.atan2((sx - hx) * asp, hy - sy) * 180 / Math.PI;
}
const kneeMin = (lm, asp) => Math.min(jAng(lm, 23, 25, 27, asp), jAng(lm, 24, 26, 28, asp));
const kneeAvg = (lm, asp) => (jAng(lm, 23, 25, 27, asp) + jAng(lm, 24, 26, 28, asp)) / 2;
/* 팔 올리기: 손목이 화면 위로 잘려 안 보이면 팔꿈치가 어깨보다 높은지로 본다 */
const armUp = (lm, s, e, w) => (lm[w].visibility ?? 1) > .4 ? lm[w].y < lm[s].y : (lm[e].visibility ?? 1) > .4 && lm[e].y < lm[s].y - .02;
const armsUp = lm => armUp(lm, 11, 13, 15) && armUp(lm, 12, 14, 16);
/* 머리 위로 쭉: 손목이 보이면 코보다 위 + 팔꿈치 펴짐, 손목이 잘렸으면 팔꿈치가 어깨보다 충분히 위 */
const reachUp = (lm, a) => [[11, 13, 15], [12, 14, 16]].every(([s, e, w]) => (lm[w].visibility ?? 1) > .4 ? lm[w].y < lm[0].y && jAng(lm, s, e, w, a) > 130 : (lm[e].visibility ?? 1) > .4 && lm[e].y < lm[s].y - .05);
/* 앞모습 스쿼트는 무릎 각도가 잘 안 보이므로, 골반과 무릎의 높이 차를 몸통 길이와 비교한다 */
const thighDrop = lm => ((lm[25].y + lm[26].y) / 2 - (lm[23].y + lm[24].y) / 2) / torso(lm);
const feetGap = (lm, asp) => Math.abs(lm[27].x - lm[28].x) / (Math.abs(lm[11].x - lm[12].x) || .05);
/* kind: hold는 n초 버티기, rep는 a 자세에서 b 자세로 갈 때마다 1회 */
const MOVES = {
  reach: { name: '기지개 켜기', kind: 'hold', n: 8, act: 'reach', body: 'upper', tip: '두 손을 머리 위로 쭉 뻗어요', cue: '편안하게 서서, 숨을 깊이 들이마시며, 두 팔을 머리 위로 길게 뻗어 볼게요.', ok: (lm, a) => reachUp(lm, a) },
  sideL: { name: '왼쪽으로 기울이기', kind: 'hold', n: 8, act: 'leanL', body: 'upper', tip: '두 손을 올리고 몸을 왼쪽으로 기울여요', cue: '두 팔을 위로 올린 채, 숨을 내쉬며, 몸을 천천히 왼쪽으로 기울여요. 옆구리가 시원하게 늘어나요.', ok: (lm, a) => armsUp(lm) && leanDeg(lm, a) < -12 },
  sideR: { name: '오른쪽으로 기울이기', kind: 'hold', n: 8, act: 'leanR', body: 'upper', tip: '두 손을 올리고 몸을 오른쪽으로 기울여요', cue: '이번엔 반대쪽이에요. 숨을 내쉬며, 몸을 천천히 오른쪽으로 기울여요.', ok: (lm, a) => armsUp(lm) && leanDeg(lm, a) > 12 },
  squat: { name: '스쿼트', kind: 'rep', n: 10, act: 'squat', tip: '의자에 앉듯 엉덩이를 내렸다 일어나요', cue: '발을 골반 너비로 벌리고, 의자에 앉듯 엉덩이를 뒤로 내렸다가, 천천히 일어나요. 열 번 할게요.', a: lm => thighDrop(lm) > .8, b: lm => thighDrop(lm) < .55 },
  jack: { name: '팔 벌려 뛰기', kind: 'rep', n: 10, act: 'jack', tip: '팔을 올리며 다리를 벌리고, 내리며 모아요', cue: '이제 몸을 가볍게 깨워 볼게요. 팔을 올리며 다리를 벌리고, 내리며 모아요. 열 번이에요.', a: (lm, s) => !armsUp(lm) && feetGap(lm, s) < 1.3, b: (lm, s) => armsUp(lm) && feetGap(lm, s) > 1.6 },
  tree: { name: '나무 자세', kind: 'hold', n: 10, act: 'oneLeg', tip: '한 발을 들어 다른 다리에 대고 버텨요', cue: '한 발로 바닥을 단단히 딛고, 다른 발을 다리 안쪽에 대요. 한 곳을 바라보며, 숨을 고르게 쉬어요.', ok: (lm, a) => Math.abs(lm[27].y - lm[28].y) / torso(lm) > .3 },
  bridge: { name: '브릿지', kind: 'rep', n: 10, act: 'bridge', tip: '누워서 무릎을 세우고 엉덩이를 들어 올려요', cue: '바닥에 누워 무릎을 세워요. 숨을 내쉬며 엉덩이를 들어 올리고, 들이마시며 내려와요. 열 번 할게요.', side: true,
    a: (lm, s) => { const S = bestSide(lm); return jAng(lm, S.hip, S.kn, S.an, s) < 130 && jAng(lm, S.sh, S.hip, S.kn, s) < 145; },
    b: (lm, s) => { const S = bestSide(lm); return jAng(lm, S.hip, S.kn, S.an, s) < 130 && jAng(lm, S.sh, S.hip, S.kn, s) > 160; } },
  plank: { name: '플랭크', kind: 'hold', n: 10, act: 'plank', tip: '팔꿈치를 대고 몸을 일자로 버텨요', cue: '팔꿈치를 어깨 아래에 두고, 머리부터 발끝까지 길게 일자로 버텨요. 숨은 참지 않아요.', side: true,
    ok: (lm, s) => { const S = bestSide(lm); return jAng(lm, S.sh, S.hip, S.an, s) > 160 && lm[S.el].y - lm[S.sh].y > Math.hypot((lm[S.sh].x - lm[S.hip].x) * s, lm[S.sh].y - lm[S.hip].y) * .35 && Math.abs(lm[S.sh].y - lm[S.an].y) < Math.abs(lm[S.sh].x - lm[S.an].x) * s * .7; } },
  legRaise: { name: '다리 들어 올리기', kind: 'rep', n: 8, act: 'legRaise', tip: '누워서 두 다리를 천천히 들었다 내려요', cue: '바닥에 편안히 누워요. 숨을 내쉬며 두 다리를 천천히 들어 올리고, 들이마시며 내려요.', side: true,
    a: (lm, s) => { const S = bestSide(lm); return lying(lm, S, s) && jAng(lm, S.sh, S.hip, S.an, s) > 150; },
    b: (lm, s) => { const S = bestSide(lm); return lying(lm, S, s) && jAng(lm, S.sh, S.hip, S.an, s) < 120; } },
  fold: { name: '앉아서 앞으로 숙이기', kind: 'hold', n: 10, act: 'fold', tip: '다리를 펴고 앉아 손을 발끝으로 뻗어요', cue: '다리를 앞으로 펴고 앉아요. 숨을 내쉬며 상체를 앞으로 숙이고, 손끝을 발끝 쪽으로 보내요.', side: true,
    ok: (lm, s) => { const S = bestSide(lm); return jAng(lm, S.sh, S.hip, S.kn, s) < 80 && jAng(lm, S.hip, S.kn, S.an, s) > 145; } }
};
const ROUTINES = [
  { id: 'stand', icon: '🌞', title: '서서 하는 아침 체조', how: '휴대폰을 세워 두고 2m쯤 떨어져 온몸이 보이게 서요', list: ['reach', 'sideL', 'sideR', 'squat', 'jack', 'tree'] },
  { id: 'mat', icon: '🧘', title: '매트에서 하는 코어 운동', how: '휴대폰을 바닥에 가로로 두고, 몸 옆모습이 다 보이게 누워요', side: true, list: ['bridge', 'plank', 'legRaise', 'fold'] }
];
/* 횟수 세기: a 자세를 거친 뒤 b 자세가 되면 1회 */
function repStep(st, A, B) {
  if (A) st.armed = true;
  if (st.armed && B) { st.armed = false; return true; }
  return false;
}
function starsFor(game, n) {
  if (game === 'move') { const t = typeof G !== 'undefined' && G && G.list ? G.list.length : 6; return n >= t ? 3 : n >= Math.ceil(t / 2) ? 2 : 1; }
  const c = { balloon: [5, 12, 20], balance: [3, 6, 10], poses: [1, 3, 5], step: [8, 18, 28], hop: [8, 16, 26], trace: [1, 3, 5], race: [5, 12, 20], hoop: [4, 10, 18] }[game];
  return n >= c[2] ? 3 : n >= c[1] ? 2 : 1;
}
if (typeof module !== 'undefined') module.exports = { UI_TOP, UI_BOTTOM, upperCore, armsUp, reachUp, zoomTarget, bodyBox, jAng, bestSide, sideBody, leanDeg, MOVES, ROUTINES, repStep, hopSide, coverView, mapPoint, fullBody, upperBody, oneLeg, POSES, starsFor, footState, makeChart, judge, SHAPES, SEGS, shapeJoints, matchShape, userDirs, pickShapes, steerAngle, steerValue, bodyVisible, shotStep, aimX, isBasket, palmsOf, fromHalf, vsResult, handInfo };
