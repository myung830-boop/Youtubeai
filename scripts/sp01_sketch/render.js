// 슈크림 SP01 선화 스케치 콘티 → 시트 PNG (6컷/장)
// 실행: node scripts/sp01_sketch/render.js [출력폴더]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const CUTS = require('./cuts');
const ROOT = path.resolve(__dirname, '../..');
const sb = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/episodes/shoecream-sp01/storyboard.json'), 'utf8'));
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'docs/episodes/shoecream-sp01/sketch'));
fs.mkdirSync(OUT, { recursive: true });
const font = f => 'file://' + path.join(ROOT, 'public/fonts', f);
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SRC = { A: ['실사', '#2a7bd4'], B: ['모션그래픽', '#7a3cc4'], C: ['AI 영상', '#d96a00'] };

const css = `
@font-face{font-family:P;src:url(${font('Pretendard-Regular.woff2')});font-weight:400}
@font-face{font-family:P;src:url(${font('Pretendard-Medium.woff2')});font-weight:500 600}
@font-face{font-family:P;src:url(${font('Pretendard-Bold.woff2')});font-weight:700}
@font-face{font-family:P;src:url(${font('Pretendard-ExtraBold.woff2')});font-weight:800 900}
*{box-sizing:border-box;margin:0}
body{width:1920px;background:#ecebe7;font-family:P;color:#1d1d1f;padding:28px 36px}
h1{font-size:30px;font-weight:800;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:18px}
h1 small{font-size:20px;font-weight:500;color:#666}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:26px 30px}
.p{background:#fff;border-radius:10px;padding:14px 16px 16px;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.hd{display:flex;gap:10px;align-items:center;font-size:20px;margin-bottom:8px}
.hd b{font-size:26px;font-weight:900}
.tc{color:#555;font-weight:600}
.src{color:#fff;border-radius:6px;padding:2px 10px;font-weight:700;font-size:17px}
.sec{margin-left:auto;color:#888;font-size:17px}
svg{width:100%;display:block;border:2px solid #1d1d1f;border-radius:4px;background:#fff;font-family:P}
.nar{font-size:21px;font-weight:600;margin-top:10px;line-height:1.38}
.row{font-size:16.5px;color:#444;margin-top:5px;line-height:1.35}
.row i{font-style:normal;font-weight:700;color:#e0312b}
.row u{text-decoration:none;font-weight:700;color:#555}
`;
function panel(c) {
  const fn = CUTS[c.cut];
  const svg = `<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">${fn ? fn() : ''}</svg>`;
  const [sn, sc] = SRC[c.src];
  return `<div class="p"><div class="hd"><b>컷 ${String(c.cut).padStart(2, '0')}</b><span class="tc">${c.in}–${c.out}</span><span class="src" style="background:${sc}">${c.src} ${sn}</span><span class="sec">${esc(c.section)}</span></div>
${svg}
<div class="nar">“${esc(c.narration.replace(/\(.*?\)\s*/g, '')) || '—'}”</div>
${c.caption ? `<div class="row"><u>자막</u> ${esc(c.caption)}</div>` : ''}
<div class="row"><i>카메라</i> ${esc(c.camera)} · <u>전환</u> ${esc(c.transition)}</div></div>`;
}
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 }, deviceScaleFactor: 1 });
  const per = 6, n = Math.ceil(sb.length / per), files = [];
  const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
  for (let k = 0; k < n; k++) {
    if (only && !only.includes(k + 1)) continue;
    const cs = sb.slice(k * per, k * per + per);
    const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><body><h1><span>슈크림 특집 · 마라톤 러닝화의 모든 것! — 선화 스케치 콘티 ${k + 1}/${n}</span><small>컷 ${cs[0].cut}–${cs[cs.length - 1].cut} · 브랜드 색은 콘티용 임시색 · 빨강 = 카메라 움직임</small></h1><div class="grid">${cs.map(panel).join('')}</div></body>`;
    const tmp = path.join(OUT, `_sheet.html`);
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp); await page.evaluate(() => document.fonts.ready);
    const f = path.join(OUT, `sketch_${String(k + 1).padStart(2, '0')}_cut${String(cs[0].cut).padStart(2, '0')}-${String(cs[cs.length - 1].cut).padStart(2, '0')}.png`);
    await page.screenshot({ path: f, fullPage: true }); files.push(f);
    fs.unlinkSync(tmp);
  }
  await browser.close();
  console.log(files.join('\n'));
})();
