// Le stesse misure della macchina da presa di Blender: così scritte, segnaposto e bomba stanno sulla tavola al punto giusto.
const F_ = { mm: 44, y: -13.5, piano: 1.99 };
const mis = k => ({ x0: .12 + (-.95 - .12) * k, z: 3.4 + 2.8 * k, top: 4.75 + (4.12 - 4.75) * k });
function punto(x, y, z, k) {
  const m = mis(k), f = 1920 * F_.mm / 36, d = y - F_.y, u = f / (F_.piano - F_.y);
  return { x: 960 + (x - m.x0) * f / d, y: (m.top - m.z) * u + (m.z - z) * f / d, u: f / d };
}
// una riga di lettere di plastica infilate nella guida: ognuna un filo storta
function riga(testo, classe = '') {
  const r = document.createElement('div'); r.className = 'riga ' + classe;
  [...testo].forEach((c, i) => { const s = document.createElement('span'); s.textContent = c; if (c === ' ') s.className = 'sp'; else s.style.transform = `translateY(${(caso(i * 3 + testo.length) - .5) * 5}px) rotate(${(caso(i * 7 + testo.length) - .5) * 2.4}deg)`; r.appendChild(s); });
  return r;
}
// le lettere arrivano scorrendo nella guida, una dietro l'altra, e se ne vanno dall'altra parte
function scorre(r, t0, t1, largo = 1500) {
  const L = [...r.children]; L.forEach((s, i) => { s.dataset.b = s.style.transform; });
  O(t => {
    if (t < t0 - .02 || (t1 && t > t1 + 1)) { r.style.visibility = 'hidden'; return; }
    r.style.visibility = 'visible';
    L.forEach((s, i) => {
      const a = tra(t, t0 + i * .028, t0 + i * .028 + .62, largo, 0, 'out5'), b = t1 ? tra(t, t1 + i * .012, t1 + i * .012 + .4, 0, -largo, 'in') : 0;
      s.style.transform = `translateX(${Math.round(a + b)}px) ${s.dataset.b}`;
    });
  });
}
// scintille della miccia
function scintille(tela, dove, viva) {
  const c = tela.getContext('2d'), N = 46;
  O(t => {
    c.clearRect(0, 0, tela.width, tela.height); if (!viva(t)) return; const p = dove(t), g = p.s || 1; c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      const v = .26 + caso(i) * .3, fase = t / v + caso(i + 90), n = Math.floor(fase), q = fase - n, a = caso(i * 13 + n * 7.7) * 6.283, r = (18 + caso(i * 5 + n * 3.1) * 88) * g;
      const x = p.x + Math.cos(a) * r * q, y = p.y + Math.sin(a) * r * q + 70 * g * q * q, l = 12 * g * (1 - q);
      c.strokeStyle = `rgba(255,${Math.round(225 - 130 * q)},${Math.round(150 - 130 * q)},${(1 - q) * .95})`; c.lineWidth = (3.4 - 2.4 * q) * g;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * l, y - Math.sin(a) * l - 6 * g * q); c.stroke();
    }
  });
}
// l'insegna che si accende: due sfarfallii e basta, i lampi fitti danno fastidio
const lampo = (t, da) => t < da ? 0 : [1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1][Math.min(10, Math.floor((t - da) / .055))];
