const $ = id => document.getElementById(id);

let audio = null;
function beep(f, ms) {
  try {
    audio = audio || (window.FB && FB.ctx()) || new (window.AudioContext || window.webkitAudioContext)();
    if (window.FB && FB.muted) return;
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f; g.gain.value = .12; o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + ms / 1000);
  } catch (e) {}
}
let lastSpoken = '';
let SUB = null, DPR = 1;
/* 위 왼쪽 점수판. 숫자가 오르면 통 튄다 */
function hud(t, icon) {
  if (SUB) return;
  const el = $('hudL'), html = (icon ? '<img class="e" src="img/e/' + icon + '.webp" alt=""> ' : '') + String(t).replace(/[<&]/g, '');
  if (el._h === html) return;
  const n = parseFloat(String(t)), up = !isNaN(n) && el._n !== undefined && n > el._n;
  el._h = html; el._n = isNaN(n) ? undefined : n; el.innerHTML = html;
  if (up) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
/* Fluent 3D 그림 그리기와 젤리 화살표 */
function drawE(x, name, cx, cy, size, rot = 0) { const im = WORLD.img(name); if (!WORLD.ready(im)) return; x.save(); x.translate(cx, cy); if (rot) x.rotate(rot); x.drawImage(im, -size / 2, -size / 2, size, size); x.restore(); }
function drawArrow(x, cx, cy, s, dir, col = '#ff5c8a', dark = '#d93a69') {
  const path = () => { x.beginPath(); x.moveTo(-s * .5, -s * .16); x.lineTo(0, -s * .16); x.lineTo(0, -s * .42); x.lineTo(s * .5, 0); x.lineTo(0, s * .42); x.lineTo(0, s * .16); x.lineTo(-s * .5, s * .16); x.closePath(); };
  x.save(); x.translate(cx, cy); x.scale(dir, 1); x.lineJoin = 'round';
  x.translate(0, s * .07); path(); x.fillStyle = dark; x.fill(); x.lineWidth = s * .14; x.strokeStyle = dark; x.stroke();
  x.translate(0, -s * .07); path(); x.lineWidth = s * .14; x.strokeStyle = col; x.stroke(); x.fillStyle = col; x.fill();
  x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-s * .12, -s * .07, s * .22, s * .045, 0, 0, 7); x.fill();
  x.restore();
}
/* 둥근 진행 막대 */
function pill(x, bx, by, bw, bh, f, col) {
  x.save(); x.fillStyle = 'rgba(43,37,96,.22)'; x.beginPath(); x.roundRect(bx, by + 4, bw, bh, bh / 2); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(bx, by, bw, bh, bh / 2); x.fill();
  if (f > 0) { x.fillStyle = col; x.beginPath(); x.roundRect(bx + 3, by + 3, Math.max(bh - 6, (bw - 6) * Math.min(1, f)), bh - 6, (bh - 6) / 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(bx + bh / 2, by + 5, Math.max(0, (bw - bh) * Math.min(1, f)), 3); }
  x.restore();
}
function drawDot(x, cx, cy, s) {
  x.save(); x.fillStyle = '#e39a00'; x.beginPath(); x.arc(cx, cy + s * .06, s * .42, 0, 7); x.fill();
  x.fillStyle = '#ffc531'; x.beginPath(); x.arc(cx, cy, s * .42, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(cx - s * .13, cy - s * .16, s * .14, s * .07, -.5, 0, 7); x.fill();
  x.fillStyle = '#2b2560'; x.font = s * .3 + 'px Jua, sans-serif'; x.fillText('모아', cx, cy + 2); x.restore();
}
function say(t, voice = true) {
  if (SUB) return;
  $('sayText').textContent = t; $('say').hidden = !t;
  if (!voice || t === lastSpoken) return;
  lastSpoken = t;
  if (window.FB && FB.muted) return;
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 1;
    /* 아침 몸풀기는 요가 선생님처럼 느리고 낮고 차분하게 */
    if (G && G.game === 'move') {
      if (yogaVoice === undefined) pickYogaVoice();
      if (yogaVoice) u.voice = yogaVoice;
      u.rate = .78; u.pitch = .88; u.volume = .9;
      u.onstart = () => duckMusic(true); u.onend = () => duckMusic(false);
    }
    speechSynthesis.speak(u);
  } catch (e) {}
}
let yogaVoice;
function pickYogaVoice() {
  try {
    const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang));
    if (!vs.length) return;
    yogaVoice = vs.find(v => /female|여성|yuna|sunhi|heami|seoyeon|jimin/i.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs[0];
  } catch (e) { yogaVoice = null; }
}
try { speechSynthesis.onvoiceschanged = () => { yogaVoice = undefined; }; } catch (e) {}
/* 아침 몸풀기 배경 음악: 파일 없이 브라우저에서 바로 만드는 잔잔한 화음과 맑은 종소리 */
const MUSIC = { on: true, node: null, timer: null, step: 0 };
try { MUSIC.on = localStorage.getItem('kk-music') !== 'off'; } catch (e) {}
const CHORDS = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 66]];
const BELL = [72, 74, 76, 79, 81, 84, 86, 88];
const mHz = m => 440 * Math.pow(2, (m - 69) / 12);
function startMusic() {
  if (!MUSIC.on || MUSIC.node) return;
  try {
    audio = audio || (window.FB && FB.ctx()) || new (window.AudioContext || window.webkitAudioContext)(); if (!(window.FB && FB.muted)) audio.resume();
    const out = audio.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(.55, audio.currentTime + 3);
    const lp = audio.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
    const dl = audio.createDelay(); dl.delayTime.value = .42; const fb = audio.createGain(); fb.gain.value = .35;
    dl.connect(fb); fb.connect(dl); dl.connect(lp); lp.connect(out); out.connect(audio.destination);
    MUSIC.node = { out, lp, dl };
    const pad = t0 => {
      const ch = CHORDS[MUSIC.step++ % CHORDS.length];
      ch.forEach((m, i) => {
        const o = audio.createOscillator(), gg = audio.createGain();
        o.type = i ? 'sine' : 'triangle'; o.frequency.value = mHz(m); o.detune.value = (i - 1.5) * 4;
        gg.gain.setValueAtTime(0, t0); gg.gain.linearRampToValueAtTime(.045, t0 + 2.2); gg.gain.setValueAtTime(.045, t0 + 5.6); gg.gain.linearRampToValueAtTime(0, t0 + 8.4);
        o.connect(gg); gg.connect(lp); o.start(t0); o.stop(t0 + 8.6);
      });
      /* 화음마다 종소리 서너 개 */
      const n = 3 + (MUSIC.step % 2);
      for (let k = 0; k < n; k++) {
        const t = t0 + .6 + k * (6.4 / n) + Math.random() * .4, m = BELL[Math.floor(Math.random() * BELL.length)];
        const o = audio.createOscillator(), gg = audio.createGain();
        o.type = 'sine'; o.frequency.value = mHz(m);
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.035, t + .02); gg.gain.exponentialRampToValueAtTime(.0005, t + 2.6);
        o.connect(gg); gg.connect(lp); gg.connect(dl); o.start(t); o.stop(t + 2.7);
      }
    };
    pad(audio.currentTime + .1);
    MUSIC.timer = setInterval(() => { if (MUSIC.node) pad(audio.currentTime + .1); }, 6800);
  } catch (e) { MUSIC.node = null; }
}
function stopMusic() {
  clearInterval(MUSIC.timer); MUSIC.timer = null;
  const n = MUSIC.node; MUSIC.node = null;
  if (n) { try { n.out.gain.cancelScheduledValues(audio.currentTime); n.out.gain.setValueAtTime(n.out.gain.value, audio.currentTime); n.out.gain.linearRampToValueAtTime(0, audio.currentTime + 1.2); setTimeout(() => n.out.disconnect(), 1500); } catch (e) {} }
}
/* 말할 때는 음악을 살짝 낮춘다 */
function duckMusic(down) {
  const n = MUSIC.node; if (!n) return;
  try { n.out.gain.cancelScheduledValues(audio.currentTime); n.out.gain.setValueAtTime(n.out.gain.value, audio.currentTime); n.out.gain.linearRampToValueAtTime(down ? .3 : .55, audio.currentTime + .5); } catch (e) {}
}


/* ---------- 인식 엔진 연결 (js/vision.js: MediaPipe Tasks Vision) ---------- */
let handsResult = null, loadStep = '카메라';
/* 주먹 판정은 3번 연속 같은 결과가 나와야 바꿔서 깜빡임을 막는다 */
function readHands(g, aspect) {
  const r = handsResult; if (!r) { g.handList = []; return; }
  const list = r.lms.map((lm, i) => handInfo(lm, (r.hd[i] && r.hd[i].label) || 'Left', aspect));
  g.fistMemo = g.fistMemo || {};
  list.forEach(h => {
    const key = h.hand + (g.vs ? (h.x > .5 ? 0 : 1) : ''), m = g.fistMemo[key] || (g.fistMemo[key] = { state: false, run: 0 });
    if (h.fist === m.state) m.run = 0; else if (++m.run >= 3) { m.state = h.fist; m.run = 0; }
    h.fist = m.state;
  });
  g.handList = list;
}
/* 둘이 겨루기: 한 번 추론으로 두 사람을 찾고, 영상 오른쪽(화면 왼쪽, 파랑)과 왼쪽(화면 오른쪽, 주황)으로 나눈다.
   각 사람 좌표는 그 사람 쪽 반쪽 영상 기준으로 바꿔 둔다(반쪽 화면 놀이가 그 좌표를 쓴다) */
function toHalf(lm, x0) { return lm.map(q => ({ x: (q.x - x0) * 2, y: q.y, z: q.z, visibility: q.visibility })); }
function pushPose(g, r) {
  const t = performance.now();
  if (g.tracks) {
    const ps = r.poses.slice(0, 2).map(lm => ({ lm, cx: (lm[11].x + lm[12].x + lm[23].x + lm[24].x) / 4 }));
    let a = null, b = null;
    if (ps.length === 2) { ps.sort((p, q) => q.cx - p.cx); a = ps[0].lm; b = ps[1].lm; }
    else if (ps.length === 1) { if (ps[0].cx > .5) a = ps[0].lm; else b = ps[0].lm; }
    g.tracks[0].push(a ? toHalf(a, .5) : null, t); g.tracks[1].push(b ? toHalf(b, 0) : null, t);
  }
  if (g.track) g.track.push(r.poses[0] || null, t);
}
const halfCanvas = [document.createElement('canvas'), document.createElement('canvas')];
function cropHalf(v, i) {
  const c = halfCanvas[i], w = Math.floor(v.videoWidth / 2), h = v.videoHeight;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  c.videoWidth = w; c.videoHeight = h;
  c.getContext('2d').drawImage(v, i === 0 ? w : 0, 0, w, h, 0, 0, w, h);
  return c;
}
/* 준비 화면: 모델 내려받기 진행률 */
function showLoad(on) {
  $('loadbar').hidden = !on;
  if (on) { $('loadStep').textContent = VISION.step || loadStep; $('loadMeter').style.width = Math.round((VISION.pct || 0) * 100) + '%'; }
}
VISION.onProgress(s => { if (G && G.phase === 'load') { $('loadStep').textContent = s.step; $('loadMeter').style.width = Math.round(s.pct * 100) + '%'; } });
let G = null, current = null;
const INTRO = { balloon: '손으로 풍선을 터트려요', balance: '한 발을 들고 알을 깨워요', poses: '동물을 따라 해 봐요', step: '화살표가 선에 닿을 때 콩콩 밟아요', hop: '가운데 선을 좌우로 폴짝 넘어요', move: '시범 그림을 보고 천천히 따라 해요', trace: '초록 틀과 똑같이 자세를 잡아요', race: '두 손을 뻗어 핸들을 잡아요', hoop: '좌우로 움직여 골대에 맞추고 두 손을 번쩍 올려요' };
const NEED = { balloon: upperBody, balance: fullBody, poses: fullBody, step: fullBody, hop: fullBody, move: lm => G && G.routine === 'mat' ? sideBody(lm) : upperCore(lm), trace: fullBody, race: upperBody, hoop: bodyVisible };
const CARDS = [
  { id: 'giraffe', img: 'giraffe', t: '기린처럼 두 손을 위로!' },
  { id: 'plane', img: 'rocket', t: '비행기처럼 팔을 쭉!' },
  { id: 'frog', img: 'frog', t: '개구리처럼 쪼그려 앉아요!' }
];

