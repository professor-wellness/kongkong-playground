/* 동화나라 읽는 화면 — 가족 얼굴·이름 넣기, 책장 넘김, 효과음, 읽어 주기 */
/* 이름 바꾸기: [D는] 처럼 쓰면 받침에 맞춰 조사를 고른다. 별(*)은 이름을 바꾸지 않았을 때 '다람쥐 다람이'처럼 동물 이름을 붙인다 */
const TITLES = ['아빠', '엄마', '할머니', '할아버지', '형', '누나', '언니', '오빠', '이모', '삼촌', '고모', '선생님', '동생'];
function hasBatchim(w) { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; }
function nameForms(base, custom) {
  const n = (custom || '').trim() || base;
  if (TITLES.some(t => n.endsWith(t))) return { form: n, voc: n };
  return hasBatchim(n) ? { form: n + '이', voc: n + '아' } : { form: n, voc: n + '야' };
}
const JOSA = { '는': ['은', '는'], '가': ['이', '가'], '를': ['을', '를'], '와': ['과', '와'], '였': ['이었', '였'] };
function fillNames(text, t, names) {
  return text.replace(/\[([A-Z])(\*)?(는|가|를|와|야|의|였|도|에게)?\]/g, (all, k, star, p) => {
    const c = t.cast.find(q => q.k === k); if (!c) return all;
    const custom = (names[k] || '').trim(), f = nameForms(c.base, custom);
    if (p === '야') return f.voc;
    let w = f.form;
    if (star && !custom) w = c.full || (c.kind + ' ' + w);
    if (!p) return w;
    if (p === '의' || p === '도' || p === '에게') return w + p;
    const pair = JOSA[p];
    return w + (hasBatchim(w) ? pair[0] : pair[1]);
  });
}
function esc(t) { return String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]); }
const CAST = {};
function castOf(t) { return CAST[t.id] || (CAST[t.id] = { names: {}, faces: {} }); }
function applyFaces(t) { const c = castOf(t); Object.keys(ART.faces).forEach(k => delete ART.faces[k]); t.cast.forEach(r => { if (c.faces[r.k]) ART.faces[r.k] = c.faces[r.k]; }); }

