/* 동화나라: 그림은 모두 이 코드로 그린 창작 그림이다. 장면은 400x300 좌표에 그린다 */
const ART = (() => {
  const faces = {}; let fid = 0;
  /* 사진 얼굴: 머리 원 안에 사진을 넣고, 뒤집힌 캐릭터라도 사진은 원래 방향으로 보이게 한다 */
  const photo = (k, cx, cy, r, f, fur, edge) => {
    if (!faces[k]) return '';
    const id = 'fc' + (++fid), fr = r * .8;
    return `<defs><radialGradient id="${id}g"><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
      <mask id="${id}m" maskContentUnits="userSpaceOnUse"><circle cx="${cx}" cy="${cy}" r="${fr}" fill="url(#${id}g)"/></mask>
      <filter id="${id}f" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".78"/><feComponentTransfer><feFuncR type="linear" slope="1.04" intercept=".04"/><feFuncG type="linear" slope="1" intercept=".02"/><feFuncB type="linear" slope=".88" intercept=".01"/></feComponentTransfer></filter></defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fur}" ${edge ? `stroke="${edge}" stroke-width="2"` : ''}/>
      <g transform="${f < 0 ? `translate(${2 * cx},0) scale(-1,1)` : ''}"><image href="${faces[k]}" x="${cx - fr}" y="${cy - fr}" width="${2 * fr}" height="${2 * fr}" preserveAspectRatio="xMidYMid slice" mask="url(#${id}m)" filter="url(#${id}f)"/></g>
      <ellipse cx="${cx - fr * .52}" cy="${cy + fr * .38}" rx="${fr * .2}" ry="${fr * .12}" fill="#f4a9b8" opacity=".38"/><ellipse cx="${cx + fr * .52}" cy="${cy + fr * .38}" rx="${fr * .2}" ry="${fr * .12}" fill="#f4a9b8" opacity=".38"/>`;
  };
  const C = { fur: '#c47a3c', furD: '#9a5a26', belly: '#f6dcb4', ink: '#3b2314', bunny: '#fbf7f2', bunnyL: '#d9cfc4', pink: '#f4a9b8', bear: '#8a5a3b', bearL: '#d9b08c' };
  const face = (ex, ey, mood, dir = 1) => {
    let s = '';
    if (mood === 'shy' || mood === 'joy') s += `<path d="M${ex - 4},${ey} q4,-4 8,0" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
    else s += `<circle cx="${ex}" cy="${ey}" r="3.4" fill="${C.ink}"/><circle cx="${ex + 1.2}" cy="${ey - 1.2}" r="1.1" fill="#fff"/>`;
    if (mood === 'sad') s += `<path d="M${ex - 5},${ey - 7} l8,3" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/><path d="M${ex + 1},${ey + 5} q-3,6 0,8 q3,-2 0,-8z" fill="#7cc7ff"/>`;
    if (mood === 'shy' || mood === 'joy' || mood === 'happy') s += `<ellipse cx="${ex + 2 * dir}" cy="${ey + 8}" rx="5" ry="3" fill="${C.pink}" opacity=".75"/>`;
    return s;
  };
  const mouth = (mx, my, mood) => mood === 'sad' || mood === 'pout' ? `<path d="M${mx - 4},${my + 2} q4,-4 8,0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`
    : mood === 'cry' ? `<ellipse cx="${mx}" cy="${my + 1}" rx="3.5" ry="4" fill="${C.ink}"/>`
    : `<path d="M${mx - 4},${my} q4,4 8,0" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`;
  const acorn = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="3" rx="6" ry="7.5" fill="#b9732f"/><path d="M-7,-1 q7,-8 14,0 q-7,3 -14,0z" fill="#6e4521"/><path d="M0,-6 l1,-4" stroke="#6e4521" stroke-width="2" stroke-linecap="round"/></g>`;
  const pile = (x, y, n = 9, s = 1) => { let o = ''; for (let i = 0; i < n; i++) { const r = Math.floor(Math.sqrt(i * 2)); const k = i - r * r / 2; o += acorn(x + (k - r / 2) * 12 * s + ((i * 37) % 7 - 3), y - r * 10 * s, s); } return o; };
  const squirrel = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-8,-18 C-62,-16 -74,-92 -36,-104 C-8,-112 8,-86 -12,-78 C-28,-72 -32,-50 -8,-40 Z" fill="${C.furD}"/>
      <path d="M-30,-96 C-50,-86 -52,-50 -20,-32" fill="none" stroke="${C.fur}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="4" cy="-30" rx="22" ry="27" fill="${C.fur}"/>
      <ellipse cx="11" cy="-25" rx="12" ry="18" fill="${C.belly}"/>
      <ellipse cx="-6" cy="-3" rx="10" ry="5" fill="${C.furD}"/><ellipse cx="16" cy="-3" rx="10" ry="5" fill="${C.furD}"/>
      <path d="M-2,-82 L1,-101 L11,-86 Z" fill="${C.furD}"/><path d="M16,-87 L24,-103 L29,-84 Z" fill="${C.furD}"/>
      ${faces[o.k || 'D'] ? photo(o.k || 'D', 12, -68, 27, f, C.fur) : `<circle cx="12" cy="-68" r="21" fill="${C.fur}"/>
      <ellipse cx="25" cy="-61" rx="${o.cheeks ? 13 : 9}" ry="${o.cheeks ? 11 : 7}" fill="${C.belly}"/>
      <circle cx="33" cy="-64" r="3" fill="${C.ink}"/>
      ${face(17, -72, m)}
      ${mouth(26, -54, m)}`}
      ${o.hold ? acorn(24, -36, 1.2) : `<ellipse cx="22" cy="-38" rx="6" ry="4" fill="${C.furD}"/>`}
    </g>`;
  };
  const bunny = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <circle cx="-20" cy="-22" r="8" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/>
      <ellipse cx="0" cy="-28" rx="21" ry="27" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/>
      <g transform="rotate(${o.ears || -8} -2 -84)"><ellipse cx="-2" cy="-104" rx="7" ry="23" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/><ellipse cx="-2" cy="-104" rx="3" ry="16" fill="${C.pink}"/></g>
      <g transform="rotate(12 10 -84)"><ellipse cx="10" cy="-104" rx="7" ry="23" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/><ellipse cx="10" cy="-104" rx="3" ry="16" fill="${C.pink}"/></g>
      ${faces[o.k || 'T'] ? photo(o.k || 'T', 5, -66, 25, f, C.bunny, C.bunnyL) : `<circle cx="5" cy="-66" r="19" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/>
      ${face(12, -70, m)}
      <ellipse cx="21" cy="-63" rx="3" ry="2.2" fill="${C.pink}"/>
      ${mouth(19, -56, m)}`}
      <ellipse cx="-8" cy="-2" rx="11" ry="5" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/><ellipse cx="12" cy="-2" rx="11" ry="5" fill="${C.bunny}" stroke="${C.bunnyL}" stroke-width="2"/>
    </g>`;
  };
  const bear = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <ellipse cx="0" cy="-36" rx="31" ry="35" fill="${C.bear}"/>
      <ellipse cx="4" cy="-30" rx="18" ry="22" fill="${C.bearL}"/>
      ${o.rub ? `<ellipse cx="6" cy="-34" rx="12" ry="7" fill="${C.bear}" transform="rotate(-20 6 -34)"/>` : ''}
      <ellipse cx="-13" cy="-3" rx="13" ry="6" fill="${C.bear}"/><ellipse cx="17" cy="-3" rx="13" ry="6" fill="${C.bear}"/>
      <circle cx="-14" cy="-100" r="9" fill="${C.bear}"/><circle cx="22" cy="-100" r="9" fill="${C.bear}"/>
      <circle cx="-14" cy="-100" r="4" fill="${C.bearL}"/><circle cx="22" cy="-100" r="4" fill="${C.bearL}"/>
      ${faces[o.k || 'G'] ? photo(o.k || 'G', 4, -82, 30, f, C.bear) : `<circle cx="4" cy="-82" r="25" fill="${C.bear}"/>
      <ellipse cx="12" cy="-73" rx="12" ry="9" fill="${C.bearL}"/>
      <ellipse cx="14" cy="-78" rx="4.5" ry="3.2" fill="${C.ink}"/>
      ${face(-2, -88, m)}${face(20, -90, m)}
      ${mouth(14, -69, m)}`}
    </g>`;
  };
  const tree = (x, y, s = 1, snow = false) => `<g transform="translate(${x},${y}) scale(${s})">
    <path d="M-9,0 L-6,-70 L6,-70 L9,0 Z" fill="#7a4b2a"/>
    <circle cx="0" cy="-92" r="34" fill="${snow ? '#f4f8ff' : '#e0813a'}"/><circle cx="-26" cy="-74" r="24" fill="${snow ? '#e9f1fb' : '#d06a2b'}"/><circle cx="26" cy="-76" r="25" fill="${snow ? '#eef4fc' : '#eb9a3e'}"/>
    ${snow ? '' : '<circle cx="-8" cy="-100" r="4" fill="#b9732f"/><circle cx="14" cy="-82" r="4" fill="#b9732f"/><circle cx="-24" cy="-70" r="4" fill="#b9732f"/>'}
  </g>`;
  const oak = (snow = false) => `<path d="M168,236 C176,170 172,120 160,70 L240,70 C228,120 224,170 232,236 Z" fill="#7a4b2a"/>
    <path d="M150,240 q20,-10 30,-6 M250,240 q-20,-10 -30,-6" stroke="#7a4b2a" stroke-width="10" stroke-linecap="round" fill="none"/>
    <ellipse cx="200" cy="40" rx="150" ry="70" fill="${snow ? '#f4f8ff' : '#d8742f'}"/>
    <ellipse cx="110" cy="70" rx="70" ry="40" fill="${snow ? '#e8f0fb' : '#e8913b'}"/><ellipse cx="290" cy="68" rx="72" ry="42" fill="${snow ? '#edf3fc' : '#c9622a'}"/>
    <ellipse cx="200" cy="150" rx="18" ry="24" fill="#3e2615"/>`;
  const sky = (top, bot, ground, gy = 230) => `<defs><linearGradient id="sk${top.slice(1)}${++fid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
    <rect x="-200" y="-150" width="800" height="500" fill="url(#sk${top.slice(1)}${fid})"/><path d="M-200,${gy} Q-100,${gy + 12} 0,${gy} T200,${gy} T400,${gy} T600,${gy} V340 H-200 Z" fill="${ground}"/>`;
  const leaves = () => [[60, 40], [330, 30], [280, 110], [120, 120], [360, 160]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="3" fill="${i % 2 ? '#e8913b' : '#c9622a'}" transform="rotate(${i * 40} ${a} ${b})"/>`).join('');
  const snowfall = (n = 26) => { let o = '<g class="snow">'; for (let i = 0; i < n; i++) { const x = (i * 53) % 640 - 120, r = 2 + (i % 3), d = 4 + (i % 5); o += `<circle cx="${x}" cy="${(i * 37) % 300}" r="${r}" fill="#fff" opacity=".9" style="animation-duration:${d}s;animation-delay:-${(i * 0.7) % d}s"/>`; } return o + '</g>'; };
  const autumn = () => sky('#ffe3b0', '#fff4dc', '#e2b05f') + tree(-70, 232, 1.05) + tree(470, 232, 1.1);
  const winter = () => sky('#cfe4fb', '#eef5ff', '#ffffff') + tree(-70, 236, 1.05, true) + tree(470, 236, 1.1, true);
  const wrap = (body, label) => `<svg viewBox="-110 -60 620 349" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  /* ---- 새 등장인물: 모두 발바닥 가운데가 (0,0), 오른쪽을 본다. o.k는 얼굴 사진 자리 ---- */
  const N = { lion: '#e9a93e', lionD: '#c98a2a', mane: '#b8611f', duck: '#ffd84a', duckD: '#f0b92a', beak: '#ff9a3c', rac: '#8f95a3', racD: '#5d6270', racL: '#e3e4ea', mask: '#3d4150', turtle: '#a8c98a', shell: '#5f9a57', shellD: '#3f7a3f' };
  const head = (k, cx, cy, r, f, fur, edge, drawn) => faces[k] ? photo(k, cx, cy, r, f, fur, edge) : drawn;
  const lion = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'L';
    let mane = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mane += `<circle cx="${10 + Math.cos(a) * 25}" cy="${-66 + Math.sin(a) * 25}" r="11" fill="${N.mane}"/>`; }
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-16,-20 C-40,-18 -46,-38 -42,-50" fill="none" stroke="${N.lion}" stroke-width="5" stroke-linecap="round"/><circle cx="-42" cy="-53" r="6" fill="${N.mane}"/>
      <ellipse cx="2" cy="-28" rx="22" ry="25" fill="${N.lion}"/><ellipse cx="8" cy="-24" rx="12" ry="16" fill="${C.belly}"/>
      <ellipse cx="-8" cy="-3" rx="10" ry="5" fill="${N.lionD}"/><ellipse cx="14" cy="-3" rx="10" ry="5" fill="${N.lionD}"/>
      ${mane}
      ${head(k, 10, -66, 26, f, N.mane, null, `<circle cx="-5" cy="-82" r="6" fill="${N.lion}"/><circle cx="25" cy="-82" r="6" fill="${N.lion}"/>
      <circle cx="10" cy="-66" r="20" fill="${N.lion}"/><ellipse cx="20" cy="-58" rx="9" ry="7" fill="${C.belly}"/>
      <path d="M24,-63 l5,0 l-2.5,4z" fill="${C.ink}"/>${face(15, -70, m)}${mouth(22, -52, m)}`)}
      ${o.paw ? `<ellipse cx="26" cy="-34" rx="7" ry="5" fill="${N.lionD}"/>` : ''}
    </g>`;
  };
  const lioness = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'M';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-24,-28 C-52,-26 -58,-52 -52,-66" fill="none" stroke="${N.lion}" stroke-width="6" stroke-linecap="round"/><circle cx="-52" cy="-69" r="7" fill="${N.mane}"/>
      <ellipse cx="0" cy="-36" rx="31" ry="34" fill="${N.lion}"/><ellipse cx="8" cy="-32" rx="16" ry="22" fill="${C.belly}"/>
      <ellipse cx="-14" cy="-3" rx="13" ry="6" fill="${N.lionD}"/><ellipse cx="18" cy="-3" rx="13" ry="6" fill="${N.lionD}"/>
      ${head(k, 8, -84, 27, f, N.lionD, null, `<circle cx="-8" cy="-104" r="8" fill="${N.lion}"/><circle cx="24" cy="-104" r="8" fill="${N.lion}"/>
      <circle cx="8" cy="-84" r="25" fill="${N.lion}"/><ellipse cx="20" cy="-74" rx="11" ry="8" fill="${C.belly}"/>
      <path d="M24,-80 l6,0 l-3,5z" fill="${C.ink}"/>${face(13, -90, m)}${mouth(23, -67, m)}`)}
    </g>`;
  };
  const duck = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'O';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-6,0 l-6,4 M-6,0 l0,6 M-6,0 l6,4 M8,0 l-6,4 M8,0 l0,6 M8,0 l6,4" stroke="${N.beak}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="0" cy="-20" rx="22" ry="17" fill="${N.duck}"/><path d="M-20,-24 q-10,-8 -6,-16 q8,6 10,12z" fill="${N.duckD}"/>
      <ellipse cx="-2" cy="-20" rx="11" ry="7" fill="${N.duckD}" transform="rotate(-15 -2 -20)"/>
      ${head(k, 10, -50, 19, f, N.duck, N.duckD, `<circle cx="10" cy="-50" r="16" fill="${N.duck}"/><path d="M8,-66 q2,-8 8,-6 q-4,2 -2,6z" fill="${N.duckD}"/>
      <path d="M22,-50 q12,-2 14,3 q-6,5 -14,2z" fill="${N.beak}"/>${face(15, -54, m)}`)}
      ${faces[k] ? `<path d="M${f < 0 ? 26 : 26},-48 q12,-2 14,3 q-6,5 -14,2z" fill="${N.beak}"/>` : ''}
    </g>`;
  };
  const raccoon = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'R';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <g transform="rotate(-35 -18 -24)"><ellipse cx="-34" cy="-24" rx="22" ry="9" fill="${N.rac}"/><path d="M-46,-32 v16 M-36,-33 v18 M-26,-32 v16" stroke="${N.mask}" stroke-width="5"/></g>
      <ellipse cx="2" cy="-28" rx="21" ry="25" fill="${N.rac}"/><ellipse cx="8" cy="-24" rx="11" ry="16" fill="${N.racL}"/>
      <ellipse cx="-8" cy="-3" rx="10" ry="5" fill="${N.racD}"/><ellipse cx="14" cy="-3" rx="10" ry="5" fill="${N.racD}"/>
      ${head(k, 12, -66, 25, f, N.rac, N.racD, `<path d="M-6,-78 L-2,-96 L10,-84 Z" fill="${N.racD}"/><path d="M16,-86 L28,-98 L30,-78 Z" fill="${N.racD}"/>
      <circle cx="12" cy="-66" r="21" fill="${N.rac}"/><ellipse cx="24" cy="-58" rx="10" ry="7" fill="${N.racL}"/>
      <ellipse cx="14" cy="-70" rx="17" ry="7" fill="${N.mask}"/><circle cx="18" cy="-70" r="5" fill="#fff"/>${face(18, -70, m)}
      <circle cx="32" cy="-61" r="3" fill="${C.ink}"/>${mouth(26, -52, m)}`)}
      ${o.ball ? `<g transform="translate(30,-34)"><circle r="10" fill="#ff6b6b"/><path d="M-10,0 h20 M0,-10 v20" stroke="#fff" stroke-width="3"/></g>` : ''}
    </g>`;
  };
  const turtle = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'K';
    s *= 1.3;
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <ellipse cx="-22" cy="-4" rx="9" ry="6" fill="${N.turtle}"/><ellipse cx="18" cy="-4" rx="9" ry="6" fill="${N.turtle}"/>
      <path d="M26,-14 q16,-6 20,-30" fill="none" stroke="${N.turtle}" stroke-width="15" stroke-linecap="round"/>
      <path d="M-40,-10 Q-36,-62 0,-62 Q36,-62 38,-10 Z" fill="${N.shell}"/>
      <path d="M-20,-14 L-14,-44 L12,-44 L18,-14 M-14,-44 L-2,-58 L12,-44 M-36,-24 L-20,-14 M34,-24 L18,-14" fill="none" stroke="${N.shellD}" stroke-width="3"/>
      <rect x="-42" y="-14" width="82" height="8" rx="4" fill="${N.shellD}"/>
      ${head(k, 48, -52, 24, f, N.turtle, N.shellD, `<circle cx="48" cy="-52" r="20" fill="${N.turtle}"/>${face(48, -57, m)}${face(61, -57, m)}
      ${o.young ? '' : `<circle cx="48" cy="-57" r="6.5" fill="none" stroke="${C.ink}" stroke-width="1.6"/><circle cx="61" cy="-57" r="6.5" fill="none" stroke="${C.ink}" stroke-width="1.6"/><path d="M54.5,-57 h0.1" stroke="${C.ink}" stroke-width="2"/>`}
      ${mouth(56, -43, m)}${o.young ? '' : `<path d="M34,-66 q12,-10 26,-4" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`}`)}
      ${o.young ? '' : `<path d="M70,-26 L76,0" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><path d="M64,-30 q6,-8 8,4" fill="none" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/>`}
    </g>`;
  };
  /* ---- 새 장면 소품 ---- */
  const meadow = () => sky('#bfe6ff', '#eef9ff', '#9fd36b') + `<circle cx="430" cy="-10" r="34" fill="#fff2a8"/>` + bush(-70, 232) + bush(480, 232);
  const bush = (x, y, s = 1, c = '#6fbf5a') => `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-18" cy="-14" r="18" fill="${c}"/><circle cx="4" cy="-24" r="22" fill="${c}"/><circle cx="26" cy="-12" r="16" fill="${c}"/></g>`;
  const rainy = () => sky('#7d8ea6', '#b3bfce', '#7fae5a') + cloud(40, -20, 1.4, '#9aa6b8') + cloud(330, -30, 1.6, '#8e9aac');
  const cloud = (x, y, s = 1, c = '#fff') => `<g transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="0" r="22" fill="${c}"/><circle cx="26" cy="-10" r="28" fill="${c}"/><circle cx="56" cy="0" r="22" fill="${c}"/><rect x="0" y="0" width="56" height="22" fill="${c}"/></g>`;
  const rain = (n = 60) => { let o = '<g class="rain">'; for (let i = 0; i < n; i++) { const x = (i * 47) % 660 - 110, y = (i * 61) % 340 - 60, d = .6 + (i % 4) * .12; o += `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 16}" stroke="#e8f2ff" stroke-width="2" stroke-linecap="round" opacity=".8" style="animation-duration:${d}s;animation-delay:-${(i * .13) % d}s"/>`; } return o + '</g>'; };
  const river = (flood = false) => `<path d="M140,226 C150,250 130,270 150,300 L270,300 C250,270 270,250 262,226 Z" fill="${flood ? '#4a86bd' : '#6cc0ef'}"/>
    <path d="M150,${flood ? 250 : 256} q14,-8 28,0 t28,0 t28,0 t28,0 M146,272 q14,-8 28,0 t28,0 t28,0 t28,0" fill="none" stroke="#e3f4ff" stroke-width="3" opacity=".8" class="wave"/>`;
  const log = () => `<rect x="118" y="212" width="164" height="18" rx="9" fill="#8a5a33"/><ellipse cx="122" cy="221" rx="6" ry="9" fill="#c69a6a"/><ellipse cx="278" cy="221" rx="6" ry="9" fill="#c69a6a"/><path d="M150,218 h30 M200,224 h40" stroke="#6e4521" stroke-width="2"/>`;
  const rock = (x, y, s = 1) => `<path transform="translate(${x},${y}) scale(${s})" d="M-30,0 Q-34,-26 -10,-30 Q14,-38 28,-18 Q36,-4 30,0 Z" fill="#8d96a3"/>`;
  const den = () => `<path d="M-110,232 Q-100,120 -10,110 Q70,104 90,232 Z" fill="#9a8f84"/><path d="M-30,232 Q-28,180 10,176 Q46,180 50,232 Z" fill="#4b4038"/>`;
  const rainbow = () => `<g opacity=".85">${['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].map((c, i) => `<path d="M${-40 + i * 10},236 A${240 - i * 10},${190 - i * 10} 0 0 1 ${440 - i * 10},236" fill="none" stroke="${c}" stroke-width="10"/>`).join('')}</g>`;
  const night = (g = '#3f6a3a') => sky('#1c2750', '#38487f', g) + `<circle cx="440" cy="-10" r="26" fill="#fff6c8"/><circle cx="430" cy="-16" r="24" fill="#26325f"/>` + stars();
  const stars = (n = 22) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle class="twinkle" cx="${(i * 73) % 620 - 110}" cy="${(i * 29) % 120 - 50}" r="${1.5 + (i % 3)}" fill="#fff8d0" style="animation-delay:-${(i * .37) % 2.4}s"/>`; return o; };
  const fireflies = (n = 12) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle class="fly" cx="${(i * 97) % 600 - 90}" cy="${120 + (i * 41) % 110}" r="4" fill="#fff38a" style="animation-delay:-${(i * .53) % 4}s;filter:drop-shadow(0 0 4px #fff38a)"/>`; return o; };
  const thought = (cx, cy, inner) => `<circle cx="${cx - 52}" cy="${cy + 60}" r="6" fill="#fff"/><circle cx="${cx - 38}" cy="${cy + 44}" r="9" fill="#fff"/><ellipse cx="${cx}" cy="${cy}" rx="62" ry="44" fill="#fff" stroke="#c9d3e3" stroke-width="2"/>${inner}`;
  const cottage = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-60" y="-80" width="120" height="80" fill="#f4e3c3"/><path d="M-72,-78 L0,-130 L72,-78 Z" fill="#c8553d"/><rect x="-14" y="-46" width="28" height="46" rx="4" fill="#8a5a33"/><circle cx="8" cy="-22" r="2.5" fill="#ffd84a"/><rect x="-48" y="-64" width="24" height="22" fill="#9cd3f5" stroke="#8a5a33" stroke-width="3"/><rect x="24" y="-64" width="24" height="22" fill="#9cd3f5" stroke="#8a5a33" stroke-width="3"/></g>`;
  const fence = (x1, x2, y) => { let o = `<rect x="${x1}" y="${y - 26}" width="${x2 - x1}" height="5" fill="#fff"/><rect x="${x1}" y="${y - 12}" width="${x2 - x1}" height="5" fill="#fff"/>`; for (let x = x1; x <= x2; x += 22) o += `<path d="M${x},${y} v-36 l5,-6 l5,6 v36 z" fill="#fff" stroke="#d6d0c4" stroke-width="1"/>`; return o; };
  const flower = (x, y, c = '#ff7eb6', s = 1, cls = '') => `<g transform="translate(${x},${y}) scale(${s})"><g class="${cls}"><path d="M0,0 v-26" stroke="#4f9d47" stroke-width="3"/><ellipse cx="-6" cy="-12" rx="6" ry="3" fill="#4f9d47"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 7}" cy="${-30 + Math.sin(a * Math.PI / 180) * 7}" r="6" fill="${c}"/>`).join('')}<circle cx="0" cy="-30" r="4.5" fill="#ffd84a"/></g></g>`;
  const pot = (x, y, s = 1, flowers = true, cls = '') => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-22,0 L-28,-34 L28,-34 L22,0 Z" fill="#d9774a"/><rect x="-31" y="-40" width="62" height="9" rx="3" fill="#c4643a"/>${flowers ? flower(-14, -40, '#ff7eb6', 1, cls) + flower(4, -42, '#ffd43b', 1.1, cls) + flower(18, -38, '#9775fa', .9, cls) : ''}</g>`;
  const broken = (x, y) => `<g transform="translate(${x},${y})"><path d="M-30,0 l10,-16 l12,8 z M2,0 l6,-20 l16,6 l-4,14 z M30,-2 l8,-10 l10,10 z" fill="#d9774a"/><ellipse cx="0" cy="0" rx="34" ry="5" fill="#7a5235"/><g transform="rotate(70 -10 -4)">${flower(-10, -4, '#ff7eb6', .9)}</g></g>`;
  const butterflies = (n = 5) => { let o = ''; for (let i = 0; i < n; i++) { const x = (i * 131) % 560 - 70, y = 110 + (i * 37) % 70, c = ['#ffa94d', '#9775fa', '#4dabf7', '#ff7eb6', '#69db7c'][i % 5]; o += `<g class="flutter" style="animation-delay:-${i * .6}s"><g transform="translate(${x},${y})"><ellipse cx="-6" cy="0" rx="7" ry="10" fill="${c}"/><ellipse cx="6" cy="0" rx="7" ry="10" fill="${c}"/><rect x="-1.5" y="-8" width="3" height="16" rx="1.5" fill="#3b2314"/></g></g>`; } return o; };
  const room = () => `<rect x="-200" y="-150" width="800" height="500" fill="#2f3b66"/><rect x="-200" y="240" width="800" height="110" fill="#5a4636"/>
    <rect x="300" y="20" width="130" height="110" rx="8" fill="#1c2750" stroke="#8a5a33" stroke-width="10"/><path d="M365,20 v110 M300,75 h130" stroke="#8a5a33" stroke-width="6"/><circle cx="335" cy="52" r="14" fill="#fff6c8"/><circle cx="330" cy="48" r="13" fill="#1c2750"/>
    <circle class="twinkle" cx="400" cy="45" r="2.5" fill="#fff8d0"/><circle class="twinkle" cx="388" cy="100" r="2" fill="#fff8d0" style="animation-delay:-1s"/>
    <rect x="-60" y="196" width="200" height="50" rx="10" fill="#8a5a33"/><rect x="-50" y="180" width="190" height="30" rx="10" fill="#7fa3e0"/><ellipse cx="-30" cy="182" rx="26" ry="12" fill="#fff"/>`;
  /* ---- 이솝 이야기 등장인물 ---- */
  const F2 = { mouse: '#a9a3ab', mouseD: '#857f88', fox: '#e8743b', foxD: '#c45a28', crane: '#f7f6f1', craneD: '#2f3440', neck: '#c9ccd3', beakC: '#e0b04a', leg: '#7a7f8a', cap: '#e8384f' };
  const mouse = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'J';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-14,-8 C-34,-6 -40,-24 -30,-34" fill="none" stroke="#e6a8b4" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="0" cy="-13" rx="15" ry="13" fill="${F2.mouse}"/><ellipse cx="4" cy="-11" rx="8" ry="8" fill="#ece7ee"/>
      <ellipse cx="-6" cy="-1" rx="6" ry="3" fill="#e6a8b4"/><ellipse cx="8" cy="-1" rx="6" ry="3" fill="#e6a8b4"/>
      ${head(k, 10, -34, 15, f, F2.mouse, F2.mouseD, `<circle cx="1" cy="-48" r="9" fill="${F2.mouse}"/><circle cx="1" cy="-48" r="5" fill="#f2b8c4"/><circle cx="17" cy="-49" r="9" fill="${F2.mouse}"/><circle cx="17" cy="-49" r="5" fill="#f2b8c4"/>
      <circle cx="10" cy="-34" r="12" fill="${F2.mouse}"/><path d="M18,-38 Q30,-33 19,-27 Z" fill="${F2.mouse}"/><circle cx="29" cy="-33" r="2.6" fill="#e6788c"/>
      ${face(14, -37, m)}<path d="M24,-30 l8,2 M24,-32 l8,-2" stroke="${F2.mouseD}" stroke-width="1"/>`)}
      ${faces[k] ? `<circle cx="-1" cy="-52" r="8" fill="${F2.mouse}"/><circle cx="21" cy="-52" r="8" fill="${F2.mouse}"/>` : ''}
    </g>`;
  };
  const fox = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'F';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-14,-22 C-56,-20 -66,-58 -44,-74 C-38,-56 -26,-40 -10,-36 Z" fill="${F2.fox}"/><path d="M-44,-74 C-50,-66 -52,-58 -50,-52 C-46,-60 -42,-66 -44,-74 Z" fill="#fff"/>
      <ellipse cx="2" cy="-28" rx="20" ry="25" fill="${F2.fox}"/><ellipse cx="9" cy="-26" rx="11" ry="17" fill="#fff6ec"/>
      <ellipse cx="-8" cy="-3" rx="9" ry="5" fill="${F2.foxD}"/><ellipse cx="14" cy="-3" rx="9" ry="5" fill="${F2.foxD}"/>
      ${head(k, 12, -66, 25, f, F2.fox, F2.foxD, `<path d="M-6,-74 L-4,-100 L12,-82 Z" fill="${F2.fox}"/><path d="M-4,-94 L-4,-100 L2,-92 Z" fill="${C.ink}"/><path d="M16,-84 L30,-102 L32,-76 Z" fill="${F2.fox}"/><path d="M28,-98 L30,-102 L31,-94 Z" fill="${C.ink}"/>
      <circle cx="12" cy="-66" r="20" fill="${F2.fox}"/><path d="M14,-62 Q40,-62 40,-56 Q30,-48 14,-50 Z" fill="#fff6ec"/><circle cx="40" cy="-58" r="3.5" fill="${C.ink}"/>
      ${face(19, -72, m)}${mouth(29, -51, m)}`)}
    </g>`;
  };
  const crane = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'C', dip = o.dip;
    const hx = dip ? 46 : 20, hy = dip ? -56 : -132;
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-6,0 L-4,-46 M8,0 L6,-46" stroke="${F2.leg}" stroke-width="3.5" stroke-linecap="round"/><path d="M-6,0 l-8,2 M8,0 l8,2" stroke="${F2.leg}" stroke-width="3" stroke-linecap="round"/>
      <path d="M-34,-62 q-14,4 -18,16 q14,-2 22,-8z" fill="${F2.craneD}"/>
      <ellipse cx="0" cy="-62" rx="30" ry="20" fill="${F2.crane}" stroke="#dcdbd4" stroke-width="2"/><path d="M-26,-66 q14,-12 34,-4" fill="none" stroke="#dcdbd4" stroke-width="3"/>
      <path d="M16,-74 Q${dip ? '40,-74 ' + hx + ',' + (hy + 10) : '24,-100 ' + hx + ',' + (hy + 12)}" fill="none" stroke="${F2.neck}" stroke-width="10" stroke-linecap="round"/>
      ${head(k, hx, hy, 18, f, F2.crane, '#dcdbd4', `<circle cx="${hx}" cy="${hy}" r="12" fill="${F2.crane}" stroke="#dcdbd4" stroke-width="2"/><path d="M${hx - 6},${hy - 10} a7,5 0 0 1 12,0 z" fill="${F2.cap}"/>${face(hx + 3, hy - 2, m)}`)}
      <path d="M${hx + (faces[k] ? 16 : 10)},${hy + 1} l${dip ? 10 : 36},${dip ? 26 : 4} l${dip ? -16 : -34},${dip ? -20 : 2} z" fill="${F2.beakC}"/>
    </g>`;
  };
  /* 젊은 거북: 안경과 지팡이 없이 */
  const kid = (x, y, s = 1, o = {}) => turtle(x, y, s, { ...o, young: true });
  const zzz = (x, y) => `<g class="zz"><text x="${x}" y="${y}" font-family="Jua, sans-serif" font-size="22" fill="#23395b">z</text><text x="${x + 14}" y="${y - 16}" font-family="Jua, sans-serif" font-size="28" fill="#23395b">z</text><text x="${x + 32}" y="${y - 36}" font-family="Jua, sans-serif" font-size="34" fill="#23395b">Z</text></g>`;
  const hill = (c = '#8cc95f') => `<path d="M260,236 Q380,120 520,150 L520,240 Z" fill="${c}"/>`;
  const bigTree = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-10,0 L-7,-80 L7,-80 L10,0 Z" fill="#7a4b2a"/><circle cx="0" cy="-104" r="40" fill="#4f9d47"/><circle cx="-30" cy="-84" r="28" fill="#5cae52"/><circle cx="30" cy="-86" r="28" fill="#469240"/></g>`;
  const flag = (x, y) => `<g transform="translate(${x},${y})"><path d="M0,0 V-70" stroke="#6e4521" stroke-width="4"/><path d="M2,-70 h34 l-8,10 l8,10 h-34 z" fill="#ff5c7a"/></g>`;
  const dust = (x, y) => `<g opacity=".7"><circle cx="${x}" cy="${y}" r="9" fill="#e9e0cf"/><circle cx="${x - 16}" cy="${y + 2}" r="7" fill="#e9e0cf"/><circle cx="${x - 28}" cy="${y - 2}" r="5" fill="#e9e0cf"/></g><path d="M${x - 60},${y - 20} h30 M${x - 70},${y - 6} h36" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  const sunset = () => sky('#ffb27a', '#ffe2b8', '#8bbf5c') + `<circle cx="430" cy="120" r="40" fill="#ff8a5c" opacity=".9"/>`;
  const net = (x, y, s = 1) => { let o = `<g transform="translate(${x},${y}) scale(${s})" stroke="#6e4521" stroke-width="2.5" fill="none" opacity=".9">`; for (let i = -4; i <= 4; i++) o += `<path d="M${i * 16},-128 Q${i * 18},-60 ${i * 20},0"/>`; for (let j = 0; j < 7; j++) o += `<path d="M-70,${-120 + j * 19} Q0,${-110 + j * 19} 70,${-120 + j * 19}"/>`; return o + `<path d="M0,-128 V-200"/></g>`; };
  const netTorn = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" stroke="#6e4521" stroke-width="2.5" fill="none" opacity=".8"><path d="M-70,0 Q-60,-40 -40,-30 M-50,0 Q-40,-20 -20,-24 M40,0 Q46,-30 70,-26 M20,0 Q30,-18 52,-14 M-60,-10 h20 M30,-8 h30"/></g>`;
  const table = (x, y, w = 200) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="12" rx="4" fill="#a8703f"/><rect x="${x - w / 2 + 14}" y="${y + 12}" width="10" height="${250 - y}" fill="#8a5a33"/><rect x="${x + w / 2 - 24}" y="${y + 12}" width="10" height="${250 - y}" fill="#8a5a33"/>`;
  const plate = (x, y, full = true) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="7" fill="#fff" stroke="#c9d3e3" stroke-width="2"/>${full ? `<ellipse cx="${x}" cy="${y - 1}" rx="24" ry="4" fill="#f2a65a"/>` : ''}`;
  const jar = (x, y) => `<path d="M${x - 22},${y} Q${x - 30},${y - 40} ${x - 8},${y - 52} L${x - 8},${y - 90} L${x + 8},${y - 90} L${x + 8},${y - 52} Q${x + 30},${y - 40} ${x + 22},${y} Z" fill="#7aa7d9" stroke="#4f7fb3" stroke-width="2"/><rect x="${x - 11}" y="${y - 96}" width="22" height="8" rx="3" fill="#4f7fb3"/><path d="M${x - 16},${y - 22} h32" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  const steam = (x, y) => `<g class="zz"><path d="M${x - 8},${y} q-6,-10 0,-20 q6,-10 0,-20 M${x + 8},${y} q-6,-10 0,-20 q6,-10 0,-20" stroke="#fff" stroke-width="3" fill="none" opacity=".85" stroke-linecap="round"/></g>`;
  const pond = () => `<ellipse cx="80" cy="262" rx="150" ry="22" fill="#6cc0ef"/><path d="M-30,262 q10,-30 6,-60 M-10,262 q4,-26 0,-50 M200,262 q6,-28 2,-54" stroke="#4f9d47" stroke-width="4" fill="none"/>`;
  const foxDen = () => `<path d="M330,236 Q340,140 430,132 Q520,130 530,236 Z" fill="#a17a52"/><path d="M400,236 Q402,196 432,192 Q462,196 464,236 Z" fill="#4b3526"/>`;
  const indoor = (c = '#f6e3c4') => `<rect x="-200" y="-150" width="800" height="500" fill="${c}"/><rect x="-200" y="250" width="800" height="100" fill="#c99a68"/><rect x="-200" y="244" width="800" height="8" fill="#a8703f"/><rect x="380" y="10" width="110" height="90" rx="6" fill="#bfe6ff" stroke="#a8703f" stroke-width="8"/><path d="M435,10 v90 M380,55 h110" stroke="#a8703f" stroke-width="5"/>`;
  const crowd = (x, y, s = .6) => bunny(x, y, s, { mood: 'joy' }) + squirrel(x + 40, y, s * .9, { mood: 'joy' }) + duck(x + 76, y, s * .9, { mood: 'joy' });
  /* ---- 창작 우화 등장인물 ---- */
  const P3 = { snail: '#c9e0a3', snailD: '#9fbf72', shell: '#e8a24a', shellD: '#b8742a', spar: '#a8754b', sparD: '#7d5434', cat: '#f2b45a', catD: '#d18a2e', chick: '#ffe066', chickD: '#f2c230', gir: '#f2c35a', girD: '#c98a3a', girL: '#fbe3a8' };
  const snail = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'W';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-34,0 Q-34,-10 -20,-10 L16,-10 Q28,-12 30,-30 L38,-30 Q40,-4 22,0 Z" fill="${P3.snail}"/>
      <circle cx="-8" cy="-30" r="24" fill="${P3.shell}"/><path d="M-8,-30 m0,0 a5,5 0 1 1 6,4 a10,10 0 1 1 -14,-10 a16,16 0 1 1 22,18" fill="none" stroke="${P3.shellD}" stroke-width="3.5" stroke-linecap="round"/>
      ${head(k, 32, -40, 17, f, P3.snail, P3.snailD, `<path d="M28,-50 L22,-70 M38,-50 L42,-70" stroke="${P3.snailD}" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="-71" r="4" fill="${C.ink}"/><circle cx="42" cy="-71" r="4" fill="${C.ink}"/>
      <circle cx="32" cy="-40" r="13" fill="${P3.snail}"/>${face(36, -43, m)}${mouth(38, -33, m)}`)}
      ${faces[k] ? `<path d="M26,-55 L20,-72 M38,-55 L44,-72" stroke="${P3.snailD}" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="-73" r="4" fill="${C.ink}"/><circle cx="44" cy="-73" r="4" fill="${C.ink}"/>` : ''}
    </g>`;
  };
  const sparrow = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'Q';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      ${o.fly ? '' : `<path d="M-4,0 L-2,-8 M6,0 L4,-8" stroke="#d1872e" stroke-width="2.5" stroke-linecap="round"/>`}
      <path d="M-14,-20 L-34,-14 L-30,-26 Z" fill="${P3.sparD}"/>
      <ellipse cx="0" cy="-22" rx="18" ry="15" fill="${P3.spar}"/><ellipse cx="4" cy="-18" rx="10" ry="9" fill="#f3e3cf"/>
      ${o.fly ? `<path d="M-4,-28 Q-20,-62 -30,-50 Q-18,-36 -4,-26 Z" fill="${P3.sparD}"/>` : `<ellipse cx="-6" cy="-22" rx="11" ry="7" fill="${P3.sparD}" transform="rotate(-15 -6 -22)"/>`}
      ${head(k, 12, -42, 16, f, P3.spar, P3.sparD, `<circle cx="12" cy="-42" r="13" fill="${P3.spar}"/><ellipse cx="17" cy="-37" rx="6" ry="4" fill="#fff"/><path d="M5,-54 q6,-4 12,0" stroke="${P3.sparD}" stroke-width="4" fill="none" stroke-linecap="round"/>${face(16, -45, m)}`)}
      <path d="M${faces[k] ? 27 : 24},-43 l9,3 l-9,3 z" fill="#d1872e"/>
    </g>`;
  };
  const kitten = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'N';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-16,-14 C-40,-12 -42,-44 -30,-56" fill="none" stroke="${P3.cat}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="2" cy="-26" rx="20" ry="24" fill="${P3.cat}"/><ellipse cx="8" cy="-22" rx="10" ry="15" fill="#fff4e0"/>
      <path d="M-12,-40 q6,4 0,8 M-16,-26 q6,4 0,8" stroke="${P3.catD}" stroke-width="3" fill="none"/>
      <ellipse cx="-8" cy="-3" rx="9" ry="5" fill="#fff4e0"/><ellipse cx="14" cy="-3" rx="9" ry="5" fill="#fff4e0"/>
      ${head(k, 12, -62, 24, f, P3.cat, P3.catD, `<path d="M-4,-72 L-4,-92 L10,-80 Z" fill="${P3.cat}"/><path d="M14,-82 L28,-94 L30,-72 Z" fill="${P3.cat}"/><path d="M-1,-76 L-1,-86 L6,-80 Z" fill="${C.pink}"/>
      <circle cx="12" cy="-62" r="20" fill="${P3.cat}"/><path d="M4,-80 l2,8 M12,-82 v8 M20,-80 l-2,8" stroke="${P3.catD}" stroke-width="2.5"/>
      <ellipse cx="22" cy="-55" rx="9" ry="6" fill="#fff4e0"/><path d="M24,-59 l5,0 l-2.5,3z" fill="${C.pink}"/>${face(17, -66, m)}${mouth(24, -50, m)}
      <path d="M30,-56 l12,-2 M30,-53 l12,2" stroke="${P3.catD}" stroke-width="1.2"/>`)}
    </g>`;
  };
  const chick = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'P';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-4,0 l-3,-6 M6,0 l3,-6" stroke="${N.beak}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="0" cy="-16" r="16" fill="${P3.chick}"/><ellipse cx="-6" cy="-16" rx="8" ry="6" fill="${P3.chickD}" transform="rotate(-20 -6 -16)"/>
      ${head(k, 6, -38, 15, f, P3.chick, P3.chickD, `<circle cx="6" cy="-38" r="12" fill="${P3.chick}"/><path d="M2,-50 q2,-8 6,-4 q2,-6 5,0" fill="${P3.chickD}"/>${face(10, -40, m)}`)}
      <path d="M${faces[k] ? 20 : 17},-38 l8,2 l-8,3 z" fill="${N.beak}"/>
    </g>`;
  };
  const giraffe = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'Z', kn = o.kneel;
    const by = kn ? -26 : -64, hy = kn ? -92 : -138;
    const spots = [[-18, by - 4, 8, 6], [4, by + 2, 9, 6], [22, by - 6, 7, 5], [-4, by - 10, 6, 4]].map(([a, b, c, d]) => `<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="${P3.girD}"/>`).join('');
    const legs = kn ? `<ellipse cx="-22" cy="-6" rx="16" ry="6" fill="${P3.gir}"/><ellipse cx="20" cy="-6" rx="16" ry="6" fill="${P3.gir}"/>`
      : [-26, -14, 12, 24].map(lx => `<rect x="${lx}" y="-54" width="8" height="54" rx="3" fill="${P3.gir}"/><rect x="${lx}" y="-6" width="8" height="6" fill="#6e4521"/>`).join('');
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      ${legs}
      <path d="M-36,${by - 4} q-12,4 -10,22" stroke="${P3.gir}" stroke-width="3" fill="none"/>
      <ellipse cx="0" cy="${by}" rx="38" ry="${kn ? 20 : 18}" fill="${P3.gir}"/>${spots}
      <path d="M18,${by - 8} L36,${hy + 12} L50,${hy + 14} L34,${by - 4} Z" fill="${P3.gir}"/>
      <ellipse cx="38" cy="${(by + hy) / 2}" rx="4" ry="6" fill="${P3.girD}"/><ellipse cx="34" cy="${(by + hy) / 2 + 20}" rx="4" ry="5" fill="${P3.girD}"/>
      <path d="M38,${hy - 12} l-2,-12 M50,${hy - 12} l2,-12" stroke="${P3.girD}" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="${hy - 25}" r="4" fill="${P3.girD}"/><circle cx="52" cy="${hy - 25}" r="4" fill="${P3.girD}"/>
      ${head(k, 46, hy, 18, f, P3.gir, P3.girD, `<ellipse cx="28" cy="${hy - 4}" rx="8" ry="4" fill="${P3.gir}" transform="rotate(-20 28 ${hy - 4})"/>
      <ellipse cx="44" cy="${hy}" rx="15" ry="13" fill="${P3.gir}"/><ellipse cx="58" cy="${hy + 5}" rx="10" ry="8" fill="${P3.girL}"/>${face(48, hy - 3, m)}${mouth(57, hy + 9, m)}`)}
    </g>`;
  };
  /* ---- 소품 ---- */
  const sunflower = (x, y, stage = 2, s = 1, cls = '') => {
    if (stage === 0) return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 v-14" stroke="#4f9d47" stroke-width="3"/><ellipse cx="-7" cy="-16" rx="7" ry="4" fill="#69b85a"/><ellipse cx="7" cy="-16" rx="7" ry="4" fill="#69b85a"/></g>`;
    if (stage === -1) return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 q2,-12 -8,-16" stroke="#9a9a52" stroke-width="3" fill="none"/><ellipse cx="-12" cy="-12" rx="6" ry="3" fill="#b5a65a" transform="rotate(40 -12 -12)"/></g>`;
    if (stage === 1) return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 v-50" stroke="#4f9d47" stroke-width="4"/><ellipse cx="-10" cy="-22" rx="10" ry="5" fill="#69b85a"/><ellipse cx="10" cy="-36" rx="10" ry="5" fill="#69b85a"/><circle cx="0" cy="-52" r="6" fill="#69b85a"/></g>`;
    let petals = ''; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; petals += `<ellipse cx="${Math.cos(a) * 20}" cy="${Math.sin(a) * 20}" rx="9" ry="5" fill="#ffd43b" transform="rotate(${a * 180 / Math.PI} ${Math.cos(a) * 20} ${Math.sin(a) * 20})"/>`; }
    return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 V-120" stroke="#4f9d47" stroke-width="6"/><ellipse cx="-16" cy="-40" rx="16" ry="7" fill="#69b85a"/><ellipse cx="16" cy="-70" rx="16" ry="7" fill="#69b85a"/>
      <g transform="translate(0,-128)"><g class="${cls}">${petals}<circle r="15" fill="#7a4b2a"/><circle r="9" fill="#5a3520"/></g></g></g>`;
  };
  const bed = (x, y, w = 60) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="8" fill="#8a5a33"/><ellipse cx="${x}" cy="${y - 2}" rx="${w / 2 - 6}" ry="5" fill="#a8703f"/>`;
  const can = (x, y, s = 1, pour = false) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-14,0 L-12,-24 L12,-24 L14,0 Z" fill="#6aa9d8"/><path d="M12,-18 L30,-30" stroke="#6aa9d8" stroke-width="5" stroke-linecap="round"/><path d="M-10,-24 q10,-14 20,0" stroke="#4f86b3" stroke-width="3" fill="none"/>${pour ? `<g class="zz"><path d="M32,-28 l4,10 M36,-30 l8,8 M30,-26 l0,12" stroke="#9cd3f5" stroke-width="2.5" stroke-linecap="round"/></g>` : ''}</g>`;
  const leafUmbrella = (x, y, s = 1, tilt = 0) => `<g transform="translate(${x},${y}) rotate(${tilt}) scale(${s})"><path d="M0,0 V60" stroke="#3f7a3f" stroke-width="4"/><ellipse cx="0" cy="0" rx="58" ry="16" fill="#4f9d47"/><path d="M-58,0 Q0,-26 58,0" fill="#5cae52"/><path d="M0,-8 L-40,0 M0,-8 L40,0 M0,-8 L-20,6 M0,-8 L20,6" stroke="#3f7a3f" stroke-width="2"/></g>`;
  const fog = () => `<g class="fogs" opacity=".42"><ellipse cx="60" cy="170" rx="220" ry="26" fill="#eef1f6"/><ellipse cx="380" cy="200" rx="240" ry="30" fill="#e6eaf1"/><ellipse cx="200" cy="236" rx="300" ry="22" fill="#f2f4f8"/></g>`;
  const darkWood = () => sky('#2b3557', '#4a567c', '#3a5a3a') + tree(-60, 240, 1.2, false) + tree(120, 240, .9) + tree(480, 240, 1.1);
  const fruitTree = (x, y, s = 1) => bigTree(x, y, s) + `<g transform="translate(${x},${y}) scale(${s})">${[[-26, -96], [6, -120], [28, -98], [-8, -84], [18, -78], [-36, -72]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="7" fill="${['#ff5c5c', '#ffa94d', '#ffd43b'][i % 3]}"/>`).join('')}</g>`;
  const bunting = (y = 118) => { let o = `<path d="M-110,${y} Q200,${y + 26} 510,${y}" stroke="#8a5a33" stroke-width="2" fill="none"/>`; for (let i = 0; i < 16; i++) { const x = -100 + i * 38, yy = y + 26 * (1 - Math.pow((x - 200) / 310, 2)) - 2; o += `<path d="M${x},${yy} l14,0 l-7,16 z" fill="${['#ff6b6b', '#ffd43b', '#4dabf7', '#69db7c', '#9775fa'][i % 5]}"/>`; } return o; };
  const balloons = (x, y, h = 90) => [[-14, '#ff6b6b'], [0, '#4dabf7'], [14, '#ffd43b']].map(([dx, c], i) => `<path d="M${x},${y} L${x + dx},${y - h + i * 6}" stroke="#7a7f8a" stroke-width="1.5"/><ellipse cx="${x + dx}" cy="${y - h - 14 + i * 6}" rx="12" ry="15" fill="${c}"/>`).join('');
  const cake = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-34" y="-24" width="68" height="24" rx="5" fill="#ffd1dc"/><rect x="-28" y="-44" width="56" height="20" rx="5" fill="#fff4f6"/><path d="M-34,-18 q8,6 17,0 t17,0 t17,0 t17,0" stroke="#ff8fab" stroke-width="3" fill="none"/>${[-14, 0, 14].map(cx => `<rect x="${cx - 2}" y="-58" width="4" height="14" fill="#9775fa"/><ellipse class="flame" cx="${cx}" cy="-63" rx="3.5" ry="6" fill="#ffb02e"/>`).join('')}</g>`;
  const pebbles = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#cfd8e6"/><circle cx="${x + 12}" cy="${y + 2}" r="3" fill="#e9eef6"/><path class="twinkle" d="M${x + 4},${y - 12} l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 l5,-2 z" fill="#fff"/>`;
  /* 다람이의 도토리 새 장면용 소품 */
  const paws = (x0, y, n = 10, step = 13, c = '#8a5a33') => { let o = ''; for (let i = 0; i < n; i++) { const x = x0 + i * step, yy = y + (i % 2 ? 4 : -4); o += `<g transform="translate(${x},${yy})" fill="${c}" opacity=".75"><ellipse cx="0" cy="0" rx="3.2" ry="2.4"/><circle cx="-2.6" cy="-3.4" r="1.1"/><circle cx="0" cy="-4.2" r="1.1"/><circle cx="2.6" cy="-3.4" r="1.1"/></g>`; } return o; };
  const hollow = (x, y) => `<path d="M${x - 70},${y + 6} C${x - 58},${y - 90} ${x - 64},${y - 200} ${x - 80},${y - 320} L${x + 80},${y - 320} C${x + 64},${y - 200} ${x + 58},${y - 90} ${x + 70},${y + 6} Z" fill="#6b4226"/><path d="M${x - 40},${y - 120} q-10,-40 4,-80 M${x + 44},${y - 60} q8,-40 -2,-90" stroke="#5a3520" stroke-width="4" fill="none"/><ellipse cx="${x}" cy="${y - 44}" rx="46" ry="52" fill="#2b1b10"/><ellipse cx="${x}" cy="${y - 4}" rx="40" ry="8" fill="#e6c08a" opacity=".55"/><path d="M${x - 90},${y - 300} q90,-30 180,0" stroke="#f4f8ff" stroke-width="18" stroke-linecap="round" fill="none"/>`;
  const snowHole = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="9" fill="#b8c6d9"/><ellipse cx="${x}" cy="${y - 2}" rx="26" ry="5" fill="#8fa2bb"/><path d="M${x - 40},${y - 2} q8,-10 16,-4 M${x + 24},${y - 6} q8,-6 16,4" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const pinecone = (x, y) => { let o = `<g transform="translate(${x},${y})">`; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) o += `<ellipse cx="${(c - r / 2) * 7}" cy="${r * 6 - 12}" rx="4.5" ry="3.5" fill="${r % 2 ? '#8a5a33' : '#a8703f'}"/>`; return o + '</g>'; };
  const snowDen = x => `<path d="M${x - 130},240 Q${x - 110},100 ${x + 30},96 Q${x + 190},100 ${x + 220},240 Z" fill="#eef4ff"/><path d="M${x - 120},236 Q${x - 100},120 ${x + 30},116" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${x - 36},240 V196 a42,42 0 0 1 84,0 V240 Z" fill="#8a5a33" stroke="#5a3520" stroke-width="5"/><path d="M${x + 6},240 V158" stroke="#5a3520" stroke-width="3"/><path d="M${x + 8},240 V160 a40,40 0 0 1 38,36 V240 Z" fill="#ffd27a" opacity=".85"/><circle cx="${x - 6}" cy="204" r="4" fill="#ffd27a"/>`;
  const grandma = (x, y, s = 1) => bunny(x, y, s, { k: 'H', mood: 'happy' }) + `<g transform="translate(${x},${y}) scale(${s})"><circle cx="9" cy="-71" r="5.5" fill="none" stroke="#5a3520" stroke-width="1.8"/><circle cx="21" cy="-71" r="5.5" fill="none" stroke="#5a3520" stroke-width="1.8"/><path d="M14.5,-71 h1" stroke="#5a3520" stroke-width="1.8"/><path d="M-22,-46 Q4,-34 26,-46 L22,-30 Q2,-20 -18,-30 Z" fill="#b9a2e0"/><path d="M14,-34 l6,16 l-8,-2 z" fill="#a58bd6"/></g>`;
  /* 다섯 편 새 장면용 소품 */
  const frog = (x, y) => `<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#6cbf4f"/><circle cx="-7" cy="-10" r="6" fill="#6cbf4f"/><circle cx="7" cy="-10" r="6" fill="#6cbf4f"/><circle cx="-7" cy="-11" r="2.5" fill="#23395b"/><circle cx="7" cy="-11" r="2.5" fill="#23395b"/><path d="M-6,2 q6,4 12,0" stroke="#2f6b28" stroke-width="2" fill="none"/><path d="M-16,6 l-10,10 M16,6 l10,10" stroke="#6cbf4f" stroke-width="5" stroke-linecap="round"/></g><path d="M${x - 50},${y + 20} q20,-30 40,-14" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="4 6"/>`;
  const pouch = (x, y) => `<g transform="translate(${x},${y})"><path d="M-12,0 q-4,-18 6,-22 h12 q10,4 6,22 z" fill="#c9a26b" stroke="#8a5a33" stroke-width="2"/><path d="M-6,-20 q6,4 12,0" stroke="#8a5a33" stroke-width="2.5" fill="none"/><circle cx="-2" cy="-8" r="2" fill="#5a3520"/><circle cx="4" cy="-5" r="2" fill="#5a3520"/></g>`;
  const stones = (cx, cy, n = 1) => { let o = ''; for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 30, y = cy - (i % 2) * 6; o += `<path transform="translate(${x},${y})" d="M-13,6 Q-16,-8 -4,-11 Q10,-14 14,-2 Q16,8 6,9 Z" fill="#8d96a3"/><path transform="translate(${x},${y})" d="M-6,-6 q6,-3 10,0" stroke="#b7bec8" stroke-width="2" fill="none"/>`; } return o; };
  const boards = (x, y, tilt = false) => { let o = `<g transform="translate(${x},${y}) rotate(${tilt ? -18 : 0})">`; for (let i = -2; i <= 2; i++) o += `<rect x="${i * 22 - 8}" y="-80" width="16" height="80" rx="3" fill="#c48a4f" stroke="#8a5a33" stroke-width="2"/>`; return o + `<rect x="-56" y="-60" width="112" height="10" fill="#a8703f"/></g>`; };
  const sparkles = (x, y) => `<g class="twinkle">${[[0, 0], [30, -20], [-28, -14], [12, -40]].map(([a, b]) => `<path transform="translate(${x + a},${y + b})" d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill="#fff3a0"/>`).join('')}</g>`;
  const dewCap = (x, y, pour = false) => `<g transform="translate(${x},${y}) rotate(${pour ? 30 : 0})"><path d="M-12,0 q12,14 24,0 z" fill="#8a5a33"/><path d="M-13,0 q13,-8 26,0" stroke="#6e4521" stroke-width="3" fill="#a8703f"/><ellipse cx="0" cy="1" rx="9" ry="3" fill="#7cc7ff"/></g>${pour ? `<path d="M${x + 12},${y + 6} q4,8 2,16" stroke="#7cc7ff" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}`;
  const grass = (x, y) => `<g transform="translate(${x},${y})" stroke="#4f9d47" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-20,0 q-4,-30 -14,-44"/><path d="M-6,0 q0,-40 6,-56"/><path d="M8,0 q6,-30 20,-40"/><circle cx="-34" cy="-44" r="3.5" fill="#bfe8ff" stroke="none"/><circle cx="0" cy="-56" r="3.5" fill="#bfe8ff" stroke="none"/><circle cx="28" cy="-40" r="3.5" fill="#bfe8ff" stroke="none"/></g>`;
  const drops = (x, y) => [[0, 0], [18, 14], [-14, 22]].map(([a, b]) => `<path transform="translate(${x + a},${y + b})" d="M0,-8 q-6,8 0,12 q6,-4 0,-12z" fill="#7cc7ff"/>`).join('');
  const crown = (x, y) => `<path transform="translate(${x},${y})" d="M-14,6 L-14,-6 L-7,0 L0,-10 L7,0 L14,-6 L14,6 Z" fill="#ffcf3f" stroke="#c98a00" stroke-width="2"/>`;
  const bug = (x, y) => `<g class="fly"><circle cx="${x}" cy="${y}" r="5" fill="#fff38a" style="filter:drop-shadow(0 0 5px #fff38a)"/><ellipse cx="${x - 4}" cy="${y - 5}" rx="4" ry="2.5" fill="#ffffff" opacity=".7"/></g>`;
  const trail = () => `<path d="M-110,266 Q60,244 180,258 T380,256" stroke="#e9f3ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9" style="filter:drop-shadow(0 0 4px #ffffff)"/>`;
  const hat = (x, y, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot})"><path d="M-11,0 L0,-26 L11,0 Z" fill="#ff6b8a" stroke="#c94a6a" stroke-width="2"/><circle cx="0" cy="-27" r="4" fill="#ffcf3f"/><path d="M-6,-8 h12" stroke="#ffcf3f" stroke-width="3"/></g>`;
  /* 꼼지와 퐁당이: 두더지, 수달, 물길 소품 */
  const mole = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'K';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <ellipse cx="0" cy="-26" rx="26" ry="26" fill="#5d5a66"/><ellipse cx="6" cy="-22" rx="14" ry="16" fill="#77738a"/>
      <ellipse cx="-12" cy="-2" rx="11" ry="5" fill="#f4a3b5"/><ellipse cx="14" cy="-2" rx="11" ry="5" fill="#f4a3b5"/>
      <g transform="rotate(${o.dig ? -50 : -20} 26 -30)"><ellipse cx="32" cy="-30" rx="12" ry="8" fill="#f4a3b5"/><path d="M40,-36 l6,-2 M42,-30 l7,0 M40,-24 l6,2" stroke="#e07b93" stroke-width="2" stroke-linecap="round"/></g>
      ${head(k, 10, -58, 22, f, '#5d5a66', '#47444f', `<circle cx="10" cy="-58" r="20" fill="#5d5a66"/>
      ${face(16, -62, m)}<g transform="translate(31,-54)" fill="#f48aa4"><circle r="4"/><circle cx="-3" cy="-4" r="2.6"/><circle cx="3" cy="-4" r="2.6"/><circle cx="4" cy="2" r="2.6"/><circle cx="-4" cy="2" r="2.6"/></g>${mouth(24, -46, m)}`)}
    </g>`;
  };
  const otter = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'B';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-14,-6 C-46,-4 -60,-14 -64,-26 C-50,-18 -34,-18 -16,-22 Z" fill="#7a4e33"/>
      <ellipse cx="0" cy="-34" rx="20" ry="32" fill="#8a5a3c"/><ellipse cx="5" cy="-32" rx="11" ry="24" fill="#f1dcc0"/>
      <ellipse cx="-8" cy="-2" rx="9" ry="5" fill="#7a4e33"/><ellipse cx="12" cy="-2" rx="9" ry="5" fill="#7a4e33"/>
      <ellipse cx="20" cy="-44" rx="6" ry="9" fill="#8a5a3c" transform="rotate(${o.wave ? -60 : 20} 20 -44)"/>
      ${head(k, 6, -76, 22, f, '#8a5a3c', '#6b4229', `<circle cx="-8" cy="-92" r="6" fill="#7a4e33"/><circle cx="18" cy="-93" r="6" fill="#7a4e33"/>
      <circle cx="6" cy="-76" r="20" fill="#8a5a3c"/><ellipse cx="14" cy="-68" rx="13" ry="9" fill="#f1dcc0"/>
      ${face(10, -80, m)}<ellipse cx="22" cy="-71" rx="4" ry="3" fill="#3a2a22"/><path d="M24,-68 l12,-3 M24,-66 l12,2" stroke="#3a2a22" stroke-width="1.2"/>${mouth(18, -62, m)}`)}
    </g>`;
  };
  const brook = () => `<path d="M286,232 C320,226 380,236 520,224 L520,310 L262,310 C282,286 276,254 286,232 Z" fill="#6cc0ef"/><path d="M320,252 q20,-6 40,0 M400,270 q24,-6 48,0 M340,290 q20,-5 40,0" stroke="#e7f6ff" stroke-width="4" fill="none" stroke-linecap="round" class="wave"/>`;
  const mound = (x, y, s = 1) => `<path transform="translate(${x},${y}) scale(${s})" d="M-46,0 Q-40,-34 0,-36 Q40,-34 46,0 Z" fill="#9a6a3f"/><g fill="#7a4e2a"><circle cx="${x - 40}" cy="${y - 4}" r="4"/><circle cx="${x + 34}" cy="${y - 6}" r="3"/><circle cx="${x + 52}" cy="${y - 2}" r="3"/></g>`;
  const channel = (water = false) => `<path d="M300,262 Q250,250 200,268" stroke="#8a5a33" stroke-width="18" fill="none" stroke-linecap="round"/>${water ? `<path d="M300,262 Q250,250 200,268" stroke="#6cc0ef" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M284,257 q-12,-3 -24,0 M240,258 q-10,2 -20,4" stroke="#e7f6ff" stroke-width="3" fill="none" stroke-linecap="round" class="wave"/>` : ''}`;
  const pool = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="62" ry="15" fill="#8a5a33"/><ellipse cx="${x}" cy="${y - 1}" rx="54" ry="11" fill="#6cc0ef"/><path d="M${x - 30},${y - 2} q10,-4 20,0" stroke="#e7f6ff" stroke-width="3" fill="none"/>`;
  const splash = (x, y) => [[0, 0], [14, -10], [-14, -8], [6, -22], [-6, -18]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="${3 + (a + 30) % 3}" fill="#bfe8ff"/>`).join('');
  const tunnel = () => `<rect x="-200" y="-150" width="800" height="500" fill="#7a4e2a"/><rect x="-200" y="-150" width="800" height="110" fill="#9fd36b"/><path d="M-200,262 Q60,226 200,248 T600,236 L600,290 Q340,300 200,284 T-200,300 Z" fill="#b98858"/><g fill="#6b4224">${[[40, 120], [300, 150], [420, 100], [160, 320], [460, 320]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="12" ry="7"/>`).join('')}</g>`;
  const smallRainbow = (x, y, s = .45) => `<g transform="translate(${x},${y}) scale(${s})">${rainbow()}</g>`;
  const rings = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="4" fill="none" stroke="#e7f6ff" stroke-width="2.5"/><ellipse cx="${x}" cy="${y}" rx="26" ry="7" fill="none" stroke="#e7f6ff" stroke-width="2" opacity=".6"/>`;
  /* 뒤뚱이의 하늘 그네: 그네, 모래밭, 해 */
  const swing = (x, ang = 0, rider = null) => { const top = 112, len = 120;
    return `<g><path d="M${x - 70},252 L${x - 52},${top} M${x + 70},252 L${x + 52},${top}" stroke="#8a5a33" stroke-width="10" stroke-linecap="round"/><rect x="${x - 62}" y="${top - 8}" width="124" height="14" rx="7" fill="#a8703f"/>
    <g transform="rotate(${ang} ${x} ${top})"><path d="M${x - 22},${top} V${top + len} M${x + 22},${top} V${top + len}" stroke="#6e4521" stroke-width="3"/><rect x="${x - 30}" y="${top + len - 4}" width="60" height="10" rx="4" fill="#7cc7ff" stroke="#23395b" stroke-width="2.5"/>
    ${rider ? `<g transform="translate(${x},${top + len - 2})">${rider}</g>` : ''}</g></g>`; };
  const sandbox = x => `<path d="M${x - 70},258 Q${x + 40},230 ${x + 170},252 L${x + 170},270 L${x - 70},270 Z" fill="#f2d49b"/><path d="M${x + 110},236 l14,-22 l12,20 z" fill="#ff9a3c"/><rect x="${x + 40}" y="244" width="22" height="10" rx="3" fill="#ff6b8a"/>`;
  const sun = (x, y) => `<g><circle cx="${x}" cy="${y}" r="26" fill="#ffd34d"/><g stroke="#ffd34d" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${x + Math.cos(a * Math.PI / 180) * 34},${y + Math.sin(a * Math.PI / 180) * 34} L${x + Math.cos(a * Math.PI / 180) * 44},${y + Math.sin(a * Math.PI / 180) * 44}"/>`).join('')}</g></g>`;
  /* ---- 뾰족이의 후— 바람: 고슴도치, 도토리 컵 탑, 후— 바람, 아야 ---- */
  const H2 = { spine: '#8a5a3b', spineL: '#a8744d', skin: '#f2d6b3', skinD: '#d9b48c', belly: '#f8e6cc', apron: '#ffd34d', apronD: '#e8b52a' };
  const hedgehog = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'P', up = o.spiky === true ? 1 : (o.spiky || 0);
    /* 가시: 등을 따라 반원으로. up이 1이면 곧게 길게, 0이면 뒤로 누워 짧게 */
    let sp = ''; const n = 15, cx = -6, cy = -26, R = 27;
    for (let i = 0; i < n; i++) {
      const a = (-176 + i * (138 / (n - 1))) * Math.PI / 180, bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R * .95;
      const lean = (1 - up) * -.85, len = 9 + up * 15 + (i % 2) * (2 + up * 3), da = a + lean;
      const tx = bx + Math.cos(da) * len, ty = by + Math.sin(da) * len, w = 5.5, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      sp += `<path d="M${(bx + nx).toFixed(1)},${(by + ny).toFixed(1)} L${tx.toFixed(1)},${ty.toFixed(1)} L${(bx - nx).toFixed(1)},${(by - ny).toFixed(1)} Z" fill="${i % 2 ? H2.spine : H2.spineL}" stroke="${H2.spine}" stroke-width="1.2" stroke-linejoin="round"/>`;
    }
    const lv = o.leaves ? [[-30, -52, '#e8913b', 30], [-8, -62, '#c9622a', -20], [12, -50, '#7cbf4a', 50], [-38, -30, '#e0a23b', -40]].map(([a, b, c, r]) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="4.5" fill="${c}" transform="rotate(${r} ${a} ${b})"/>`).join('') : '';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      ${sp}
      <ellipse cx="-4" cy="-24" rx="29" ry="23" fill="${H2.spineL}"/>
      <ellipse cx="8" cy="-20" rx="18" ry="17" fill="${H2.belly}"/>
      ${o.apron ? `<path d="M-2,-34 h22 q4,18 -4,30 h-14 q-8,-12 -4,-30z" fill="${H2.apron}" stroke="${H2.apronD}" stroke-width="2"/><path d="M0,-34 q10,-8 20,0" fill="none" stroke="${H2.apronD}" stroke-width="2.5"/>` : ''}
      <ellipse cx="-12" cy="-2" rx="9" ry="4.5" fill="${H2.spine}"/><ellipse cx="10" cy="-2" rx="9" ry="4.5" fill="${H2.spine}"/>
      ${head(k, 22, -36, 19, f, H2.skin, H2.skinD, `<circle cx="18" cy="-36" r="16" fill="${H2.skin}"/><path d="M26,-44 Q46,-38 46,-31 Q40,-24 26,-27 Z" fill="${H2.skin}"/>
      <circle cx="46" cy="-33" r="3.6" fill="${C.ink}"/><circle cx="9" cy="-49" r="4.5" fill="${H2.skinD}"/>${face(26, -40, m)}${mouth(36, -28, m)}`)}
      ${faces[k] ? `<circle cx="${f < 0 ? 42 : 42}" cy="-34" r="3.6" fill="${C.ink}"/>` : ''}
      ${lv}
    </g>`;
  };
  /* 도토리 컵 탑: n개를 쌓는다. fallen이면 흩어지고, wobble이면 기우뚱 */
  const cups = (x, y, n = 5, o = {}) => {
    const col = ['#ff6b8a', '#ffc531', '#4f8cff', '#2fc97a', '#a77bff', '#ff9a3c'];
    const cup = (c, w = 34, h = 18) => `<path d="M${-w / 2},${-h} h${w} l-4,${h} h${-(w - 8)} z" fill="${c}" stroke="rgba(43,37,96,.35)" stroke-width="1.5"/><rect x="${-w / 2 - 2}" y="${-h - 3}" width="${w + 4}" height="5" rx="2.5" fill="${c}" stroke="rgba(43,37,96,.35)" stroke-width="1.2"/>`;
    if (o.fallen) return [...Array(n)].map((_, i) => `<g transform="translate(${x - 70 + i * 28 + (i % 2) * 8},${y - 4 - (i % 3) * 3}) rotate(${[80, -70, 160, 20, -110, 95][i % 6]})">${cup(col[i % 6])}</g>`).join('');
    let o2 = ''; for (let i = 0; i < n; i++) o2 += `<g transform="translate(${(i % 2 ? 2 : -2) * (o.wobble ? 2 : 1)},${-i * 21})">${cup(col[i % 6])}</g>`;
    const tilt = o.wobble ? `<path d="M${x - 40},${y - n * 21 + 10} q-8,10 0,20 M${x + 40},${y - n * 21 + 10} q8,10 0,20" stroke="#2b2560" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/>` : '';
    return `<g transform="translate(${x},${y}) rotate(${o.wobble ? 5 : 0})">${o2}</g>${tilt}`;
  };
  /* 후— 하고 부는 바람 */
  const breath = (x, y, flip) => `<g class="wave" transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)" fill="none" stroke="#8fd3ff" stroke-width="4" stroke-linecap="round">
    <path d="M0,0 q14,-8 28,0 t28,0"/><path d="M6,-14 q12,-7 24,0 t24,0" opacity=".7"/><path d="M6,14 q12,-7 24,0 t22,0" opacity=".7"/><circle cx="66" cy="-4" r="4" fill="#cdeeff" stroke="none"/></g>`;
  const ouch = (x, y) => `<g transform="translate(${x},${y})"><path d="M0,-16 l5,9 l10,-3 l-5,9 l9,5 l-10,3 l2,10 l-9,-6 l-7,8 l-1,-10 l-10,-1 l8,-7 l-5,-9 l10,3 z" fill="#ffc531" stroke="#e39a00" stroke-width="2" stroke-linejoin="round"/></g>`;

  /* ---- 미끌이의 얼음 미끄럼: 펭귄, 물범, 얼음 언덕, 엉덩이 자국, 눈덩이 ---- */
  const PG = { down: '#9aa4b0', downD: '#7d8794', cap: '#3a4150', adult: '#2f3542', white: '#ffffff', beak: '#ffa23c', feet: '#ff9a3c', scarf: '#e8384f', seal: '#cfd5de', sealD: '#a9b1bd' };
  const slopeY = x => x <= -60 ? 150 : x >= 420 ? 238 : 150 + (x + 60) / 480 * 88;
  const SLOPE_A = Math.atan(88 / 480) * 180 / Math.PI;
  const penguin = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', old = !!o.old, k = o.k || (old ? 'H' : 'M'), pose = o.pose || 'stand';
    const body = old ? PG.adult : PG.down, bd = old ? '#1f242e' : PG.downD, R = old ? 1.25 : 1;
    const wingL = pose === 'flap' || pose === 'sit' ? 'rotate(-60 -14 -40)' : pose === 'tuck' || pose === 'lean' ? 'rotate(4 -14 -40)' : 'rotate(14 -14 -40)';
    const wingR = pose === 'flap' || pose === 'sit' ? 'rotate(60 22 -40)' : 'rotate(-10 22 -40)';
    const draw = `
      ${pose === 'sit' ? `<ellipse cx="18" cy="-8" rx="9" ry="4.5" fill="${PG.feet}" transform="rotate(-35 18 -8)"/><ellipse cx="30" cy="-12" rx="9" ry="4.5" fill="${PG.feet}" transform="rotate(-35 30 -12)"/>` : `<ellipse cx="-6" cy="-2" rx="9" ry="4" fill="${PG.feet}"/><ellipse cx="12" cy="-2" rx="9" ry="4" fill="${PG.feet}"/>`}
      <g transform="${wingL}"><ellipse cx="-16" cy="-26" rx="7" ry="17" fill="${bd}"/></g>
      <ellipse cx="2" cy="-28" rx="${21 * R}" ry="${25 * R}" fill="${body}"/>
      <ellipse cx="8" cy="-25" rx="${13 * R}" ry="${19 * R}" fill="${PG.white}"/>
      <g transform="${wingR}"><ellipse cx="22" cy="-26" rx="6" ry="15" fill="${bd}"/></g>
      ${old && !o.plain ? `<path d="M-14,-52 q18,10 38,0 v8 q-20,9 -38,0z" fill="${PG.scarf}"/><path d="M-8,-46 l-6,22 l9,-2 l3,-18z" fill="${PG.scarf}"/>` : ''}
      ${head(k, 8, old ? -66 : -58, old ? 20 : 18, f, old ? PG.adult : PG.cap, null, `<circle cx="8" cy="${old ? -66 : -58}" r="${old ? 18 : 16}" fill="${old ? PG.adult : PG.cap}"/>
        <ellipse cx="14" cy="${old ? -63 : -56}" rx="${old ? 11 : 10}" ry="${old ? 12 : 11}" fill="#fff"/>${face(17, old ? -67 : -60, m)}
        ${old && !o.plain ? `<circle cx="17" cy="-67" r="7" fill="none" stroke="#c9a24a" stroke-width="2"/><path d="M10,-68 h-6" stroke="#c9a24a" stroke-width="2"/>` : ''}`)}
      <path d="M${faces[k] ? 26 : 22},${old ? -62 : -55} l12,3 l-12,4 z" fill="${PG.beak}"/>
      ${o.dizzy ? `<g class="twinkle">${[[-10, -86], [14, -92], [34, -82]].map(([a, b]) => `<path d="M${a},${b} l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2z" fill="#ffc531"/>`).join('')}</g>` : ''}`;
    if (pose === 'slide') {
      const ang = o.ang ?? SLOPE_A;
      return `<g transform="translate(${x},${y}) rotate(${ang * f}) scale(${s * f},${s})"><g transform="translate(-26,-20) rotate(90)">${draw}</g>
        <path d="M-56,-24 h-26 M-60,-12 h-34 M-54,-36 h-18" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
    }
    return `<g transform="translate(${x},${y}) rotate(${(pose === 'lean' ? 14 : 0) * f}) scale(${s * f},${s})${pose === 'sit' ? ' translate(0,6) scale(1,.9)' : ''}">${draw}</g>`;
  };
  const seal = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'T';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <path d="M-46,-6 q-12,-10 -4,-18 q8,4 12,12z" fill="${PG.sealD}"/>
      <path d="M-40,-4 Q-36,-36 6,-38 Q30,-38 34,-14 Q34,0 20,0 L-36,0 Z" fill="${PG.seal}"/>
      ${[[-20, -18], [-6, -28], [8, -14], [-28, -10]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.5" fill="${PG.sealD}"/>`).join('')}
      ${o.clap ? `<path d="M14,-26 q14,-22 22,-24 q-2,12 -14,26z" fill="${PG.sealD}"/><path d="M22,-24 q18,-14 26,-12 q-6,10 -20,16z" fill="${PG.sealD}"/>` : `<path d="M8,-4 q10,6 18,2 q-6,-8 -16,-8z" fill="${PG.sealD}"/>`}
      ${head(k, 26, -46, 18, f, PG.seal, PG.sealD, `<circle cx="26" cy="-46" r="17" fill="${PG.seal}"/><ellipse cx="38" cy="-40" rx="8" ry="6" fill="#e7ebf1"/><ellipse cx="42" cy="-43" rx="3" ry="2.2" fill="${C.ink}"/>
        <path d="M38,-38 l12,-2 M38,-36 l12,2" stroke="${PG.sealD}" stroke-width="1.2"/>${face(30, -50, m)}${mouth(38, -34, m)}`)}
    </g>`;
  };
  const icy = (o = {}) => {
    const top = o.sunset ? '#ffb88a' : '#a9dcff', bot = o.sunset ? '#ffe7c7' : '#ecf8ff', gid = 'icy' + (++fid);
    let pts = ''; for (let px = -200; px <= 600; px += 20) pts += ` L${px},${slopeY(px).toFixed(1)}`;
    return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
      <rect x="-200" y="-150" width="800" height="500" fill="url(#${gid})"/>
      ${o.sunset ? `<circle cx="420" cy="150" r="42" fill="#ff8a5c" opacity=".85"/>` : `<circle cx="440" cy="-20" r="30" fill="#fff7c2"/>`}
      <path d="M-200,188 L600,188 L600,214 L-200,214 Z" fill="${o.sunset ? '#e59a7a' : '#7cc3ea'}"/>
      <path d="M240,188 l30,-26 l24,26z M330,188 l16,-14 l14,14z" fill="#fff"/><path d="M270,162 l24,26 h-14z" fill="#d8ecf8"/>
      <path d="M-200,340 L-200,150${pts} L600,340 Z" fill="#f7fcff"/>
      <path d="M-200,150${pts}" fill="none" stroke="#cfe6f6" stroke-width="5"/>
      <path d="M-60,168 Q120,190 300,214" fill="none" stroke="#e6f3fc" stroke-width="10" stroke-linecap="round"/>`;
  };
  /* 얼음 위 엉덩이 자국: 하트처럼 동그라미 두 개 */
  const bumMark = (x, n) => { const y = slopeY(x) + 6; return `<g transform="translate(${x},${y}) rotate(${SLOPE_A})"><ellipse cx="-7" cy="0" rx="8" ry="5" fill="#bcdcf0"/><ellipse cx="7" cy="0" rx="8" ry="5" fill="#bcdcf0"/>${n ? `<circle cx="0" cy="-20" r="10" fill="#ffc531"/><text x="0" y="-15.5" text-anchor="middle" font-family="Jua, sans-serif" font-size="14" fill="#2b2560">${n}</text>` : ''}</g>`; };
  const snowball = (x, y, r = 30) => `<circle cx="${x}" cy="${y - r}" r="${r}" fill="#ffffff" stroke="#d6e9f6" stroke-width="3"/><ellipse cx="${x - r * .35}" cy="${y - r * 1.35}" rx="${r * .3}" ry="${r * .16}" fill="#eef7fd"/>`;
  return { faces, squirrel, bunny, bear, tree, oak, acorn, pile, leaves, snowfall, autumn, winter, sky, wrap, lion, lioness, duck, raccoon, turtle, meadow, bush, rainy, cloud, rain, river, log, rock, den, rainbow, night, stars, fireflies, thought, cottage, fence, flower, pot, broken, butterflies, room , mouse, fox, crane, kid, zzz, hill, bigTree, flag, dust, sunset, net, netTorn, table, plate, jar, steam, pond, foxDen, indoor, crowd , snail, sparrow, kitten, chick, giraffe, sunflower, bed, can, leafUmbrella, fog, darkWood, fruitTree, bunting, balloons, cake, pebbles , paws, hollow, snowHole, pinecone, snowDen, grandma , frog, pouch, stones, boards, sparkles, dewCap, grass, drops, crown, bug, trail, hat, mole, otter, brook, mound, channel, pool, splash, tunnel, smallRainbow, rings , swing, sandbox, sun , hedgehog, cups, breath, ouch, penguin, seal, icy, bumMark, snowball };
})();

