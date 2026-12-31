// Una scritta che si confonde col suo sfondo pieno (bianco su giallo): da gioca.js con LEGGE=1, sulla TV e sul telefono.
// Le scritte col contorno si leggono sempre; quelle sulla pista e sui disegni le guarda tinte.js
module.exports = () => {
  const num = c => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number),
    luce = c =>
      [0.2126, 0.7152, 0.0722].reduce(
        (s, k, i) => s + k * ((c[i] /= 255) <= 0.03928 ? c[i] / 12.92 : ((c[i] + 0.055) / 1.055) ** 2.4),
        0,
      ),
    r = new Set();
  document.querySelectorAll('body *').forEach(e => {
    if (e.ownerSVGElement || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    if (e.closest('#panno')) return; // sul tavolo da gioco lo sfondo è un altro foglio
    const s = getComputedStyle(e),
      q = e.getBoundingClientRect();
    if (!q.width || s.visibility === 'hidden' || s.textShadow !== 'none' || e.closest(':disabled')) return;
    for (let x = e; x; x = x.parentElement) {
      const f = getComputedStyle(x),
        b = num(f.backgroundColor);
      if (+f.opacity < 0.95 || f.backgroundImage !== 'none' || getComputedStyle(x, '::before').position === 'absolute') return; // lo sfondo è un disegno
      if (b.length < 4 || b[3] > 0.95) {
        const [a, c] = [luce(num(s.color)), luce(b)].sort((m, n) => n - m),
          k = (a + 0.05) / (c + 0.05);
        if (k < 3) r.add(`${k.toFixed(1)} ${e.tagName}.${e.className} «${e.textContent.trim().slice(0, 24)}»`);
        return;
      }
    }
  });
  return [...r].slice(0, 6);
};