/* 동화 효과음: 파일 없이 브라우저에서 바로 만든다. 쪽을 넘기면 그 쪽의 소리가 차례로 난다 */
let sfxOn = true;
try { sfxOn = localStorage.getItem('kk-sfx') !== 'off'; } catch (e) {}
function sfxCtx() { audio = audio || (window.FB && FB.ctx()) || new (window.AudioContext || window.webkitAudioContext)(); if (!(window.FB && FB.muted)) audio.resume(); return audio; }
function sfxTone(t, f0, f1, dur, type = 'sine', vol = .2) {
  const a = sfxCtx(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function sfxNoise(t, dur, type, freq, vol = .2, q = 1, sweep) {
  const a = sfxCtx(), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.05, dur / 4)); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + dur);
}
const SFX = {
  'acorn-drop': t => { sfxTone(t, 1100, 520, .09, 'triangle', .22); sfxTone(t + .32, 980, 480, .09, 'triangle', .2); return .6; },
  hop: t => { sfxTone(t, 420, 820, .12, 'sine', .16); sfxTone(t + .2, 460, 900, .12, 'sine', .16); return .45; },
  'dig-dirt': t => { [0, .22, .44].forEach(d => sfxNoise(t + d, .14, 'lowpass', 700, .3)); return .7; },
  'dig-snow': t => { sfxNoise(t, .12, 'highpass', 2800, .18); sfxNoise(t + .16, .12, 'highpass', 3200, .16); return .4; },
  stomach: t => { const a = sfxCtx(), o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = 95; l.frequency.value = 9; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency);
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + .1); g.gain.linearRampToValueAtTime(.12, t + .45); g.gain.exponentialRampToValueAtTime(.001, t + .7);
    o.connect(f); f.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + .72); l.stop(t + .72); return .8; },
  'heavy-steps': t => { sfxTone(t, 110, 45, .22, 'sine', .45); sfxTone(t + .45, 105, 42, .22, 'sine', .4); return .75; },
  'snow-wind': t => { sfxNoise(t, 2.2, 'bandpass', 500, .12, 1.2, 1400); return 1.2; },
  knock: t => { sfxTone(t, 260, 140, .08, 'triangle', .5); sfxNoise(t, .05, 'bandpass', 900, .25, 3); sfxTone(t + .3, 250, 135, .08, 'triangle', .5); sfxNoise(t + .3, .05, 'bandpass', 900, .25, 3); return .6; },
  sniff: t => { sfxNoise(t, .16, 'highpass', 1800, .16); sfxNoise(t + .26, .16, 'highpass', 1900, .16); return .5; },
  'acorns-pour': t => { for (let i = 0; i < 14; i++) sfxTone(t + i * .055 + Math.random() * .03, 900 + Math.random() * 500, 420, .08, 'triangle', .14); return .9; },
  steam: t => { sfxNoise(t, 1.6, 'highpass', 3000, .07, .7); return 1; }
};
Object.assign(SFX, {
  rustle: t => { sfxNoise(t, .35, 'highpass', 2500, .12); return .4; },
  boing: t => { sfxTone(t, 220, 660, .22, 'sine', .2); return .35; },
  heartbeat: t => { [0, .18, .7, .88].forEach(d => sfxTone(t + d, 90, 50, .12, 'sine', .5)); return 1.1; },
  pull: t => { sfxTone(t, 300, 420, .14, 'triangle', .16); sfxTone(t + .3, 340, 500, .16, 'triangle', .16); return .55; },
  rain: t => { sfxNoise(t, 1.6, 'highpass', 1800, .1, .6); for (let i = 0; i < 10; i++) sfxTone(t + Math.random() * 1.4, 1500 + Math.random() * 800, 900, .04, 'sine', .05); return 1; },
  'river-rush': t => { sfxNoise(t, 1.8, 'lowpass', 900, .22, .8, 500); return 1.2; },
  step: t => { [0, .45, .9].forEach(d => sfxTone(t + d, 160, 90, .1, 'triangle', .3)); return 1.1; },
  sparkle: t => { [1318, 1568, 2093].forEach((f, i) => sfxTone(t + i * .12, f, f, .5, 'sine', .08)); return .7; },
  bounce: t => { sfxTone(t, 180, 90, .1, 'sine', .35); sfxTone(t + .28, 170, 85, .09, 'sine', .25); return .45; },
  kick: t => { sfxTone(t, 140, 60, .12, 'sine', .5); sfxNoise(t, .06, 'lowpass', 1200, .3); return .2; },
  crash: t => { sfxNoise(t, .5, 'highpass', 3500, .3); [2600, 3100, 2200, 3600].forEach((f, i) => sfxTone(t + .03 * i, f, f * .8, .25, 'triangle', .06)); return .6; },
  thud: t => { sfxTone(t, 80, 38, .35, 'sine', .6); return .45; },
  laugh: t => { [0, .16, .32].forEach(d => sfxTone(t + d, 520, 420, .1, 'triangle', .1)); return .5; },
  flutter: t => { for (let i = 0; i < 6; i++) sfxNoise(t + i * .06, .05, 'bandpass', 1800, .12, 2); return .45; },
  pour: t => { sfxNoise(t, .9, 'bandpass', 900, .16, 1.5, 600); return .9; },
  drip: t => { [0, .35, .7].forEach(d => sfxTone(t + d, 1200, 600, .08, 'sine', .14)); return 1; },
  sprout: t => { sfxTone(t, 400, 900, .1, 'sine', .2); return .3; },
  cheer: t => { sfxNoise(t, .9, 'bandpass', 1200, .14, .7); [660, 880].forEach((f, i) => sfxTone(t + i * .1, f, f, .4, 'triangle', .06)); return 1; },
  pebble: t => { sfxTone(t, 2400, 2000, .06, 'sine', .14); sfxTone(t + .12, 2800, 2300, .06, 'sine', .12); return .35; },
  chick: t => { [0, .2, .4].forEach(d => sfxTone(t + d, 2200, 3000, .08, 'sine', .1)); return .6; },
  owl: t => { sfxTone(t, 380, 330, .35, 'sine', .12); sfxTone(t + .5, 380, 320, .5, 'sine', .12); return 1.1; },
  balloon: t => { sfxTone(t, 600, 1200, .25, 'sine', .1); return .35; },
  slip: t => { sfxTone(t, 900, 200, .45, 'triangle', .1); return .5; },
  drop: t => { sfxTone(t, 600, 300, .08, 'triangle', .14); return .2; },
  pop: t => { sfxTone(t, 700, 300, .07, 'sine', .25); sfxTone(t + .2, 750, 320, .07, 'sine', .22); return .4; },
  creak: t => { sfxTone(t, 520, 380, .22, 'sawtooth', .04); sfxTone(t + .3, 480, 360, .25, 'sawtooth', .04); return .6; },
  roar: t => { sfxTone(t, 170, 85, .7, 'sawtooth', .07); sfxNoise(t, .6, 'lowpass', 500, .14); return .8; },
  whee: t => { sfxTone(t, 500, 1300, .5, 'sine', .12); return .6; },
  blow: t => { sfxNoise(t, .7, 'bandpass', 700, .18, .6); return .8; },
  clap: t => { for (let i = 0; i < 8; i++) sfxNoise(t + i * .14 + Math.random() * .04, .05, 'bandpass', 1500, .25, 1.5); return 1.2; }
});
Object.assign(SFX, {
  splash: t => { sfxNoise(t, .45, 'bandpass', 1400, .25, .8, 600); [0, .12].forEach(d => sfxTone(t + d, 700, 1400, .08, 'sine', .08)); return .55; },
  plop: t => { sfxTone(t, 900, 250, .12, 'sine', .22); sfxTone(t + .4, 950, 260, .12, 'sine', .2); return .6; },
  sneeze: t => { sfxNoise(t, .25, 'bandpass', 1200, .12, 1, 2400); sfxNoise(t + .3, .18, 'highpass', 2500, .3); return .55; }
});
let sfxTimer = null;
function playSfx(list) {
  clearTimeout(sfxTimer);
  if (!sfxOn || !list || !list.length) return;
  try {
    const a = sfxCtx(); let t = a.currentTime + .35;
    list.forEach(k => { if (SFX[k]) t += SFX[k](t) + .15; });
  } catch (e) {}
}
const $t = id => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 책장 ---------- */
function renderShelf() {
  const shelf = $t('shelf'); shelf.textContent = '';
  const read = STORE.data.tales || {};
  TALES.forEach(t => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'book'; b.dataset.say = t.title;
    applyFaces(t); b.innerHTML = t.cover(ART);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = t.theme;
    const n = document.createElement('b'); n.textContent = t.title;
    const i = document.createElement('i'); i.textContent = '읽는 시간 ' + t.minutes + ' 안팎' + (read[t.id] ? ' · ' + read[t.id] + '번 읽었어요' : '');
    b.append(tag, n, i);
    if (read[t.id]) { const ck = document.createElement('img'); ck.className = 'read'; ck.src = 'img/e/check.webp'; ck.alt = '읽은 책'; b.append(ck); }
    b.addEventListener('click', () => openCast(t));
    shelf.append(b);
  });
}

