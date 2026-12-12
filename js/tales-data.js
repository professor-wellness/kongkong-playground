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
  /* ==== 동화 10편 전면 개편(2026-12) 새 소품·인물 ==== */
  /* 나무 팽이: crack은 금 개수, gold/silver는 연못지기의 반짝 팽이, spin이면 돌아가는 줄 */
  const top = (x, y, s = 1, o = {}) => {
    const body = o.gold ? '#ffcf3f' : o.silver ? '#d9dee8' : '#c98a4b', dark = o.gold ? '#c99a1a' : o.silver ? '#a9b0bd' : '#8a5a33';
    const glint = (o.gold || o.silver) ? `<g class="twinkle"><path d="M-16,-34 l3,6 6,3 -6,3 -3,6 -3,-6 -6,-3 6,-3z" fill="#fff"/><path d="M16,-12 l2,4 4,2 -4,2 -2,4 -2,-4 -4,-2 4,-2z" fill="#fff"/></g>` : '';
    return `<g transform="translate(${x},${y}) scale(${s}) rotate(${o.tilt || 0})">
      ${o.spin ? `<path d="M-30,-22 q-8,8 0,16 M30,-22 q8,8 0,16 M-38,-30 q-12,14 0,28 M38,-30 q12,14 0,28" stroke="#2b2560" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>` : ''}
      <path d="M0,0 L-22,-20 Q-24,-30 -12,-32 L12,-32 Q24,-30 22,-20 Z" fill="${body}" stroke="${dark}" stroke-width="2"/>
      <path d="M-20,-22 h40" stroke="${dark}" stroke-width="3" opacity=".6"/><path d="M-14,-28 h28" stroke="#ff6b8a" stroke-width="3"/>
      <rect x="-3" y="-44" width="6" height="13" rx="3" fill="${dark}"/>
      ${o.crack >= 1 ? `<path d="M6,-31 l-4,7 l5,4 l-3,8" stroke="#3b2314" stroke-width="1.8" fill="none"/>` : ''}
      ${o.crack >= 2 ? `<path d="M-10,-30 l3,6 l-4,5" stroke="#3b2314" stroke-width="1.8" fill="none"/><path d="M-12,-27 h6" stroke="#f2e6c9" stroke-width="2"/>` : ''}
      ${glint}</g>`;
  };
  /* 연못지기·다리 밑 두꺼비: 얼굴 사진 자리가 있는 큰 개구리 */
  const toad = (x, y, s = 1, o = {}) => {
    const f = o.flip ? -1 : 1, m = o.mood || 'happy', k = o.k || 'F', c = o.brown ? '#a8935a' : '#6cbf4f', d = o.brown ? '#7c6a3c' : '#4f9d3a';
    return `<g transform="translate(${x},${y}) scale(${s * f},${s})">
      <ellipse cx="-22" cy="-6" rx="16" ry="7" fill="${d}"/><ellipse cx="24" cy="-5" rx="14" ry="6" fill="${d}"/>
      ${o.bandage ? `<rect x="14" y="-10" width="20" height="8" rx="3" fill="#fff" stroke="#e1d6c8"/><path d="M20,-10 v8 M26,-10 v8" stroke="#ffb3c1" stroke-width="1.5"/>` : ''}
      <ellipse cx="0" cy="-22" rx="34" ry="24" fill="${c}"/><ellipse cx="6" cy="-16" rx="22" ry="14" fill="#e9f5c9"/>
      ${o.brown ? [[-20, -32], [-6, -40], [14, -36], [-24, -18]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5" fill="${d}"/>`).join('') : ''}
      ${head(k, 10, -48, 20, f, c, d, `<circle cx="-4" cy="-60" r="10" fill="${c}"/><circle cx="22" cy="-60" r="10" fill="${c}"/><circle cx="-4" cy="-60" r="6" fill="#fff"/><circle cx="22" cy="-60" r="6" fill="#fff"/>
        <ellipse cx="9" cy="-44" rx="24" ry="14" fill="${c}"/>${face(-3, -60, m)}${face(23, -60, m)}${mouth(10, -40, m === 'pout' ? 'pout' : m)}`)}
      ${o.crown ? `<path transform="translate(9,${faces[k] ? -72 : -72})" d="M-14,6 L-14,-6 L-7,0 L0,-10 L7,0 L14,-6 L14,6 Z" fill="#ffcf3f" stroke="#c98a2a" stroke-width="1.5"/>` : ''}
    </g>`;
  };
  /* 커다란 고구마: in이면 땅속(줄기만), out이면 굴러 나온 모습 */
  const potato = (x, y, s = 1, o = {}) => {
    const vines = `<g stroke="#3f8a3a" stroke-width="5" fill="none" stroke-linecap="round"><path d="M0,0 q-10,-40 -40,-60"/><path d="M0,0 q6,-46 30,-70"/><path d="M0,0 q-2,-30 4,-50"/></g>
      ${[[-40, -60], [30, -70], [4, -50], [-24, -38], [18, -36]].map(([a, b], i) => `<path d="M${a},${b} q12,-10 22,2 q-10,12 -22,-2z" fill="${i % 2 ? '#5cae52' : '#4f9d47'}" transform="rotate(${i * 30 - 40} ${a} ${b})"/>`).join('')}`;
    if (o.out) return `<g transform="translate(${x},${y}) scale(${s}) rotate(${o.rot || 0})"><ellipse cx="0" cy="-42" rx="78" ry="44" fill="#b3416b"/><ellipse cx="-20" cy="-56" rx="30" ry="12" fill="#cf6a8f" opacity=".7"/>
      ${[[-40, -30], [10, -20], [36, -50], [-10, -70]].map(([a, b]) => `<path d="M${a},${b} q6,4 12,0" stroke="#8a2e52" stroke-width="2" fill="none"/>`).join('')}<path d="M70,-50 q20,-10 30,-30" stroke="#8a2e52" stroke-width="3" fill="none"/></g>`;
    return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="4" rx="${o.peek ? 60 : 34}" ry="${o.peek ? 16 : 8}" fill="#8a5a33"/>${o.peek ? `<path d="M-50,4 q50,-26 100,0 z" fill="#b3416b"/>` : ''}${vines}${o.rope ? `<path d="M4,-30 q50,-4 96,-10" stroke="#3f8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>` : ''}</g>`;
  };
  /* 딸기밭 한 줄: ripe(익음), eaten(새가 먹음), n(포기 수), small(모종) */
  const berries = (x, y, o = {}) => {
    let g = ''; const n = o.n || 4;
    for (let i = 0; i < n; i++) {
      const bx = x + i * 34;
      g += `<g transform="translate(${bx},${y})"><path d="M-14,0 q14,-26 28,0" fill="#4f9d47"/><path d="M-8,-4 q-10,-14 -2,-20 q6,8 2,20z M8,-4 q10,-14 2,-20 q-6,8 -2,20z" fill="#5cae52"/>`;
      if (!o.small) {
        if (o.eaten) g += `<path d="M-6,-2 q-3,-6 2,-8" stroke="#7a4b2a" stroke-width="2" fill="none"/><circle cx="10" cy="-2" r="2" fill="#c9302c" opacity=".5"/>`;
        else g += [[-8, -4], [7, -2], [0, -12]].slice(0, o.ripe ? 3 : 2).map(([a, b]) => `<path d="M${a - 5},${b - 4} q5,-3 10,0 q-1,9 -5,11 q-4,-2 -5,-11z" fill="${o.ripe ? '#e8384f' : '#ffe3a3'}"/><path d="M${a - 3},${b - 5} l3,-3 3,3" stroke="#3f8a3a" stroke-width="2" fill="none"/>`).join('');
      }
      g += '</g>';
    }
    return `<path d="M${x - 24},${y + 2} H${x + n * 34 - 10}" stroke="#a8703f" stroke-width="7" stroke-linecap="round" opacity=".5"/>` + g;
  };
  /* 그림 약속판: 해님-딸기밭, 달님-잠 */
  const chart = (x, y, s = 1, ticks = 0) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-46,0 Q-50,-70 0,-74 Q50,-70 46,0 Z" fill="#cfc6b8" stroke="#9a8f84" stroke-width="3"/>
    <circle cx="-22" cy="-50" r="9" fill="#ffd34d"/><path d="M-2,-56 h30 M-2,-46 h24" stroke="#e8384f" stroke-width="5" stroke-linecap="round"/>
    <path d="M-28,-22 a9,9 0 1,0 12,-8 a7,7 0 1,1 -12,8z" fill="#fff6c8"/><ellipse cx="12" cy="-22" rx="14" ry="6" fill="#c47a3c"/>
    ${[...Array(ticks)].map((_, i) => `<path d="M${-36 + i * 14},-8 l4,5 l8,-9" stroke="#2fc97a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  /* 도토리 딸랑이 허수아비 */
  const scarecrow = (x, y, s = 1, swing = 0) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 V-90 M-34,-66 H34" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="-98" r="14" fill="#f2d49b"/><path d="M-18,-104 L0,-124 L18,-104 Z" fill="#e8384f"/><circle cx="-5" cy="-98" r="2" fill="#3b2314"/><circle cx="5" cy="-98" r="2" fill="#3b2314"/><path d="M-5,-91 q5,4 10,0" stroke="#3b2314" stroke-width="1.8" fill="none"/>
    <path d="M-22,-72 h44 l-6,34 h-32z" fill="#5f9a57"/>
    <g transform="rotate(${swing} -34 -66)">${[0, 1, 2].map(i => `<path d="M-34,-66 v${10 + i * 4}" stroke="#6e4521" stroke-width="1.5"/><g transform="translate(-34,${-52 + i * 4}) scale(.8)"><ellipse cx="0" cy="3" rx="6" ry="7.5" fill="#b9732f"/><path d="M-7,-1 q7,-8 14,0 q-7,3 -14,0z" fill="#6e4521"/></g>`).join('')}</g>
    <g transform="rotate(${-swing} 34 -66)">${[0, 1].map(i => `<path d="M34,-66 v${12 + i * 5}" stroke="#6e4521" stroke-width="1.5"/><g transform="translate(34,${-50 + i * 5}) scale(.8)"><ellipse cx="0" cy="3" rx="6" ry="7.5" fill="#b9732f"/><path d="M-7,-1 q7,-8 14,0 q-7,3 -14,0z" fill="#6e4521"/></g>`).join('')}</g></g>`;
  /* 거미와 거미줄: broken이면 끊어짐, dew면 이슬 반짝 */
  const web = (x, y, s = 1, o = {}) => {
    let g = `<g transform="translate(${x},${y}) scale(${s})" stroke="#f4f7ff" stroke-width="1.6" fill="none" opacity=".9">`;
    const sp = o.broken ? [0, 1, 2] : [0, 1, 2, 3, 4, 5, 6, 7];
    sp.forEach(i => { const a = i / 8 * Math.PI * 2; g += `<path d="M0,0 L${(Math.cos(a) * 50).toFixed(1)},${(Math.sin(a) * 50).toFixed(1)}"/>`; });
    if (!o.broken) for (let r = 12; r <= 48; r += 9) { let d = ''; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1); } g += `<path d="${d}"/>`; }
    else g += `<path d="M-30,-10 q10,30 4,50" opacity=".6"/>`;
    if (o.dew) g += `</g><g class="twinkle">${[[18, -22], [-26, 14], [30, 26], [-10, -40]].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="3" fill="#dff4ff"/>`).join('')}</g><g>`;
    return g + '</g>';
  };
  const spider = (x, y, s = 1, thread = 0) => `<g transform="translate(${x},${y}) scale(${s})">${thread ? `<path d="M0,-${thread} V-6" stroke="#f4f7ff" stroke-width="1.4"/>` : ''}
    <g stroke="#2b2560" stroke-width="2" fill="none" stroke-linecap="round">${[-1, 1].map(sd => `<path d="M${sd * 4},-2 q${sd * 10},-10 ${sd * 16},-2 M${sd * 4},0 q${sd * 12},-4 ${sd * 18},4 M${sd * 4},2 q${sd * 10},4 ${sd * 14},12 M${sd * 3},3 q${sd * 6},8 ${sd * 8},16"/>`).join('')}</g>
    <ellipse cx="0" cy="2" rx="6" ry="8" fill="#5b4a8a"/><circle cx="0" cy="-7" r="5" fill="#5b4a8a"/><circle cx="-2" cy="-8" r="1.4" fill="#fff"/><circle cx="2" cy="-8" r="1.4" fill="#fff"/></g>`;
  /* 얼굴 있는 해님(얼굴 사진 자리 S) */
  const sunFace = (x, y, r = 34, o = {}) => {
    const k = o.k || 'S', m = o.mood || 'joy';
    let rays = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; rays += `<path d="M${x + Math.cos(a) * (r + 6)},${y + Math.sin(a) * (r + 6)} L${x + Math.cos(a) * (r + 18)},${y + Math.sin(a) * (r + 18)}" stroke="#ffc531" stroke-width="6" stroke-linecap="round"/>`; }
    return `<g>${o.warm ? `<circle cx="${x}" cy="${y}" r="${r + 60}" fill="#fff1b0" opacity=".35"/>` : ''}${rays}${head(k, x, y, r, 1, '#ffd84a', '#ffc531', `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd84a"/>${face(x - 10, y - 4, m)}${face(x + 12, y - 4, m)}${mouth(x + 1, y + 10, m)}`)}</g>`;
  };
  /* 휘이잉 바람 */
  const gust = (x, y, s = 1) => `<g class="wave" transform="translate(${x},${y}) scale(${s})" fill="none" stroke="#dfe9f7" stroke-width="5" stroke-linecap="round">
    <path d="M0,0 q30,-14 60,0 t60,0 q14,-10 6,-20"/><path d="M20,24 q26,-12 52,0 t46,0"/><path d="M-10,-26 q24,-10 48,0 t40,-4"/></g>`;
  /* 새 둥지 */
  const nest = (x, y, s = 1, eggs = 2) => `<g transform="translate(${x},${y}) scale(${s})">${[...Array(eggs)].map((_, i) => `<ellipse cx="${-8 + i * 14}" cy="-8" rx="7" ry="9" fill="#d6ecff"/>`).join('')}
    <path d="M-28,-6 Q0,18 28,-6 Q24,8 0,10 Q-24,8 -28,-6Z" fill="#a8703f"/><path d="M-26,-4 q10,6 20,2 M2,2 q10,2 22,-6 M-20,4 q14,4 30,0" stroke="#7a4b2a" stroke-width="2" fill="none"/></g>`;
  /* 그림 세 칸 생각풍선 속 작은 그림을 위한 흙더미·무너짐 */
  const rubble = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${[[-30, 0, 16], [-8, -6, 20], [16, -2, 14], [34, 2, 10], [0, 4, 12]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#8a5a33"/>`).join('')}${[[-20, -20], [10, -26], [26, -14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#a8703f"/>`).join('')}</g>`;
  const roots = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" stroke="#c98a4b" stroke-width="5" fill="none" stroke-linecap="round"><path d="M-60,0 q30,10 60,0 t60,0"/><path d="M-40,0 v30 M0,0 v34 M40,0 v30"/></g>`;
  const honeyDrip = (x, y) => `<path d="M${x - 30},${y} q15,8 30,0 q15,-6 30,4 v6 q-6,10 -12,0 q-10,8 -20,0 q-12,10 -28,-10z" fill="#ffb92e" opacity=".9"/>`;
  const iceMirror = (x, y, w = 220) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="22" fill="#d6ecff" stroke="#b5d6f2" stroke-width="3"/><path d="M${x - 60},${y - 6} l30,-6 M${x + 20},${y + 6} l40,-8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  /* 거울처럼 비친 모습: 위아래 뒤집어 흐리게 */
  const mirror = (inner, y, op = .45) => `<g opacity="${op}" transform="translate(0,${2 * y}) scale(1,-1)">${inner}</g>`;
  const campfire = (x, y) => `<g transform="translate(${x},${y})"><path d="M-26,0 l52,-10 M-26,-10 l52,10" stroke="#8a5a33" stroke-width="7" stroke-linecap="round"/><path class="flame" d="M0,-8 q-18,-20 0,-46 q4,18 14,24 q6,14 -14,22z" fill="#ff9a3c"/><path class="flame" d="M2,-10 q-8,-12 0,-24 q6,10 4,24z" fill="#ffd34d"/></g>`;
  const jarBroken = (x, y) => `<g transform="translate(${x},${y})"><path d="M-34,0 l8,-18 l12,10 z M-8,0 l4,-24 l16,4 l-2,20 z M20,0 l10,-14 l10,12 z" fill="#e9d8b8" stroke="#b79a6a" stroke-width="2"/><path d="M-40,2 q20,8 40,0 q20,-6 40,4" stroke="#ffb92e" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
  /* 토끼 할머니(뒤집기·표정 가능) */
  const granny = (x, y, s = 1, o = {}) => { const f = o.flip ? -1 : 1; return bunny(x, y, s, { k: o.k || 'H', mood: o.mood || 'happy', flip: o.flip }) + `<g transform="translate(${x},${y}) scale(${s * f},${s})">${faces[o.k || 'H'] ? '' : `<circle cx="9" cy="-71" r="5.5" fill="none" stroke="#5a3520" stroke-width="1.8"/><circle cx="21" cy="-71" r="5.5" fill="none" stroke="#5a3520" stroke-width="1.8"/><path d="M14.5,-71 h1" stroke="#5a3520" stroke-width="1.8"/>`}<path d="M-22,-46 Q4,-34 26,-46 L22,-30 Q2,-20 -18,-30 Z" fill="#b9a2e0"/><path d="M14,-34 l6,16 l-8,-2 z" fill="#a58bd6"/></g>`; };
  /* 나뭇가지 하나와 묶음 */
  const sticks = (x, y, n = 1, snap = false) => { let g = `<g transform="translate(${x},${y})">`; for (let i = 0; i < n; i++) g += snap && n === 1 ? `<path d="M-30,0 L-2,-4 M2,-4 L30,-10" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M-4,-10 l4,4 l4,-6" stroke="#2b2560" stroke-width="2" fill="none"/>` : `<path d="M-34,${-i * 6} L34,${-i * 6 - 4}" stroke="${i % 2 ? '#8a5a33' : '#a8703f'}" stroke-width="6" stroke-linecap="round"/>`; if (n > 1) g += `<path d="M-6,4 v${-n * 6 - 6} M6,4 v${-n * 6 - 8}" stroke="#e8384f" stroke-width="4"/>`; return g + '</g>'; };
  /* 동그랗게 만 고슴도치: peek이면 코와 눈이 빼꼼, loose면 가시가 풀림 */
  const hedgeBall = (x, y, s = 1, o = {}) => {
    let sp = ''; const n = 22, R = 26, len = o.loose ? 9 : 16;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, bx = Math.cos(a) * R, by = -28 + Math.sin(a) * R, tx = Math.cos(a) * (R + len), ty = -28 + Math.sin(a) * (R + len), nx = -Math.sin(a) * 5, ny = Math.cos(a) * 5;
      sp += `<path d="M${(bx + nx).toFixed(1)},${(by + ny).toFixed(1)} L${tx.toFixed(1)},${ty.toFixed(1)} L${(bx - nx).toFixed(1)},${(by - ny).toFixed(1)}Z" fill="${i % 2 ? '#8a5a3b' : '#a8744d'}"/>`; }
    return `<g transform="translate(${x},${y}) scale(${s * (o.flip ? -1 : 1)},${s})"><ellipse cx="0" cy="0" rx="26" ry="5" fill="rgba(0,0,0,.12)"/>${sp}<circle cx="0" cy="-28" r="27" fill="#a8744d"/>
      ${o.peek ? `<path d="M10,-26 q14,-2 18,4 q-8,6 -18,2z" fill="#f2d6b3"/><circle cx="28" cy="-23" r="3" fill="#3b2314"/><circle cx="16" cy="-30" r="2.6" fill="#3b2314"/><circle cx="17" cy="-31" r="1" fill="#fff"/>` : `<path d="M-6,-34 q6,4 12,0" stroke="#7a4b2a" stroke-width="2" fill="none"/>`}</g>`;
  };
  /* 유리 단지: honey면 노란 꿀, 아니면 빨간 잼 */
  const jamJar = (x, y, s = 1, o = {}) => { const c = o.honey ? '#ffb92e' : '#e8384f', d = o.honey ? '#e0951a' : '#b9263b', w = o.honey ? 15 : 12, h = o.honey ? 34 : 26;
    return `<g transform="translate(${x},${y}) scale(${s})"><path d="M${-w},0 Q${-w - 4},${-h * .6} ${-w + 4},${-h} H${w - 4} Q${w + 4},${-h * .6} ${w},0 Z" fill="${c}" stroke="${d}" stroke-width="2"/>
      <path d="M${-w + 6},${-h * .7} q4,-6 10,-6" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
      <path d="M${-w + 2},${-h - 2} H${w - 2} l4,-8 H${-w - 2} Z" fill="${o.honey ? '#f4e3c3' : '#ffe0e6'}" stroke="#c9a26b" stroke-width="1.5"/><path d="M${-w + 2},${-h - 4} H${w - 2}" stroke="#8a5a33" stroke-width="2"/>
      ${o.honey ? `<path d="M${-w + 4},${-h + 2} q6,10 12,0 q4,8 8,0" fill="${c}" stroke="${d}" stroke-width="1"/>` : ''}</g>`; };
  /* 동글동글 떡 무더기 */
  const tteok = (x, y, n = 9) => { let g = ''; const cs = ['#fff7ea', '#ffd1dc', '#ffe9a8', '#d8f0c8']; for (let i = 0; i < n; i++) { const r = Math.floor(Math.sqrt(i * 2)), k = i - r * r / 2; g += `<ellipse cx="${x + (k - r / 2) * 14 + ((i * 37) % 5 - 2)}" cy="${y - 5 - r * 9}" rx="8" ry="6" fill="${cs[i % 4]}" stroke="#e1cfb0" stroke-width="1.2"/>`; } return g; };
  /* 모닥불 위 냄비 */
  const cookPot = (x, y) => `<g transform="translate(${x},${y})"><path d="M-30,-20 h60 l-6,22 h-48 z" fill="#5d6270" stroke="#3d4150" stroke-width="2"/><path d="M-34,-22 h68" stroke="#3d4150" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="-22" rx="28" ry="5" fill="#e8384f"/></g>`;
  return { faces, squirrel, bunny, bear, tree, oak, acorn, pile, leaves, snowfall, autumn, winter, sky, wrap, lion, lioness, duck, raccoon, turtle, meadow, bush, rainy, cloud, rain, river, log, rock, den, rainbow, night, stars, fireflies, thought, cottage, fence, flower, pot, broken, butterflies, room , mouse, fox, crane, kid, zzz, hill, bigTree, flag, dust, sunset, net, netTorn, table, plate, jar, steam, pond, foxDen, indoor, crowd , snail, sparrow, kitten, chick, giraffe, sunflower, bed, can, leafUmbrella, fog, darkWood, fruitTree, bunting, balloons, cake, pebbles , paws, hollow, snowHole, pinecone, snowDen, grandma , frog, pouch, stones, boards, sparkles, dewCap, grass, drops, crown, bug, trail, hat, mole, otter, brook, mound, channel, pool, splash, tunnel, smallRainbow, rings , swing, sandbox, sun , hedgehog, cups, breath, ouch, penguin, seal, icy, bumMark, snowball , top, toad, potato, berries, chart, scarecrow, web, spider, sunFace, gust, nest, rubble, roots, honeyDrip, iceMirror, mirror, campfire, jarBroken, granny, sticks, hedgeBall, jamJar, tteok, cookPot };
})();

