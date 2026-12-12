/* 콩콩 놀이터 화면 흐름 — 첫 화면, 놀이 고르기, 설정, 아이 프로필, 스티커 북, 보호자 공간 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const E = (n, alt = '') => `<img src="img/e/${n}.webp" alt="${esc(alt)}">`;

  const GAMES = [
    { id: 'balloon', name: '풍선 팡팡', sub: '손바닥으로 팡!', img: 'balloon', tint: '#dff1ff', unit: '개', lv: ['아무 풍선이나', '빨간 풍선만', '파랑은 왼손<br>분홍은 오른손'], desc: '떠오르는 풍선을 손바닥으로 터트려요. 주먹을 쥐면 쉬어요.' },
    { id: 'step', name: '콩콩 스텝', sub: '화살표 따라 콩콩', img: 'feet', tint: '#ece5ff', unit: '점', desc: '화살표가 선에 닿을 때 그쪽으로 콩! 노란 공이 오면 두 발을 모아요.' },
    { id: 'hop', name: '폴짝 선 넘기', sub: '20초 동안 좌우로', img: 'frog', tint: '#e0f8e2', unit: '번', lv: ['두 발로<br>폴짝', null, '한 발로<br>폴짝'], desc: '가운데 선을 좌우로 폴짝폴짝 넘어요. 몇 번 넘을 수 있을까요?' },
    { id: 'trace', name: '자세 틀 따라 하기', sub: '틀에 몸을 맞춰요', img: 'lotus', tint: '#fff1cf', unit: '개', lv: ['쉬운 자세와<br>힘 자세', '힘 자세와<br>균형 자세', '균형 자세<br>위주'], desc: '초록 틀과 똑같은 자세를 만들고 3초 동안 버텨요.' },
    { id: 'race', name: '씽씽 레이싱', sub: '두 손이 핸들', img: 'car', tint: '#ffe3e8', unit: '개', desc: '두 손을 앞으로 뻗고 핸들처럼 기울여 별을 모아요. 공사판은 피해요!' },
    { id: 'hoop', name: '쏙쏙 농구', sub: '두 손 번쩍 슛', img: 'basketball', tint: '#ffead8', unit: '점', desc: '좌우로 움직여 골대 아래로 가서 두 손을 번쩍! 뛰면서 던지면 2점이에요.' }
  ];
  const NAMES = { balloon: '풍선 팡팡', step: '콩콩 스텝', hop: '폴짝 선 넘기', trace: '자세 틀', race: '씽씽 레이싱', hoop: '쏙쏙 농구', move: '아침 몸풀기', tale: '동화 읽기' };
  const ICON = { balloon: 'balloon', step: 'feet', hop: 'frog', trace: 'lotus', race: 'car', hoop: 'basketball', move: 'sun', tale: 'book' };
  const SCENE = { hub: 'hub', games: 'hub', stickers: 'hub', move: 'move', tales: 'tales', parent: 'parent' };

  /* ---------- 화면 이동 (휴대폰 뒤로 가기 버튼도 받는다) ---------- */
  let cur = 'hub';
  function show(id, push = true) {
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== id; });
    document.body.dataset.scene = SCENE[id] || 'hub';
    cur = id;
    if (id === 'hub') renderHub();
    if (id === 'games') renderTiles();
    if (id === 'move') renderMoves();
    if (id === 'tales') READER.renderShelf();
    if (id === 'stickers') renderStickers();
    if (id === 'parent') renderParent();
    window.scrollTo(0, 0);
    if (push && id !== 'hub') { try { history.pushState({ s: id }, ''); } catch (e) {} }
  }
  window.addEventListener('popstate', () => {
    if (!$('reader').hidden) { $('rClose').click(); return; }
    if (!$('cam').hidden) { $('camCancel').click(); return; }
    if (!$('cast').hidden) { $('castBack').click(); return; }
    const open = document.querySelector('.sheet:not([hidden])'); if (open) { closeSheet(open); return; }
    if (GAME.G) { $('quit').click(); return; }
    if (!$('end').hidden) { $('back').click(); return; }
    show('hub', false);
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-back]')) { if (history.state && history.state.s) history.back(); else show('hub', false); } });

  /* ---------- 시트 ---------- */
  function openSheet(id) { const s = $(id); s.hidden = false; const f = s.querySelector('button, input'); if (f) setTimeout(() => f.focus(), 50); }
  function closeSheet(s) { s.hidden = true; }
  document.querySelectorAll('.sheet').forEach(s => {
    s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) closeSheet(s); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const s = document.querySelector('.sheet:not([hidden])'); if (s) closeSheet(s); } });

  /* ---------- 첫 화면 ---------- */
  function greet() {
    const h = new Date().getHours(), n = STORE.kid.name;
    const who = n && n !== '친구' ? n + (hasB(n) ? '아' : '야') : '친구야';
    if (h < 5) return [who + ', 이제 코 잘 시간이야', '내일 또 같이 놀자!'];
    if (h < 11) return ['좋은 아침, ' + who + '!', '아침 몸풀기로 몸을 깨워 볼까?'];
    if (h < 17) return [who + ', 오늘은 뭐 하고 놀까?', '콩콩 놀이터에서 신나게 뛰어 보자!'];
    if (h < 20) return [who + ', 저녁에도 콩콩!', '조금만 뛰고 동화도 읽어 볼까?'];
    return [who + ', 잘 준비 됐어?', '동화나라에서 이야기 한 편 어때?'];
  }
  const hasB = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 > 0; };
  let entered = false;
  function renderHub() {
    const k = STORE.kid, d = STORE.data, st = STORE.stickers();
    $('meAv').src = 'img/e/' + k.avatar + '.webp'; $('meName').textContent = k.name;
    $('starN').textContent = d.stars; $('stickerN').textContent = st.have;
    $('goStickers').setAttribute('aria-label', '스티커 북, 스티커 ' + st.have + '개');
    const [a, b] = greet(); $('hello').innerHTML = esc(a) + '<small>' + esc(b) + '</small>';
    Mascot.paint($('beanHero'), 'idle');
    const m = STORE.missionState(), pct = m.done ? 100 : Math.min(100, Math.round(m.best / m.goal * 100));
    $('mission').className = 'mission' + (m.done ? ' done' : '');
    $('mission').innerHTML = `${E(m.done ? 'trophy' : m.img)}<div><small>오늘의 미션</small><b>${esc(m.text)}</b><div class="meter"><i style="width:${pct}%"></i></div></div>` +
      (m.done ? `<span class="chip">${E('star')}+2</span>` : `<button class="jelly yolk pill" type="button" id="missionGo">하러 가기</button>`);
    const go = $('missionGo'); if (go) go.addEventListener('click', () => doMission(m));
    $('week').innerHTML = STORE.week().map(w => `<span class="${w.sec > 0 ? 'on' : ''}${w.today ? ' today' : ''}" title="${w.label}요일">${w.label}</span>`).join('');
    if (!entered) { entered = true; $('hub').classList.add('enter'); setTimeout(() => $('hub').classList.remove('enter'), 1500); }
  }
  function doMission(m) {
    if (m.game === 'tale') return show('tales');
    if (m.game === 'move') return show('move');
    show('games'); openPick(m.game);
  }
  $('goPlay').addEventListener('click', () => show('games'));
  $('goTales').addEventListener('click', () => show('tales'));
  $('goMove').addEventListener('click', () => show('move'));
  $('goStickers').addEventListener('click', () => show('stickers'));
  $('meBtn').addEventListener('click', () => renderWho());

  /* 보호자 공간: 길게 눌러야 열린다(아이가 실수로 들어가지 않게) */
  (function gate() {
    const b = $('gateBtn'); let t = 0;
    const cancel = () => { clearTimeout(t); b.classList.remove('hold'); };
    b.addEventListener('pointerdown', () => { b.classList.add('hold'); t = setTimeout(() => { cancel(); FB.tick(true); show('parent'); }, 1600); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, cancel));
    b.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) { cancel(); show('parent'); } });
    b.addEventListener('click', () => { if (!b.classList.contains('hold')) { b.querySelector('small').textContent = '(꾹 누르고 기다리기)'; } });
  })();

  /* ---------- 놀이 고르기 ---------- */
  function renderTiles() {
    const best = STORE.data.best;
    $('tiles').innerHTML = GAMES.map(g => `<button class="jelly tile" type="button" data-game="${g.id}" data-say="${g.name}"><span class="plate" style="--tint:${g.tint}">${E(g.img)}${g.lv ? '<span class="badge">난이도 ' + (g.lv[1] ? 3 : 2) + '단계</span>' : ''}</span>${esc(g.name)}<small>${esc(g.sub)}</small>${best[g.id] ? `<span class="best">최고 ${best[g.id]}${g.unit}</span>` : ''}</button>`).join('');
    $('tiles').querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => openPick(b.dataset.game)));
  }
  let pickGame = 'balloon', pickLevel = 'easy';
  function openPick(id) {
    const g = GAMES.find(q => q.id === id); if (!g) return;
    pickGame = id;
    $('pickTitle').innerHTML = E(g.img) + esc(g.name);
    $('pickDesc').textContent = g.desc;
    const LV = g.lv;
    $('pickLevel').hidden = !LV;
    if (LV) {
      ['lvlEasy', 'lvlMid', 'lvlHard'].forEach((k, i) => { $(k).innerHTML = LV[i] || ''; });
      document.querySelector('[data-lvl="mid"]').hidden = !LV[1];
      if (!LV[1] && pickLevel === 'mid') pickLevel = 'easy';
      document.querySelectorAll('[data-lvl]').forEach(q => q.setAttribute('aria-checked', String(q.dataset.lvl === pickLevel)));
    }
    openSheet('pick');
  }
  document.querySelectorAll('[data-lvl]').forEach(b => b.addEventListener('click', () => {
    pickLevel = b.dataset.lvl;
    document.querySelectorAll('[data-lvl]').forEach(q => q.setAttribute('aria-checked', String(q === b)));
  }));
  const lvlFor = () => { const g = GAMES.find(q => q.id === pickGame); return g && g.lv ? pickLevel : 'easy'; };
  $('pickSolo').addEventListener('click', () => { $('pick').hidden = true; GAME.enterTv(); GAME.start(pickGame, { level: lvlFor() }); });
  $('pickVs').addEventListener('click', () => { $('pick').hidden = true; GAME.setMode('landscape'); GAME.enterTv(); GAME.start(pickGame, { vs: true, level: lvlFor() }); });

  /* ---------- 설정 ---------- */
  $('costumeSeg').innerHTML = WORLD.COSTUMES.map(c => `<button class="jelly" type="button" data-set="costume" data-val="${c.id}">${c.img ? E(c.img).replace('<img', '<img style="width:40px;height:40px"') + '<small>' + c.name + '</small>' : '없음'}</button>`).join('');
  function syncSettings() {
    const S = STORE.set;
    document.querySelectorAll('[data-set]').forEach(b => {
      const k = b.dataset.set, v = k === 'mode' ? GAME.mode : k === 'cheer' ? (FB.voice ? 'on' : 'off') : S[k];
      b.setAttribute('aria-pressed', String(b.dataset.val === v));
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-set]'); if (!b) return;
    const k = b.dataset.set, v = b.dataset.val;
    if (k === 'mode') GAME.setMode(v); else STORE.setOpt(k, v);
    syncSettings();
  });
  $('setBtn').addEventListener('click', () => { syncSettings(); openSheet('settings'); });

  /* ---------- 몸풀기 ---------- */
  function renderMoves() {
    const icon = { stand: 'sun', mat: 'lotus' };
    $('routines').innerHTML = ROUTINES.map(R => `<button class="jelly routine" type="button" data-routine="${R.id}" data-say="${esc(R.title)}">${E(icon[R.id] || 'sun')}<b>${esc(R.title)}</b><small>${esc(R.how)}</small><span class="chips">${R.list.map(k => `<i>${MOVES[k].name} ${MOVES[k].n}${MOVES[k].kind === 'rep' ? '회' : '초'}</i>`).join('')}</span></button>`).join('');
    $('routines').querySelectorAll('[data-routine]').forEach(b => b.addEventListener('click', () => {
      const R = ROUTINES.find(r => r.id === b.dataset.routine);
      if (R.side) GAME.setMode('landscape');
      GAME.enterTv(); GAME.start('move', { routine: R.id });
    }));
  }

  /* ---------- 누가 놀까요 ---------- */
  function renderWho(edit) {
    const body = $('whoBody');
    if (edit) {
      const k = edit === 'new' ? { name: '', avatar: STORE.AVATARS[(STORE.kids.length * 3) % STORE.AVATARS.length] } : STORE.kids.find(q => q.id === edit);
      let av = k.avatar;
      body.innerHTML = `<h2 id="whoTitle">${E(av)}${edit === 'new' ? '새 친구' : '친구 바꾸기'}</h2>
        <label class="set-row"><b>이름</b><input class="field" id="whoName" maxlength="8" placeholder="예: 하민" value="${esc(k.name === '친구' ? '' : k.name)}"></label>
        <div class="set-row"><b>내 동물 친구</b><div class="avatars" role="radiogroup" aria-label="동물 고르기">${STORE.AVATARS.map(a => `<button type="button" role="radio" data-av="${a}" aria-checked="${a === av}">${E(a)}</button>`).join('')}</div></div>
        <div class="go-row"><button class="jelly bean" type="button" id="whoSave">좋아요</button><button class="jelly" type="button" id="whoCancel">취소</button></div>`;
      body.querySelectorAll('[data-av]').forEach(b => b.addEventListener('click', () => { av = b.dataset.av; body.querySelectorAll('[data-av]').forEach(q => q.setAttribute('aria-checked', String(q === b))); body.querySelector('h2 img').src = 'img/e/' + av + '.webp'; }));
      $('whoSave').addEventListener('click', () => {
        const name = $('whoName').value.trim() || '친구';
        if (edit === 'new') STORE.addKid(name, av); else STORE.editKid(edit, name, av);
        closeSheet($('who')); refresh();
      });
      $('whoCancel').addEventListener('click', () => renderWho());
    } else {
      body.innerHTML = `<h2 id="whoTitle">${E('family')}누가 놀까요?</h2>
        <div class="avatars" style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr))">${STORE.kids.map(k => `<button type="button" data-kid="${k.id}" aria-checked="${k.id === STORE.kid.id}" style="display:grid;gap:4px;aspect-ratio:auto;padding:10px">${E(k.avatar)}<span style="font-family:var(--display);font-size:1.15rem">${esc(k.name)}</span></button>`).join('')}
        <button type="button" data-kid="new" style="display:grid;gap:4px;aspect-ratio:auto;padding:10px;font-size:2.4rem;color:var(--ink-soft)">＋<span style="font-family:var(--display);font-size:1.15rem">새 친구</span></button></div>
        <button class="jelly pill" type="button" id="whoEdit">${esc(STORE.kid.name)} 이름·동물 바꾸기</button>
        <button class="close" type="button" data-close>닫기</button>`;
      body.querySelectorAll('[data-kid]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.kid === 'new') return renderWho('new');
        STORE.use(b.dataset.kid); FB.tick(true); closeSheet($('who')); refresh();
      }));
      $('whoEdit').addEventListener('click', () => renderWho(STORE.kid.id));
    }
    openSheet('who');
  }

  /* ---------- 스티커 북 ---------- */
  function renderStickers() {
    const st = STORE.stickers(), n = st.have, total = st.list.length;
    $('bookProg').innerHTML = n >= total ? `<b>스티커를 모두 모았어요! ${E('trophy').replace('<img', '<img class="e"')}</b>` :
      `<b>다음 스티커까지 별 ${st.next}개</b><div class="meter"><i style="width:${Math.round((STORE.PER_STICKER - st.next) / STORE.PER_STICKER * 100)}%"></i></div><small>별 ${STORE.PER_STICKER}개마다 스티커가 하나씩 붙어요. 지금 ${n} / ${total}개</small>`;
    $('stickerGrid').innerHTML = st.list.map((s, i) => `<span class="${i < n ? 'got' : 'lock'}${i < n && i >= st.seen ? ' new' : ''}">${i < n ? E(s, '스티커') : E(s, '아직 못 받은 스티커')}</span>`).join('');
    STORE.markSeen();
  }

  /* ---------- 보호자 공간 ---------- */
  const fmtMin = s => s >= 60 ? Math.round(s / 60) + '분' : s > 0 ? '1분 미만' : '0분';
  function spark(vals) {
    if (vals.length < 2) return '';
    const mx = Math.max(...vals, 1), w = 92, h = 26, pts = vals.map((v, i) => [i / (vals.length - 1) * (w - 4) + 2, h - 3 - v / mx * (h - 6)]);
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#8b6cff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="3" fill="#8b6cff"/></svg>`;
  }
  let confirmReset = false;
  function renderParent() {
    const k = STORE.kid, d = STORE.data, wk = STORE.week();
    const weekSec = wk.reduce((a, w) => a + w.sec, 0), maxSec = Math.max(60, ...wk.map(w => w.sec));
    const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
    const weekSessions = d.sessions.filter(s => s.at >= weekStart.getTime());
    const sum = g => d.sessions.filter(s => s.g === g).reduce((a, s) => a + s.s, 0);
    const games = Object.keys(NAMES).filter(g => d.sessions.some(s => s.g === g));
    $('parentBody').innerHTML = `
      <section class="panel"><h2>${E('family')}아이</h2>
        <div class="kids">${STORE.kids.map(q => `<div class="kid${q.id === k.id ? ' cur' : ''}">${E(q.avatar)}<div><b>${esc(q.name)}</b><br><small>별 ${(STORE.dataOf(q.id) || {}).stars || 0}개${q.id === k.id ? ' · 지금 노는 친구' : ''}</small></div><div class="acts">${q.id === k.id ? `<button class="jelly" type="button" data-edit="${q.id}">바꾸기</button>` : `<button class="jelly" type="button" data-use="${q.id}">이 친구로</button>`}${STORE.kids.length > 1 ? `<button class="jelly" type="button" data-del="${q.id}" aria-label="${esc(q.name)} 지우기">지우기</button>` : ''}</div></div>`).join('')}</div>
        <button class="jelly pill" type="button" data-edit="new">＋ 아이 추가</button></section>
      <section class="panel"><h2>${E('chart')}${esc(k.name)}의 이번 주</h2>
        <div class="stats"><div class="stat"><b>${fmtMin(weekSec)}</b><small>몸 놀이·읽기 시간</small></div><div class="stat"><b>${weekSessions.length}번</b><small>놀이·읽기 횟수</small></div><div class="stat"><b>${d.stars}개</b><small>모은 별</small></div><div class="stat"><b>${STORE.stickers().have}개</b><small>스티커</small></div></div>
        <div class="bars" role="img" aria-label="요일별 활동 시간">${wk.map(w => `<div class="${w.today ? 'today' : ''}"><i style="height:${Math.round(w.sec / maxSec * 100)}%" ${w.sec ? `data-v="${Math.max(1, Math.round(w.sec / 60))}분"` : ''}></i><span>${w.label}</span></div>`).join('')}</div></section>
      <section class="panel"><h2>${E('trophy')}놀이별 기록</h2>
        ${games.length ? `<table class="rec"><thead><tr><th>놀이</th><th>최고</th><th>최근 10번</th><th>횟수</th></tr></thead><tbody>${games.map(g => {
          const list = d.sessions.filter(s => s.g === g && !s.vs), last = list.slice(-10).map(s => s.s);
          return `<tr><td>${E(ICON[g])}${NAMES[g]}</td><td>${g === 'tale' ? '-' : (d.best[g] ?? '-')}</td><td>${g === 'tale' ? '' : spark(last)}</td><td>${d.sessions.filter(s => s.g === g).length}</td></tr>`;
        }).join('')}</tbody></table>` : '<p>아직 기록이 없어요. 놀이를 한 판 하면 여기에 쌓여요.</p>'}
        <p>지금까지 풍선 ${sum('balloon')}개, 선 넘기 ${sum('hop')}번, 콩콩 스텝 ${sum('step')}점, 몸풀기 동작 ${sum('move')}개, 동화 ${sum('tale')}편.</p></section>
      <section class="panel"><h2>${E('gear')}설정</h2>
        <div class="tool-row"><button class="jelly pill tool" type="button" id="pSet">${E('gear')}놀이 설정 열기</button></div>
        <p>인식 엔진: ${VISION.delegate === 'GPU' ? '그래픽 칩(GPU)으로 빠르게' : VISION.delegate === 'CPU' ? '기본 처리 장치(CPU)' : '아직 놀이를 시작하지 않음'}${VISION.maskBroken ? ' · 이 기기는 놀이 세상(오려 넣기)을 쓸 수 없어 카메라 화면으로 보여 줘요' : ''}</p></section>
      <section class="panel"><h2>${E('lock')}개인정보</h2>
        <p>카메라 영상과 사진은 이 기기 안에서만 처리하고 저장하거나 어디로도 보내지 않아요. 저장되는 것은 아이 이름, 고른 동물, 점수와 별, 놀이 시간뿐이며 이 기기의 브라우저에만 있어요.</p>
        <button class="textbtn" type="button" id="pReset">${confirmReset ? '정말 지울까요? 한 번 더 누르면 ' + esc(k.name) + '의 기록이 모두 지워져요' : esc(k.name) + '의 기록 지우기'}</button></section>
      <section class="panel"><h2>${E('heart')}만든 재료 (오픈소스)</h2>
        <ul class="credits">
          <li>몸·손 인식: Google MediaPipe Tasks Vision 1.4 (Apache-2.0)</li>
          <li>3D 그림: Microsoft Fluent Emoji (MIT)</li>
          <li>글꼴: 주아체, 우아한형제들 (SIL OFL 1.1)</li>
          <li>효과음: ZzFX (MIT) · 폭죽: canvas-confetti (ISC)</li>
          <li>떨림 줄이기: 1-Euro 필터 (Casiez 외, 2012)</li>
          <li>동화 뼈대: 이솝 우화, 그림 형제, 안데르센, 한국 전래동화 등 저작권이 끝난 옛이야기</li>
          <li>동화 글·그림·마스코트 콩콩이는 이 앱을 위해 새로 만들었어요.</li>
        </ul></section>`;
    const P = $('parentBody');
    P.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => { STORE.use(b.dataset.use); renderParent(); }));
    P.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => renderWho(b.dataset.edit)));
    P.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.sure) { STORE.removeKid(b.dataset.del); renderParent(); } else { b.dataset.sure = '1'; b.textContent = '정말 지우기'; b.classList.add('berry'); }
    }));
    $('pSet').addEventListener('click', () => { syncSettings(); openSheet('settings'); });
    $('pReset').addEventListener('click', () => { if (confirmReset) { STORE.resetKid(k.id); confirmReset = false; } else confirmReset = true; renderParent(); });
  }

  function refresh() { if (cur === 'parent') renderParent(); else if (cur === 'hub') renderHub(); else if (cur === 'games') renderTiles(); }

  /* 카카오톡 안에서 열렸을 때 */
  if (/KAKAOTALK/i.test(navigator.userAgent)) { $('inapp').hidden = false; $('openOut').href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); }
  /* 오프라인 실행 */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && /github\.io$|localhost/.test(location.hostname)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  /* 첫 화면이 뜬 뒤 쉬는 동안 몸 인식 자료를 미리 받아 둔다(와이파이·데이터 절약 모드가 아닐 때) */
  window.addEventListener('load', () => {
    const c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    (window.requestIdleCallback || (f => setTimeout(f, 2500)))(() => VISION.prefetch(), { timeout: 5000 });
  });

  window.UI = { show, refresh, openPick, GAMES };
  show('hub', false);
})();
