// Disegnini stilizzati dei personaggi di Indovina chi?, fatti con i pezzi di js/comune/pezzi-viso.js.
// Un ritratto è una riga: capelli|colore|testa|vestito|colore|segno|pelle|barba|viso|occhiali (segno = l'emoji nell'angolo).
// Chi non è umano ha solo il segno, grande: «|||||segno|colore».
const Ritratto = (() => {
  const { p, c, l, CAPELLI, BARBE, NATALE, CORONA, lenti } = PezziViso;
  const PELLE = { chiara: '#f7cfae', media: '#d9a06e', scura: '#8f5a36', nera: '#5d3a24' };
  const CHIOMA = {
    nero: '#26201e',
    castano: '#6b4326',
    biondo: '#eac05f',
    grigio: '#a3a5ad',
    bianco: '#eeeef0',
    rosso: '#c2502a',
  };
  const SFONDI = [
    '#ff8db4',
    '#2ecbc0',
    '#b48aff',
    '#ff8a1c',
    '#e8c58f',
    '#8fa8dc',
    '#3fc46a',
    '#ff6a58',
    '#c79bff',
    '#ffc51f',
    '#4db8ff',
    '#8be0b4',
  ];
  const FORME = {
    calvo: () => ['', ''],
    rasati: h => CAPELLI[1](h),
    corti: h => CAPELLI[2](h),
    laterale: h => CAPELLI[3](h),
    ricci: h => CAPELLI[4](h),
    afro: h => CAPELLI[5](h),
    caschetto: h => CAPELLI[6](h),
    lunghi: h => CAPELLI[7](h),
    mossi: h => CAPELLI[8](h),
    chignon: h => CAPELLI[9](h),
    coda: h => CAPELLI[10](h),
    cresta: h => CAPELLI[11](h),
    indietro: h => ['', p('M27 50C23 28 34 16 50 16S77 28 73 50C73 40 69 33 62 31C54 28.5 46 28.5 38 31C31 33 27 40 27 50Z', h)],
    spettinati: h => [
      '',
      p(
        'M26 51L23 40L28 38L25 29L33 29L33 19L42 23L48 13L54 22L64 16L65 26L75 27L71 36L78 41L74 51C73 44 70 40 66 38L60 42L55 36L48 42L43 36L36 41L33 38C30 41 27 45 26 51Z',
        h,
      ),
    ],
    ciuffo: h => [
      '',
      p(
        'M27 51C23 36 27 28 34 25C32 14 46 8 60 11C72 13 77 22 72 30C75 36 75 44 73 51C72 44 70 40 66 38C52 40 42 38 36 34C31 38 28 43 27 51Z',
        h,
      ),
    ],
    trecce: h => [
      [31, 24, 69, 76]
        .map(
          (x, i) =>
            `<path d="M${x} 44V${i % 2 ? 88 : 92}" stroke="${h}" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="1 6.5"/>`,
        )
        .join('') + p('M22 48C20 28 34 17 50 17S80 28 78 48Z', h),
      p('M27 48C24 30 36 20 50 20S76 30 73 48C68 39 60 35 50 35S32 39 27 48Z', h) +
        l('M42 21V35M50 19V34M58 21V35', '#ffffff2e', 1.6),
    ],
    'lunghi-ricci': h => [
      [
        [24, 46, 11],
        [21, 59, 11],
        [22, 73, 11],
        [76, 46, 11],
        [79, 59, 11],
        [78, 73, 11],
        [50, 32, 27],
      ]
        .map(a => c(...a, h))
        .join(''),
      [
        [32, 36, 8],
        [39, 27, 8.5],
        [50, 23, 9],
        [61, 27, 8.5],
        [68, 36, 8],
      ]
        .map(a => c(...a, h))
        .join(''),
    ],
  };
  const BAFFI = {
    baffi: h => BARBE[1](h),
    baffoni: h => p('M50 61C45 57 36 58 31 68C38 71 46 69 50 65.500C54 69 62 71 69 68C64 58 55 57 50 61Z', h),
    pizzetto: h => BARBE[1](h) + BARBE[2](h),
    corta: h => `<g opacity=".8">${BARBE[3](h)}</g>`,
    lunga: h => BARBE[4](h),
  };
  const chiaro = f =>
    parseInt(f.slice(1, 3), 16) * 0.3 + parseInt(f.slice(3, 5), 16) * 0.59 + parseInt(f.slice(5, 7), 16) * 0.11 > 150;
  const busto = f => `<path d="M13 100C13 86 30 82.5 50 82.500S87 86 87 100Z" fill="${f}"/>`,
    scollo = f => p('M38 83.500Q50 97 62 83.500Z', f),
    baveri = f => p('M36 84L50 100H40L29 86Z', f) + p('M64 84L50 100H60L71 86Z', f);
  const sfuma = f => (chiaro(f) ? '#00000024' : '#ffffff2e');
  // k colore del vestito, s pelle: [sotto al collo, sopra al collo]
  const VESTITI = {
    maglietta: (k, s) => [busto(k), p('M39 83.300Q50 93 61 83.300Z', s) + l('M38.5 83.500Q50 94.5 61.5 83.5', sfuma(k), 2.4)],
    camicia: k => [
      busto(k),
      p('M37 83L50 94L41 98L32 85ZM63 83L50 94L59 98L68 85Z', k) + l('M37 83L50 94L63 83M41 98L50 94L59 98', sfuma(k), 1.8),
    ],
    giacca: k => [busto(k), scollo('#f4f4f6') + baveri(k) + l('M36 84L50 100L64 84', sfuma(k), 1.6)],
    cravatta: k => [
      busto(k),
      scollo('#f4f4f6') + baveri(k) + p('M47 88H53L54.5 100H45.500Z', '#b3202a') + l('M36 84L50 100L64 84', sfuma(k), 1.6),
    ],
    papillon: k => [busto(k), scollo('#f4f4f6') + baveri(k) + p('M50 90L41 85V95ZM50 90L59 85V95Z', '#1c1c20')],
    abito: (k, s) => [
      busto(s) + p('M24 100C25 92 30 90 36 91Q50 101 64 91C70 90 75 92 76 100Z', k) + l('M33 92L31 86M67 92L69 86', k, 3),
      '',
    ],
    tunica: (k, s) => [busto(k), p('M41 83L50 97L59 83Z', s) + l('M40 83L50 98L60 83', sfuma(k), 2.4)],
    sportiva: k => [busto(k), l('M39 83.500Q50 93 61 83.5', '#fff', 3) + l('M22 89L19 100M78 89L81 100', '#ffffffc0', 3)],
    felpa: k => [busto(k), l('M35 84Q50 97 65 84', sfuma(k), 5) + l('M45 92V99M55 92V99', '#ffffffb0', 1.8)],
    divisa: k => [
      busto(k),
      p('M38 82H62L58 90H42Z', k) +
        l('M38 82L42 90H58L62 82M50 90V100', sfuma(k), 2) +
        c(30, 93, 2.6, '#ffcf4a') +
        c(37, 94.5, 2.6, '#e8483f'),
    ],
    mantello: k => [
      p('M6 100C10 82 30 78 50 78S90 82 94 100Z', k) + busto('#2a2d36'),
      p('M34 82Q50 92 66 82L62 88Q50 96 38 88Z', k) + c(50, 91, 2.8, '#ffcf4a'),
    ],
    armatura: k => [busto('#a9b0bc'), p('M37 82Q50 92 63 82V89Q50 98 37 89Z', '#7d8593') + l('M50 95V100', k, 5)],
  };
  // [copre i capelli, disegno] con il colore del vestito
  const TESTE = {
    natale: NATALE,
    corona: CORONA,
    berretto: [
      1,
      k =>
        p('M27 38C25 20 36 13 50 13S75 20 73 38Z', k) +
        p('M49 34H77C88 35 92 39 91 43C80 38.5 64 38.5 49 41Z', k) +
        p('M49 34H77C88 35 92 39 91 43C80 38.5 64 38.5 49 41Z', '#00000033'),
    ],
    cappello: [
      1,
      k =>
        p('M31 34C31 16 38 11 50 13.500C62 11 69 16 69 34Z', k) +
        p('M31 34V28Q50 32 69 28V34Z', '#00000059') +
        p('M13 36C24 30 76 30 87 36C78 43 22 43 13 36Z', k) +
        l('M20 37.500Q50 43 80 37.5', '#00000026', 1.6),
    ],
    cowboy: [
      1,
      () =>
        p('M31 33C29 14 40 6 50 13C60 6 71 14 69 33Z', '#9a6234') +
        p('M5 27C16 40 30 32 50 32S84 40 95 27C92 44 72 43 50 43S8 44 5 27Z', '#9a6234') +
        p('M31 33V28Q50 31 69 28V33Q50 36 31 33Z', '#5a3517'),
    ],
    cilindro: [
      1,
      k =>
        p('M33 34L31 3H69L67 34Z', '#352a6b') +
        p('M32.5 27H67.500V34H32.500Z', k === '#111111' ? '#8f2a34' : k) +
        p('M18 34H82V40H18Z', '#352a6b'),
    ],
    papalina: [0, () => p('M33 29C35 18 42 15 50 15S65 18 67 29Q50 22 33 29Z', '#f4f4f6')],
    fascia: [0, k => p('M27.5 36Q50 29 72.5 36V43Q50 36 27.5 43Z', k)],
    bandana: [1, k => p('M27 42C24 22 36 14 50 14S76 22 73 42Q50 33 27 42Z', k) + c(74, 42, 4, k) + p('M75 42L88 49L84 38Z', k)],
    elmo: [
      1,
      () =>
        p('M25 52C21 24 34 12 50 12S79 24 75 52L68 50V39H32V50Z', '#9aa3b0') +
        p('M46.5 12H53.500V39H46.500Z', '#7d8593') +
        p('M50 12C46 5 36 5 30 9C38 10 44 13 47 16Z', '#c2392f'),
    ],
    mago: [
      1,
      k =>
        p('M27 36C36 30 44 14 60 1C60 14 68 28 73 36Z', k) +
        p('M14 38C26 31 74 31 86 38C76 44 24 44 14 38Z', k) +
        l('M20 39Q50 44.5 80 39', '#00000033', 1.6),
    ],
    cuoco: [
      1,
      () =>
        c(35, 18, 11, '#fff') +
        c(50, 12, 12, '#fff') +
        c(65, 18, 11, '#fff') +
        p('M31 18H69V36H31Z', '#fff') +
        l('M31 33H69', '#0000001f', 2),
    ],
    cappuccio: [
      1,
      k =>
        `<path fill-rule="evenodd" d="M14 92C14 40 20 10 50 10S86 40 86 92C78 84 72 84 68 84C74 70 75 56 73 48C70 34 62 29 50 29S30 34 27 48C25 56 26 70 32 84C28 84 22 84 14 92Z" fill="${k}"/>` +
        l('M27 48C30 34 38 29 50 29S70 34 73 48', '#00000033', 2.5),
    ],
  };
  const INK = '#1d1545';
  // un occhio da chi ha fatto tardi: bianco, pupilla e palpebra pesante
  const occhio = (x, pelle) =>
    `<circle cx="${x}" cy="53" r="6" fill="#fffaf0" stroke-width="2.4"/><circle cx="${x + (x < 50 ? 1 : -1)}" cy="54.500" r="2.7" fill="${INK}" stroke="none"/><path d="M${x - 6} 53A6 6 0 0 1 ${x + 6} 53Z" fill="${pelle}" stroke-width="2.4"/>`;
  const viso = (V, h, scura, occ, pelle) => {
    const ha = x => V.includes(x),
      labbra = ha('rossetto') || ha('trucco'),
      m = INK,
      sop = scura ? INK : h,
      w = ha('sopracciglia') ? 5 : 3;
    return (
      (ha('trucco') ? p('M35 52Q41 45 47 52Q41 48.5 35 52ZM53 52Q59 45 65 52Q59 48.5 53 52Z', '#8a3fa8') : '') +
      occhio(40.5, pelle) +
      occhio(59.5, pelle) +
      (ha('rossetto') && !occ ? l('M34.5 51L31 48.500M65.5 51L69 48.5', INK, 2.4) : '') +
      l('M35 43.5Q40 40 45.5 43.5M54.5 43.5Q60 40 65 43.5', sop, w) +
      (ha('naso-grosso') ? c(50, 61, 4.6, '#00000024') : l('M50 58.500Q47.4 63 51 63', INK, 2.2)) +
      (labbra
        ? p('M42.5 68Q47 65 50 66.600Q53 65 57.5 68Q50 75 42.5 68Z', ha('trucco') ? '#a11d3c' : '#d13a55')
        : l('M42 69Q50 73.5 58.5 67.5', m, 2.6)) +
      (ha('lentiggini')
        ? [36, 39, 42, 58, 61, 64]
            .map((x, i) => `<circle cx="${x}" cy="${62 + (i % 2) * 2.2}" r="1.1" fill="#b8703f" stroke="none"/>`)
            .join('')
        : '') +
      (ha('cicatrice') ? l('M61 42L66 62M61 47L65.5 45.500M62.5 53L67 51.5', '#a33a35', 1.7) : '')
    );
  };
  const svg = (r, campo = 0) => {
    const [cap, col, testa, vest, kv, segno, pelle, barba, vs, occ] = r.split('|'),
      k = kv || '#374151',
      s = PELLE[pelle] || pelle || PELLE.chiara,
      sf = SFONDI[campo] || SFONDI[(segno || '').charCodeAt(0) % 12 || 0],
      ap = '<svg class="vis" viewBox="0 0 100 100" aria-hidden="true">',
      emoji = (x, y, n, c = '#fff') =>
        `<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" dominant-baseline="central" fill="${c}" font-weight="700">${segno.replace(/[<&]/g, '')}</text>`;
    if (!cap && !vest)
      return `${ap}<rect width="100" height="100" fill="${sf}"/><circle cx="50" cy="50" r="37" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>${emoji(50, 52, 50, INK)}</svg>`;
    const h = CHIOMA[col] || (col && col[0] === '#' ? col : CHIOMA.castano),
      V = vs ? vs.split('+') : [],
      ha = x => V.includes(x),
      scura = ['scura', 'nera'].includes(pelle),
      [dietro, davanti] = (FORME[cap] || FORME.corti)(h),
      H = TESTE[testa],
      [sotto, sopra] = (VESTITI[vest] || VESTITI.maglietta)(k, s),
      taglia = x => (H?.[0] && x ? `<svg x="0" y="36" width="100" height="64" viewBox="0 36 100 64">${x}</svg>` : x),
      punta = ha('orecchie-punta'),
      bocca = barba === 'corta' || barba === 'lunga';
    // ogni pezzo pieno prende il contorno blu notte da qui; ombre e riflessi, che sono velati, no
    const figura =
      `${vest === 'mantello' ? sotto : ''}${taglia(dietro)}${vest === 'mantello' ? '' : sotto}<path d="M41 72H59V84A9 7 0 0 1 41 84Z" fill="${s}"/><path d="M41 78Q50 86 59 78V82Q50 89 41 82Z" fill="#00000022"/>${sopra}${
        punta ? p('M30 50L15 41L28 64ZM70 50L85 41L72 64Z', s) : c(28, 56, 5, s) + c(72, 56, 5, s)
      }<rect x="28" y="24" width="44" height="57" rx="22" fill="${s}"/>${barba ? (BAFFI[barba] || BAFFI.corta)(h) : ''}${taglia(davanti)}${viso(V, cap === 'calvo' ? '#54382a' : h, scura, occ, s)}${
        bocca ? l('M43.5 68Q50 72.5 56.5 68', chiaro(h) ? '#8a3a36' : '#f1b5ac', 2.4) : ''
      }${ha('maschera-occhi') ? `<path fill-rule="evenodd" d="M27 47Q50 41 73 47V60Q62 65 50 58Q38 65 27 60ZM36 54A5 4 0 1 0 46 54A5 4 0 1 0 36 54ZM54 54A5 4 0 1 0 64 54A5 4 0 1 0 54 54Z" fill="#1c1c22"/>` : ''}${
        ha('maschera-intera')
          ? `<rect x="26" y="22" width="48" height="60" rx="23" fill="${k}"/>` +
            p('M33 50Q42 47 47 56Q38 62 33 50ZM67 50Q58 47 53 56Q62 62 67 50Z', '#fff')
          : ''
      }${
        occ === 'sole'
          ? lenti(5, 'fill="#1d1545" stroke="#1d1545" stroke-width="2"')
          : occ === 'tondi'
            ? lenti(6.2, 'fill="#ffffff2e" stroke="#1d1545" stroke-width="2"')
            : occ
              ? lenti(2.4, 'fill="#ffffff2e" stroke="#1d1545" stroke-width="2.6"')
              : ''
      }${H ? H[1](k) : ''}${ha('corna') ? p('M34 28C24 26 20 16 23 7C27 15 34 18 41 22ZM66 28C76 26 80 16 77 7C73 15 66 18 59 22Z', '#e9dfc8') : ''}${
        ha('orecchie-gatto')
          ? p('M29 33L27 10L44 22ZM71 33L73 10L56 22Z', cap === 'calvo' ? (V.includes('maschera-intera') ? k : s) : h)
          : ''
      }`.replace(/fill="#[0-9a-f]{8}"/g, '$& stroke="none"');
    return `${ap}<rect width="100" height="100" fill="${sf}"/><g stroke="${INK}" stroke-width="3" stroke-linejoin="round">${figura}</g>${
      segno ? `<circle cx="83" cy="83" r="14" fill="#fffaf0" stroke="${INK}" stroke-width="2.6"/>${emoji(83, 84, 17)}` : ''
    }</svg>`;
  };
  return { svg, FORME, TESTE, VESTITI, BAFFI };
})();