let currentOpts = {};
/* 놀이 세상(사람만 오려 그림 속에 넣기)을 쓰는 놀이. 레이싱·농구는 자기 장면이 있어 작은 창에 오려 넣는다 */
const WORLD_GAMES = ['balloon', 'step', 'hop', 'trace', 'balance', 'poses', 'move', 'race', 'hoop'];
async function start(game, opts = {}) {
  if (G) stop();
  current = game; currentOpts = opts;
  document.querySelectorAll('.screen').forEach(s => { s.hidden = true; });
  $('end').hidden = true; $('play').hidden = false; $('hudM').hidden = true;
  $('hudL').textContent = ''; say('', false); showLoad(true);
  $('loadStep').textContent = '카메라 켜는 중'; $('loadMeter').style.width = '0%';
  beep(660, 80);
  const set = STORE.set;
  const g = G = { game, routine: opts.routine, level: opts.level || 'easy', vs: !!opts.vs, lms: [null, null], raw: [null, null], players: opts.vs && game !== 'balloon' ? [0, 1].map(i => ({ game, level: opts.level || 'easy', side: i, sub: true, cam: false, lm: null, v: halfCanvas[i], sparks: [], score: 0, t0: 0 })) : null, vsScore: [0, 0], cam: false, stream: null, lm: null, phase: 'ready', t0: performance.now(), hold: 0, score: 0, items: [], sparks: [], last: performance.now(), down: null, seq: [], idx: 0, poseHold: 0, spawn: 0,
    world: set.world === 'on' && WORLD_GAMES.includes(game), costume: set.costume || 'none', born: performance.now() };
  if (g.players) g.players.forEach(P => { P.world = g.world; P.costume = g.costume; });
  const toTouch = why => {
    if (g.stream) g.stream.getTracks().forEach(t => t.stop());
    g.stream = null; g.cam = false; $('vid').srcObject = null;
    $('hudM').hidden = false; showLoad(false);
    g.notice = why; g.phase = 'count'; g.t0 = performance.now() + (why ? 3500 : 0);
  };
  try {
    g.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  } catch (e) {
    if (G !== g) return;
    toTouch('');
    requestAnimationFrame(frame);
    return;
  }
  if (G !== g) { g.stream.getTracks().forEach(t => t.stop()); return; }
  g.cam = true; g.phase = 'load'; g.t0 = performance.now();
  $('vid').srcObject = g.stream;
  $('vid').play().catch(() => {});
  requestAnimationFrame(frame);
  try {
    const limit = ms => new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms));
    const v = $('vid');
    /* 풍선은 손 인식(주먹이면 쉬기). 손 인식을 못 쓰는 기기는 몸 인식의 손목·손가락 관절로 대신한다 */
    if (game === 'balloon') {
      try { await Promise.race([VISION.hands({ numHands: g.vs ? 4 : 2 }), limit(90000)]); g.hands = true; } catch (e) { g.hands = false; }
      if (G !== g) return;
    }
    const needPose = game !== 'balloon' || g.world || !g.hands || g.costume !== 'none';
    if (needPose) await Promise.race([VISION.pose({ numPoses: g.vs ? 2 : 1, masks: g.world }), limit(90000)]);
    if (G !== g) return;
    loadStep = '첫 인식'; $('loadStep').textContent = '카메라 영상 기다리는 중';
    const waitFrom = performance.now();
    while (!v.videoWidth && G === g) {
      if (performance.now() - waitFrom > 15000) throw new Error('카메라 영상이 들어오지 않아요');
      await new Promise(r => setTimeout(r, 100));
    }
    if (needPose) { if (g.vs && game !== 'balloon') g.tracks = [MOTION.track(), MOTION.track()]; else g.track = MOTION.track(); if (g.vs && game === 'balloon') g.tracks = [MOTION.track(), MOTION.track()]; }
    let k = 0;
    const step = async () => {
      if (!v.videoWidth) return;
      if (g.hands) { handsResult = VISION.detectHands(v); readHands(g, v.videoWidth / v.videoHeight); }
      /* 풍선 놀이에서 손 인식과 함께 돌 때는 몸 인식(마스크·머리띠용)을 한 번 걸러 한다 */
      if (needPose && (!g.hands || k++ % 2 === 0)) pushPose(g, VISION.detectPose(v));
    };
    await Promise.race([step(), limit(30000)]);
    if (G !== g) return;
    if (g.track) g.lm = g.track.sample();
    showLoad(false); g.phase = 'calib'; g.t0 = performance.now();
    MOTION.loop(() => G === g, step, MOTION.fps(g.hands ? 'hands' : g.vs ? 'vs' : undefined));
  } catch (e) {
    if (G !== g) return;
    toTouch('카메라 놀이 실패: ' + loadStep + ' 단계 (' + String(e && e.message || e).slice(0, 60) + ')');
  }
}
const NEED_BODY = { balance: 'full', poses: 'full', step: 'full', hop: 'full', trace: 'full', race: 'upper', hoop: 'waist' };
function needOf(g) { return g.game === 'move' ? (g.need || (g.routine === 'mat' ? 'side' : 'upper')) : NEED_BODY[g.game] || null; }
function stop() {
  const g = G; G = null; MOTION.hide();
  if (g && g.stream) g.stream.getTracks().forEach(t => t.stop());
  $('vid').srcObject = null; $('play').hidden = true; showLoad(false);
  try { speechSynthesis.cancel(); } catch (e) {}
  lastSpoken = ''; stopMusic();
}
const UNIT = { hoop: ['농구 점수 ', '점이에요'], race: ['별 ', '개를 모았어요'], trace: ['자세 ', '개를 해냈어요'], step: ['콩콩 점수 ', '점이에요'], hop: ['선을 ', '번 넘었어요'], move: ['동작 ', '개를 해냈어요'], balloon: ['풍선 ', '개를 터트렸어요'], balance: ['', '초 동안 버텼어요'], poses: ['동물 ', '마리를 따라 했어요'] };
function finish(n) {
  if (SUB) { SUB.done = true; SUB.result = n; return; }
  const g = G, game = g.game, s = starsFor(game, n), ms = performance.now() - g.born;
  stop();
  const r = STORE.record({ game, level: g.level, vs: false, score: n, stars: s, ms });
  const u = UNIT[game] || ['', ''];
  showEnd({ stars: s, title: s === 3 ? '최고예요!' : '참 잘했어요!', sub: u[0] + (game === 'balance' ? n.toFixed(0) : n) + u[1], r });
}
function finishVs(a, b, game = 'balloon') {
  const g = G, s = starsFor(game, Math.max(a, b)), res = vsResult(a, b), ms = performance.now() - g.born;
  stop();
  const r = STORE.record({ game, level: g.level, vs: true, score: Math.max(a, b), stars: s, ms });
  showEnd({ stars: s, title: res === 'tie' ? '비겼어요!' : (res === 'blue' ? '파랑' : '주황') + ' 승리!', sub: '파랑 ' + a + ' : ' + b + ' 주황 · 둘 다 정말 잘했어요', r, vs: true });
}
/* 결과 카드: 별이 하나씩 튀어나오고, 새 기록·새 스티커·미션을 알려 준다 */
function showEnd({ stars, title, sub, r, vs }) {
  $('endStars').innerHTML = [0, 1, 2].map(i => `<img src="img/e/star.webp" alt=""${i < stars ? '' : ' class="off"'}>`).join('');
  $('endStars').setAttribute('aria-label', '별 ' + stars + '개');
  $('endText').textContent = title; $('endSub').textContent = sub;
  $('newBest').hidden = !(r && r.isBest);
  const rw = $('reward');
  if (r && r.sticker) { $('rewardImg').src = 'img/e/' + r.sticker + '.webp'; $('rewardT').textContent = '새 스티커를 받았어요!'; $('rewardS').textContent = '스티커 북에 붙여 두었어요'; rw.hidden = false; }
  else if (r && r.mission) { $('rewardImg').src = 'img/e/' + r.mission.img + '.webp'; $('rewardT').textContent = '오늘의 미션 성공!'; $('rewardS').textContent = r.mission.text + ' · 별 2개 더'; rw.hidden = false; }
  else { const st = STORE.stickers(); $('rewardImg').src = 'img/e/gift.webp'; $('rewardT').textContent = '다음 스티커까지 별 ' + st.next + '개'; $('rewardS').textContent = '지금까지 별 ' + STORE.data.stars + '개를 모았어요'; rw.hidden = st.have >= STORE.STICKERS.length; }
  Mascot.paint($('beanEnd'), 'cheer');
  $('end').hidden = false; $('again').focus();
  FB.clear(); FB.resetCombo();
  if (r && r.sticker) setTimeout(() => FB.star(.5, .62), 900);
  if (!FB.muted) try { speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(title + (r && r.sticker ? ' 새 스티커를 받았어요' : '')), { lang: 'ko-KR' })); } catch (e) {}
  if (window.UI) UI.refresh();
}
function burst(x, y, col) { const to = SUB ? SUB.sparks : G.sparks; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28 + Math.random() * .3, sp = 4 + Math.random() * 3; to.push({ x, y, dx: Math.cos(a) * sp, dy: Math.sin(a) * sp - 1, life: 26, max: 26, c: col || ['#ffc531', '#ff5c8a', '#2fc97a', '#4f8cff'][i % 4], r: 4 + Math.random() * 4 }); } }
function drawSparks(x, list) {
  for (const s of list) { s.x += s.dx; s.y += s.dy; s.dy += .18; s.dx *= .97; const k = s.life / s.max; x.globalAlpha = Math.min(1, k * 1.5); x.fillStyle = s.c; x.beginPath(); x.arc(s.x, s.y, s.r * (.5 + k * .5), 0, 7); x.fill(); }
  x.globalAlpha = 1;
}
/* 카메라 그대로, 또는 놀이 세상(그림 배경 + 오려 낸 아이) */
function drawScene(g, x, v, view, W, H, now, lms) {
  /* 둘이 겨루기에서 한 사람이라도 안 보이면 카메라 그대로 보여 준다(안 보이는 아이가 화면에서 사라지지 않게) */
  const mask = g.world && !VISION.maskBroken && (!g.vs || lms.length === 2) ? VISION.mask : null;
  if (mask && WORLD.THEME[g.game]) {
    WORLD.backdrop(x, g.game, W, H, now);
    lms.forEach(lm => WORLD.groundShadow(x, lm, view));
    WORLD.person(x, v, view, mask, W, H, { lowEnd: MOTION.lowEnd });
  } else {
    if (view.dw < W || view.dh < H) { x.fillStyle = '#16223a'; x.fillRect(0, 0, W, H); }
    x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(v, view.ox, view.oy, view.dw, view.dh); x.restore();
  }
  if (g.costume !== 'none') lms.forEach(lm => WORLD.costume(x, lm, view, g.costume, now));
}
/* 레이싱·농구처럼 자기 장면이 있는 놀이의 작은 아이 창 */
function drawPip(g, x, v, px, py, pw, ph, W, H) {
  const mask = g.world && !VISION.maskBroken ? VISION.mask : null;
  if (mask) {
    const view = { ox: W - px - pw, oy: py, dw: pw, dh: ph, W };
    x.save(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.roundRect(px, py, pw, ph, 18); x.fill(); x.restore();
    WORLD.person(x, v, view, mask, W, H, g.sub ? { maskSrc: [g.side ? 0 : mask.width / 2, 0, mask.width / 2, mask.height] } : {});
    if (g.costume !== 'none' && g.lm) WORLD.costume(x, g.lm, view, g.costume, performance.now());
    return;
  }
  x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 18); x.clip();
  x.translate(px + pw, py); x.scale(-1, 1); x.drawImage(v, 0, 0, pw, ph); x.restore();
  x.save(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.roundRect(px, py, pw, ph, 18); x.stroke(); x.restore();
}
/* 3, 2, 1 — 숫자가 통 튀어나온다 */
function drawCount(x, n, p, W, H) {
  const r = Math.min(W, H) * .17, e = Math.min(1, p * 3.2), k = 1.35 - .35 * (1 - Math.pow(1 - e, 3)) - (p > .8 ? (p - .8) * 1.2 : 0);
  x.save(); x.translate(W / 2, H * .42); x.scale(k, k);
  x.fillStyle = 'rgba(43,37,96,.25)'; x.beginPath(); x.arc(0, 10, r, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  x.lineWidth = r * .12; x.strokeStyle = ['#2fc97a', '#ffc531', '#ff5c8a'][n - 1] || '#2fc97a'; x.beginPath(); x.arc(0, 0, r * .86, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); x.stroke();
  x.fillStyle = '#2b2560'; x.font = r * 1.15 + 'px Jua, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 0, r * .06);
  x.restore();
}

function frame(now) {
  const g = G; if (!g) return;
  const c = $('cv'), W = c.clientWidth, H = c.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const dt = Math.min(64, now - g.last); g.last = now;
  DPR = dpr;
  /* 추론(15~20fps) 사이를 보간한 좌표를 60fps 렌더에 쓴다 */
  if (g.track) g.lm = g.track.sample(now);
  if (g.tracks) g.tracks.forEach((t, i) => { g.raw[i] = t.sample(now); g.lms[i] = g.raw[i] ? g.raw[i].map(q => ({ x: (i ? 0 : .5) + q.x * .5, y: q.y, z: q.z, visibility: q.visibility })) : null; });
  const v = $('vid'), split = !!g.players;
  let view = null, hands = [], rings = [];
  if (split) vsHalves(g, x, now, dt, W, H);
  else if (g.cam && v.videoWidth) {
    view = autoView(g, v.videoWidth, v.videoHeight, W, H);
    if (g.game !== 'race' && g.game !== 'hoop') drawScene(g, x, v, view, W, H, now, (g.vs ? g.lms : [g.lm]).filter(Boolean));
    if (g.hands) (g.handList || []).forEach(h => {
      const p = mapPoint(h, view), who = g.vs ? (p.x < W / 2 ? 0 : 1) : 0;
      const q = { x: p.x, y: p.y, r: Math.max(14, Math.min(42, h.size * view.dh * .55)), hand: h.hand, who, fist: h.fist };
      rings.push({ ...q, who: g.vs ? who : -1, col: ringColor(g, q) });
      if (!h.fist) hands.push(q);
    });
    else (g.vs ? g.lms : [g.lm]).forEach((lm, who) => {
      if (!lm || g.game === 'move' || g.game !== 'balloon') return;
      const own = [];
      palmsOf(lm, view).forEach(q => { own.push(q); rings.push({ ...q, who: g.vs ? who : -1, col: ringColor(g, q) }); });
      own.forEach(q => { q.who = who; hands.push(q); });
    });
  } else if (g.game !== 'race' && g.game !== 'hoop') {
    WORLD.backdrop(x, g.game, W, H, now);
  }
  x.textAlign = 'center'; x.textBaseline = 'middle';

  const needTurn = screenMode === 'landscape' && H > W && (g.phase === 'calib' || g.phase === 'count');
  $('turn').hidden = !needTurn;
  if (needTurn) {
    say('', false); g.t0 = now; g.calibOk = null;
  } else if (g.phase === 'load') {
    say('', false);
  } else if (g.notice && now < g.t0) {
    say(g.notice, false);
  } else if (g.phase === 'calib' && g.hands) {
    const L = g.handList || [], sides = [0, 1].map(i => L.some(h => (1 - h.x < .5 ? 0 : 1) === i));
    const ok = g.vs ? sides[0] && sides[1] : L.length > 0;
    if (g.vs) { x.fillStyle = 'rgba(255, 255, 255, .9)'; x.fillRect(W / 2 - 3, 0, 6, H); }
    say(ok ? '좋아요! 손을 펴면 터지고, 주먹을 쥐면 쉬어요' : g.vs ? (!sides[0] && !sides[1] ? '두 사람 모두 손을 보여 주세요' : !sides[0] ? '파랑 친구, 손을 보여 주세요' : '주황 친구, 손을 보여 주세요') : '손바닥을 화면에 보여 주세요');
    if (ok) { g.calibOk = g.calibOk ?? now; if (now - g.calibOk > 1500) { g.phase = 'count'; g.t0 = now; } } else g.calibOk = null;
  } else if (g.phase === 'calib' && g.vs) {
    const a = NEED[g.game](g.raw[0]), b = NEED[g.game](g.raw[1]), ok = a && b;
    x.fillStyle = 'rgba(255, 255, 255, .9)'; x.fillRect(W / 2 - 3, 0, 6, H);
    say(ok ? '좋아요, 그대로 있어요' : !a && !b ? '두 사람이 왼쪽, 오른쪽에 서요' : !a ? '파랑 친구, 왼쪽에 서요' : '주황 친구, 오른쪽에 서요');
    if (ok) { g.calibOk = g.calibOk ?? now; if (now - g.calibOk > 1200) { g.phase = 'count'; g.t0 = now; } } else g.calibOk = null;
  } else if (g.phase === 'calib') {
    const ok = NEED[g.game](g.lm);
    say(ok ? '좋아요, 그대로 있어요' : (g.game === 'balloon' || g.game === 'race' ? '뒤로 가서 두 손을 보여 주세요' : g.game === 'hoop' ? '뒤로 가서 허리까지 보여 주세요' : g.game === 'move' && g.routine === 'mat' ? '몸 옆모습이 다 보이게 해요' : '뒤로 가서 온몸을 보여 주세요'));
    if (ok) { g.calibOk = g.calibOk ?? now; if (now - g.calibOk > 1200) { g.phase = 'count'; g.t0 = now; } } else g.calibOk = null;
  } else if (g.phase === 'count') {
    const left = 3 - Math.floor((now - g.t0) / 1000);
    if (left > 0 && left !== g.lastTick) { g.lastTick = left; FB.tick(); }
    if (left > 0) { say(g.game === 'balloon' ? LEVEL_TIP[g.level] : g.game === 'hop' ? HOP_TIP[g.level] : g.vs ? '같은 문제로 점수를 겨뤄요' : INTRO[g.game]); drawCount(x, left, ((now - g.t0) % 1000) / 1000, W, H); }
    else {
      g.phase = 'play'; g.t0 = now; FB.tick(true); FB.resetCombo();
      if (g.players) {
        const shared = { seq: pickShapes(g.level), chart: makeChart(20), seed: Math.random() * 4e9 >>> 0 };
        g.players.forEach(P => initPlay(P, now, shared));
      } else if (g.vs) { g.items = []; g.vsScore = [0, 0]; g.spawn = 0; }
      else initPlay(g, now);
    }
  } else if (g.phase === 'play' && split) {
    if (g.players.every(P => P.done)) finishVs(g.players[0].result, g.players[1].result, g.game);
  } else if (g.phase === 'play') playFrame(g, x, now, dt, W, H, hands, view);
  if (!G) return;

  Mascot.mount(); Mascot.show(!(g.phase === 'play' && (g.game === 'race' || g.game === 'step') || split)); if (g.phase === 'play' && g.game !== 'move') Mascot.set('active'); else if (g.phase !== 'play') Mascot.set('idle');
  /* 위치 안내 말풍선: 혼자 하는 카메라 놀이에서 몸이 너무 가깝거나 멀거나 벗어났을 때 */
  if (g.cam && g.track && !split && !g.vs && (g.phase === 'calib' || g.phase === 'count' || g.phase === 'play')) MOTION.guide(g, g.lm, needOf(g), g.phase, t => say(t, true));
  else MOTION.hide();
  if (MOTION.tickRender(now)) { x.textAlign = 'left'; x.font = '13px system-ui'; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(6, H - 26, 330, 20); x.fillStyle = '#fff'; x.fillText('화면 ' + MOTION.stats.renderFps.toFixed(0) + 'fps · 인식 ' + MOTION.stats.inferFps.toFixed(0) + 'fps (' + MOTION.stats.inferMs.toFixed(0) + 'ms) · ' + (VISION.delegate || '-') + (g.world ? ' · 세상' : ''), 12, H - 15); x.textAlign = 'center'; }
  drawRings(x, rings);
  g.sparks = g.sparks.filter(s => s.life-- > 0);
  drawSparks(x, g.sparks);
  if (G === g) requestAnimationFrame(frame);
}
function seeded(a) { return () => { a = a + 0x6D2B79F5 >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function initPlay(g, now, shared) {
  g.t0 = now; g.score = 0;
  if (g.game === 'poses') { g.seq = Array.from({ length: 5 }, (_, i) => CARDS[i % 3]).sort(() => Math.random() - .5); }
  if (g.game === 'trace') { g.seq = shared ? shared.seq : pickShapes(g.level); g.idx = 0; g.mode = 'ready'; g.modeT = now; g.hold = 0; g.miss = 0; g.okMs = 0; }
  if (g.game === 'hoop') { g.shot = {}; g.ball = null; g.px2 = .5; g.msg = null; }
  if (g.game === 'race') { g.carX = .5; g.steer = 0; g.road = 0; g.items = []; g.spawn = now + 600; g.crash = 0; g.rnd = shared ? seeded(shared.seed) : null; }
  if (g.game === 'move') moveInit(g, now);
  if (g.game === 'hop') {
    g.side = null; g.twoMs = 0; g.spanMs = 0; g.flash = null; g.center = .5; g.unit = .1;
    if (g.cam && g.lm) g.unit = Math.abs(g.lm[11].x - g.lm[12].x) || .1;
  }
  if (g.game === 'step') {
    g.chart = shared ? shared.chart.map(n => ({ ...n })) : makeChart(20); g.taps = {}; g.flash = null; g.prevState = 'center';
    if (g.cam && g.lm) { g.center = 1 - (g.lm[27].x + g.lm[28].x) / 2; g.unit = Math.abs(g.lm[11].x - g.lm[12].x) || .1; }
  }
}
const RING = ['#4f8cff', '#ff9a3c'];
/* 풍선 팡팡 난이도: easy 아무 풍선이나, mid 빨간 풍선만, hard 파랑은 왼손·분홍은 오른손 */
const BCOL = { red: '#ff4d5e', blue: '#4f8cff', pink: '#ff7eb6', yellow: '#ffc531', green: '#2fc97a', purple: '#9b6bff' };
const HAND_COL = { L: BCOL.blue, R: BCOL.pink };
function ringColor(g, q) { return g.game === 'balloon' && g.level === 'hard' ? HAND_COL[q.hand] : null; }
function balloonColor(level, rnd = Math.random) {
  if (level === 'hard') return rnd() < .5 ? 'blue' : 'pink';
  if (level === 'mid') return rnd() < .45 ? 'red' : ['blue', 'yellow', 'green', 'purple'][rnd() * 4 | 0];
  return ['red', 'blue', 'pink', 'yellow', 'green', 'purple'][rnd() * 6 | 0];
}
/* 닿은 손바닥들로 결과를 정한다: pop 득점, wrong 감점(중급은 다른 색, 고급은 반대 손) */
function balloonHit(level, color, touching) {
  if (!touching.length) return null;
  if (level === 'mid') return color === 'red' ? 'pop' : 'wrong';
  if (level === 'hard') return touching.some(p => p.hand === (color === 'blue' ? 'L' : 'R')) ? 'pop' : 'wrong';
  return 'pop';
}
function drawBalloon(x, cx, cy, r, color) {
  const c = BCOL[color];
  x.save();
  x.strokeStyle = 'rgba(35, 57, 91, .55)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(cx, cy + r * 1.18); x.quadraticCurveTo(cx - r * .25, cy + r * 1.6, cx + r * .1, cy + r * 2.1); x.stroke();
  x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r * .86, r, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(cx - r * .14, cy + r * 1.18); x.lineTo(cx + r * .14, cy + r * 1.18); x.lineTo(cx, cy + r * .98); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255, 255, 255, .55)'; x.beginPath(); x.ellipse(cx - r * .32, cy - r * .38, r * .16, r * .28, -.5, 0, 7); x.fill();
  x.lineWidth = 3; x.strokeStyle = 'rgba(35, 57, 91, .35)'; x.beginPath(); x.ellipse(cx, cy, r * .86, r, 0, 0, 7); x.stroke();
  x.restore();
}
function balloonStep(g, x, b, pts, r, now, onPop) {
  const touching = pts.filter(p => (b.side === undefined || p.who === b.side) && Math.hypot(p.x - b.x, p.y - b.y) < r * .8 + p.r);
  const res = balloonHit(g.level, b.c, touching);
  if (res === 'pop') { onPop(1); burst(b.x, b.y); FB.hit(); return false; }
  if (res === 'wrong') { onPop(-1); FB.miss(); g.msg = { t: now, text: g.level === 'hard' ? (b.c === 'blue' ? '파랑은 왼손! -1' : '분홍은 오른손! -1') : '빨간 풍선만! -1', x: b.x, y: b.y }; return false; }
  if (res === 'pass' && !b.warned) { b.warned = true; FB.miss(); g.msg = { t: now, text: b.c === 'blue' ? '왼손으로!' : '오른손으로!', x: b.x, y: b.y }; }
  drawBalloon(x, b.x, b.y, r, b.c);
  return true;
}
function drawMsg(g, x, now) {
  if (!g.msg || now - g.msg.t > 700) return;
  x.font = '28px Jua, sans-serif'; x.lineWidth = 5; x.strokeStyle = '#fff'; x.strokeText(g.msg.text, g.msg.x, g.msg.y - 50);
  x.fillStyle = '#2b2560'; x.fillText(g.msg.text, g.msg.x, g.msg.y - 50);
}
const LEVEL_TIP = { easy: '손을 펴서 풍선을 터트려요!', mid: '빨간 풍선만 터트려요!', hard: '파랑은 왼손, 분홍은 오른손! 틀리면 -1' };
function drawRings(x, rings) {
  rings.forEach(q => {
    x.save();
    if (q.fist) {
      x.setLineDash([6, 6]); x.lineWidth = 4; x.strokeStyle = 'rgba(255, 255, 255, .85)';
      x.beginPath(); x.arc(q.x, q.y, q.r * .8, 0, 7); x.stroke();
      x.setLineDash([]); x.fillStyle = 'rgba(60, 70, 90, .35)'; x.fill();
      x.restore(); return;
    }
    x.shadowColor = 'rgba(0, 0, 0, .35)'; x.shadowBlur = 6;
    const col = q.col || (q.who >= 0 ? RING[q.who] : null);
    x.fillStyle = col ? col + '40' : 'rgba(255, 255, 255, .22)';
    x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill();
    x.lineWidth = 4; x.strokeStyle = '#ffffff'; x.stroke();
    if (q.col) { x.shadowBlur = 0; x.lineWidth = 4; x.strokeStyle = q.col; x.beginPath(); x.arc(q.x, q.y, q.r - 4, 0, 7); x.stroke(); }
    else if (q.who >= 0) { x.shadowBlur = 0; x.lineWidth = 3; x.strokeStyle = RING[q.who]; x.beginPath(); x.arc(q.x, q.y, q.r - 4, 0, 7); x.stroke(); }
    x.restore();
  });
}
/* 둘이 겨루기(풍선 외): 화면 반쪽마다 그 쪽 사람의 영상과 놀이를 따로 그린다 */
function vsHalves(g, x, now, dt, W, H) {
  const half = W / 2, v = $('vid');
  g.players.forEach((P, i) => {
    P.cam = g.cam; P.lm = g.raw[i];
    x.save(); x.translate(i * half, 0); x.beginPath(); x.rect(0, 0, half, H); x.clip();
    let view = null; const hands = [], rings = [];
    if (g.cam && v.videoWidth) {
      const c = cropHalf(v, i);
      view = coverView(c.width, c.height, half, H);
      const mask = g.world && !VISION.maskBroken ? VISION.mask : null;
      if (g.game === 'race' || g.game === 'hoop') { /* 놀이가 자기 장면을 그린다 */ }
      else if (mask && P.lm && WORLD.THEME[g.game]) { WORLD.backdrop(x, g.game, half, H, now); WORLD.person(x, c, view, mask, half, H, { maskSrc: [i ? 0 : mask.width / 2, 0, mask.width / 2, mask.height], lowEnd: MOTION.lowEnd }); }
      else { x.save(); x.translate(half, 0); x.scale(-1, 1); x.drawImage(c, view.ox, view.oy, view.dw, view.dh); x.restore(); }
      if (g.costume !== 'none' && P.lm && g.game !== 'race' && g.game !== 'hoop') WORLD.costume(x, P.lm, view, g.costume, now);

    } else if (g.game !== 'race' && g.game !== 'hoop') WORLD.backdrop(x, g.game, half, H, now);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (g.phase === 'play' && !P.done) {
      SUB = P;
      try { playFrame(P, x, now, dt, half, H, hands, view); } finally { SUB = null; }
      x.textAlign = 'center'; x.textBaseline = 'middle';
    }
    drawRings(x, rings);
    P.sparks = P.sparks.filter(s => s.life-- > 0);
    drawSparks(x, P.sparks);
    if (g.phase === 'play') {
      const t = ['파랑', '주황'][i] + ' ' + (P.done ? P.result : P.score);
      x.font = '26px Jua, sans-serif';
      const w = x.measureText(t).width + 32, y0 = 72;
      x.fillStyle = RING[i]; x.beginPath(); x.roundRect(half / 2 - w / 2, y0, w, 40, 20); x.fill();
      x.lineWidth = 3; x.strokeStyle = '#2b2560'; x.stroke();
      x.fillStyle = '#ffffff'; x.fillText(t, half / 2, y0 + 21);
      if (P.done) {
        x.fillStyle = 'rgba(255, 255, 255, .82)'; x.fillRect(0, H * .4, half, 70);
        x.font = '28px Jua, sans-serif'; x.fillStyle = '#2b2560'; x.fillText('다 했어요! 친구를 기다려요', half / 2, H * .4 + 36);
      }
    }
    x.restore();
  });
  x.fillStyle = 'rgba(255, 255, 255, .9)'; x.fillRect(half - 3, 0, 6, H);
  if (g.phase === 'play') { hud(''); say('', false); }
}
const FALL = 1800, KIND = { center: '두 발 모아요', both: '두 발 벌려요', left: '왼쪽으로 콩', right: '오른쪽으로 콩' };
function stepState(g, now) {
  if (g.cam) {
    if (!g.lm || !fullBody(g.lm)) return null;
    return footState(1 - g.lm[27].x, 1 - g.lm[28].x, g.center, g.unit);
  }
  const rec = k => now - (g.taps[k] ?? -1e9) < 400;
  if (rec('left') && rec('right')) return 'both';
  if (now - (g.taps.last ?? -1e9) > 400) return null;
  return g.taps.lastKind;
}
function stepFrame(g, x, now, W, H) {
  const t = now - g.t0, lineY = H * .72, lane = [W / 6, W / 2, W * 5 / 6], laneW = W / 3 - 8, state = stepState(g, now);
  const lit = state === 'both' ? [0, 2] : state === 'left' ? [0] : state === 'right' ? [2] : state === 'center' ? [1] : [];
  lane.forEach((lx, i) => {
    x.fillStyle = lit.includes(i) ? 'rgba(255,197,49,.55)' : 'rgba(255,255,255,.22)';
    x.beginPath(); x.roundRect(lx - laneW / 2, 70, laneW, H - 70, 22); x.fill();
  });
  x.fillStyle = '#fff'; x.fillRect(0, lineY - 8, W, 16); x.fillStyle = '#ff5c8a'; x.fillRect(0, lineY - 4, W, 8);
  const size = Math.min(W / 3.6, 92);
  for (const n of g.chart) {
    const d = n.t - t;
    if (!n.beeped && d <= 0) { n.beeped = true; beep(n.kind === 'center' ? 520 : 780, 70); }
    if (!n.done && d < -400) { n.done = true; g.combo = 0; g.flash = { t: now, text: '앗!' }; }
    if (!n.done && Math.abs(d) <= 400 && state === n.kind) {
      const q = judge(d); n.done = true;
      g.score += q === 2 ? 2 : 1; g.combo = (g.combo || 0) + 1;
      g.flash = { t: now, text: q === 2 ? '최고!' : '좋아요!' };
      burst(n.kind === 'left' ? lane[0] : n.kind === 'right' ? lane[2] : lane[1], lineY); FB.hit();
    }
    if (n.done || d > FALL) continue;
    const y = lineY - d / FALL * (lineY - 70);
    if (n.kind === 'center') drawDot(x, lane[1], y, size);
    if (n.kind === 'left' || n.kind === 'both') drawArrow(x, lane[0], y, size, -1, n.kind === 'both' ? '#4f8cff' : '#ff5c8a', n.kind === 'both' ? '#2f63d0' : '#d93a69');
    if (n.kind === 'right' || n.kind === 'both') drawArrow(x, lane[2], y, size, 1, n.kind === 'both' ? '#4f8cff' : '#ff5c8a', n.kind === 'both' ? '#2f63d0' : '#d93a69');
  }
  const next = g.chart.find(n => !n.done);
  hud(g.score + '점', 'feet');
  say(next ? KIND[next.kind] : '', false);
  if (g.flash && now - g.flash.t < 500) { const k = 1 + (1 - (now - g.flash.t) / 500) * .3; x.save(); x.translate(W / 2, H * .55); x.scale(k, k); x.font = '52px Jua, sans-serif'; x.lineWidth = 10; x.strokeStyle = '#fff'; x.strokeText(g.flash.text, 0, 0); x.fillStyle = '#2b2560'; x.fillText(g.flash.text, 0, 0); x.restore(); }
  if (!next && t > g.chart[g.chart.length - 1].t + 800) finish(g.score);
}
const HOP_LEN = 20, HOP_TIP = { easy: '두 발 모아 선을 좌우로 넘어요', hard: '한 발로 선을 좌우로 넘어요' };
function hopFrame(g, x, now, dt, W, H, view) {
  const el = (now - g.t0) / 1000, rest = Math.max(0, HOP_LEN - el);
  /* 선은 언제나 화면 한가운데. 카메라 좌표로는 화면 가운데에 해당하는 곳을 기준으로 판정한다 */
  const lx = W / 2;
  if (g.cam && view) g.center = 1 - (view.W / 2 - view.ox) / view.dw;
  let side = null, body = true;
  if (g.cam) {
    body = !!g.lm && fullBody(g.lm);
    if (body) { side = hopSide(g.lm, g.center, g.unit, g.level); g.spanMs += dt; if (g.level === 'hard' && !oneLeg(g.lm)) g.twoMs += dt; }
  } else if (g.down) side = g.down.x < lx ? 'L' : 'R';
  g.down = null;
  /* 카메라 놀이에서는 새 쪽에 hopDwellMs 동안 머물러야 넘은 것으로 본다(선 근처에서 좌표가 튀어 두 번 세는 것 방지) */
  if (side && side !== g.side && g.cam) { if (g.pend !== side) { g.pend = side; g.pendT = now; } if (now - g.pendT < PA.config.hopDwellMs[PA.level]) side = null; }
  else g.pend = null;
  if (side && side !== g.side) {
    g.pend = null;
    if (g.side) {
      /* 고급: 지난번 넘은 뒤로 두 발로 있던 시간이 절반을 넘으면 한 발 뛰기가 아니다(추론 속도와 상관없이 비율로 본다) */
      if (g.level === 'hard' && g.cam && g.spanMs > 150 && g.twoMs > g.spanMs * .5) { g.flash = { t: now, text: '한 발로 뛰어요!', bad: true }; FB.miss(); }
      else { g.score++; g.flash = { t: now, text: '+1' }; FB.hit(); burst(side === 'L' ? lx / 2 : (lx + W) / 2, H * .8); }
    }
    g.side = side; g.twoMs = 0; g.spanMs = 0;
  }
  /* 양쪽 칸: 지금 서 있는 쪽은 노랗게, 다음에 갈 쪽에는 화살표 */
  const top = H * .2, floor = H * .72;
  x.fillStyle = g.side === 'L' ? 'rgba(255,207,63,.5)' : 'rgba(255,255,255,.25)'; x.fillRect(0, floor, lx, H - floor);
  x.fillStyle = g.side === 'R' ? 'rgba(255,207,63,.5)' : 'rgba(255,255,255,.25)'; x.fillRect(lx, floor, W - lx, H - floor);
  x.save(); x.lineCap = 'round';
  x.strokeStyle = '#ffffff'; x.lineWidth = 16; x.beginPath(); x.moveTo(lx, floor); x.lineTo(lx, H); x.stroke();
  x.strokeStyle = '#ff5c8a'; x.lineWidth = 8; x.setLineDash([26, 18]); x.lineDashOffset = -now / 30; x.beginPath(); x.moveTo(lx, floor); x.lineTo(lx, H); x.stroke();
  x.restore();
  const to = g.side === 'L' ? 'R' : g.side === 'R' ? 'L' : null, as = Math.min(W / 5, 90), bob = Math.sin(now / 160) * 8;
  if (to !== 'R') drawArrow(x, lx / 2 + bob, (floor + H) / 2, as, -1);
  if (to !== 'L') drawArrow(x, (lx + W) / 2 - bob, (floor + H) / 2, as, 1);
  /* 남은 시간 막대와 큰 숫자 */
  const bw = W * .6, bx = (W - bw) / 2, by = top - 26;
  pill(x, bx, by, bw, 18, rest / HOP_LEN, rest < 5 ? '#ff5c8a' : '#2fc97a');
  x.font = Math.min(W, H) * .2 + 'px Jua, sans-serif'; x.lineWidth = 8; x.strokeStyle = '#fff';
  x.strokeText(g.score, W / 2, H * .38); x.fillStyle = '#2b2560'; x.fillText(g.score, W / 2, H * .38);
  if (g.flash && now - g.flash.t < 600) {
    x.font = '40px Jua, sans-serif'; x.fillStyle = g.flash.bad ? '#e8384f' : '#ff9a3c';
    x.fillText(g.flash.text, g.flash.bad ? W / 2 : g.side === 'L' ? lx / 2 : (lx + W) / 2, H * .64 - (now - g.flash.t) / 12);
  }
  hud(g.score + ' · ' + Math.ceil(rest) + '초', 'frog');
  say(!body ? '온몸이 보이게 서요' : g.cam ? HOP_TIP[g.level] : '선 양쪽을 번갈아 눌러요', false);
  if (el >= HOP_LEN) finish(g.score);
}
/* 아침 몸풀기 시범 그림: 관절 좌표(발 아래 0, 위로 음수)를 두 장면 사이로 움직여 보여 준다 */
function frontFig(o = {}) {
  const sq = o.squat || 0, dn = sq * .32, sp = o.spread || 0, lean = (o.lean || 0) * Math.PI / 180;
  const hip = [0, -.9 + dn], P = {};
  const rot = (x, y) => { const dx = x - hip[0], dy = y - hip[1]; return [hip[0] + dx * Math.cos(lean) - dy * Math.sin(lean), hip[1] + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
  P.hipL = [-.12, hip[1]]; P.hipR = [.12, hip[1]];
  P.anL = [-.1 - sp * .28, 0]; P.anR = [.1 + sp * .28, 0];
  P.knL = [-.12 - sp * .14 - sq * .12, -.45 + sq * .1]; P.knR = [.12 + sp * .14 + sq * .12, -.45 + sq * .1];
  if (o.tree) { P.anR = [.02, -.5]; P.knR = [.3, -.6]; }
  const arms = o.arms || 'down', A = {
    down: [[-.26, -1.08], [-.28, -.82]], up: [[-.24, -1.62], [-.18, -1.9]], wide: [[-.4, -1.5], [-.56, -1.68]], chest: [[-.26, -1.12], [-.06, -1.2]], hands: [[-.24, -1.1], [-.04, -1.12]]
  }[arms];
  const up = (x, y) => rot(x, y + dn);
  P.shL = up(-.2, -1.35); P.shR = up(.2, -1.35); P.neck = up(0, -1.38); P.head = up(0, -1.55);
  P.elL = up(A[0][0], A[0][1]); P.wrL = up(A[1][0], A[1][1]); P.elR = up(-A[0][0], A[0][1]); P.wrR = up(-A[1][0], A[1][1]);
  P.mid = rot(0, hip[1]);
  return { P, L: [['wrL', 'elL', 'shL', 'shR', 'elR', 'wrR'], ['neck', 'mid'], ['hipL', 'hipR'], ['hipL', 'knL', 'anL'], ['hipR', 'knR', 'anR']] };
}
function sideFig(P) { return { P, L: [['wr', 'el', 'sh', 'hip', 'kn', 'an'], ['sh', 'head']] }; }
const LIE = { head: [-.78, -.09], sh: [-.58, -.07], el: [-.33, -.04], wr: [-.08, -.03], hip: [-.06, -.07] };
const DEMO = {
  reach: [frontFig({ arms: 'down' }), frontFig({ arms: 'up' })],
  sideL: [frontFig({ arms: 'up' }), frontFig({ arms: 'up', lean: -16 })],
  sideR: [frontFig({ arms: 'up' }), frontFig({ arms: 'up', lean: 16 })],
  squat: [frontFig({ arms: 'chest' }), frontFig({ arms: 'chest', squat: 1 })],
  jack: [frontFig({ arms: 'down' }), frontFig({ arms: 'wide', spread: 1 })],
  tree: [frontFig({ arms: 'hands' }), frontFig({ arms: 'hands', tree: true })],
  bridge: [sideFig({ ...LIE, kn: [.26, -.38], an: [.46, -.02] }), sideFig({ ...LIE, hip: [-.05, -.34], kn: [.28, -.44], an: [.46, -.02] })],
  plank: [sideFig({ head: [-.6, -.1], sh: [-.46, -.08], el: [-.46, -.03], wr: [-.25, -.03], hip: [-.05, -.06], kn: [.3, -.04], an: [.62, -.03] }),
    sideFig({ head: [-.66, -.5], sh: [-.5, -.4], el: [-.5, -.04], wr: [-.3, -.03], hip: [0, -.3], kn: [.33, -.18], an: [.66, -.05] })],
  legRaise: [sideFig({ ...LIE, hip: [0, -.07], kn: [.4, -.07], an: [.8, -.07] }), sideFig({ ...LIE, hip: [0, -.07], kn: [.1, -.46], an: [.18, -.86] })],
  fold: [sideFig({ head: [-.06, -.74], sh: [-.06, -.56], el: [.08, -.38], wr: [.28, -.3], hip: [0, -.08], kn: [.4, -.08], an: [.8, -.06] }),
    sideFig({ head: [.44, -.36], sh: [.3, -.32], el: [.5, -.2], wr: [.74, -.12], hip: [0, -.08], kn: [.4, -.08], an: [.8, -.06] })]
};
function drawDemo(x, id, cx, cy, size, now, kind) {
  const [A, B] = DEMO[id], per = kind === 'rep' ? 1800 : 3200, ph = (now % per) / per;
  const t = kind === 'rep' ? (1 - Math.cos(ph * Math.PI * 2)) / 2 : Math.min(1, ph * 3);
  const side0 = !DEMO[id][0].P.neck, s = size / (side0 ? 1.75 : 2.1), mix = k => [A.P[k][0] + (B.P[k][0] - A.P[k][0]) * t, A.P[k][1] + (B.P[k][1] - A.P[k][1]) * t];
  const side = !A.P.neck, bx = cx, by = cy + size * (side ? .2 : .42);
  const pt = k => { const q = mix(k); return [bx + q[0] * s, by + q[1] * s]; };
  x.save();
  x.fillStyle = 'rgba(255, 255, 255, .9)'; x.strokeStyle = '#2b2560'; x.lineWidth = 3;
  x.beginPath(); x.roundRect(cx - size / 2, cy - size / 2, size, size, 18); x.fill(); x.stroke();
  x.strokeStyle = '#8fdc72'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - size * .42, by + 3); x.lineTo(cx + size * .42, by + 3); x.stroke();
  x.strokeStyle = '#ff5c8a'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = Math.max(5, size * .05);
  A.L.forEach(line => { x.beginPath(); line.forEach((k, i) => { const p = pt(k); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); });
  const h = pt('head'); x.fillStyle = '#ff5c8a'; x.beginPath(); x.arc(h[0], h[1], s * .12, 0, 7); x.fill();
  x.restore();
}
const COUNT_WORD = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'];
function moveInit(g, now) {
  const R = ROUTINES.find(r => r.id === g.routine) || ROUTINES[0];
  startMusic();
  g.list = R.list; g.mi = 0; g.score = 0; g.stage = 'ready'; g.stageT = now; g.rep = { armed: false }; g.cnt = 0; g.hold = 0; g.spoke = 0;
}
function moveFrame(g, x, now, dt, W, H, view) {
  const id = g.list[g.mi], M = MOVES[id], el = now - g.stageT, v = $('vid');
  const asp = g.cam && v.videoWidth ? v.videoWidth / v.videoHeight : 1, wide = W > H;
  const seen = !g.cam || (M.side ? sideBody(g.lm) : M.body === 'upper' ? upperCore(g.lm) : fullBody(g.lm));
  g.need = M.side ? 'side' : M.body === 'upper' ? 'upper' : 'full';
  const goal = M.n + (M.kind === 'rep' ? '회' : '초');
  hud((g.mi + 1) + ' / ' + g.list.length, 'sun');
  /* 이름표 */
  x.font = (wide ? 30 : 28) + 'px Jua, sans-serif';
  const title = M.name + ' ' + goal, tw = x.measureText(title).width + 36;
  x.fillStyle = '#ffc531'; x.strokeStyle = '#2b2560'; x.lineWidth = 3;
  x.beginPath(); x.roundRect(W / 2 - tw / 2, 58, tw, 46, 23); x.fill(); x.stroke();
  x.fillStyle = '#2b2560'; x.fillText(title, W / 2, 82);
  if (g.stage === 'ready') {
    const size = Math.min(W * .62, H * .5, H - 230);
    drawDemo(x, id, W / 2, Math.max(H * .48, 116 + size / 2), size, now, M.kind);
    const wait = Math.min(10000, Math.max(5500, M.cue.length * 150)), left = Math.ceil((wait - el) / 1000);
    say((g.mi ? '다음은 ' : '') + M.name + ' ' + goal + (left > 0 ? ' · ' + left : ''), false);
    if (el >= 0 && !g.introSaid) { g.introSaid = true; say(M.cue, true); }
    Mascot.set('idle');
    if (el >= wait) { g.stage = 'go'; g.stageT = now; g.rep = { armed: false }; g.cnt = 0; g.hold = 0; g.spoke = 0; g.okMs = 0; g.offT = 0; g.down = null; g.det = PA.detector(M.act); g.lastGood = now; FB.tick(true); Mascot.set('active'); }
    return;
  }
  /* 시범 그림은 구석에 작게 */
  const ds = Math.min(W, H) * (wide ? .3 : .34);
  drawDemo(x, id, wide ? W - ds / 2 - 12 : W - ds / 2 - 10, 120 + ds / 2, ds, now, M.kind);
  let done = false;
  /* 히스테리시스 판정기: 들어가는 기준과 풀리는 기준이 다르고, 최소 유지 시간이 지나야 바뀐다 */
  const det = g.det || (g.det = PA.detector(M.act));
  const st = g.cam ? det.update(seen ? g.lm : null, now, asp) : { on: false, rep: false, progress: 0 };
  Mascot.set('active');
  if (st.on || st.rep) g.lastGood = now;
  if (g.cam && now - g.lastGood > 7000) { g.lastGood = now; Mascot.set('encourage'); }
  if (M.kind === 'rep') {
    let hit = false;
    if (g.cam) hit = st.rep;
    else if (g.down) hit = true;
    /* 진행 게이지: 지금 자세가 1회 기준에 얼마나 가까운지 */
    if (g.cam) PA.drawBar(x, 14, H * .3, 34, Math.min(H * .34, H - H * .3 - 150), st.progress, st.on);
    if (hit) { g.cnt++; FB.hit(); burst(W / 2, H * .42); say(COUNT_WORD[g.cnt - 1] || String(g.cnt), true); }
    x.font = Math.min(W, H) * .24 + 'px Jua, sans-serif'; x.lineWidth = 10; x.strokeStyle = '#fff';
    const t = g.cnt + ' / ' + M.n; x.strokeText(t, W / 2, H * .44); x.fillStyle = '#2b2560'; x.fillText(t, W / 2, H * .44);
    if (!hit && !seen) say(M.side ? '몸 옆모습이 다 보이게 해요' : '온몸이 보이게 서요', false);
    else if (!hit && el > 600 && g.cnt === 0) say(M.tip, false);
    done = g.cnt >= M.n;
  } else {
    /* 판정기가 '들어감'일 때만 센다(최소 유지 시간 뒤 시작, 풀림 기준 아래로 잠깐 넘게 내려가면 멈춤). 멈추면 채우던 1초는 버린다 */
    const raw = g.cam ? st.on : !!g.holding;
    const ok = raw;
    if (ok) g.hold += dt;
    else if (g.hold % 1000) { g.hold = Math.floor(g.hold / 1000) * 1000; }
    if (!raw && g.spoke > 0 && g.spoke < M.n && now - g.offT > 6000) { g.offT = now; say('괜찮아요. 다시 자세를 잡아 볼게요.', true); }
    const sec = Math.floor(g.hold / 1000);
    if (sec > g.spoke && sec <= M.n) { g.spoke = sec; if (sec < M.n) FB.tick(); say(COUNT_WORD[sec - 1] || String(sec), true); }
    const r = Math.min(W, H) * .17, cx = W / 2, cy = H * .44;
    x.lineWidth = r * .22; x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
    x.strokeStyle = ok ? '#2fc97a' : '#ff9a3c'; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, g.hold / (M.n * 1000))); x.stroke();
    /* 바깥 얇은 고리: 지금 자세가 목표에 얼마나 가까운지(맞으면 초록으로 꽉 참) */
    if (g.cam) { const R2 = r * 1.38; x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(cx, cy, R2, 0, 7); x.stroke(); x.strokeStyle = ok ? '#2fc97a' : '#ffc531'; x.beginPath(); x.arc(cx, cy, R2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (ok ? 1 : st.progress)); x.stroke(); }
    x.font = r * 1.1 + 'px Jua, sans-serif'; x.lineWidth = 8; x.strokeStyle = '#fff';
    x.strokeText(Math.min(sec, M.n), cx, cy + 4); x.fillStyle = '#2b2560'; x.fillText(Math.min(sec, M.n), cx, cy + 4);
    if (!ok && g.spoke === 0) say(!seen ? (M.side ? '몸 옆모습이 다 보이게 해요' : '온몸이 보이게 서요') : M.tip, false);
    else if (!ok) say('자세를 다시 잡아요', false);
    done = g.hold >= M.n * 1000;
  }
  /* 목표 영역: 손을 어디까지, 엉덩이를 어디까지, 몸을 어느 쪽으로(숫자 위에 그려 몸을 가리지 않게) */
  if (g.cam && view && g.lm && seen) PA.drawZone(x, det, g.lm, p => mapPoint(p, view), asp);
  /* 판정이 안 될 때를 위해: 카메라 놀이에서는 화면을 누르면 다음 동작으로 */
  x.font = '18px Jua, sans-serif'; x.fillStyle = 'rgba(35,57,91,.85)';
  if (g.cam) x.fillText('잘 안 세어지면 화면을 눌러 다음 동작으로', W / 2, H - 128);
  else x.fillText(M.kind === 'rep' ? '한 번 할 때마다 화면을 눌러요' : '버티는 동안 화면을 꾹 눌러요', W / 2, H - 128);
  const skip = g.cam && g.down && el > 1500; g.down = null;
  const timeout = el > (M.kind === 'rep' ? 70000 : 50000);
  if (done || skip || timeout) {
    if (done) { g.score++; FB.star(.5, .35); burst(W / 2, H * .3); burst(W / 3, H * .5); burst(W * 2 / 3, H * .5); }
    g.mi++; g.introSaid = false; g.stage = 'ready'; g.stageT = now + (done ? 900 : 0); g.det = null;
    if (done) say(['좋아요. 천천히 자세를 풀어요.', '잘하셨어요. 숨을 한 번 깊게 내쉬어요.', '아주 좋아요. 몸의 느낌을 느껴 보세요.'][g.mi % 3], true);
    if (g.mi >= g.list.length) { g.mi = g.list.length - 1; finish(g.score); }
  }
}
function musicLabel() { const b = $('musicBtn'); if (!b) return; b.setAttribute('aria-pressed', String(MUSIC.on)); b.querySelector('img').src = 'img/e/' + (MUSIC.on ? 'music' : 'mute') + '.webp'; b.querySelector('span').textContent = MUSIC.on ? '배경 음악 켜짐' : '배경 음악 꺼짐'; }
$('musicBtn').addEventListener('click', () => { MUSIC.on = !MUSIC.on; try { localStorage.setItem('kk-music', MUSIC.on ? 'on' : 'off'); } catch (e) {} musicLabel(); });
musicLabel();
const outlineCache = new Map();
function outlineFor(p, W, H, dpr) {
  const key = p.id + W + 'x' + H; if (outlineCache.has(key)) return outlineCache.get(key);
  const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const wide = W > H, s = wide ? H * .25 : Math.min(H * .29, W * .6), ox = W / 2, oy = H * (wide ? .47 : .52), J = shapeJoints(p), P = a => [ox + a[0] * s, oy + a[1] * s];
  const line = (pts, w) => { x.lineWidth = w; x.beginPath(); pts.forEach((q, i) => { const r = P(q); i ? x.lineTo(r[0], r[1]) : x.moveTo(r[0], r[1]); }); x.stroke(); };
  const body = extra => {
    x.lineCap = 'round'; x.lineJoin = 'round';
    line([J.sL, J.eL, J.wL], s * .13 + extra); line([J.sR, J.eR, J.wR], s * .13 + extra);
    line([J.hL, J.kL, J.aL], s * .17 + extra); line([J.hR, J.kR, J.aR], s * .17 + extra);
    line([J.sL, J.sR], s * .14 + extra); line([J.hL, J.hR], s * .2 + extra);
    line([[J.sc[0], J.sc[1]], J.hc], s * (p.side ? .3 : .4) + extra);
    line([J.sc, J.head], s * .1 + extra);
    const h = P(J.head); x.beginPath(); x.arc(h[0], h[1], s * .15 + extra / 2, 0, 7); x.fill();
  };
  x.strokeStyle = x.fillStyle = '#fff'; body(Math.max(7, s * .025));
  x.globalCompositeOperation = 'destination-out'; body(0);
  outlineCache.set(key, c); return c;
}
const HOLD_MS = 3000;
const SEG_LINE = { aL: [11, 13], fL: [13, 15], aR: [12, 14], fR: [14, 16], tL: [23, 25], sL: [25, 27], tR: [24, 26], sR: [26, 28] };
function traceFrame(g, x, now, dt, W, H, view) {
  const p = g.seq[g.idx], dpr = DPR;
  const v = g.v || $('vid'), aspect = g.cam && v.videoWidth ? v.videoWidth / v.videoHeight : 1;
  const r = g.cam ? (g.lm && fullBody(g.lm) ? matchShape(g.lm, p, aspect) : { ok: false, bad: [] }) : { ok: !!g.holding, bad: [] };
  x.save();
  const art = outlineFor(p, W, H, dpr);
  const tint = r.ok ? '#ffc531' : '#39d353';
  const tmp = g.tint || (g.tint = document.createElement('canvas'));
  tmp.width = art.width; tmp.height = art.height;
  const t = tmp.getContext('2d'); t.drawImage(art, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = tint; t.fillRect(0, 0, tmp.width, tmp.height);
  x.drawImage(tmp, 0, 0, W, H); x.restore();
  if (view && g.lm && r.bad.length) {
    x.strokeStyle = '#ff4d4d'; x.lineWidth = 7; x.lineCap = 'round';
    r.bad.forEach(k => { const q = SEG_LINE[k]; if (!q) return; const a = mapPoint(g.lm[q[0]], view), b = mapPoint(g.lm[q[1]], view); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); });
  }
  const el = now - g.modeT;
  const next = ok => {
    if (ok) { g.score++; burst(W / 2, H * .4); FB.star(.5, .4); }
    else FB.miss();
    g.mode = 'rest'; g.modeT = now; g.lastOk = ok;
  };
  if (g.mode === 'ready') {
    hud((g.idx + 1) + ' / 5 · ' + p.fit, 'lotus');
    say(p.name + ' 따라 해요 ' + Math.max(1, Math.ceil(5 - el / 1000)) + '초', false);
    if (el < 300) say(p.name + ' 따라 해요', true);
    g.okMs = r.ok ? g.okMs + dt : 0;
    if (g.okMs > 300) { g.mode = 'hold'; g.modeT = now; g.hold = 0; g.miss = 0; beep(660, 120); }
    else if (el >= 5000) next(false);
  } else if (g.mode === 'hold') {
    if (r.ok) { g.hold += dt; g.miss = 0; } else g.miss += dt;
    const bw = W * .7, bx = (W - bw) / 2, by = H * (W > H ? .75 : .86);
    pill(x, bx, by, bw, 24, Math.min(1, g.hold / HOLD_MS), '#ffc531');
    say(r.ok ? '그대로! ' + Math.max(1, Math.ceil((HOLD_MS - g.hold) / 1000)) + '초' : '다시 맞춰요', false);
    if (g.hold >= HOLD_MS) next(true); else if (g.miss > 1500) next(false);
  } else {
    say(g.lastOk ? '참 잘했어요!' : '괜찮아요, 다음 자세!', false);
    if (el > 1300) {
      g.idx++; g.mode = 'ready'; g.modeT = now; g.okMs = 0; lastSpoken = '';
      if (g.idx >= g.seq.length) finish(g.score);
    }
  }
}
function drawCar(x, cx, cy, w, tilt) {
  const h = w * 1.7;
  x.save(); x.translate(cx, cy); x.rotate(tilt);
  x.fillStyle = '#2b2560'; [[-.62, -.32], [.42, -.32], [-.62, .18], [.42, .18]].forEach(([a, b]) => x.fillRect(a * w, b * h, w * .2, h * .22));
  x.fillStyle = '#ff4d5e'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, w * .28); x.fill();
  x.fillStyle = '#d9f3ff'; x.beginPath(); x.roundRect(-w * .32, -h * .24, w * .64, h * .24, 6); x.fill();
  x.fillStyle = '#ffc531'; x.fillRect(-w * .36, -h * .49, w * .18, h * .05); x.fillRect(w * .18, -h * .49, w * .18, h * .05);
  x.restore();
}
function raceFrame(g, x, now, dt, W, H, view) {
  const LEN = 45, el = (now - g.t0) / 1000, v = g.v || $('vid');
  const seen = g.cam ? upperBody(g.lm) : true;
  let target = 0, deg = 0;
  if (g.cam && seen) { deg = steerAngle(g.lm, v.videoWidth / v.videoHeight); target = steerValue(deg); }
  if (!g.cam && g.holding && g.px !== undefined) { target = Math.max(-1, Math.min(1, (g.px / W - .5) * 3)); deg = target * 35; }
  g.steer += (target - g.steer) * .25;
  const rate = Math.min(1.5, 1 + el / 60), slow = now < g.crash ? .55 : 1, speed = H / 1500 * rate * slow;
  const roadW = Math.min(W * .92, H * .75), left = (W - roadW) / 2;
  g.carX = Math.max(.1, Math.min(.9, g.carX + g.steer * dt / 1700));
  g.road = (g.road + speed * dt) % 90;
  x.fillStyle = '#8fdc72'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#4b566b'; x.fillRect(left, 0, roadW, H);
  x.fillStyle = '#fff'; x.fillRect(left, 0, 8, H); x.fillRect(left + roadW - 8, 0, 8, H);
  for (let i = -1; i < H / 90 + 1; i++) { const y = i * 90 + g.road; [1 / 3, 2 / 3].forEach(f => x.fillRect(left + roadW * f - 3, y, 6, 46)); }
  const carW = Math.min(roadW * .17, 74), carY = H * .76, carPx = left + roadW * g.carX;
  if (now > g.spawn) {
    g.spawn = now + Math.max(650, 1100 - el * 8);
    const rnd = g.rnd || Math.random, lane = rnd() * 3 | 0;
    g.items.push({ f: (lane + .5) / 3, y: -50, e: rnd() < .68 ? 'star' : 'construction' });
  }
  const size = carW * 1.05;
  g.items = g.items.filter(it => {
    it.y += speed * dt;
    if (it.y > H + 60) return false;
    const ix = left + roadW * it.f;
    if (Math.abs(ix - carPx) < carW * .85 && Math.abs(it.y - carY) < carW * 1.2) {
      if (it.e === 'star') { g.score++; burst(ix, it.y); FB.hit(); }
      else { g.crash = now + 700; g.flash = now; FB.miss(); }
      return false;
    }
    drawE(x, it.e, ix, it.y, size * 1.1, it.e === 'star' ? Math.sin(now / 200 + it.f * 9) * .2 : 0);
    return true;
  });
  const shake = now < g.crash ? Math.sin(now / 30) * 5 : 0;
  drawCar(x, carPx + shake, carY, carW, g.steer * .22);
  if (g.cam && v.videoWidth) {
    const pw = Math.min(W * .3, 150), ph = pw * v.videoHeight / v.videoWidth, px = W - pw - 12, py = 72;
    drawPip(g, x, v, px, py, pw, ph, W, H);
  }
  const wr = Math.min(W * .1, 44), wx = wr + 16, wy = 62 + wr + 4;
  x.save(); x.translate(wx, wy); x.rotate(deg * Math.PI / 180);
  x.strokeStyle = seen ? '#ffc531' : '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, wr, 0, 7); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(-wr, 0); x.lineTo(wr, 0); x.moveTo(0, 0); x.lineTo(0, wr); x.stroke(); x.restore();
  hud(g.score + ' · ' + Math.max(0, Math.ceil(LEN - el)) + '초', 'star');
  say(!seen ? '두 손을 보여 주세요' : now < g.crash ? '쿵! 조심조심' : g.cam ? '' : '왼쪽, 오른쪽을 꾹 눌러요', false);
  if (el >= LEN) finish(g.score);
}
function drawBall(x, cx, cy, r) {
  x.fillStyle = '#f08a24'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = '#7a3f0b'; x.lineWidth = Math.max(2, r * .1);
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke();
}
function hoopFrame(g, x, now, dt, W, H) {
  const LEN = 45, el = (now - g.t0) / 1000, v = g.v || $('vid');
  const seen = g.cam ? bodyVisible(g.lm) : true;
  if (g.cam && seen) g.px2 += (aimX(g.lm) - g.px2) * .3;
  if (!g.cam && g.px !== undefined) g.px2 += (Math.max(.12, Math.min(.88, g.px / W)) - g.px2) * .3;
  const hoopX = W * (.5 + Math.sin(el * (.55 + el * .004)) * .3), hoopY = H * .27, hoopW = Math.min(W * .24, H * .22, 120);
  x.fillStyle = '#1f3a6e'; x.fillRect(0, 0, W, H * .42);
  x.fillStyle = '#2b4f90'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i + .5) * W / 16, H * .32 + (i % 3) * 14, 6, 0, 7); x.fill(); }
  const fl = x.createLinearGradient(0, H * .42, 0, H); fl.addColorStop(0, '#e6b676'); fl.addColorStop(1, '#c98c47'); x.fillStyle = fl; x.fillRect(0, H * .42, W, H * .58);
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.ellipse(W / 2, H * .62, W * .38, H * .1, 0, 0, 7); x.stroke();
  x.fillStyle = '#fff'; x.fillRect(hoopX - hoopW * .8, hoopY - hoopW * .95, hoopW * 1.6, hoopW * .95);
  x.strokeStyle = '#ff4d5e'; x.lineWidth = 4; x.strokeRect(hoopX - hoopW * .3, hoopY - hoopW * .6, hoopW * .6, hoopW * .45);
  x.strokeStyle = '#fff'; x.lineWidth = 2; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(hoopX + i * hoopW * .2, hoopY); x.lineTo(hoopX + i * hoopW * .13, hoopY + hoopW * .4); x.stroke(); }
  x.strokeStyle = '#ff6a00'; x.lineWidth = 7; x.beginPath(); x.ellipse(hoopX, hoopY, hoopW * .5, hoopW * .12, 0, 0, 7); x.stroke();
  let fired = null;
  if (g.cam && seen && !g.ball) { const r = shotStep(g.shot, g.lm); if (r.fire) fired = r; }
  if (!g.cam && g.down && !g.ball) { fired = { jump: false }; }
  g.down = null;
  const u = Math.min(W * .14, H * .11, 64), px = W * g.px2, py = Math.min(H * .84, H - u * .7 - 64);
  if (fired) { g.ball = { x: px, t: now, jump: fired.jump }; beep(620, 100); }
  x.fillStyle = '#2f7de0'; x.beginPath(); x.roundRect(px - u * .5, py - u * .55, u, u * 1.2, u * .2); x.fill();
  x.fillStyle = '#2b2560'; x.beginPath(); x.arc(px, py - u * .85, u * .34, 0, 7); x.fill();
  x.strokeStyle = '#2f7de0'; x.lineWidth = u * .2; x.lineCap = 'round';
  const up = !!g.ball; [-1, 1].forEach(d => { x.beginPath(); x.moveTo(px + d * u * .5, py - u * .4); x.lineTo(px + d * u * .62, py + (up ? -u * 1.3 : u * .15)); x.stroke(); });
  if (!g.ball) drawBall(x, px, py - u * 1.35, u * .34);
  if (g.ball) {
    const b = g.ball, q = (now - b.t) / 900, e = Math.min(1, q), by = (py - u * 1.35) + (hoopY - (py - u * 1.35)) * e - Math.sin(e * Math.PI) * H * .14;
    drawBall(x, b.x, by, u * .34 * (1 - e * .45));
    if (q >= 1) {
      const ok = isBasket(b.x, hoopX, hoopW, b.jump), pts = b.jump ? 2 : 1;
      if (ok) { g.score += pts; burst(hoopX, hoopY); FB.hit(); FB.party('small', hoopX / W, hoopY / H); }
      else FB.miss();
      g.msg = { t: now, text: ok ? (b.jump ? '점프 슛! +2' : '쏙! +1') : '아깝다!' };
      g.ball = null;
    }
  }
  if (g.msg && now - g.msg.t < 900) { x.font = '44px Jua, sans-serif'; x.fillStyle = '#2b2560'; x.fillText(g.msg.text, W / 2, H * .55); }
  if (g.cam && v.videoWidth) {
    const pw = Math.min(W * .26, 130), ph = pw * v.videoHeight / v.videoWidth, cx = 12, cy = H - ph - 92;
    drawPip(g, x, v, cx, cy, pw, ph, W, H);
  }
  hud(g.score + ' · ' + Math.max(0, Math.ceil(LEN - el)) + '초', 'basketball');
  say(!seen ? '허리까지 보여 주세요' : g.ball ? '' : g.cam ? (g.shot.armed ? '번쩍! 뛰면서 올려요' : '손을 내려요') : '눌러서 슛!', false);
  if (el >= LEN && !g.ball) finish(g.score);
}
function vsFrame(g, x, now, dt, W, H, hands) {
  const LEN = 40, el = (now - g.t0) / 1000, half = W / 2, r = Math.max(28, Math.min(half, H) * .09);
  if (now > g.spawn) {
    g.spawn = now + 850;
    const f = .1 + Math.random() * .8, c = balloonColor(g.level);
    [0, 1].forEach(side => g.items.push({ side, x: side * half + r + f * (half - r * 2), y: H + r, v: H / 400, c }));
  }
  const pts = hands.slice();
  if (g.down) { const who = g.down.x < half ? 0 : 1; pts.push({ x: g.down.x, y: g.down.y, r: 22, who, hand: g.down.x - who * half < half / 2 ? 'L' : 'R' }); g.down = null; }
  g.items = g.items.filter(b => {
    b.y -= b.v * dt / 16;
    if (b.y < -r * 2) return false;
    return balloonStep(g, x, b, pts, r, now, d => { g.vsScore[b.side] = Math.max(0, g.vsScore[b.side] + d); });
  });
  drawMsg(g, x, now);
  x.fillStyle = 'rgba(255, 255, 255, .9)'; x.fillRect(half - 3, 0, 6, H);
  [['파랑', '#4f8cff', half / 2], ['주황', '#ff9a3c', half * 1.5]].forEach(([n, col, cx], i) => {
    const t = n + ' ' + g.vsScore[i];
    x.font = '30px Jua, sans-serif';
    const w = x.measureText(t).width + 36, y0 = 64;
    x.fillStyle = col; x.beginPath(); x.roundRect(cx - w / 2, y0, w, 46, 23); x.fill();
    x.lineWidth = 3; x.strokeStyle = '#2b2560'; x.stroke();
    x.fillStyle = '#ffffff'; x.fillText(t, cx, y0 + 24);
  });
  hud(Math.max(0, Math.ceil(LEN - el)) + '초', 'hourglass');
  say(g.level === 'easy' ? '' : LEVEL_TIP[g.level], false);
  if (el >= LEN) finishVs(g.vsScore[0], g.vsScore[1]);
}
function playFrame(g, x, now, dt, W, H, hands, view) {
  const el = (now - g.t0) / 1000;
  if (g.vs) return vsFrame(g, x, now, dt, W, H, hands);
  if (g.game === 'hoop') return hoopFrame(g, x, now, dt, W, H);
  if (g.game === 'race') return raceFrame(g, x, now, dt, W, H, view);
  if (g.game === 'trace') return traceFrame(g, x, now, dt, W, H, view);
  if (g.game === 'step') return stepFrame(g, x, now, W, H);
  if (g.game === 'move') return moveFrame(g, x, now, dt, W, H, view);
  if (g.game === 'hop') return hopFrame(g, x, now, dt, W, H, view);
  if (g.game === 'balloon') {
    const LEN = 40, r = Math.max(34, Math.min(W, H) * .09);
    hud(g.score + ' · ' + Math.max(0, Math.ceil(LEN - el)) + '초', 'balloon');
    say(LEVEL_TIP[g.level], false);
    if (now > g.spawn) { g.spawn = now + 900; g.items.push({ x: r + Math.random() * (W - r * 2), y: H + r, v: H / 420, c: balloonColor(g.level) }); }
    const pts = hands.slice(); if (g.down) { pts.push({ x: g.down.x, y: g.down.y, r: 22, hand: g.down.x < W / 2 ? 'L' : 'R' }); }
    g.items = g.items.filter(b => {
      b.y -= b.v * dt / 16;
      if (b.y < -r * 2) return false;
      return balloonStep(g, x, b, pts, r, now, d => { g.score = Math.max(0, g.score + d); });
    });
    drawMsg(g, x, now);
    g.down = null;
    if (el >= LEN) finish(g.score);
  } else if (g.game === 'balance') {
    const GOAL = 10, LEN = 30;
    const bd = g.det || (g.det = PA.detector('oneLeg'));
    const up = g.cam ? bd.update(g.lm && fullBody(g.lm) ? g.lm : null, now).on : !!g.holding;
    if (up) g.hold += dt / 1000;
    const stageI = g.hold >= 10 ? 3 : g.hold >= 6 ? 2 : g.hold >= 3 ? 1 : 0;
    if (stageI !== g.stageI) { if (g.stageI !== undefined) { FB.star(.5, .42); burst(W / 2, H * .42); } g.stageI = stageI; }
    drawE(x, ['egg', 'hatching', 'babychick', 'rooster'][stageI], W / 2, H * .42, Math.min(W, H) * .36, Math.sin(now / 250) * .06);
    const bw = W * .7, bx = (W - bw) / 2, by = H * .66;
    pill(x, bx, by, bw, 26, Math.min(1, g.hold / GOAL), '#ff5c8a');
    hud(g.hold.toFixed(0) + '초', 'egg');
    say(g.cam ? (up ? '잘한다! 그대로!' : '한 발을 들어요') : (up ? '잘한다! 그대로!' : '화면을 꾹 누르면 한 발 들기예요'), g.cam);
    if (g.hold >= GOAL || el >= LEN) finish(Math.min(g.hold, GOAL));
  } else {
    const card = g.seq[g.idx];
    hud((g.idx + 1) + ' / 5');
    say(card.t);
    drawE(x, card.img, W / 2, H * .38, Math.min(W, H) * .36);
    const match = g.cam ? (g.lm && fullBody(g.lm) && POSES[card.id](g.lm)) : false;
    g.poseHold = match ? g.poseHold + dt : 0;
    g.cardT = g.cardT ?? now;
    const tapped = !g.cam && g.down; g.down = null;
    const done = g.poseHold > 800 || tapped;
    if (done || now - g.cardT > 9000) {
      if (done) { g.score++; burst(W / 2, H * .38); FB.star(.5, .38); } else FB.miss();
      g.idx++; g.poseHold = 0; g.cardT = now;
      if (g.idx >= 5) finish(g.score);
    }
  }
}

