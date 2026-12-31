const k = t => t < TEMPI.cambio ? 0 : t > TEMPI.gioco ? 1 : (q => 3 * q * q - 2 * q * q * q)((t - TEMPI.cambio) / (TEMPI.gioco - TEMPI.cambio));
const px = (e, o) => { for (const n in o) e.style[n] = typeof o[n] === 'number' ? o[n] + 'px' : o[n]; };
// le lastre: casa, il volo della macchina da presa, il gioco, il buio dopo lo scoppio
const VOLO = 22, foto = [...Array(VOLO)].map((_, i) => { const m = new Image(); m.src = `volo/v${String(i + 1).padStart(2, '0')}.webp`; return m; });
const mostra = (e, s) => { e.style.visibility = s ? 'visible' : 'hidden'; };
let vista = -1;
const acceso = t => t < 1.2 ? lampo(t, .45) : t < TEMPI.boom ? 1 : lampo(t, TEMPI.boom + .75);
O(t => {
  const q = (t - TEMPI.cambio) / (TEMPI.gioco - TEMPI.cambio), v = q > 0 && q < 1 ? Math.min(VOLO - 1, Math.max(0, Math.round(q * 23) - 1)) : -1;
  mostra($('#casa'), t < TEMPI.cambio); mostra($('#volo'), v >= 0); mostra($('#gioco'), t >= TEMPI.gioco);
  if (v >= 0 && v !== vista) { vista = v; if (foto[v].complete && foto[v].naturalWidth) $('#volo').getContext('2d').drawImage(foto[v], 0, 0, 1280, 720); }
  mostra($('#buio'), t > TEMPI.boom && !acceso(t));
  $('#tenda').style.opacity = t < .45 ? 1 : acceso(t) || t > 1.2 ? 0 : .86; mostra($('#tenda'), t < 1.2);
});
// l'insegna: tre guide di lettere
const LX = -1.5, ins = $('#insegna'); px(ins, { width: 1500, height: 520 });
const metti = (r, n, corpo, top) => { px(r, { top: top === undefined ? n * 173.3 : top, fontSize: corpo, lineHeight: '173px' }); ins.appendChild(r); return r; };
function gruppo(righe, t0, t1) { righe.forEach(([x, c, y, cl], i) => scorre(metti(riga(x, cl), i, c, y), t0 + i * .13, t1 && t1 + i * .07)); }
gruppo([['GIOCHI', 150, 0, 'largo'], ['DI NATALE', 150, 173, 'largo'], ['INQUADRA IL CODICE ED ENTRA', 96, 347, 'rossa']], -2, 4.55);
gruppo([['COSE CHE TROVI', 146, 0], ['SOTTO UN SEDILE', 146, 173], ['DELL’AUTO', 146, 347]], 5.55, TEMPI.boom - .4);
gruppo([['BOOM', 330, 0]], -2); const boom = ins.lastChild; boom.style.lineHeight = '346px'; boom.className += ' rossa'; boom.style.letterSpacing = '.06em';
gruppo([['IN MANO A CHIARA', 132, 347]], 12.3);
O(t => {
  mostra(boom, t > TEMPI.boom + .7 && acceso(t)); boom.style.top = '0px';
  const a = punto(LX - 3.75, 1.97, 3.73, k(t)), b = punto(LX + 3.75, 1.97, 1.13, k(t)); ins.style.transform = `translate(${a.x}px,${a.y}px) scale(${(b.x - a.x) / 1500},${(b.y - a.y) / 520})`;
  ins.style.opacity = acceso(t) ? 1 : .0;
});
// le lampadine che si rincorrono (solo nella prima pagina)
{ const N = [[], []]; let n = 0; const L = 7.8, H = 2.9, z0 = .98, y = 1.89; for (let i = 0; i < 17; i++) for (const z of [.09, H - .09]) N[(i + (z > 1 ? 1 : 0)) % 2].push([LX - L / 2 + .09 + i * (L - .18) / 16, z0 + z]);
  for (let j = 1; j < 6; j++) for (const s of [-1, 1]) N[(j + (s > 0 ? 1 : 0)) % 2].push([LX + s * (L / 2 - .09), z0 + .09 + j * (H - .18) / 6]);
  N.forEach((g, i) => { const d = $('#spente' + (i + 1)); g.forEach(([x, z]) => { const p = punto(x, y, z, 0), e = document.createElement('i'); px(e, { left: p.x, top: p.y }); d.appendChild(e); }); });
  O(t => [1, 2].forEach(i => { const e = $('#spente' + i); mostra(e, t < TEMPI.cambio - .1 && acceso(t) && Math.floor(t / .42) % 2 === i - 1); })); }
