// Avatar disegnati a pezzi, uguali su TV e telefoni. Un avatar è un elenco di 8 numeri, uno per voce di PARTI.
const Avatar = (() => {
  const PELLE = ['#ffe0c7', '#f7c9a3', '#e8ac7c', '#c98a58', '#9a623a', '#6b4226'];
  const CHIOME = ['#2b211e', '#54382a', '#8a5a34', '#c08a45', '#e9c46f', '#b8452a', '#9a9aa2', '#e56aa6'];
  const SFONDI = ['#e8483f', '#d96b00', '#b8860b', '#2f9e4f', '#0f8f8c', '#0a7fd6', '#5856d6', '#a03fc4', '#d13a78', '#7a6a58'];
  const MAGLIE = ['#fff4e6', '#22324a', '#7a1620', '#fbe3a1', '#f4f4f6', '#ffd166', '#f6c1d0', '#ffe08a', '#23364f', '#e9d9c0'];
  const PARTI = [
    ['Viso', 8],
    ['Capelli', 12],
    ['Colore', 8],
    ['Pelle', 6],
    ['Barba', 5],
    ['Occhiali', 5],
    ['Cappello', 8],
    ['Sfondo', 10],
  ];
  const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
    c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const l = (d, s, w = 2.6) =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const CAP = 'M27 53C22 31 34 19 50 19S78 31 73 53C72 45 69 40 64 37C55 40 42 40 36 37C31 40 28 45 27 53Z';
  // dietro la testa, davanti alla testa
  const CAPELLI = [
    () => ['', ''],
    h => ['', p('M28 46C27 29 37 23 50 23S73 29 72 46C67 37 60 34 50 34S33 37 28 46Z', h, 'opacity=".55"')],
    h => ['', p(CAP, h)],
    h => ['', p('M27 51C20 32 31 15 52 14C71 12 80 29 73 51C72 44 70 40 67 37C56 40 46 38 40 31C38 38 30 42 27 51Z', h)],
    h => [
      '',
      [
        [29, 41, 7],
        [31, 31, 8],
        [39, 23, 8.5],
        [50, 20, 9],
        [61, 23, 8.5],
        [69, 31, 8],
        [71, 41, 7],
        [42, 32, 7],
        [55, 31, 7.5],
      ]
        .map(a => c(...a, h))
        .join(''),
    ],
    h => [
      c(50, 41, 33, h) + c(24, 52, 13, h) + c(76, 52, 13, h),
      p('M28 48C26 30 37 21 50 21S74 30 72 48C65 39 58 37 50 37S35 39 28 48Z', h),
    ],
    h => [
      p('M22 47C20 28 34 17 50 17S80 28 78 47L79 72C79 78 72 78 71 73H29C28 78 21 78 21 72Z', h),
      p('M28 47C27 30 38 22 50 22S73 30 72 47C64 43 58 42 50 42S36 43 28 47Z', h),
    ],
    h => [
      p('M23 48C21 28 34 17 50 17S79 28 77 48L80 94H20Z', h),
      p('M50 20C34 20 26 32 27 55C32 49 45 43 50 28C55 43 68 49 73 55C74 32 66 20 50 20Z', h),
    ],
    h => [
      p(
        'M23 45C20 27 34 16 50 16S80 27 77 45C76 53 85 57 80 66C77 72 86 76 80 86C76 93 66 90 66 90H34S24 93 20 86C14 76 23 72 20 66C15 57 24 53 23 45Z',
        h,
      ),
      p('M27 54C22 32 34 19 50 19S78 32 73 54C71 43 60 41 55 29C52 40 32 40 27 54Z', h),
    ],
    h => [c(50, 13, 10, h), p('M27 52C24 31 35 20 50 20S76 31 73 52C70 40 62 33 50 33S30 40 27 52Z', h)],
    h => [p('M66 27C84 22 92 38 88 54C86 65 90 72 83 80C74 76 78 62 76 52Z', h), p(CAP, h)],
    h => [
      '',
      p('M28 46C27 30 37 24 50 24S73 30 72 46C67 38 60 35 50 35S33 38 28 46Z', h, 'opacity=".35"') +
        p('M41 38C36 24 41 9 50 5C59 9 64 24 59 38C54 35 46 35 41 38Z', h),
    ],
  ];
  const cuore = x => p(`M${x} 59C${x - 8} 53 ${x - 4} 47 ${x} 51C${x + 4} 47 ${x + 8} 53 ${x} 59Z`, '#e3262e');
  // occhi e sopracciglia, bocca (b = colore della bocca chiusa)
  const O = '#2a1c18',
    occhi = (r = 2.9) => c(41, 54, r, O) + c(59, 54, r, O),
    ciglia = (h, a = 47, b = 47) => l(`M37 ${a}Q41 ${a - 2.6} 45 ${a}`, h, 2.2) + l(`M55 ${b}Q59 ${b - 2.6} 63 ${b}`, h, 2.2);
  const VISI = [
    (h, b) => occhi() + ciglia(h) + l('M42 66Q50 73 58 66', b),
    h =>
      l('M37 55Q41 50.5 45 55', O) +
      l('M55 55Q59 50.5 63 55', O) +
      p('M39.5 64H60.5Q60 76.5 50 76.5T39.5 64Z', '#7a1f2b') +
      p('M42 64H58V67Q50 68.6 42 67Z', '#fff') +
      p('M44 74Q50 69.5 56 74Q53.5 76.5 50 76.5T44 74Z', '#ef7d86'),
    (h, b) => c(41, 54, 2.9, O) + l('M55 54.5Q59 51 63 54.5', O) + ciglia(h, 46, 48) + l('M42 67Q52 72 59 64', b),
    (h, b) => occhi() + l('M37 48.5L45 47', h, 2.2) + l('M55 44.5Q59 41.5 63 44.5', h, 2.2) + l('M44 68Q53 69.5 59 64.5', b),
    h =>
      c(41, 54, 4.6, '#fff') +
      c(59, 54, 4.6, '#fff') +
      occhi(2.4) +
      ciglia(h, 43.5, 43.5) +
      '<ellipse cx="50" cy="69" rx="4.2" ry="5.4" fill="#7a1f2b"/>',
    (h, b) => occhi() + ciglia(h) + p('M47 68H57V73.5A5 5 0 0 1 47 73.5Z', '#ef7d86') + l('M41 66Q50 71 59 66', b),
    (h, b) => cuore(41) + cuore(59) + ciglia(h, 45, 45) + l('M42 66Q50 74 58 66', b),
    (h, b) => occhi(2.7) + l('M37 51.6H45', O, 2.4) + l('M55 51.6H63', O, 2.4) + l('M43 68H57', b),
  ];
  const BARBE = [
    () => '',
    h => p('M50 62.5C46 59.5 40 61.5 37 66.5C42 67.5 47 67 50 64.8C53 67 58 67.5 63 66.5C60 61.5 54 59.5 50 62.5Z', h),
    h => p('M44 73Q50 70.5 56 73L55 80Q50 85 45 80Z', h),
    h => p('M28 55C28 74 37 81 50 81S72 74 72 55C69 62 65 61.5 60 60.5C54 59.5 46 59.5 40 60.5C35 61.5 31 62 28 55Z', h),
    h => p('M28 55C26 76 35 96 50 96S74 76 72 55C69 62 65 61.5 60 60.5C54 59.5 46 59.5 40 60.5C35 61.5 31 62 28 55Z', h),
  ];
  const lenti = (f, s) =>
    `<rect x="32.5" y="47.5" width="15" height="12.5" rx="${f}" ${s}/><rect x="52.5" y="47.5" width="15" height="12.5" rx="${f}" ${s}/>` +
    l('M47.5 52.5Q50 51 52.5 52.5', '#1d1d22', 2) +
    l('M32.5 52L28 50.5M67.5 52L72 50.5', '#1d1d22', 2);
  const OCCHIALI = [
    () => '',
    () => lenti(6.2, 'fill="#ffffff2e" stroke="#1d1d22" stroke-width="2"'),
    () => lenti(2.4, 'fill="#ffffff2e" stroke="#1d1d22" stroke-width="2.6"'),
    () => lenti(5, 'fill="#1d1d22" stroke="#1d1d22" stroke-width="2"') + l('M36 51L40 50M56 51L60 50', '#ffffff66', 1.8),
    () => c(27, 63, 2.8, '#ffd24a') + c(73, 63, 2.8, '#ffd24a'),
  ];
  const fascia = f => `<rect x="23" y="30" width="54" height="11" rx="5.5" fill="${f}"/>`;
  // copre = i capelli spuntano solo sotto il cappello
  const CAPPELLI = [
    null,
    [
      1,
      () =>
        p('M27 33C30 13 48 3 63 10C77 15 86 30 86 46L78 47C78 41 75 36 72 33Z', '#d8232f') +
        fascia('#fff') +
        c(82.5, 49, 6.4, '#fff'),
    ],
    [
      0,
      () =>
        l('M37 25C33 18 32 12 27 7M33.5 16L25 17M63 25C67 18 68 12 73 7M66.5 16L75 17', '#8a5a34', 4) +
        l('M30 31Q50 21 70 31', '#d8232f', 4),
    ],
    [
      1,
      () =>
        p('M26 36C24 17 37 9 50 9S76 17 74 36Z', '#2f6fdb') +
        l('M38 33V16M50 33V11M62 33V16', '#5b92ea', 3) +
        fascia('#ffb84d') +
        c(50, 8, 6, '#ffb84d'),
    ],
    [
      1,
      () =>
        p('M26 35C28 20 40 12 60 3C62 14 73 22 74 35Z', '#1c7a3b') +
        p('M23 34L31 44L40 34L50 44L60 34L69 44L77 34Q50 27 23 34Z', '#e8483f') +
        c(60, 5, 4.4, '#ffd24a'),
    ],
    [
      0,
      () =>
        p('M31 31L28 12L40 21L50 8L60 21L72 12L69 31Z', '#ffc93c') +
        c(50, 25, 2.6, '#e3262e') +
        c(39, 26.5, 2, '#2f6fdb') +
        c(61, 26.5, 2, '#2f6fdb'),
    ],
    [
      1,
      () =>
        p('M27 37C25 20 36 13 50 13S75 20 73 37Z', '#22324a') +
        p('M50 33H76C88 34 92 38 92 42C80 38 64 38 50 40Z', '#e8483f') +
        c(50, 13, 2.6, '#e8483f'),
    ],
    [
      0,
      () =>
        p('M50 23C41 13 30 13 31 23C31 32 42 32 50 25C58 32 69 32 69 23C70 13 59 13 50 23Z', '#e3262e') + c(50, 24, 4, '#a3141d'),
    ],
  ];
  const ok = a =>
    Array.isArray(a) && a.length === PARTI.length && a.every((v, i) => Number.isInteger(v) && v >= 0 && v < PARTI[i][1]);
  const caso = () => {
    const r = n => Math.floor(Math.random() * n),
      a = PARTI.map(x => r(x[1]));
    if (r(5)) a[2] = r(6);
    if (r(3)) a[4] = 0;
    if (r(3)) a[5] = 0;
    if (r(2)) a[6] = 0;
    return a;
  };
  const svg = a => {
    const [viso, cap, col, pelle, barba, occ, cappello, sf] = a,
      s = PELLE[pelle],
      h = CHIOME[col],
      [dietro, davanti] = CAPELLI[cap](h),
      H = CAPPELLI[cappello],
      scuro = barba > 2 && col < 3 ? '#f1b5ac' : pelle > 3 ? '#3a1712' : '#8a3a36';
    const taglia = x => (H?.[0] && x ? `<svg x="0" y="35" width="100" height="65" viewBox="0 35 100 65">${x}</svg>` : x);
    return `<svg class="vis" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${SFONDI[sf]}"/>${taglia(dietro)}<ellipse cx="50" cy="110" rx="37" ry="25" fill="${MAGLIE[sf]}"/><path d="M41 72H59V86A9 7 0 0 1 41 86Z" fill="${s}"/><path d="M41 78Q50 86 59 78V82Q50 89 41 82Z" fill="#00000022"/>${c(28, 56, 5, s)}${c(72, 56, 5, s)}<rect x="28" y="24" width="44" height="57" rx="22" fill="${s}"/>${BARBE[barba](h)}${taglia(davanti)}${l('M50 57.5Q47.8 62 50.8 62', '#0000002e', 2)}${VISI[viso](pelle > 3 && col < 3 ? '#1d0f0a' : cap ? h : '#54382a', scuro)}${OCCHIALI[occ]()}${H ? H[1]() : ''}</svg>`;
  };
  return { PARTI, SFONDI, ok, caso, svg, pezzi: { p, c, l, CAP, CAPELLI, BARBE, CAPPELLI, lenti } };
})();
