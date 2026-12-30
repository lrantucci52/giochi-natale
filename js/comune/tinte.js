// La stanza di ogni gioco: dal suo colore si ricavano lo sfondo, i riquadri e le scritte tenui, su TV e telefoni.
// I conti si fanno qui e non con color-mix(): le TV fino al 2022 non lo conoscono.
// Ogni tinta viene portata alla stessa luminosità, qualunque sia il colore: così le scritte si leggono sempre uguale (tests/tinte.js).
const Tinte = (() => {
  const CASA = '#a3123f', // fuori dai giochi: il vino della tovaglia
    lineare = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    leggi = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255),
    scrivi = L => `#${L.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`,
    luce = L => 0.2126 * lineare(L[0]) + 0.7152 * lineare(L[1]) + 0.0722 * lineare(L[2]),
    misto = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
  // lo stesso colore, più scuro o più chiaro fino alla luminosità y; k quanto resta vivo (0 grigio, 1 com’è)
  const porta = (c, y, k = 1) => {
    const L = leggi(c),
      grigio = [0.299, 0.587, 0.114].reduce((s, p, i) => s + p * L[i], 0),
      vivo = misto([grigio, grigio, grigio], L, k),
      verso = luce(vivo) > y ? [0, 0, 0] : [1, 1, 1];
    let da = 0,
      a = 1;
    for (let i = 0; i < 14; i++) {
      const q = (da + a) / 2;
      if (luce(misto(vivo, verso, q)) > y === (verso[0] === 0)) da = q;
      else a = q;
    }
    return scrivi(misto(vivo, verso, a));
  };
  const SCURO = { '--bg': [0.024, 0.85], '--card': [0.05, 0.75], '--c2': [0.078, 0.7], '--c3': [0.15, 0.6], '--mu': [0.54, 0.45] },
    CHIARO = { '--bg': [0.78, 0.75], '--card': [0.95, 0.6], '--c2': [0.86, 0.7], '--c3': [0.6, 0.7], '--mu': [0.085, 0.6] };
  const memoria = {};
  const di = (c, chiaro) =>
    (memoria[c + !!chiaro] ||= Object.fromEntries(
      Object.entries(chiaro ? CHIARO : SCURO).map(([k, [y, v]]) => [k, porta(c, y, v)]),
    ));
  return {
    CASA,
    di,
    // la copertina di un gioco: il suo colore pieno, mai tanto chiaro da non leggerci sopra il bianco, e il suo bordo
    copertina: c => (luce(leggi(c)) > 0.17 ? porta(c, 0.17) : c),
    bordo: c => porta(c, Math.min(0.17, luce(leggi(c))) * 0.42),
    vesti(c, chiaro) {
      const s = document.documentElement.style;
      for (const [k, v] of Object.entries(di(c, chiaro))) if (s.getPropertyValue(k) !== v) s.setProperty(k, v);
    },
  };
})();
