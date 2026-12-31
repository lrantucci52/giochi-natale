// Il telefono di Giulia: la stessa tavola, da vicino.
const px = (e, o) => { for (const n in o) e.style[n] = typeof o[n] === 'number' ? o[n] + 'px' : o[n]; }, mostra = (e, s) => { e.style.visibility = s ? 'visible' : 'hidden'; };
const acceso = t => t < 1.2 ? lampo(t, .45) : t < TEMPI.boom ? 1 : lampo(t, TEMPI.boom + .75), P0 = TEMPI.passa[0];
// l'insegna piccola: due guide
const ins = $('#insegna'); px(ins, { width: 1000, height: 370, transform: 'translate(40.2px,108.6px) scale(.3096,.309)' });
const gruppo = (righe, t0, t1) => righe.forEach(([x, c, y, cl], i) => { const r = riga(x, cl); px(r, { top: y, fontSize: c, lineHeight: '185px' }); ins.appendChild(r); scorre(r, t0 + i * .1, t1, 1000); });
gruppo([['COME TI', 150, 0], ['CHIAMI?', 150, 185]], -2, 2.5);
gruppo([['CI SEI,', 150, 0], ['GIULIA', 150, 185]], 2.85, 5.5);
gruppo([['TOCCA', 158, 0], ['A TE', 158, 185, 'rossa']], 6.0, P0);
gruppo([['CE L’HA', 140, 0], ['LUCA', 158, 185]], P0 + .4, 9.75);
gruppo([['CE L’HA', 140, 0], ['CHIARA', 158, 185]], 10.15, TEMPI.boom - .4);
gruppo([['BOOM', 158, 0, 'rossa']], -2); const boom = ins.lastChild; gruppo([['CHIARA', 158, 185]], 12.3);
O(t => { mostra(boom, t > TEMPI.boom + .7 && acceso(t)); ins.style.opacity = acceso(t) ? 1 : 0; mostra($('#buio'), t > 1.2 && !acceso(t)); $('#tenda').style.opacity = acceso(t) || t > 1.2 ? 0 : t < .45 ? 1 : .88; });
$('.tema').textContent = TEMA; K('.tema', [[6.1, { o: 0, y: -12 }], [6.5, { o: 1, y: 0 }], [TEMPI.boom, { o: 1 }], [TEMPI.boom + .01, { o: 0 }, 'hold']]);
// il segnaposto su cui scrivi il nome; quando entri vola via, e atterra sulla tavola della TV
const cb = $('.cart b'); O(t => { const n = 'Giulia', q = Math.max(0, Math.min(6, Math.floor((t - 1.35) / .13))); cb.textContent = n.slice(0, q) + (t < 2.35 && Math.floor(t * 2.6) % 2 ? '|' : ''); });
K('.cart', [[0, { y: 0 }], [2.42, { y: 0 }], [2.5, { y: 26, sy: .93 }], [2.78, { y: -760, sy: 1.1, r: -9, s: .7 }, 'in'], [2.8, { o: 0 }, 'hold']]);
// dopo il passaggio: il segnaposto di chi ce l'ha adesso, che alla fine brucia
{ const e = $('#altro'), n = e.querySelector('b'), v = e.querySelector('.v'), q = e.querySelector('.q'), P1 = TEMPI.passa[1], B = TEMPI.boom;
  O(t => { const c = t >= P1 + .25; n.textContent = c ? 'Chiara' : 'Luca'; const br = t > B + .05; v.style.visibility = br ? 'hidden' : 'inherit'; q.style.visibility = br ? 'inherit' : 'hidden'; n.style.visibility = br ? 'hidden' : 'inherit';
    const x = t < P0 + .45 ? 9e3 : tra(t, P0 + .45, P0 + .9, 420, 0, 'back') + (c ? tra(t, P1 + .25, P1 + .7, 420, 0, 'back') : tra(t, P1, P1 + .25, 0, -420, 'in')); mostra(e, x < 8e3); const an = t < B ? Math.sin(t * 42) * 1.1 * Math.max(0, (t - 9) / 2.2) : -5; e.style.transform = `translate(${x}px,60px) rotate(${an}deg)`; }); }
