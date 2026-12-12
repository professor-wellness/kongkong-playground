/* 콩콩 놀이터 기록 저장소 — 아이별 별·스티커·놀이 기록·설정. 모두 이 기기의 localStorage에만 둔다 */
(function () {
  'use strict';
  const KEY = 'kk2';
  const AVATARS = ['rabbit', 'bear', 'cat', 'dog', 'panda', 'fox', 'tiger', 'koala', 'penguin', 'chick', 'unicorn', 'frog', 'monkey', 'pig', 'lion', 'dragon'];
  /* 별을 모으면 차례대로 붙는 스티커 */
  const STICKERS = ['balloon', 'chick', 'rainbow', 'icecream', 'turtle', 'butterfly', 'rocket', 'strawberry', 'dolphin', 'sunflower', 'owl', 'cupcake', 'ladybug', 'kite', 'whale', 'donut',
    'hedgehog', 'clover', 'octopus', 'watermelon', 'sloth', 'mushroom', 'giraffe', 'lollipop', 'bee', 'snowman', 'otter', 'cake', 'zebra', 'blossom', 'trex', 'parrot', 'elephant', 'flamingo', 'sauropod', 'carousel', 'swan', 'circus', 'trophy', 'crown'];
  const PER_STICKER = 6;
  /* 오늘의 미션: 날짜마다 하나 */
  const MISSIONS = [
    { game: 'balloon', goal: 15, text: '풍선 15개 터트리기', img: 'balloon' },
    { game: 'hop', goal: 12, text: '선을 12번 폴짝 넘기', img: 'frog' },
    { game: 'step', goal: 15, text: '콩콩 스텝 15점 내기', img: 'feet' },
    { game: 'move', goal: 1, text: '아침 몸풀기 끝까지 하기', img: 'sun' },
    { game: 'trace', goal: 3, text: '자세 틀 3개 해내기', img: 'lotus' },
    { game: 'tale', goal: 1, text: '동화 한 편 끝까지 읽기', img: 'book' },
    { game: 'hoop', goal: 8, text: '농구 8점 넣기', img: 'basketball' },
    { game: 'race', goal: 10, text: '레이싱 별 10개 모으기', img: 'car' }
  ];
  const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  const fresh = () => ({ v: 1, cur: null, kids: {}, data: {}, set: { world: 'on', costume: 'none', mode: 'portrait', cheer: 'on' } });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = fresh();
  S.set = Object.assign(fresh().set, S.set || {});
  /* 예전 버전에서 모은 별과 설정을 옮겨 온다 */
  function migrate() {
    try {
      const old = Number(localStorage.getItem('kongkong-stars-v1')) || 0;
      if (localStorage.getItem('kongkong-mode') === 'landscape') S.set.mode = 'landscape';
      if (localStorage.getItem('kk-cheer') === 'off') S.set.cheer = 'off';
      return old;
    } catch (e) { return 0; }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const newData = () => ({ stars: 0, seen: 0, sessions: [], best: {}, days: {}, missions: {}, tales: {} });

  function addKid(name, avatar) {
    const id = 'k' + Date.now().toString(36);
    S.kids[id] = { id, name: (name || '').trim().slice(0, 8) || '친구', avatar: AVATARS.includes(avatar) ? avatar : 'rabbit' };
    S.data[id] = newData(); S.cur = id; save(); return S.kids[id];
  }
  if (!S.cur || !S.kids[S.cur]) {
    const ids = Object.keys(S.kids);
    if (ids.length) S.cur = ids[0];
    else { const k = addKid('친구', 'rabbit'); S.data[k.id].stars = migrate(); save(); }
  }
  const D = () => S.data[S.cur] || (S.data[S.cur] = newData());

  const stickerCount = d => Math.min(STICKERS.length, Math.floor(d.stars / PER_STICKER));
  /* 놀이 한 판 기록. 돌려주는 값: 새 기록인지, 새 스티커, 미션 완료 */
  function record({ game, level, vs, score, stars, ms }) {
    const d = D(), before = stickerCount(d), today = day();
    const prevBest = d.best[game];
    const isBest = !vs && game !== 'move' && game !== 'tale' && (prevBest === undefined || score > prevBest) && score > 0;
    if (!vs && game !== 'tale') d.best[game] = Math.max(prevBest || 0, score);
    d.sessions.push({ g: game, l: level || '', vs: vs ? 1 : 0, s: Math.round(score * 10) / 10, st: stars, ms: Math.round(ms || 0), at: Date.now() });
    if (d.sessions.length > 400) d.sessions.splice(0, d.sessions.length - 400);
    d.days[today] = (d.days[today] || 0) + Math.round((ms || 0) / 1000);
    d.stars += stars;
    /* 오늘의 미션 */
    let mission = null;
    const m = todayMission();
    if (!d.missions[today] && m.game === game && score >= m.goal) { d.missions[today] = 1; d.stars += 2; mission = m; }
    const after = stickerCount(d);
    save();
    return { isBest: isBest && prevBest !== undefined, firstTime: prevBest === undefined, sticker: after > before ? STICKERS[after - 1] : null, mission, stars: d.stars };
  }
  function todayMission() { const t = day(); let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return MISSIONS[h % MISSIONS.length]; }
  function missionState() {
    const m = todayMission(), d = D(), t = day(), done = !!d.missions[t];
    let best = 0; d.sessions.forEach(s => { if (s.g === m.game && day(new Date(s.at)) === t && !s.vs) best = Math.max(best, s.s); });
    return { ...m, done, best };
  }
  /* 이번 주(월~일) 놀이 시간(초) */
  function week() {
    const now = new Date(), dow = (now.getDay() + 6) % 7, out = [];
    for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(now.getDate() - dow + i); const k = day(d); out.push({ key: k, sec: D().days[k] || 0, today: i === dow, label: '월화수목금토일'[i] }); }
    return out;
  }

  window.STORE = {
    AVATARS, STICKERS, PER_STICKER, MISSIONS,
    get kid() { return S.kids[S.cur]; },
    get kids() { return Object.values(S.kids); },
    get data() { return D(); },
    dataOf(id) { return S.data[id] || null; },
    get set() { return S.set; },
    setOpt(k, v) { S.set[k] = v; save(); },
    use(id) { if (S.kids[id]) { S.cur = id; save(); } },
    addKid,
    editKid(id, name, avatar) { const k = S.kids[id]; if (!k) return; if (name !== undefined) k.name = name.trim().slice(0, 8) || k.name; if (avatar) k.avatar = avatar; save(); },
    removeKid(id) { if (Object.keys(S.kids).length <= 1) return false; delete S.kids[id]; delete S.data[id]; if (S.cur === id) S.cur = Object.keys(S.kids)[0]; save(); return true; },
    resetKid(id) { S.data[id] = newData(); save(); },
    record, todayMission, missionState, week, day,
    stickers() { const d = D(), n = stickerCount(d); return { have: n, next: PER_STICKER - (d.stars % PER_STICKER), list: STICKERS, seen: d.seen || 0 }; },
    markSeen() { const d = D(); d.seen = stickerCount(d); save(); },
    taleRead(id) { const d = D(); d.tales[id] = (d.tales[id] || 0) + 1; save(); },
    save
  };
})();
