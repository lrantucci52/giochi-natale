// Manifesto: ogni lettera è un mattone che si allarga e si stringe per riempire la sua riga.
const ROSSO = '#e8231a', GIALLO = '#ffb800', VERDE = '#00806f', BLU = '#1c39d4', NERO = '#000', BIANCO = '#fff';
const NS = 'http://www.w3.org/2000/svg', _m = document.createElement('canvas').getContext('2d');
const nodo = (n, a, d) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (d) d.appendChild(e); return e; };
const vedi = (e, s) => { e.style.display = s ? '' : 'none'; }, at = (e, k, v) => e.setAttribute(k, v), num = x => Math.round(x * 100) / 100;
let CAP = 73;
const pronti = f => document.fonts.load('100px Anton').then(() => { _m.font = '100px Anton'; CAP = _m.measureText('H').actualBoundingBoxAscent; f(); parti(); if (window.__t !== undefined) vai(window.__t); });
const blocco = (dove, col) => { const e = nodo('rect', { fill: col, width: 1, height: 1 }, dove); return { e, pos(x, y, w, h) { vedi(e, w > .5 && h > .5); at(e, 'transform', `translate(${num(x)} ${num(y)}) scale(${num(Math.max(w, 0))} ${num(Math.max(h, 0))})`); }, col: c => at(e, 'fill', c) }; };
function lettera(dove, ch, col) {
  const m = _m.measureText(ch), l = -m.actualBoundingBoxLeft, w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, e = nodo('text', { fill: col }, dove); e.textContent = ch;
  return { e, ch, largo: w, metti(x, y, W, H, r = 0) { const sx = W / w, sy = H / CAP; vedi(e, W > .6 && H > .6); if (r) at(e, 'transform', `translate(${num(x + W / 2)} ${num(y + H / 2)}) rotate(${num(r)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${num(-l - w / 2)} ${num(CAP / 2)})`); else at(e, 'transform', `translate(${num(x)} ${num(y + H)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${num(-l)} 0)`); } };
}
// una parola che riempie il rettangolo (x, y, w, h): peso(i) dice quanto spazio prende ogni lettera
function parola(dove, testo, col, o = {}) {
  const gr = nodo('g', {}, dove), L = [...testo].map(c => c === ' ' ? null : lettera(gr, c, col)), { gap = .035, spazio = 26 } = o;
  return { e: gr, L, pos(x, y, w, h, t = 0, onda = 0, f, mx) {
    const g = h * gap, P = L.map((l, i) => l ? Math.pow(l.largo, .8) * 2.4 * (f ? f(i) : 1) * (1 + onda * Math.sin(t * 2.3 - i * 1.05)) : spazio), S = P.reduce((a, b) => a + b, 0), k = (w - g * (L.length - 1)) / S; let X = x;
    L.forEach((l, i) => { const W = P[i] * k; if (l) l.metti(X, y, W, h); X += W + g; });
  }, col(c) { L.forEach(l => l && at(l.e, 'fill', c)); } };
}
const tondo = (dove, col) => { const e = nodo('circle', { fill: col }, dove); return { e, pos(x, y, r) { vedi(e, r > .5); at(e, 'cx', num(x)); at(e, 'cy', num(y)); at(e, 'r', num(Math.max(r, 0))); }, col: c => at(e, 'fill', c) }; };
const COLORI = { Marco: GIALLO, Giulia: VERDE, Luca: ROSSO, Chiara: BLU };
// lo scoppio: BOOM riempie tutto, le O si gonfiano, i colori scattano
function scoppio(dove, w, h, t0, durata, righe) {
  const G = nodo('g', {}, dove), f = blocco(G, NERO), R = righe.map(r => parola(G, r, BIANCO, { gap: .02 })), C = [[ROSSO, BIANCO], [GIALLO, NERO], [NERO, BIANCO], [BIANCO, ROSSO], [NERO, GIALLO], [ROSSO, NERO]];
  O(t => { const q = t - t0; vedi(G, q >= 0 && q < durata); if (q < 0 || q >= durata) return; f.pos(-w, -h, w * 3, h * 3); const k = Math.floor(q * 15), c = C[(Math.floor(q * 2.4) + 1) % 6]; // mai più di due o tre cambi di colore al secondo: i lampi fitti danno fastidio f.col(c[0]);
    const H = h / righe.length, pad = w * .012; R.forEach((r, j) => { r.col(c[1]); r.pos(pad, j * H + pad, w - 2 * pad, H - 2 * pad, 0, 0, i => 1 + 2.4 * Math.pow(Math.max(0, Math.sin(q * 11 - i * 1.5 - j * 1.4)), 2) * (1.2 - q * .5)); });
    at(G, 'transform', q < .5 ? `translate(${num((caso(k) - .5) * w * .05)} ${num((caso(k + 9) - .5) * w * .05)})` : ''); });
}