// i pulsanti
function tasto(id, giu, da, a) { const e = $(id), S = e.querySelector('.su'), G = e.querySelector('.giu'), n = e.querySelector('span'); O(t => { const p = t >= giu && t < giu + .2; mostra(e, t >= da && t < a); S.style.visibility = p ? 'hidden' : 'inherit'; G.style.visibility = p ? 'inherit' : 'hidden'; n.style.top = p ? '44px' : '32px'; }); }
tasto('#entra', 2.38, 0, 2.95); tasto('#passa', P0 - .18, 5, 9.3);
K('#entra', [[2.6, { y: 0 }], [2.95, { y: 220 }, 'in']]); K('#passa', [[6.2, { y: 220 }], [6.7, { y: 0 }, 'back'], [P0 + .2, { y: 0 }], [P0 + .6, { y: 220 }, 'in']]);
// la bomba
const MB = { w: 259, h: 303, cx: .467, cy: .601, by: .968, mx: .894, my: .114 }, bom = $('#bomba'), X = 188, Y = 610;
fetch('bombatel.json').then(r => r.json()).then(j => { Object.assign(MB, j); px(bom, { width: MB.w, height: MB.h, transformOrigin: `${MB.cx * 100}% ${MB.cy * 100}%` }); if (window.__t !== undefined) vai(window.__t); });
const viva = t => t > 6.05 && t < P0 + .55, posB = t => {
  const q = tra(t, 6.1, 6.65, 0, 1, 'lin'), e = tra(t, P0, P0 + .5, 0, 1, 'in'), an = Math.max(0, (t - 7) / 4.2), rim = t > 6.65 && t < 7 ? -22 * Math.sin((t - 6.65) / .35 * Math.PI) : 0;
  return { x: X + e * 330, y: Y - (1 - q * q) * 700 + rim - Math.sin(e * Math.PI) * 60, r: -40 * (1 - q) + e * 400 + Math.sin(t * 46) * 2.6 * an * (t > 6.8), g: 1.12 + .05 * Math.max(0, Math.sin(t * 7)) * (t > 6.8) }; };
const miccia = t => { const b = posB(t), a = b.r * Math.PI / 180, s = b.g, dx = (MB.mx - MB.cx) * MB.w * s, dy = (MB.my - MB.cy) * MB.h * s, oy = (MB.by - MB.cy) * MB.h * s; return { x: 2 * (b.x + dx * Math.cos(a) - dy * Math.sin(a)), y: 2 * (b.y - oy + dx * Math.sin(a) + dy * Math.cos(a)), s: 1.5 }; };
px($('#omb'), { left: X - 150, top: Y - 34, width: 300, height: 58, position: 'absolute', borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(0,0,0,.8),rgba(0,0,0,0))' });
O(t => { const v = viva(t); mostra(bom, v); mostra($('#omb'), v); mostra($('#bagliore'), v); if (!v) return; const b = posB(t); bom.style.transform = `translate(${b.x - MB.cx * MB.w}px,${b.y - MB.by * MB.h - (b.g - 1) * (MB.by - MB.cy) * MB.h}px) rotate(${b.r}deg) scale(${b.g})`; $('#omb').style.opacity = Math.max(0, 1 - Math.abs(b.y - Y) / 160 - Math.abs(b.x - X) / 120);
  const m = miccia(t), f = caso(Math.floor(t * 24)); $('#bagliore').style.transform = `translate(${m.x / 2}px,${m.y / 2 + 40}px) scale(${.62 + .08 * f})`; $('#bagliore').style.opacity = .6 + .4 * f; });
scintille($('#scintille'), miccia, viva);
K('#bianco', [[TEMPI.boom - .02, { o: 0 }], [TEMPI.boom, { o: 1 }], [TEMPI.boom + .07, { o: 1 }], [TEMPI.boom + .5, { o: 0 }]]);
O(t => { const q = t - TEMPI.boom, a = q > 0 && q < .7 ? 14 * Math.pow(1 - q / .7, 2) : 0, n = Math.floor(t * 40); $('#scena').style.transform = a ? `translate(${(caso(n) - .5) * 2 * a}px,${(caso(n + 50) - .5) * 2 * a}px) scale(1.04)` : ''; });
parti();
