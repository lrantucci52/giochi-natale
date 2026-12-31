// Battaglia navale: navi [x, y, lunghezza, 1 se verticale]. Usato dalla TV e dal telefono.
const Flotta = (() => {
  const celle = ([x, y, n, v]) => Array.from({ length: n }, (_, i) => [x + (v ? 0 : i), y + (v ? i : 0)]);
  const dentro = (nave, lato) => celle(nave).every(([x, y]) => x >= 0 && y >= 0 && x < lato && y < lato);
  // due navi non stanno sulla stessa casella; con largo = 1 nemmeno fianco a fianco, di spigolo sì
  const staccate = (a, b, largo) =>
    celle(a).every(([x, y]) => celle(b).every(([p, q]) => Math.abs(x - p) + Math.abs(y - q) > (largo ? 1 : 0)));
  const libera = (nave, altre, lato, largo) => dentro(nave, lato) && altre.every(a => staccate(nave, a, largo));
  // il posto libero più vicino a quello voluto; entro: quante caselle al massimo
  const vicino = ([x, y, n, v], altre, lato, largo, entro = 99) => {
    const L = [];
    for (let b = 0; b < lato; b++)
      for (let a = 0; a < lato; a++)
        if (libera([a, b, n, v], altre, lato, largo)) L.push([Math.hypot(a - x, b - y), [a, b, n, v]]);
    L.sort((a, b) => a[0] - b[0]);
    return L[0]?.[0] <= entro ? L[0][1] : null;
  };
  const ok = (navi, lato, tipi, largo) =>
    Array.isArray(navi) &&
    navi.length === tipi.length &&
    navi.every(
      (n, i) =>
        Array.isArray(n) &&
        n.length === 4 &&
        n.every(Number.isInteger) &&
        n[2] === tipi[i] &&
        (n[3] === 0 || n[3] === 1) &&
        libera(n, navi.slice(0, i), lato, largo),
    );
  const caso = (lato, tipi, largo) => {
    for (;;) {
      const navi = [];
      for (const n of tipi) {
        const posti = [];
        for (let y = 0; y < lato; y++)
          for (let x = 0; x < lato; x++)
            for (const v of [0, 1]) if (libera([x, y, n, v], navi, lato, largo)) posti.push([x, y, n, v]);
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
  // le cinque navi, viste dall'alto con la prua a destra: 20 unità a casella. Tinte piatte e contorno blu notte, come tutto il resto
  const INK = '#1d1545',
    f = (d, c, w = 1.7) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`,
    riga = (d, c = INK, w = 1.1, altro = '') =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${altro}/>`,
    tondo = (x, y, r, c, w = 1.1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="${w}"/>`,
    casa = (x, y, w, h, c, r = 1, b = 1.2) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${INK}" stroke-width="${b}"/>`,
    aereo = (x, y) => f(`M${x} ${y - 0.7}h2l-1-2.4h1.6l2.2 2.4h2.6q1.4.7 0 1.4h-2.6l-2.2 2.4h-1.6l1-2.4h-2z`, '#fffaf0', 0.7),
    // torretta con le canne: dir 1 verso prua, -1 verso poppa
    torre = (x, dir, c = '#ff6a58') =>
      riga(`M${x} 8.7h${dir * 8.5}M${x} 11.3h${dir * 8.5}`, INK, 1.7) +
      tondo(x, 10, 3.3, c, 1.3) +
      tondo(x - dir * 0.6, 10, 1, INK, 0);
  const TIPI = [
    [
      'la portaerei',
      5,
      f('M2.5 6.5Q2.5 2.6 6 2.4L72 1.8Q79 1.8 84 4L96 8.6Q98.5 10 96 11.4L87 16.6Q84 18.2 79 18.2H7Q2.5 18 2.5 14z', '#8d96c8') +
        f('M6 5.6H74Q79 5.6 84 8L89 10 84 12.4Q80 14.4 75 14.4H6z', '#4b5488', 0) +
        riga('M9 10H84', '#ffc51f', 1, 'stroke-dasharray="5 4"') +
        aereo(13, 7.6) +
        aereo(24, 12.6) +
        aereo(70, 8) +
        casa(42, 10.6, 20, 6, '#fffaf0', 1.6) +
        casa(45, 12, 6, 3.2, '#4db8ff', 0.8, 0.9) +
        tondo(57, 13.6, 1.8, '#ff3d2e'),
    ],
    [
      'la corazzata',
      4,
      f('M2.5 10Q2.5 3.4 9 3L45 2Q65 2.6 78 10 65 17.4 45 18L9 17Q2.5 16.6 2.5 10z', '#ff6a58') +
        f('M6 10Q6 6 10 5.8L45 4.9Q60 5.4 70.5 10 60 14.6 45 15.1L10 14.2Q6 14 6 10z', '#f3c88f', 0) +
        torre(16, -1, '#aeb5d6') +
        casa(22, 5.4, 19, 9.2, '#fffaf0', 2.2) +
        tondo(28, 10, 2.4, '#ffc51f') +
        tondo(35.5, 10, 2.4, '#4db8ff') +
        torre(47, 1, '#aeb5d6') +
        torre(58, 1, '#aeb5d6'),
    ],
    [
      'l’incrociatore',
      3,
      f('M2.5 10Q2.5 3.8 8 3.5L33 2.6Q48 3.2 58 10 48 16.8 33 17.4L8 16.5Q2.5 16.2 2.5 10z', '#b48aff') +
        f('M6 10Q6 6.4 9 6.2L33 5.4Q43 5.8 50.5 10 43 14.2 33 14.6L9 13.8Q6 13.6 6 10z', '#ecdfff', 0) +
        tondo(11.5, 10, 3.6, '#fffaf0') +
        riga('M10.2 8.2v3.6M12.8 8.2v3.6M10.2 10h2.6', '#ff3d2e', 1) +
        casa(18.5, 5.8, 15, 8.4, '#fffaf0', 2) +
        casa(21, 7.8, 4.4, 4.4, '#ff6a58', 1, 1) +
        casa(27.6, 7.8, 3.6, 4.4, '#4db8ff', 1, 1) +
        torre(39.5, 1, '#ffc51f'),
    ],
    [
      'il sottomarino',
      3,
      f('M3 3.6h4l3 4.4v4l-3 4.4H3l1.6-6.4z', '#d99400') +
        f('M7 10Q9 4 18 3.6H42Q56 4.2 58 10 56 15.8 42 16.4H18Q9 16 7 10z', '#ffc51f') +
        riga('M14 6.4Q28 5.2 45 6.4', '#ffe48a', 1.4) +
        f('M24 10Q25 6.6 32 6.6T40.5 10Q39 13.4 32 13.4T24 10z', '#ff9636', 1.2) +
        tondo(35, 10, 1.8, '#4db8ff', 1) +
        tondo(28.5, 10, 1.2, INK, 0) +
        tondo(48.5, 10, 1.5, '#4db8ff', 1),
    ],
    [
      'il cacciatorpediniere',
      2,
      f('M2.5 10Q2.5 4.6 7 4.3L20 3.7Q31 4.2 38 10 31 15.8 20 16.3L7 15.7Q2.5 15.4 2.5 10z', '#3fc46a') +
        f('M5.6 10Q5.6 7 8 6.8L20 6.3Q27 6.6 32 10 27 13.4 20 13.7L8 13.2Q5.6 13 5.6 10z', '#d6f6e0', 0) +
        casa(9, 6.4, 9.5, 7.2, '#fffaf0', 1.8) +
        casa(14.2, 8, 2.4, 4, '#4db8ff', 0.7, 0.9) +
        tondo(11.4, 10, 1.1, '#ff3d2e', 0.8) +
        torre(24.5, 1, '#ff6a58'),
    ],
  ];
  const svg = (k, v) => {
    const l = TIPI[k][1] * 20;
    return `<svg viewBox="0 0 ${v ? `20 ${l}` : `${l} 20`}" preserveAspectRatio="none" aria-hidden="true"><g${v ? ' transform="translate(20 0) rotate(90)"' : ''}>${TIPI[k][2]}</g></svg>`;
  };
  // dove sta dentro la griglia (la prima riga e la prima colonna sono le scritte)
  const area = ([x, y, n, v]) => `grid-area:${y + 2}/${x + 2}/${y + 2 + (v ? n : 1)}/${x + 2 + (v ? 1 : n)}`;
  const giu = (navi, tiri, lato) =>
    navi.map((n, k) => k).filter(k => celle(navi[k]).every(([x, y]) => tiri.includes(y * lato + x)));
  // le sagome della flotta: quelle affondate si spengono
  const fila = L =>
    `<div class="fila">${TIPI.map((t, k) => `<b class="${L.includes(k) ? 'giu' : ''}" style="--l:${t[1]}">${svg(k)}</b>`).join('')}</div>`;
  return {
    celle,
    libera,
    vicino,
    ok,
    caso,
    nome,
    stato,
    svg,
    area,
    giu,
    fila,
    tipi: TIPI.map(t => t[1]),
    nomi: TIPI.map(t => t[0]),
  };
})();
