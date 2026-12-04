// 슈크림 SP01 선화 스케치 콘티 — 그리기 부품 (1920×1080 좌표)
const INK = '#1d1d1f', RED = '#e0312b', GRAY = '#9a9a9a', LG = '#e6e6e6';
const BR = { // 임시 포인트색 (공식 색 확인 전, 콘티용)
  N: '#ff5f1f', A: '#2f6bff', AS: '#00a0dc', H: '#6a4cff', NB: '#e31837', SC: '#f2a900',
};
const BN = { N: 'Nike', A: 'adidas', AS: 'ASICS', H: 'HOKA', NB: 'New Balance', SC: 'Saucony' };
const ORDER = ['N', 'A', 'AS', 'H', 'NB', 'SC'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 6}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
const G = (x, y, s, inner, rot = 0, op = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" opacity="${op}">${inner}</g>`;
const T = (x, y, t, size = 44, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.wt || 700}" fill="${o.fill || INK}" text-anchor="${o.a || 'middle'}" opacity="${o.op ?? 1}"${o.rot ? ` transform="rotate(${o.rot},${x},${y})"` : ''}>${esc(t)}</text>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 0}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
const C = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
const E = (x, y, rx, ry, o = {}) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 6}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.op ?? 1}"/>`;
const L = (x1, y1, x2, y2, o = {}) => P(`M${x1},${y1} L${x2},${y2}`, o);

// 글자 폭 대략 계산 (한글 1, 영문 0.6)
const tw = (t, size) => [...String(t)].reduce((a, ch) => a + (/[가-힣·①②③]/.test(ch) ? 1 : 0.6), 0) * size;

function chip(x, y, t, o = {}) {
  const size = o.size || 38, w = tw(t, size) + size * 1.2, h = size * 1.6;
  return R(x - w / 2, y - h / 2, w, h, { r: h / 2, fill: o.fill || '#fff', stroke: o.stroke || INK, w: o.w ?? 5 }) +
    T(x, y + size * 0.36, t, size, { fill: o.color || INK });
}
// 화면 자막 자리 (하단 띠)
function cap(t, y = 975) {
  const size = 40, w = Math.min(1800, tw(t, size) + 120);
  return R(960 - w / 2, y - 45, w, 90, { r: 12, fill: 'rgba(0,0,0,0.08)', stroke: GRAY, w: 3, dash: '12 8' }) +
    T(960, y + 14, t, size, { wt: 600 });
}
// 카메라 움직임 화살표 (빨강)
function arrow(x1, y1, x2, y2, label, o = {}) {
  const ang = Math.atan2(y2 - y1, x2 - x1), hl = 34;
  const a1 = ang + Math.PI * 0.82, a2 = ang - Math.PI * 0.82;
  let s = P(`M${x1},${y1} L${x2},${y2}`, { stroke: o.c || RED, w: o.w || 8, dash: o.solid ? null : '22 14' }) +
    P(`M${x2 + hl * Math.cos(a1)},${y2 + hl * Math.sin(a1)} L${x2},${y2} L${x2 + hl * Math.cos(a2)},${y2 + hl * Math.sin(a2)}`, { stroke: o.c || RED, w: o.w || 8 });
  if (label) s += T(o.lx ?? (x1 + x2) / 2, o.ly ?? ((y1 + y2) / 2 - 22), label, o.size || 36, { fill: o.c || RED });
  return s;
}
function curveArrow(d, end, ang, label, lx, ly, o = {}) {
  const hl = 34, a1 = ang + Math.PI * 0.82, a2 = ang - Math.PI * 0.82;
  const [x2, y2] = end;
  return P(d, { stroke: o.c || RED, w: 8, dash: '22 14' }) +
    P(`M${x2 + hl * Math.cos(a1)},${y2 + hl * Math.sin(a1)} L${x2},${y2} L${x2 + hl * Math.cos(a2)},${y2 + hl * Math.sin(a2)}`, { stroke: o.c || RED, w: 8 }) +
    (label ? T(lx, ly, label, 36, { fill: o.c || RED }) : '');
}
const orbit = (x, y, rx, ry, label) => curveArrow(`M${x - rx},${y} A${rx},${ry} 0 1 0 ${x + rx * 0.7},${y - ry * 0.72}`, [x + rx * 0.7, y - ry * 0.72], -0.6, label, x, y + ry + 50);

