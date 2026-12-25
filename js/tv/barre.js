/* LE BARRE DEI VOTI: crescono sulla TV mentre i voti arrivano, solo dove si dice un'opinione (nei quiz direbbero la risposta).
   In apriVoto: barre 1 = con la scritta (Non ho mai: «Io sì» e «Mai»), 2 = senza dire di chi sono, dalla più lunga:
   si vede che gara è, chi c'è dietro si scopre alla fine; 3 = come 2, ma sottili, dove lo schermo è già pieno. */
let barrePrima = { k: '', w: [] }; // quanto erano lunghe nell'ultimo disegno: da lì continuano a crescere
const barreView = (b, folla) => {
  if (!b.barre || (b.barre === 3 && chiVota(b).length > 14)) return ''; // in tanti lo schermo è già pieno di risposte e facce
  const c = conta(b),
    voti = Object.values(c).sort((x, y) => y - x),
    righe = b.barre === 1 ? b.o.map(([v, t]) => [t, c[v] || 0]) : null,
    n = Math.min(folla || b.barre === 3 ? 3 : 4, b.o.length, chiVota(b).length),
    L = righe || Array.from({ length: n }, (_, i) => ['?', voti[i] || 0]),
    tetto = Math.max(3, chiVota(b).length / (L.length < 3 ? 1.4 : 2), ...L.map(x => x[1])); // pochi voti non riempiono già tutto
  return `<div class="barre ${righe ? '' : 'anonime'} ${L.length === 2 ? 'alte' : ''} ${b.barre === 3 ? 'sottili' : ''}" role="img" aria-label="Voti arrivati: ${Object.keys(b.v).length}">${L.map(
    ([t, v]) =>
      `<div><span>${righe ? esc(t) : t}</span><i style="width:${v ? Math.max(5, Math.round((v / tetto) * 100)) : 0}%"></i><b>${v || ''}</b></div>`,
  ).join('')}</div>`;
};
// dopo il disegno: ogni barra parte da dov'era
const barreMuovi = () => {
  const L = [...app.querySelectorAll('.barre i')],
    k = S.R?.b?.k || '';
  if (!L.length) return;
  const prima = barrePrima.k === k ? barrePrima.w : [];
  barrePrima = { k, w: L.map(e => e.style.width) };
  if (calm) return;
  L.forEach((e, i) => {
    const da = prima[i] || '0%';
    if (da !== e.style.width)
      e.animate([{ width: da }, { width: e.style.width }], { duration: 700, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' });
  });
};
