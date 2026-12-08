// Բոլոր սիմուլյացիաների ընդհանուր ֆունկցիաները
const NS = 'http://www.w3.org/2000/svg';
const sv = document.getElementById('sv'), panel = document.getElementById('panel');
const $ = (id) => document.getElementById(id);
const S = (t, a = {}, p = sv, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; if (p) p.appendChild(e); return e; };
const fmt = (x, d = 2) => { if (x === null || !Number.isFinite(x)) return '—'; let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); if (s === '-0') s = '0'; return s.replace('.', ',').replace('-', '−'); };
const pt = (e) => { const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const narrow = () => window.innerWidth < 640;
function setVB(x, y, w, h, bg) { sv.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); if (bg) sv.parentElement.style.background = bg; }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// վիճակագրություն
const St = {
  sorted: (a) => [...a].sort((x, y) => x - y),
  sum: (a) => a.reduce((s, v) => s + v, 0),
  mean: (a) => (a.length ? St.sum(a) / a.length : NaN),
  median(a) { if (!a.length) return NaN; const s = St.sorted(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; },
  quartiles(a) { const s = St.sorted(a), n = s.length; if (n < 2) return [s[0], s[0], s[0]]; const h = Math.floor(n / 2); return [St.median(s.slice(0, h)), St.median(s), St.median(s.slice(n % 2 ? h + 1 : h))]; },
  modes(a) { const m = new Map(); a.forEach((v) => m.set(v, (m.get(v) || 0) + 1)); const mx = Math.max(0, ...m.values()); if (mx <= 1) return []; return [...m.entries()].filter(([, c]) => c === mx).map(([v]) => v).sort((x, y) => x - y); },
  variance(a) { const m = St.mean(a); return St.mean(a.map((v) => (v - m) ** 2)); },
  sd: (a) => Math.sqrt(St.variance(a)),
};

// գրադիենտներ և ստվեր
function defs() {
  const d = S('defs');
  const lg = (id, stops, x2 = 0, y2 = 1) => { const g = S('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, d); stops.forEach(([o, c]) => S('stop', { offset: o, 'stop-color': c }, g)); };
  lg('wall', [[0, '#E6F3FC'], [1, '#C9E4F6']]);
  lg('wood', [[0, '#D9A066'], [1, '#B07440']]);
  lg('sky', [[0, '#9ED3F5'], [1, '#E3F4FD']]);
  lg('dusk', [[0, '#3E5C8A'], [1, '#A9C7E6']]);
  lg('grass', [[0, '#8CCB6A'], [1, '#5EA444']]);
  lg('plank', [[0, '#C98B55'], [1, '#9A6235']]);
  lg('metal', [[0, '#D5DCE4'], [1, '#8C97A5']]);
  lg('sand', [[0, '#F3DDA6'], [1, '#D9B873']]);
  lg('track', [[0, '#D0573E'], [1, '#A8412C']]);
  lg('board', [[0, '#355F4E'], [1, '#274A3C']]);
  lg('screen', [[0, '#1F2A44'], [1, '#2D3B5E']]);
  const f = S('filter', { id: 'sh', x: '-30%', y: '-30%', width: '160%', height: '160%' }, d);
  S('feDropShadow', { dx: 0, dy: 3, stdDeviation: 2.5, 'flood-color': '#000', 'flood-opacity': .25 }, f);
  return d;
}

// երեխա (5–7-րդ դասարաններ)
const KIDS = [
  { n: 'Անի', skin: '#F6D2B4', hair: '#5A3420', shirt: '#7553AB', c: '#9B6FD6', girl: true },
  { n: 'Դավիթ', skin: '#E8B98F', hair: '#2B1A10', shirt: '#2F8F6B', c: '#4DB88A' },
  { n: 'Մանե', skin: '#F3C9A5', hair: '#C2672E', shirt: '#E0703A', c: '#F28C5A', girl: true },
  { n: 'Գոռ', skin: '#D9A57C', hair: '#3A2A1A', shirt: '#3B6FB6', c: '#5A92DC' },
  { n: 'Լիլիթ', skin: '#F6D7BD', hair: '#1E1410', shirt: '#D2462E', c: '#EE6B57', girl: true },
  { n: 'Արամ', skin: '#E2B08A', hair: '#7A4A22', shirt: '#E1A21F', c: '#F2C14E' },
  { n: 'Նարե', skin: '#F1CBA8', hair: '#3B2416', shirt: '#2A9FB8', c: '#53C1D6', girl: true },
  { n: 'Տիգրան', skin: '#DDA67F', hair: '#2A2018', shirt: '#6B8E23', c: '#8DB33A' },
];
function kid(g, x, y, k, s = 1, pants) {
  const G = S('g', { transform: `translate(${x} ${y}) scale(${s})` }, g);
  S('path', { d: 'M-34 60 q0 -42 34 -42 q34 0 34 42 z', fill: k.shirt }, G);
  S('rect', { x: -8, y: 10, width: 16, height: 12, fill: k.skin }, G);
  if (k.girl) S('path', { d: 'M-27 -6 q-4 34 6 40 h42 q10 -6 6 -40 z', fill: k.hair }, G);
  S('circle', { cx: 0, cy: -8, r: 25, fill: k.skin }, G);
  S('path', { d: k.girl ? 'M-26 -6 q0 -32 26 -32 q26 0 26 32 q-10 -16 -26 -18 q-16 2 -26 18 z' : 'M-25 -10 q2 -26 25 -27 q23 1 25 27 q-8 -12 -25 -13 q-17 1 -25 13 z', fill: k.hair }, G);
  S('circle', { cx: -9, cy: -6, r: 3.2, fill: '#2A1E14' }, G); S('circle', { cx: 9, cy: -6, r: 3.2, fill: '#2A1E14' }, G);
  S('circle', { cx: -15, cy: 3, r: 4, fill: '#F29A8A', opacity: .5 }, G); S('circle', { cx: 15, cy: 3, r: 4, fill: '#F29A8A', opacity: .5 }, G);
  S('path', { d: 'M-8 5 q8 8 16 0', fill: 'none', stroke: '#7A3B2A', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, G);
  return G;
}
// ամբողջ հասակով երեխա/պատանի (ոտքերով), h՝ բարձրությունը պիքսելներով
function person(g, x, yFeet, h, k, opts = {}) {
  const s = h / 170, G = S('g', { transform: `translate(${x} ${yFeet}) scale(${s})` }, g);
  const pc = opts.pants || '#34425E', sc = opts.shirt || k.shirt;
  S('rect', { x: -15, y: -78, width: 13, height: 78, rx: 5, fill: pc }, G); S('rect', { x: 2, y: -78, width: 13, height: 78, rx: 5, fill: pc }, G);
  S('ellipse', { cx: -9, cy: -2, rx: 11, ry: 5, fill: opts.shoes || '#2A2230' }, G); S('ellipse', { cx: 9, cy: -2, rx: 11, ry: 5, fill: opts.shoes || '#2A2230' }, G);
  S('rect', { x: -22, y: -136, width: 44, height: 64, rx: 14, fill: sc }, G);
  S('rect', { x: -30, y: -132, width: 10, height: 52, rx: 5, fill: sc }, G); S('rect', { x: 20, y: -132, width: 10, height: 52, rx: 5, fill: sc }, G);
  S('circle', { cx: -25, cy: -78, r: 6, fill: k.skin }, G); S('circle', { cx: 25, cy: -78, r: 6, fill: k.skin }, G);
  S('rect', { x: -6, y: -144, width: 12, height: 10, fill: k.skin }, G);
  if (k.girl) S('path', { d: 'M-19 -160 q-3 24 3 30 h32 q6 -6 3 -30 z', fill: k.hair }, G);
  S('circle', { cx: 0, cy: -158, r: 18, fill: k.skin }, G);
  S('path', { d: k.girl ? 'M-19 -157 q0 -24 19 -24 q19 0 19 24 q-8 -12 -19 -13 q-11 1 -19 13 z' : 'M-18 -161 q1 -19 18 -20 q17 1 18 20 q-6 -9 -18 -10 q-12 1 -18 10 z', fill: k.hair }, G);
  S('circle', { cx: -6, cy: -157, r: 2.4, fill: '#2A1E14' }, G); S('circle', { cx: 6, cy: -157, r: 2.4, fill: '#2A1E14' }, G);
  S('path', { d: 'M-5 -150 q5 5 10 0', fill: 'none', stroke: '#7A3B2A', 'stroke-width': 2, 'stroke-linecap': 'round' }, G);
  return G;
}
function cube(g, x, y, w, h, col, label) {
  const G = S('g', { transform: `translate(${x} ${y})` }, g);
  S('rect', { x: 0, y: 0, width: w, height: h, rx: Math.min(7, h / 3), fill: col, stroke: '#00000033', 'stroke-width': 1.5 }, G);
  if (h > 14) S('rect', { x: 6, y: 5, width: w * 0.45, height: Math.min(7, h * 0.25), rx: 3, fill: '#fff', opacity: .45 }, G);
  if (label !== undefined) S('text', { x: w / 2, y: h / 2 + 6, 'text-anchor': 'middle', 'font-size': Math.min(18, h * 0.6), 'font-weight': 800, fill: '#fff' }, G, label);
  return G;
}
function cloud(g, x, y, s = 1) { const c = S('g', { transform: `translate(${x} ${y}) scale(${s})`, opacity: .92 }, g); S('ellipse', { cx: 0, cy: 0, rx: 46, ry: 18, fill: '#fff' }, c); S('ellipse', { cx: 30, cy: -10, rx: 30, ry: 16, fill: '#fff' }, c); S('ellipse', { cx: -28, cy: -6, rx: 24, ry: 13, fill: '#fff' }, c); return c; }
function pill(g, x, y, txt, bg = '#D2462E', fg = '#fff', fs = 16) { const w = txt.length * fs * 0.56 + 22; const G = S('g', { transform: `translate(${x} ${y})` }, g); S('rect', { x: -w / 2, y: -fs, width: w, height: fs * 2, rx: fs, fill: bg }, G); S('text', { x: 0, y: fs * 0.36, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 800, fill: fg }, G, txt); return G; }
function dashed(g, x1, y1, x2, y2, col = '#D2462E', w = 3) { return S('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-dasharray': '10 7' }, g); }

// քաշել. el-ի վրա pointerdown → onMove(p), onUp(p)
function drag(el, onStart, onMove, onUp) {
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const ctx = onStart ? onStart(pt(e), e) : null;
    if (ctx === false) return;
    const mv = (ev) => onMove && onMove(pt(ev), ctx);
    const up = (ev) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); onUp && onUp(pt(ev), ctx); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
}

// էկրաններ (ներքևի կոճակներ)
const SCREENS = {};
let curScreen = null;
function screens(list, first) {
  const bar = document.querySelector('.tabs');
  list.forEach(([id, label, icon]) => {
    const b = document.createElement('button'); b.className = 'tab'; b.dataset.s = id;
    b.innerHTML = `<svg viewBox="0 0 44 32">${icon}</svg><span>${label}</span>`;
    b.onclick = () => show(id); bar.appendChild(b);
  });
  if (list.length < 2) bar.style.display = 'none';
  show(first || list[0][0]);
  let lastN = narrow();
  window.addEventListener('resize', () => { if (narrow() !== lastN) { lastN = narrow(); show(curScreen); } });
}
function show(id) {
  curScreen = id;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.s === id));
  SCREENS[id]();
}
function resetBtn(fn) { const b = document.createElement('button'); b.className = 'reset'; b.title = 'Սկզբից'; b.textContent = '↺'; b.onclick = fn; panel.appendChild(b); }
function niceStep(max, ticks = 6) { const raw = max / ticks, p = 10 ** Math.floor(Math.log10(raw || 1)); for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * p) return m * p; return 10 * p; }
// QR կոդ՝ պրոյեկտորով ցույց տալու համար
(() => {
  const bar = document.querySelector('.bar'); if (!bar) return;
  const f = (location.pathname.split('/').pop() || '').replace('.html', '');
  if (!/^m\d-\d$/.test(f)) return;
  const url = 'https://lilitgrigoryantfa-dot.github.io/stat-models/' + f + '.html';
  const b = document.createElement('button'); b.className = 'qrbtn'; b.textContent = 'QR'; b.title = 'Ցույց տալ QR կոդը';
  bar.insertBefore(b, bar.querySelector('a'));
  const ov = document.createElement('div'); ov.className = 'qrov';
  ov.innerHTML = `<div class="card"><img src="assets/qr/${f}.png" alt="QR կոդ"><b>${esc(bar.querySelector('h1').textContent)}</b><span>${url}</span><br><button class="btn">Փակել</button></div>`;
  document.body.appendChild(ov);
  b.onclick = () => ov.classList.add('on');
  ov.onclick = (e) => { if (e.target === ov || e.target.tagName === 'BUTTON') ov.classList.remove('on'); };
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') ov.classList.remove('on'); });
})();
