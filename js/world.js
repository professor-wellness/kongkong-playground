/* 놀이 세상 — 카메라 속 아이 모습만 오려(사람 마스크) 그림 세상 위에 붙이고, 머리에 변신 머리띠를 씌운다.
   배경은 모두 코드와 Fluent 3D 그림(MIT)으로 그린다. 영상은 기기 안에서만 쓴다. */
(function () {
  'use strict';
  const IMG = {};
  const load = n => { if (IMG[n]) return IMG[n]; const i = new Image(); i.decoding = 'async'; i.src = 'img/e/' + n + '.webp'; return (IMG[n] = i); };
  const ready = i => i && i.complete && i.naturalWidth > 0;
  ['sun', 'cloud', 'tulip', 'sunflower', 'tree', 'star', 'glowstar', 'sparkles', 'crown', 'rabbit', 'bear', 'tiger', 'unicorn', 'frog', 'balloon', 'notes', 'blossom', 'clover', 'mushroom'].forEach(load);

  const COSTUMES = [
    { id: 'none', name: '없음', img: null },
    { id: 'crown', name: '왕관', img: 'crown' },
    { id: 'rabbit', name: '토끼', img: 'rabbit' },
    { id: 'bear', name: '곰', img: 'bear' },
    { id: 'tiger', name: '호랑이', img: 'tiger' },
    { id: 'unicorn', name: '유니콘', img: 'unicorn' }
  ];
  /* 놀이마다 어울리는 세상 */
  const THEME = { balloon: 'sky', step: 'stage', hop: 'meadow', trace: 'meadow', balance: 'meadow', poses: 'meadow', move: 'sunrise' };

  /* 움직이지 않는 부분은 크기별로 한 번만 그려 둔다 */
  const cache = new Map();
  function layer(key, W, H, draw) {
    const k = key + W + 'x' + H; let c = cache.get(k);
    if (!c) {
      if (cache.size > 8) cache.clear();
      const dpr = Math.min(devicePixelRatio || 1, 2); c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
      const x = c.getContext('2d'); x.scale(dpr, dpr); draw(x, W, H); cache.set(k, c);
    }
    return c;
  }
  const hills = (x, W, H, y0, cols) => {
    cols.forEach((col, i) => {
      const y = y0 + i * H * .06, a = H * (.05 - i * .01);
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
      for (let s = 0; s <= 24; s++) { const px = W * s / 24; x.lineTo(px, y + Math.sin(s * .7 + i * 2) * a + Math.sin(s * .23 + i) * a * .8); }
      x.lineTo(W, H); x.closePath(); x.fill();
    });
  };
  const grad = (x, H, stops) => { const g = x.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };

  const STATIC = {
    sky: (x, W, H) => {
      x.fillStyle = grad(x, H, [[0, '#6ccbff'], [.6, '#bfe9ff'], [1, '#f2fbff']]); x.fillRect(0, 0, W, H);
      hills(x, W, H, H * .86, ['#b6ecb0', '#98e092']);
    },
    meadow: (x, W, H) => {
      x.fillStyle = grad(x, H, [[0, '#7fd3ff'], [.55, '#d9f4ff'], [.56, '#a8e58f'], [1, '#6fcf6a']]); x.fillRect(0, 0, W, H);
      hills(x, W, H, H * .5, ['#a6e48d', '#8bd97a']);
      x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 40; i++) { const px = (i * 97) % W, py = H * .62 + ((i * 53) % (H * .36)); x.beginPath(); x.ellipse(px, py, 10, 3, 0, 0, 7); x.fill(); }
    },
    sunrise: (x, W, H) => {
      x.fillStyle = grad(x, H, [[0, '#ffb07a'], [.45, '#ffe2b8'], [.62, '#fff4e0'], [.63, '#b5e89a'], [1, '#7fd27a']]); x.fillRect(0, 0, W, H);
      hills(x, W, H, H * .58, ['#c4eea6', '#a1e08a']);
    },
    stage: (x, W, H) => {
      x.fillStyle = grad(x, H, [[0, '#2a1e6b'], [.6, '#5b3fc4'], [.61, '#3b2a8f'], [1, '#22185a']]); x.fillRect(0, 0, W, H);
      /* 바닥 바둑판 */
      const fy = H * .61, n = 10;
      for (let r = 0; r < 6; r++) for (let c = 0; c < n; c++) {
        if ((r + c) % 2) continue;
        const y0 = fy + (H - fy) * Math.pow(r / 6, 1.4), y1 = fy + (H - fy) * Math.pow((r + 1) / 6, 1.4);
        x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath();
        const w0 = .6 + .9 * (y0 - fy) / (H - fy), w1 = .6 + .9 * (y1 - fy) / (H - fy);
        x.moveTo(W * (.5 + (c - n / 2) / n * w0), y0); x.lineTo(W * (.5 + (c + 1 - n / 2) / n * w0), y0); x.lineTo(W * (.5 + (c + 1 - n / 2) / n * w1), y1); x.lineTo(W * (.5 + (c - n / 2) / n * w1), y1); x.fill();
      }
    }
  };
  /* 움직이는 장식 */
  function live(x, theme, W, H, now) {
    const t = now / 1000, s = Math.min(W, H);
    if (theme === 'sky' || theme === 'meadow' || theme === 'sunrise') {
      const sun = IMG.sun;
      if (ready(sun)) { const r = s * (theme === 'sunrise' ? .26 : .18); x.save(); x.globalAlpha = .95; x.translate(theme === 'sunrise' ? W * .5 : W * .84, theme === 'sunrise' ? H * .3 : Math.max(120, H * .2)); x.rotate(Math.sin(t * .4) * .08); x.drawImage(sun, -r / 2, -r / 2, r, r); x.restore(); }
      const cl = IMG.cloud;
      if (ready(cl)) for (let i = 0; i < 3; i++) { const w = s * (.22 + i * .05), px = ((t * (10 + i * 6) + i * W * .4) % (W + w * 2)) - w, py = H * (.08 + i * .09); x.globalAlpha = .85; x.drawImage(cl, px, py, w, w * .7); }
      x.globalAlpha = 1;
      if (theme === 'meadow') {
        const fl = [IMG.tulip, IMG.sunflower, IMG.blossom, IMG.clover];
        for (let i = 0; i < 7; i++) { const im = fl[i % fl.length]; if (!ready(im)) continue; const sz = s * (.07 + (i % 3) * .015), px = W * ((i * .147 + .04) % 1), py = H * (.9 + (i % 2) * .05); x.drawImage(im, px - sz / 2, py - sz + Math.sin(t * 2 + i) * 2, sz, sz); }
      }
    } else if (theme === 'stage') {
      /* 돌아가는 조명 */
      const cols = ['rgba(255,92,138,.22)', 'rgba(79,140,255,.22)', 'rgba(255,197,49,.22)'];
      cols.forEach((c, i) => {
        const a = Math.sin(t * .8 + i * 2.1) * .5, bx = W * (.2 + i * .3);
        x.save(); x.translate(bx, -10); x.rotate(a); x.fillStyle = c; x.beginPath(); x.moveTo(-8, 0); x.lineTo(8, 0); x.lineTo(W * .25, H * 1.1); x.lineTo(-W * .25, H * 1.1); x.fill(); x.restore();
      });
      const st = IMG.notes; if (ready(st)) for (let i = 0; i < 4; i++) { const sz = s * .07, px = W * (.1 + i * .27), py = H * .14 + Math.sin(t * 2 + i) * 10; x.globalAlpha = .8; x.drawImage(st, px, py, sz, sz); }
      x.globalAlpha = 1;
    }
  }
  function backdrop(x, game, W, H, now) {
    const theme = THEME[game] || 'meadow';
    x.drawImage(layer(theme, W, H, STATIC[theme]), 0, 0, W, H);
    live(x, theme, W, H, now);
  }

  /* 사람 오려 붙이기. view: autoView 결과(영상이 화면에 그려지는 자리). 화면은 거울 */
  let tmp = null;
  function person(x, src, view, mask, W, H, opt = {}) {
    if (!mask) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.ceil(W * dpr), ch = Math.ceil(H * dpr);
    if (!tmp) tmp = document.createElement('canvas');
    if (tmp.width !== cw || tmp.height !== ch) { tmp.width = cw; tmp.height = ch; }
    const t = tmp.getContext('2d');
    t.setTransform(dpr, 0, 0, dpr, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H);
    t.save(); t.translate(W, 0); t.scale(-1, 1);
    const ms = opt.maskSrc || [0, 0, mask.width, mask.height];
    t.drawImage(src, view.ox, view.oy, view.dw, view.dh);
    t.globalCompositeOperation = 'destination-in'; t.imageSmoothingEnabled = true;
    t.drawImage(mask, ms[0], ms[1], ms[2], ms[3], view.ox, view.oy, view.dw, view.dh);
    t.restore();
    x.save();
    /* 스티커처럼 하얀 테두리 빛 */
    if (!opt.plain) { x.shadowColor = 'rgba(255,255,255,.95)'; x.shadowBlur = opt.lowEnd ? 0 : 10; }
    x.drawImage(tmp, 0, 0, W, H);
    x.restore();
    return true;
  }
  /* 발밑 그림자: 그림 바닥에 서 있는 느낌 */
  function groundShadow(x, lm, view) {
    if (!lm || (lm[27].visibility ?? 1) < .4 || (lm[28].visibility ?? 1) < .4) return;
    const a = MP(lm[27], view), b = MP(lm[28], view), cx = (a.x + b.x) / 2, cy = Math.max(a.y, b.y) + 6, w = Math.max(40, Math.abs(a.x - b.x) + 50);
    x.save(); x.fillStyle = 'rgba(30,40,60,.22)'; x.beginPath(); x.ellipse(cx, cy, w / 2, w * .12, 0, 0, 7); x.fill(); x.restore();
  }
  const MP = (l, v) => ({ x: v.W - (v.ox + l.x * v.dw), y: v.oy + l.y * v.dh });

  /* 변신 머리띠: 왕관은 머리 위, 동물은 얼굴 위 */
  function costume(x, lm, view, kind, now) {
    const C = COSTUMES.find(c => c.id === kind); if (!C || !C.img || !lm) return;
    const im = IMG[C.img]; if (!ready(im)) return;
    const vis = i => (lm[i].visibility ?? 1) > .45;
    if (!vis(0) || !(vis(11) && vis(12))) return;
    const n = MP(lm[0], view), sl = MP(lm[11], view), sr = MP(lm[12], view);
    const shoulder = Math.hypot(sl.x - sr.x, sl.y - sr.y);
    let ear = 0, ang = 0;
    if (vis(7) && vis(8)) { const a = MP(lm[7], view), b = MP(lm[8], view); ear = Math.hypot(a.x - b.x, a.y - b.y); let dx = b.x - a.x, dy = b.y - a.y; if (dx < 0) { dx = -dx; dy = -dy; } ang = Math.atan2(dy, dx); }
    const head = Math.max(ear * 1.15, shoulder * .42);
    x.save();
    x.translate(n.x, n.y); x.rotate(ang * .8);
    if (kind === 'crown') {
      const s = head * 1.25, bob = Math.sin(now / 300) * 2;
      x.drawImage(im, -s / 2, -head * 1.35 - s * .55 + bob, s, s);
    } else {
      const s = head * 2.05;
      x.drawImage(im, -s / 2, -s * .58, s, s);
    }
    x.restore();
  }

  window.WORLD = { COSTUMES, THEME, backdrop, person, costume, groundShadow, img: load, ready };
})();