const TALES = [
  {
    id: 'acorn', title: '다람이의 도토리', theme: '나눔', minutes: '6분',
    cast: [{ k: 'D', base: '다람', kind: '다람쥐', icon: '🐿️', who: '아이를 추천해요' }, { k: 'T', base: '토순', kind: '토끼', icon: '🐰', who: '가족 누구나' }, { k: 'G', base: '곰곰', kind: '아기곰', icon: '🐻', who: '아빠를 추천해요' }],
    cover: A => A.wrap(A.autumn() + A.oak() + A.leaves() + A.pile(110, 250, 10, 1.3) + A.squirrel(290, 250, 1.25, { hold: true, mood: 'joy' }) + A.bunny(390, 252, .8, { flip: true, mood: 'happy' }) + A.bear(20, 254, .8, { mood: 'happy' }), '도토리를 안은 다람이와 친구들'),
    pages: [
      { text: ['<h2>[D의] 도토리</h2>', '<p class="by">하나, 둘, 셋… 다 같이!</p>'], art: A => A.wrap(A.autumn() + A.oak() + A.leaves() + A.pile(110, 250, 10, 1.3) + A.squirrel(290, 250, 1.25, { hold: true, mood: 'joy' }) + A.bunny(390, 252, .8, { flip: true, mood: 'happy' }) + A.bear(20, 254, .8, { mood: 'happy' }), '도토리를 안은 다람이와 친구들') },
      { tone: ['bright'], sfx: ['acorn-drop'], act: '다 같이 말해요: “하나, 둘, 셋… 다 내 거!”',
        text: ['가을 숲에 도토리가 톡, 톡, 떨어졌어요.', '[D*는] 도토리 세기를 세상에서 제일 좋아해요.', '<q data-s="D">하나, 둘, 셋… 다 내 거!</q>'],
        art: A => A.wrap(A.autumn() + A.tree(80, 232, 1.2) + A.tree(250, 232, 1.4) + A.tree(370, 232, 1) + A.leaves() + `<g class="flutter">${A.acorn(230, 150, 1.4)}</g><g class="flutter" style="animation-delay:-1s">${A.acorn(290, 120, 1.4)}</g>` + A.pile(250, 252, 6, 1.1) + A.squirrel(170, 250, 1.2, { hold: true, mood: 'joy' }), '도토리가 떨어지는 가을 숲에서 도토리를 세는 다람이') },
      { tone: ['playful'], sfx: ['hop', 'dig-dirt'], act: '손가락으로 열 걸음을 세어 볼까요?',
        text: ['[D는] 볼이 빵빵해지도록 도토리를 날랐어요.', '커다란 참나무에서 깡충깡충, 딱 열 걸음. 쏙, 쏙, 쏙! 땅속에 꼭꼭 묻었지요.', '<q data-s="D">참나무에서 열 걸음. 나만 아는 비밀이야!</q>'],
        art: A => A.wrap(A.autumn() + A.oak() + A.paws(236, 258, 10, 10) + `<path d="M334,258 q16,-12 32,0" fill="#a9763a"/>` + A.acorn(350, 248, 1) + A.squirrel(395, 262, 1.15, { flip: true, cheeks: true, mood: 'joy' }), '참나무에서 열 걸음 떨어진 곳에 도토리를 묻는 다람이') },
      { tone: ['warm'],
        text: ['그때 [T*가] 귀를 축 늘어뜨리고 왔어요.', '<q data-s="T">[D야], 할머니가 감기에 걸리셨어. 따끈한 도토리죽을 끓여 드리고 싶어.</q>', '[D는] 도토리를 꼭 끌어안았어요.', '<q data-s="D">하나, 둘, 셋… 다 내 거!</q>'],
        art: A => A.wrap(A.autumn() + A.tree(60, 232, .9) + A.pile(300, 246, 8, 1.1) + A.squirrel(250, 250, 1.2, { flip: true, mood: 'pout', hold: true }) + A.bunny(110, 250, 1.15, { mood: 'sad' }), '부탁하는 토순이와 도토리를 끌어안은 다람이') },
      { tone: ['sad', 'slow'], sfx: ['stomach', 'heavy-steps'],
        text: ['이번엔 [G*가] 배를 문지르며 왔어요. 꼬르륵!', '<q data-s="G">[D야], 딱 하나만 줄래?</q>', '<q data-s="D">안 돼! 하나, 둘, 셋… 다 내 거!</q>', '[G는] 쿵, 쿵, 천천히 돌아갔어요.'],
        art: A => A.wrap(A.autumn() + A.tree(380, 232, 1) + A.pile(320, 250, 8, 1.1) + A.squirrel(270, 250, 1.15, { flip: true, mood: 'pout', hold: true }) + A.bear(100, 252, 1.15, { flip: true, mood: 'sad', rub: true }), '배를 문지르며 돌아가는 곰곰이') },
      { tone: ['calm', 'slow'], sfx: ['snow-wind'],
        text: ['그날 밤, 하얀 눈이 펑펑 내렸어요.', '[D는] 나무 구멍 속에서 꼬리 이불을 덮었어요.', '<q data-s="D">괜찮아. 내 도토리는 땅속에 꼭꼭 있으니까.</q>', '눈은 밤새 그치지 않았어요.'],
        art: A => A.wrap(A.sky('#24345f', '#44589a', '#eef4ff', 236) + `<circle cx="420" cy="140" r="22" fill="#fff6c8"/><circle cx="411" cy="134" r="22" fill="#2c3d6c"/>` + A.tree(40, 240, 1.1, true) + A.tree(360, 240, .9, true) + A.hollow(200, 250) + A.squirrel(200, 230, .6, { mood: 'happy' }) + A.zzz(240, 186) + A.snowfall(40), '눈 오는 밤, 나무 구멍 속에서 잠든 다람이') },
      { tone: ['puzzled'], act: '어느 나무일까요? 손가락으로 골라 볼까요?',
        text: ['아침이 되자 숲이 온통 하얘졌어요.', '길도, 바위도, 참나무도 모두 눈 모자를 썼어요.', '<q data-s="D">어? 내 참나무는… 어느 나무였지?</q>'],
        art: A => A.wrap(A.winter() + A.tree(40, 236, 1.1, true) + A.tree(130, 236, 1.2, true) + A.tree(300, 236, 1.2, true) + A.tree(390, 236, 1.1, true) + A.squirrel(215, 256, 1.15, { mood: 'sad' }) + `<text x="250" y="172" font-family="Jua, sans-serif" font-size="44" fill="#23395b">?</text>`, '똑같아 보이는 눈 덮인 나무들 사이의 다람이') },
      { tone: ['tense', 'slow'], sfx: ['dig-snow', 'dig-snow', 'dig-snow'], act: '이번엔 뭐가 나올까요?',
        text: ['여기를 팠어요. 사각사각… 돌멩이!', '저기를 팠어요. 사각사각… 솔방울!', '또 팠어요. 사각사각… 아무것도 없었어요.'],
        art: A => A.wrap(A.winter() + A.snowHole(40, 258) + A.rock(40, 254, .45) + A.snowHole(150, 258) + A.pinecone(150, 250) + A.snowHole(260, 258) + A.squirrel(330, 262, 1.15, { flip: true, mood: 'sad' }), '눈 속 세 구멍에서 돌멩이, 솔방울, 빈 구멍') },
      { tone: ['sad', 'slow'], sfx: ['stomach'],
        text: ['앞발이 꽁꽁 얼었어요. 배에서는 꼬르륵 소리가 났어요.', '[D는] 문득 어제의 [G가] 떠올랐어요.', '<q data-s="D">[G도]… 이렇게 배가 고팠겠구나.</q>'],
        art: A => A.wrap(A.winter() + A.squirrel(150, 258, 1.2, { mood: 'cry' }) + A.thought(300, 150, A.bear(300, 186, .5, { mood: 'sad', rub: true, k: 'x' })), '곰곰이를 떠올리는 다람이') },
      { tone: ['whisper', 'slow'], sfx: ['knock'],
        text: ['[D는] 눈을 헤치고 [G]네 굴로 갔어요. 똑, 똑.', '<q data-s="D">[G야], 어제는 미안해. 나 좀 도와줄 수 있어?</q>', '문이 천천히 열렸어요.'],
        art: A => A.wrap(A.winter() + A.snowDen(300) + A.squirrel(170, 258, 1.15, { mood: 'shy' }), '곰곰이네 굴 문을 두드리는 다람이') },
      { tone: ['bright'], sfx: ['sniff'], act: '곰곰이처럼 킁킁, 토순이처럼 귀를 쫑긋 해 볼까요?',
        text: ['<q data-s="G">그럼! [T도] 부르자.</q>', '[G는] 코를 킁킁, [T는] 귀를 쫑긋.', '<q data-s="G">이 나무야! 여기서 네 냄새가 나.</q>'],
        art: A => A.wrap(A.winter() + A.oak(true) + A.bear(275, 262, 1.05, { flip: true, mood: 'joy' }) + A.bunny(360, 262, .95, { flip: true, mood: 'happy', ears: -2 }) + A.squirrel(100, 262, 1.05, { mood: 'happy' }), '참나무 냄새를 맡는 곰곰이와 귀를 세운 토순이') },
      { tone: ['joyful'], sfx: ['acorns-pour'], act: '다 같이 열까지 세어요!',
        text: ['<q data-s="D">참나무에서 열 걸음!</q>', '셋이 함께 걸으며 셌어요. 하나, 둘, 셋… 열!', '<q data-s="T">쉿! 여기 아래서 데구루루 소리가 나.</q>', '파고 또 파자, 도토리가 와르르 쏟아졌어요.'],
        art: A => A.wrap(A.winter() + A.oak(true) + A.paws(236, 262, 10, 8, '#b9c7db') + `<ellipse cx="340" cy="262" rx="52" ry="13" fill="#a9763a"/>` + A.pile(340, 262, 10, 1.05) + A.bear(-10, 262, .9, { mood: 'joy' }) + A.bunny(80, 262, .85, { mood: 'joy' }) + A.squirrel(340, 222, .75, { flip: true, mood: 'joy' }), '열 걸음을 세어 도토리를 찾은 세 친구') },
      { tone: ['warm'], act: '이번엔 뭐라고 했을까요? 다 같이: “하나, 둘, 셋… 다 같이 먹자!”',
        text: ['[D는] 도토리를 세 무더기로 나누었어요.', '<q data-s="D">하나는 [T]네 할머니께, 하나는 [G에게], 하나는 나에게.</q>', '<q data-s="D">하나, 둘, 셋… 다 같이 먹자!</q>'],
        art: A => A.wrap(A.winter() + A.pile(95, 268, 6, 1.1) + A.pile(200, 268, 6, 1.1) + A.pile(305, 268, 6, 1.1) + A.bear(70, 228, .75, { mood: 'joy' }) + A.squirrel(200, 228, .8, { mood: 'joy' }) + A.bunny(330, 228, .75, { mood: 'happy', flip: true }), '똑같이 나눈 세 개의 도토리 더미') },
      { tone: ['warm', 'slow'], sfx: ['steam'],
        text: ['그날 저녁, [T]네 집에 김이 모락모락 피어올랐어요.', '할머니도, [G도], [D도] 도토리죽을 후후 불어 먹었어요.', '[D의] 볼이 또 빵빵해졌어요. 이번엔 웃음 때문이었어요.'],
        art: A => A.wrap(`<rect x="-200" y="-150" width="800" height="500" fill="#5a3520"/><ellipse cx="200" cy="120" rx="290" ry="190" fill="#7a4b2a"/><ellipse cx="200" cy="140" rx="250" ry="160" fill="#f2c27a" opacity=".35"/><circle cx="440" cy="150" r="30" fill="#9cc3ea" stroke="#5a3520" stroke-width="8"/><circle cx="450" cy="142" r="3" fill="#fff"/><circle cx="430" cy="160" r="2" fill="#fff"/><rect x="-200" y="240" width="800" height="110" fill="#6b3f22"/><ellipse cx="200" cy="246" rx="60" ry="14" fill="#c9893f"/><path d="M178,236 q22,14 44,0 v-14 h-44z" fill="#e8e1d6"/><ellipse cx="200" cy="222" rx="22" ry="6" fill="#c8954f"/><path d="M190,212 q4,-10 0,-18 M206,212 q4,-10 0,-18" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>` + A.grandma(-10, 262, .95) + A.bear(95, 262, 1, { mood: 'joy' }) + A.squirrel(200, 190, .7, { mood: 'joy', cheeks: true }) + A.bunny(305, 262, .95, { mood: 'joy', flip: true }), '토순이네 집에서 도토리죽을 먹는 할머니와 세 친구') },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', '<ol><li>눈 속에서 도토리를 찾지 못했을 때, [D는] 어떤 마음이었을까요?</li><li>[D는] 왜 [G에게] 먼저 “미안해”라고 했을까요?</li><li>“다 내 거!”가 “다 같이 먹자!”로 바뀌었어요. 우리 가족이 다 같이 나누고 싶은 건 뭐예요?</li></ol>'], art: A => A.wrap(A.winter() + A.oak(true) + A.grandma(380, 252, .85) + A.bear(80, 252, 1, { mood: 'joy' }) + A.squirrel(200, 252, 1.05, { mood: 'joy', hold: true }) + A.bunny(300, 252, .95, { mood: 'joy', flip: true }), '눈 덮인 참나무 아래에서 웃는 세 친구와 할머니') }
    ]
  },
  {
    id: 'lion', title: '뭉치의 용기', theme: '용기', minutes: '6분',
    cast: [{ k: "L", base: "뭉치", kind: "아기 사자", icon: "🦁", who: "아이를 추천해요" }, { k: "O", base: "노랑", kind: "아기 오리", icon: "🐥", who: "가족 누구나" }, { k: "M", base: "엄마", kind: "사자", full: "엄마 사자", icon: "🦁", who: "엄마나 아빠를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.den() + A.rainbow() + A.lion(250, 246, 1.25, { mood: 'joy' }) + A.duck(330, 246, 1, { flip: true }), "뭉치의 용기"),
    pages: [
      { text: ["<h2>[L의] 용기</h2>", "<p class=\"by\">콩닥콩닥, 그래도 한 걸음!</p>"], art: A => A.wrap(A.meadow() + A.den() + A.rainbow() + A.lion(250, 246, 1.25, { mood: 'joy' }) + A.duck(330, 246, 1, { flip: true }), "뭉치의 용기") },
      { tone: ["playful"], sfx: ["snow-wind", "rustle", "boing"], act: "다 같이 \"깜짝!\" 놀라 볼까요?",
        text: ["넓은 초원 바위 굴에 [L*가] 살아요.", "[L는] 사자인데 겁이 아주 많아요.", "바람이 휙! 깜짝. 나뭇잎이 바스락! 깜짝. 개구리가 폴짝! 또 깜짝!"],
        art: A => A.wrap(A.meadow() + A.den() + A.bush(300, 236, 1.1) + A.leaves() + A.lion(170, 248, 1.15, { mood: 'shy' }) + A.frog(290, 226) + `<path d="M330,120 q30,-10 60,0 M320,140 q30,-10 60,0 M340,160 q24,-8 48,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`, "겁 많은 사자") },
      { tone: ["warm"], sfx: ["heartbeat"], act: "다 같이 말해요: \"콩닥콩닥, 나는 못 해!\"",
        text: ["그럴 때마다 [L는] [M의] 등 뒤로 쏙 숨었어요.", "<q data-s=\"L\">콩닥콩닥, 나는 못 해!</q>", "[M는] 긴 꼬리로 [L를] 살살 감싸 주었어요."],
        art: A => A.wrap(A.meadow() + A.den() + A.lioness(180, 250, 1.3, { mood: 'joy' }) + A.lion(250, 252, .95, { flip: true, mood: 'shy' }), "후렴 소개") },
      { tone: ["bright"], sfx: ["pull"],
        text: ["가장 친한 친구는 냇물 건너 사는 [O*였]어요.", "둘은 날마다 꼬리 잡기 놀이를 해요.", "[O가] 꼬리 끝을 콕 물면, [L가] 영차! 끌어 주었지요."],
        art: A => A.wrap(A.meadow() + A.river() + A.log() + A.bush(420, 236) + A.lion(200, 250, 1.1, { mood: 'joy' }) + A.duck(80, 256, .9, { mood: 'joy' }), "꼬리 잡기 놀이 (단서)") },
      { tone: ["warm"], sfx: ["heartbeat"],
        text: ["<q data-s=\"O\">[L야], 내일 우리 섬에 놀러 와! 통나무 다리만 건너면 돼.</q>", "[L는] 통나무 다리를 보았어요. 다리가 후들후들 떨렸어요.", "<q data-s=\"L\">콩닥콩닥, 나는 못 해!</q>"],
        art: A => A.wrap(A.meadow() + A.river() + A.log() + A.bush(420, 236) + A.lion(70, 250, 1.1, { mood: 'shy' }) + A.duck(205, 262, .9, { flip: true, mood: 'joy' }), "섬에 초대") },
      { tone: ["sad"], sfx: ["heartbeat"], act: "뭉치는 몇 번 돌아왔을까요? 손가락으로 세어 봐요.",
        text: ["다음 날, [L는] 다리 앞까지 갔다가 돌아왔어요.", "그다음 날도, 또 그다음 날도요.", "<q data-s=\"L\">콩닥콩닥, 나는 못 해!</q>"],
        art: A => A.wrap(A.meadow() + A.river() + A.log() + A.paws(60, 262, 6, 14) + A.lion(40, 250, 1.1, { flip: true, mood: 'sad' }), "세 번 돌아가기") },
      { tone: ["tense"], sfx: ["rain"],
        text: ["어느 날 오후, 비가 후두둑 쏟아졌어요.", "<q data-s=\"O\">[L야], 나 이제 집에 갈게!</q>", "[O는] 서둘러 냇물로 들어갔어요.", "그런데 냇물이 점점 불어나기 시작했어요."],
        art: A => A.wrap(A.rainy() + A.river(true) + A.log() + A.lion(70, 250, 1.1, { mood: 'sad' }) + A.duck(180, 262, .9) + A.rain(), "소나기") },
      { tone: ["tense", "slow"], sfx: ["river-rush"],
        text: ["냇물이 콸콸 넘쳐흘렀어요.", "[O는] 물살에 밀려 한가운데 바위에 겨우 매달렸어요.", "<q data-s=\"O\">살려 줘! [L야]!</q>"],
        art: A => A.wrap(A.rainy() + A.river(true) + A.log() + A.rock(290, 262, 1.2) + A.duck(290, 236, .85, { flip: true, mood: 'cry' }) + A.rain(), "물에 갇힌 노랑이") },
      { tone: ["tense", "slow"],
        text: ["[L는] 엄마를 부르려고 뒤를 돌아보았어요.", "바위 굴은 너무너무 멀었어요.", "[O의] 목소리는 점점 작아졌어요."],
        art: A => A.wrap(A.rainy() + A.den() + A.lion(330, 250, 1.1, { flip: true, mood: 'cry' }) + A.rain(), "너무 먼 엄마") },
      { tone: ["whisper", "slow"], sfx: ["heartbeat"],
        text: ["[L는] 젖은 통나무 다리 앞에 섰어요.", "가슴이 콩닥콩닥 뛰었어요.", "<q data-s=\"L\">콩닥콩닥, 그래도 한 걸음!</q>"],
        art: A => A.wrap(A.rainy() + A.river(true) + A.log() + A.rock(290, 262, 1.2) + A.duck(290, 236, .85, { flip: true, mood: 'sad' }) + A.lion(90, 250, 1.2, { mood: 'pout' }) + A.rain(), "그래도 한 걸음 (선택)") },
      { tone: ["tense"], sfx: ["step"], act: "뭉치와 같이 세어요: 한 걸음, 두 걸음, 세 걸음!",
        text: ["한 걸음, 또 한 걸음, 또 한 걸음.", "통나무가 미끌미끌 흔들렸지만 [L는] 멈추지 않았어요."],
        art: A => A.wrap(A.rainy() + A.river(true) + A.log() + A.rock(290, 262, 1.2) + A.duck(290, 236, .85, { flip: true, mood: 'sad' }) + A.lion(190, 214, 1, { mood: 'pout' }) + A.rain(40), "세 걸음") },
      { tone: ["joyful"], sfx: ["pull"], act: "다 같이 \"영차!\" 하고 당겨 볼까요?",
        text: ["[L는] 꼬리를 길게 내밀었어요.", "<q data-s=\"L\">[O야], 꼬리 잡기 놀이 기억나지? 꽉 물어!</q>", "[O가] 꼬리 끝을 콕 물자, [L가] 영차! 끌어 올렸어요."],
        art: A => A.wrap(A.rainy() + A.river(true) + A.log() + A.rock(290, 262, 1.2) + A.duck(290, 236, .85, { flip: true, mood: 'joy' }) + A.lion(345, 250, 1.1, { flip: true, mood: 'joy' }) + A.rain(30), "꼬리 잡기 (단서 회수)") },
      { tone: ["warm"], sfx: ["sparkle"], act: "이번엔 뭐라고 했을까요? \"콩닥콩닥, 그래도 한 걸음!\"",
        text: ["비가 그치고 무지개가 떴어요.", "<q data-s=\"O\">[L야], 고마워! 안 무서웠어?</q>", "<q data-s=\"L\">무서웠어. 콩닥콩닥, 그래도 한 걸음!</q>"],
        art: A => A.wrap(A.meadow() + A.rainbow() + A.river() + A.log() + A.lion(330, 250, 1.15, { mood: 'joy' }) + A.duck(400, 250, .95, { flip: true, mood: 'joy' }), "무지개") },
      { tone: ["warm", "slow"],
        text: ["그날 밤, [L는] [M] 품에서 오늘 이야기를 했어요.", "[M는] [L를] 꼬리로 살살 감싸 주었어요.", "이번엔 숨겨 주려는 게 아니라, 꼭 안아 주려는 거였어요."],
        art: A => A.wrap(A.night() + A.den() + A.lioness(150, 250, 1.25, { flip: true, mood: 'joy' }) + A.lion(90, 252, .95, { mood: 'joy' }) + A.fireflies(), "엄마 꼬리 (여운)") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>통나무 다리 앞에 섰을 때 [L는] 어떤 마음이었을까요?</li><li>[L는] 왜 엄마를 부르지 않고 직접 다리를 건넜을까요?</li><li>무서웠지만 \"그래도 한 걸음!\" 하고 해 보고 싶은 건 뭐예요?</li></ol>"], art: A => A.wrap(A.meadow() + A.rainbow() + A.lioness(120, 250, 1.1, { mood: 'joy' }) + A.lion(210, 250, 1.05, { mood: 'joy' }) + A.duck(285, 250, .95, { flip: true, mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'pot', title: '구리와 깨진 화분', theme: '정직', minutes: '6분',
    cast: [{ k: "R", base: "구리", kind: "아기 너구리", icon: "🦝", who: "아이를 추천해요" }, { k: "K", base: "할아버지", kind: "거북", full: "거북 할아버지", icon: "🐢", who: "아빠나 할아버지를 추천해요" }, { k: "T", base: "토순", kind: "토끼", icon: "🐰", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.cottage(420, 236, 1) + A.pot(190, 240, 1.1) + A.raccoon(100, 250, 1.15, { mood: 'joy' }) + A.turtle(320, 252, 1, { flip: true, mood: 'joy' }), "구리와 깨진 화분"),
    pages: [
      { text: ["<h2>[R와] 깨진 화분</h2>", "<p class=\"by\">마음속 돌멩이 이야기</p>"], art: A => A.wrap(A.meadow() + A.cottage(420, 236, 1) + A.pot(190, 240, 1.1) + A.raccoon(100, 250, 1.15, { mood: 'joy' }) + A.turtle(320, 252, 1, { flip: true, mood: 'joy' }), "구리와 깨진 화분") },
      { tone: ["bright"], sfx: ["bounce"],
        text: ["봄날, [R*는] [T*와] 공놀이를 했어요.", "데굴데굴, 통통!", "[R는] 공을 뻥 차는 걸 제일 좋아했어요."],
        art: A => A.wrap(A.meadow() + A.bush(250, 236) + A.raccoon(100, 250, 1.15, { mood: 'joy' }) + A.bunny(340, 250, 1.05, { flip: true, mood: 'joy', k: 'T' }) + `<g transform="translate(220,150)"><circle r="12" fill="#ff6b6b"/><path d="M-12,0 h24 M0,-12 v24" stroke="#fff" stroke-width="3"/></g>`, "공놀이 대장") },
      { tone: ["calm"],
        text: ["울타리 너머는 [K*의] 마당이에요.", "[K는] 빨간 꽃 화분을 날마다 닦아 주었어요.", "<q data-s=\"K\">이 꽃은 해마다 씨앗을 남긴단다. 여기 꼭꼭 모아 두지.</q>"],
        art: A => A.wrap(A.meadow() + A.cottage(400, 236, 1) + A.pot(120, 246, 1.2) + A.pouch(170, 246) + A.turtle(300, 254, 1.05, { flip: true, mood: 'joy' }), "할아버지의 화분 (단서)") },
      { tone: ["tense"], sfx: ["kick", "crash"], act: "무슨 소리일까요?",
        text: ["<q data-s=\"R\">간다, 뻥!</q>", "공이 높이 날아 울타리를 넘어갔어요.", "쨍그랑! 빨간 화분이 깨졌어요."],
        art: A => A.wrap(A.meadow() + A.cottage(340, 236, 1.05) + A.raccoon(30, 250, 1, { mood: 'sad' }) + A.fence(-110, 210, 240) + A.broken(260, 248) + `<g transform="translate(300,236)"><circle r="12" fill="#ff6b6b"/><path d="M-12,0 h24 M0,-12 v24" stroke="#fff" stroke-width="3"/></g>` + `<path d="M250,200 l-10,-14 M270,196 l4,-16 M286,206 l14,-10" stroke="#23395b" stroke-width="3" stroke-linecap="round"/>`, "쨍그랑") },
      { tone: ["tense"], sfx: ["thud"], act: "다 같이 \"쿵!\" 하고 가슴을 짚어 볼까요?",
        text: ["<q data-s=\"K\">누가 그랬니?</q>", "<q data-s=\"R\">바, 바람이요!</q>", "그러자 마음속에 돌멩이가 쿵!"],
        art: A => A.wrap(A.meadow() + A.cottage(380, 236, 1) + A.broken(240, 252) + A.turtle(345, 254, 1.1, { flip: true, mood: 'sad' }) + A.raccoon(120, 252, 1.15, { mood: 'pout' }) + A.thought(70, 150, A.stones(70, 158, 1)), "첫 거짓말") },
      { tone: ["calm"],
        text: ["[T는] 눈이 동그래졌지만 아무 말도 못 했어요.", "<q data-s=\"K\">바람이 셌구나. 내일 바람막이를 세워야겠다.</q>"],
        art: A => A.wrap(A.meadow() + A.cottage(380, 236, 1) + A.broken(240, 252) + A.turtle(345, 254, 1.1, { flip: true, mood: 'sad' }) + A.raccoon(120, 252, 1.1, { mood: 'sad' }) + A.bunny(40, 252, .95, { mood: 'sad', k: 'T' }), "바람막이 계획") },
      { tone: ["sad"], sfx: ["pull", "thud"],
        text: ["<q data-s=\"K\">[R야], 바람막이 세우는 것 좀 도와주겠니?</q>", "[R는] 나무판을 날랐어요. 영차, 영차.", "그러자 마음속에 돌멩이가 쿵!"],
        art: A => A.wrap(A.meadow() + A.cottage(400, 236, 1) + A.boards(250, 252) + A.raccoon(140, 252, 1.1, { mood: 'sad' }) + A.turtle(330, 254, 1, { flip: true, mood: 'happy' }) + A.thought(60, 150, A.stones(60, 158, 2)), "두 번째 쿵") },
      { tone: ["sad"], sfx: ["thud"], act: "구리 마음속에 돌멩이가 몇 개 생겼을까요?",
        text: ["<q data-s=\"T\">[R야], 왜 사실대로 말 안 해?</q>", "[R는] 못 들은 척 뛰어가 버렸어요.", "그러자 마음속에 돌멩이가 쿵!"],
        art: A => A.wrap(A.meadow() + A.bush(420, 236) + A.raccoon(110, 252, 1.1, { flip: true, mood: 'sad' }) + A.bunny(300, 252, 1, { flip: true, mood: 'sad', k: 'T' }) + A.thought(200, 150, A.stones(200, 158, 3)), "세 번째 쿵") },
      { tone: ["sad", "slow"],
        text: ["그날 밤, [R는] 잠이 오지 않았어요.", "돌멩이 세 개가 마음을 꾹꾹 눌렀어요.", "깨진 화분이 자꾸만 떠올랐어요."],
        art: A => A.wrap(A.room() + A.raccoon(170, 250, 1.15, { mood: 'sad' }) + A.thought(270, 150, A.broken(270, 168)), "잠 못 드는 밤") },
      { tone: ["whisper", "slow"], sfx: ["knock"],
        text: ["새벽, [R는] 혼자 [K]네 문 앞에 섰어요.", "두드릴까, 말까.", "똑, 똑."],
        art: A => A.wrap(A.sunset() + A.cottage(300, 236, 1.15) + A.raccoon(150, 252, 1.1, { mood: 'shy' }), "새벽의 문 앞 (선택)") },
      { tone: ["warm"], sfx: ["sparkle"], act: "다 같이 말해요: \"마음속 돌멩이가 사르르!\"",
        text: ["<q data-s=\"R\">[K]… 제가 공을 차서 화분을 깼어요. 거짓말해서 죄송해요.</q>", "말을 하고 나자, 마음속 돌멩이가 사르르!"],
        art: A => A.wrap(A.meadow() + A.cottage(300, 236, 1.15) + A.turtle(350, 254, 1.05, { flip: true, mood: 'happy' }) + A.raccoon(160, 252, 1.15, { mood: 'shy' }) + A.sparkles(160, 170), "사르르 (고백)") },
      { tone: ["warm", "slow"],
        text: ["[K는] 한참 [R를] 바라보았어요.", "<q data-s=\"K\">말해 줘서 고맙구나. 화분은 다시 만들 수 있단다.</q>", "[K는] 씨앗 주머니를 꺼냈어요."],
        art: A => A.wrap(A.meadow() + A.cottage(420, 236, 1.1) + A.turtle(330, 254, 1.1, { flip: true, mood: 'joy' }) + A.pouch(280, 230) + A.raccoon(130, 252, 1.15, { mood: 'joy' }), "씨앗 주머니 (단서 회수)") },
      { tone: ["joyful"], sfx: ["laugh"],
        text: ["[R와] [K는] 새 화분에 씨앗을 심었어요. [T도] 달려와 물을 주었어요.", "<q data-s=\"K\">바람막이는 이제 필요 없겠구나!</q>", "셋은 바람막이를 뽑으며 껄껄 웃었어요."],
        art: A => A.wrap(A.meadow() + A.cottage(400, 236, .95) + A.boards(320, 252, true) + A.pot(200, 246, 1.2, false) + A.raccoon(110, 252, 1.05, { mood: 'joy' }) + A.bunny(40, 252, .9, { mood: 'joy', k: 'T' }) + A.turtle(270, 254, .95, { flip: true, mood: 'joy' }), "바람막이를 뽑다") },
      { tone: ["warm"], sfx: ["bounce"],
        text: ["여름이 되자 새 화분에 빨간 꽃이 활짝 피었어요.", "[R는] 공을 살살 굴렸어요.", "이번엔 화분에서 아주 멀리 떨어져서요."],
        art: A => A.wrap(A.meadow() + A.cottage(400, 236, .95) + A.pot(230, 246, 1.25, true, 'bloom') + A.raccoon(80, 252, 1.05, { mood: 'joy' }) + `<g transform="translate(20,248)"><circle r="12" fill="#ff6b6b"/><path d="M-12,0 h24 M0,-12 v24" stroke="#fff" stroke-width="3"/></g>` + A.turtle(370, 254, 1, { flip: true, mood: 'joy' }) + A.butterflies(3), "멀리서 살살 (여운)") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>거짓말을 한 뒤 [R의] 마음은 어땠을까요?</li><li>[R는] 왜 새벽에 혼자 [K를] 찾아갔을까요?</li><li>실수했을 때 \"제가 그랬어요\"라고 말해 본 적 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.cottage(380, 236, .95) + A.pot(200, 246, 1.1) + A.raccoon(110, 252, 1.05, { mood: 'joy' }) + A.bunny(150, 252, .9, { mood: 'joy', k: 'T' }) + A.turtle(330, 254, 1, { flip: true, mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'sunflower', title: '꼬물이의 해바라기', theme: '꾸준함', minutes: '6분',
    cast: [{ k: "W", base: "꼬물", kind: "달팽이", icon: "🐌", who: "아이를 추천해요" }, { k: "Q", base: "짹짹", kind: "참새", icon: "🐦", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.sunflower(200, 248, 2, 1.1, 'bloom') + A.bed(200, 250, 70) + A.snail(110, 252, 1.3, { mood: 'joy' }) + A.sparrow(300, 252, 1.2, { flip: true, mood: 'joy' }), "꼬물이의 해바라기"),
    pages: [
      { text: ["<h2>[W의] 해바라기</h2>", "<p class=\"by\">오늘도 조금, 꼬물꼬물!</p>"], art: A => A.wrap(A.meadow() + A.sunflower(200, 248, 2, 1.1, 'bloom') + A.bed(200, 250, 70) + A.snail(110, 252, 1.3, { mood: 'joy' }) + A.sparrow(300, 252, 1.2, { flip: true, mood: 'joy' }), "꼬물이의 해바라기") },
      { tone: ["bright"],
        text: ["숲속에 해님 축제가 열린대요.", "가장 예쁜 해바라기를 피운 친구는 해님 왕관을 받아요.", "[W*와] [Q*도] 씨앗을 하나씩 받았어요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.snail(130, 252, 1.2, { mood: 'happy' }) + A.sparrow(300, 252, 1.15, { flip: true, mood: 'joy' }) + `<ellipse cx="170" cy="236" rx="4" ry="6" fill="#5a3520"/><ellipse cx="262" cy="236" rx="4" ry="6" fill="#5a3520"/>`, "해님 축제") },
      { tone: ["playful"], sfx: ["flutter", "pour"],
        text: ["[Q는] 무엇이든 빨라요.", "포르르 날아 씨앗을 심고, 물을 콸콸!", "<q data-s=\"Q\">다 했다! 이제 놀러 가야지.</q>"],
        art: A => A.wrap(A.meadow() + A.bed(240, 252) + A.can(200, 214, 1.2, true) + `<path d="M226,248 q10,-6 26,0 q10,4 24,-2" stroke="#6cc0ef" stroke-width="5" fill="none"/>` + A.sparrow(150, 252, 1.2, { mood: 'joy' }), "빠른 짹짹이") },
      { tone: ["calm"], sfx: ["drip"], act: "다 같이 말해요: \"오늘도 조금, 꼬물꼬물!\"",
        text: ["[W는] 무엇이든 느려요. 씨앗 하나 심는 데 아침이 다 갔어요.", "[W는] 도토리 모자에 이슬을 모아 조르륵 부어 주었어요.", "<q data-s=\"W\">오늘도 조금, 꼬물꼬물!</q>"],
        art: A => A.wrap(A.meadow() + A.bed(230, 252) + A.dewCap(186, 234, true) + A.snail(120, 252, 1.25, { mood: 'happy' }), "느린 꼬물이 (이슬 단서)") },
      { tone: ["playful"], sfx: ["laugh"],
        text: ["<q data-s=\"Q\">[W야], 그렇게 느려서 언제 꽃을 피워?</q>", "[Q가] 깔깔 웃었어요.", "<q data-s=\"W\">오늘도 조금, 꼬물꼬물!</q>"],
        art: A => A.wrap(A.meadow() + A.bed(230, 252) + A.snail(140, 252, 1.25, { mood: 'happy' }) + A.sparrow(320, 150, 1.15, { fly: true, flip: true, mood: 'joy' }), "놀림") },
      { tone: ["warm"], sfx: ["sprout"],
        text: ["[W는] 날마다 찾아왔지요. 해가 쨍쨍한 날도, 비가 오는 날도요.", "그러다 쏙! 작은 새싹이 올라왔어요.", "<q data-s=\"W\">오늘도 조금, 꼬물꼬물!</q>"],
        art: A => A.wrap(A.meadow() + A.bed(230, 252) + A.sunflower(230, 246, 0, 1.4) + A.snail(140, 252, 1.25, { mood: 'joy' }) + A.butterflies(2), "새싹") },
      { tone: ["sad"], sfx: ["pour"],
        text: ["[Q는] 생각날 때만 와서 물을 콸콸 붓고 날아갔어요.", "[Q의] 새싹은 시들시들 고개를 숙였어요.", "이대로 괜찮을까요?"],
        art: A => A.wrap(A.meadow() + A.bed(200, 252) + A.sunflower(200, 248, -1, 1.5) + A.sparrow(110, 150, 1.1, { fly: true, mood: 'happy' }), "시드는 새싹") },
      { tone: ["tense", "slow"],
        text: ["여름이 되자 비가 한 방울도 오지 않았어요.", "냇물도 바짝 말랐어요.", "해바라기들이 축 늘어졌어요."],
        art: A => A.wrap(A.sky('#ffcf6b', '#fff1c4', '#d9c27a') + `<circle cx="420" cy="10" r="40" fill="#ffb347"/>` + A.bed(250, 252) + A.sunflower(250, 248, -1, 1.4) + A.snail(140, 252, 1.2, { mood: 'sad' }), "가뭄") },
      { tone: ["calm"], sfx: ["drip"], act: "이슬 방울을 같이 세어요: 하나, 둘, 셋!",
        text: ["[W는] 새벽마다 풀잎을 돌며 이슬을 모았어요.", "한 방울, 두 방울, 세 방울…", "도토리 모자가 가득 찼어요."],
        art: A => A.wrap(A.sky('#ffd6b0', '#fff3dc', '#9fd36b') + A.grass(80, 252) + A.grass(300, 252) + A.dewCap(220, 246) + A.snail(160, 252, 1.2, { mood: 'happy' }) + A.drops(300, 200), "이슬 모으기 (단서 회수)") },
      { tone: ["tense"], sfx: ["snow-wind"],
        text: ["축제 전날 밤, 휘이잉! 큰바람이 불었어요.", "해바라기가 이리 휘청, 저리 휘청.", "[W] 혼자서는 줄기를 붙잡을 수 없었어요."],
        art: A => A.wrap(A.night() + A.bed(270, 252, 70) + `<g transform="rotate(-14 270 248)">` + A.sunflower(270, 248, 2, 1.05) + `</g>` + A.snail(140, 252, 1.2, { mood: 'sad' }) + `<path d="M330,120 q30,-10 60,0 M320,140 q30,-10 60,0 M340,160 q24,-8 48,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`, "큰바람") },
      { tone: ["warm"], sfx: ["flutter"],
        text: ["[W는] [Q]네 둥지로 꼬물꼬물 기어갔어요.", "<q data-s=\"W\">[Q야], 도와줘. 네 빠른 날개가 필요해!</q>", "[Q는] 포르르 날아 풀잎 끈을 물어 왔어요."],
        art: A => A.wrap(A.night() + A.bigTree(330, 240, 1.1) + A.snail(160, 252, 1.2, { mood: 'happy' }) + A.sparrow(260, 170, 1.1, { fly: true, flip: true, mood: 'happy' }), "도와줘 (선택)") },
      { tone: ["warm", "slow"], act: "빨리빨리 짹짹이처럼, 꼼꼼히 꼬물이처럼 해 볼까요?",
        text: ["둘은 해바라기 줄기를 막대에 꽁꽁 묶었지요.", "[Q는] 빨리빨리, [W는] 꼼꼼히.", "바람이 그칠 때까지 둘은 해바라기 곁을 지켰어요."],
        art: A => A.wrap(A.night() + A.bed(240, 252, 70) + `<path d="M262,252 V110" stroke="#8a5a33" stroke-width="5"/>` + A.sunflower(240, 248, 2, 1.05) + `<path d="M236,180 q14,6 26,0 M236,150 q14,6 26,0" stroke="#4f9d47" stroke-width="4" fill="none"/>` + A.snail(150, 252, 1.15, { mood: 'happy' }) + A.sparrow(330, 200, 1, { fly: true, flip: true, mood: 'happy' }), "함께 지키기") },
      { tone: ["joyful"], sfx: ["cheer"],
        text: ["아침이 되자 해바라기가 해님처럼 활짝 피었어요.", "친구들이 모두 \"와아!\" 했어요.", "해님 왕관은 [W와] [Q] 둘에게 씌워졌어요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.bed(240, 252, 70) + A.sunflower(240, 248, 2, 1.15, 'bloom') + A.snail(120, 252, 1.25, { mood: 'joy' }) + A.crown(150, 200) + A.sparrow(360, 252, 1.15, { flip: true, mood: 'joy' }) + A.crown(345, 178) + A.butterflies(3), "해님 축제") },
      { tone: ["warm"], act: "짹짹이는 뭐라고 노래했을까요? \"나도 조금, 꼬물꼬물!\"",
        text: ["가을, [W는] 해바라기 씨앗을 한 줌 [Q에게] 나눠 주었어요.", "[Q는] 씨앗을 심고 날마다 노래했어요.", "<q data-s=\"Q\">나도 조금, 꼬물꼬물!</q>"],
        art: A => A.wrap(A.autumn() + A.bed(330, 252, 70) + A.sunflower(330, 248, 2, 1.05) + A.snail(100, 252, 1.25, { mood: 'joy' }) + A.sparrow(230, 252, 1.15, { mood: 'joy' }) + A.bed(200, 256, 40), "바뀐 후렴") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>느리다고 놀림을 받을 때 [W는] 어떤 마음이었을까요?</li><li>[W는] 왜 [Q에게] 도와 달라고 했을까요?</li><li>날마다 조금씩 해 보고 싶은 일은 뭐예요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bed(150, 252) + A.sunflower(150, 248, 1, 1.2) + A.bed(290, 252) + A.sunflower(290, 248, 1, 1.2) + A.snail(70, 252, 1.15, { mood: 'joy' }) + A.sparrow(370, 252, 1.1, { flip: true, mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'umbrella', title: '나비의 연잎 우산', theme: '친절', minutes: '6분',
    cast: [{ k: "N", base: "나비", kind: "아기 고양이", icon: "🐱", who: "아이를 추천해요" }, { k: "P", base: "삐약", kind: "아기 병아리", icon: "🐤", who: "가족 누구나" }],
    cover: A => A.wrap(A.rainy() + A.pond() + A.leafUmbrella(230, 140, 1, 0) + A.kitten(200, 252, 1.15, { mood: 'joy' }) + A.chick(270, 252, 1.1, { flip: true, mood: 'joy' }) + A.rain(40), "나비의 연잎 우산"),
    pages: [
      { text: ["<h2>[N의] 연잎 우산</h2>", "<p class=\"by\">괜찮아, 같이 쓰자!</p>"], art: A => A.wrap(A.rainy() + A.pond() + A.leafUmbrella(230, 140, 1, 0) + A.kitten(200, 252, 1.15, { mood: 'joy' }) + A.chick(270, 252, 1.1, { flip: true, mood: 'joy' }) + A.rain(40), "나비의 연잎 우산") },
      { tone: ["playful"], sfx: ["pebble"],
        text: ["[N*는] 반짝이는 조약돌을 좋아해요.", "반짝! 하면 쪼르르 달려가 주머니에 쏙."],
        art: A => A.wrap(A.meadow() + A.pond() + A.pebbles(320, 252) + A.kitten(220, 252, 1.2, { mood: 'joy' }), "반짝이는 조약돌") },
      { tone: ["bright"], sfx: ["rain"],
        text: ["어느 여름날, 후드득! 소나기가 쏟아졌어요.", "[N는] 커다란 연잎을 따서 머리에 썼어요.", "<q data-s=\"N\">와, 멋진 우산이다!</q>"],
        art: A => A.wrap(A.rainy() + A.pond() + A.leafUmbrella(240, 140, 1, 0) + A.kitten(240, 252, 1.2, { mood: 'joy' }) + A.rain(), "연잎 우산") },
      { tone: ["warm"], act: "다 같이 말해요: \"괜찮아, 같이 쓰자!\"",
        text: ["풀잎 아래에서 달팽이가 떨고 있었어요.", "[N는] 연잎을 살짝 기울였어요.", "<q data-s=\"N\">괜찮아, 같이 쓰자!</q>"],
        art: A => A.wrap(A.rainy() + A.pond() + A.leafUmbrella(240, 140, 1, 10) + A.kitten(220, 252, 1.2, { mood: 'happy' }) + A.snail(290, 254, .7, { mood: 'happy' }) + A.rain(), "첫 번째 나누기") },
      { tone: ["warm"], sfx: ["sparkle"],
        text: ["이번엔 반딧불이 반짝이가 날개가 젖어 떨고 있었어요.", "<q data-s=\"N\">괜찮아, 같이 쓰자!</q>", "[N의] 꼬리가 살짝 젖었어요."],
        art: A => A.wrap(A.rainy() + A.pond() + A.leafUmbrella(240, 140, 1, 10) + A.kitten(210, 252, 1.2, { mood: 'happy' }) + A.snail(290, 254, .7, { mood: 'happy' }) + A.bug(270, 200) + `<path d="M150,220 q-4,8 0,12 q4,-4 0,-12z" fill="#7cc7ff"/>` + A.rain(), "두 번째 나누기") },
      { tone: ["tense", "slow"], act: "나비는 어떻게 할까요?",
        text: ["나무 아래에서 [P*가] 덜덜 떨고 있었어요.", "그런데 연잎 아래는 이제 꽉 찼어요.", "[N는] 어떻게 할까요?"],
        art: A => A.wrap(A.rainy() + A.bigTree(380, 240, 1.2) + A.leafUmbrella(150, 140, 1, 0) + A.kitten(130, 252, 1.2, { mood: 'sad' }) + A.snail(190, 254, .7) + A.bug(170, 200) + A.chick(370, 252, 1.15, { flip: true, mood: 'cry' }) + A.rain(), "꽉 찬 우산") },
      { tone: ["warm"], sfx: ["chick"],
        text: ["[N는] 연잎 밖으로 한 발 나왔어요.", "<q data-s=\"N\">괜찮아, 같이 쓰자!</q>", "[N의] 등은 흠뻑 젖었지만, 친구들은 하나도 젖지 않았어요.", "<q data-s=\"P\">고마워, [N야]!</q>"],
        art: A => A.wrap(A.rainy() + A.leafUmbrella(250, 140, 1, 0) + A.snail(220, 254, .7, { mood: 'joy' }) + A.bug(250, 200) + A.chick(280, 252, 1.05, { flip: true, mood: 'joy' }) + A.kitten(140, 252, 1.2, { mood: 'joy' }) + `<path d="M100,206 q-4,8 0,12 q4,-4 0,-12z M112,220 q-4,8 0,12 q4,-4 0,-12z" fill="#7cc7ff"/>` + A.rain(), "한 발 밖으로 (선택)") },
      { tone: ["puzzled"], sfx: ["pebble"], act: "나비가 주운 조약돌을 세어 볼까요?",
        text: ["며칠 뒤 저녁, [N는] 반짝이는 조약돌을 쫓아 숲으로 들어갔어요.", "하나, 또 하나, 또 하나…", "고개를 들어 보니 처음 보는 곳이었어요."],
        art: A => A.wrap(A.darkWood() + A.pebbles(150, 250) + A.kitten(240, 252, 1.15, { mood: 'happy' }), "조약돌 세 개") },
      { tone: ["tense", "slow"], sfx: ["owl"],
        text: ["부엉부엉, 날이 어두워지고 안개가 자욱하게 꼈어요.", "<q data-s=\"N\">여기가 어디지? 무서워…</q>", "[N는] 바위 옆에 웅크렸어요."],
        art: A => A.wrap(A.darkWood() + A.rock(170, 252, 1.6) + A.kitten(240, 252, 1.1, { mood: 'cry' }) + A.fog(), "안개 속") },
      { tone: ["whisper"], sfx: ["sparkle"],
        text: ["그때 저 멀리서 작은 불빛 하나가 반짝!", "또 하나가 반짝!", "반짝이가 반딧불이 친구들을 데리고 온 거예요."],
        art: A => A.wrap(A.darkWood() + A.rock(170, 252, 1.6) + A.kitten(240, 252, 1.1, { mood: 'happy' }) + A.fog() + A.fireflies(14), "반짝, 또 반짝") },
      { tone: ["bright"], sfx: ["chick"],
        text: ["<q data-s=\"P\">[N야]! 어디 있어?</q>", "[P가] 삐약삐약 큰 소리로 불렀어요.", "반딧불이들이 길을 환하게 밝혔어요."],
        art: A => A.wrap(A.darkWood() + A.kitten(180, 252, 1.15, { mood: 'joy' }) + A.chick(270, 252, 1.1, { flip: true, mood: 'joy' }) + A.fireflies(18), "삐약삐약") },
      { tone: ["warm"], act: "반짝이는 줄은 누가 남겼을까요?",
        text: ["불빛 아래 은빛 줄이 반짝였어요.", "달팽이가 지나간 자국이었어요.", "<q data-s=\"P\">이 길을 따라가면 집이야!</q>"],
        art: A => A.wrap(A.darkWood() + A.trail() + A.snail(380, 256, .75, { flip: true, mood: 'joy' }) + A.kitten(160, 252, 1.1, { mood: 'joy' }) + A.chick(240, 252, 1, { mood: 'joy' }) + A.fireflies(16), "은빛 자국 (단서 회수)") },
      { tone: ["warm"], act: "친구들은 뭐라고 했을까요? \"괜찮아, 같이 가자!\"",
        text: ["[N는] 친구들과 함께 걸었어요.", "<q data-s=\"P\">괜찮아, 같이 가자!</q>", "이번엔 친구들이 [N에게] 말해 주었어요."],
        art: A => A.wrap(A.night() + `<path d="M-110,262 Q100,236 200,250 T510,240" stroke="#fff38a" stroke-width="6" fill="none" stroke-dasharray="2 14" stroke-linecap="round" opacity=".8"/>` + A.kitten(200, 252, 1.1, { mood: 'joy' }) + A.chick(250, 252, 1, { mood: 'joy' }) + A.snail(300, 254, .65, { mood: 'joy' }) + A.fireflies(16), "바뀐 후렴") },
      { tone: ["warm", "slow"], sfx: ["pebble"],
        text: ["그날 밤, [N는] 주머니 속 조약돌을 꺼냈어요.", "창밖 반딧불이처럼 반짝반짝 빛났어요.", "[N는] 조약돌을 하나씩 친구들 몫으로 나눠 놓았어요."],
        art: A => A.wrap(A.room() + A.kitten(240, 250, 1.15, { mood: 'joy' }) + A.pebbles(120, 252) + A.pebbles(330, 252) + `<circle class="fly" cx="330" cy="150" r="4" fill="#fff38a" style="filter:drop-shadow(0 0 4px #fff38a)"/><circle class="fly" cx="300" cy="120" r="4" fill="#fff38a" style="animation-delay:-2s;filter:drop-shadow(0 0 4px #fff38a)"/>`, "조약돌 나누기 (여운)") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>연잎 밖으로 나와 비를 맞을 때 [N는] 어떤 마음이었을까요?</li><li>친구들은 어떻게 [N를] 찾아올 수 있었을까요?</li><li>오늘 누구에게 \"같이 하자!\"라고 말해 줄 수 있을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.pond() + A.leafUmbrella(240, 150, .9, 0) + A.kitten(200, 252, 1.15, { mood: 'joy' }) + A.chick(270, 252, 1.05, { flip: true, mood: 'joy' }) + A.snail(330, 254, .7, { mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'giraffe', title: '롱롱이의 생일 잔치', theme: '배려', minutes: '6분',
    cast: [{ k: "Z", base: "롱롱", kind: "기린", icon: "🦒", who: "아이나 아빠를 추천해요" }, { k: "T", base: "토순", kind: "토끼", icon: "🐰", who: "가족 누구나" }, { k: "J", base: "찍찍", kind: "생쥐", icon: "🐭", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.bunting() + A.cake(200, 246, 1.1) + A.giraffe(330, 252, 1, { flip: true, mood: 'joy' }) + A.bunny(90, 252, .8, { mood: 'joy' }) + A.mouse(150, 252, 1, { mood: 'joy' }), "롱롱이의 생일 잔치"),
    pages: [
      { text: ["<h2>[Z의] 생일 잔치</h2>", "<p class=\"by\">높이높이? 낮게 낮게!</p>"], art: A => A.wrap(A.meadow() + A.bunting() + A.cake(200, 246, 1.1) + A.giraffe(330, 252, 1, { flip: true, mood: 'joy' }) + A.bunny(90, 252, .8, { mood: 'joy' }) + A.mouse(150, 252, 1, { mood: 'joy' }), "롱롱이의 생일 잔치") },
      { tone: ["bright"], sfx: ["balloon"],
        text: ["오늘은 [Z*의] 생일이에요.", "[Z는] 고깔모자를 쓰고 신나게 잔치를 준비해요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.giraffe(220, 252, 1, { mood: 'joy' }) + A.hat(266, 98) + A.balloons(340, 250, 90), "생일 아침 (모자 단서)") },
      { tone: ["playful"], sfx: ["balloon"], act: "다 같이 말해요: \"높이높이, 더 높이!\"",
        text: ["사과는 나뭇가지 꼭대기에, 풍선은 구름 가까이.", "<q data-s=\"Z\">높이높이, 더 높이!</q>"],
        art: A => A.wrap(A.meadow() + A.fruitTree(150, 252, 1.15) + A.balloons(330, 190, 70) + A.giraffe(250, 252, 1, { flip: true, mood: 'joy' }) + A.hat(204, 98), "높이높이") },
      { tone: ["playful"],
        text: ["케이크도 높은 바위 위에 올려놓았지요.", "<q data-s=\"Z\">높이높이, 더 높이! 정말 멋지다!</q>"],
        art: A => A.wrap(A.meadow() + A.rock(320, 256, 2.4) + A.cake(316, 186, .9) + A.giraffe(200, 252, 1, { mood: 'joy' }) + A.hat(246, 98), "케이크도 높이") },
      { tone: ["puzzled"],
        text: ["드디어 [T*와] [J*가] 왔어요.", "<q data-s=\"T\">생일 축하해, [Z야]!</q>", "<q data-s=\"J\">그런데… 어디 있어? 아무것도 안 보여!</q>"],
        art: A => A.wrap(A.meadow() + A.bunting() + A.fruitTree(400, 252, 1.15) + A.giraffe(260, 252, 1, { flip: true, mood: 'joy' }) + A.hat(214, 98) + A.bunny(100, 252, .85, { mood: 'sad' }) + A.mouse(160, 252, 1.05, { mood: 'sad' }), "아무것도 안 보여") },
      { tone: ["playful"], sfx: ["boing", "slip", "thud"], act: "이번엔 닿을까요?",
        text: ["[T는] 깡충 뛰었어요. 닿지 않았어요.", "[J는] 나무를 탔어요. 주르륵 미끄러졌어요.", "둘이 무등을 탔지만, 휘청! 털썩!"],
        art: A => A.wrap(A.meadow() + A.fruitTree(200, 252, 1.15) + A.bunny(100, 236, .85, { mood: 'sad' }) + A.mouse(280, 252, 1.05, { flip: true, mood: 'cry' }), "세 번 실패") },
      { tone: ["sad"], sfx: ["snow-wind"],
        text: ["[Z는] 그것도 모르고 신이 났어요.", "<q data-s=\"Z\">높이높이, 더 높이! 풍선 하나 더!</q>", "친구들은 바닥에 앉아 배만 문질렀어요.", "그런데 그때, 바람이 휙 불었어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(160, 252, 1.15) + A.balloons(60, 200, 60) + A.giraffe(250, 252, 1, { flip: true, mood: 'happy' }) + A.hat(204, 98) + A.bunny(340, 252, .85, { flip: true, mood: 'sad' }) + A.mouse(400, 252, 1.05, { flip: true, mood: 'sad' }) + `<path d="M330,120 q30,-10 60,0 M320,140 q30,-10 60,0 M340,160 q24,-8 48,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`, "모르는 롱롱이") },
      { tone: ["calm"], sfx: ["drop"],
        text: ["[Z의] 고깔모자가 툭 떨어졌어요.", "[Z는] 모자를 주우려고 무릎을 꿇고 고개를 숙였어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(400, 252, 1.15) + A.giraffe(250, 252, 1, { flip: true, kneel: true, mood: 'shy' }) + A.hat(150, 250, -40), "툭 (단서 회수)") },
      { tone: ["puzzled"], act: "롱롱이처럼 몸을 낮춰 볼까요? 무엇이 보여요?",
        text: ["그러자 친구들 눈높이가 보였어요.", "사과도, 풍선도, 케이크도 하나도 안 보였어요.", "<q data-s=\"Z\">어? 여기선 아무것도 안 보이네!</q>"],
        art: A => A.wrap(A.meadow() + A.fruitTree(400, 252, 1.15) + A.giraffe(250, 252, 1, { flip: true, kneel: true, mood: 'happy' }) + A.bunny(100, 252, .85, { mood: 'sad' }) + A.mouse(155, 252, 1.05, { mood: 'sad' }), "친구 눈높이") },
      { tone: ["sad", "slow"],
        text: ["[Z는] 친구들 얼굴을 보았어요.", "배고프고 심심한 얼굴이었어요.", "[Z의] 귀가 축 처졌어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(400, 252, 1.15) + A.giraffe(250, 252, 1, { flip: true, kneel: true, mood: 'sad' }) + A.bunny(100, 252, .85, { mood: 'sad' }) + A.mouse(155, 252, 1.05, { mood: 'sad' }), "친구들 얼굴") },
      { tone: ["warm"], sfx: ["pop"], act: "롱롱이는 뭐라고 했을까요? \"낮게 낮게, 다 같이!\"",
        text: ["[Z는] 긴 목을 쭉 뻗어 사과를 땄어요. 풍선과 케이크도 내려놓았어요.", "<q data-s=\"Z\">미안해. 낮게 낮게, 다 같이!</q>"],
        art: A => A.wrap(A.meadow() + A.fruitTree(330, 252, 1.15) + A.giraffe(240, 252, 1, { mood: 'joy' }) + A.balloons(30, 252, 50) + A.cake(200, 250, .8) + `<circle cx="150" cy="248" r="7" fill="#ff5c5c"/><circle cx="164" cy="250" r="7" fill="#ffa94d"/>` + A.bunny(80, 252, .85, { mood: 'joy' }) + A.mouse(120, 252, 1.05, { mood: 'joy' }), "낮게 낮게 (바뀐 후렴)") },
      { tone: ["joyful"], sfx: ["pull"],
        text: ["<q data-s=\"J\">[Z야], 우리도 높은 데서 보고 싶어!</q>", "[Z는] 목을 미끄럼틀처럼 낮췄어요.", "영차영차, 친구들이 머리 위까지 올라갔어요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.giraffe(300, 252, 1, { flip: true, kneel: true, mood: 'joy' }) + A.mouse(254, 140, .8, { mood: 'joy' }) + A.bunny(160, 252, .9, { mood: 'joy' }), "긴 목 미끄럼틀 (단서 회수)") },
      { tone: ["joyful"], sfx: ["whee"], act: "다 같이 \"슈웅!\" 미끄럼 타요!",
        text: ["<q data-s=\"T\">와, 높은 데서 보니 숲이 다 보여!</q>", "친구들이 신나게 미끄럼을 탔어요. 슈웅!", "[Z는] 간질간질 웃음이 났어요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.giraffe(300, 252, 1, { flip: true, kneel: true, mood: 'joy' }) + A.bunny(256, 148, .6, { mood: 'joy' }) + A.mouse(330, 196, .8, { flip: true, mood: 'joy' }) + `<path d="M290,170 q20,10 40,34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="6 8"/>`, "슈웅") },
      { tone: ["warm"], sfx: ["blow", "clap"],
        text: ["셋은 둥글게 앉아 촛불을 켰어요.", "<q data-s=\"Z\">낮게 낮게, 다 같이!</q>", "후— 촛불을 끄자, 모두 박수를 쳤어요."],
        art: A => A.wrap(A.sunset() + A.bunting() + A.cake(210, 248, 1.2) + A.giraffe(330, 252, 1, { flip: true, kneel: true, mood: 'joy' }) + A.bunny(90, 252, .85, { mood: 'joy' }) + A.mouse(150, 252, 1.05, { mood: 'joy' }), "촛불") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>아무것도 닿지 않을 때 친구들은 어떤 마음이었을까요?</li><li>[Z는] 무릎을 꿇고 무엇을 알게 되었나요?</li><li>동생이나 친구의 눈높이에서 도와준 적이 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.balloons(80, 252, 60) + A.giraffe(260, 252, 1, { flip: true, kneel: true, mood: 'joy' }) + A.bunny(130, 252, .85, { mood: 'joy' }) + A.mouse(185, 252, 1.05, { mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'stream', title: '꼼지와 퐁당이의 무지개 물길', theme: '우정', minutes: '6분',
    cast: [{ k: "K", base: "꼼지", kind: "두더지", icon: "🐾", who: "아이를 추천해요" }, { k: "B", base: "퐁당", kind: "수달", icon: "🦦", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.brook() + A.channel(true) + A.pool(178, 276) + A.smallRainbow(150, 112) + A.mole(170, 262, 1.1, { mood: 'joy' }) + A.otter(260, 262, 1.05, { flip: true, mood: 'joy' }), "꼼지와 퐁당이의 무지개 물길"),
    pages: [
      { text: ["<h2>[K와] [B의] 무지개 물길</h2>", "<p class=\"by\">네 거랑 내 거랑, 같이 하자!</p>"], art: A => A.wrap(A.meadow() + A.brook() + A.channel(true) + A.pool(178, 276) + A.smallRainbow(150, 112) + A.mole(170, 262, 1.1, { mood: 'joy' }) + A.otter(260, 262, 1.05, { flip: true, mood: 'joy' }), "꼼지와 퐁당이의 무지개 물길") },
      { tone: ["bright"], sfx: ["dig-dirt"], act: "꼼지처럼 두 손으로 사각사각 파 볼까요?",
        text: ["언덕 아래 땅속에 두더지 [K가] 살아요.", "[K는] 땅 파기 대장이에요.", "사각사각, 쏙! 굴을 파면 신이 나지요."],
        art: A => A.wrap(A.meadow() + A.mound(220, 252, 1.3) + A.mole(220, 236, 1.2, { mood: 'joy', dig: true }) + `<g fill="#9a6a3f"><circle cx="170" cy="200" r="4"/><circle cx="270" cy="196" r="3"/><circle cx="258" cy="180" r="3"/></g>`, "땅 파기 대장") },
      { tone: ["bright"], sfx: ["splash"],
        text: ["언덕 너머 냇가에는 수달 [B가] 살아요.", "[B는] 헤엄 대장이에요. 첨벙첨벙, 퐁당!", "둘은 둘도 없는 단짝이었어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.otter(380, 268, 1.1, { flip: true, mood: 'joy', wave: true }) + A.splash(330, 250), "헤엄 대장") },
      { tone: ["playful"], act: "다 같이 말해요: \"내 거 하자, 내 거!\"",
        text: ["그런데 둘은 놀 때마다 말했어요.", "<q data-s=\"K\">내 거 하자, 내 거! 굴 파기!</q>", "<q data-s=\"B\">아니야, 내 거 하자, 내 거! 헤엄치기!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(110, 252) + A.mole(110, 252, 1.1, { mood: 'pout' }) + A.otter(360, 258, 1.05, { flip: true, mood: 'pout' }), "내 거 하자 (후렴)") },
      { tone: ["sad"], sfx: ["heavy-steps"],
        text: ["어느 날, 둘은 크게 다퉜어요.", "<q data-s=\"K\">내 거 하자, 내 거!</q>", "<q data-s=\"B\">싫어! 내 거 하자, 내 거!</q>", "둘은 쿵쿵, 각자 집으로 돌아가 버렸어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(40, 252) + A.mole(100, 252, 1.05, { flip: true, mood: 'pout' }) + A.otter(400, 262, 1, { mood: 'pout' }), "다툼") },
      { tone: ["sad", "slow"], sfx: ["dig-dirt"],
        text: ["[K는] 혼자 굴을 팠어요. 사각사각…", "그런데 하나도 재미없었어요.", "\"[K야], 대단하다!\" 말해 줄 친구가 없었거든요."],
        art: A => A.wrap(A.tunnel() + A.mole(220, 262, 1.15, { mood: 'sad' }), "혼자 굴 파기") },
      { tone: ["sad", "slow"], sfx: ["splash"], act: "앞쪽이랑 무엇이 똑같을까요?",
        text: ["[B도] 혼자 헤엄쳤어요. 첨벙첨벙…", "그런데 하나도 재미없었어요.", "\"[B야], 멋지다!\" 말해 줄 친구가 없었거든요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.otter(390, 268, 1.05, { flip: true, mood: 'sad' }), "혼자 헤엄치기") },
      { tone: ["calm"], sfx: ["plop"],
        text: ["다음 날 아침, [K는] 언덕 위에서 냇가를 내려다보았어요.", "[B가] 혼자 돌멩이를 던지고 있었어요. 퐁당, 퐁당.", "<q data-s=\"K\">[B도] 심심한가 봐…</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + `<path d="M-110,236 Q-20,120 120,130 Q220,140 250,236 Z" fill="#86c35a"/>` + A.mole(110, 140, .8, { mood: 'happy' }) + A.otter(360, 262, 1, { flip: true, mood: 'sad' }) + A.rings(420, 262), "언덕 위에서") },
      { tone: ["warm"],
        text: ["[K는] 꼼지락꼼지락 냇가로 내려갔어요.", "<q data-s=\"K\">[B야], 어제는 미안해. 오늘은 네 거 하자!</q>", "[B의] 눈이 동그래졌어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.mole(170, 258, 1.1, { mood: 'shy' }) + A.otter(330, 262, 1.05, { flip: true, mood: 'joy' }), "먼저 다가가기 (선택)") },
      { tone: ["playful"], sfx: ["splash", "sneeze"], act: "다 같이 \"에취!\" 해 볼까요?",
        text: ["발끝을 담갔더니, 앗, 차가워!", "무릎까지 들어갔더니, 앗, 깊어!", "고개를 숙였더니, 에취! 코에 물이 들어갔어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.mole(270, 256, 1.05, { mood: 'cry' }) + A.splash(310, 228) + A.otter(400, 266, 1, { flip: true, mood: 'joy' }), "세 번 첨벙 (세 번 실패)") },
      { tone: ["joyful"], sfx: ["dig-dirt", "splash"], act: "물이 어디로 흘러갈까요?",
        text: ["<q data-s=\"K\">좋은 생각! 내가 땅을 파고, 네가 물을 데려오면 어때?</q>", "[K는] 사각사각 물길을 팠어요.", "[B는] 첨벙첨벙 물을 끌어왔어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.channel() + A.mole(170, 262, 1.05, { mood: 'joy', dig: true }) + A.otter(330, 266, 1, { flip: true, mood: 'joy', wave: true }) + A.splash(300, 248), "좋은 생각 (단서 회수)") },
      { tone: ["joyful"], sfx: ["river-rush"],
        text: ["콸콸콸! 냇물이 물길을 따라 언덕 아래로 흘렀어요.", "[K에게] 딱 맞는 얕은 물놀이터가 생겼지요.", "<q data-s=\"K\">여기선 하나도 안 무서워!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.channel(true) + A.pool(178, 276) + A.mole(178, 272, .95, { mood: 'joy' }) + A.otter(330, 266, 1, { flip: true, mood: 'joy' }), "얕은 웅덩이 (단서 회수)") },
      { tone: ["joyful"], sfx: ["sparkle"],
        text: ["해님이 물보라를 비추자, 물길 위에 작은 무지개가 떴어요.", "<q data-s=\"B\">와, 무지개 물길이다!</q>", "둘은 사각사각, 첨벙첨벙 해가 질 때까지 놀았어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.channel(true) + A.pool(178, 276) + A.smallRainbow(150, 112) + A.splash(220, 236) + A.mole(170, 272, .95, { mood: 'joy' }) + A.otter(300, 262, 1, { flip: true, mood: 'joy', wave: true }), "무지개 물길") },
      { tone: ["warm", "slow"], act: "이번엔 뭐라고 약속했을까요? \"네 거랑 내 거랑, 같이 하자!\"",
        text: ["해 질 녘, 둘은 나란히 앉아 약속했어요.", "<q data-s=\"K\">네 거랑 내 거랑, 같이 하자!</q>", "<q data-s=\"B\">네 거랑 내 거랑, 같이 하자!</q>"],
        art: A => A.wrap(A.sunset() + A.brook() + A.channel(true) + A.pool(178, 276) + A.mole(180, 258, 1, { mood: 'joy' }) + A.otter(245, 258, 1, { flip: true, mood: 'joy' }), "바뀐 후렴") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>혼자 놀 때 [K와] [B는] 어떤 마음이었을까요?</li><li>[K는] 왜 먼저 \"오늘은 네 거 하자!\"라고 했을까요?</li><li>친구와 하고 싶은 게 다를 때, 어떻게 같이 놀 수 있을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.brook() + A.channel(true) + A.pool(178, 276) + A.smallRainbow(150, 112) + A.mole(170, 262, 1.1, { mood: 'joy' }) + A.otter(260, 262, 1.05, { flip: true, mood: 'joy' }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'swing', title: '뒤뚱이의 하늘 그네', theme: '차례 지키기', minutes: '6분',
    cast: [{ k: "O", base: "뒤뚱", kind: "아기 오리", icon: "🐥", who: "아이를 추천해요" }, { k: "J", base: "찍찍", kind: "생쥐", icon: "🐭", who: "가족 누구나" }, { k: "K", base: "느릿", kind: "아기 거북", icon: "🐢", who: "아빠나 할아버지를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.swing(220, -18, A.duck(0, 0, .85, { mood: 'joy' })) + A.mouse(90, 252, 1, { mood: 'joy' }) + A.kid(370, 254, 0.7, { mood: 'joy', flip: true }), "뒤뚱이의 하늘 그네"),
    pages: [
      { text: ["<h2>[O의] 하늘 그네</h2>", "<p class=\"by\">하나부터 열까지, 다음은 네 차례!</p>"], art: A => A.wrap(A.meadow() + A.swing(220, -18, A.duck(0, 0, .85, { mood: 'joy' })) + A.mouse(90, 252, 1, { mood: 'joy' }) + A.kid(370, 254, 0.7, { mood: 'joy', flip: true }), "뒤뚱이의 하늘 그네") },
      { tone: ["bright"], sfx: ["creak"],
        text: ["숲속 놀이터에 새 그네가 생겼어요.", "삐걱삐걱, 하늘색 그네가 바람에 흔들렸어요.", "친구들은 신이 나서 줄을 섰지요."],
        art: A => A.wrap(A.meadow() + A.swing(250, 0) + A.duck(120, 252, 0.95, { mood: 'joy' }) + A.mouse(60, 252, 0.95, { mood: 'joy' }) + A.kid(10, 254, 0.7, { mood: 'happy' }), "새 그네") },
      { tone: ["calm"],
        text: ["맨 앞은 [O*였]어요.", "<q data-s=\"K\">그네는 누가 밀어 줘야 하늘까지 가.</q>", "[K*가] 느릿느릿 말했어요."],
        art: A => A.wrap(A.meadow() + A.swing(330, 0) + A.duck(220, 252, 1, { mood: 'happy' }) + A.mouse(130, 252, 1, { mood: 'happy' }) + A.kid(50, 254, 0.75, { mood: 'happy' }), "하늘까지 (단서)") },
      { tone: ["playful"], sfx: ["whee"], act: "다 같이 말해요: \"나 먼저! 조금만 더!\"",
        text: ["[O는] 그네에 폴짝 올라탔어요. 휘익!", "<q data-s=\"O\">나 먼저! 조금만 더!</q>"],
        art: A => A.wrap(A.meadow() + A.swing(220, -26, A.duck(0, 0, .85, { mood: 'joy' })), "나 먼저") },
      { tone: ["playful"],
        text: ["<q data-s=\"J\">[O야], 이제 내 차례야?</q>", "<q data-s=\"O\">나 먼저! 조금만 더!</q>", "[J는] 발을 동동 굴렀어요."],
        art: A => A.wrap(A.meadow() + A.swing(220, 22, A.duck(0, 0, .85, { mood: 'joy' })) + A.mouse(380, 252, 1.05, { mood: 'pout', flip: true }), "찍찍이의 차례?") },
      { tone: ["calm", "slow"], act: "뒤뚱이는 이번엔 뭐라고 했을까요?",
        text: ["[K는] 꾹 참고 기다렸어요.", "해님이 하늘 가운데로 올라갔어요.", "<q data-s=\"O\">나 먼저! 조금만 더!</q>"],
        art: A => A.wrap(A.meadow() + A.sun(380, 70) + A.swing(200, -20, A.duck(0, 0, .85, { mood: 'joy' })) + A.kid(380, 254, 0.8, { mood: 'sad', flip: true }), "느릿이의 기다림") },
      { tone: ["sad", "slow"], sfx: ["step"],
        text: ["<q data-s=\"J\">우리 딴 데서 놀자.</q>", "둘은 터벅터벅 모래밭으로 가 버렸어요.", "놀이터에 [O] 혼자 남았어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(-30) + A.swing(320, 6, A.duck(0, 0, .85, { mood: 'shy' })) + A.mouse(-10, 246, 0.85, { mood: 'sad' }) + A.kid(60, 248, 0.65, { mood: 'sad' }), "떠난 친구들") },
      { tone: ["sad"], sfx: ["creak"], act: "뒤뚱이처럼 발을 굴러 볼까요? 하나, 둘, 셋!",
        text: ["발을 한 번 굴렀어요. 조금 올라갔어요.", "두 번 굴렀어요. 또 조금.", "세 번 굴렀어요. 끼익… 그네가 멈춰 버렸어요."],
        art: A => A.wrap(A.meadow() + A.swing(220, 4, A.duck(0, 0, .85, { mood: 'sad' })), "혼자 그네 (세 번 실패)") },
      { tone: ["sad", "slow"],
        text: ["[O는] 그네에 앉아 모래밭을 바라보았어요.", "[K의] 말이 생각났어요.", "<q data-s=\"O\">기다리는 건… 이렇게 심심한 거구나.</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(-30) + A.swing(320, 0, A.duck(0, 0, .85, { mood: 'sad' })) + A.mouse(-10, 246, 0.85, { mood: 'happy' }) + A.kid(60, 248, 0.65, { mood: 'happy' }), "알게 된 마음") },
      { tone: ["warm"], sfx: ["step"],
        text: ["[O는] 뒤뚱뒤뚱 모래밭으로 갔어요.", "<q data-s=\"O\">아까는 미안해. 이번엔 너희 차례야!</q>", "<q data-s=\"J\">그런데… 누가 먼저 타지?</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(-30) + A.swing(380, 0) + A.mouse(-10, 246, 0.85, { mood: 'happy' }) + A.kid(60, 248, 0.65, { mood: 'happy' }) + A.duck(200, 252, 1, { mood: 'shy', flip: true }), "먼저 다가가기 (선택)") },
      { tone: ["joyful"], sfx: ["clap"],
        text: ["<q data-s=\"O\">좋은 생각! 열까지 세면 바꾸자.</q>", "<q data-s=\"O\">타는 친구는 하늘로, 기다리는 친구는 밀어 주기!</q>", "[J와] [K가] 손뼉을 짝짝 쳤어요."],
        art: A => A.wrap(A.meadow() + A.swing(300, 0) + A.duck(110, 252, 1, { mood: 'joy' }) + A.mouse(200, 252, 1, { mood: 'joy' }) + A.kid(400, 254, 0.75, { mood: 'joy', flip: true }) + A.sparkles(160, 170), "열까지 세기 (해결)") },
      { tone: ["joyful"], sfx: ["pull"], act: "다 같이 열까지 세어요!",
        text: ["[J가] 그네에 앉았어요. [O와] [K가] 영차, 밀었어요.", "모두 함께 셌어요. 하나, 둘, 셋… 열!"],
        art: A => A.wrap(A.meadow() + A.swing(220, -22, A.mouse(0, 0, .9, { mood: 'joy' })) + A.duck(130, 252, 0.95, { mood: 'joy' }) + A.kid(340, 254, 0.72, { mood: 'joy', flip: true }), "다 같이 세기") },
      { tone: ["joyful"], sfx: ["whee"],
        text: ["마지막은 [O] 차례. 친구들이 힘껏 밀어 주었어요.", "휘이익! 그네가 구름까지 닿을 것 같았어요.", "<q data-s=\"O\">와, 정말 하늘까지 간다!</q>"],
        art: A => A.wrap(A.meadow() + A.swing(200, -48, A.duck(0, 0, .85, { mood: 'joy' })) + A.mouse(300, 252, 1, { mood: 'joy', flip: true }) + A.kid(380, 254, 0.7, { mood: 'joy', flip: true }) + `<g opacity=".9"><ellipse cx="60" cy="115" rx="40" ry="14" fill="#fff"/><ellipse cx="86" cy="108" rx="26" ry="12" fill="#fff"/></g>`, "하늘까지 (단서 회수)") },
      { tone: ["warm"], act: "이번엔 뭐라고 했을까요? \"하나부터 열까지, 다음은 네 차례!\"",
        text: ["해 질 녘까지 셋은 번갈아 그네를 탔어요.", "<q data-s=\"O\">하나부터 열까지, 다음은 네 차례!</q>", "밀어 주는 것도, 기다리는 것도 이제 신났어요."],
        art: A => A.wrap(A.sunset() + A.swing(250, 18, A.kid(0, 0, .55, { mood: 'joy' })) + A.duck(100, 252, 0.95, { mood: 'joy' }) + A.mouse(170, 252, 0.95, { mood: 'joy' }), "바뀐 후렴") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>줄을 서서 기다릴 때 [J와] [K는] 어떤 마음이었을까요?</li><li>[O는] 왜 혼자 탈 때 그네가 높이 올라가지 않았을까요?</li><li>놀이터에서 차례를 기다릴 때, 기다리는 동안 무엇을 할 수 있을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.swing(230, 0) + A.duck(110, 252, 1, { mood: 'joy' }) + A.mouse(330, 252, 1, { mood: 'joy', flip: true }) + A.kid(410, 254, 0.72, { mood: 'joy', flip: true }), '함께 웃는 친구들') }
    ]
  },
  {
    id: 'spiky', title: '뾰족이의 후— 바람', theme: '마음 다스리기', minutes: '6분',
    cast: [{ k: "P", base: "뾰족", kind: "아기 고슴도치", icon: "🦔", who: "아이를 추천해요" }, { k: "T", base: "깡총", kind: "아기 토끼", icon: "🐰", who: "가족 누구나" }, { k: "E", base: "엄마", kind: "고슴도치", full: "엄마 고슴도치", icon: "🦔", who: "엄마나 아빠를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.cups(205, 252, 6) + A.hedgehog(120, 252, 1.1, { mood: 'joy' }) + A.bunny(300, 252, 1, { k: 'T', mood: 'joy', flip: true }), "뾰족이의 후— 바람"),
    pages: [
      { text: ["<h2>[P의] 후— 바람</h2>", "<p class=\"by\">화가 나면 후— 하고 세 번, 말랑말랑!</p>"], art: A => A.wrap(A.meadow() + A.cups(205, 252, 6) + A.hedgehog(120, 252, 1.1, { mood: 'joy' }) + A.bunny(300, 252, 1, { k: 'T', mood: 'joy', flip: true }), "뾰족이의 후— 바람") },
      { tone: ["bright"],
        text: ["[P*는] 꼭 안아 주는 걸 제일 좋아해요.", "오늘은 [T와] 도토리 컵으로 탑을 쌓았어요.", "하나, 둘, 셋… 하늘까지 닿을 것 같았지요."],
        art: A => A.wrap(A.meadow() + A.bush(380, 236) + A.cups(210, 252, 5) + A.hedgehog(120, 252, 1, { mood: 'joy' }) + A.bunny(300, 252, 0.95, { k: 'T', mood: 'happy', flip: true }), "꼭 안기를 좋아하는 뾰족이") },
      { tone: ["calm"], sfx: ["blow"],
        text: ["<q data-s=\"E\">[P야], 가시가 쭈뼛 서면 후— 하고 불어 보렴.</q>", "<q data-s=\"E\">바람이 가시를 살살 눕혀 준단다.</q>", "하지만 [P는] 탑 쌓기에 바빠 잘 듣지 못했어요."],
        art: A => A.wrap(A.meadow() + A.cups(345, 252, 4) + A.hedgehog(60, 252, 1.4, { k: 'E', apron: true, mood: 'happy' }) + A.breath(132, 197) + A.hedgehog(270, 252, 0.95, { mood: 'happy' }), "엄마의 비밀 (단서)") },
      { tone: ["tense"], sfx: ["crash"], act: "다 같이 말해요: \"뾰족뾰족, 화가 나!\"",
        text: ["그때 [T가] 깡충 뛰다가 탑을 툭 건드렸어요.", "와르르! 도토리 컵이 다 무너졌어요.", "[P의] 가시가 쭈뼛 섰어요.", "<q data-s=\"P\">뾰족뾰족, 화가 나!</q>"],
        art: A => A.wrap(A.meadow() + A.cups(225, 252, 6, { fallen: true }) + A.hedgehog(105, 252, 1.05, { spiky: true, mood: 'pout' }) + A.bunny(345, 252, 0.95, { k: 'T', mood: 'shy', flip: true }), "와르르") },
      { tone: ["tense"],
        text: ["<q data-s=\"T\">미안해, [P야]. 꼭 안아 줄게.</q>", "[T가] 다가와 꼭 안았어요. 그런데…", "<q data-s=\"T\">아야! 가시가 따가워!</q>", "<q data-s=\"P\">뾰족뾰족, 화가 나!</q>"],
        art: A => A.wrap(A.meadow() + A.hedgehog(165, 252, 1.05, { spiky: true, mood: 'pout' }) + A.bunny(262, 252, 0.95, { k: 'T', mood: 'cry', flip: true }) + A.ouch(228, 168), "아야! (따가운 포옹)") },
      { tone: ["sad", "slow"], sfx: ["thud"],
        text: ["[P는] 발을 쿵쿵 굴렀어요.", "<q data-s=\"P\">뾰족뾰족, 화가 나! 저리 가!</q>", "[T는] 귀를 축 늘어뜨리고 가 버렸어요."],
        art: A => A.wrap(A.meadow() + A.cups(250, 252, 6, { fallen: true }) + A.hedgehog(120, 252, 1.05, { spiky: true, mood: 'pout' }) + A.bunny(455, 252, 0.85, { k: 'T', mood: 'sad', ears: -70 }), "멀어진 친구") },
      { tone: ["sad", "slow"], act: "뾰족이 마음은 지금 어떨까요?",
        text: ["이제 [P] 혼자예요.", "가시는 여전히 쭈뼛쭈뼛 서 있었어요.", "안아 줄 친구도, 안길 친구도 없었어요."],
        art: A => A.wrap(A.meadow() + A.cups(270, 252, 6, { fallen: true }) + A.hedgehog(170, 252, 1, { spiky: true, mood: 'sad' }), "혼자 남은 뾰족이") },
      { tone: ["puzzled"], sfx: ["rustle"],
        text: ["가시를 꾹 눌러 봤어요. 아야!", "데굴데굴 굴러 봤어요. 낙엽만 잔뜩 붙었어요.", "으아아! 소리쳤더니 가시가 더 섰어요."],
        art: A => A.wrap(A.meadow() + A.leaves() + A.hedgehog(200, 252, 1.1, { spiky: true, mood: 'cry', leaves: true }) + A.ouch(150, 170), "가시 눕히기 (세 번 실패)") },
      { tone: ["calm", "slow"], sfx: ["blow"], act: "다 같이 코로 크게 들이마시고, 후— 하고 불어 봐요!",
        text: ["그때 [E의] 말이 생각났어요.", "<q data-s=\"P\">후— 하고 불어 볼까?</q>", "[P는] 코로 숨을 크게 들이마셨어요. 그리고 후—."],
        art: A => A.wrap(A.meadow() + A.hedgehog(180, 252, 1.1, { spiky: 0.6, mood: 'shy' }) + A.breath(232, 214), "엄마 말 떠올리기") },
      { tone: ["warm", "slow"], sfx: ["blow"], act: "하나, 둘, 셋 세면서 같이 후— 불어요.",
        text: ["후— 둘. 가시가 스르르 누워요.", "후— 셋. 마음이 말랑말랑해졌어요.", "<q data-s=\"P\">[T도] 일부러 그런 게 아니었어.</q>"],
        art: A => A.wrap(A.meadow() + A.hedgehog(190, 252, 1.15, { spiky: 0, mood: 'joy' }) + A.breath(244, 212) + A.sparkles(300, 150), "말랑말랑 (마음 알기)") },
      { tone: ["warm"], sfx: ["step"],
        text: ["[P는] 총총총 [T에게] 갔어요.", "<q data-s=\"P\">소리쳐서 미안해. 화가 나서 가시가 섰었어.</q>", "<q data-s=\"T\">나도 탑을 무너뜨려서 미안해.</q>"],
        art: A => A.wrap(A.meadow() + A.bush(420, 238) + A.hedgehog(220, 252, 1, { mood: 'shy' }) + A.bunny(330, 252, 0.95, { k: 'T', mood: 'shy', flip: true }), "먼저 사과하기 (해결)") },
      { tone: ["tense"], sfx: ["blow"], act: "뾰족이는 이번엔 어떻게 할까요?",
        text: ["둘은 더 높은 탑을 쌓기 시작했지요.", "그런데 탑이 또 흔들흔들! 가시가 쭈뼛했어요.", "[P는] 이번엔 혼자 후— 후— 후— 불었어요."],
        art: A => A.wrap(A.meadow() + A.cups(220, 252, 8, { wobble: true }) + A.hedgehog(100, 252, 1, { spiky: 0.45, mood: 'shy' }) + A.breath(150, 214) + A.bunny(330, 252, 0.95, { k: 'T', mood: 'shy', flip: true }), "또 흔들흔들 (스스로 다스리기)") },
      { tone: ["joyful"], sfx: ["sparkle"],
        text: ["가시가 살살 누웠어요. 탑도 무너지지 않았어요.", "<q data-s=\"T\">와, 꼭 안아도 하나도 안 따가워!</q>", "둘은 오래오래 꼭 안았답니다."],
        art: A => A.wrap(A.meadow() + A.cups(340, 252, 8) + A.hedgehog(175, 252, 1.05, { mood: 'joy' }) + A.bunny(222, 252, 0.95, { k: 'T', mood: 'joy', flip: true }) + A.sparkles(205, 150), "따갑지 않은 포옹 (단서 회수)") },
      { tone: ["warm"], act: "다 같이 말해요: \"화가 나면 후— 하고 세 번, 말랑말랑!\"",
        text: ["그날 밤, [P는] [E에게] 살짝 말했어요.", "<q data-s=\"P\">화가 나면 후— 하고 세 번, 말랑말랑!</q>", "<q data-s=\"E\">우리 [P], 마음 바람을 찾았구나.</q>"],
        art: A => A.wrap(A.room() + A.bed(160, 250, 120) + A.hedgehog(150, 246, 0.9, { mood: 'joy' }) + A.hedgehog(285, 252, 1.4, { k: 'E', apron: true, mood: 'happy', flip: true }), "바뀐 후렴") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>탑이 와르르 무너졌을 때 [P는] 어떤 마음이었을까요?</li><li>[P의] 가시는 어떻게 해서 다시 누웠을까요?</li><li>화가 날 때 우리는 어떻게 마음을 말랑하게 만들 수 있을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.cups(205, 252, 8) + A.hedgehog(115, 252, 1, { mood: 'joy' }) + A.bunny(300, 252, 0.95, { k: 'T', mood: 'joy', flip: true }) + A.hedgehog(400, 252, 1.3, { k: 'E', apron: true, mood: 'joy', flip: true }), "함께 쌓은 높은 탑") }
    ]
  },
  {
    id: 'slide', title: '미끌이의 얼음 미끄럼', theme: '다시 도전', minutes: '6분',
    cast: [{ k: "M", base: "미끌", kind: "아기 펭귄", icon: "🐧", who: "아이를 추천해요" }, { k: "T", base: "통통", kind: "아기 물범", icon: "🦭", who: "가족 누구나" }, { k: "H", base: "할아버지", kind: "펭귄", full: "펭귄 할아버지", icon: "🐧", who: "아빠나 할아버지를 추천해요" }],
    cover: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.penguin(210, 199.5, 1, { pose: 'slide', mood: 'joy' }) + A.seal(440, 238, 0.85, { flip: true, clap: true, mood: 'joy' }) + A.penguin(-40, 153.7, 0.9, { old: true, mood: 'happy' }), "미끌이의 얼음 미끄럼"),
    pages: [
      { text: ["<h2>[M의] 얼음 미끄럼</h2>", "<p class=\"by\">꽈당! 그래도 한 번 더!</p>"], art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.penguin(210, 199.5, 1, { pose: 'slide', mood: 'joy' }) + A.seal(440, 238, 0.85, { flip: true, clap: true, mood: 'joy' }) + A.penguin(-40, 153.7, 0.9, { old: true, mood: 'happy' }), "미끌이의 얼음 미끄럼") },
      { tone: ["bright"], sfx: ["whee"],
        text: ["하얀 얼음 마을에 미끄럼 언덕이 있었어요.", "쭈우욱! 펭귄들이 배로 미끄럼을 탔어요.", "[M*는] 언덕 위에서 침을 꼴깍 삼켰어요."],
        art: A => A.wrap(A.icy() + A.penguin(150, 188.5, 0.75, { old: true, plain: true, pose: 'slide', mood: 'joy', k: 'Z' }) + A.penguin(330, 221.5, 0.7, { old: true, plain: true, pose: 'slide', mood: 'joy', k: 'Z' }) + A.penguin(-20, 157.3, 0.95, { mood: 'happy' }), "얼음 언덕") },
      { tone: ["calm"],
        text: ["<q data-s=\"H\">넘어져도 괜찮단다.</q>", "<q data-s=\"H\">넘어질 때마다 엉덩이 자국이 조금씩 앞으로 간단다.</q>", "[M는] 고개를 갸웃했어요."],
        art: A => A.wrap(A.icy() + A.penguin(380, 238, 1.1, { old: true, mood: 'happy', flip: true }) + A.penguin(270, 210.5, 0.95, { mood: 'happy' }), "할아버지의 말 (단서)") },
      { tone: ["playful"], sfx: ["thud"],
        text: ["[M는] 날개를 파닥파닥 흔들며 미끄러졌어요.", "엉덩이 자국이 얼음에 콩 찍혔어요.", "<q data-s=\"M\">꽈당! 역시 나는 못 해.</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.penguin(62, 172.4, 1, { pose: 'sit', mood: 'sad', dizzy: true }), "첫 번째 꽈당") },
      { tone: ["playful"], sfx: ["slip"], act: "미끌이는 뭐라고 했을까요? 같이 말해 봐요.",
        text: ["<q data-s=\"T\">나도 처음엔 백 번 넘어졌어!</q>", "이번엔 고개를 번쩍 들고 미끄러졌어요.", "빙그르르, 엉덩방아!", "<q data-s=\"M\">꽈당! 역시 나는 못 해.</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.penguin(172, 192.5, 1, { pose: 'sit', mood: 'cry', dizzy: true }) + A.seal(430, 238, 0.85, { flip: true, clap: true, mood: 'joy' }), "두 번째 꽈당") },
      { tone: ["sad", "slow"], sfx: ["thud"],
        text: ["세 번째도 미끄러지다가 데굴데굴 굴렀어요.", "<q data-s=\"M\">꽈당! 역시 나는 못 해.</q>", "[M는] 눈덩이 뒤에 숨어 버렸어요."],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.bumMark(270) + A.penguin(392, 238, 0.9, { mood: 'sad', flip: true }) + A.snowball(362, 240, 34), "세 번째 꽈당, 그만할래") },
      { tone: ["puzzled"],
        text: ["[M는] 눈덩이 뒤에서 언덕을 내려다보았어요.", "얼음 위에 엉덩이 자국이 세 개 있었어요.", "<q data-s=\"M\">어? 자국이 점점 멀어지네?</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.bumMark(270) + A.snowball(372, 240, 34) + A.penguin(420, 238, 0.95, { mood: 'happy', flip: true }), "엉덩이 자국") },
      { tone: ["warm"], sfx: ["pebble"], act: "자국을 같이 세어 봐요. 하나, 둘, 셋!",
        text: ["첫 번째 자국은 여기. 두 번째는 저기.", "세 번째는 훨씬 더 멀리!", "<q data-s=\"M\">[H의] 말이 맞았어. 나, 조금씩 가고 있었구나!</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40, 1) + A.bumMark(150, 2) + A.bumMark(270, 3) + A.penguin(400, 238, 1, { pose: 'flap', mood: 'joy', flip: true }) + A.sparkles(330, 120), "자국 세기 (단서 회수)") },
      { tone: ["calm"],
        text: ["[M는] 넘어질 때를 하나씩 떠올렸어요.", "<q data-s=\"M\">파닥파닥하면 비틀, 고개를 들면 빙그르르.</q>", "<q data-s=\"M\">그럼 날개는 착, 몸은 앞으로!</q>"],
        art: A => A.wrap(A.icy() + A.penguin(240, 205.0, 1.05, { mood: 'happy' }) + A.thought(330, 120, "" + A.penguin(300, 145, 0.42, { pose: 'flap', mood: 'sad', k: 'Z' }) + A.penguin(360, 145, 0.42, { mood: 'cry', dizzy: true, k: 'Z' })), "왜 넘어졌을까 (스스로 알아내기)") },
      { tone: ["tense", "slow"], act: "미끌이처럼 팔을 몸에 착 붙이고, 몸을 앞으로 기울여 봐요!",
        text: ["[M는] 다시 언덕 꼭대기에 섰어요.", "날개를 몸에 착 붙이고 배를 쭉 내밀었어요.", "<q data-s=\"M\">넘어져도 괜찮아. 한 번만 더!</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.bumMark(270) + A.penguin(-20, 157.3, 1, { pose: 'lean', mood: 'happy' }), "한 번 더 (준비)") },
      { tone: ["joyful"], sfx: ["whee"],
        text: ["쭈우우우욱!", "자국 세 개를 지나 멀리멀리 미끄러졌어요.", "<q data-s=\"M\">내가 했어! 끝까지 탔어!</q>"],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.bumMark(270) + A.penguin(340, 223.3, 1, { pose: 'slide', mood: 'joy' }) + A.sparkles(260, 140), "쭈우우욱!") },
      { tone: ["warm"], sfx: ["clap"],
        text: ["[T가] 앞발로 짝짝 손뼉을 쳤어요.", "<q data-s=\"H\">봐라, 넘어질 때마다 앞으로 갔지?</q>", "[M는] 배시시 웃었어요."],
        art: A => A.wrap(A.icy() + A.bumMark(40) + A.bumMark(150) + A.bumMark(270) + A.penguin(250, 206.8, 1.05, { old: true, mood: 'joy' }) + A.penguin(360, 227.0, 0.95, { mood: 'shy', flip: true }) + A.seal(440, 238, 0.85, { flip: true, clap: true, mood: 'joy' }), "할아버지의 웃음 (단서 회수)") },
      { tone: ["playful"], sfx: ["thud"],
        text: ["이번엔 [H가] 미끄럼을 탔어요. 꽈당!", "<q data-s=\"H\">에구구, 이 할아버지는 못 하겠구나.</q>", "<q data-s=\"M\">꽈당! 그래도 한 번 더!</q>"],
        art: A => A.wrap(A.icy() + A.penguin(190, 197.8, 1.05, { old: true, pose: 'sit', mood: 'cry', dizzy: true }) + A.penguin(330, 221.5, 1, { pose: 'flap', mood: 'joy', flip: true }), "할아버지도 꽈당") },
      { tone: ["joyful"], sfx: ["laugh"], act: "다 같이 외쳐요: \"꽈당! 그래도 한 번 더!\"",
        text: ["해가 질 때까지 모두 미끄럼을 탔어요.", "넘어지면 웃으며 함께 외쳤지요.", "<q data-s=\"M\">꽈당! 그래도 한 번 더!</q>"],
        art: A => A.wrap(A.icy({ sunset: true }) + A.penguin(40, 168.3, 0.9, { pose: 'slide', mood: 'joy' }) + A.penguin(220, 201.3, 1, { old: true, pose: 'slide', mood: 'joy' }) + A.seal(440, 238, 0.85, { flip: true, mood: 'joy' }), "바뀐 후렴") },
      { end: true, text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>세 번 넘어졌을 때 [M는] 어떤 마음이었을까요?</li><li>[M는] 어떻게 미끄럼을 끝까지 탈 수 있게 되었을까요?</li><li>우리가 '한 번 더' 해 보고 싶은 것은 무엇인가요?</li></ol>"], art: A => A.wrap(A.icy() + A.bunting() + A.penguin(130, 184.8, 1, { mood: 'joy', pose: 'flap' }) + A.penguin(250, 206.8, 1.1, { old: true, mood: 'joy' }) + A.seal(400, 238, 0.9, { flip: true, clap: true, mood: 'joy' }), "함께 웃는 얼음 마을 친구들") }
    ]
  }
];
