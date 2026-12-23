// Battaglia navale: navi [x, y, lunghezza, 1 se verticale]. Usato dalla TV e dal telefono.
const Flotta = (() => {
  const celle = ([x, y, n, v]) => Array.from({ length: n }, (_, i) => [x + (v ? 0 : i), y + (v ? i : 0)]);
  const dentro = (nave, lato) => celle(nave).every(([x, y]) => x >= 0 && y >= 0 && x < lato && y < lato);
  // le navi non si toccano, nemmeno in diagonale
  const lontane = (a, b) => celle(a).every(([x, y]) => celle(b).every(([p, q]) => Math.abs(x - p) > 1 || Math.abs(y - q) > 1));
  const libera = (nave, altre, lato) => dentro(nave, lato) && altre.every(a => lontane(nave, a));
  const ok = (navi, lato, tipi) =>
    Array.isArray(navi) &&
    navi.length === tipi.length &&
    navi.every(
      (n, i) =>
        Array.isArray(n) &&
        n.length === 4 &&
        n.every(Number.isInteger) &&
        n[2] === tipi[i] &&
        (n[3] === 0 || n[3] === 1) &&
        libera(n, navi.slice(0, i), lato),
    );
  const caso = (lato, tipi) => {
    for (;;) {
      const navi = [];
      for (const n of tipi) {
        const posti = [];
        for (let y = 0; y < lato; y++)
          for (let x = 0; x < lato; x++) for (const v of [0, 1]) if (libera([x, y, n, v], navi, lato)) posti.push([x, y, n, v]);
        if (!posti.length) break;
        navi.push(posti[Math.floor(Math.random() * posti.length)]);
      }
      if (navi.length === tipi.length) return navi;
    }
  };
  const nome = (c, lato) => 'ABCDEFGHIJ'[c % lato] + (Math.floor(c / lato) + 1);
  // griglia da mostrare: una lettera per casella. n nave, a acqua, c colpita, f affondata, . niente
  const stato = (navi, tiri, lato, mostra) => {
    const g = Array(lato * lato).fill('.');
    for (const n of navi) {
      const k = celle(n).map(([x, y]) => y * lato + x),
        giu = k.every(i => tiri.includes(i));
      for (const i of k) g[i] = tiri.includes(i) ? (giu ? 'f' : 'c') : mostra ? 'n' : '.';
    }
    for (const i of tiri) if (g[i] === '.') g[i] = 'a';
    return g.join('');
  };
  return { celle, libera, ok, caso, nome, stato };
})();
