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
  // le cinque navi, viste dall'alto con la prua a destra: 20 unità a casella
  const f = (d, c, altro = '') => `<path d="${d}" fill="${c}" ${altro}/>`,
    tondo = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
    casa = (x, y, w, h, c, r = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,
    BORDO = 'stroke="#1f2733" stroke-width=".9" stroke-linejoin="round"',
    aereo = (x, y) => f(`M${x} ${y}l5 1.1v.8l-5 1.1 1-1.5zM${x + 1.5} ${y - 1}l1.8 2.5-1.8 2.5h1l2.6-2.5-2.6-2.5z`, '#f1f4f8'),
    // torretta con le canne: dir 1 verso prua, -1 verso poppa
    torre = (x, dir, r = 2.9) =>
      [-1.5, 0, 1.5].map(y => casa(dir > 0 ? x : x - 8, 9.6 + y, 8, 0.8, '#2f3947', 0.3)).join('') +
      casa(x - r, 10 - r, r * 2, r * 2, '#5c6878', 1.4) +
      casa(x - r + 0.9, 10 - r + 0.9, r * 2 - 1.8, r * 2 - 1.8, '#8390a1', 0.9);
  const TIPI = [
    [
      'la portaerei',
      5,
      f(
        'M2 6.5Q2 3.5 5 3.3L72 1.6Q77 1.5 81 3.2L96 8.2Q99.5 10 96 11.8L87 16.8Q84.5 18.2 80 18.2H9Q2 18.2 2 13.5z',
        '#697586',
        BORDO,
      ) +
        f('M5 7Q5 5.3 7 5.2L72 3.7Q76 3.7 79.5 5L92 9.2Q93.5 10 92 10.9L85 15Q83 16.1 79 16.1H10Q5 16 5 13z', '#454f5d') +
        '<path d="M8 13.6 84 6.2M8 9.8 74 4.8" stroke="#fff" stroke-width=".6" fill="none"/><path d="M9 11.7 80 5.5" stroke="#ffd54a" stroke-width=".8" stroke-dasharray="4 3" fill="none"/>' +
        aereo(14, 14) +
        aereo(23, 13.5) +
        aereo(80, 8.5) +
        aereo(72, 10.3) +
        casa(46, 12.8, 18, 4.4, '#dfe5ec', 1.2) +
        casa(49, 13.7, 6, 2.6, '#8c99aa', 0.6) +
        tondo(59.5, 15, 1.3, '#c8323a'),
    ],
    [
      'la corazzata',
      4,
      f('M2.5 10Q2.5 4 8 3.6L46 2.2Q65 3 78.5 10 65 17 46 17.8L8 16.4Q2.5 16 2.5 10z', '#7d8a9b', BORDO) +
        f('M5 10Q5 5.9 9 5.6L46 4.4Q62 5 73 10 62 15 46 15.6L9 14.4Q5 14.1 5 10z', '#d0a874') +
        '<path d="M7 8h61M7 12h61" stroke="#a9824f" stroke-width=".35"/>' +
        torre(15, -1) +
        casa(21, 5.6, 20, 8.8, '#eef2f6', 2) +
        casa(23, 7.2, 9, 5.6, '#b6c1ce', 1) +
        tondo(27.5, 10, 1.9, '#3b4553') +
        tondo(36, 10, 2.5, '#8c99aa') +
        tondo(36, 10, 1.2, '#3b4553') +
        torre(47, 1) +
        torre(57, 1, 2.6),
    ],
    [
      'l’incrociatore',
      3,
      f('M2.5 10Q2.5 4.5 7 4.2L33 3.2Q48 3.8 58.5 10 48 16.2 33 16.8L7 15.8Q2.5 15.5 2.5 10z', '#5b7690', BORDO) +
        f('M4.8 10Q4.8 6.3 8 6L33 5.2Q45 5.7 53.5 10 45 14.3 33 14.8L8 14Q4.8 13.7 4.8 10z', '#c9d5e1') +
        tondo(11, 10, 3.7, '#7f93a7') +
        '<circle cx="11" cy="10" r="2.7" fill="none" stroke="#fff" stroke-width=".6"/><path d="M10 8.5v3M12 8.5v3M10 10h2" stroke="#fff" stroke-width=".7"/>' +
        casa(17, 6.4, 17, 7.2, '#fff', 1.6) +
        casa(19, 7.8, 5, 4.4, '#c8323a', 1) +
        tondo(21.5, 10, 1.2, '#2f3947') +
        casa(27, 7.6, 5, 4.8, '#46688a', 1) +
        torre(39, 1, 2.4),
    ],
    [
      'il sottomarino',
      3,
      f('M4 4.5h3l2 3.5v4l-2 3.5H4zM44 5.2h2.6v9.6H44z', '#3a4757', BORDO) +
        f('M2 10Q6 5.2 15 5H44Q57 5.4 58.5 10 57 14.6 44 15H15Q6 14.8 2 10z', '#33404f', BORDO) +
        f('M7 8.8Q11 6.6 17 6.5H43Q51 6.7 54 8.4 48 7.9 43 7.9H17Q11 7.9 7 8.8z', '#6f8296') +
        '<path d="M14 10h12" stroke="#1d2733" stroke-width=".6" stroke-dasharray="1.5 1"/>' +
        f('M27 10Q28 7.3 33 7.3T41 10Q38 12.7 33 12.7T27 10z', '#1d2733') +
        tondo(36.5, 10, 1.2, '#ffd54a') +
        tondo(32, 10, 0.9, '#9fb0c2'),
    ],
    [
      'il cacciatorpediniere',
      2,
      f('M2.5 10Q2.5 5.4 6 5.2L20 4.5Q31 5 38.5 10 31 15 20 15.5L6 14.8Q2.5 14.6 2.5 10z', '#8a5560', BORDO) +
        f('M4.6 10Q4.6 7 7 6.8L20 6.3Q28.5 6.7 34 10 28.5 13.3 20 13.7L7 13.2Q4.6 13 4.6 10z', '#e3d9d3') +
        casa(6.5, 7.3, 4, 1.5, '#ff8a2a', 0.7) +
        casa(6.5, 11.2, 4, 1.5, '#ff8a2a', 0.7) +
        casa(11.5, 7.4, 9, 5.2, '#fff', 1.2) +
        casa(16.5, 8.4, 2.8, 3.2, '#46688a', 0.7) +
        tondo(13.7, 10, 1.1, '#2f3947') +
        torre(24, 1, 2),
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