const TALES = [
  {
    id: 'top', title: "구리의 낡은 나무 팽이", theme: "정직", minutes: '9분', inspired: "옛이야기 「금도끼 은도끼」",
    cast: [{ k: "R", base: "구리", kind: "아기 너구리", icon: "🦝", who: "아이를 추천해요" }, { k: "K", base: "할아버지", kind: "거북", full: "거북 할아버지", icon: "🐢", who: "아빠나 할아버지를 추천해요" }, { k: "F", base: "퐁퐁", kind: "개구리", full: "연못지기 퐁퐁이", icon: "🐸", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.pond() + A.top(220, 250, 1.3, { spin: true }) + A.raccoon(110, 252, 1, { k: 'R', mood: 'joy' }) + A.toad(40, 258, 0.8, { k: 'F', crown: true, mood: 'joy' }) + A.turtle(360, 252, 1, { k: 'K', mood: 'joy', flip: true }), "구리의 낡은 나무 팽이"),
    pages: [
      { text: ["<h2>[R의] 낡은 나무 팽이</h2>", "<p class=\"by\">반짝이는 것보다 참말이 더 빛나</p>", "<p class=\"src\">옛이야기 「금도끼 은도끼」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.pond() + A.top(220, 250, 1.3, { spin: true }) + A.raccoon(110, 252, 1, { k: 'R', mood: 'joy' }) + A.toad(40, 258, 0.8, { k: 'F', crown: true, mood: 'joy' }) + A.turtle(360, 252, 1, { k: 'K', mood: 'joy', flip: true }), "구리의 낡은 나무 팽이") },
      { tone: ["warm"],
        text: ["[R*는] [K*의] 집에 놀러 갔어요.", "선반 위에 낡은 나무 팽이가 있었지요.", "<q data-s=\"K\">할아버지가 어릴 때부터 아끼던 팽이란다.</q>"],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.top(300, 212, 0.9, { crack: 0 }) + A.turtle(400, 252, 1.05, { k: 'K', mood: 'happy', flip: true }) + A.raccoon(160, 252, 1, { k: 'R', mood: 'joy' }), "할아버지의 보물") },
      { tone: ["calm"],
        text: ["<q data-s=\"R\">할아버지, 이 팽이 빌려 가도 돼요?</q>", "<q data-s=\"K\">그럼. 대신 연못가에서는 돌리지 말렴.</q>", "<q data-s=\"K\">미끄러지면 물에 퐁당 빠진단다.</q>"],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.turtle(400, 252, 1.05, { k: 'K', mood: 'happy', flip: true }) + A.raccoon(230, 252, 1, { k: 'R', mood: 'happy' }) + A.top(258, 200, 0.7, {  }), "약속") },
      { tone: ["bright"], sfx: ["whee"], act: "팽이처럼 제자리에서 천천히 한 바퀴 돌아 볼까요?",
        text: ["[R는] 마당에서 팽이를 돌렸어요.", "윙윙윙! 팽이가 춤추듯 빙글빙글.", "<q data-s=\"R\">와, 최고다!</q>"],
        art: A => A.wrap(A.meadow() + A.cottage(420, 236, .8) + A.top(230, 250, 1.1, { spin: true }) + A.raccoon(130, 252, 1, { k: 'R', mood: 'joy' }), "윙윙 팽이") },
      { tone: ["playful"],
        text: ["연못가에서는 친구들이 한창 놀고 있었지요.", "[R는] 자랑하고 싶어 엉덩이가 들썩들썩.", "<q data-s=\"R\">딱 한 번만 보여 줄 거야.</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.bunny(330, 252, 0.9, { k: 'X', mood: 'happy', flip: true }) + A.duck(400, 252, 0.95, { k: 'X', mood: 'happy', flip: true }) + A.raccoon(220, 252, 1, { k: 'R', mood: 'shy' }) + A.top(250, 210, 0.6, {  }), "자랑하고 싶은 마음") },
      { tone: ["tense"], sfx: ["plop"],
        text: ["윙윙윙… 팽이가 돌다가 미끄러졌어요.", "데굴데굴, 퐁당!", "<q data-s=\"R\">안 돼! 할아버지 팽이!</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.rings(80, 262) + A.splash(80, 256) + A.raccoon(230, 252, 1, { k: 'R', mood: 'cry' }), "퐁당!") },
      { tone: ["calm"], sfx: ["plop"],
        text: ["물결이 일더니 개구리 한 마리가 쏙 나왔어요.", "<q data-s=\"F\">나는 연못지기 [F]란다. 무슨 일이니?</q>", "[R는] 울먹이며 말했어요."],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(70, 258, 1, { k: 'F', crown: true }) + A.rings(70, 262) + A.raccoon(240, 252, 1, { k: 'R', mood: 'cry', flip: true }), "연못지기") },
      { tone: ["tense"], sfx: ["sparkle"], act: "구리는 뭐라고 대답할까요?",
        text: ["[F는] 물속에서 금빛 팽이를 꺼냈어요.", "<q data-s=\"F\">이게 네 팽이니?</q>", "친구들이 소곤소곤. 그렇다고 해!"],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(70, 258, 1, { k: 'F', crown: true }) + A.top(120, 200, 0.9, { gold: true }) + A.raccoon(240, 252, 1, { k: 'R', mood: 'shy', flip: true }) + A.bunny(340, 252, 0.85, { k: 'X', mood: 'happy', flip: true }), "금빛 팽이") },
      { tone: ["calm"], sfx: ["sparkle"],
        text: ["<q data-s=\"R\">아니요. 제 팽이는 금빛이 아니에요.</q>", "이번엔 은빛 팽이가 나왔어요.", "<q data-s=\"F\">그럼 이게 네 팽이니?</q>", "<q data-s=\"R\">아니요. 반짝이지만 제 것이 아니에요.</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(70, 258, 1, { k: 'F', crown: true }) + A.top(120, 200, 0.9, { silver: true }) + A.raccoon(240, 252, 1, { k: 'R', mood: 'happy', flip: true }), "은빛 팽이") },
      { tone: ["joyful"],
        text: ["마지막으로 낡은 나무 팽이가 나왔어요.", "<q data-s=\"F\">이게 네 팽이니?</q>", "<q data-s=\"R\">네! 할아버지 팽이예요!</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(70, 258, 1, { k: 'F', crown: true, mood: 'joy' }) + A.top(120, 200, 0.9, {  }) + A.raccoon(240, 252, 1, { k: 'R', mood: 'joy', flip: true }), "낡은 나무 팽이") },
      { tone: ["sad", "slow"],
        text: ["<q data-s=\"F\">참말을 했으니 네 팽이를 돌려주마.</q>", "그런데 팽이 옆구리에 금이 가 있었어요.", "<q data-s=\"R\">어떡하지…</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(60, 258, 0.9, { k: 'F', crown: true, mood: 'happy' }) + A.top(240, 200, 1.4, { crack: 1 }) + A.raccoon(310, 252, 1, { k: 'R', mood: 'sad', flip: true }), "금이 간 팽이") },
      { tone: ["whisper"],
        text: ["집에 오는 길, [R는] 생각했어요.", "<q data-s=\"R\">몰래 선반에 두면 아무도 모를 거야.</q>", "[R는] 금 간 쪽을 벽으로 돌려 두었어요."],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.top(300, 212, 0.9, { crack: 1, tilt: 8 }) + A.raccoon(220, 252, 1, { k: 'R', mood: 'shy' }), "숨기고 싶은 마음") },
      { tone: ["sad", "slow"], sfx: ["heartbeat"],
        text: ["그날 밤, 잠이 오지 않았지요.", "가슴이 쿵쿵, 이불 속에서도 쿵쿵.", "<q data-s=\"R\">할아버지가 아시면 얼마나 속상하실까?</q>"],
        art: A => A.wrap(A.room() + A.bed(200, 252, 140) + A.raccoon(200, 246, 0.9, { k: 'R', mood: 'sad' }), "쿵쿵 가슴") },
      { tone: ["warm", "slow"], act: "구리에게 힘내라고 말해 줄까요? \"할 수 있어!\"",
        text: ["[R는] 연못지기의 빙그레 웃음을 떠올렸어요.", "<q data-s=\"R\">연못에서는 참말을 했잖아.</q>", "<q data-s=\"R\">할아버지께도 참말을 할 거야.</q>"],
        art: A => A.wrap(A.room() + A.bed(200, 252, 140) + A.raccoon(200, 246, 0.9, { k: 'R', mood: 'happy' }) + A.thought(330, 120, A.toad(330, 150, .55, { k: 'F', crown: true, mood: 'joy' })), "다시 떠오른 웃음") },
      { tone: ["tense"], sfx: ["step"],
        text: ["아침이 되자 [R는] 할아버지께 갔어요.", "두 손에 팽이를 꼭 쥐고요.", "<q data-s=\"R\">할아버지, 드릴 말씀이 있어요.</q>"],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.turtle(400, 252, 1.05, { k: 'K', mood: 'happy', flip: true }) + A.raccoon(250, 252, 1, { k: 'R', mood: 'shy' }) + A.top(270, 206, 0.6, { crack: 1 }), "아침") },
      { tone: ["sad"],
        text: ["<q data-s=\"R\">약속을 안 지키고 연못가에서 돌렸어요.</q>", "<q data-s=\"R\">그래서 팽이에 금이 갔어요. 죄송해요.</q>", "[R의] 목소리가 조금 떨렸어요."],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.turtle(400, 252, 1.05, { k: 'K', mood: 'happy', flip: true }) + A.raccoon(260, 252, 1, { k: 'R', mood: 'cry' }) + A.top(290, 206, 0.6, { crack: 1 }), "참말") },
      { tone: ["warm", "slow"],
        text: ["[K는] 팽이를 뒤집어 보여 주었어요.", "<q data-s=\"K\">여기 오래된 금도 있지? 할아버지가 어릴 때 낸 거란다.</q>", "<q data-s=\"K\">그때 할아버지도 사실대로 말했지.</q>"],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.top(300, 212, 1.3, { crack: 2, tilt: 180 }) + A.turtle(400, 252, 1.05, { k: 'K', mood: 'joy', flip: true }) + A.raccoon(200, 252, 1, { k: 'R', mood: 'happy' }), "할아버지의 비밀") },
      { tone: ["joyful"], sfx: ["laugh"],
        text: ["둘은 실과 풀로 팽이를 함께 고쳤어요.", "<q data-s=\"K\">금이 두 개가 됐구나. 참말 두 개야.</q>", "<q data-s=\"R\">헤헤, 참말 팽이네요!</q>"],
        art: A => A.wrap(A.indoor() + A.table(300, 214, 150) + A.top(300, 212, 1, { crack: 2 }) + A.turtle(390, 252, 1.05, { k: 'K', mood: 'joy', flip: true }) + A.raccoon(210, 252, 1, { k: 'R', mood: 'joy' }) + A.sparkles(300, 150), "함께 고치기") },
      { tone: ["warm"], sfx: ["whee"],
        text: ["고친 팽이가 다시 윙윙 돌았어요.", "조금 비틀거렸지만 전보다 더 멋졌답니다.", "<q data-s=\"K\">반짝이는 것보다 참말이 더 빛나.</q>"],
        art: A => A.wrap(A.meadow() + A.cottage(420, 236, .8) + A.top(220, 250, 1.1, { spin: true, crack: 2 }) + A.raccoon(110, 252, 1, { k: 'R', mood: 'joy' }) + A.turtle(330, 252, 1, { k: 'K', mood: 'joy', flip: true }), "더 빛나는 것") },
      { tone: ["joyful"], act: "연못지기처럼 물어볼까요? \"이게 네 팽이니?\"",
        text: ["[R는] 연못에 가서 [F에게] 이야기했어요.", "<q data-s=\"F\">이게 네 팽이니?</q>", "<q data-s=\"R\">네! 금이 두 개 있는 참말 팽이예요!</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.toad(70, 258, 1, { k: 'F', crown: true, mood: 'joy' }) + A.raccoon(240, 252, 1, { k: 'R', mood: 'joy', flip: true }) + A.top(200, 206, 0.6, { crack: 2 }), "연못지기에게 인사") },
      { tone: ["warm"], act: "다 같이 말해요: \"반짝이는 것보다 참말이 더 빛나!\"",
        text: ["그 뒤로 [R는] 실수하면 먼저 말해요.", "<q data-s=\"R\">반짝이는 것보다 참말이 더 빛나!</q>", "팽이는 오늘도 윙윙, 웃으며 돌아요."],
        art: A => A.wrap(A.sunset() + A.top(210, 250, 1.1, { spin: true, crack: 2 }) + A.raccoon(110, 252, 1, { k: 'R', mood: 'joy' }) + A.turtle(320, 252, 1, { k: 'K', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 팽이 놀이. 두 팔을 벌리고 '윙윙' 소리 내며 천천히 한 바퀴씩 돌아요. 어른이 '멈춰!' 하면 그대로 멈춰 셋까지 세요. 어지러우면 바로 앉아요.", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>팽이에 금이 간 걸 보았을 때 [R의] 마음은 어땠을까요?</li><li>[R는] 왜 밤에 잠이 오지 않았을까요?</li><li>실수했을 때 사실대로 말하면 어떤 점이 좋을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.top(210, 250, 1.1, { crack: 2 }) + A.raccoon(110, 252, 1, { k: 'R', mood: 'joy' }) + A.turtle(320, 252, 1, { k: 'K', mood: 'joy', flip: true }) + A.toad(420, 254, 0.8, { k: 'F', crown: true, mood: 'joy', flip: true }), "참말 팽이와 친구들") }
    ]
  },
  {
    id: 'honey', title: "곰곰이의 꿀단지", theme: "나눔", minutes: '9분', inspired: "옛이야기 「흥부와 놀부」·이솝 「개와 그림자」",
    cast: [{ k: "G", base: "곰곰", kind: "아기곰", icon: "🐻", who: "아이를 추천해요" }, { k: "Q", base: "짹짹", kind: "참새", icon: "🐦", who: "가족 누구나" }, { k: "J", base: "찍찍", kind: "생쥐", icon: "🐭", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.jamJar(250, 252, 1, { honey: true }) + A.jamJar(300, 252, 1, { honey: true }) + A.bear(160, 252, 1.05, { k: 'G', mood: 'joy' }) + A.sparrow(370, 248, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(420, 252, 1, { k: 'J', mood: 'joy', flip: true }), "곰곰이의 꿀단지"),
    pages: [
      { text: ["<h2>[G의] 꿀단지</h2>", "<p class=\"by\">내 꿀은 우리 꿀!</p>", "<p class=\"src\">옛이야기 「흥부와 놀부」·이솝 「개와 그림자」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.jamJar(250, 252, 1, { honey: true }) + A.jamJar(300, 252, 1, { honey: true }) + A.bear(160, 252, 1.05, { k: 'G', mood: 'joy' }) + A.sparrow(370, 248, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(420, 252, 1, { k: 'J', mood: 'joy', flip: true }), "곰곰이의 꿀단지") },
      { tone: ["bright"],
        text: ["가을 숲, [G*는] 꿀을 잔뜩 모았어요.", "단지 두 개에 꿀이 찰랑찰랑.", "<q data-s=\"G\">겨울 내내 나 혼자 먹어야지!</q>"],
        art: A => A.wrap(A.autumn() + A.leaves() + A.jamJar(250, 252, 1, { honey: true }) + A.jamJar(300, 252, 1, { honey: true }) + A.bear(150, 252, 1, { k: 'G', mood: 'joy' }), "꿀이 가득") },
      { tone: ["playful"],
        text: ["달콤한 냄새에 [Q와] [J가] 찾아왔어요.", "<q data-s=\"Q\">[G야], 꿀 냄새가 참 좋다!</q>", "<q data-s=\"J\">우리 조금만 맛봐도 될까?</q>"],
        art: A => A.wrap(A.autumn() + A.jamJar(250, 252, 1, { honey: true }) + A.jamJar(300, 252, 1, { honey: true }) + A.bear(150, 252, 1, { k: 'G', mood: 'happy' }) + A.sparrow(360, 248, 0.95, { k: 'Q', mood: 'happy', flip: true }) + A.mouse(410, 252, 1.05, { k: 'J', mood: 'happy', flip: true }), "꿀 냄새") },
      { tone: ["tense"], act: "곰곰이처럼 꿀단지를 꼭 끌어안는 흉내를 내 볼까요?",
        text: ["[G는] 단지를 꼭 끌어안았어요.", "<q data-s=\"G\">안 돼! 내 꿀은 내 꿀!</q>", "두 친구는 머쓱하게 돌아갔지요."],
        art: A => A.wrap(A.autumn() + A.bear(200, 252, 1.05, { k: 'G', mood: 'pout' }) + A.jamJar(240, 252, 1, { honey: true }) + A.sparrow(380, 248, 0.9, { k: 'Q', mood: 'sad' }) + A.mouse(430, 252, 1, { k: 'J', mood: 'sad' }), "첫 번째 거절") },
      { tone: ["sad"],
        text: ["며칠 뒤, 첫눈이 소복소복 내렸어요.", "<q data-s=\"J\">[G야], 우리 씨앗 창고가 눈에 젖었어.</q>", "<q data-s=\"Q\">꿀 한 숟가락만 나눠 줄래?</q>"],
        art: A => A.wrap(A.winter() + A.snowfall() + A.snowDen(-20) + A.bear(90, 252, 1, { k: 'G', mood: 'happy' }) + A.sparrow(300, 248, 0.95, { k: 'Q', mood: 'sad', flip: true }) + A.mouse(350, 252, 1.05, { k: 'J', mood: 'sad', flip: true }), "첫눈") },
      { tone: ["sad", "slow"], sfx: ["thud"],
        text: ["<q data-s=\"G\">내 꿀은 내 꿀! 다른 데 가 봐.</q>", "[G는] 굴 문을 쾅 닫아 버렸지요.", "문밖에서 작은 발소리가 멀어졌어요."],
        art: A => A.wrap(A.winter() + A.snowfall() + A.snowDen(-20) + A.sparrow(320, 248, 0.9, { k: 'Q', mood: 'cry' }) + A.mouse(370, 252, 1, { k: 'J', mood: 'cry' }) + A.paws(250, 262, 6), "두 번째 거절") },
      { tone: ["puzzled"], act: "얼음 속 곰은 누구일까요?",
        text: ["[G는] 꿀단지를 들고 꽁꽁 언 연못에 갔어요.", "얼음 위에 꿀단지를 든 곰이 비쳐요.", "<q data-s=\"G\">어? 저 곰 단지가 더 커 보이네!</q>"],
        art: A => A.wrap(A.winter() + A.iceMirror(240, 262, 300) + A.mirror(A.bear(250, 252, 1, { k: 'X', mood: 'happy', flip: true }) + A.jamJar(205, 252, 1, { honey: true }), 262, .35) + A.bear(250, 252, 1, { k: 'G', mood: 'happy', flip: true }) + A.jamJar(205, 252, 1, { honey: true }), "얼음 거울") },
      { tone: ["tense"], sfx: ["slip", "crash"],
        text: ["<q data-s=\"G\">저 꿀도 내가 가져야지!</q>", "[G는] 단지를 든 채 손을 쭉 뻗었어요.", "미끄덩! 쨍그랑!"],
        art: A => A.wrap(A.winter() + A.iceMirror(240, 262, 300) + A.bear(240, 252, 1, { k: 'G', mood: 'cry', flip: true }) + A.jarBroken(170, 262) + A.honeyDrip(170, 266), "욕심") },
      { tone: ["sad", "slow"],
        text: ["단지 하나가 깨져 꿀이 주르르.", "얼음 속 곰도 울상이 되었어요.", "<q data-s=\"G\">아… 저 곰은 바로 나였구나.</q>"],
        art: A => A.wrap(A.winter() + A.iceMirror(240, 262, 300) + A.mirror(A.bear(250, 252, 1, { k: 'X', mood: 'sad', flip: true }), 262, .35) + A.bear(250, 252, 1, { k: 'G', mood: 'sad', flip: true }) + A.jarBroken(170, 262) + A.honeyDrip(170, 266), "얼음 속 곰의 정체") },
      { tone: ["tense"],
        text: ["쨍그랑 소리에 친구들이 달려왔어요.", "<q data-s=\"J\">[G야], 괜찮아? 다친 데 없어?</q>", "<q data-s=\"G\">저리 가! 내 꿀은 내 꿀!</q>"],
        art: A => A.wrap(A.winter() + A.snowfall(14) + A.bear(160, 252, 1, { k: 'G', mood: 'pout' }) + A.jamJar(200, 252, 1, { honey: true }) + A.sparrow(330, 248, 0.9, { k: 'Q', mood: 'sad', flip: true }) + A.mouse(380, 252, 1, { k: 'J', mood: 'sad', flip: true }), "세 번째 거절") },
      { tone: ["sad", "slow"],
        text: ["[G는] 남은 단지를 안고 굴에 들어갔어요.", "혼자 꿀을 먹었어요. 한 숟가락, 두 숟가락.", "<q data-s=\"G\">내 꿀은 내 꿀! 그런데 왜 하나도 안 달지?</q>"],
        art: A => A.wrap(A.room() + A.jamJar(240, 252, 1, { honey: true }) + A.bear(170, 252, 1, { k: 'G', mood: 'sad' }), "하나도 안 단 꿀") },
      { tone: ["tense"], sfx: ["blow"],
        text: ["그날 밤 눈보라가 휘몰아쳤어요.", "굴 입구가 눈으로 꽉 막혀 버렸어요.", "<q data-s=\"G\">아무도 없어요? 문이 안 열려요!</q>"],
        art: A => A.wrap(A.winter() + A.snowfall(40) + A.snowDen(-20) + A.gust(160, 130, 1.2) + A.snowball(-14, 254, 46), "눈보라") },
      { tone: ["warm"], sfx: ["rustle"], act: "다 같이 두 손으로 눈을 파 볼까요? 사각사각!",
        text: ["한참 뒤, 밖에서 사각사각 소리가 들려요.", "조그만 발과 조그만 부리가 눈을 파고 있었어요.", "<q data-s=\"J\">조금만 기다려! 거의 다 왔어!</q>"],
        art: A => A.wrap(A.winter() + A.snowfall(12) + A.snowDen(-20) + A.snowball(-40, 254, 34) + A.mouse(70, 252, 1.05, { k: 'J', mood: 'happy', flip: true }) + A.sparrow(120, 244, 0.9, { k: 'Q', mood: 'happy', flip: true }), "사각사각") },
      { tone: ["warm", "slow"],
        text: ["작은 구멍 사이로 햇살이 들어왔어요.", "[Q와] [J가] 눈투성이 얼굴로 웃고 있었어요.", "<q data-s=\"Q\">[G야], 많이 추웠지?</q>"],
        art: A => A.wrap(A.winter() + A.snowDen(-20) + A.bear(-6, 252, 0.95, { k: 'G', mood: 'cry' }) + A.sparrow(150, 244, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(200, 252, 1.05, { k: 'J', mood: 'joy', flip: true }) + A.sparkles(90, 160), "구멍 사이로") },
      { tone: ["warm", "slow"],
        text: ["<q data-s=\"J\">우리가 씨앗을 조금 남겨 왔어.</q>", "친구들이 젖은 씨앗을 말려 죽을 끓였답니다.", "[G의] 눈에서 눈물이 또르르."],
        art: A => A.wrap(A.room() + A.campfire(220, 252) + A.steam(220, 196) + A.bear(110, 252, 1, { k: 'G', mood: 'cry' }) + A.sparrow(310, 248, 0.9, { k: 'Q', mood: 'happy', flip: true }) + A.mouse(360, 252, 1, { k: 'J', mood: 'happy', flip: true }), "따뜻한 씨앗죽") },
      { tone: ["warm"], act: "곰곰이는 꿀로 무엇을 할까요?",
        text: ["<q data-s=\"G\">나는 한 숟가락도 안 나눠 줬는데…</q>", "[G는] 남은 꿀단지를 가만히 내려다보았어요.", "<q data-s=\"G\">좋아, 이 꿀로 뭘 할지 알겠어!</q>"],
        art: A => A.wrap(A.room() + A.jamJar(240, 252, 1, { honey: true }) + A.bear(170, 252, 1, { k: 'G', mood: 'happy' }) + A.sparkles(240, 150), "곰곰이의 생각") },
      { tone: ["warm"],
        text: ["[G는] 꿀에 씨앗을 넣고 동글동글 빚었어요.", "달콤한 꿀 씨앗 떡이 산처럼 쌓였어요.", "<q data-s=\"G\">미안해. 그리고 정말 고마워.</q>"],
        art: A => A.wrap(A.room() + A.table(240, 214, 170) + A.tteok(240, 212, 12) + A.bear(110, 252, 1, { k: 'G', mood: 'shy' }) + A.sparrow(350, 248, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(400, 252, 1, { k: 'J', mood: 'joy', flip: true }), "꿀 씨앗 떡") },
      { tone: ["joyful"], sfx: ["laugh"],
        text: ["숲속 친구들이 모두 굴로 모였지요.", "하나 먹고 하하, 둘 먹고 호호.", "<q data-s=\"J\">[G야], 꿀이 정말 달다!</q>"],
        art: A => A.wrap(A.room() + A.table(240, 214, 200) + A.tteok(240, 212, 9) + A.bear(110, 252, 1, { k: 'G', mood: 'joy' }) + A.crowd(280, 252, .6) + A.mouse(420, 252, 1, { k: 'J', mood: 'joy', flip: true }), "굴속 잔치") },
      { tone: ["joyful"],
        text: ["<q data-s=\"G\">같은 꿀인데 오늘은 정말 달아!</q>", "<q data-s=\"Q\">나눠 먹으면 원래 더 달대.</q>", "[G는] 볼이 빨개지도록 웃었어요."],
        art: A => A.wrap(A.room() + A.bear(170, 252, 1.05, { k: 'G', mood: 'joy' }) + A.sparrow(280, 248, 0.95, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(330, 252, 1.05, { k: 'J', mood: 'joy', flip: true }) + A.sparkles(240, 140), "가장 단 꿀") },
      { tone: ["bright"], sfx: ["flutter"],
        text: ["봄이 오자 셋은 함께 꽃을 찾아다녔어요.", "[Q는] 꽃밭을 알려 주고, [J는] 지름길을 찾았지요.", "꿀단지는 전보다 훨씬 빨리 찼답니다."],
        art: A => A.wrap(A.meadow() + A.flower(60, 240, '#ff7eb6') + A.flower(90, 244, '#ffd34d') + A.flower(380, 240, '#a77bff') + A.bear(200, 252, 1, { k: 'G', mood: 'joy' }) + A.jamJar(260, 252, 1, { honey: true }) + A.sparrow(120, 150, 0.8, { k: 'Q', mood: 'joy', fly: true }) + A.mouse(320, 252, 1, { k: 'J', mood: 'joy', flip: true }), "함께 모은 꿀") },
      { tone: ["joyful"], act: "다 같이 외쳐요: \"내 꿀은 우리 꿀!\"",
        text: ["이제 [G는] 꿀단지가 가득 차면 크게 외쳐요.", "<q data-s=\"G\">내 꿀은 우리 꿀!</q>", "숲속에 달콤한 웃음소리가 퍼졌어요."],
        art: A => A.wrap(A.meadow() + A.bunting() + A.jamJar(230, 252, 1, { honey: true }) + A.jamJar(280, 252, 1, { honey: true }) + A.bear(150, 252, 1.05, { k: 'G', mood: 'joy' }) + A.sparrow(340, 248, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(390, 252, 1, { k: 'J', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 꿀단지 나르기. 쿠션을 꿀단지 삼아 두 손으로 꼭 안고 걸어가, 가족에게 '우리 꿀!' 하며 건네요. 다섯 번 주고받아요.", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>눈 속에 갇혔을 때 [G는] 어떤 마음이었을까요?</li><li>[Q와] [J는] 왜 [G를] 도와주었을까요?</li><li>나눠서 더 즐거웠던 적이 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.table(240, 214, 200) + A.tteok(240, 212, 9) + A.bear(110, 252, 1, { k: 'G', mood: 'joy' }) + A.sparrow(350, 248, 0.9, { k: 'Q', mood: 'joy', flip: true }) + A.mouse(400, 252, 1, { k: 'J', mood: 'joy', flip: true }), "꿀 씨앗 떡 잔치") }
    ]
  },
  {
    id: 'dewdrop', title: "꼬물이의 한 방울 해바라기", theme: "꾸준함", minutes: '9분', inspired: "이솝 「토끼와 거북」·「개미와 베짱이」",
    cast: [{ k: "W", base: "꼬물", kind: "달팽이", icon: "🐌", who: "아이를 추천해요" }, { k: "T", base: "토순", kind: "토끼", icon: "🐰", who: "가족 누구나" }, { k: "Q", base: "짹짹", kind: "참새", icon: "🐦", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(230, 252, 2, 1.05) + A.snail(140, 252, 1, { k: 'W', mood: 'joy' }) + A.bunny(330, 252, 0.95, { k: 'T', mood: 'joy', flip: true }) + A.sparrow(90, 150, 0.8, { k: 'Q', mood: 'joy', fly: true }), "꼬물이의 한 방울 해바라기"),
    pages: [
      { text: ["<h2>[W의] 한 방울 해바라기</h2>", "<p class=\"by\">천천히, 그래도 매일매일!</p>", "<p class=\"src\">이솝 「토끼와 거북」·「개미와 베짱이」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(230, 252, 2, 1.05) + A.snail(140, 252, 1, { k: 'W', mood: 'joy' }) + A.bunny(330, 252, 0.95, { k: 'T', mood: 'joy', flip: true }) + A.sparrow(90, 150, 0.8, { k: 'Q', mood: 'joy', fly: true }), "꼬물이의 한 방울 해바라기") },
      { tone: ["bright"],
        text: ["봄날, [Q가] 해바라기 씨앗 두 알을 물어 왔어요.", "<q data-s=\"Q\">한 알은 [W], 한 알은 [T] 거야!</q>", "<q data-s=\"Q\">여름에 누구 꽃이 더 큰지 보자!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sparrow(220, 150, 0.9, { k: 'Q', mood: 'joy', fly: true }) + A.snail(120, 252, 1, { k: 'W', mood: 'joy' }) + A.bunny(330, 252, 0.95, { k: 'T', mood: 'joy', flip: true }), "씨앗 두 알") },
      { tone: ["playful"], sfx: ["pour"],
        text: ["[T는] 깡충깡충, 눈 깜짝할 새 씨앗을 심었어요.", "물도 한 바가지 콸콸 부었지요.", "<q data-s=\"T\">다 했다! 이제 놀아야지!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.bunny(300, 252, 1, { k: 'T', mood: 'joy' }) + A.can(350, 240, 1, true) + A.drops(380, 236) + A.snail(100, 252, 0.9, { k: 'W', mood: 'happy' }), "깡충깡충 심기") },
      { tone: ["sad", "slow"],
        text: ["[W는] 꼬물꼬물, 한참 걸려 씨앗을 심었어요.", "해가 벌써 언덕 너머로 넘어갔지요.", "<q data-s=\"W\">나는 너무 느려…</q>"],
        art: A => A.wrap(A.sunset() + A.snail(200, 252, 1.05, { k: 'W', mood: 'sad' }) + A.sunflower(250, 252, 0, 1), "꼬물꼬물 심기") },
      { tone: ["warm"], act: "두 손을 오목하게 모아 이슬을 받는 흉내를 내 볼까요?",
        text: ["다음 날 아침, 풀잎마다 이슬이 반짝.", "[W는] 도토리 모자에 이슬을 한 방울 담았어요.", "<q data-s=\"W\">나는 너무 느려도, 한 방울은 줄 수 있어.</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.grass(80, 250) + A.grass(300, 250) + A.snail(180, 252, 1.05, { k: 'W', mood: 'happy' }) + A.dewCap(240, 226) + A.sunflower(290, 252, 0, 1), "이슬 한 방울") },
      { tone: ["playful"],
        text: ["[T는] 그날도 깡충깡충 놀러 다녔어요.", "<q data-s=\"T\">물은 내일 주지 뭐!</q>", "[T의] 씨앗 자리는 바짝바짝 말라 갔어요."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.bunny(200, 252, 1, { k: 'T', mood: 'joy' }) + A.butterflies() + A.sunflower(380, 252, -1, 1), "내일 주지 뭐") },
      { tone: ["bright"], sfx: ["sprout"],
        text: ["열흘 뒤, [W의] 자리에서 새싹이 쏙!", "[T의] 자리에서도 겨우 쏙.", "<q data-s=\"T\">봐, 나도 났어! 물은 안 줘도 돼.</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(150, 252, 0, 1.3) + A.sunflower(300, 252, 0, 1.0) + A.snail(90, 252, 0.95, { k: 'W', mood: 'joy' }) + A.bunny(360, 252, 0.95, { k: 'T', mood: 'happy', flip: true }), "새싹") },
      { tone: ["calm"],
        text: ["어느 날은 아침부터 졸음이 쏟아졌어요.", "<q data-s=\"W\">오늘만 쉴까… 아니야, 한 방울만!</q>", "[W는] 눈을 비비며 언덕을 올랐어요."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.snail(160, 252, 1, { k: 'W', mood: 'shy' }) + A.zzz(200, 150) + A.dewCap(220, 228) + A.sunflower(300, 252, 1, 0.9), "졸린 아침") },
      { tone: ["playful"],
        text: ["<q data-s=\"T\">[W야], 같이 술래잡기 하자!</q>", "<q data-s=\"W\">좋아! 물 주고 바로 갈게.</q>", "[W는] 물을 주고 나서 신나게 놀았답니다."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.bunny(330, 252, 1, { k: 'T', mood: 'joy', flip: true }) + A.snail(160, 252, 1, { k: 'W', mood: 'joy' }) + A.sunflower(240, 252, 1, 1), "놀자는 친구") },
      { tone: ["tense", "slow"], act: "꼬물이처럼 아주아주 천천히 걸어 볼까요? 꼬물꼬물!",
        text: ["해님이 쨍쨍, 땅이 뜨거운 날이었어요.", "[W의] 걸음은 더 느려졌어요.", "<q data-s=\"W\">나는 너무 느려… 그래도 한 방울!</q>"],
        art: A => A.wrap(A.meadow() + A.sun(380, 30) + A.snail(170, 252, 1, { k: 'W', mood: 'sad' }) + A.dewCap(230, 228) + A.sunflower(300, 252, 1, 1.1), "뜨거운 날") },
      { tone: ["puzzled"],
        text: ["[W의] 해바라기는 날마다 손가락만큼 자랐어요.", "[T의] 해바라기는 고개를 푹 숙였어요.", "<q data-s=\"T\">어? 내 꽃은 왜 이러지?</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(140, 252, 2, 0.85) + `<g transform="rotate(35 320 252)">` + A.sunflower(320, 252, 1, 1) + `</g>` + A.snail(70, 252, 0.95, { k: 'W', mood: 'joy' }) + A.bunny(400, 252, 0.95, { k: 'T', mood: 'sad', flip: true }), "자라는 키") },
      { tone: ["sad"],
        text: ["여름이 되자 비가 한 방울도 오지 않았어요.", "[T의] 해바라기 잎이 바스락 말라 버렸어요.", "<q data-s=\"T\">으앙, 내 해바라기!</q>"],
        art: A => A.wrap(A.sky('#ffd9a0', '#fff1d6', '#d9c27a') + A.sun(380, 30) + A.sunflower(320, 252, -1, 1.6) + A.bunny(240, 252, 1, { k: 'T', mood: 'cry' }), "가뭄") },
      { tone: ["sad", "slow"],
        text: ["[W의] 해바라기도 목이 말라 보였어요.", "<q data-s=\"W\">이슬 한 방울로는 모자라.</q>", "<q data-s=\"W\">나는 너무 느려… 어떡하지?</q>"],
        art: A => A.wrap(A.sky('#ffd9a0', '#fff1d6', '#d9c27a') + `<g transform="rotate(18 220 252)">` + A.sunflower(220, 252, 2, 0.9) + `</g>` + A.snail(120, 252, 1, { k: 'W', mood: 'cry' }), "꼬물이의 걱정") },
      { tone: ["calm", "slow"], act: "꼬물이는 무엇을 생각해 냈을까요?",
        text: ["그날 밤 [W는] 잠들지 않고 풀잎을 보았어요.", "풀잎마다 이슬이 또르르 맺혔어요.", "<q data-s=\"W\">풀잎을 모으면 이슬도 모이겠다!</q>"],
        art: A => A.wrap(A.night() + A.stars() + A.grass(120, 250) + A.grass(200, 252) + A.drops(150, 214) + A.snail(260, 252, 1, { k: 'W', mood: 'happy' }) + A.sparkles(200, 170), "풀잎 이슬") },
      { tone: ["warm"], sfx: ["drip"],
        text: ["[W는] 넓은 잎을 비스듬히 줄줄이 세웠어요.", "이슬이 쪼르르 굴러 꽃 밑으로 모였어요.", "천천히, 하나씩, 밤마다 잎 하나씩 더."],
        art: A => A.wrap(A.night() + A.stars() + A.leafUmbrella(120, 200, .8, 50) + A.leafUmbrella(170, 206, .8, 50) + A.drops(210, 236) + A.sunflower(240, 252, 2, 0.9) + A.snail(330, 252, 0.95, { k: 'W', mood: 'happy', flip: true }), "이슬 길") },
      { tone: ["warm"], act: "토순이처럼 깡충, 꼬물이처럼 꼬물! 번갈아 해 볼까요?",
        text: ["<q data-s=\"T\">[W야], 나도 도울래. 나는 빠르잖아!</q>", "[T는] 깡충깡충 넓은 잎을 날라 왔어요.", "<q data-s=\"W\">좋아! 그럼 나는 꼼꼼하게 세울게.</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.leafUmbrella(130, 200, .8, 50) + A.sunflower(200, 252, 2, 0.9) + A.bunny(300, 252, 1, { k: 'T', mood: 'joy', flip: true }) + A.snail(110, 252, 0.9, { k: 'W', mood: 'joy' }), "토순이도 함께") },
      { tone: ["warm"],
        text: ["[T는] 남은 씨앗을 다시 심었어요.", "<q data-s=\"T\">이번엔 날마다 한 방울씩 줄 거야.</q>", "둘은 날마다 이슬 길을 돌보았지요."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(150, 252, 2, 0.9) + A.sunflower(320, 252, 0, 1.2) + A.bunny(380, 252, 0.95, { k: 'T', mood: 'happy', flip: true }) + A.snail(60, 252, 0.9, { k: 'W', mood: 'happy' }) + A.dewCap(360, 222), "새 씨앗") },
      { tone: ["joyful"], sfx: ["sparkle"],
        text: ["늦여름, [W의] 해바라기가 활짝 피었어요.", "숲에서 제일 키가 크고 환한 꽃이었지요.", "<q data-s=\"Q\">와! 우리 숲 최고의 해바라기야!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(220, 252, 2, 1.15) + A.snail(140, 252, 1, { k: 'W', mood: 'joy' }) + A.sparrow(330, 160, 0.9, { k: 'Q', mood: 'joy', fly: true, flip: true }) + A.sparkles(280, 120), "가장 큰 해바라기") },
      { tone: ["warm"],
        text: ["그 옆에서 [T의] 새 해바라기도 쑥쑥.", "<q data-s=\"T\">느려도 날마다 하니까 되는구나!</q>", "[W는] 빙그레 웃었어요."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(170, 252, 2, 1.1) + A.sunflower(270, 252, 1, 1) + A.bunny(350, 252, 1, { k: 'T', mood: 'joy', flip: true }) + A.snail(80, 252, 0.95, { k: 'W', mood: 'joy' }), "작은 새 꽃") },
      { tone: ["warm"],
        text: ["가을, 해바라기에 씨앗이 까맣게 가득 찼어요.", "[W는] 친구들에게 씨앗을 한 알씩 나눠 주었어요.", "<q data-s=\"W\">날마다 한 방울씩, 잊지 마!</q>"],
        art: A => A.wrap(A.autumn() + A.sunflower(200, 252, 2, 1.05) + A.snail(120, 252, 0.95, { k: 'W', mood: 'joy' }) + A.bunny(300, 252, 0.9, { k: 'T', mood: 'joy', flip: true }) + A.crowd(340, 252, .55), "씨앗 나누기") },
      { tone: ["warm"], act: "다 같이 말해요: \"천천히, 그래도 매일매일!\"",
        text: ["이제 [W는] 느린 게 하나도 부끄럽지 않아요.", "<q data-s=\"W\">천천히, 그래도 매일매일!</q>", "언덕 위 해바라기들이 고개를 끄덕끄덕."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.sunflower(120, 252, 2, 0.95) + A.sunflower(200, 252, 2, 1.05) + A.sunflower(280, 252, 2, 0.95) + A.snail(360, 252, 1, { k: 'W', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 이슬 나르기. 숟가락에 콩 한 알을 올리고 천천히 걸어 화분(또는 그릇)까지 옮겨요. 떨어뜨리지 않고 다섯 번!", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>해바라기가 말라 버렸을 때 [T는] 어떤 마음이었을까요?</li><li>[W의] 해바라기는 왜 가장 크게 자랐을까요?</li><li>나는 날마다 조금씩 하는 일이 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.sunflower(130, 252, 2, 0.9) + A.sunflower(210, 252, 2, 1) + A.sunflower(290, 252, 2, 0.9) + A.snail(60, 252, 0.9, { k: 'W', mood: 'joy' }) + A.bunny(370, 252, 0.95, { k: 'T', mood: 'joy', flip: true }), "해바라기 언덕") }
    ]
  },
  {
    id: 'potato', title: "영차영차 커다란 고구마", theme: "협동", minutes: '9분', inspired: "러시아 옛이야기 「커다란 순무」·이솝 「막대기 묶음」",
    cast: [{ k: "J", base: "찍찍", kind: "아기 생쥐", icon: "🐭", who: "아이를 추천해요" }, { k: "H", base: "할머니", kind: "토끼", full: "토끼 할머니", icon: "🐰", who: "엄마나 할머니를 추천해요" }, { k: "G", base: "곰곰", kind: "아기곰", icon: "🐻", who: "아빠를 추천해요" }, { k: "O", base: "노랑", kind: "아기 오리", icon: "🐥", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(90, 252, 0.8, { out: true, rot: -10 }) + A.bear(200, 252, 1, { k: 'G', mood: 'joy', flip: true }) + A.granny(255, 252, 0.9, { k: 'H', mood: 'joy', flip: true }) + A.duck(305, 252, 0.85, { k: 'O', mood: 'joy', flip: true }) + A.mouse(350, 252, 1, { k: 'J', mood: 'joy', flip: true }), "영차영차 커다란 고구마"),
    pages: [
      { text: ["<h2>영차영차 커다란 고구마</h2>", "<p class=\"by\">하나 둘 셋, 영차! 쑤욱!</p>", "<p class=\"src\">러시아 옛이야기 「커다란 순무」·이솝 「막대기 묶음」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(90, 252, 0.8, { out: true, rot: -10 }) + A.bear(200, 252, 1, { k: 'G', mood: 'joy', flip: true }) + A.granny(255, 252, 0.9, { k: 'H', mood: 'joy', flip: true }) + A.duck(305, 252, 0.85, { k: 'O', mood: 'joy', flip: true }) + A.mouse(350, 252, 1, { k: 'J', mood: 'joy', flip: true }), "영차영차 커다란 고구마") },
      { tone: ["warm"],
        text: ["토끼 할머니 밭에 고구마 줄기가 무성했어요.", "<q data-s=\"H\">가을 잔치 때 군고구마를 구워야지!</q>", "그중 한 줄기는 유난히 굵었지요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, {  }) + A.granny(220, 252, 1, { k: 'H', mood: 'joy', flip: true }), "고구마 밭") },
      { tone: ["playful"], sfx: ["pull"],
        text: ["[H는] 굵은 줄기를 잡고 당겼어요.", "<q data-s=\"H\">영차영차!</q>", "영차영차! 그래도 꿈쩍 안 해."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.granny(170, 252, 1, { k: 'H', mood: 'pout', flip: true }), "할머니 혼자") },
      { tone: ["playful"], sfx: ["pull"], act: "곰곰이처럼 줄을 잡고 '영차영차' 당기는 흉내를 내 볼까요?",
        text: ["지나가던 [G가] 소매를 걷었어요.", "<q data-s=\"G\">저는 힘이 세요. 저 혼자 할게요!</q>", "영차영차! 그래도 꿈쩍 안 해."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.bear(180, 252, 1.05, { k: 'G', mood: 'pout', flip: true }) + A.granny(320, 252, 0.95, { k: 'H', mood: 'happy', flip: true }), "곰곰이 혼자") },
      { tone: ["playful"],
        text: ["[O가] 뒤뚱뒤뚱 달려왔어요.", "<q data-s=\"O\">내가 줄기 끝을 잡을게!</q>", "[G는] 앞에서, [O는] 옆에서 저마다 당겼어요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.bear(180, 252, 1.05, { k: 'G', mood: 'pout', flip: true }) + A.duck(230, 252, 0.95, { k: 'O', mood: 'happy' }) + A.granny(360, 252, 0.9, { k: 'H', flip: true }), "노랑이도 왔어요") },
      { tone: ["tense"], sfx: ["pull"],
        text: ["[G는] 이쪽으로, [O는] 저쪽으로 당겼어요.", "영차영차! 그래도 꿈쩍 안 해.", "<q data-s=\"O\">[G야], 네가 반대로 당기잖아!</q>"],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.bear(180, 252, 1.05, { k: 'G', mood: 'pout', flip: true }) + A.duck(250, 252, 0.95, { k: 'O', mood: 'pout' }), "따로따로") },
      { tone: ["sad"],
        text: ["<q data-s=\"G\">아니야, 네가 반대로 당기잖아!</q>", "둘은 줄기를 놓고 얼굴을 붉혔어요.", "[H는] 한숨을 푹 쉬었지요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, {  }) + A.bear(180, 252, 1.05, { k: 'G', mood: 'pout' }) + A.duck(290, 252, 0.95, { k: 'O', mood: 'pout', flip: true }) + A.granny(390, 252, 0.9, { k: 'H', mood: 'sad', flip: true }), "다툼") },
      { tone: ["tense"],
        text: ["그때 풀숲에서 [J가] 쪼르르 나왔어요.", "<q data-s=\"J\">저도 도울게요!</q>", "<q data-s=\"G\">너처럼 작은 애가 뭘 하겠어?</q>"],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, {  }) + A.grass(330, 252) + A.mouse(300, 252, 1.1, { k: 'J', mood: 'happy', flip: true }) + A.bear(180, 252, 1.05, { k: 'G', mood: 'pout' }), "작은 찍찍이") },
      { tone: ["sad"], sfx: ["pull"],
        text: ["[J는] 귀까지 빨개졌어요.", "그래도 줄기 맨 끝을 꼭 잡았어요.", "영차영차! 그래도 꿈쩍 안 해."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.bear(160, 252, 1.05, { k: 'G', mood: 'pout', flip: true }) + A.duck(230, 252, 0.95, { k: 'O', mood: 'pout', flip: true }) + A.mouse(290, 252, 1.05, { k: 'J', mood: 'shy', flip: true }), "작아도") },
      { tone: ["sad", "slow"],
        text: ["어느새 해가 뉘엿뉘엿 졌어요.", "<q data-s=\"H\">잔치는 내일인데… 이걸 어쩌나.</q>", "모두 털썩 주저앉았어요."],
        art: A => A.wrap(A.sunset() + A.fence(260, 520, 236) + A.potato(70, 252, 1, {  }) + A.bear(170, 252, 1, { k: 'G', mood: 'sad' }) + A.duck(240, 252, 0.9, { k: 'O', mood: 'sad' }) + A.granny(330, 252, 0.9, { k: 'H', mood: 'sad', flip: true }) + A.mouse(400, 252, 1, { k: 'J', mood: 'sad', flip: true }), "해 질 녘") },
      { tone: ["sad"], sfx: ["pop"],
        text: ["[G가] 혼자 한 번 더 힘껏 당겼어요.", "뚝! 줄기 하나가 끊어져 버렸어요.", "<q data-s=\"G\">으앙, 내가 다 망쳤어…</q>"],
        art: A => A.wrap(A.sunset() + A.fence(260, 520, 236) + A.potato(70, 252, 1, {  }) + A.bear(190, 252, 1.05, { k: 'G', mood: 'cry' }) + A.ouch(140, 200), "뚝!") },
      { tone: ["calm"], act: "왜 고구마가 꿈쩍도 안 했을까요?",
        text: ["[J는] 아까 일을 곰곰이 떠올렸어요.", "<q data-s=\"J\">우리, 한 번도 같이 당긴 적이 없어요.</q>", "<q data-s=\"J\">모두 따로따로, 다른 쪽으로 당겼어요.</q>"],
        art: A => A.wrap(A.sunset() + A.mouse(200, 252, 1.2, { k: 'J', mood: 'happy' }) + A.thought(310, 110, A.bear(290, 140, .35, { k: 'X', mood: 'pout', flip: true }) + A.duck(335, 140, .35, { k: 'X', mood: 'pout' })), "찍찍이가 본 것") },
      { tone: ["warm"], act: "옆 사람과 팔짱을 꼭 껴서 하나로 묶여 볼까요?",
        text: ["[J는] 나뭇가지 하나를 똑 부러뜨렸어요.", "그다음 다섯 개를 묶었더니 안 부러졌어요.", "<q data-s=\"J\">우리도 이렇게 하나로 묶여요!</q>"],
        art: A => A.wrap(A.sunset() + A.sticks(150, 236, 1, true) + A.sticks(270, 236, 5) + A.mouse(210, 252, 1.15, { k: 'J', mood: 'joy' }) + A.bear(370, 252, 0.95, { k: 'G', mood: 'happy', flip: true }), "나뭇가지 묶음") },
      { tone: ["warm"],
        text: ["<q data-s=\"J\">힘센 [G는] 맨 앞, 할머니는 그다음.</q>", "<q data-s=\"J\">[O는] 할머니 허리, 저는 맨 끝!</q>", "<q data-s=\"J\">그리고 하나 둘 셋에, 모두 같은 쪽으로요!</q>"],
        art: A => A.wrap(A.night() + A.stars() + A.campfire(210, 252) + A.mouse(120, 252, 1.1, { k: 'J', mood: 'joy' }) + A.bear(300, 252, 0.95, { k: 'G', mood: 'happy', flip: true }) + A.duck(370, 252, 0.9, { k: 'O', mood: 'happy', flip: true }) + A.granny(430, 252, 0.85, { k: 'H', mood: 'joy', flip: true }), "한 줄로") },
      { tone: ["tense"],
        text: ["다음 날 아침, 모두 한 줄로 섰어요.", "[G는] 줄기를, [H는] [G를] 잡았어요.", "맨 끝에서 [J가] [O의] 꼬리를 꼭 잡았어요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true }) + A.bear(160, 252, 1, { k: 'G', mood: 'happy', flip: true }) + A.granny(215, 252, 0.9, { k: 'H', mood: 'happy', flip: true }) + A.duck(262, 252, 0.85, { k: 'O', mood: 'happy', flip: true }) + A.mouse(305, 252, 1, { k: 'J', mood: 'happy', flip: true }), "다음 날 아침") },
      { tone: ["tense"], sfx: ["pull"], act: "다 같이 세어요! 하나, 둘, 셋, 영차!",
        text: ["<q data-s=\"J\">하나, 둘, 셋!</q>", "영차! 줄기가 팽팽해졌어요.", "땅이 들썩들썩 움직였어요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(70, 252, 1, { rope: true, peek: true }) + A.bear(160, 252, 1, { k: 'G', mood: 'pout', flip: true }) + A.granny(215, 252, 0.9, { k: 'H', mood: 'pout', flip: true }) + A.duck(262, 252, 0.85, { k: 'O', mood: 'pout', flip: true }) + A.mouse(305, 252, 1, { k: 'J', mood: 'pout', flip: true }), "하나 둘 셋") },
      { tone: ["joyful"], sfx: ["boing", "thud"],
        text: ["한 번 더! 하나 둘 셋, 영차!", "쑤우우욱! 커다란 고구마가 튀어나왔어요.", "모두 엉덩방아를 쿵 찧었지요."],
        art: A => A.wrap(A.meadow() + A.fence(260, 520, 236) + A.potato(90, 252, 0.9, { out: true, rot: -12 }) + A.bear(200, 252, 1, { k: 'G', mood: 'joy' }) + A.granny(255, 252, 0.9, { k: 'H', mood: 'joy' }) + A.duck(305, 252, 0.85, { k: 'O', mood: 'joy' }) + A.mouse(350, 252, 1, { k: 'J', mood: 'joy' }) + A.dust(160, 240), "쑤우욱!") },
      { tone: ["joyful"], act: "고구마처럼 바닥에서 데굴데굴 굴러 볼까요?",
        text: ["고구마가 너무 커서 들 수가 없었어요.", "<q data-s=\"J\">이번에도 다 같이 굴려요!</q>", "데굴데굴, 마을까지 고구마가 굴러갔어요."],
        art: A => A.wrap(A.meadow() + A.trail() + A.potato(200, 252, 0.85, { out: true, rot: 30 }) + A.bear(310, 252, 1, { k: 'G', mood: 'joy', flip: true }) + A.duck(370, 252, 0.85, { k: 'O', mood: 'joy', flip: true }) + A.mouse(110, 252, 1, { k: 'J', mood: 'joy' }), "데굴데굴") },
      { tone: ["warm"],
        text: ["모닥불에 고구마를 노릇노릇 구웠어요.", "달콤한 냄새가 온 마을에 퍼졌어요.", "<q data-s=\"G\">[J야], 아까는 미안해. 네 덕분이야.</q>"],
        art: A => A.wrap(A.sunset() + A.campfire(200, 252) + A.steam(200, 190) + A.bear(110, 252, 1, { k: 'G', mood: 'shy' }) + A.mouse(290, 252, 1.05, { k: 'J', mood: 'joy', flip: true }) + A.crowd(330, 252, .55), "군고구마 잔치") },
      { tone: ["warm"],
        text: ["<q data-s=\"J\">아니야. 모두 함께여서 된 거야.</q>", "<q data-s=\"H\">맞아. 맨 끝 작은 손이 꼭 필요했단다.</q>", "[J는] 꼬리를 살랑살랑 흔들었어요."],
        art: A => A.wrap(A.sunset() + A.campfire(200, 252) + A.granny(120, 252, 0.95, { k: 'H', mood: 'joy' }) + A.mouse(280, 252, 1.1, { k: 'J', mood: 'joy', flip: true }) + A.duck(350, 252, 0.9, { k: 'O', mood: 'joy', flip: true }), "맨 끝 작은 손") },
      { tone: ["joyful"], act: "다 같이 외쳐요: \"하나 둘 셋, 영차! 쑤욱!\"",
        text: ["그 뒤로 마을에 무거운 일이 생기면", "모두 한 줄로 서서 이렇게 외쳐요.", "<q data-s=\"J\">하나 둘 셋, 영차! 쑤욱!</q>"],
        art: A => A.wrap(A.meadow() + A.bunting() + A.potato(80, 252, 0.7, { out: true }) + A.bear(190, 252, 1, { k: 'G', mood: 'joy', flip: true }) + A.granny(245, 252, 0.9, { k: 'H', mood: 'joy', flip: true }) + A.duck(292, 252, 0.85, { k: 'O', mood: 'joy', flip: true }) + A.mouse(335, 252, 1, { k: 'J', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 고구마 뽑기 놀이. 한 사람이 바닥에 엎드려 '고구마'가 되고, 나머지가 한 줄로 허리를 잡아요. '하나 둘 셋, 영차!'에 맞춰 살살 당겨요. 세게 당기지 않기!", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>'너처럼 작은 애가 뭘 하겠어?' 소리를 들었을 때 [J는] 어떤 마음이었을까요?</li><li>처음에는 왜 고구마가 꿈쩍도 안 했을까요?</li><li>우리 가족이 힘을 모아 해낸 일은 무엇이 있나요?</li></ol>"], art: A => A.wrap(A.sunset() + A.bunting() + A.campfire(220, 252) + A.bear(110, 252, 1, { k: 'G', mood: 'joy' }) + A.granny(160, 252, 0.9, { k: 'H', mood: 'joy' }) + A.mouse(300, 252, 1.05, { k: 'J', mood: 'joy', flip: true }) + A.duck(360, 252, 0.9, { k: 'O', mood: 'joy', flip: true }), "군고구마 잔치") }
    ]
  },
  {
    id: 'firefly', title: "사자 뭉치와 작은 불빛", theme: "고마움", minutes: '9분', inspired: "이솝 「사자와 생쥐」·옛이야기 「은혜 갚은 까치」",
    cast: [{ k: "L", base: "뭉치", kind: "아기 사자", icon: "🦁", who: "아이를 추천해요" }, { k: "Q", base: "짹짹", kind: "참새", icon: "🐦", who: "가족 누구나" }, { k: "M", base: "엄마", kind: "사자", full: "엄마 사자", icon: "🦁", who: "엄마나 아빠를 추천해요" }],
    cover: A => A.wrap(A.sunset() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 2) + A.fireflies(10) + A.lion(190, 252, 1.05, { k: 'L', mood: 'joy' }) + A.sparrow(300, 196, 0.8, { k: 'Q', mood: 'joy', flip: true }), "사자 뭉치와 작은 불빛"),
    pages: [
      { text: ["<h2>사자 [L]와 작은 불빛</h2>", "<p class=\"by\">작은 친구, 큰 고마움!</p>", "<p class=\"src\">이솝 「사자와 생쥐」·옛이야기 「은혜 갚은 까치」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.sunset() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 2) + A.fireflies(10) + A.lion(190, 252, 1.05, { k: 'L', mood: 'joy' }) + A.sparrow(300, 196, 0.8, { k: 'Q', mood: 'joy', flip: true }), "사자 뭉치와 작은 불빛") },
      { tone: ["bright"],
        text: ["[L*는] 숲에서 제일 큰 아기예요.", "<q data-s=\"L\">어흥! 나는 크니까 혼자서도 다 해!</q>", "갈기가 바람에 멋지게 휘날렸지요."],
        art: A => A.wrap(A.meadow() + A.rock(200, 250, 1.6) + A.lion(200, 214, 1.05, { k: 'L', mood: 'joy' }), "꼬마 왕") },
      { tone: ["calm"],
        text: ["<q data-s=\"M\">[L야], 해 지면 숲 깊이 가지 마라.</q>", "<q data-s=\"M\">밤 숲엔 안개가 길을 지운단다.</q>", "<q data-s=\"L\">걱정 마요. 나는 크니까 혼자서도 다 해!</q>"],
        art: A => A.wrap(A.den() + A.meadow() + A.lioness(330, 252, 1, { k: 'M', mood: 'happy', flip: true }) + A.lion(190, 252, 1, { k: 'L', mood: 'joy' }), "엄마의 당부") },
      { tone: ["playful"],
        text: ["나뭇가지 위에서 [Q가] 노래해요.", "<q data-s=\"Q\">안녕, [L야]! 같이 놀래?</q>", "<q data-s=\"L\">너처럼 작은 애랑? 하하, 싫어!</q>"],
        art: A => A.wrap(A.meadow() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 2) + A.sparrow(420, 150, 0.8, { k: 'Q', mood: 'happy', flip: true }) + A.lion(170, 252, 1, { k: 'L', mood: 'joy' }), "작은 짹짹이") },
      { tone: ["tense"], sfx: ["roar"], act: "다 같이 사자처럼 '어흥!' 해 볼까요? 아기 새가 놀라지 않게 작게!",
        text: ["[L는] 힘자랑하려고 크게 울부짖었어요.", "<q data-s=\"L\">어흐으응!</q>", "후드득! [Q의] 둥지가 흔들흔들."],
        art: A => A.wrap(A.meadow() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(396, 178, .9, 2) + A.gust(250, 150, .8) + A.sparrow(440, 120, 0.8, { k: 'Q', mood: 'cry', fly: true, flip: true }) + A.lion(150, 252, 1.05, { k: 'L', mood: 'joy' }), "어흐응!") },
      { tone: ["tense"],
        text: ["<q data-s=\"Q\">[L야], 아기 새들이 놀라잖아.</q>", "<q data-s=\"L\">흥, 나는 크니까 혼자서도 다 해!</q>", "[L는] 휙 돌아서 숲 깊이 뛰어갔어요."],
        art: A => A.wrap(A.meadow() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 2) + A.sparrow(420, 150, 0.8, { k: 'Q', mood: 'sad', flip: true }) + A.lion(120, 252, 1, { k: 'L', mood: 'pout', flip: true }) + A.dust(200, 244), "짹짹이의 부탁") },
      { tone: ["playful"],
        text: ["노랑나비가 팔랑팔랑 날아갔어요.", "[L는] 나비를 쫓아 더 깊이, 더 깊이.", "어느새 해가 꼴깍 넘어갔지요."],
        art: A => A.wrap(A.sunset() + A.tree(-60, 240, 1.1) + A.tree(460, 240, 1.1) + A.butterflies(3) + A.lion(220, 252, 1, { k: 'L', mood: 'joy' }), "노랑나비") },
      { tone: ["tense", "slow"],
        text: ["하얀 안개가 스멀스멀 몰려왔어요.", "나무도 길도 하나도 보이지 않았어요.", "<q data-s=\"L\">어… 우리 집이 어느 쪽이지?</q>"],
        art: A => A.wrap(A.darkWood() + A.fog() + A.lion(200, 252, 1, { k: 'L', mood: 'sad' }), "안개") },
      { tone: ["sad"], sfx: ["roar"],
        text: ["<q data-s=\"L\">어흥! 나는 크니까 혼자서도 다 해!</q>", "큰 소리는 안개 속으로 사라져 버렸지요.", "대답하는 소리는 하나도 없었지요."],
        art: A => A.wrap(A.darkWood() + A.fog() + A.lion(200, 252, 1.05, { k: 'L', mood: 'pout' }), "하나, 어흥") },
      { tone: ["sad"],
        text: ["[L는] 힘껏 달렸어요.", "그런데 같은 나무를 또 지나쳤어요.", "<q data-s=\"L\">또 이 나무야…</q>"],
        art: A => A.wrap(A.darkWood() + A.fog() + A.dust(150, 244) + A.lion(240, 252, 1, { k: 'L', mood: 'sad' }), "둘, 달리기") },
      { tone: ["sad", "slow"], sfx: ["slip"],
        text: ["높이 올라가 보려고 나무를 탔어요.", "하지만 몸이 무거워 쭈르륵 미끄러졌어요.", "<q data-s=\"L\">크다고 다 되는 게 아니구나…</q>"],
        art: A => A.wrap(A.darkWood() + A.fog() + A.lion(130, 252, 1, { k: 'L', mood: 'cry' }) + A.ouch(110, 160), "셋, 나무 오르기") },
      { tone: ["sad", "slow"], sfx: ["owl"], act: "뭉치 마음은 지금 어떨까요?",
        text: ["[L는] 나무 밑에 동그랗게 웅크렸어요.", "부엉, 부엉. 바람 소리도 무서웠어요.", "<q data-s=\"L\">엄마… 누가 좀 도와줘요.</q>"],
        art: A => A.wrap(A.darkWood() + A.fog() + A.stars(10) + A.lion(160, 252, 0.95, { k: 'L', mood: 'cry' }), "혼자인 밤") },
      { tone: ["warm"], sfx: ["chick"],
        text: ["그때 머리 위에서 작은 노래가 들려요.", "<q data-s=\"Q\">짹, 짹짹! [L야], 여기야!</q>", "[Q가] 반딧불이 친구들을 데려왔어요."],
        art: A => A.wrap(A.darkWood() + A.fireflies(16) + A.lion(160, 252, 0.95, { k: 'L', mood: 'happy' }) + A.sparrow(290, 150, 0.8, { k: 'Q', mood: 'joy', fly: true, flip: true }), "작은 노랫소리") },
      { tone: ["calm", "slow"], act: "손가락을 반짝반짝, 사자처럼 살금살금 걸어 볼까요?",
        text: ["<q data-s=\"Q\">불빛만 따라와. 천천히!</q>", "반딧불이들이 동그랗게 길을 비췄어요.", "[L는] 작은 불빛을 따라 한 걸음씩 걸었어요."],
        art: A => A.wrap(A.darkWood() + A.fireflies(20) + A.trail() + A.lion(140, 252, 0.95, { k: 'L', mood: 'happy' }) + A.sparrow(290, 160, 0.8, { k: 'Q', mood: 'joy', fly: true }), "불빛 길") },
      { tone: ["warm", "slow"],
        text: ["드디어 동굴 앞에서 [M가] 달려왔어요.", "<q data-s=\"M\">[L야]! 얼마나 찾았는지 몰라.</q>", "[L는] 엄마 품에 꼭 안겼어요."],
        art: A => A.wrap(A.night() + A.den() + A.fireflies(8) + A.lioness(200, 252, 1, { k: 'M', mood: 'cry' }) + A.lion(260, 252, 0.9, { k: 'L', mood: 'cry', flip: true }), "엄마 품") },
      { tone: ["warm"],
        text: ["[L는] 뒤를 돌아 [Q를] 찾았어요.", "<q data-s=\"L\">아까 놀려서 미안해. 그리고 정말 고마워.</q>", "<q data-s=\"Q\">우린 친구잖아!</q>"],
        art: A => A.wrap(A.night() + A.den() + A.fireflies(8) + A.lion(200, 252, 1, { k: 'L', mood: 'shy' }) + A.sparrow(300, 200, 0.85, { k: 'Q', mood: 'joy', flip: true }), "고마워") },
      { tone: ["calm"], act: "뭉치는 무엇을 할까요?",
        text: ["<q data-s=\"L\">엄마, 나도 [Q를] 돕고 싶어요.</q>", "<q data-s=\"M\">어떻게 도울지 스스로 생각해 보렴.</q>", "[L는] 흔들리던 둥지를 떠올렸어요."],
        art: A => A.wrap(A.night() + A.den() + A.lioness(110, 252, 1, { k: 'M', mood: 'happy' }) + A.lion(230, 252, 1, { k: 'L', mood: 'happy' }) + A.thought(330, 110, A.nest(330, 125, .8, 2)), "뭉치의 생각") },
      { tone: ["joyful"],
        text: ["다음 날, [L는] 큰 발로 마른 풀을 모았어요.", "높은 가지는 [Q가], 무거운 가지는 [L가].", "둥지는 전보다 훨씬 튼튼해졌답니다."],
        art: A => A.wrap(A.meadow() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 3) + A.sparrow(380, 150, 0.8, { k: 'Q', mood: 'joy', fly: true, flip: true }) + A.lion(200, 252, 1, { k: 'L', mood: 'joy' }) + A.pile(240, 250, 5, .8), "튼튼한 둥지") },
      { tone: ["tense"], sfx: ["rain"],
        text: ["며칠 뒤 비바람이 몰아쳤어요.", "하지만 튼튼한 둥지는 끄떡없었지요.", "[L는] 나무 아래서 둥지를 지켜 주었어요."],
        art: A => A.wrap(A.rainy() + A.rain() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 3) + A.lion(220, 252, 1, { k: 'L', mood: 'happy' }), "비바람") },
      { tone: ["joyful"],
        text: ["<q data-s=\"Q\">[L야], 넌 정말 마음이 큰 친구야.</q>", "<q data-s=\"L\">너는 작지만 정말 큰 친구야.</q>", "둘은 마주 보고 웃었어요."],
        art: A => A.wrap(A.meadow() + A.rainbow() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 3) + A.lion(200, 252, 1, { k: 'L', mood: 'joy' }) + A.sparrow(270, 200, 0.8, { k: 'Q', mood: 'joy', flip: true }), "작고 큰 친구") },
      { tone: ["warm"], act: "다 같이 말해요: \"작은 친구, 큰 고마움!\"",
        text: ["이제 [L는] 크게 울부짖지 않아요.", "대신 다정하게 이렇게 말하지요.", "<q data-s=\"L\">작은 친구, 큰 고마움!</q>"],
        art: A => A.wrap(A.sunset() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 3) + A.lion(200, 252, 1, { k: 'L', mood: 'joy' }) + A.sparrow(260, 196, 0.8, { k: 'Q', mood: 'joy', flip: true }) + A.lioness(90, 252, 0.95, { k: 'M', mood: 'joy' }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 반딧불이 길 따라가기. 어른이 손전등이나 반짝이는 손가락으로 앞장서면, 아이는 사자처럼 네 발로 살금살금 따라가요. 불빛이 멈추면 '어흥' 대신 '고마워!'", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>안개 속에서 길을 잃었을 때 [L는] 어떤 마음이었을까요?</li><li>[Q는] 놀림을 받았는데도 왜 [L를] 도와주었을까요?</li><li>나를 도와준 사람에게 어떻게 고마움을 전할 수 있을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.bigTree(330, 252, 1.05) + `<path d="M350,196 L404,176" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/>` + A.nest(404, 178, .9, 3) + A.lioness(90, 252, 0.95, { k: 'M', mood: 'joy' }) + A.lion(200, 252, 1, { k: 'L', mood: 'joy' }) + A.sparrow(262, 196, 0.8, { k: 'Q', mood: 'joy', flip: true }), "작은 친구와 큰 친구") }
    ]
  },
  {
    id: 'bridge', title: "콩닥콩닥 외나무다리", theme: "용기", minutes: '9분', inspired: "노르웨이 옛이야기 「염소 삼형제」",
    cast: [{ k: "N", base: "나비", kind: "아기 고양이", icon: "🐱", who: "아이를 추천해요" }, { k: "P", base: "삐약", kind: "병아리", icon: "🐤", who: "가족 누구나" }, { k: "B", base: "투덜", kind: "두꺼비", icon: "🐸", who: "아빠나 할아버지를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(185, 212, 0.9, { k: 'N', mood: 'joy' }) + A.chick(60, 252, 1, { k: 'P', mood: 'joy' }) + A.hat(63, 200, 0) + A.toad(300, 266, 0.85, { k: 'B', brown: true, mood: 'joy', flip: true }), "콩닥콩닥 외나무다리"),
    pages: [
      { text: ["<h2>콩닥콩닥 외나무다리</h2>", "<p class=\"by\">콩닥콩닥, 그래도 한 걸음!</p>", "<p class=\"src\">노르웨이 옛이야기 「염소 삼형제」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(185, 212, 0.9, { k: 'N', mood: 'joy' }) + A.chick(60, 252, 1, { k: 'P', mood: 'joy' }) + A.hat(63, 200, 0) + A.toad(300, 266, 0.85, { k: 'B', brown: true, mood: 'joy', flip: true }), "콩닥콩닥 외나무다리") },
      { tone: ["bright"],
        text: ["시냇물 건너편에 빨간 딸기 언덕이 있었어요.", "[N*와] [P는] 침을 꼴깍 삼켰지요.", "<q data-s=\"P\">우리 딸기 따러 가자!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(40, 252, 1, { k: 'N', mood: 'joy' }) + A.chick(95, 252, 1, { k: 'P', mood: 'joy' }) + A.hat(98, 200, 0), "딸기 언덕") },
      { tone: ["tense"],
        text: ["시냇물 위에는 좁은 외나무다리 하나뿐.", "다리 밑에는 [B*가] 산대요.", "<q data-s=\"P\">괴물처럼 무섭대!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(40, 252, 1, { k: 'N', mood: 'shy' }) + A.chick(95, 252, 1, { k: 'P', mood: 'shy' }) + A.hat(98, 200, 0) + `<g opacity=".35">` + A.toad(200, 262, .7, { k: 'X', brown: true, mood: 'pout' }) + `</g>`, "외나무다리") },
      { tone: ["tense", "slow"], sfx: ["heartbeat"], act: "가슴에 손을 대고 콩닥콩닥 느껴 볼까요?",
        text: ["[N의] 가슴이 콩닥콩닥 뛰었어요.", "<q data-s=\"N\">콩닥콩닥, 무서워서 못 가.</q>", "<q data-s=\"P\">그럼 내가 먼저 갈게!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(60, 252, 1.1, { k: 'N', mood: 'sad' }) + A.chick(110, 252, 1, { k: 'P', mood: 'happy' }) + A.hat(113, 200, 0), "콩닥콩닥") },
      { tone: ["tense"], sfx: ["step"],
        text: ["[P는] 다다다 다리를 뛰어 건너려 했어요.", "쿵쾅쿵쾅!", "<q data-s=\"B\">누가 내 다리를 쿵쾅거리느냐!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.chick(170, 212, 0.9, { k: 'P', mood: 'happy' }) + A.hat(173, 166, 0) + A.kitten(40, 252, 1, { k: 'N', mood: 'shy' }) + A.ouch(200, 250), "다다다 뛰기") },
      { tone: ["tense"],
        text: ["[P는] 깜짝 놀라 뒤돌아 뛰어왔어요.", "<q data-s=\"P\">정말 큰 목소리야!</q>", "<q data-s=\"N\">콩닥콩닥, 무서워서 못 가.</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.chick(80, 252, 1, { k: 'P', mood: 'cry' }) + A.hat(83, 200, 0) + A.kitten(30, 252, 1, { k: 'N', mood: 'sad' }), "도망") },
      { tone: ["playful"], sfx: ["sneeze"],
        text: ["이번엔 [N가] 발끝으로 살금살금 걸었어요.", "그런데 코가 간질간질… 에취!", "<q data-s=\"B\">누구냐!</q>", "[N는] 후다닥 도망쳤어요."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(170, 212, 0.9, { k: 'N', mood: 'shy' }) + A.chick(60, 252, 1, { k: 'P', mood: 'happy' }) + A.hat(63, 200, 0), "살금살금") },
      { tone: ["playful"], sfx: ["splash"], act: "징검돌을 건너듯 폴짝폴짝 뛰어 볼까요?",
        text: ["<q data-s=\"P\">그럼 다리 말고 돌을 밟고 가자!</q>", "둘은 미끄러운 돌 위로 폴짝 뛰었어요.", "첨벙! 둘 다 발이 흠뻑 젖었지요."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.river() + A.stones(205, 270, 3) + A.splash(200, 262) + A.kitten(140, 252, 1, { k: 'N', mood: 'cry' }) + A.chick(260, 256, 0.9, { k: 'P', mood: 'cry' }) + A.hat(263, 204, 0), "징검돌") },
      { tone: ["sad", "slow"],
        text: ["둘은 시냇가에 앉아 발을 털었어요.", "<q data-s=\"N\">콩닥콩닥, 무서워서 못 가.</q>", "<q data-s=\"P\">딸기는 못 먹겠다…</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(40, 252, 1, { k: 'N', mood: 'sad' }) + A.chick(95, 252, 1, { k: 'P', mood: 'sad' }) + A.hat(98, 200, 0) + A.drops(60, 214), "젖은 발") },
      { tone: ["tense"], sfx: ["blow"],
        text: ["그때 휘잉, 바람이 불었어요.", "[P의] 분홍 모자가 훨훨 날아갔어요.", "모자는 다리 한가운데에 툭 걸렸어요."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.gust(-60, 140, 1) + A.kitten(40, 252, 1, { k: 'N', mood: 'shy' }) + A.chick(95, 252, 1, { k: 'P', mood: 'cry' }) + A.hat(200, 204, 30), "휘잉, 모자") },
      { tone: ["sad", "slow"],
        text: ["<q data-s=\"P\">할머니가 주신 모자야…</q>", "[P는] 엉엉 울었어요.", "<q data-s=\"N\">콩닥콩닥, 무서워서 못 가. 그래도…</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(40, 252, 1, { k: 'N', mood: 'sad' }) + A.chick(95, 252, 1, { k: 'P', mood: 'cry' }) + A.hat(200, 204, 30), "삐약이의 눈물") },
      { tone: ["tense", "slow"], sfx: ["heartbeat"],
        text: ["[N는] 한 발을 다리에 올렸어요.", "다리가 흔들, 가슴이 콩닥, 무릎이 후들.", "<q data-s=\"N\">콩닥콩닥… 그래도 한 걸음!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(125, 214, 0.9, { k: 'N', mood: 'shy' }) + A.chick(60, 252, 1, { k: 'P', mood: 'cry' }) + A.hat(200, 204, 30), "첫 발") },
      { tone: ["tense"], act: "나비와 함께 한 걸음씩 세어 볼까요? 하나, 둘, 셋!",
        text: ["한 걸음, 또 한 걸음.", "[N는] 마침내 모자를 집어 들었어요.", "<q data-s=\"B\">거기 누구냐!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(195, 212, 0.9, { k: 'N', mood: 'shy' }) + A.hat(236, 208, -15) + A.chick(60, 252, 1, { k: 'P', mood: 'happy' }), "다리 한가운데") },
      { tone: ["calm"],
        text: ["다리 밑에서 커다란 두꺼비가 엉금엉금 나왔어요.", "무서운 얼굴… 그런데 발에 붕대를 감고 있었어요.", "<q data-s=\"N\">다리를… 다치셨어요?</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(195, 212, 0.9, { k: 'N', mood: 'shy', flip: true }) + A.hat(154, 208, 15) + A.toad(290, 262, 1.05, { k: 'B', brown: true, mood: 'pout', bandage: true, flip: true }), "다리 밑의 두꺼비") },
      { tone: ["sad", "slow"], act: "투덜이는 왜 자꾸 화를 냈을까요?",
        text: ["<q data-s=\"B\">그래. 다리가 쿵쾅대면 발이 욱신거려.</q>", "<q data-s=\"B\">밤에도 잠을 못 자서 자꾸 화가 났단다.</q>", "<q data-s=\"B\">아무도 나를 보러 오지 않고…</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(195, 212, 0.9, { k: 'N', mood: 'sad', flip: true }) + A.hat(154, 208, 15) + A.toad(290, 262, 1.05, { k: 'B', brown: true, mood: 'sad', bandage: true, flip: true }), "투덜이의 사정") },
      { tone: ["warm"],
        text: ["<q data-s=\"N\">그럼 우리가 살금살금 건널게요!</q>", "<q data-s=\"N\">그리고 딸기도 나눠 드릴게요.</q>", "[B의] 눈이 동그래졌어요."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(195, 212, 0.9, { k: 'N', mood: 'joy', flip: true }) + A.hat(154, 208, 15) + A.toad(290, 262, 1.05, { k: 'B', brown: true, mood: 'happy', bandage: true, flip: true }), "나비의 생각") },
      { tone: ["joyful"], sfx: ["step"],
        text: ["<q data-s=\"B\">정말이냐? 고맙구나, 꼬마 고양이야.</q>", "[N는] 모자를 들고 사뿐사뿐 돌아왔어요.", "<q data-s=\"P\">[N야], 너 정말 용감하다!</q>"],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(50, 252, 1, { k: 'N', mood: 'joy' }) + A.hat(98, 200, 0) + A.chick(95, 252, 1, { k: 'P', mood: 'joy' }) + A.toad(300, 262, 0.9, { k: 'B', brown: true, mood: 'joy', bandage: true, flip: true }), "약속") },
      { tone: ["calm"], act: "발끝으로 살금살금, 사뿐사뿐 걸어 볼까요?",
        text: ["둘은 손을 잡고 살금살금 다리를 건넜어요.", "<q data-s=\"B\">그래, 그렇게 사뿐사뿐.</q>", "다리는 하나도 쿵쾅대지 않았어요."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.kitten(165, 212, 0.85, { k: 'N', mood: 'happy' }) + A.chick(215, 212, 0.85, { k: 'P', mood: 'happy' }) + A.hat(218, 168, 0) + A.toad(300, 266, 0.85, { k: 'B', brown: true, mood: 'joy', bandage: true, flip: true }), "살금살금 건너기") },
      { tone: ["joyful"],
        text: ["딸기 언덕은 정말 빨갛고 달콤했어요.", "둘은 제일 예쁜 딸기를 골라 담았지요.", "<q data-s=\"P\">이건 [B의] 몫이야!</q>"],
        art: A => A.wrap(A.meadow() + A.berries(40, 240, { ripe: true, n: 5 }) + A.kitten(260, 252, 1, { k: 'N', mood: 'joy', flip: true }) + A.chick(320, 252, 1, { k: 'P', mood: 'joy', flip: true }) + A.hat(323, 200, 0), "딸기 바구니") },
      { tone: ["warm"],
        text: ["[B는] 딸기를 먹고 허허 웃었어요.", "<q data-s=\"B\">이제부터 내가 다리를 지켜 주마.</q>", "무섭던 [B는] 다정한 다리 지킴이가 되었답니다."],
        art: A => A.wrap(A.meadow() + A.hill('#9fd36b') + A.berries(330, 214, { ripe: true, n: 4 }) + A.river() + A.log() + A.toad(200, 262, 1.05, { k: 'B', brown: true, mood: 'joy', bandage: true }) + A.kitten(40, 252, 0.95, { k: 'N', mood: 'joy' }) + A.chick(95, 252, 0.95, { k: 'P', mood: 'joy' }) + A.hat(98, 200, 0), "다리 지킴이") },
      { tone: ["warm"], act: "다 같이 말해요: \"콩닥콩닥, 그래도 한 걸음!\"",
        text: ["이제 [N는] 무서울 때 이렇게 말해요.", "<q data-s=\"N\">콩닥콩닥, 그래도 한 걸음!</q>", "가슴은 콩닥거려도 발은 앞으로!"],
        art: A => A.wrap(A.sunset() + A.river() + A.log() + A.kitten(180, 212, 0.9, { k: 'N', mood: 'joy' }) + A.toad(300, 266, 0.85, { k: 'B', brown: true, mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 외나무다리 건너기. 바닥에 줄이나 테이프를 길게 붙이고, 두 팔을 벌려 줄 위를 발끝으로 살금살금 걸어요. 끝에 닿으면 '콩닥콩닥, 그래도 한 걸음!'", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>다리 위에 첫 발을 올렸을 때 [N는] 어떤 마음이었을까요?</li><li>[B는] 왜 자꾸 화를 냈을까요?</li><li>무서웠지만 한 걸음 해 본 일이 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.berries(240, 240, { ripe: true, n: 4 }) + A.kitten(80, 252, 1, { k: 'N', mood: 'joy' }) + A.chick(140, 252, 1, { k: 'P', mood: 'joy' }) + A.hat(143, 200, 0) + A.toad(400, 260, 0.95, { k: 'B', brown: true, mood: 'joy', bandage: true, flip: true }), "다리 지킴이와 친구들") }
    ]
  },
  {
    id: 'longneck', title: "롱롱이의 길쭉한 목", theme: "나다움", minutes: '9분', inspired: "안데르센 「미운 아기 오리」",
    cast: [{ k: "Z", base: "롱롱", kind: "아기 기린", icon: "🦒", who: "아이를 추천해요" }, { k: "T", base: "토순", kind: "토끼", icon: "🐰", who: "가족 누구나" }, { k: "P", base: "삐약", kind: "병아리", icon: "🐤", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.fruitTree(340, 252, 1) + A.balloons(350, 150, 30) + A.giraffe(250, 252, 1.05, { k: 'Z', mood: 'joy' }) + A.bunny(110, 252, 0.9, { k: 'T', mood: 'joy' }) + A.chick(170, 252, 0.95, { k: 'P', mood: 'joy' }), "롱롱이의 길쭉한 목"),
    pages: [
      { text: ["<h2>[Z의] 길쭉한 목</h2>", "<p class=\"by\">나는 나라서 좋아!</p>", "<p class=\"src\">안데르센 「미운 아기 오리」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.fruitTree(340, 252, 1) + A.balloons(350, 150, 30) + A.giraffe(250, 252, 1.05, { k: 'Z', mood: 'joy' }) + A.bunny(110, 252, 0.9, { k: 'T', mood: 'joy' }) + A.chick(170, 252, 0.95, { k: 'P', mood: 'joy' }), "롱롱이의 길쭉한 목") },
      { tone: ["playful"],
        text: ["들판에서 친구들이 숨바꼭질을 해요.", "[Z*는] 덤불 뒤에 쏙 숨었지요.", "<q data-s=\"T\">찾았다! 목이 다 보여!</q>"],
        art: A => A.wrap(A.meadow() + A.giraffe(250, 252, 0.9, { k: 'Z', mood: 'shy' }) + A.bush(250, 240, 1.6) + A.bunny(90, 252, 0.95, { k: 'T', mood: 'joy' }), "숨바꼭질") },
      { tone: ["puzzled"],
        text: ["나무 뒤에 숨어도, 바위 뒤에 숨어도.", "길쭉한 목이 늘 먼저 들켰지요.", "<q data-s=\"Z\">내 목은 왜 이렇게 길까?</q>"],
        art: A => A.wrap(A.meadow() + A.tree(120, 240, 1) + A.giraffe(230, 252, 0.9, { k: 'Z', mood: 'sad' }) + A.rock(250, 252, 1.4) + A.chick(380, 252, 1, { k: 'P', mood: 'joy', flip: true }), "또 들켰다") },
      { tone: ["playful"], sfx: ["thud"],
        text: ["<q data-s=\"P\">이번엔 토끼 굴에서 놀자!</q>", "친구들은 쏙쏙 굴속으로 들어갔지요.", "[Z는] 머리만 넣다가 쿵! 부딪혔어요."],
        art: A => A.wrap(A.meadow() + A.foxDen() + A.giraffe(300, 252, 0.9, { k: 'Z', mood: 'cry', kneel: true }) + A.ouch(390, 170), "토끼 굴 놀이") },
      { tone: ["sad", "slow"], sfx: ["laugh"], act: "롱롱이 마음은 지금 어떨까요?",
        text: ["굴 밖에 [Z] 혼자 남았어요.", "안에서 깔깔 웃음소리가 들려요.", "<q data-s=\"Z\">내 목은 왜 이렇게 길까?</q>"],
        art: A => A.wrap(A.meadow() + A.foxDen() + A.giraffe(260, 252, 0.9, { k: 'Z', mood: 'sad' }), "굴 밖에 혼자") },
      { tone: ["playful"],
        text: ["<q data-s=\"Z\">목을 접고 다니면 되겠다!</q>", "[Z는] 무릎을 굽히고 엉금엉금 걸었어요.", "얼마 못 가 다리가 저려 왔어요."],
        art: A => A.wrap(A.meadow() + A.giraffe(220, 252, 0.9, { k: 'Z', mood: 'pout', kneel: true }) + A.bunny(380, 252, 0.9, { k: 'T', mood: 'happy', flip: true }), "하나, 웅크리기") },
      { tone: ["playful"], sfx: ["blow"],
        text: ["이번엔 커다란 모자를 푹 눌러썼어요.", "휘잉, 바람에 모자가 훨훨!", "<q data-s=\"T\">어? [Z야], 모자 어디 갔어?</q>"],
        art: A => A.wrap(A.meadow() + A.gust(-40, 120, 1) + A.giraffe(200, 252, 0.9, { k: 'Z', mood: 'shy' }) + A.hat(300, 110, 40) + A.bunny(380, 252, 0.9, { k: 'T', mood: 'happy', flip: true }), "둘, 큰 모자") },
      { tone: ["playful"], sfx: ["laugh"], act: "기린처럼 목을 쭉, 덤불처럼 몸을 웅크려 볼까요?",
        text: ["덤불 속에 쏙 숨어서 다녀 봤어요.", "그런데 머리는 덤불 위로 쑥.", "<q data-s=\"P\">와, 덤불에 기린 꽃이 피었다!</q>", "모두 깔깔깔."],
        art: A => A.wrap(A.meadow() + A.giraffe(220, 252, 0.9, { k: 'Z', mood: 'shy' }) + A.bush(220, 240, 1.8) + A.chick(360, 252, 1, { k: 'P', mood: 'joy', flip: true }) + A.bunny(80, 252, 0.9, { k: 'T', mood: 'joy' }), "셋, 덤불 숨기") },
      { tone: ["sad", "slow"],
        text: ["친구들은 재밌어서 웃었지만", "[Z에게]는 놀림처럼 들렸어요.", "<q data-s=\"Z\">내 목은 왜 이렇게 길까?</q>"],
        art: A => A.wrap(A.meadow() + A.giraffe(260, 252, 0.9, { k: 'Z', mood: 'sad', flip: true }) + A.chick(80, 252, 0.9, { k: 'P', mood: 'joy' }) + A.bunny(140, 252, 0.85, { k: 'T', mood: 'joy' }), "놀림처럼") },
      { tone: ["sad", "slow"],
        text: ["[Z는] 혼자 연못가로 갔어요.", "물속에 길쭉한 목이 비쳤어요.", "<q data-s=\"Z\">내 목은 왜 이렇게 길까? 이 목만 없으면 좋겠어.</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.mirror(A.giraffe(160, 252, .9, { k: 'X', mood: 'sad' }), 262, .3) + A.giraffe(160, 252, 0.9, { k: 'Z', mood: 'sad' }), "연못가에서") },
      { tone: ["warm"],
        text: ["[T가] 살금살금 따라와 옆에 앉았어요.", "<q data-s=\"T\">나도 귀가 길어서 놀림 받은 적 있어.</q>", "<q data-s=\"T\">그런데 이 귀로 먼 소리도 들어!</q>"],
        art: A => A.wrap(A.meadow() + A.pond() + A.giraffe(160, 252, 0.9, { k: 'Z', mood: 'happy' }) + A.bunny(250, 252, 0.9, { k: 'T', mood: 'happy', flip: true, ears: -30 }), "토순이의 귀") },
      { tone: ["bright"], sfx: ["blow"],
        text: ["<q data-s=\"P\">내일은 [T] 생일이야! 풍선을 달자!</q>", "[P는] 빨강, 파랑, 노랑 풍선을 들었어요.", "그런데 휘익, 바람이 세게 불었지요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(330, 252, 1.05) + A.chick(200, 252, 1, { k: 'P', mood: 'joy' }) + A.balloons(205, 214, 80) + A.gust(-80, 140, 1), "생일 풍선") },
      { tone: ["sad"], act: "풍선을 잡으러 폴짝폴짝 뛰어 볼까요?",
        text: ["풍선이 날아가 높은 가지에 걸렸어요.", "<q data-s=\"P\">으앙, 생일 풍선!</q>", "아무리 뛰어도 아무도 닿지 않았어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(330, 252, 1.05) + A.balloons(340, 140, 30) + A.chick(260, 252, 1, { k: 'P', mood: 'cry' }) + A.bunny(160, 252, 0.9, { k: 'T', mood: 'sad' }), "날아간 풍선") },
      { tone: ["tense", "slow"],
        text: ["[Z는] 나무를 올려다보았어요.", "<q data-s=\"Z\">목을 쭉 늘이면… 또 웃을 텐데.</q>", "[P의] 눈물이 똑똑 떨어졌어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(330, 252, 1.05) + A.balloons(340, 140, 30) + A.giraffe(170, 252, 0.9, { k: 'Z', mood: 'shy' }) + A.chick(260, 252, 1, { k: 'P', mood: 'cry' }), "망설임") },
      { tone: ["tense"], act: "롱롱이처럼 발끝을 들고 쭉 늘어나 볼까요?",
        text: ["<q data-s=\"Z\">괜찮아. 내가 해 볼게!</q>", "[Z는] 발끝을 들고 목을 쭉, 쭉, 쭉!", "톡! 풍선 끈을 입으로 살짝 물었어요."],
        art: A => A.wrap(A.meadow() + A.fruitTree(330, 252, 1.05) + A.giraffe(260, 252, 1.12, { k: 'Z', mood: 'joy' }) + A.balloons(330, 150, 26) + A.chick(160, 252, 1, { k: 'P', mood: 'happy' }), "쭉!") },
      { tone: ["joyful"], sfx: ["clap"],
        text: ["친구들이 손뼉을 짝짝 쳤어요.", "<q data-s=\"P\">[Z야], 고마워! 네 목은 최고야!</q>", "[Z의] 볼이 발그레해졌어요."],
        art: A => A.wrap(A.meadow() + A.giraffe(260, 252, 0.95, { k: 'Z', mood: 'shy', flip: true }) + A.balloons(160, 214, 80) + A.chick(150, 252, 1, { k: 'P', mood: 'joy' }) + A.bunny(80, 252, 0.9, { k: 'T', mood: 'joy' }), "최고의 목") },
      { tone: ["bright"],
        text: ["높은 곳에서 [Z는] 무언가를 보았어요.", "<q data-s=\"Z\">저 언덕 너머에 꽃밭이 있어!</q>", "친구들은 꽃을 모아 생일 꽃관을 만들었어요."],
        art: A => A.wrap(A.meadow() + A.hill('#a6d86f') + A.flower(360, 200, '#ff7eb6') + A.flower(390, 196, '#ffd34d') + A.flower(420, 204, '#a77bff') + A.giraffe(200, 252, 1, { k: 'Z', mood: 'joy', flip: true }) + A.chick(80, 252, 0.9, { k: 'P', mood: 'joy' }), "높은 곳에서 본 것") },
      { tone: ["joyful"],
        text: ["다음 날, 나무마다 풍선이 주렁주렁.", "가장 높은 곳은 모두 [Z가] 달았지요.", "<q data-s=\"T\">우리 숲 최고의 풍선 장식가야!</q>"],
        art: A => A.wrap(A.meadow() + A.bunting() + A.balloons(60, 200, 60) + A.balloons(360, 200, 70) + A.cake(200, 252, 1) + A.giraffe(290, 252, 0.95, { k: 'Z', mood: 'joy', flip: true }) + A.bunny(120, 252, 0.9, { k: 'T', mood: 'joy' }), "풍선 장식가") },
      { tone: ["playful"], sfx: ["laugh"],
        text: ["<q data-s=\"P\">이번엔 꼭대기 술래 놀이 하자!</q>", "[Z는] 높은 곳에서 모두를 척척 찾아냈어요.", "<q data-s=\"Z\">토순이 귀, 쫑긋! 찾았다!</q>"],
        art: A => A.wrap(A.meadow() + A.giraffe(230, 252, 1, { k: 'Z', mood: 'joy' }) + A.bush(90, 240, 1.4) + A.bunny(90, 252, 0.85, { k: 'T', mood: 'joy', ears: -20 }) + A.chick(380, 252, 0.9, { k: 'P', mood: 'joy', flip: true }), "꼭대기 술래") },
      { tone: ["warm"],
        text: ["<q data-s=\"T\">길쭉한 목, 길쭉한 귀, 작은 날개.</q>", "<q data-s=\"P\">다 달라서 더 재밌어!</q>", "[Z는] 처음으로 목을 쭉 펴고 웃었어요."],
        art: A => A.wrap(A.meadow() + A.giraffe(220, 252, 1, { k: 'Z', mood: 'joy' }) + A.bunny(120, 252, 0.9, { k: 'T', mood: 'joy' }) + A.chick(320, 252, 1, { k: 'P', mood: 'joy', flip: true }) + A.sparkles(220, 120), "다 달라서") },
      { tone: ["joyful"], act: "다 같이 말해요: \"길쭉길쭉 내 목, 나는 나라서 좋아!\"",
        text: ["이제 [Z는] 연못에 비친 모습에게 말해요.", "<q data-s=\"Z\">길쭉길쭉 내 목, 나는 나라서 좋아!</q>", "연못 속 기린도 활짝 웃어요."],
        art: A => A.wrap(A.meadow() + A.pond() + A.mirror(A.giraffe(160, 252, .9, { k: 'X', mood: 'joy' }), 262, .3) + A.giraffe(160, 252, 0.9, { k: 'Z', mood: 'joy' }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 길쭉 짤막 놀이. '길쭉!' 하면 발끝을 들고 팔을 위로 쭉, '짤막!' 하면 쪼그려 앉아요. 점점 빠르게 열 번!", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>굴 밖에 혼자 남았을 때 [Z는] 어떤 마음이었을까요?</li><li>[Z는] 왜 목을 숨기지 않기로 했을까요?</li><li>나만의 멋진 점은 무엇인가요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.cake(200, 252, 1) + A.giraffe(300, 252, 1, { k: 'Z', mood: 'joy', flip: true }) + A.bunny(100, 252, 0.9, { k: 'T', mood: 'joy' }) + A.chick(160, 252, 0.95, { k: 'P', mood: 'joy' }), "생일잔치") }
    ]
  },
  {
    id: 'sunwind', title: "해님처럼 따뜻하게", theme: "다정함", minutes: '9분', inspired: "이솝 「해님과 바람」",
    cast: [{ k: "O", base: "노랑", kind: "아기 오리", icon: "🐥", who: "아이를 추천해요" }, { k: "P", base: "몽글", kind: "아기 고슴도치", icon: "🦔", who: "가족 누구나" }, { k: "S", base: "해님", kind: "해", full: "해님", icon: "🌞", who: "엄마나 아빠를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgehog(250, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'joy' }), "해님처럼 따뜻하게"),
    pages: [
      { text: ["<h2>해님처럼 따뜻하게</h2>", "<p class=\"by\">천천히, 따뜻하게, 같이 놀자</p>", "<p class=\"src\">이솝 「해님과 바람」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgehog(250, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'joy' }), "해님처럼 따뜻하게") },
      { tone: ["calm"],
        text: ["숲속 놀이터에 새 친구가 왔어요.", "[P*였]어요.", "[P는] 나무 그늘에 가만히 서 있었지요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.tree(180, 240, .9) + A.hedgehog(200, 252, 0.95, { k: 'P', mood: 'shy' }), "새 친구") },
      { tone: ["bright"],
        text: ["[O*는] 무엇이든 빨리빨리 하는 친구예요.", "<q data-s=\"O\">안녕! 빨리빨리, 같이 놀자!</q>", "[O가] 다다다 달려갔어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.tree(180, 240, .9) + A.hedgehog(200, 252, 0.95, { k: 'P', mood: 'shy', flip: true }) + A.duck(320, 252, 1, { k: 'O', mood: 'joy', flip: true }) + A.dust(380, 244), "빨리빨리 노랑이") },
      { tone: ["tense"],
        text: ["깜짝 놀란 [P는] 몸을 동그랗게 말았어요.", "뾰족뾰족 밤송이처럼요.", "<q data-s=\"O\">어? 어디 갔어?</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.tree(180, 240, .9) + A.hedgeBall(200, 252, 1, {  }) + A.duck(300, 252, 1, { k: 'O', mood: 'happy', flip: true }), "동글동글") },
      { tone: ["playful"],
        text: ["<q data-s=\"O\">빨리빨리, 같이 놀자!</q>", "[O는] 가시를 잡고 쭉 당겼어요.", "<q data-s=\"O\">아야, 따가워!</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.hedgeBall(200, 252, 1, {  }) + A.duck(260, 252, 1, { k: 'O', mood: 'cry', flip: true }) + A.ouch(235, 190), "하나, 잡아당기기") },
      { tone: ["tense"], act: "몽글이처럼 몸을 동그랗게 꽁꽁 말아 볼까요?",
        text: ["이번엔 크게 소리쳤어요.", "<q data-s=\"O\">나와! 나와! 놀자고!</q>", "[P는] 더 꽁꽁 말렸지요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.hedgeBall(200, 252, 0.95, {  }) + A.duck(290, 252, 1.05, { k: 'O', mood: 'pout', flip: true }), "둘, 큰 소리") },
      { tone: ["tense"], sfx: ["bounce"],
        text: ["[O는] 동그란 몸을 데굴데굴 굴렸어요.", "[P는] 더더욱 단단하게 말렸어요.", "<q data-s=\"O\">빨리빨리, 같이 놀자니까!</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.hedgeBall(240, 252, 0.95, {  }) + A.duck(150, 252, 1, { k: 'O', mood: 'pout' }) + A.dust(200, 244), "셋, 데굴데굴") },
      { tone: ["tense"], sfx: ["blow"],
        text: ["그때 바람이 휘이잉 불어왔어요.", "바람은 더 세게, 더 세게 불었어요.", "차가운 바람에 [P는] 더 꽁꽁."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.gust(-60, 150, 1.3) + A.hedgeBall(240, 252, 0.9, {  }) + A.duck(150, 252, 1, { k: 'O', mood: 'shy' }), "바람도 휘이잉") },
      { tone: ["sad", "slow"],
        text: ["<q data-s=\"O\">빨리빨리, 같이 놀자는데… 왜 나랑 안 놀아 줘?</q>", "[O는] 털썩 주저앉았어요.", "두 눈에 눈물이 그렁그렁."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.hedgeBall(260, 252, 0.9, {  }) + A.duck(150, 252, 1, { k: 'O', mood: 'cry' }), "속상한 노랑이") },
      { tone: ["calm"],
        text: ["구름 뒤에서 [S가] 빙그레 웃으며 나왔어요.", "<q data-s=\"S\">[O야], 내가 하는 걸 한번 보렴.</q>", "[O는] 눈물을 닦고 하늘을 올려다보았어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S' }) + A.cloud(350, 118, .8) + A.hedgeBall(260, 252, 0.9, {  }) + A.duck(150, 252, 1, { k: 'O', mood: 'happy' }), "해님의 목소리") },
      { tone: ["warm", "slow"], sfx: ["sparkle"],
        text: ["[S는] 조금도 서두르지 않아요.", "따뜻한 빛을 살살, 조금씩 비추었어요.", "[P의] 가시가 살짝 풀렸어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgeBall(260, 252, 0.9, { loose: true }) + A.duck(150, 252, 1, { k: 'O', mood: 'happy' }), "따뜻한 햇살") },
      { tone: ["warm"], act: "해님은 어떻게 몽글이를 나오게 했을까요?",
        text: ["가시 사이로 까만 코가 빼꼼.", "동그란 눈도 반짝 나왔어요.", "<q data-s=\"O\">와… 나왔다!</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgeBall(260, 252, 0.9, { loose: true, peek: true, flip: true }) + A.duck(150, 252, 1, { k: 'O', mood: 'joy' }), "빼꼼") },
      { tone: ["sad"],
        text: ["신이 난 [O가] 또 다다다 달려갔어요.", "[P는] 다시 쏙 들어가 버렸어요.", "<q data-s=\"O\">아, 또 빨리빨리 해 버렸네.</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S' }) + A.hedgeBall(260, 252, 0.9, {  }) + A.duck(210, 252, 1, { k: 'O', mood: 'sad' }) + A.dust(150, 244), "다시 쏙") },
      { tone: ["calm", "slow"], act: "노랑이와 같이 조용히 열까지 세어 볼까요?",
        text: ["<q data-s=\"O\">해님처럼 해 볼까? 천천히, 따뜻하게.</q>", "[O는] 조금 떨어진 곳에 조용히 앉았어요.", "그리고 기다렸어요. 하나, 둘, 셋…"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S' }) + A.hedgeBall(260, 252, 0.9, {  }) + A.duck(150, 252, 1, { k: 'O', mood: 'happy' }), "천천히 앉기") },
      { tone: ["warm", "slow"],
        text: ["[O는] 작은 목소리로 노래를 불렀어요.", "<q data-s=\"O\">몽글몽글 [P], 천천히 나와도 돼.</q>", "가시가 스르르 누웠어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgeBall(260, 252, 0.9, { loose: true, peek: true, flip: true }) + A.duck(160, 252, 1, { k: 'O', mood: 'joy' }) + A.sparkles(210, 170), "작은 노래") },
      { tone: ["warm"],
        text: ["[O는] 산딸기 하나를 살며시 내밀었어요.", "<q data-s=\"O\">이거 먹을래? 제일 빨간 거야.</q>", "동그랗던 [P가] 몸을 쭉 폈어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.hedgehog(260, 252, 0.95, { k: 'P', mood: 'shy', flip: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'joy' }) + A.berries(212, 244, { ripe: true, n: 1 }), "산딸기 하나") },
      { tone: ["warm"],
        text: ["<q data-s=\"P\">고마워. 나는 [P]야.</q>", "<q data-s=\"P\">사실… 처음 와서 너무 떨렸어.</q>", "<q data-s=\"O\">그랬구나. 나도 처음엔 떨렸어.</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.hedgehog(260, 252, 0.95, { k: 'P', mood: 'happy', flip: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'happy' }), "첫 대답") },
      { tone: ["joyful"], sfx: ["laugh"],
        text: ["둘은 천천히 소꿉놀이를 해요.", "도토리 그릇에 산딸기를 담고 냠냠.", "[P가] 처음으로 까르르 웃었어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.acorn(220, 246, 1.4) + A.hedgehog(270, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'joy' }), "같이 놀기") },
      { tone: ["warm"],
        text: ["바람이 다시 휘이잉 불어오자", "이번엔 [O가] 날개로 [P를] 포근히 감쌌어요.", "<q data-s=\"S\">잘했다, [O야]. 따뜻함은 힘이 세단다.</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S' }) + A.gust(-80, 150, 1) + A.hedgehog(235, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.duck(200, 252, 1.05, { k: 'O', mood: 'joy' }), "포근한 날개") },
      { tone: ["warm"],
        text: ["며칠 뒤, 수줍은 아기 달팽이가 놀이터에 왔어요.", "[O는] 달려가지 않고 살며시 옆에 앉았지요.", "<q data-s=\"O\">안녕. 천천히 놀아도 돼.</q>"],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.snail(290, 252, 0.8, { k: 'X', mood: 'shy', flip: true }) + A.duck(200, 252, 1, { k: 'O', mood: 'happy' }) + A.hedgehog(120, 252, 0.9, { k: 'P', mood: 'happy' }), "또 다른 새 친구") },
      { tone: ["warm"], act: "다 같이 말해요: \"천천히, 따뜻하게, 같이 놀자.\"",
        text: ["이제 [O는] 새 친구를 만나면 이렇게 말해요.", "<q data-s=\"O\">천천히, 따뜻하게, 같이 놀자.</q>", "해님도 하늘에서 반짝 웃어요."],
        art: A => A.wrap(A.meadow() + A.sandbox(330) + A.swing(-20, 0) + A.sunFace(400, 130, 26, { k: 'S', warm: true }) + A.duck(170, 252, 1, { k: 'O', mood: 'joy' }) + A.hedgehog(250, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.snail(310, 252, 0.75, { k: 'X', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 해님과 바람 놀이. 아이가 고슴도치처럼 동그랗게 말아요. 어른이 '휘이잉' 바람 소리를 내면 더 꽁꽁, 손바닥으로 등을 따뜻하게 살살 쓸어 주면 천천히 쭉 펴요.", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>처음 놀이터에 왔을 때 [P는] 어떤 마음이었을까요?</li><li>바람이 세게 불 때 [P는] 왜 더 꽁꽁 말렸을까요?</li><li>부끄럼 많은 친구와 친해지려면 어떻게 하면 좋을까요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.sunFace(400, 130, 26, { k: 'S' }) + A.duck(150, 252, 1, { k: 'O', mood: 'joy' }) + A.hedgehog(230, 252, 0.95, { k: 'P', mood: 'joy', flip: true }) + A.snail(300, 252, 0.75, { k: 'X', mood: 'joy', flip: true }), "놀이터 친구들") }
    ]
  },
  {
    id: 'berry', title: "다람이의 딸기밭 당번", theme: "책임", minutes: '9분', inspired: "옛이야기 「꼬마 빨간 암탉」·이솝 「개미와 베짱이」",
    cast: [{ k: "D", base: "다람", kind: "다람쥐", icon: "🐿️", who: "아이를 추천해요" }, { k: "T", base: "토순", kind: "토끼", icon: "🐰", who: "가족 누구나" }, { k: "G", base: "곰곰", kind: "아기곰", icon: "🐻", who: "아빠를 추천해요" }],
    cover: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { ripe: true, n: 3 }) + A.berries(100, 244, { ripe: true, n: 3 }) + A.berries(240, 252, { ripe: true, n: 3 }) + A.scarecrow(-80, 230, .9, 10) + A.squirrel(330, 252, 1.05, { k: 'D', mood: 'joy', flip: true }), "다람이의 딸기밭 당번"),
    pages: [
      { text: ["<h2>[D의] 딸기밭 당번</h2>", "<p class=\"by\">내 일은 내가, 끝까지 척척!</p>", "<p class=\"src\">옛이야기 「꼬마 빨간 암탉」·이솝 「개미와 베짱이」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { ripe: true, n: 3 }) + A.berries(100, 244, { ripe: true, n: 3 }) + A.berries(240, 252, { ripe: true, n: 3 }) + A.scarecrow(-80, 230, .9, 10) + A.squirrel(330, 252, 1.05, { k: 'D', mood: 'joy', flip: true }), "다람이의 딸기밭 당번") },
      { tone: ["bright"], sfx: ["clap"],
        text: ["봄날, 세 친구가 딸기 모종을 심었어요.", "<q data-s=\"G\">딸기가 익으면 딸기잼 잔치를 하자!</q>", "모두 손뼉을 짝짝 쳤어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { small: true, n: 3 }) + A.berries(100, 244, { small: true, n: 3 }) + A.berries(240, 252, { small: true, n: 3 }) + A.squirrel(120, 236, 0.9, { k: 'D', mood: 'joy' }) + A.bunny(230, 244, 0.85, { k: 'T', mood: 'joy' }) + A.bear(380, 252, 0.95, { k: 'G', mood: 'joy', flip: true }), "딸기 모종") },
      { tone: ["playful"],
        text: ["<q data-s=\"T\">나는 물 주기 당번!</q>", "<q data-s=\"G\">나는 풀 뽑기 당번!</q>", "<q data-s=\"D\">나는 새 쫓기 당번! 날마다 지킬게!</q>"],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { small: true, n: 3 }) + A.berries(100, 244, { small: true, n: 3 }) + A.berries(240, 252, { small: true, n: 3 }) + A.bunny(150, 252, 0.9, { k: 'T', mood: 'joy' }) + A.bear(260, 252, 0.95, { k: 'G', mood: 'joy' }) + A.squirrel(380, 252, 1, { k: 'D', mood: 'joy', flip: true }) + A.can(110, 246, .9), "당번 정하기") },
      { tone: ["bright"], sfx: ["flutter"], act: "다람이처럼 두 팔을 흔들며 '훠이훠이!' 해 볼까요?",
        text: ["첫날, [D*는] 밭가에 서서 꼬리를 흔들었어요.", "<q data-s=\"D\">훠이훠이! 새들아, 저리 가!</q>", "새들이 포르르 날아갔어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { small: true, n: 3 }) + A.berries(100, 244, { small: true, n: 3 }) + A.berries(240, 252, { small: true, n: 3 }) + A.squirrel(330, 252, 1.05, { k: 'D', mood: 'joy', flip: true }) + A.sparrow(120, 160, 0.7, { k: 'X', fly: true, mood: 'happy' }) + A.sparrow(50, 140, 0.6, { k: 'X', fly: true, mood: 'happy' }), "씩씩한 첫날") },
      { tone: ["playful"],
        text: ["다음 날, 친구들이 도토리 굴리기를 했어요.", "<q data-s=\"D\">조금만 놀고 이따가 할게!</q>", "그런데 이따가는 금방 저녁이 되었지요."],
        art: A => A.wrap(A.meadow() + A.pile(240, 250, 6) + A.squirrel(160, 252, 1, { k: 'D', mood: 'joy' }) + A.crowd(300, 252, .6), "도토리 놀이") },
      { tone: ["calm", "slow"],
        text: ["그다음 날은 햇살이 솔솔 따뜻했어요.", "<q data-s=\"D\">조금만 자고 이따가 할게!</q>", "[D는] 도토리 베개를 베고 쿨쿨."],
        art: A => A.wrap(A.meadow() + A.bigTree(260, 252, 1) + A.squirrel(220, 252, 0.95, { k: 'D', mood: 'shy' }) + A.zzz(260, 170), "낮잠") },
      { tone: ["playful"],
        text: ["또 그다음 날은 노랑나비가 날아왔어요.", "<q data-s=\"D\">나비만 잡고 이따가 할게!</q>", "[D는] 나비를 따라 멀리멀리."],
        art: A => A.wrap(A.meadow() + A.butterflies(4) + A.squirrel(220, 252, 1, { k: 'D', mood: 'joy' }), "노랑나비") },
      { tone: ["tense"], sfx: ["pebble"],
        text: ["그사이 새들이 딸기밭에 내려앉았어요.", "콕콕콕! 빨갛게 익은 딸기를 쪼아 먹었어요.", "[D의] 줄에는 딸기가 하나도 안 남았지요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { eaten: true, n: 3 }) + A.berries(100, 244, { ripe: true, n: 3 }) + A.berries(240, 252, { ripe: true, n: 3 }) + A.sparrow(-10, 226, 0.65, { k: 'X', mood: 'joy' }) + A.sparrow(40, 228, 0.65, { k: 'X', mood: 'joy', flip: true }) + A.sparrow(80, 120, 0.6, { k: 'X', fly: true, mood: 'joy' }), "콕콕콕") },
      { tone: ["sad"],
        text: ["드디어 딸기잼을 만드는 날이 왔어요.", "[T의] 줄도, [G의] 줄도 딸기가 가득.", "그런데 [D의] 줄은 텅 비어 있었어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { eaten: true, n: 3 }) + A.berries(100, 244, { ripe: true, n: 3 }) + A.berries(240, 252, { ripe: true, n: 3 }) + A.bunny(170, 252, 0.85, { k: 'T', mood: 'joy' }) + A.bear(330, 252, 0.95, { k: 'G', mood: 'joy', flip: true }) + A.squirrel(50, 252, 0.95, { k: 'D', mood: 'sad' }), "잼 만드는 날") },
      { tone: ["sad", "slow"],
        text: ["<q data-s=\"G\">[D야], 너 새 쫓기 당번이었잖아.</q>", "<q data-s=\"D\">매번 '이따가 할게!' 했어…</q>", "[D는] 고개를 푹 숙였어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { eaten: true, n: 3 }) + A.berries(100, 244, { n: 3 }) + A.berries(240, 252, { n: 3 }) + A.squirrel(150, 252, 0.95, { k: 'D', mood: 'sad' }) + A.bear(300, 252, 1, { k: 'G', mood: 'sad', flip: true }), "들킨 마음") },
      { tone: ["sad", "slow"], act: "다람이 마음은 지금 어떨까요?",
        text: ["친구들 냄비에서 달콤한 냄새가 솔솔.", "[D는] 빈 바구니만 꼭 쥐고 있었어요.", "<q data-s=\"D\">내 몫은… 하나도 없어.</q>"],
        art: A => A.wrap(A.sunset() + A.campfire(300, 252) + A.cookPot(300, 232) + A.steam(300, 196) + A.bunny(380, 252, 0.85, { k: 'T', mood: 'happy', flip: true }) + A.bear(440, 252, 0.9, { k: 'G', mood: 'happy', flip: true }) + A.squirrel(150, 252, 0.95, { k: 'D', mood: 'cry' }) + A.pouch(190, 250), "빈 바구니") },
      { tone: ["calm"],
        text: ["<q data-s=\"T\">딸기는 또 열려. 늦딸기가 남았잖아.</q>", "<q data-s=\"T\">이번엔 어떻게 해 볼 거야?</q>", "[D는] 꼬리를 꼭 감싸 안고 생각했어요."],
        art: A => A.wrap(A.sunset() + A.bunny(300, 252, 0.9, { k: 'T', mood: 'happy', flip: true }) + A.squirrel(170, 252, 0.95, { k: 'D', mood: 'shy' }), "토순이의 물음") },
      { tone: ["puzzled"],
        text: ["<q data-s=\"D\">노는 게 재밌으면 자꾸 잊어버려.</q>", "<q data-s=\"D\">잊지 않는 방법이 없을까?</q>", "[D는] 넓적한 바위에 그림을 그리기 시작했어요."],
        art: A => A.wrap(A.meadow() + A.rock(270, 252, 2) + A.squirrel(160, 252, 1, { k: 'D', mood: 'happy' }), "왜 잊었을까") },
      { tone: ["warm"], act: "다람이처럼 하루 순서를 손가락으로 세어 볼까요? 하나, 밭! 둘, 놀이!",
        text: ["해님 그림 옆에는 딸기밭 그림.", "달님 그림 옆에는 잠자는 다람쥐 그림.", "<q data-s=\"D\">아침마다 밭부터, 놀이는 그다음!</q>"],
        art: A => A.wrap(A.meadow() + A.chart(280, 252, 1.4, 0) + A.squirrel(160, 252, 1, { k: 'D', mood: 'joy' }), "그림 약속판") },
      { tone: ["playful"], sfx: ["pebble"],
        text: ["도토리를 매달아 딸랑딸랑 허수아비도 만들었어요.", "바람이 불면 딸랑딸랑 소리가 나요.", "새들이 깜짝 놀라 다른 곳으로 날아갔어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { small: true, n: 3 }) + A.berries(100, 244, { n: 3 }) + A.berries(240, 252, { n: 3 }) + A.scarecrow(60, 238, 1, 14) + A.sparrow(200, 110, 0.6, { k: 'X', fly: true, mood: 'happy' }) + A.squirrel(300, 252, 1, { k: 'D', mood: 'joy', flip: true }), "딸랑딸랑 허수아비") },
      { tone: ["bright"],
        text: ["이제 [D는] 아침마다 약속판을 봐요.", "딸기밭을 살피고, 허수아비를 고치고.", "<q data-s=\"D\">다 했다! 이제 놀아야지!</q>"],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { small: true, n: 3 }) + A.berries(100, 244, { n: 3 }) + A.berries(240, 252, { n: 3 }) + A.scarecrow(60, 238, 1, 0) + A.chart(400, 252, 1, 3) + A.squirrel(250, 252, 1, { k: 'D', mood: 'joy' }), "매일 아침") },
      { tone: ["playful"],
        text: ["<q data-s=\"G\">[D야], 도토리 굴리기 하자!</q>", "<q data-s=\"D\">좋아! 밭 한 번 보고 올게!</q>", "[D는] 밭을 먼저 보고 와서 신나게 놀았어요."],
        art: A => A.wrap(A.meadow() + A.pile(250, 250, 6) + A.bear(330, 252, 1, { k: 'G', mood: 'joy', flip: true }) + A.squirrel(170, 252, 1, { k: 'D', mood: 'joy' }), "놀자는 친구") },
      { tone: ["joyful"], sfx: ["sparkle"],
        text: ["여름 끝, [D의] 줄에 늦딸기가 주렁주렁.", "하나도 쪼이지 않고 빨갛게 익었어요.", "<q data-s=\"T\">와, 제일 크고 빨간 딸기다!</q>"],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { ripe: true, n: 3 }) + A.berries(100, 244, { n: 3 }) + A.berries(240, 252, { n: 3 }) + A.scarecrow(-80, 230, .9, 10) + A.squirrel(170, 252, 1, { k: 'D', mood: 'joy' }) + A.bunny(280, 252, 0.9, { k: 'T', mood: 'joy', flip: true }) + A.sparkles(40, 170), "빨간 늦딸기") },
      { tone: ["warm"],
        text: ["[D는] 딸기를 따서 잼을 만들었어요.", "그리고 작은 병 세 개에 나눠 담았지요.", "<q data-s=\"D\">하나는 [T], 하나는 [G], 하나는 나!</q>"],
        art: A => A.wrap(A.indoor() + A.table(240, 214, 200) + A.jamJar(205, 214, 1.1) + A.jamJar(240, 214, 1.1) + A.jamJar(275, 214, 1.1) + A.squirrel(110, 252, 1, { k: 'D', mood: 'joy' }) + A.bunny(370, 252, 0.85, { k: 'T', mood: 'joy', flip: true }), "세 병의 잼") },
      { tone: ["warm"], sfx: ["chick"],
        text: ["[D는] 잘 익은 딸기 몇 알을 밭가에 놓아두었어요.", "<q data-s=\"D\">새들아, 이건 너희 몫이야!</q>", "새들이 고맙다는 듯 짹짹 노래했어요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { ripe: true, n: 3 }) + A.berries(100, 244, { n: 3 }) + A.berries(240, 252, { n: 3 }) + A.scarecrow(-80, 230, .9, 0) + A.sparrow(130, 236, 0.65, { k: 'X', mood: 'joy', flip: true }) + A.sparrow(180, 120, 0.6, { k: 'X', fly: true, mood: 'joy' }) + A.squirrel(280, 252, 1, { k: 'D', mood: 'joy', flip: true }), "새들 몫") },
      { tone: ["warm"], act: "다 같이 말해요: \"내 일은 내가, 끝까지 척척!\"",
        text: ["이제 [D는] 맡은 일이 생기면 이렇게 말해요.", "<q data-s=\"D\">내 일은 내가, 끝까지 척척!</q>", "약속판의 해님이 반짝 웃는 것 같아요."],
        art: A => A.wrap(A.meadow() + A.fence(330, 520, 236) + A.berries(-40, 236, { ripe: true, n: 3 }) + A.berries(100, 244, { ripe: true, n: 3 }) + A.berries(240, 252, { ripe: true, n: 3 }) + A.chart(400, 252, 1, 3) + A.squirrel(300, 252, 1, { k: 'D', mood: 'joy', flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 허수아비 놀이. 아이는 허수아비가 되어 두 팔을 벌리고 서요. 어른이 '짹짹' 새가 되어 다가오면 팔을 흔들며 '훠이훠이!' 다섯 번 쫓아내기.", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>빈 바구니를 들고 있을 때 [D는] 어떤 마음이었을까요?</li><li>[D의] 늦딸기는 어떻게 지킬 수 있었을까요?</li><li>우리 집에서 내가 맡은 일은 무엇인가요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.table(240, 214, 200) + A.jamJar(205, 214, 1.1) + A.jamJar(240, 214, 1.1) + A.jamJar(275, 214, 1.1) + A.squirrel(100, 252, 1, { k: 'D', mood: 'joy' }) + A.bunny(360, 252, 0.85, { k: 'T', mood: 'joy', flip: true }) + A.bear(420, 252, 0.9, { k: 'G', mood: 'joy', flip: true }), "딸기잼 잔치") }
    ]
  },
  {
    id: 'tunnel', title: "꼼지의 일곱 번째 굴", theme: "다시 도전", minutes: '9분', inspired: "스코틀랜드 옛이야기 「브루스 왕과 거미」",
    cast: [{ k: "K", base: "꼼지", kind: "아기 두더지", icon: "🐾", who: "아이를 추천해요" }, { k: "B", base: "퐁당", kind: "수달", icon: "🦦", who: "가족 누구나" }],
    cover: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.web(40, 160, 0.9, { dew: true }) + A.spider(40, 160, 1.1) + A.mole(170, 252, 1.05, { k: 'K', mood: 'joy' }) + A.otter(370, 262, 1, { k: 'B', mood: 'joy', wave: true, flip: true }), "꼼지의 일곱 번째 굴"),
    pages: [
      { text: ["<h2>[K의] 일곱 번째 굴</h2>", "<p class=\"by\">무너지면 다시, 더 튼튼하게!</p>", "<p class=\"src\">스코틀랜드 옛이야기 「브루스 왕과 거미」에서 씨앗을 얻은 새 이야기</p>"], art: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.web(40, 160, 0.9, { dew: true }) + A.spider(40, 160, 1.1) + A.mole(170, 252, 1.05, { k: 'K', mood: 'joy' }) + A.otter(370, 262, 1, { k: 'B', mood: 'joy', wave: true, flip: true }), "꼼지의 일곱 번째 굴") },
      { tone: ["bright"],
        text: ["시냇물 이쪽에는 [K*가] 살았어요.", "저쪽에는 수달 [B가] 살았지요.", "<q data-s=\"B\">[K야], 이리 건너와! 같이 놀자!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.mole(120, 252, 1, { k: 'K', mood: 'happy' }) + A.otter(370, 262, 1, { k: 'B', mood: 'joy', wave: true, flip: true }), "시냇물 건너 친구") },
      { tone: ["calm"],
        text: ["<q data-s=\"K\">나는 헤엄을 못 쳐.</q>", "[K는] 작은 앞발을 내려다보았어요.", "<q data-s=\"K\">그 대신 나는 땅을 잘 파지!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.mole(160, 252, 1.1, { k: 'K', mood: 'sad' }) + A.otter(370, 262, 1, { k: 'B', mood: 'happy', flip: true }), "헤엄은 못 해도") },
      { tone: ["bright"], act: "두더지처럼 두 손으로 흙을 파 볼까요? 파닥파닥!",
        text: ["<q data-s=\"K\">시냇물 밑으로 굴을 파서 갈게!</q>", "<q data-s=\"B\">우아, 기다릴게!</q>", "[K는] 앞발을 싹싹 비볐어요."],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.mole(160, 252, 1.1, { k: 'K', mood: 'joy', dig: true }) + A.otter(370, 262, 1, { k: 'B', mood: 'joy', wave: true, flip: true }), "굴을 파자") },
      { tone: ["tense"], sfx: ["crash"],
        text: ["[K는] 넓고 크게 굴을 팠어요.", "그런데 우르르, 천장이 무너졌어요.", "<q data-s=\"K\">무너졌다! 이제 그만할래.</q>"],
        art: A => A.wrap(A.tunnel() + A.rubble(220, 262, 1.2) + A.mole(120, 262, 1, { k: 'K', mood: 'cry' }) + A.ouch(170, 200), "첫 번째 굴") },
      { tone: ["warm"],
        text: ["<q data-s=\"B\">[K야], 괜찮아? 다친 데 없어?</q>", "[K는] 흙을 털고 일어났어요.", "<q data-s=\"K\">그래도… 한 번만 더 해 볼까?</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(120, 252, 1) + A.mound(220, 252, .7) + A.mole(150, 252, 1, { k: 'K', mood: 'happy', flip: true }) + A.otter(370, 262, 1, { k: 'B', mood: 'sad', flip: true }), "한 번만 더") },
      { tone: ["tense"], sfx: ["drip", "thud"],
        text: ["이번엔 아주 빨리빨리, 얕게 팠어요.", "그런데 시냇물이 졸졸 스며들었어요.", "축축한 흙이 철퍼덕 무너졌어요.", "<q data-s=\"K\">무너졌다! 이제 그만할래.</q>"],
        art: A => A.wrap(A.tunnel() + A.rubble(250, 262, 1.1) + A.drops(260, 190) + A.drops(300, 170) + A.mole(130, 262, 1, { k: 'K', mood: 'cry' }), "두 번째 굴") },
      { tone: ["sad"], sfx: ["pour"],
        text: ["세 번째는 모래밭 밑으로 팠어요.", "모래가 스르르 흘러내려 굴이 막혔어요.", "<q data-s=\"K\">무너졌다! 이제 그만할래.</q>"],
        art: A => A.wrap(A.tunnel() + `<path d="M180,262 Q230,200 290,262 Z" fill="#e9cf8f"/>` + A.mole(130, 262, 1, { k: 'K', mood: 'cry' }), "세 번째 굴") },
      { tone: ["sad", "slow"],
        text: ["[K는] 흙투성이로 굴속에 털썩 앉았어요.", "<q data-s=\"K\">무너졌다! 이제 그만할래. 나는 안 되나 봐.</q>", "멀리서 [B가] 부르는 소리도 들리지 않았어요."],
        art: A => A.wrap(A.tunnel() + A.rubble(260, 262, 1) + A.mole(170, 262, 1, { k: 'K', mood: 'sad' }), "털썩") },
      { tone: ["calm"],
        text: ["굴 입구에 거미 한 마리가 있었어요.", "빗방울에 거미줄이 툭 끊어졌어요.", "거미는 다시 줄을 타고 올라갔어요."],
        art: A => A.wrap(A.tunnel() + A.rain(20) + A.web(80, 140, 1.1, { broken: true }) + A.spider(80, 190, 1.4, 50) + A.mole(250, 262, 1, { k: 'K', mood: 'sad', flip: true }), "거미 한 마리") },
      { tone: ["calm", "slow"], act: "거미가 몇 번 올라가는지 세어 볼까요? 하나, 둘, 셋…",
        text: ["한 번, 두 번, 세 번… 거미는 자꾸 떨어졌어요.", "그래도 다시, 또다시 올라갔어요."],
        art: A => A.wrap(A.tunnel() + A.web(80, 140, 1.1, { broken: true }) + A.spider(80, 210, 1.4, 70) + A.mole(250, 262, 1, { k: 'K', mood: 'happy', flip: true }), "또 떨어져도") },
      { tone: ["joyful"], sfx: ["sparkle"],
        text: ["네 번, 다섯 번, 여섯 번.", "그리고 일곱 번째!", "드디어 동그란 거미줄이 완성됐어요."],
        art: A => A.wrap(A.tunnel() + A.web(80, 140, 1.1, { dew: true }) + A.spider(80, 140, 1.4) + A.mole(250, 262, 1, { k: 'K', mood: 'joy', flip: true }) + A.sparkles(150, 120), "일곱 번째 거미줄") },
      { tone: ["warm"],
        text: ["<q data-s=\"K\">거미도 여섯 번이나 떨어졌구나.</q>", "<q data-s=\"K\">그런데 매번 조금씩 다르게 했어.</q>", "[K는] 무너진 굴 세 개를 하나씩 떠올렸어요."],
        art: A => A.wrap(A.tunnel() + A.web(60, 140, 1, { dew: true }) + A.spider(60, 140, 1.2) + A.mole(220, 262, 1.05, { k: 'K', mood: 'happy' }) + A.thought(330, 120, A.rubble(300, 140, .4) + A.rubble(360, 140, .4)), "꼼지의 깨달음") },
      { tone: ["warm"], act: "꼼지는 이번엔 어떻게 팔까요?",
        text: ["<q data-s=\"K\">첫 번째는 너무 넓었고,</q>", "<q data-s=\"K\">두 번째는 너무 얕았고, 세 번째는 모래였어.</q>", "<q data-s=\"K\">그럼 좁게, 깊게, 단단한 흙으로!</q>"],
        art: A => A.wrap(A.tunnel() + A.mole(200, 262, 1.1, { k: 'K', mood: 'joy' }) + A.sparkles(260, 160), "무너진 까닭") },
      { tone: ["warm"], sfx: ["pebble"], act: "벽을 다지듯 주먹으로 바닥을 콩콩 두드려 볼까요?",
        text: ["[K는] 나무뿌리로 천장을 받쳤어요.", "조약돌을 꾹꾹 박아 벽도 다졌지요.", "천천히, 차근차근, 더 튼튼하게."],
        art: A => A.wrap(A.tunnel() + A.roots(200, 200, 1.1) + A.pebbles(130, 270) + A.pebbles(280, 266) + A.mole(200, 262, 1, { k: 'K', mood: 'happy', dig: true }), "더 튼튼하게") },
      { tone: ["tense"], sfx: ["thud"],
        text: ["그래도 굴은 또 조금 무너졌어요. 네 번째.", "다섯 번째, 여섯 번째… 그때마다 고쳤어요.", "<q data-s=\"K\">무너지면 다시, 더 튼튼하게!</q>"],
        art: A => A.wrap(A.tunnel() + A.roots(200, 200, 1.1) + A.rubble(300, 262, .6) + A.mole(190, 262, 1, { k: 'K', mood: 'happy', dig: true }), "또 무너져도") },
      { tone: ["calm"], sfx: ["drip"],
        text: ["일곱 번째 굴은 길고 단단했어요.", "머리 위로 시냇물이 졸졸 흘렀지만", "굴은 끄떡없었답니다."],
        art: A => A.wrap(A.tunnel() + A.roots(120, 200, 1) + A.roots(300, 200, 1) + `<path d="M-200,-40 H600 V-10 Q200,10 -200,-10 Z" fill="#6cc0ef"/>` + A.mole(220, 262, 1, { k: 'K', mood: 'joy', dig: true }), "일곱 번째 굴") },
      { tone: ["joyful"], sfx: ["pop"],
        text: ["흙을 한 번 더 팠더니 빛이 쏟아졌어요.", "쏙! [K의] 코가 땅 위로 나왔어요.", "<q data-s=\"B\">[K야]! 정말 건너왔구나!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(-40, 252, 1) + A.mound(430, 252, 1) + A.mole(430, 262, 0.9, { k: 'K', mood: 'joy', flip: true }) + A.otter(340, 262, 1, { k: 'B', mood: 'joy' }) + A.sparkles(400, 170), "빛이다!") },
      { tone: ["joyful"], sfx: ["laugh"],
        text: ["두 친구는 얼싸안고 빙글빙글 돌았어요.", "<q data-s=\"B\">헤엄 대신 굴이라니, 최고다!</q>", "<q data-s=\"K\">일곱 번 만에 해냈어!</q>"],
        art: A => A.wrap(A.meadow() + A.brook() + A.mound(430, 252, 1) + A.mole(260, 252, 1.05, { k: 'K', mood: 'joy' }) + A.otter(320, 252, 1, { k: 'B', mood: 'joy', flip: true }), "얼싸안고") },
      { tone: ["warm"],
        text: ["굴 입구 거미줄에 이슬이 반짝반짝.", "<q data-s=\"K\">고마워, 거미야. 네 덕분이야.</q>", "거미는 대답 대신 줄을 살랑 흔들었어요."],
        art: A => A.wrap(A.meadow() + A.mound(120, 252, 1.2) + A.web(50, 160, 1, { dew: true }) + A.spider(50, 160, 1.2) + A.mole(200, 252, 1, { k: 'K', mood: 'joy', flip: true }), "거미에게 인사") },
      { tone: ["warm"], act: "다 같이 말해요: \"무너지면 다시, 더 튼튼하게!\"",
        text: ["이제 시냇물 밑에는 튼튼한 굴이 있어요.", "[K는] 무언가 무너질 때마다 이렇게 말해요.", "<q data-s=\"K\">무너지면 다시, 더 튼튼하게!</q>"],
        art: A => A.wrap(A.sunset() + A.brook() + A.mound(120, 252, 1) + A.mound(430, 252, 1) + A.mole(160, 252, 1, { k: 'K', mood: 'joy' }) + A.otter(370, 262, 1, { k: 'B', mood: 'joy', wave: true, flip: true }), "바뀐 후렴") },
      { end: true, act: "몸으로 놀아요: 두더지 굴 지나가기. 이불이나 의자 밑으로 굴을 만들고 엎드려 기어서 지나가요. 한 번 지나갈 때마다 '더 튼튼하게!' 외치며 일곱 번!", text: ['<h2>끝</h2>', '<p><b>함께 이야기해요</b></p>', "<ol><li>굴이 세 번이나 무너졌을 때 [K는] 어떤 마음이었을까요?</li><li>거미를 보고 [K는] 무엇을 알게 되었을까요?</li><li>잘 안 됐지만 다시 해서 해낸 일이 있나요?</li></ol>"], art: A => A.wrap(A.meadow() + A.bunting() + A.brook() + A.mound(430, 252, 1) + A.mole(250, 252, 1, { k: 'K', mood: 'joy' }) + A.otter(310, 252, 1, { k: 'B', mood: 'joy', flip: true }), "시냇물 건너 친구") }
    ]
  }
];
