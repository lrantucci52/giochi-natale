// Cartone: le cose uguali per TV e telefono (raggi, neve, scritte, lo scoppio)
const el = (html, dove) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = html; dove.appendChild(e); return e; };
const vedi = (e, s) => { e.style.display = s ? '' : 'none'; };
// i raggi del fondo: quattro umori, dal calmo al rosso
const UMORI = [['#14bdb8', '#36cdc5'], ['#ffc51f', '#ffd75a'], ['#ff8a1c', '#ffa23f'], ['#ff3d2e', '#ff5b47']];
function raggi(dove, w, h, cx, cy) {
  const R = Math.hypot(w, h) * .82, n = 14; let d = ''; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; d += `M${R} ${R}L${(R + Math.cos(a) * R).toFixed(1)} ${(R + Math.sin(a) * R).toFixed(1)}L${(R + Math.cos(b) * R).toFixed(1)} ${(R + Math.sin(b) * R).toFixed(1)}z`; }
  const L = UMORI.map(([a, b]) => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;background:${a}`; e.innerHTML = `<svg class="raggi" style="left:${cx - R}px;top:${cy - R}px" width="${2 * R}" height="${2 * R}"><path d="${d}" fill="${b}"/></svg>`; dove.appendChild(e); return e; });
  return (t, umore) => L.forEach((e, i) => { const o = i ? Math.max(0, Math.min(1, umore - i + 1)) : 1; e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; e.firstChild.style.transform = `rotate(${(t * 5).toFixed(2)}deg)`; });
}
// il retino dei fumetti: puntini che si fanno grandi verso il basso
const retino = (w, y0, righe, p, col, o) => { let d = ''; for (let r = 0; r < righe; r++) for (let x = (r % 2) * p / 2; x < w + p; x += p) { const k = p * .44 * (r + 1) / righe; d += ov(+x.toFixed(1), y0 + r * p / 2, +k.toFixed(1), +k.toFixed(1)); } return `<path d="${d}" fill="${col}" opacity="${o}"/>`; };
// una scritta in Chango: ombra spessa, contorno e lettera. Ogni lettera è un pezzo a sé
function scritta(dove, testo, x, y, c, o = {}) {
  const { fill = '#fff', ombra = ROSSO, arco = 0, b = c * .17, sp = c * .09, passo } = o, m = document.createElement('canvas').getContext('2d'); m.font = `${c}px Chango`;
  const L = [...testo], W = L.map(l => m.measureText(l).width * (l === ' ' ? .8 : .965)), tot = W.reduce((a, q) => a + q, 0); let X = x - tot / 2;
  return L.map((l, i) => { const cx = X + W[i] / 2; X += W[i]; const u = (cx - x) / (tot / 2), yy = y + arco * u * u, r = arco ? u * arco * .12 : 0; if (l === ' ') return null;
    const e = el(`<text text-anchor="middle" font-size="${c}" fill="${ombra}" stroke="${I}" stroke-width="${b}" stroke-linejoin="round" paint-order="stroke" y="${sp}" x="${sp * .5}">${l}</text><text text-anchor="middle" font-size="${c}" fill="${ombra}" y="${sp}" x="${sp * .5}">${l}</text><text text-anchor="middle" font-size="${c}" fill="${fill}" stroke="${I}" stroke-width="${b * .55}" stroke-linejoin="round" paint-order="stroke">${l}</text>`, dove);
    return { e, x: cx, y: yy, r, i, pos(dx = 0, dy = 0, s = 1, rr = 0, sy = 1) { e.setAttribute('transform', `translate(${cx + dx} ${yy + dy}) rotate(${r + rr}) scale(${s} ${s * sy})`); } }; }).filter(Boolean);
}
// il nastro col nome
function nastro(dove, testo, x, y, c, col = '#fff', ink = I) {
  const m = document.createElement('canvas').getContext('2d'); m.font = `900 ${c}px Grand`; const w = Math.max(c * 3, m.measureText(testo).width + c * 1.1) / 2, h = c * .72;
  const e = el(`${forma(`M${-w - c * .5} ${-h * .55}L${-w + 12} ${-h * .55}L${-w + 12} ${h * 1.25}L${-w - c * .5} ${h * 1.25}L${-w - c * .2} ${h * .4}z`, '#d9d3ea', c * .13)}${forma(`M${w + c * .5} ${-h * .55}L${w - 12} ${-h * .55}L${w - 12} ${h * 1.25}L${w + c * .5} ${h * 1.25}L${w + c * .2} ${h * .4}z`, '#d9d3ea', c * .13)}${forma(`M${-w} ${-h}L${w} ${-h}L${w} ${h}L${-w} ${h}z`, col, c * .13)}<text text-anchor="middle" y="${c * .33}" style="font:900 ${c}px Grand" fill="${ink}">${testo}</text>`, dove);
  return { e, pos: (dx = 0, dy = 0, s = 1, r = 0) => e.setAttribute('transform', `translate(${x + dx} ${y + dy}) rotate(${r}) scale(${s})`) };
}
// lo scoppio dei fumetti: stelle una dentro l'altra che cambiano forma a scatti, poi la scritta
function scoppio(dove, cx, cy, R, corpo, t0) {
  const e = el('', dove), st = document.createElementNS(NS, 'g'), sc = document.createElementNS(NS, 'g'); e.appendChild(st); e.appendChild(sc); const L = scritta(sc, 'BOOM!', cx, cy + corpo * .36, corpo, { ombra: ROSSO, fill: GIALLO, arco: corpo * .12 });
  O(t => { const q = t - t0; vedi(e, q >= 0 && q < 1.75); if (q < 0 || q > 1.75) return; const k = Math.floor(q * 14), via = tra(q, 1.25, 1.7, 0, 1, 'in');
    if (q < .07) { st.innerHTML = `<path d="M-200 -200H4000V4000H-200z" fill="${I}"/><path d="${stella(cx, cy, R * .7, R * .3, 13, 3)}" fill="#fff"/>`; vedi(sc, 0); return; }
    vedi(sc, 1); const s = tra(q, .07, .4, .25, 1, 'back') * (1 + via * 1.4), o = 1 - via; st.setAttribute('opacity', o); sc.setAttribute('opacity', tra(q, 1.35, 1.6, 1, 0));
    st.innerHTML = [[1.5, '#fff', 0], [1.24, ROSSO, 10], [.98, ARANCIO, 20], [.74, GIALLO, 30], [.5, '#fff', 40]].map(([m, c, a]) => forma(stella(cx, cy, R * m * s, R * m * s * .66, 15, (k % 5) + a, a), c, R * .018)).join('');
    L.forEach((l, i) => l.pos((caso(k + i) - .5) * corpo * .06, (caso(k + i + 9) - .5) * corpo * .06, tra(q, .1 + i * .035, .5 + i * .035, 0, 1, 'el') * (1 + via * .5), (caso(k * 3 + i) - .5) * 9)); });
}
// nuvolette di fumo
function sbuffi(dove, cx, cy, t0, s = 1, n = 7) { const E = [...Array(n)].map(() => el(fuse([ov(-30, 6, 34, 30), ov(8, -14, 40, 38), ov(40, 10, 30, 27)], '#fff', 8), dove)); O(t => E.forEach((e, i) => { const q = (t - t0 - i * .12) / (1 + caso(i) * .9); vedi(e, q > 0 && q < 1); if (q <= 0 || q >= 1) return; const a = -Math.PI * (.12 + .76 * caso(i + 3)); e.setAttribute('transform', `translate(${cx + Math.cos(a) * 210 * s * q} ${cy + Math.sin(a) * 330 * s * q}) scale(${s * (.6 + q * .9) * (q > .75 ? (1 - q) * 4 : 1)}) rotate(${i * 40 + q * 60})`); })); }
// l'iride dei vecchi cartoni: un tondo che si chiude e si riapre
function iride(dove, w, h, t0, tm, t1, a, b) { const e = el(`<path fill="${I}" fill-rule="evenodd"/>`, dove), p = e.firstChild, M = Math.hypot(w, h); O(t => { const s = t > t0 && t < t1; vedi(e, s); if (!s) return; const c = t < tm ? a : b, r = t < tm ? (t < tm - .28 ? tra(t, t0, tm - .55, M, b[2] || 150, 'out') : tra(t, tm - .18, tm, b[2] || 150, 0, 'in')) : tra(t, tm + .06, t1, 0, M, 'in'); p.setAttribute('d', `M-20 -20H${w + 20}V${h + 20}H-20z` + (r > 1 ? ov(c[0], c[1], r, r) : '')); }); }
const neve = (dove, w, h, n, s) => { const F = [...Array(n)].map((_, i) => el(`<circle r="${s * (.5 + caso(i))}" fill="#fff"/>`, dove)); O(t => F.forEach((e, i) => { const v = 60 + 90 * caso(i + 5), y = (caso(i + 9) * h + t * v * h / 1080) % (h + 40) - 20; e.setAttribute('transform', `translate(${(caso(i + 20) * w + Math.sin(t * .9 + i) * 34).toFixed(1)} ${y.toFixed(1)})`); })); };