// il cartoncino col codice
{ const q = qrcode(0, 'M'); q.addData('https://lrantucci52.github.io/giochi-natale/t.html'); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  const e = $('#qr'); e.innerHTML = `<svg viewBox="0 0 ${n} ${n}" width="310" height="310" shape-rendering="crispEdges"><path d="${d}" fill="#17110c"/></svg><div style="font-size:62px;line-height:80px;margin-top:8px">ENTRA COL TELEFONO</div>`;
  px(e, { width: 310 }); e.lastChild.style.cssText += 'width:380px;margin-left:-35px;white-space:nowrap;font-size:52px';
  O(t => { const q = k(t), a = punto(3.95 + 9 * q, .325, 2.5, q), z = a.u / punto(0, .325, 0, 0).u; e.style.transform = `translate(${a.x - 155 * z}px,${a.y + 38 * z}px) scale(${z})`; e.style.opacity = acceso(t) ? 1 : .25; mostra(e, q < .5); }); }
// i segnaposto: cadono sulla tavola quando uno entra
const XS = [0, 1, 2, 3].map(i => -1.12 + (i - 1.5) * 2.2), XC = [0, 1, 2, 3].map(i => -1.05 + (i - 1.5) * 1.77), YS = -1.7, in_ = (i, t) => XC[i] + (XS[i] - XC[i]) * k(t), S = NOMI.map((nome, i) => {
  const e = document.createElement('div'); e.className = 'segno'; e.innerHTML = `<div class="om" style="left:-250px;top:-38px;width:500px;height:76px"></div><div class="c" style="left:-200px;top:-222px;width:400px;height:222px"><img src="segno.webp" style="left:0;top:0;width:400px"><b style="left:0;top:78px;width:400px">${nome}</b></div>`; $('#segni').appendChild(e); return e; });
const chi = t => t < TEMPI.passa[0] ? 1 : t < TEMPI.passa[1] ? 2 : 3;
S.forEach((e, i) => { const c = e.querySelector('.c'), om = e.querySelector('.om'), t0 = TEMPI.entra[i];
  O(t => { mostra(e, t > t0); if (t < t0) return; const v = t < 6 || t > TEMPI.boom ? 0 : [[1, 6, 8.5], [2, 8.75, 9.9], [3, 10.15, 11.2]].reduce((a, [c, a0, a1]) => c === i ? a + tra(t, a0, a0 + .35, 0, 1, 'back') - tra(t, a1 - .1, a1 + .15) : a, 0), p = punto(in_(i, t), YS - v * 1.05, 0, k(t)), s = p.u / 199 * (.86 + .14 * k(t)); e.style.zIndex = v > .5 ? 2 : 1; e.style.transform = `translate(${p.x}px,${p.y}px) scale(${s})`;
    const giu = tra(t, t0, t0 + .3, -620, 0, 'in'), r = tra(t, t0, t0 + .3, i % 2 ? 24 : -20, 0, 'in'), rim = t < t0 + .3 ? 0 : t < t0 + .75 ? -34 * Math.abs(Math.sin((t - t0 - .3) / .45 * Math.PI * 1.5)) * (1 - (t - t0 - .3) / .45) : 0;
    let y = giu + rim, ro = r + (rim ? rim * .06 * (i % 2 ? 1 : -1) : 0), x = 0; om.style.opacity = tra(t, t0, t0 + .3, 0, 1, 'in');
    if (t > TEMPI.boom) { const q = t - TEMPI.boom, d = 3 - i, sal = i === 3 ? 0 : 60 / (d + .4) * Math.exp(-q * 5) * Math.abs(Math.sin(q * 13)); y -= sal; ro -= i === 3 ? tra(t, TEMPI.boom, TEMPI.boom + .5, 0, -9, 'back') : sal * .1; }
    c.style.transform = `translate(${x}px,${y}px) rotate(${ro}deg)`; }); });
{ const c = S[3].querySelector('.c'), im = document.createElement('img'); im.src = 'segnobruc.webp'; im.style.cssText = 'left:0;top:0;width:400px'; c.appendChild(im); const b = c.querySelector('b'), v = c.querySelector('img');
  O(t => { const q = t > TEMPI.boom + .06; mostra(im, q); mostra(v, !q); b.style.visibility = q ? 'hidden' : 'inherit'; }); }
