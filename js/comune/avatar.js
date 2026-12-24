// Avatar: un'immagine pronta (avatar/0.webp…, disegni Fluent di Microsoft, licenza in lib/LICENSE-fluent-emoji.txt) su un colore.
// Un avatar è [immagine, colore] oppure [immagine, colore, cappello]. L'ordine delle immagini non si cambia: i numeri sono salvati nelle serate e nei telefoni.
const Avatar = (() => {
  const SFONDI = [
      '#e8483f',
      '#d96b00',
      '#b8860b',
      '#2f9e4f',
      '#0f8f8c',
      '#0a7fd6',
      '#5856d6',
      '#a03fc4',
      '#d13a78',
      '#7a6a58',
      '#5d6470',
      '#8f95a3',
    ],
    COLORI = [
      'rosso',
      'arancione',
      'giallo',
      'verde',
      'verde acqua',
      'blu',
      'indaco',
      'viola',
      'rosa',
      'marrone',
      'nero',
      'grigio',
    ];
  const GRUPPI = [
    [
      'Animali',
      [
        'cane',
        'gatto',
        'volpe',
        'orso',
        'panda',
        'koala',
        'tigre',
        'leone',
        'mucca',
        'maiale',
        'rana',
        'scimmia',
        'gallina',
        'pinguino',
        'papera',
        'gufo',
        'lupo',
        'unicorno',
        'coniglio',
        'squalo',
        'bradipo',
        'fenicottero',
        'polpo',
        'dinosauro',
      ],
    ],
    [
      'Persone',
      [
        'rockstar',
        'rockstar con i capelli lunghi',
        'cuoco',
        'cuoca',
        'astronauta',
        'pompiere',
        'scienziata',
        'pittore',
        'pilota',
        'dottoressa',
        'detective',
        'guardia',
        'principessa',
        'principe',
        'sposa',
        'sposo',
        'barba',
        'capelli biondi',
        'nonno',
        'nonna',
        'ricci corti',
        'ricci lunghi',
        'capelli rossi lunghi',
        'capelli rossi corti',
      ],
    ],
    [
      'Personaggi',
      [
        'Babbo Natale',
        'Mamma Natale',
        'elfo',
        'mago',
        'vampiro',
        'zombie',
        'genio',
        'supereroe',
        'supercattivo',
        'ninja',
        'robot',
        'alieno',
        'fantasma',
        'zucca',
        'pagliaccio',
        'cacca',
        'diavolo',
        'teschio',
        'pupazzo di neve',
        'tengu',
        'cowboy',
        'occhiali da sole',
        'festa',
        'travestito',
      ],
    ],
    [
      'Festa',
      [
        'birra',
        'vino',
        'cocktail',
        'spumante',
        'pizza',
        'hamburger',
        'patatine',
        'hot dog',
        'taco',
        'ciambella',
        'gelato',
        'avocado',
        'peperoncino',
        'melanzana',
        'pesca',
        'banana',
        'cactus',
        'albero di Natale',
        'regalo',
        'palla da discoteca',
        'chitarra',
        'pallone',
        'razzo',
        'fuoco',
      ],
    ],
  ];
  const NOMI = GRUPPI.flatMap(x => x[1]);
  // i cappelli (disegni nostri): file, larghezza, altezza e punto d'appoggio, misurati in mezze teste
  const CAPPELLI = [
    ['Babbo Natale', 'c-babbo', 2.92, 2.21, 1.27, 1.73],
    ['corona', 'c-corona', 2.34, 1.72, 1.17, 1.19],
    ['festa', 'c-festa', 1.67, 2.37, 0.83, 2.02],
    ['cilindro', 'c-cilindro', 3.06, 1.98, 1.53, 1.56],
    ['aureola', 'c-aureola', 2.0, 0.5, 1.0, 0.87],
    ['renna', 'c-renna', 2.5, 1.32, 1.25, 1.26],
  ];
  // dove sta la testa in ogni immagine: centro, altezza e mezza larghezza, in centesimi
  const TESTE =
    '50,12,30 50,15,35 50,8,21 50,16,28 50,16,28 50,16,29 50,9,27 50,6,30 50,22,26 50,17,29 50,14,28 50,34,31 54,12,20 50,31,20 34,13,12 50,6,30 50,7,29 39,18,20 50,7,17 38,17,20 26,37,16 38,10,9 50,19,23 27,15,18 47,16,14 47,17,16 50,7,19 50,7,19 50,16,21 50,14,18 48,13,16 52,10,14 50,9,14 50,13,16 47,23,21 50,9,15 50,14,22 50,14,21 50,16,22 50,12,14 49,17,25 49,17,25 50,21,23 50,21,22 50,8,23 51,13,28 50,17,26 50,16,25 53,10,24 50,12,26 50,15,18 53,13,11 50,24,23 53,17,18 50,12,13 50,12,13 50,13,16 50,12,17 50,6,39 50,17,28 50,25,28 50,26,27 50,3,33 52,30,22 50,9,40 50,17,28 50,29,20 50,3,25 50,7,35 50,16,34 43,9,32 50,12,31 40,16,27 50,11,21 53,7,20 27,28,9 63,20,24 50,28,27 50,12,27 65,22,24 53,45,30 50,16,25 67,23,26 62,19,27 61,18,16 24,17,12 50,7,31 49,41,22 62,20,27 50,30,8 49,8,28 50,27,23 60,29,16 50,20,27 75,17,18 47,23,19'
      .split(' ')
      .map(x => x.split(',').map(Number));
  const intero = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const ok = a =>
    Array.isArray(a) &&
    (a.length === 2 || (a.length === 3 && intero(a[2], CAPPELLI.length))) &&
    intero(a[0], NOMI.length) &&
    intero(a[1], SFONDI.length);
  // a caso, senza ripetere un'immagine già presa finché ce ne sono di libere
  const caso = (presi = []) => {
    const usate = new Set(presi.filter(ok).map(a => a[0])),
      libere = NOMI.map((_, i) => i).filter(i => !usate.has(i)),
      L = libere.length ? libere : NOMI.map((_, i) => i);
    const a = [L[Math.floor(Math.random() * L.length)], Math.floor(Math.random() * SFONDI.length)];
    return Math.random() < 0.3 ? [...a, Math.floor(Math.random() * CAPPELLI.length)] : a; // ogni tanto anche un cappello
  };
  // le persone a mezzo busto appoggiano sul bordo, le facce stanno al centro; con il cappello si fa posto sopra
  const svg = ([i, c, h]) => {
    const busto = i >= 24 && i < 48,
      su = CAPPELLI[h],
      m = su ? (busto ? 74 : 66) : busto ? 88 : 78,
      x = 50 - m / 2,
      y = su ? (busto ? 27 : 29) : busto ? 14 : 11,
      foto = (f, a, b, w, z) =>
        `<image href="avatar/${f}.webp" x="${a.toFixed(1)}" y="${b.toFixed(1)}" width="${w.toFixed(1)}" height="${z.toFixed(1)}"/>`;
    let capo = '';
    if (su) {
      const [tx, ty, tw] = TESTE[i],
        [, f, w, z, ax, ay] = su,
        u = Math.min(tw, 25) * 1.02 * (m / 100);
      capo = foto(f, x + (tx * m) / 100 - ax * u, y + (ty * m) / 100 - ay * u, w * u, z * u);
    }
    return `<svg class="vis" viewBox="0 0 100 100" aria-hidden="true" style="--s:${SFONDI[c]}">${foto(i, x, y, m, m)}${capo}</svg>`;
  };
  const gruppo = i => Math.floor(i / 24);
  return { SFONDI, COLORI, GRUPPI, CAPPELLI, NOMI, ok, caso, svg, gruppo };
})();