// ── 신발 (측면, 앞코 오른쪽, 원점 = 뒤꿈치 바닥) 폭 약 400
function shoe(x, y, s = 1, o = {}) {
  const c = o.stroke || INK, w = (o.w || 6) / s;
  const mid = o.rocker
    ? `M4,-54 C120,-48 300,-44 392,-46 C404,-30 396,-10 360,-2 C300,10 140,8 40,4 C14,2 0,-24 4,-54 Z`
    : `M4,-50 C120,-44 300,-40 392,-44 C404,-30 398,-14 372,-8 C300,0 140,6 40,4 C14,2 0,-20 4,-50 Z`;
  const up = `M8,-50 C-2,-90 10,-118 40,-124 L72,-112 C110,-140 170,-134 210,-112 C270,-86 340,-74 388,-52 C396,-48 394,-44 388,-44 Z`;
  let out = '';
  if (o.ghost) return G(x, y, s, P(up, { stroke: c, w, dash: o.ghost }) + P(mid, { stroke: c, w, dash: o.ghost }), o.rot || 0, o.op ?? 1);
  out += P(up, { fill: o.fillU || '#fff', stroke: c, w }) + P(mid, { fill: o.midFill || '#f1f1f1', stroke: c, w });
  out += P('M110,-118 L150,-98 M140,-126 L178,-102 M172,-124 L206,-106', { stroke: c, w: w * 0.7 });
  if (o.band) out += P('M70,-66 C160,-80 250,-78 330,-62', { stroke: o.band, w: 14 / s });
  if (o.dirt) out += [[60, -30], [150, -20], [260, -70], [320, -26], [110, -80], [210, -12]].map(([a, b]) => C(a, b, 9, { fill: '#7a6a55', stroke: '#7a6a55', w: 1 })).join('') +
    P('M40,-10 C80,-14 120,-6 170,-12 M220,-8 C260,-14 300,-6 350,-14', { stroke: '#7a6a55', w: 5 / s });
  if (o.plate) out += P('M30,-22 C150,-18 280,-18 386,-34', { stroke: o.plate === true ? RED : o.plate, w: 8 / s, dash: o.plateDash });
  if (o.layers) out += P('M8,-26 C140,-22 280,-22 394,-30', { stroke: c, w: w * 0.8 }) + P('M10,-24 C140,-20 280,-20 392,-28 C398,-18 380,-8 360,-4 C300,6 140,6 40,4 C14,2 4,-10 10,-24Z', { fill: o.layers, stroke: 'none' });
  if (o.air) out += E(300, -28, 34, 12, { fill: '#cfe8ff', stroke: c, w: w * 0.8 }) + E(230, -27, 30, 11, { fill: '#cfe8ff', stroke: c, w: w * 0.8 });
  if (o.lugs) out += [40, 90, 140, 190, 240, 290, 340].map(a => R(a, -2, 26, 14, { fill: INK, w: 1 })).join('');
  return G(x, y, s, out, o.rot || 0, o.op ?? 1);
}
// 밑창 (위에서 본 모양, 앞코 오른쪽, 원점 = 뒤꿈치 가운데)
function sole(x, y, s = 1, o = {}) {
  const d = 'M0,0 C0,-48 60,-62 140,-56 C220,-50 300,-78 372,-62 C414,-50 414,50 372,62 C300,78 220,50 140,56 C60,62 0,48 0,0Z';
  let out = P(d, { fill: o.fill || '#f4f4f4', stroke: o.stroke || INK, w: 6 / s });
  if (o.tread !== false) out += [70, 130, 190, 250, 310, 360].map(a => P(`M${a},-40 L${a + 16},40`, { stroke: GRAY, w: 4 / s })).join('');
  if (o.patches) out += P('M20,-30 C40,-44 90,-48 110,-40 L110,40 C90,48 40,44 20,30Z', { fill: o.patches, stroke: 'none', op: 0.7 }) + P('M270,-60 C320,-70 370,-60 395,-30 L395,30 C370,60 320,70 270,60Z', { fill: o.patches, stroke: 'none', op: 0.7 });
  if (o.waffle) { for (let i = 40; i < 380; i += 34) for (let j = -40; j <= 40; j += 30) out += R(i, j - 9, 18, 18, { fill: INK, w: 1 }); }
  return G(x, y, s, out, o.rot || 0, o.op ?? 1);
}
// 달리는 다리 클로즈업 (신발 + 정강이)
function leg(x, y, s = 1, o = {}) {
  const sh = 'M24,-116 C14,-200 4,-300 -6,-430 L74,-430 C74,-300 76,-200 78,-110 Z';
  const inner = P(sh, { fill: '#fff', stroke: INK, w: 6 / s }) + P('M22,-150 C40,-158 60,-158 80,-148', { stroke: INK, w: 5 / s }) +
    shoe(0, 0, 1, { ...o, rot: 0 });
  return G(x, y, s, inner, o.rot || 0, o.op ?? 1);
}
// 전신 러너 (작은 실루엣)
function runner(x, y, s = 1, o = {}) {
  const c = o.c || INK, w = 16;
  const back = o.back;
  const inner = C(0, -178, 20, { fill: c, stroke: c, w: 2 }) +
    P('M0,-155 L-6,-92', { stroke: c, w }) +
    P(back ? 'M0,-148 L-28,-120 L-40,-100 M0,-148 L28,-122 L36,-100' : 'M0,-148 L26,-118 L48,-132 M0,-148 L-24,-122 L-34,-98', { stroke: c, w: 12 }) +
    P(back ? 'M-6,-92 L-16,-46 L-14,0 M-6,-92 L10,-50 L8,-14' : 'M-6,-92 L22,-52 L12,0 M-6,-92 L-28,-56 L-58,-42', { stroke: c, w });
  return G(x, y, s, inner, 0, o.op ?? 1);
}
// 손 (손바닥 + 손가락, rot=손가락 방향)
function hand(x, y, s = 1, rot = 0, o = {}) {
  const inner = R(-70, -60, 140, 130, { r: 50, fill: o.fill || '#fff', w: 6 / s }) +
    [-48, -16, 16, 48].map((a, i) => R(a - 14, -150 + (i === 0 || i === 3 ? 22 : 0), 28, 110, { r: 14, fill: o.fill || '#fff', w: 5 / s })).join('') +
    R(56, -40, 28, 90, { r: 14, fill: o.fill || '#fff', w: 5 / s });
  return G(x, y, s, inner, rot, o.op ?? 1);
}
function road(o = {}) { // 원근 도로 + 지평선
  const hy = o.hy || 430;
  return L(0, hy, 1920, hy, { w: 4, stroke: GRAY }) + P(`M860,${hy} L120,1080 M1060,${hy} L1800,1080`, { w: 6 }) +
    P(`M960,${hy + 20} L960,${hy + 80} M960,${hy + 140} L960,${hy + 240} M960,${hy + 320} L960,${hy + 480}`, { w: 10, stroke: GRAY });
}
function skyline(y = 430, op = 0.6) {
  let d = `M0,${y}`; let x = 0; const hs = [60, 120, 80, 160, 100, 70, 140, 90, 180, 110, 60, 130, 90, 150, 70, 100];
  hs.forEach((h, i) => { const w = 120; d += ` L${x},${y - h} L${x + w},${y - h}`; x += w; }); d += ` L1920,${y}`;
  return P(d, { w: 4, stroke: GRAY, op });
}
function sun(x, y, r = 70) {
  let s = C(x, y, r, { fill: '#fff6d6', stroke: '#e0a400', w: 5 });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += L(x + Math.cos(a) * (r + 20), y + Math.sin(a) * (r + 20), x + Math.cos(a) * (r + 60), y + Math.sin(a) * (r + 60), { stroke: '#e0a400', w: 5 }); }
  return s;
}
function tree(x, y, s = 1) { return G(x, y, s, L(0, 0, 0, -120, { w: 10 }) + C(0, -190, 80, { fill: '#f2f2f2', w: 6 })); }
const speed = (x, y, n = 4, len = 160, gap = 34) => Array.from({ length: n }, (_, i) => L(x, y + i * gap, x - len + i * 20, y + i * gap, { stroke: GRAY, w: 5 })).join('');
function clock(x, y, t, size = 150, o = {}) {
  const w = tw(t, size) * 1.05 + 80;
  return R(x - w / 2, y - size * 0.95, w, size * 1.3, { r: 16, fill: o.fill || '#111', stroke: o.stroke || INK, w: 6 }) +
    T(x, y + size * 0.05, t, size, { fill: o.color || '#fff', wt: 800 });
}
function card(x, y, w, h, title, lines = [], o = {}) {
  let s = R(x, y, w, h, { r: 18, fill: o.fill || '#fff', w: 5, stroke: o.stroke || INK });
  if (title) s += T(x + w / 2, y + 62, title, o.ts || 40, { fill: o.tc || INK });
  lines.forEach((l, i) => s += T(x + w / 2, y + 120 + i * 48, l, o.ls || 32, { wt: 500 }));
  return s;
}
function plate(x, y, s = 1, o = {}) { // 카본 판 (위에서 본 모양)
  const d = 'M0,0 C0,-40 50,-52 140,-46 C220,-40 300,-64 372,-50 C404,-40 404,40 372,50 C300,64 220,40 140,46 C50,52 0,40 0,0Z';
  let inner = P(d, { fill: '#2b2b2b', stroke: INK, w: 6 / s });
  for (let i = 20; i < 390; i += 26) inner += L(i, -50, i + 30, 50, { stroke: '#555', w: 3 / s });
  if (o.slot) inner += P('M110,0 L330,0', { stroke: '#fff', w: 14 / s });
  return G(x, y, s, inner, o.rot || 0);
}
function drop(x, y, s = 1, o = {}) { return G(x, y, s, P('M0,-60 C20,-30 40,-6 40,16 C40,40 22,56 0,56 C-22,56 -40,40 -40,16 C-40,-6 -20,-30 0,-60Z', { fill: o.fill || '#d8ecff', stroke: o.stroke || '#2a7bd4', w: 6 / s }), 0, o.op ?? 1); }
function thermo(x, y, s = 1, lv = 0.3) {
  return G(x, y, s, R(-24, -220, 48, 220, { r: 24, fill: '#fff' }) + C(0, 30, 46, { fill: '#e0312b', stroke: INK }) + R(-10, -220 * lv, 20, 220 * lv + 10, { fill: '#e0312b', stroke: 'none' }) +
    [0.2, 0.4, 0.6, 0.8].map(v => L(24, -220 * v, 50, -220 * v, { w: 4 })).join(''));
}
function feather(x, y, s = 1, rot = 0) { return G(x, y, s, P('M0,0 C40,-60 120,-110 200,-120 C170,-60 110,-10 0,0Z', { fill: '#fff' }) + P('M0,0 C70,-50 130,-90 200,-120', { w: 4 }), rot); }
function scale(x, y, s = 1, num = '', note = '') {
  return G(x, y, s, R(-130, -20, 260, 80, { r: 14, fill: '#f4f4f4' }) + T(0, 34, num, 30, { wt: 800 }) + (note ? T(0, 100, note, 26, { wt: 500, fill: '#555' }) : ''));
}
function film(x, y, w, h, o = {}) {
  let s = R(x, y, w, h, { fill: o.fill || '#2b2b2b', stroke: INK, w: 4 });
  for (let i = x + 20; i < x + w - 20; i += 50) s += R(i, y + 10, 26, 20, { fill: '#fff', w: 1, stroke: '#fff' }) + R(i, y + h - 30, 26, 20, { fill: '#fff', w: 1, stroke: '#fff' });
  return s;
}
function doc(x, y, w, h, o = {}) {
  let s = R(x, y, w, h, { fill: '#fff', w: 5 });
  for (let i = 0; i < (o.n || 10); i++) s += L(x + 50, y + 90 + i * 46, x + w - 50 - (i % 3) * 60, y + 90 + i * 46, { stroke: GRAY, w: 6 });
  (o.hl || []).forEach(i => s += R(x + 40, y + 66 + i * 46, w - 80, 40, { fill: 'rgba(255,214,0,0.5)', stroke: 'none' }));
  return s;
}
function foam(x, y, w, h, cell = 40, o = {}) {
  let s = R(x, y, w, h, { r: 10, fill: o.fill || '#f6f6f6', w: 5 });
  for (let i = x + cell / 2; i < x + w; i += cell) for (let j = y + cell / 2; j < y + h; j += cell * 0.9) s += E(i, j, cell * 0.42 * (o.sx || 1), cell * 0.38 * (o.sy || 1), { stroke: GRAY, w: 3 });
  return s;
}
const dark = (op = 1) => R(0, 0, 1920, 1080, { fill: '#c9c9c9', stroke: 'none', op });
const sepia = () => R(0, 0, 1920, 1080, { fill: '#efe3c8', stroke: 'none' });
const note = (x, y, t, o = {}) => T(x, y, t, o.size || 30, { fill: o.c || '#666', wt: 600, a: o.a || 'start' });
const label = (x, y, t, o = {}) => T(x, y, t, o.size || 40, { fill: o.c || INK, wt: 700, a: o.a || 'middle' });
const spot = (x, y, w) => P(`M${x - 60},0 L${x + 60},0 L${x + w / 2},${y} L${x - w / 2},${y} Z`, { fill: 'rgba(255,240,170,0.55)', stroke: 'none' });
const flash = () => R(0, 0, 1920, 1080, { fill: 'rgba(255,255,255,0.6)', stroke: 'none' });
const vline = (x, o = {}) => L(x, 0, x, 1080, { w: o.w || 8 });
const sparkle = (x, y, s = 1) => G(x, y, s, P('M0,-40 L10,-10 L40,0 L10,10 L0,40 L-10,10 L-40,0 L-10,-10Z', { fill: '#fff6c2', stroke: '#c99a00', w: 4 }));

module.exports = { INK, RED, GRAY, LG, BR, BN, ORDER, P, G, T, R, C, E, L, tw, chip, cap, arrow, curveArrow, orbit, shoe, sole, leg, runner, hand, road, skyline, sun, tree, speed, clock, card, plate, drop, thermo, feather, scale, film, doc, foam, dark, sepia, note, label, spot, flash, vline, sparkle };
