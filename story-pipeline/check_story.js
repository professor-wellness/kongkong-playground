#!/usr/bin/env node
/* 동화나라 스토리 검수기: node story-pipeline/check_story.js story-pipeline/stories/top.v2.json
   독서 레벨 기준(LEVELS)과 구조 규칙을 숫자로 확인한다. 문제가 있으면 종료 코드 1 */
const fs = require('fs');
const LEVELS = {
  1: { pages: [8, 10], lines: [1, 2], maxWords: 6, maxPageWords: 15, refrainMin: 4 },
  2: { pages: [11, 13], lines: [2, 4], maxWords: 10, maxPageWords: 30, refrainMin: 3 },
  3: { pages: [13, 16], lines: [3, 5], maxWords: 14, maxPageWords: 45, refrainMin: 2 },
  /* 긴 이야기(4~7세, 8~10분): Level 2 문장 길이에 쪽 수만 늘린다 */
  4: { pages: [18, 22], lines: [2, 4], maxWords: 10, maxPageWords: 32, refrainMin: 4, interMin: 4, setupMin: 2, actMin: { 기: 3, 승: 4, 전: 4, 결: 4 } }
};
const strip = t => t.replace(/\[([A-Z])\*?([^\]]*)\]/g, '이름$2');
const sentences = t => strip(t).split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
const words = s => s.split(/\s+/).filter(w => /[가-힣A-Za-z0-9]/.test(w)).length;

const story = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const L = LEVELS[story.level];
const errs = [], warns = [];
const body = story.pages.filter(p => !p.kind);
const castKeys = new Set(story.cast.map(c => c.key));

if (!L) errs.push('level은 1, 2, 3 중 하나여야 해요');
else if (body.length < L.pages[0] || body.length > L.pages[1]) errs.push(`본문 ${body.length}쪽: Level ${story.level}은 ${L.pages[0]}~${L.pages[1]}쪽`);

let narr = 0, pastEnd = 0;
const rows = body.map(p => {
  const n = p.lines.length, all = p.lines.flatMap(l => sentences(l.text));
  const longest = Math.max(...all.map(words)), total = all.reduce((a, s) => a + words(s), 0);
  p.lines.filter(l => l.type === 'narration').forEach(l => sentences(l.text).forEach(s => { narr++; if (/(었|았|였|했|졌|웠|렸|켰|쳤|왔|갔|냈|섰|봤|줬|췄)어요[.!]?$/.test(s)) pastEnd++; }));
  if (L) {
    if (n < L.lines[0] || n > L.lines[1]) errs.push(`${p.n}쪽: 글줄 ${n}개 (기준 ${L.lines[0]}~${L.lines[1]})`);
    if (longest > L.maxWords) errs.push(`${p.n}쪽: ${longest}어절 문장 (기준 ${L.maxWords} 이하)`);
    if (total > L.maxPageWords) errs.push(`${p.n}쪽: 쪽 전체 ${total}어절 (기준 ${L.maxPageWords} 이하)`);
  }
  if (!p.narration || !p.narration.tone) errs.push(`${p.n}쪽: 내레이션 톤 없음`);
  if (!p.art || !p.art.scene) errs.push(`${p.n}쪽: 삽화 장면 없음`);
  (p.art && p.art.cast || []).forEach(c => { const k = c.key || c; if (!castKeys.has(k)) errs.push(`${p.n}쪽: 삽화에 없는 캐릭터 ${k}`); });
  p.lines.filter(l => l.type === 'dialogue').forEach(l => { if (!castKeys.has(l.speaker)) errs.push(`${p.n}쪽: 말하는 캐릭터 ${l.speaker} 없음`); });
  (p.sfx || []).forEach(s => { if (!p.lines[s.line] || !p.lines[s.line].text.includes(s.word.split(',')[0])) warns.push(`${p.n}쪽: 효과음 '${s.word}'가 ${s.line}번 줄에 없음`); });
  return { n: p.n, act: p.act, lines: n, longest, total, sfx: (p.sfx || []).length, hook: !!p.turnHook };
});

const text = body.flatMap(p => p.lines.map(l => l.text)).join('\n');
const count = s => text.split(s).length - 1;
const R = story.plan.refrain;
if (L && count(R.before) < L.refrainMin) errs.push(`처음 후렴 '${R.before}' ${count(R.before)}번 (기준 ${L.refrainMin}번 이상)`);
if (R.after && !body.filter(p => p.act === '결').some(p => p.lines.some(l => l.text.includes(R.after)))) errs.push(`바뀐 후렴 '${R.after}'이 결(마지막 막)에 없음`);
story.plan.setupPayoff.forEach(x => { if (x.payoff <= x.setup) errs.push(`단서 '${x.what}': 회수(${x.payoff}쪽)가 심기(${x.setup}쪽)보다 앞`); });
if (!story.plan.heroSolves) errs.push('plan.heroSolves 없음: 주인공이 스스로 푸는 장면을 적어야 해요');
if (L && L.interMin) {
  const inter = body.filter(p => p.interaction).length;
  if (inter < L.interMin) errs.push(`아이 참여 장면 ${inter}곳 (기준 ${L.interMin}곳 이상)`);
  if (story.plan.setupPayoff.length < L.setupMin) errs.push(`단서 심기·회수 ${story.plan.setupPayoff.length}쌍 (기준 ${L.setupMin}쌍 이상)`);
  Object.entries(L.actMin).forEach(([a, n]) => { const k = body.filter(p => p.act === a).length; if (k < n) errs.push(`'${a}' 막 ${k}쪽 (기준 ${n}쪽 이상)`); });
  if (!story.plan.ruleOfThree) errs.push('plan.ruleOfThree 없음: 세 번 시도하는 장면이 필요해요');
  if (!story.plan.darkMoment) errs.push('plan.darkMoment 없음: 주인공이 가장 힘든 순간을 적어야 해요');
  if (!story.source || !story.source.skeleton) errs.push('source.skeleton 없음: 어떤 옛이야기에서 뼈대를 빌렸는지 적어야 해요');
  const end = story.pages.find(p => p.kind === 'end');
  if (!end || !end.activity) errs.push('끝 쪽 몸놀이(activity) 없음');
}
const disc = story.pages.find(p => p.kind === 'end');
if (!disc || !disc.discussion || disc.discussion.length !== 3) errs.push('끝 쪽 질문이 3개가 아님');
else if (new Set(disc.discussion.map(d => d.type)).size < 3) warns.push('질문 3개의 종류(feeling/reason/connect)가 겹침');
const share = narr ? pastEnd / narr : 0;
if (share > .6) warns.push(`서술 문장 ${Math.round(share * 100)}%가 '~었어요'로 끝남 (60% 이하 권장)`);
const moral = story.plan.hiddenMoral.split(':')[0].trim();
if (moral && text.includes(moral)) warns.push(`교훈 낱말 '${moral}'이 본문에 그대로 나옴`);

console.table(rows);
console.log(`처음 후렴 ${count(R.before)}번 · 바뀐 후렴 ${R.after ? count(R.after) : 0}번 · 서술 문장 ${narr}개 중 '~었어요' 끝 ${pastEnd}개 (${Math.round(share * 100)}%) · 넘김 훅 ${rows.filter(r => r.hook).length}쪽`);
warns.forEach(w => console.log('주의:', w));
errs.forEach(e => console.log('고칠 것:', e));
console.log(errs.length ? `검수 실패 (${errs.length}건)` : '검수 통과');
process.exit(errs.length ? 1 : 0);