/* ---------- 읽는 화면 ---------- */
const TONE_WORD = { bright: '밝고 신나게', playful: '장난스럽게', warm: '따뜻하게', sad: '조금 슬프게', calm: '차분하게', tense: '조마조마하게, “…”에서 잠깐 쉬고', puzzled: '갸우뚱하며', whisper: '작은 목소리로', joyful: '기쁘게' };
function toneLine(pg) {
  if (!pg.tone) return '';
  const w = TONE_WORD[pg.tone[0]] || '', slow = pg.tone.includes('slow') ? ' · 천천히' : '';
  return `<p class="r-tone"><img class="e" src="img/e/notes.webp" alt=""> 읽는 느낌: ${w}${slow}</p>`;
}
let tale = null, tp = 0, openedAt = 0, finished = false;
function showPage() {
  const pg = tale.pages[tp];
  $t('rArt').innerHTML = pg.art(ART);
  const c = castOf(tale), names = {};
  Object.keys(c.names).forEach(k => { names[k] = esc(c.names[k]); });
  $t('rText').innerHTML = (toneLine(pg) + pg.text.map(l => fillNames(l, tale, names)).map(l => /^<(h2|p|ol)/.test(l) ? l : '<p>' + l + '</p>').join('')
    + (pg.act ? `<p class="r-act"><img class="e" src="img/e/raise.webp" alt=""> ${fillNames(pg.act, tale, names)}</p>` : ''))
    .replace(/<q data-s="([A-Z])">/g, (all, k) => {
      if (!c.faces[k] && !c.names[k]) return all;
      const who = nameForms(tale.cast.find(q => q.k === k).base, c.names[k]).form;
      const pic = c.faces[k] ? `<img src="${c.faces[k]}" alt="">` : `<span aria-hidden="true">${tale.cast.find(q => q.k === k).icon}</span>`;
      return `<span class="who">${pic}${esc(who)}</span>` + all;
    });
  $t('rText').classList.toggle('end', !!pg.end);
  $t('rNum').textContent = (tp + 1) + ' / ' + tale.pages.length;
  $t('rPrev').disabled = tp === 0;
  $t('rNext').textContent = tp === tale.pages.length - 1 ? '↺' : '›';
  $t('rNext').setAttribute('aria-label', tp === tale.pages.length - 1 ? '처음부터 다시 읽기' : '다음 쪽');
  $t('rText').scrollTop = 0;
  playSfx(pg.sfx);
  markUnits();
  if (tp === tale.pages.length - 1 && !finished) {
    finished = true;
    STORE.taleRead(tale.id);
    STORE.record({ game: 'tale', level: tale.id, vs: false, score: 1, stars: 1, ms: performance.now() - openedAt });
    setTimeout(() => FB.star(.5, .3), 600);
    if (window.UI) UI.refresh();
  }
  if (readOn) readPage();
}
/* 책장 넘김: 지금 쪽을 한 장 복사해 위에 두고 넘기면, 아래에서 새 쪽이 드러난다 */
function flip(d) {
  if (!tale) return;
  const n = d > 0 && tp === tale.pages.length - 1 ? 0 : Math.max(0, Math.min(tale.pages.length - 1, tp + d));
  if (n === tp) return;
  stopReading(false);
  const stage = $t('rStage'), page = $t('rPage');
  if (!reduceMotion) {
    const leaf = page.cloneNode(true); leaf.removeAttribute('id'); leaf.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    leaf.classList.add('r-leaf'); stage.appendChild(leaf);
    requestAnimationFrame(() => leaf.classList.add(d > 0 ? 'go' : 'back'));
    setTimeout(() => leaf.remove(), 700);
    stage.classList.remove('flipping'); void stage.offsetWidth; stage.classList.add('flipping');
    try { const a = sfxCtx(); sfxNoise(a.currentTime, .22, 'bandpass', 2400, .06, .8, 900); } catch (e) {}
  }
  tp = n; showPage();
}
function openTale(t) {
  tale = t; tp = 0; finished = false; openedAt = performance.now(); applyFaces(t);
  $t('rTitle').textContent = fillNames(t.pages[0].text[0].replace(/<[^>]+>/g, ''), t, castOf(t).names);
  $t('reader').hidden = false; readerLandscape(true); showPage(); $t('rNext').focus();
}
function closeTale() { stopReading(true); $t('reader').hidden = true; tale = null; readerLandscape(false); renderShelf(); }
$t('rNext').addEventListener('click', () => flip(1));
$t('rPrev').addEventListener('click', () => flip(-1));
$t('rArt').addEventListener('click', () => flip(1));
function sfxLabel() { $t('rSfx').setAttribute('aria-pressed', String(sfxOn)); $t('rSfx').setAttribute('aria-label', sfxOn ? '효과음 끄기' : '효과음 켜기'); }
sfxLabel();
$t('rSfx').addEventListener('click', () => { sfxOn = !sfxOn; try { localStorage.setItem('kk-sfx', sfxOn ? 'on' : 'off'); } catch (e) {} sfxLabel(); if (sfxOn && tale) playSfx(tale.pages[tp].sfx); });
function readerLandscape(on) {
  try {
    if (on) {
      const el = document.documentElement, q = el.requestFullscreen && el.requestFullscreen({ navigationUI: 'hide' });
      if (q) q.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
    } else {
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
  } catch (e) {}
}
$t('rClose').addEventListener('click', closeTale);
$t('rSize').addEventListener('click', () => { const on = $t('reader').classList.toggle('big'); $t('rSize').setAttribute('aria-pressed', String(on)); try { localStorage.setItem('kongkong-big', on ? '1' : ''); } catch (e) {} });
try { if (localStorage.getItem('kongkong-big')) { $t('reader').classList.add('big'); $t('rSize').setAttribute('aria-pressed', 'true'); } } catch (e) {}
document.addEventListener('keydown', e => { if ($t('reader').hidden) return; if (e.key === 'ArrowRight') flip(1); if (e.key === 'ArrowLeft') flip(-1); if (e.key === 'Escape') closeTale(); });
let sx = null;
const turned = () => matchMedia('(orientation: portrait)').matches;
$t('reader').addEventListener('touchstart', e => { sx = turned() ? e.touches[0].clientY : e.touches[0].clientX; }, { passive: true });
$t('reader').addEventListener('touchend', e => { if (sx === null) return; const d = (turned() ? e.changedTouches[0].clientY : e.changedTouches[0].clientX) - sx; if (Math.abs(d) > 60) flip(d < 0 ? 1 : -1); sx = null; });

/* ---------- 읽어 주기: 문장 덩어리마다 형광펜을 칠하며 읽고, 인물 말은 인물마다 목소리 높낮이를 바꾼다 ---------- */
let readOn = false, readGen = 0, koVoice;
function pickVoice() {
  try { const vs = speechSynthesis.getVoices().filter(v => /^ko/i.test(v.lang)); koVoice = vs.find(v => /google/i.test(v.name)) || vs.find(v => /yuna|sunhi|heami|seoyeon|jimin|female|여성/i.test(v.name)) || vs[0] || null; } catch (e) { koVoice = null; }
}
try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
function markUnits() {
  const root = $t('rText');
  root.querySelectorAll(':scope > p, :scope > h2, :scope > ol').forEach(el => {
    if (el.classList.contains('r-tone') || el.classList.contains('r-act')) return;
    if (el.tagName !== 'P') { el.classList.add('su'); return; }
    let run = [];
    const flush = () => { if (!run.length) return; const txt = run.map(n => n.textContent).join(''); if (txt.trim()) { const sp = document.createElement('span'); sp.className = 'su'; run[0].before(sp); run.forEach(n => sp.append(n)); } run = []; };
    [...el.childNodes].forEach(n => {
      if (n.nodeType === 1 && n.tagName === 'Q') { flush(); n.classList.add('su'); }
      else if (n.nodeType === 1 && n.classList.contains('who')) flush();
      else run.push(n);
    });
    flush();
  });
}
function voiceOf(k) {
  const r = tale && tale.cast.find(q => q.k === k); if (!r) return { pitch: 1, rate: .92 };
  if (/아이/.test(r.who)) return { pitch: 1.3, rate: .95 };
  if (/아빠|할아버지/.test(r.who)) return { pitch: .78, rate: .88 };
  if (/엄마|할머니/.test(r.who)) return { pitch: 1.12, rate: .9 };
  return { pitch: 1.08 + (r.k.charCodeAt(0) % 3) * .06, rate: .93 };
}
function readPage() {
  if (FB.muted) return;
  if (koVoice === undefined) pickVoice();
  const gen = ++readGen, list = [...$t('rText').querySelectorAll('.su')];
  let i = 0;
  try { speechSynthesis.cancel(); } catch (e) {}
  const next = () => {
    if (gen !== readGen || !tale) return;
    list.forEach(el => el.classList.remove('on'));
    if (i >= list.length) {
      /* 다 읽으면 잠깐 쉬고 다음 쪽으로 */
      if (readOn && tp < tale.pages.length - 1) setTimeout(() => { if (gen === readGen && readOn) flip(1); }, 1600);
      return;
    }
    const el = list[i++], text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return next();
    el.classList.add('on'); el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    const u = new SpeechSynthesisUtterance(text), vo = el.tagName === 'Q' ? voiceOf(el.dataset.s) : { pitch: 1, rate: .92 };
    u.lang = 'ko-KR'; if (koVoice) u.voice = koVoice; u.pitch = vo.pitch; u.rate = vo.rate;
    let done = false; const go = () => { if (done) return; done = true; setTimeout(next, el.tagName === 'Q' ? 350 : 250); };
    u.onend = go; u.onerror = go;
    /* 일부 기기는 onend가 안 온다: 글자 수로 넉넉히 기다린 뒤 넘어간다 */
    setTimeout(go, 1500 + text.length * 190 / vo.rate);
    try { speechSynthesis.speak(u); } catch (e) { go(); }
  };
  setTimeout(next, tale.pages[tp].sfx ? 900 : 300);
}
function stopReading(off) {
  readGen++;
  try { speechSynthesis.cancel(); } catch (e) {}
  $t('rText').querySelectorAll('.su.on').forEach(el => el.classList.remove('on'));
  if (off) { readOn = false; $t('rRead').setAttribute('aria-pressed', 'false'); }
}
$t('rRead').addEventListener('click', () => {
  readOn = !readOn; $t('rRead').setAttribute('aria-pressed', String(readOn));
  $t('rRead').setAttribute('aria-label', readOn ? '읽어 주기 멈추기' : '읽어 주기');
  if (readOn) readPage(); else stopReading(false);
});

/* ---------- 주인공 정하기 ---------- */
let castTale = null, shootKey = null, camStream = null;
function jbtn(text, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'jelly pill ' + cls; b.textContent = text; return b; }
function openCast(t) {
  castTale = t; const c = castOf(t), roles = $t('roles'); roles.textContent = '';
  $t('castTitle').textContent = t.title;
  t.cast.forEach(r => {
    const box = document.createElement('div'); box.className = 'role';
    const face = document.createElement('div'); face.className = 'face';
    if (c.faces[r.k]) { const im = document.createElement('img'); im.src = c.faces[r.k]; im.alt = ''; face.append(im); } else face.textContent = r.icon;
    const title = document.createElement('b'); title.textContent = r.full || (r.kind + ' ' + nameForms(r.base).form);
    const sm = document.createElement('small'); sm.textContent = r.who; title.append(sm);
    const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'field'; inp.id = 'castName' + r.k; inp.maxLength = 8; inp.placeholder = '이름 (예: 아빠, ' + (STORE.kid.name && STORE.kid.name !== '친구' ? STORE.kid.name : '하민') + ')'; inp.value = c.names[r.k] || '';
    inp.setAttribute('aria-label', r.kind + ' 역할 이름');
    inp.addEventListener('input', () => { c.names[r.k] = inp.value.trim(); });
    const row = document.createElement('div'); row.className = 'row2';
    const shot = jbtn(c.faces[r.k] ? '다시 찍기' : '얼굴 찍기', 'yolk');
    shot.addEventListener('click', () => openCam(r.k));
    const pick = jbtn('사진 고르기');
    pick.addEventListener('click', () => { shootKey = r.k; $t('facePick').removeAttribute('capture'); $t('facePick').value = ''; $t('facePick').click(); });
    row.append(shot, pick);
    if (/아이/.test(r.who) && !c.names[r.k] && STORE.kid.name && STORE.kid.name !== '친구') {
      const me = jbtn(STORE.kid.name + ' 이름 넣기'); me.addEventListener('click', () => { c.names[r.k] = STORE.kid.name; inp.value = STORE.kid.name; me.remove(); }); row.append(me);
    }
    if (c.faces[r.k] || c.names[r.k]) { const del = jbtn('지우기'); del.addEventListener('click', () => { delete c.faces[r.k]; delete c.names[r.k]; openCast(t); }); row.append(del); }
    box.append(face, title, inp, row); roles.append(box);
  });
  $t('cast').hidden = false; $t('cast').scrollTop = 0;
}
async function openCam(k) {
  shootKey = k;
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
  } catch (e) { camStream = null; $t('facePick').setAttribute('capture', 'user'); $t('facePick').value = ''; $t('facePick').click(); return; }
  $t('camVid').srcObject = camStream; $t('camVid').play().catch(() => {});
  $t('camCount').textContent = ''; $t('cam').hidden = false; $t('camShot').disabled = false; $t('camShot').focus();
}
function closeCam() { if (camStream) camStream.getTracks().forEach(tr => tr.stop()); camStream = null; $t('camVid').srcObject = null; $t('cam').hidden = true; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && camStream) closeCam(); });
window.addEventListener('pagehide', () => { if (camStream) closeCam(); });
/* 사진 자르기: 얼굴을 찾으면 얼굴 가운데로, 못 찾으면 안내 동그라미 크기로 */
function cropAt(src, sw, sh, mirror, cx, cy, side) {
  side = Math.min(side, sw, sh); const x0 = Math.max(0, Math.min(sw - side, cx - side / 2)), y0 = Math.max(0, Math.min(sh - side, cy - side / 2));
  const c = document.createElement('canvas'); c.width = c.height = 320; const g = c.getContext('2d');
  if (mirror) { g.translate(320, 0); g.scale(-1, 1); }
  g.drawImage(src, x0, y0, side, side, 0, 0, 320, 320);
  return c.toDataURL('image/jpeg', .86);
}
async function smartFace(src, sw, sh, mirror, frac) {
  const fallback = () => cropAt(src, sw, sh, mirror, sw / 2, sh / 2, Math.min(sw, sh) * frac);
  try {
    const snap = document.createElement('canvas'); snap.width = sw; snap.height = sh; snap.getContext('2d').drawImage(src, 0, 0, sw, sh);
    const f = await Promise.race([VISION.facePoint(snap), new Promise(r => setTimeout(() => r(null), 6000))]);
    if (!f) return fallback();
    return cropAt(snap, sw, sh, mirror, f.x * sw, f.y * sh, Math.max(f.size * sw * 1.45, Math.min(sw, sh) * .22));
  } catch (e) { return fallback(); }
}
function saveFace(url) { castOf(castTale).faces[shootKey] = url; openCast(castTale); }
$t('camShot').addEventListener('click', () => {
  $t('camShot').disabled = true;
  let n = 3; $t('camCount').textContent = n; FB.tick();
  const iv = setInterval(async () => {
    n--;
    if (n > 0) { $t('camCount').textContent = n; FB.tick(); return; }
    clearInterval(iv); FB.tick(true);
    const v = $t('camVid'), vw = v.videoWidth, vh = v.videoHeight, W = v.clientWidth, H = v.clientHeight;
    const k = Math.max(W / vw, H / vh), guide = Math.min(W, H) * .62;
    $t('camCount').textContent = '';
    if (vw) { $t('camMsg').textContent = '얼굴을 찾는 중…'; const url = await smartFace(v, vw, vh, true, Math.min(1, (guide / k) / Math.min(vw, vh))); $t('camMsg').textContent = '동그라미 안에 얼굴을 맞춰 주세요'; saveFace(url); }
    closeCam();
  }, 1000);
});
$t('camCancel').addEventListener('click', closeCam);
$t('facePick').addEventListener('change', () => {
  const f = $t('facePick').files[0]; if (!f) return;
  const im = new Image(), url = URL.createObjectURL(f);
  im.onload = async () => { saveFace(await smartFace(im, im.naturalWidth, im.naturalHeight, false, .8)); URL.revokeObjectURL(url); };
  im.src = url;
});
$t('castBack').addEventListener('click', () => { $t('cast').hidden = true; renderShelf(); });
$t('castRead').addEventListener('click', () => { $t('cast').hidden = true; openTale(castTale); });
$t('castPlain').addEventListener('click', () => { CAST[castTale.id] = { names: {}, faces: {} }; $t('cast').hidden = true; openTale(castTale); });
window.READER = { renderShelf, openTale };