/* 화면 방향: 가로를 고르면 놀이를 시작할 때 전체 화면으로 바꾸고 가로로 고정한다. 고정이 안 되는 기기는 돌려 달라고 안내한다 */
/* 화면 방향: 가로를 고르면 놀이를 시작할 때 전체 화면으로 바꾸고 가로로 고정한다. 고정이 안 되는 기기는 돌려 달라고 안내한다 */
let screenMode = STORE.set.mode === 'landscape' ? 'landscape' : 'portrait';
function setMode(m) { screenMode = m === 'landscape' ? 'landscape' : 'portrait'; STORE.setOpt('mode', screenMode); }
function enterTv() {
  if (screenMode !== 'landscape') return;
  const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p) p.catch(() => {}); } catch (e) {} };
  try {
    if (document.fullscreenElement) { lock(); return; }
    const el = document.documentElement, p = el.requestFullscreen && el.requestFullscreen({ navigationUI: 'hide' });
    if (p) p.then(lock).catch(() => {});
  } catch (e) {}
}
function exitTv() {
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
}
const homeOf = () => current === 'move' ? 'move' : 'games';
/* 앱이 백그라운드로 가거나 페이지를 떠나면 카메라·추론·렌더 루프를 바로 놓아 준다(배터리, 다른 앱의 카메라 사용, 메모리) */
function releaseAll() { if (G) $('quit').click(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') releaseAll(); });
window.addEventListener('pagehide', releaseAll);
$('quit').addEventListener('click', () => { stop(); $('turn').hidden = true; exitTv(); UI.show(homeOf()); });
$('again').addEventListener('click', () => { enterTv(); start(current, currentOpts); });
$('back').addEventListener('click', () => { $('end').hidden = true; exitTv(); UI.show(homeOf()); });
const cv = $('cv');
cv.addEventListener('pointerdown', e => {
  if (!G) return;
  let T = G, ox = e.offsetX, width = cv.clientWidth;
  if (G.players) { const side = ox < width / 2 ? 0 : 1; T = G.players[side]; width /= 2; ox -= side * width; }
  T.down = { x: ox, y: e.offsetY }; T.holding = true; T.px = ox;
  if (T.game === 'step' && T.taps) {
    const third = width / 3, k = ox < third ? 'left' : ox > third * 2 ? 'right' : 'center', t = performance.now();
    T.taps[k] = t; T.taps.last = t; T.taps.lastKind = k;
  }
});
cv.addEventListener('pointermove', e => {
  if (!G) return;
  if (G.players) { const w = cv.clientWidth / 2, side = e.offsetX < w ? 0 : 1; G.players[side].px = e.offsetX - side * w; } else G.px = e.offsetX;
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, () => { if (G) { G.holding = false; if (G.players) G.players.forEach(P => { P.holding = false; }); } }));
window.GAME = { start, stop, enterTv, exitTv, setMode, get mode() { return screenMode; }, get G() { return G; } };