// la bomba: dietro il segnaposto di chi la tiene, passa con un saltello
const YB = -.62, posB = t => {
  let x = XS[1], z = 0, r = 0, q; const arr = 5.75;
  if (t < arr + .6) { q = tra(t, arr, arr + .6, 0, 1, 'lin'); x = XS[1]; z = 4.4 * (1 - q * q); r = -30 * (1 - q); }
  TEMPI.passa.forEach((p, i) => { if (t >= p) { q = tra(t, p, p + .5, 0, 1, 'io'); x = XS[i + 1] + (XS[i + 2] - XS[i + 1]) * q; z = Math.sin(q * Math.PI) * .42; r = q < 1 ? q * 360 : 0; const d = t - p - .5; if (d > 0 && d < .3) z = .12 * Math.sin(d / .3 * Math.PI); } });
  const ans = Math.max(0, (t - 7) / 4.2); return { x, z, r: r + (t > arr + .6 && t < TEMPI.boom ? Math.sin(t * 46) * 1.6 * ans : 0), g: 1 + .10 * ans * Math.max(0, Math.sin(t * (6 + 8 * ans))) };
};
const B = { l: 0 }; // misure dell'immagine: messe da bomba.json
const bom = $('#bomba'), bag = $('#bagliore'), MB = window.BOMBA = { w: 768, h: 648, bx: .47, by: .80, mx: .60, my: .30, u: 1 };
fetch('bomba.json').then(r => r.json()).then(j => { Object.assign(MB, j); px(bom, { width: MB.w, height: MB.h, transformOrigin: `${MB.cx * 100}% ${MB.cy * 100}%` }); if (window.__t !== undefined) vai(window.__t); }).catch(() => 0);
const viva = t => t > 5.75 && t < TEMPI.boom + .04;
const miccia = t => { const b = posB(t), p = punto(b.x, YB, b.z, k(t)), s = p.u / 182 * b.g * 1.04, a = b.r * Math.PI / 180, dx = (MB.mx - MB.cx) * MB.w * s, dy = (MB.my - MB.cy) * MB.h * s, oy = (MB.by - MB.cy) * MB.h * s; return { x: p.x + dx * Math.cos(a) - dy * Math.sin(a), y: p.y - oy + dx * Math.sin(a) + dy * Math.cos(a), s: .9 }; };
O(t => { const v = viva(t); mostra(bom, v); mostra(bag, v); if (!v) return; const b = posB(t), p = punto(b.x, YB, b.z, k(t)), s = p.u / 182 * b.g * 1.04;
  bom.style.transform = `translate(${p.x - MB.cx * MB.w}px,${p.y - MB.by * MB.h - (s - 1) * (MB.by - MB.cy) * MB.h}px) rotate(${b.r}deg) scale(${s})`;
  const m = miccia(t); bag.style.transform = `translate(${m.x}px,${m.y + 90}px) scale(${.9 + .12 * caso(Math.floor(t * 24))})`; bag.style.opacity = .6 + .25 * caso(Math.floor(t * 24) + 9); });
scintille($('#scintille'), miccia, viva);
// lo scoppio
{ const c = punto(XS[3], -1, .8, 1), b = TEMPI.boom; const f = (id, w, ch) => { const e = $(id); px(e, { width: w, height: w, marginLeft: c.x - w / 2, marginTop: c.y - w / 2 }); K(e, ch); };
  f('#fuoco', 1700, [[b, { s: .15, o: 0 }], [b + .02, { o: 1 }], [b + .22, { s: 1.15, r: 10 }], [b + .62, { s: 1.45, r: 16, o: 0 }, 'lin']]);
  f('#fumoa', 1500, [[b + .1, { s: .4, o: 0 }], [b + .35, { s: .9, o: 1 }], [b + 3.6, { s: 1.9, y: -330, r: 40, o: 0 }, 'out']]);
  f('#fumob', 1500, [[b + .15, { s: .3, r: 60, o: 0 }], [b + .5, { s: 1, o: .95 }], [b + 4.4, { s: 1.8, y: -420, x: -260, r: 10, o: 0 }, 'out']]);
  K('#bianco', [[b - .02, { o: 0 }], [b, { o: 1 }], [b + .07, { o: 1 }], [b + .42, { o: 0 }]]);
  O(t => { const q = t - b, s = $('#scena'), a = q > 0 && q < .9 ? 26 * Math.pow(1 - q / .9, 2) : 0; s.style.transform = a ? `translate(${(caso(Math.floor(t * 40)) - .5) * 2 * a}px,${(caso(Math.floor(t * 40) + 50) - .5) * 2 * a}px) scale(1.03)` : t > 6.6 && t < b ? `scale(${1 + .035 * (t - 6.6) / 4.6})` : ''; });
  const x = $('#braci').getContext('2d'); O(t => { x.clearRect(0, 0, 960, 540); const q = t - b; if (q < 0 || q > 3) return; x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 120; i++) { const vita = .7 + caso(i) * 2.2, p = q / vita; if (p > 1) continue; const a = caso(i + 40) * 6.283, v = 120 + 620 * caso(i + 80), fr = (1 - Math.exp(-3.2 * q)) / 3.2; const X = c.x / 2 + Math.cos(a) * v * fr * 1.6, Y = c.y / 2 + Math.sin(a) * v * fr * 1.2 + 60 * q * q - 40 * q; x.fillStyle = `rgba(255,${150 - 90 * p | 0},40,${(1 - p) * (caso(i + Math.floor(t * 20)) * .5 + .5)})`; const r = 1 + 2.2 * caso(i + 7) * (1 - p); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } }); }
parti();
