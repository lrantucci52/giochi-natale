// Avatar: un'immagine pronta (avatar/0.webp…, disegni Fluent di Microsoft, licenza in lib/LICENSE-fluent-emoji.txt) su un colore.
// Un avatar è [immagine, colore]. L'ordine delle immagini non si cambia: i numeri sono salvati nelle serate e nei telefoni.
const Avatar = (() => {
  const SFONDI = ['#e8483f', '#d96b00', '#b8860b', '#2f9e4f', '#0f8f8c', '#0a7fd6', '#5856d6', '#a03fc4', '#d13a78', '#7a6a58'],
    COLORI = ['rosso', 'arancione', 'giallo', 'verde', 'verde acqua', 'blu', 'indaco', 'viola', 'rosa', 'marrone'];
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
  ];
  const NOMI = GRUPPI.flatMap(x => x[1]);
  const intero = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const ok = a => Array.isArray(a) && a.length === 2 && intero(a[0], NOMI.length) && intero(a[1], SFONDI.length);
  // a caso, senza ripetere un'immagine già presa finché ce ne sono di libere
  const caso = (presi = []) => {
    const usate = new Set(presi.filter(ok).map(a => a[0])),
      libere = NOMI.map((_, i) => i).filter(i => !usate.has(i)),
      L = libere.length ? libere : NOMI.map((_, i) => i);
    return [L[Math.floor(Math.random() * L.length)], Math.floor(Math.random() * SFONDI.length)];
  };
  // le persone a mezzo busto appoggiano sul bordo, le facce stanno al centro
  const svg = ([i, c]) => {
    const busto = i >= 24 && i < 48,
      m = busto ? 88 : 78;
    return `<svg class="vis" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${SFONDI[c]}" style="fill:color-mix(in srgb,${SFONDI[c]} 62%,#fff)"/><image href="avatar/${i}.webp" x="${50 - m / 2}" y="${busto ? 14 : 11}" width="${m}" height="${m}"/></svg>`;
  };
  const gruppo = i => Math.floor(i / 24);
  return { SFONDI, COLORI, GRUPPI, NOMI, ok, caso, svg, gruppo };
})();
