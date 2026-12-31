// I passeggeri di Binario morto: disegni nostri, composti a pezzi da una riga di parole. Su TV e telefoni.
// «corto/nero baffi/nero giacca/blu telefono»: capelli, barba, cappello, vestito e che cosa ha in mano, con il colore dopo la barra.
// In piedi con i piedi in (0,0), 240 di larghezza e 330 di altezza. Stesso contorno e stessi colori pieni degli altri disegni.
const Passeggeri = (() => {
  const I = '#1d1545',
    C = {
      nero: '#3a3152',
      castano: '#8a4a22',
      biondo: '#ffd35c',
      rosso: '#e2452f',
      grigio: '#aaa7ba',
      bianco: '#fffaf0',
      blu: '#2a6df0',
      azzurro: '#7cc8ff',
      verde: '#3aa64c',
      giallo: '#ffc51f',
      viola: '#8d4fe0',
      rosa: '#ff8db4',
      arancio: '#ff8a1c',
      marrone: '#a8693a',
      leopardo: '#e5b04e',
    },
    PELLE = ['#ffd9b8', '#f5bd92', '#d99565', '#a9683f', '#ffe3cc'];
  const forma = (d, f, w = 9) =>
      `<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
    piena = (d, f) => `<path d="${d}" fill="${f}"/>`,
    riga = (d, w = 7, c = I) =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    ov = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`,
    tubo = (d, f, w = 22) => riga(d, w + 16) + riga(d, w, f),
    rett = (x, y, w, h, r = 6) =>
      `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}z`;

  // un occhio a spicchio, con la palpebra: chiuso da 0 (sveglio) a 1
  const occhio = (x, y, r, pelle, chiuso, storto = 0) => {
    const h = -r + 2 * r * chiuso,
      l = Math.sqrt(Math.max(0, r * r - h * h));
    return (
      forma(ov(x, y, r), '#fff', 6) +
      piena(ov(x + 2, y + r * 0.2, r * 0.52), I) +
      piena(`M${x + 2} ${y + r * 0.2}L${x + r} ${y - r * 0.5}L${x + r * 0.35} ${y - r * 0.75}z`, '#fff') +
      (chiuso
        ? `<g transform="rotate(${storto} ${x} ${y})">${forma(`M${x - l} ${y + h}A${r} ${r} 0 ${h > 0 ? 1 : 0} 1 ${x + l} ${y + h}z`, pelle, 6)}</g>`
        : '')
    );
  };
  const BOCCHE = {
    buona: riga('M-20 -196Q2 -178 24 -198', 7),
    ghigno: riga('M-18 -190Q8 -182 28 -204M22 -210Q32 -206 32 -198', 7),
    aperta: forma('M-18 -200Q4 -192 26 -200Q22 -174 4 -174Q-14 -174 -18 -200z', '#7d1230', 6),
    piatta: riga('M-16 -190Q4 -196 22 -190', 7),
    ansia: riga('M-20 -190l10 -7l10 7l10 -7l10 7', 6),
  };

  // DIETRO la testa e DAVANTI: i capelli
  const CAPELLI = {
    calvo: c => [riga('M34 -276Q42 -268 44 -258', 7, '#fff'), ''],
    corto: c => [forma('M-66 -232Q-74 -304 0 -306Q74 -304 66 -232Q56 -262 40 -268Q0 -256 -40 -268Q-56 -262 -66 -232z', c), ''],
    ciuffo: c => [
      forma('M-66 -234Q-74 -286 -40 -296Q-30 -332 34 -322Q86 -310 66 -234Q58 -264 44 -266Q4 -264 -26 -282Q-48 -262 -66 -234z', c),
      '',
    ],
    spettinato: c => [
      forma(
        'M-66 -230L-88 -262L-68 -268L-80 -304L-46 -294L-36 -326L-8 -302L18 -330L30 -300L68 -312L62 -276L88 -266L66 -230Q56 -262 38 -266Q0 -254 -40 -266Q-56 -258 -66 -230z',
        c,
      ),
      '',
    ],
    riporto: c => [
      forma('M-66 -214Q-84 -222 -72 -258Q-62 -262 -58 -246z', c, 8) +
        forma('M66 -214Q84 -222 72 -258Q62 -262 58 -246z', c, 8) +
        riga('M-54 -276Q0 -312 50 -272M-46 -266Q2 -296 54 -262', 6, c),
      '',
    ],
    ricci: c => [
      [
        [-58, -250],
        [-52, -284],
        [-22, -306],
        [14, -308],
        [46, -290],
        [60, -256],
      ]
        .map(([x, y]) => forma(ov(x, y, 24), c, 8))
        .join('') + piena('M-52 -262Q-50 -292 0 -300Q50 -292 52 -262Q0 -284 -52 -262z', c),
      '',
    ],
    lungo: c => [
      forma('M-66 -226Q-72 -306 0 -308Q72 -306 66 -226Q60 -258 26 -276Q-20 -252 -52 -254z', c),
      forma(
        'M-70 -240Q-78 -312 0 -314Q78 -312 70 -240Q74 -170 92 -132Q62 -118 40 -134L-40 -134Q-62 -118 -92 -132Q-74 -170 -70 -240z',
        c,
      ),
    ],
    caschetto: c => [
      forma('M-66 -240Q-72 -306 0 -308Q72 -306 66 -240Q0 -262 -66 -240z', c),
      forma('M-74 -240Q-80 -314 0 -314Q80 -314 74 -240L80 -176Q50 -164 40 -176L-40 -176Q-50 -164 -80 -176z', c),
    ],
    coda: c => [
      forma('M-66 -234Q-72 -304 0 -306Q72 -304 66 -234Q52 -274 0 -276Q-52 -274 -66 -234z', c),
      forma('M44 -286Q118 -306 112 -226Q110 -176 84 -164Q90 -214 58 -248z', c),
    ],
    crocchia: c => [
      forma('M-66 -232Q-72 -302 0 -304Q72 -302 66 -232Q46 -274 0 -274Q-46 -274 -66 -232z', c),
      forma(ov(0, -318, 30, 26), c),
    ],
    rasta: c => [
      forma('M-66 -234Q-72 -304 0 -306Q72 -304 66 -234Q40 -270 0 -270Q-40 -270 -66 -234z', c),
      [-78, -62, 62, 78].map(x => tubo(`M${x * 0.8} -262Q${x * 1.1} -210 ${x} -150`, c, 12)).join(''),
    ],
    parrucca: c => [
      [
        [-60, -262],
        [-40, -300],
        [0, -314],
        [40, -300],
        [60, -262],
      ]
        .map(([x, y]) => forma(ov(x, y, 28), c, 8))
        .join('') + piena('M-56 -270Q-40 -304 0 -310Q40 -304 56 -270Q0 -284 -56 -270z', c),
      [-80, 80].map(x => [-226, -190, -156].map(y => forma(ov(x, y, 24), c, 8)).join('')).join(''),
    ],
    scienziato: c => [
      forma(
        'M-62 -236L-112 -244L-82 -266L-108 -300L-66 -290L-50 -328L-30 -290zM62 -236L112 -244L82 -266L108 -300L66 -290L50 -328L30 -290z',
        c,
      ),
      '',
    ],
    vampiro: c => [forma('M-66 -226Q-76 -306 0 -308Q76 -306 66 -226Q58 -262 34 -272L2 -244L-34 -272Q-58 -262 -66 -226z', c), ''],
  };
  const PELO = {
    barba: c => forma('M-64 -222Q-58 -152 0 -146Q58 -152 64 -222Q48 -206 30 -208Q2 -220 -26 -208Q-48 -206 -64 -222z', c, 8),
    baffi: c => forma('M2 -206Q-22 -222 -42 -196Q-18 -190 2 -200Q22 -190 46 -196Q26 -222 2 -206z', c, 6),
    pizzetto: c => forma('M-14 -176Q2 -184 18 -176Q16 -146 2 -140Q-12 -146 -14 -176z', c, 6),
    basette: c => forma('M-66 -250L-48 -246L-50 -186L-62 -200zM66 -250L48 -246L50 -186L62 -200z', c, 6),
  };
  const CAPPELLI = {
    cuoco: c =>
      forma(
        'M-50 -274L-56 -318Q-92 -330 -72 -362Q-52 -384 -28 -368Q0 -394 28 -368Q56 -384 74 -360Q90 -328 56 -318L50 -274Q0 -262 -50 -274z',
        c,
      ) + riga('M-48 -292Q0 -282 48 -292', 6),
    casco: c =>
      forma('M-74 -234Q-84 -324 0 -326Q84 -324 74 -234L46 -238Q40 -274 0 -274Q-40 -274 -46 -238z', c) +
      piena('M-12 -322h24v44h-24z', '#fffaf0'),
    casco2: c =>
      forma('M-76 -260Q-76 -330 0 -330Q76 -330 76 -260z', '#ffc51f') +
      riga('M-30 -320Q-34 -290 -32 -264M30 -320Q34 -290 32 -264', 6),
    cappellino: c =>
      forma('M-66 -260Q-66 -322 0 -322Q66 -322 66 -260z', c) + forma('M10 -272Q92 -280 112 -254Q70 -242 6 -254z', c),
    cilindro: c =>
      forma('M-46 -276L-52 -372Q0 -384 52 -372L46 -276z', c) +
      piena('M-46 -304Q0 -294 46 -304L46 -284Q0 -274 -46 -284z', '#e2452f') +
      forma('M-88 -276Q0 -300 88 -276Q84 -258 0 -262Q-84 -258 -88 -276z', c),
    paglia: c =>
      forma('M-50 -276Q-52 -336 0 -336Q52 -336 50 -276z', c) +
      piena('M-48 -298Q0 -288 48 -298L50 -280Q0 -270 -50 -280z', '#e2452f') +
      forma('M-104 -270Q0 -304 104 -270Q80 -246 0 -262Q-80 -246 -104 -270z', c),
    laurea: c =>
      forma('M-52 -290L-50 -262Q0 -248 50 -262L52 -290z', c) +
      forma('M0 -346L104 -308L0 -274L-104 -308z', c) +
      riga('M0 -310L78 -296L80 -250', 6, '#ffc51f') +
      forma(ov(80, -244, 8, 12), '#ffc51f', 5),
    corona: c =>
      forma('M-56 -268L-66 -334L-30 -306L0 -344L30 -306L66 -334L56 -268Q0 -256 -56 -268z', c) +
      piena(ov(0, -286, 8), '#e2452f') +
      piena(ov(-32, -284, 6), '#2a6df0') +
      piena(ov(32, -284, 6), '#2a6df0'),
    aureola: () =>
      `<path d="${ov(0, -338, 52, 14)}" fill="none" stroke="${I}" stroke-width="22"/><path d="${ov(0, -338, 52, 14)}" fill="none" stroke="#ffc51f" stroke-width="10"/>`,
    corna: c => forma('M-48 -280Q-84 -298 -74 -346Q-50 -324 -24 -302zM48 -280Q84 -298 74 -346Q50 -324 24 -302z', c),
    strega: c =>
      forma('M-46 -272L-6 -388L46 -372L30 -340L48 -272z', c) +
      piena('M-44 -296Q0 -284 40 -298L46 -278Q0 -266 -46 -278z', '#ff8a1c') +
      forma('M-104 -262Q0 -298 104 -262Q70 -246 0 -256Q-70 -246 -104 -262z', c),
    vigile: () =>
      forma('M-58 -268Q-74 -318 0 -334Q74 -318 58 -268z', '#fffaf0') +
      forma('M-60 -278Q0 -264 60 -278L58 -254Q0 -236 -58 -254z', '#2c3a8c') +
      piena(ov(0, -300, 10), '#ffc51f'),
    militare: c =>
      forma('M-64 -284Q-92 -326 0 -336Q92 -326 64 -284z', c) +
      forma('M-60 -290Q0 -274 60 -290L62 -262Q0 -240 -62 -262z', C.nero) +
      piena('M0 -326l6 13l14 1l-11 9l4 14l-13 -8l-13 8l4 -14l-11 -9l14 -1z', '#ffc51f'),
    fascia: c => forma('M-68 -270Q0 -292 68 -270L68 -248Q0 -268 -68 -248z', c, 7),
    bandana: c =>
      forma('M-68 -256Q-66 -318 0 -318Q66 -318 68 -256Q0 -280 -68 -256z', c) + forma('M62 -266L100 -286L96 -240z', c, 7),
    cuffie: c =>
      riga('M-68 -236Q-72 -318 0 -318Q72 -318 68 -236', 20) +
      riga('M-68 -236Q-72 -318 0 -318Q72 -318 68 -236', 7, '#ffc51f') +
      forma(rett(-86, -256, 26, 48, 11), C.rosso) +
      forma(rett(60, -256, 26, 48, 11), C.rosso),
    osso: () =>
      `<g transform="rotate(-12 0 -304)">${forma('M-40 -312Q-64 -336 -66 -312Q-84 -302 -64 -294Q-60 -272 -40 -296L40 -296Q60 -272 64 -294Q84 -302 66 -312Q64 -336 40 -312z', '#fffaf0', 7)}</g>`,
    gladiatore: c =>
      forma('M-18 -300Q-30 -372 60 -362Q40 -330 24 -296z', c) +
      forma('M-74 -200Q-88 -318 0 -318Q88 -318 74 -200L52 -204L48 -262Q0 -276 -48 -262L-52 -204z', C.leopardo),
  };
  // quelli che cambiano la forma della testa: stanno sopra tutto
  const COPRE = {
    velo: () => [
      '',
      forma('M-60 -292Q0 -344 60 -292Q112 -190 108 -70Q0 -40 -108 -70Q-112 -190 -60 -292z', '#fffaf0') + '',
      forma('M-58 -270Q0 -312 58 -270Q30 -284 0 -284Q-30 -284 -58 -270z', '#fffaf0', 7) +
        [-30, 0, 30].map(x => piena(ov(x, -290 + Math.abs(x) / 6, 9), '#ff8db4')).join(''),
    ],
    suora: () => [
      '',
      forma('M-74 -236Q-80 -326 0 -326Q80 -326 74 -236Q84 -150 104 -96Q0 -70 -104 -96Q-84 -150 -74 -236z', C.nero),
      forma('M-68 -224Q-78 -308 0 -308Q78 -308 68 -224Q60 -276 0 -276Q-60 -276 -68 -224z', '#fffaf0', 7),
    ],
    cappuccio: c => [
      '',
      forma('M-82 -224Q-92 -330 0 -334Q92 -330 82 -224Q76 -160 50 -146L-50 -146Q-76 -160 -82 -224z', c),
      forma('M-72 -214Q-82 -316 0 -318Q82 -316 72 -214Q70 -272 0 -274Q-70 -272 -72 -214z', c, 7),
    ],
    passamontagna: c => [
      1,
      '',
      forma(
        'M-70 -226Q-74 -308 0 -308Q74 -308 70 -226Q64 -150 0 -148Q-64 -150 -70 -226zM-52 -250Q-54 -218 0 -220Q54 -218 52 -250Q0 -266 -52 -250z',
        C.nero,
      ) + forma(ov(2, -188, 20, 9), '#f5bd92', 5),
    ],
    astronauta: () => [
      '',
      forma(ov(0, -234, 96), '#dfe8ff'),
      `<path d="${ov(0, -234, 92)}" fill="#7cc8ff" fill-opacity=".22" stroke="${I}" stroke-width="7"/>` +
        riga('M-64 -276Q-46 -306 -16 -312', 10, '#fff'),
    ],
  };
  const VISO = {
    tondi: () => riga(`${ov(-24, -230, 26)}${ov(28, -230, 26)}M2 -230h2`, 6),
    sole: () =>
      forma(
        'M-54 -246Q-26 -252 -2 -244L6 -244Q30 -252 60 -246Q58 -210 32 -210Q12 -210 6 -232L-2 -232Q-8 -210 -28 -210Q-52 -210 -54 -246z',
        I,
        6,
      ) + riga('M-42 -238l14 -2M18 -238l14 -2', 5, '#fff'),
    sudato: () =>
      forma('M56 -292Q74 -266 60 -258Q44 -262 56 -292z', '#7cc8ff', 5) +
      forma('M-70 -278Q-54 -252 -68 -246Q-84 -250 -70 -278z', '#7cc8ff', 5),
    trucco: () =>
      riga('M-50 -262L-60 -274M-36 -268L-40 -282M48 -264L60 -276M34 -268L38 -282', 5) +
      piena(ov(-42, -200, 11, 8), '#ff8db4') +
      piena(ov(46, -200, 11, 8), '#ff8db4'),
    cerotto: () => `<g transform="rotate(-24 -36 -268)">${forma(rett(-58, -278, 44, 18, 8), '#ffe9c2', 5)}</g>`,
    mascherina: () =>
      forma('M-50 -212Q0 -230 54 -212L48 -172Q2 -152 -44 -172z', '#7cc8ff', 7) +
      riga('M-32 -196Q2 -204 36 -196M-32 -182Q2 -190 34 -182', 4),
    diavolo: () => '',
    stanco: () => riga('M-40 -204Q-24 -196 -10 -204M16 -204Q30 -196 44 -204', 4),
  };
  // il busto, da -150 (spalle) a -52 (bacino). m: colore delle maniche, o la pelle
  const BUSTO = 'M-34 -154Q0 -140 34 -154Q62 -148 62 -110L56 -50Q0 -36 -56 -50L-62 -110Q-62 -148 -34 -154z',
    bottoni = riga('M2 -118v.1M2 -94v.1M2 -70v.1', 8);
  const VESTITI = {
    maglia: c => [forma(BUSTO, c) + riga('M-28 -150Q0 -132 28 -150', 6), c],
    polo: c => [forma(BUSTO, c) + forma('M-32 -156L0 -134L32 -156L30 -136L0 -116L-30 -136z', c, 6) + riga('M0 -112v.1', 7), c],
    camicia: (c, n) => [
      forma(BUSTO, c) +
        (n === 'leopardo'
          ? [
              [-36, -116],
              [-40, -76],
              [30, -124],
              [38, -88],
              [24, -64],
              [-18, -94],
            ]
              .map(([x, y]) => riga(`${ov(x, y, 7, 5)}`, 5, '#6b3a16'))
              .join('')
          : '') +
        forma('M-32 -156L0 -130L32 -156L36 -134L8 -114L0 -130L-8 -114L-36 -134z', c, 6) +
        bottoni,
      c,
    ],
    giacca: c => [
      forma(BUSTO, c) +
        forma('M-26 -152L0 -84L26 -152Q0 -140 -26 -152z', '#fffaf0', 6) +
        forma('M-7 -140L7 -140L10 -104L0 -90L-10 -104z', c === C.rosso ? C.nero : C.rosso, 5) +
        riga('M0 -84L0 -46', 6),
      c,
    ],
    gilet: c => [
      forma(BUSTO, '#fffaf0') +
        forma('M-32 -154L0 -96L32 -154Q48 -152 50 -140L52 -46Q0 -36 -52 -46L-50 -140Q-48 -152 -32 -154z', c, 7) +
        riga('M0 -84v.1M0 -64v.1', 8),
      '#fffaf0',
    ],
    felpa: c => [
      forma(BUSTO, c) +
        riga('M-40 -150Q0 -118 40 -150', 12) +
        riga('M-40 -150Q0 -118 40 -150', 4, c) +
        riga('M-12 -128v24M12 -128v24', 5, '#fffaf0') +
        riga('M-30 -48L-24 -76L24 -76L30 -48', 6),
      c,
    ],
    canotta: (c, n, p) => [
      forma(BUSTO, p) +
        forma(
          'M-40 -154L-28 -154Q-26 -112 0 -112Q26 -112 28 -154L40 -154Q38 -118 60 -108L56 -50Q0 -36 -56 -50L-60 -108Q-38 -118 -40 -154z',
          c,
          7,
        ),
      p,
    ],
    camice: c => [
      forma(BUSTO, '#fffaf0') +
        piena('M-24 -148L0 -92L24 -148Q0 -136 -24 -148z', c === C.bianco ? '#7cc8ff' : c) +
        riga('M-28 -152L0 -90L28 -152M0 -90V-44', 6) +
        riga('M20 -86h22v16h-22z', 5),
      '#fffaf0',
    ],
    grembiule: c => [
      forma(BUSTO, '#7cc8ff') +
        forma('M-26 -130L26 -130L32 -96L46 -90L42 -44Q0 -34 -42 -44L-46 -90L-32 -96z', c, 7) +
        riga('M-26 -130L-34 -154M26 -130L34 -154M-18 -72h36', 6),
      '#7cc8ff',
    ],
    pigiama: c => [
      forma(BUSTO, c) + riga('M-40 -140L-38 -52M-20 -136L-20 -46M20 -136L20 -46M40 -140L38 -52', 5, '#fffaf0') + bottoni,
      c,
    ],
    salopette: c => [
      forma(BUSTO, '#fffaf0') +
        forma('M-30 -118L30 -118L32 -90L56 -86L56 -50Q0 -36 -56 -50L-56 -86L-32 -90z', c, 7) +
        riga('M-28 -116L-36 -152M28 -116L36 -152', 10, c) +
        riga('M-16 -100h32v20h-32z', 5),
      '#fffaf0',
    ],
    prete: c => [
      forma(BUSTO, C.nero) +
        forma('M-30 -156Q0 -142 30 -156L30 -140Q0 -124 -30 -140z', C.nero, 6) +
        piena('M-9 -146h18v13h-18z', '#fffaf0') +
        riga('M0 -112v40M-13 -98h26', 7, '#ffc51f'),
      C.nero,
    ],
    righe: () => [
      forma(BUSTO, '#fffaf0') +
        [-128, -100, -72].map(y => riga(`M-54 ${y}Q0 ${y + 14} 54 ${y}`, 12, C.nero)).join('') +
        riga(BUSTO, 9),
      '#fffaf0',
    ],
    vestito: c => [
      forma(
        'M-32 -154Q0 -138 32 -154Q56 -146 48 -110L42 -96Q72 -58 82 -28Q0 -8 -82 -28Q-72 -58 -42 -96L-48 -110Q-56 -146 -32 -154z',
        c,
      ) + riga('M-42 -96Q0 -84 42 -96', 6),
      c,
    ],
    costume: (c, n, p) => [
      forma(BUSTO, p) +
        forma('M-46 -128Q0 -108 46 -128L50 -92Q78 -56 80 -36Q0 -18 -80 -36Q-78 -56 -50 -92z', c, 7) +
        riga('M-70 -150Q-40 -120 0 -124Q40 -120 70 -150', 26) +
        riga('M-70 -150Q-40 -120 0 -124Q40 -120 70 -150', 14, c === C.nero ? C.rosso : '#fffaf0'),
      p,
    ],
    accappatoio: (c, n, p) => [
      forma('M-34 -154Q0 -140 34 -154Q62 -148 64 -110L70 -24Q0 -10 -70 -24L-64 -110Q-62 -148 -34 -154z', c) +
        piena('M-22 -148L0 -100L22 -148Q0 -138 -22 -148z', p) +
        riga('M-28 -152L2 -92L28 -152M2 -92L10 -20', 7) +
        forma('M-64 -92Q0 -78 64 -92L64 -74Q0 -60 -64 -74z', '#fffaf0', 6),
      c,
    ],
    tunica: c => [
      forma('M-34 -154Q0 -140 34 -154Q62 -148 62 -110L76 -22Q0 -8 -76 -22L-62 -110Q-62 -148 -34 -154z', c) +
        riga('M-60 -86Q0 -72 60 -86', 9, C.marrone) +
        riga('M-26 -66L-32 -24M4 -62L4 -18M34 -66L42 -26', 5),
      c,
    ],
    mantello: c => [
      forma('M-40 -156L-96 -30Q-60 -16 -40 -28L40 -28Q60 -16 96 -30L40 -156z', c) +
        forma(BUSTO, '#fffaf0', 7) +
        forma('M-6 -150L6 -150L10 -60L0 -48L-10 -60z', C.rosso, 5) +
        forma('M-40 -160L-74 -186L-48 -128L0 -134L48 -128L74 -186L40 -160L0 -146z', c, 7),
      c,
    ],
    cappotto: c => [
      forma('M-36 -154Q0 -140 36 -154Q66 -148 66 -110L72 -26Q0 -12 -72 -26L-66 -110Q-66 -148 -36 -154z', c) +
        riga('M0 -132V-20', 6) +
        riga('M-16 -106v.1M-16 -78v.1M16 -106v.1M16 -78v.1', 10, '#fffaf0') +
        forma('M-44 -160Q0 -128 44 -160L40 -132Q0 -106 -40 -132z', C.marrone, 7),
      c,
    ],
    asciugamano: (c, n, p) => [
      forma(BUSTO, p) +
        riga('M-12 -120q6 6 12 0', 4) +
        forma('M-60 -84Q0 -68 60 -84L68 -26Q0 -10 -68 -26z', c, 8) +
        riga('M26 -76L34 -20', 6),
      p,
    ],
    nudo: (c, n, p) => [
      forma(BUSTO, p) +
        riga('M-10 -104q8 7 16 0', 5) +
        forma(rett(-58, -72, 116, 34, 4), C.nero, 6) +
        `<text x="0" y="-47" text-anchor="middle" font-size="24" font-weight="900" fill="#fffaf0" font-family="sans-serif">OPS</text>`,
      p,
    ],
    foglia: (c, n, p) => [
      forma(BUSTO, p) +
        riga('M-10 -112q8 7 16 0', 5) +
        forma(
          'M0 -88Q14 -84 18 -70Q46 -84 52 -58Q34 -54 40 -36Q18 -36 0 -14Q-18 -36 -40 -36Q-34 -54 -52 -58Q-46 -84 -18 -70Q-14 -84 0 -88z',
          C.verde,
          7,
        ) +
        riga('M0 -72V-26', 5),
      p,
    ],
    lenzuolo: c => [
      forma('M-60 -148Q0 -118 60 -148L82 -22Q40 -2 0 -16Q-40 -2 -82 -22z', c) +
        riga('M-34 -118L-46 -26M8 -112L10 -24M44 -122L54 -28', 5, '#c9c4dc'),
      c,
    ],
    tuta: c => [
      forma(BUSTO, '#fffaf0') +
        forma(rett(-28, -122, 56, 40, 6), C.azzurro, 6) +
        piena(ov(-14, -102, 6), C.rosso) +
        piena(ov(4, -102, 6), C.giallo) +
        riga('M-54 -62Q0 -48 54 -62', 7, C.arancio),
      '#fffaf0',
    ],
  };
  const NUDI = ['nudo', 'foglia', 'asciugamano', 'accappatoio', 'lenzuolo', 'costume', 'vestito', 'tunica'];

  // che cosa ha in mano: disegnato intorno a (0,0), dove sta la mano
  const bottiglia = f =>
      forma('M-9 -62h18v18q14 10 14 26V22q0 8 -8 8h-30q-8 0 -8 -8V-18q0 -16 14 -26z', f, 7) +
      piena('M-18 -12h36v20h-36z', '#fffaf0'),
    foglio = forma('M-26 -46h40l16 16V34h-56z', '#fffaf0', 7) + riga('M-14 -22h26M-14 -6h32M-14 10h32M-14 24h18', 5, '#8f89a8'),
    calice = f =>
      forma('M-24 -58h48Q24 -18 0 -14Q-24 -18 -24 -58z', '#eaf6ff', 6) +
      piena('M-20 -44h40Q18 -22 0 -20Q-18 -22 -20 -44z', f) +
      riga('M0 -14V24M-16 26h32', 7),
    ventaglio = [-24, -8, 8, 24]
      .map(
        a =>
          `<g transform="rotate(${a} 0 20)">${forma(rett(-15, -52, 30, 46, 5), '#fffaf0', 5)}${piena(ov(0, -32, 6), a > 0 ? C.rosso : C.nero)}</g>`,
      )
      .join('');
  const OGGETTI = {
    telefono: () => forma(rett(-19, -48, 38, 66, 8), C.nero, 6) + piena(rett(-13, -39, 26, 46, 3), '#7cf0ff'),
    selfie: () =>
      riga('M0 10L16 -56', 9) +
      `<g transform="translate(18 -76) rotate(14)">${forma(rett(-18, -30, 36, 56, 8), C.nero, 6)}${piena(rett(-12, -22, 24, 38, 3), '#7cf0ff')}</g>`,
    foto: () =>
      forma(rett(-34, -40, 68, 48, 8), C.nero, 7) +
      forma(ov(0, -16, 16), C.azzurro, 6) +
      piena(rett(14, -36, 14, 8, 2), C.giallo),
    computer: () =>
      forma(rett(-42, -50, 84, 54, 6), C.nero, 7) +
      piena(rett(-34, -42, 68, 38, 3), '#4ff08a') +
      riga('M-24 -30h22M-24 -18h34', 5, '#0b5c2c') +
      forma('M-52 4h104l-8 16h-88z', C.grigio, 6),
    calcolatrice: () =>
      forma(rett(-24, -48, 48, 66, 7), C.grigio, 7) +
      piena('M-16 -40h32v14h-32z', '#bff5c8') +
      riga('M-12 -14v.1M0 -14v.1M12 -14v.1M-12 2v.1M0 2v.1M12 2v.1', 9),
    telecomando: () =>
      forma(rett(-13, -56, 26, 76, 8), C.nero, 6) +
      piena(ov(0, -44, 6), C.rosso) +
      riga('M-5 -26v.1M6 -26v.1M-5 -12v.1M6 -12v.1', 7, '#fffaf0'),
    megafono: () => forma('M-20 -22L34 -54V22L-20 -8z', C.rosso, 7) + forma(rett(-34, -26, 20, 22, 5), '#fffaf0', 6),
    microfono: () =>
      riga('M0 26L0 -18', 18) +
      riga('M0 26L0 -18', 6, C.grigio) +
      forma(ov(0, -36, 19), C.grigio, 7) +
      riga('M-14 -42h28M-14 -30h28', 4),
    soldi: () =>
      [-16, 0, 16]
        .map(
          a => `<g transform="rotate(${a} 0 16)">${forma(rett(-18, -52, 36, 62, 4), '#8fd18a', 5)}${riga(ov(0, -24, 9), 4)}</g>`,
        )
        .join(''),
    carte: () => ventaglio,
    fogli: () => foglio,
    libro: () =>
      forma('M-34 -44Q-14 -52 0 -40Q14 -52 34 -44V14Q14 6 0 18Q-14 6 -34 14z', '#fffaf0', 7) +
      riga('M0 -40V16M-24 -28l14 2M-24 -14l14 2M12 -26l14 -2M12 -12l14 -2', 5),
    cartello: () =>
      riga('M0 26V-20', 12) +
      riga('M0 26V-20', 4, C.marrone) +
      forma(rett(-40, -66, 80, 48, 5), '#fffaf0', 7) +
      riga('M-26 -50h52M-26 -34h34', 6),
    birra: () =>
      forma('M-24 -42h42v60q0 6 -6 6h-30q-6 0 -6 -6z', C.giallo, 7) +
      riga('M20 -28q22 0 22 18t-22 18', 7) +
      forma('M-30 -42q0 -16 16 -14q6 -12 18 -4q18 -4 18 14q-4 12 -14 4q-10 10 -20 2q-14 6 -18 -2z', '#fffaf0', 6),
    calice: () => calice(C.rosso),
    caffe: () =>
      forma('M-20 -34h40l-5 50h-30z', '#fffaf0', 7) +
      piena('M-18 -18h36l-2 16h-32z', C.marrone) +
      forma(rett(-24, -44, 48, 12, 4), C.marrone, 6),
    bottiglia: () => bottiglia('#eaf6ff'),
    provetta: () =>
      `<g transform="rotate(16)">${forma('M-12 -58h24v64q0 14 -12 14t-12 -14z', '#eaf6ff', 6)}${piena('M-8 -22h16v26q0 10 -8 10t-8 -10z', C.verde)}</g>`,
    fiori: () =>
      riga('M0 26L-14 -28M0 26L4 -36M0 26L20 -26', 6, C.verde) +
      [
        [-16, -34, C.rosso],
        [5, -46, C.rosa],
        [24, -32, C.giallo],
      ]
        .map(([x, y, f]) => forma(ov(x, y, 14), f, 6))
        .join('') +
      forma('M-16 -4L18 -4L6 30L-6 30z', '#fffaf0', 6),
    pianta: () =>
      riga('M0 -10Q-6 -40 -26 -44M0 -10Q4 -44 24 -40', 7, C.marrone) +
      piena(ov(-32, -32, 10, 6), C.marrone) +
      piena(ov(32, -28, 10, 6), C.marrone) +
      forma('M-24 -14h48l-8 36h-32z', C.arancio, 7),
    teglia: () =>
      forma('M-46 -20h92l-8 28h-76z', C.grigio, 7) +
      forma('M-40 -20q8 -18 20 -10q10 -14 22 -4q14 -10 20 2q14 -4 16 12z', C.rosso, 6) +
      riga('M-18 -50q-6 -8 0 -16M6 -50q-6 -8 0 -16', 5),
    pizza: () =>
      forma(rett(-48, -20, 96, 24, 4), '#fffaf0', 7) +
      forma(rett(-48, -42, 96, 24, 4), '#fffaf0', 7) +
      piena(rett(-20, -34, 40, 8, 2), C.rosso),
    torta: () =>
      forma('M-38 -22h76v32h-76z', C.rosa, 7) +
      forma('M-38 -22q0 -10 10 -10h56q10 0 10 10q-8 14 -19 0q-10 14 -19 0q-10 14 -19 0q-10 14 -19 0z', '#fffaf0', 6) +
      riga('M0 -34v-14', 7, C.azzurro) +
      piena(ov(0, -54, 5, 8), C.arancio),
    panino: () =>
      forma('M-36 -18Q-34 -46 0 -46Q34 -46 36 -18z', '#e9a24b', 7) +
      forma('M-38 -18q10 12 19 2q9 10 19 0q10 10 19 0q10 8 19 -2l-4 14h-68z', C.verde, 6) +
      forma('M-34 -4h68q0 18 -14 18h-40q-14 0 -14 -18z', '#e9a24b', 7),
    pane: () =>
      `<g transform="rotate(-24)">${forma(ov(0, -16, 42, 22), '#e9a24b', 7)}${riga('M-20 -26l8 16M0 -30l8 18M20 -28l6 14', 6)}</g>`,
    bistecca: () =>
      forma('M-34 -14Q-38 -48 0 -46Q40 -46 38 -14Q26 14 0 6Q-28 10 -34 -14z', '#c43d3d', 7) +
      forma(ov(-10, -24, 10, 8), '#fffaf0', 5) +
      riga('M10 -36Q28 -30 24 -10', 5, '#fffaf0'),
    broccolo: () =>
      forma('M-10 -14h20l4 36h-28z', '#9ad06a', 7) +
      [
        [-22, -26],
        [22, -26],
        [0, -42],
        [0, -20],
      ]
        .map(([x, y]) => forma(ov(x, y, 18), C.verde, 6))
        .join(''),
    melanzana: () =>
      `<g transform="rotate(28)">${forma('M-14 -44Q18 -50 22 -8Q24 28 0 28Q-26 28 -22 -6Q-20 -28 -14 -44z', '#6a35a8', 7)}${forma('M-18 -40Q-10 -58 4 -62L10 -52Q18 -42 16 -36Q2 -46 -18 -40z', C.verde, 6)}</g>`,
    gelato: () =>
      forma('M-18 -12L18 -12L0 34z', '#e9a24b', 7) +
      [
        [-14, -24, C.rosa],
        [14, -24, '#bff5c8'],
        [0, -44, C.marrone],
      ]
        .map(([x, y, f]) => forma(ov(x, y, 17), f, 6))
        .join(''),
    piatto: () => forma(ov(0, -8, 52, 13), '#fffaf0', 7) + forma(ov(0, -16, 10, 7), C.giallo, 5),
    popcorn: () =>
      forma('M-24 -20h48l-7 44h-34z', '#fffaf0', 7) +
      piena('M-14 -17h10l2 38h-8zM6 -17h10l-5 38h-7z', C.rosso) +
      [
        [-18, -28],
        [0, -36],
        [18, -28],
      ]
        .map(([x, y]) => forma(ov(x, y, 12), '#ffe9a8', 5))
        .join(''),
    mestolo: () =>
      riga('M0 24L8 -34', 14) +
      riga('M0 24L8 -34', 4, C.grigio) +
      forma('M-14 -50h42Q26 -22 8 -22Q-14 -22 -14 -50z', C.grigio, 6),
    borsa: () =>
      riga('M-18 -8Q-16 -44 2 -44Q20 -44 20 -8', 8) + forma('M-32 -12h68l6 44h-80z', C.rosso, 7) + piena(ov(2, 6, 6), C.giallo),
    valigia: () => riga('M-14 -4V-22H16V-4', 8) + forma(rett(-40, -6, 80, 52, 8), C.marrone, 7) + riga('M-20 -4v48M22 -4v48', 6),
    scatola: () => forma('M-38 -36h76v50h-76z', '#d9a05f', 7) + piena('M-9 -34h18v18h-18z', '#fffaf0'),
    sacco: () =>
      forma('M-12 -52L14 -52L8 -34Q44 -10 34 22Q0 36 -34 22Q-42 -10 -8 -34z', C.marrone, 7) +
      `<text x="0" y="14" text-anchor="middle" font-size="34" font-weight="900" fill="${I}" font-family="sans-serif">€</text>`,
    chiavi: () =>
      `<path d="${ov(0, -10, 16)}" fill="none" stroke="${I}" stroke-width="16"/><path d="${ov(0, -10, 16)}" fill="none" stroke="#ffc51f" stroke-width="6"/>` +
      riga('M-6 8L-14 42M-14 42l-8 -4M8 8L16 40M16 40l9 -3', 13) +
      riga('M-6 8L-14 42M8 8L16 40', 5, C.giallo),
    chiave: () =>
      `<g transform="rotate(20)">${forma('M-8 28L-8 -28Q-26 -40 -18 -60L-6 -48L6 -48L18 -60Q26 -40 8 -28L8 28z', C.grigio, 7)}</g>`,
    scopa: () => riga('M10 60L-6 -70', 14) + riga('M10 60L-6 -70', 5, C.marrone) + forma('M-12 60h48l12 34h-68z', C.giallo, 7),
    trapano: () =>
      forma('M-20 -40h50q6 0 6 8v14h-34l-4 36h-18z', C.arancio, 7) +
      riga('M38 -30h30', 8) +
      piena(rett(-10, -34, 26, 8, 2), '#fffaf0'),
    forbici: () =>
      riga('M-14 6L14 -52M14 6L-14 -52', 14) +
      riga('M-10 0L14 -52M10 0L-14 -52', 5, '#e8e6f2') +
      riga(`${ov(-16, 14, 11)}${ov(16, 14, 11)}`, 7, C.rosso),
    volante: () =>
      `<path d="${ov(0, -18, 36)}" fill="none" stroke="${I}" stroke-width="20"/><path d="${ov(0, -18, 36)}" fill="none" stroke="#fffaf0" stroke-width="5"/>` +
      riga('M-34 -18h68M0 -18v34', 9) +
      forma(ov(0, -18, 10), C.rosso, 5),
    guinzaglio: () =>
      riga('M0 0Q36 -10 40 52', 7, C.rosso) + forma('M22 60q0 -14 18 -14q26 0 28 18v14h-10v-10h-20v10h-10z', C.marrone, 6),
    manubrio: () =>
      riga('M-26 -8H26', 12) + forma(rett(-46, -32, 20, 48, 6), C.nero, 6) + forma(rett(26, -32, 20, 48, 6), C.nero, 6),
    palla: () =>
      forma(ov(4, -20, 32), '#fffaf0', 7) +
      piena('M4 -34l13 10l-5 15h-16l-5 -15z', I) +
      riga('M4 -34v-16M17 -24l16 -5M12 -9l9 13M-4 -9l-9 13M-9 -24l-16 -5', 5),
    cartellino: () => `<g transform="rotate(10)">${forma(rett(-19, -60, 38, 58, 5), C.rosso, 7)}</g>`,
    disco: () =>
      forma(ov(2, -20, 36), C.nero, 7) + forma(ov(2, -20, 12), C.rosso, 5) + riga('M-18 -34Q-8 -46 6 -46', 4, '#fffaf0'),
    chitarra: () =>
      `<g transform="rotate(34)">${riga('M0 0V-84', 16)}${riga('M0 0V-84', 6, C.marrone)}${forma('M-22 0Q-26 -26 0 -26Q26 -26 22 0Q36 14 32 32Q20 54 0 54Q-20 54 -32 32Q-36 14 -22 0z', C.arancio, 7)}${piena(ov(0, 14, 9), I)}</g>`,
    bacchetta: () =>
      riga('M-6 24L22 -46', 12) +
      riga('M14 -26L22 -46', 6, '#fffaf0') +
      piena('M34 -74l5 13l13 5l-13 5l-5 13l-5 -13l-13 -5l13 -5z', C.giallo),
    rubinetto: () =>
      forma('M-28 -16h30v-18h-12v-12h36v12h-10v18q22 0 22 26h-18q0 -8 -10 -8h-38z', C.grigio, 6) +
      forma('M30 18q9 14 0 20q-9 -6 0 -20z', C.azzurro, 5),
    salvagente: () =>
      `<path d="${ov(6, -16, 30)}" fill="none" stroke="${I}" stroke-width="30"/><path d="${ov(6, -16, 30)}" fill="none" stroke="#fffaf0" stroke-width="17"/><path d="${ov(6, -16, 30)}" fill="none" stroke="${C.rosso}" stroke-width="17" stroke-dasharray="24 23"/>`,
    specchio: () =>
      riga('M0 28V-6', 14) +
      riga('M0 28V-6', 5, C.rosa) +
      forma(ov(0, -34, 27, 31), '#cfeeff', 8) +
      riga('M-10 -44L4 -56', 6, '#fff'),
    accendino: () =>
      forma(rett(-14, -26, 28, 48, 6), C.rosso, 7) +
      forma(rett(-11, -38, 22, 14, 3), C.grigio, 5) +
      forma('M2 -72Q18 -54 2 -42Q-14 -52 2 -72z', C.arancio, 5),
    cavo: () =>
      riga('M-8 24Q-40 -8 0 -16Q42 -24 4 -50', 12) +
      riga('M-8 24Q-40 -8 0 -16Q42 -24 4 -50', 4, '#fffaf0') +
      forma(rett(-10, -76, 26, 28, 5), '#fffaf0', 6),
    anello: () =>
      forma(rett(-26, -14, 52, 30, 6), C.rosso, 7) +
      riga(ov(0, -28, 13), 11) +
      riga(ov(0, -28, 13), 4, C.giallo) +
      forma('M-9 -52h18l5 8l-14 12l-14 -12z', '#cfeeff', 4),
    sigaro: () =>
      riga('M-24 0L20 -14', 20) +
      riga('M-24 0L20 -14', 9, C.marrone) +
      piena(ov(24, -15, 7), C.arancio) +
      riga('M30 -30Q22 -44 34 -54', 5, C.grigio),
    fazzoletto: () => forma('M-26 -44Q0 -56 30 -40L22 -4Q30 18 6 14Q-12 28 -22 4Q-34 -14 -26 -44z', '#fffaf0', 6),
    monopattino: () =>
      riga('M-26 -34H20M4 -34L22 88', 14) +
      riga('M4 -34L22 88', 5, C.rosso) +
      forma('M-122 78H26v12H-122z', C.rosso, 6) +
      forma(ov(26, 88, 12), C.grigio, 6) +
      forma(ov(-116, 88, 12), C.grigio, 6),
    scarpa: () => forma('M-30 -40L-4 -40Q4 -14 40 -10Q50 6 40 12L-18 12L-22 26L-32 26z', C.rosso, 7),
    calzino: () =>
      forma('M-14 -46h28v36q26 10 22 26q-6 8 -40 4q-14 -4 -10 -24z', '#fffaf0', 7) + riga('M-10 -34h20M-10 -22h20', 6, C.rosso),
    mutande: () =>
      forma('M-36 -34h72l-4 26Q16 -6 8 14h-16Q-16 -6 -32 -8z', '#fffaf0', 7) +
      riga('M-32 -24h64', 5, C.rosso) +
      piena('M0 -4q-9 -9 0 -9q9 0 0 9z', C.rosso),
    manette: () =>
      riga(`${ov(-20, -14, 16)}${ov(22, -14, 16)}M-4 -14h10`, 14) + riga(`${ov(-20, -14, 16)}${ov(22, -14, 16)}`, 5, C.grigio),
    gruccia: () =>
      riga('M0 -14L-38 10H38zM0 -14Q0 -28 10 -30Q16 -42 2 -46Q-8 -46 -8 -36', 12) +
      riga('M0 -14L-38 10H38zM0 -14Q0 -28 10 -30Q16 -42 2 -46Q-8 -46 -8 -36', 4, C.arancio),
    cuscino: () => forma('M-40 -40Q0 -30 40 -40Q32 -10 40 16Q0 8 -40 16Q-32 -10 -40 -40z', C.rosa, 7),
    pupazzo: () =>
      forma('M-18 -8h36l8 38h-52z', C.verde, 6) +
      forma(ov(0, -30, 25), '#e9a24b', 7) +
      piena(ov(-9, -34, 5), I) +
      piena(ov(9, -34, 5), I) +
      riga('M-10 -20Q0 -12 10 -20M-10 -20v8h20v-8', 4) +
      forma('M-24 -40Q0 -72 24 -40Q0 -50 -24 -40z', C.rosso, 5),
  };

  const seme = d => [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const persona = (P, d, cattivo) => {
    const di = M => P.find(([k]) => M[k]),
      p = P.some(x => x[0] === 'diavolo') ? '#ff6a55' : PELLE[seme(d) % 5],
      colore = x => C[x?.[1]] || C.castano,
      ha = k => P.some(x => x[0] === k),
      cop = di(COPRE),
      cap = di(CAPELLI) || (cop ? null : di(CAPPELLI)?.[0] === 'casco' ? null : ['corto', 'castano']),
      [su, dietro] = cap ? CAPELLI[cap[0]](colore(cap)) : ['', ''],
      copre = cop ? COPRE[cop[0]](colore(cop)) : ['', '', ''],
      cl = di(CAPPELLI),
      v = di(VESTITI) || ['maglia', 'blu'],
      [busto, manica] = VESTITI[v[0]](colore(v), v[1], p),
      og = P.map(x => x[0]).find(k => OGGETTI[k]),
      palp = ha('stanco') ? 0.5 : ha('sudato') ? 0 : cattivo ? 0.42 : 0.2,
      bocca = ha('sudato') ? 'ansia' : ha('stanco') ? 'piatta' : cattivo ? 'ghigno' : ['buona', 'aperta'][seme(d) % 2],
      gambe = NUDI.includes(v[0]) ? p : v[0] === 'prete' ? C.nero : ['#3b4a8f', C.nero, '#6d5a48'][seme(d) % 3],
      pelo = di(PELO),
      sotto =
        ha('casco') || ha('cuoco') || ha('cappellino') || ha('casco2') || ha('vigile') || ha('militare') || ha('gladiatore');
    return (
      (copre[1] || '') +
      dietro +
      tubo('M-24 -56V-12', gambe, 22) +
      tubo('M24 -56V-12', gambe, 22) +
      forma('M-62 0Q-64 -22 -38 -22L-12 -20V0z', C.nero, 8) +
      forma('M12 0V-20L38 -22Q64 -22 62 0z', C.nero, 8) +
      tubo('M-52 -132Q-92 -112 -74 -74', manica, 20) +
      forma(ov(-70, -66, 15), p, 7) +
      busto +
      forma(ov(-66, -224, 12, 15), p, 7) +
      forma(ov(66, -224, 12, 15), p, 7) +
      forma('M-64 -236Q-64 -298 0 -298Q64 -298 64 -236Q64 -150 0 -150Q-64 -150 -64 -236z', p) +
      (cattivo ? riga('M-46 -262L-10 -252M52 -264L16 -252', 9) : riga('M-42 -266Q-26 -274 -12 -268M16 -268Q32 -276 48 -266', 7)) +
      occhio(-24, -230, 21, p, palp, cattivo ? 8 : -6) +
      occhio(28, -230, 21, p, palp, cattivo ? -8 : 6) +
      (pelo ? PELO[pelo[0]](colore(pelo)) : '') +
      (pelo?.[0] === 'baffi' && bocca !== 'aperta' ? '' : BOCCHE[bocca]) +
      forma('M-4 -218Q18 -214 14 -202Q4 -194 -8 -202', p, 6) +
      (sotto && cap && !dietro
        ? ''
        : cl && ['cappellino', 'casco2', 'bandana', 'casco', 'gladiatore'].includes(cl[0])
          ? ''
          : su) +
      Object.keys(VISO)
        .filter(ha)
        .map(k => VISO[k]())
        .join('') +
      (cl ? CAPPELLI[cl[0]](colore(cl)) : '') +
      (copre[2] || '') +
      tubo('M52 -132Q84 -128 96 -104', manica, 20) +
      (og ? `<g transform="translate(108 -106) scale(1.16)">${OGGETTI[og]()}</g>` : '') +
      forma(ov(100, -92, 16), p, 7) +
      (og ? riga('M90 -88Q100 -80 110 -88', 5) : '')
    );
  };

  // gli animali: un corpo a uovo, con il muso, le orecchie e quello che ognuno ha di suo
  const zampe = (f, w = 24) => tubo('M-36 -56V-12', f, w) + tubo('M36 -56V-12', f, w),
    uovo = (f, k = 1) =>
      forma(
        `M${-88 * k} -110Q${-88 * k} -250 0 -250Q${88 * k} -250 ${88 * k} -110Q${88 * k} -34 0 -34Q${-88 * k} -34 ${-88 * k} -110z`,
        f,
      ),
    occhi = (y, f, c, x = 30, r = 23) =>
      occhio(-x, y, r, f, c ? 0.42 : 0.22, c ? 8 : -6) + occhio(x, y, r, f, c ? 0.42 : 0.22, c ? -8 : 6),
    due = f => f + `<g transform="scale(-1 1)">${f}</g>`,
    naso = (y, f = I) => piena(ov(0, y, 15, 10), f),
    ghigno = y => riga(`M-20 ${y}Q6 ${y + 14} 28 ${y - 10}`, 7);
  const BESTIE = {
    cane: k =>
      zampe('#e9b26b') +
      due(forma('M-56 -236Q-118 -262 -124 -186Q-116 -140 -84 -168z', C.marrone)) +
      uovo('#e9b26b') +
      piena('M-50 -44Q-54 -114 0 -114Q54 -114 50 -44Q0 -34 -50 -44z', '#fff1d6') +
      occhi(-196, '#e9b26b', k) +
      naso(-160) +
      forma('M-26 -146Q0 -132 26 -146Q24 -108 0 -106Q-24 -108 -26 -146z', '#7d1230', 7) +
      forma('M-13 -124Q0 -130 13 -124L11 -100Q0 -90 -11 -100z', C.rosa, 6) +
      forma('M-70 -92Q0 -66 70 -92L72 -74Q0 -48 -72 -74z', C.rosso, 7) +
      forma(ov(0, -60, 12), C.giallo, 6),
    gatto: k =>
      riga('M70 -60Q130 -70 116 -140', 32) +
      riga('M70 -60Q130 -70 116 -140', 16, C.arancio) +
      zampe(C.arancio) +
      due(forma('M-78 -206L-86 -298L-26 -244z', C.arancio)) +
      uovo(C.arancio) +
      riga('M0 -248v26M-20 -244l4 20M20 -244l-4 20', 8, '#c9641a') +
      occhi(-186, C.arancio, 1) +
      naso(-152, C.rosa) +
      ghigno(-134) +
      riga('M-70 -150l-36 -8M-70 -138l-34 6M70 -150l36 -8M70 -138l34 6', 5),
    gattonero: k =>
      riga('M70 -60Q130 -70 116 -140', 28) +
      zampe(I) +
      due(forma('M-78 -206L-86 -298L-26 -244z', '#3a3152')) +
      uovo('#3a3152') +
      occhio(-32, -186, 30, '#3a3152', 0) +
      occhio(32, -186, 30, '#3a3152', 0) +
      naso(-146, C.rosa) +
      riga('M-14 -126h28', 6, '#fffaf0'),
    capra: k =>
      zampe('#fffaf0') +
      due(
        forma('M-30 -240Q-56 -330 -104 -304Q-74 -296 -62 -236z', '#e9c48a') +
          forma('M-70 -214Q-124 -220 -122 -178Q-92 -172 -70 -188z', '#e8dcc8'),
      ) +
      uovo('#fffaf0') +
      occhi(-192, '#fffaf0', k) +
      forma(ov(0, -138, 40, 30), '#f3d9bd', 7) +
      piena(ov(-12, -146, 5, 7), I) +
      piena(ov(12, -146, 5, 7), I) +
      ghigno(-126) +
      forma('M-14 -108L14 -108L0 -66z', '#e8dcc8', 7) +
      forma('M-64 -84L64 -98L64 -78L-64 -64z', C.rosa, 6) +
      forma(ov(42, -76, 20), C.giallo, 7) +
      `<text x="42" y="-67" text-anchor="middle" font-size="26" font-weight="900" fill="${I}" font-family="sans-serif">1</text>`,
    pinguino: k =>
      forma('M-50 0Q-46 -24 -14 -16L-8 0zM50 0Q46 -24 14 -16L8 0z', C.arancio, 8) +
      due(forma('M-78 -150Q-124 -110 -106 -66Q-82 -72 -72 -96z', C.nero)) +
      forma('M-88 -110Q-88 -270 0 -270Q88 -270 88 -110Q88 -14 0 -14Q-88 -14 -88 -110z', C.nero) +
      piena(
        'M-62 -100Q-74 -214 -28 -218Q0 -218 0 -200Q0 -218 28 -218Q74 -214 62 -100Q58 -26 0 -26Q-58 -26 -62 -100z',
        '#fffaf0',
      ) +
      occhi(-186, '#fffaf0', k, 27, 20) +
      forma('M-20 -156Q0 -172 20 -156L0 -128z', C.arancio, 7) +
      `<g transform="translate(88 -78)">${OGGETTI.valigia()}</g>`,
    mucca: k =>
      zampe('#fffaf0') +
      due(
        forma('M-44 -240Q-72 -262 -62 -292Q-34 -284 -22 -248z', '#e9c48a') +
          forma('M-74 -212Q-128 -232 -132 -192Q-106 -170 -74 -186z', '#fffaf0'),
      ) +
      uovo('#fffaf0') +
      piena(
        'M-84 -120Q-60 -150 -40 -110Q-44 -70 -76 -76zM30 -246Q84 -230 84 -160Q50 -150 34 -190zM40 -92Q74 -104 80 -70Q60 -44 36 -56z',
        C.nero,
      ) +
      occhi(-190, '#fffaf0', k) +
      forma(ov(0, -134, 54, 32), C.rosa, 8) +
      piena(ov(-20, -138, 7, 9), I) +
      piena(ov(20, -138, 7, 9), I) +
      riga('M-18 -116Q0 -108 18 -116', 6) +
      forma('M-12 -70h24l8 26h-40z', C.giallo, 7),
    asino: k =>
      zampe(C.grigio) +
      due(forma('M-48 -236Q-84 -330 -50 -346Q-18 -330 -20 -244z', C.grigio)) +
      uovo(C.grigio) +
      forma('M-18 -262L0 -292L18 -262L10 -232L-10 -232z', C.nero, 7) +
      occhio(-30, -196, 23, C.grigio, 0.5) +
      occhio(30, -196, 23, C.grigio, 0.5) +
      forma(ov(0, -136, 48, 34), '#eceaf4', 8) +
      piena(ov(-16, -146, 6, 8), I) +
      piena(ov(16, -146, 6, 8), I) +
      riga('M-20 -120Q0 -128 20 -120', 6),
    ape: k =>
      due(forma('M-60 -180Q-150 -250 -136 -160Q-120 -112 -64 -140z', '#dff3ff')) +
      forma('M-14 -36L14 -36L0 -4z', I, 6) +
      forma('M-78 -126Q-78 -234 0 -234Q78 -234 78 -126Q78 -34 0 -34Q-78 -34 -78 -126z', C.giallo) +
      piena('M-76 -120Q0 -98 76 -120L70 -88Q0 -66 -70 -88zM-58 -64Q0 -46 58 -64L36 -42Q0 -32 -36 -42z', I) +
      due(riga('M-20 -230Q-26 -268 -48 -274', 7) + piena(ov(-50, -276, 10), I)) +
      occhi(-176, C.giallo, 0, 28, 22) +
      riga('M-16 -136Q0 -126 16 -136', 6),
    panda: k =>
      zampe(C.nero, 28) +
      due(forma(ov(-66, -244, 27), C.nero)) +
      uovo('#fffaf0', 1.1) +
      piena('M-94 -96Q0 -66 94 -96Q92 -38 0 -38Q-92 -38 -94 -96z', C.nero) +
      piena(ov(0, -76, 46, 34), '#fffaf0') +
      piena(ov(-36, -182, 32, 38), C.nero) +
      piena(ov(36, -182, 32, 38), C.nero) +
      occhio(-32, -184, 20, C.nero, 0.4) +
      occhio(32, -184, 20, C.nero, 0.4) +
      naso(-150) +
      ghigno(-130) +
      `<g transform="translate(88 -86)">${OGGETTI.fiori()}</g>`,
    maiale: k =>
      zampe('#ffb3c7') +
      due(forma('M-70 -210L-88 -266L-34 -244z', '#ff8db4')) +
      uovo('#ffb3c7', 1.08) +
      occhi(-192, '#ffb3c7', k) +
      forma(ov(0, -148, 34, 25), '#ff8db4', 8) +
      piena(ov(-12, -148, 6, 9), I) +
      piena(ov(12, -148, 6, 9), I) +
      riga('M-22 -114Q0 -100 22 -114', 7) +
      forma(ov(74, -30, 26, 20), '#6b4a35', 7) +
      riga('M62 -36v.1M78 -40v.1M84 -26v.1', 6, '#c49a78'),
    tartaruga: k =>
      forma('M-66 0Q-70 -30 -30 -30L-24 0zM66 0Q70 -30 30 -30L24 0z', '#8fce6a', 8) +
      forma('M-104 -40Q-104 -160 0 -160Q104 -160 104 -40Q0 -14 -104 -40z', '#4d8a3a') +
      riga('M-40 -150L-52 -34M40 -150L52 -34M-96 -88Q0 -70 96 -88', 7) +
      forma('M-46 -196Q-46 -258 0 -258Q46 -258 46 -196Q46 -130 0 -130Q-46 -130 -46 -196z', '#8fce6a') +
      occhio(-20, -204, 18, '#8fce6a', 0.5) +
      occhio(22, -204, 18, '#8fce6a', 0.5) +
      riga('M-16 -164Q2 -156 20 -166', 6) +
      CAPPELLI.paglia(C.giallo).replace(/^/, '<g transform="translate(0 -34) scale(.8)">') +
      '</g>',
    oca: k =>
      forma('M-58 0Q-54 -20 -14 -14L-14 0zM58 0Q54 -20 14 -14L14 0z', C.arancio, 8) +
      forma(
        'M-92 -90Q-92 -160 -30 -160L-26 -232Q-24 -288 18 -288Q58 -286 54 -236L46 -160Q96 -150 92 -88Q88 -12 0 -12Q-88 -12 -92 -90z',
        '#fffaf0',
      ) +
      forma('M-108 -118Q-60 -136 -26 -84Q-60 -44 -96 -64z', '#fffaf0', 8) +
      riga('M-10 -270L12 -262M46 -274L26 -262', 8) +
      occhio(0, -246, 17, '#fffaf0', 0.42, 10) +
      occhio(34, -246, 17, '#fffaf0', 0.42, -10) +
      forma('M-12 -222Q18 -236 50 -222Q92 -212 52 -204Q18 -200 -8 -206Q-26 -214 -12 -222z', C.arancio, 7) +
      forma('M-6 -206Q18 -184 48 -204Q30 -176 14 -178Q0 -182 -6 -206z', '#c9641a', 6),
    zanzara: k =>
      due(
        forma('M-30 -210Q-150 -300 -148 -206Q-120 -150 -40 -176z', '#dff3ff') +
          riga('M-28 -120Q-90 -120 -76 -20M-30 -96Q-60 -80 -44 -10', 8),
      ) +
      forma('M-30 -140Q0 -120 30 -140Q36 -60 0 -30Q-36 -60 -30 -140z', C.rosso) +
      forma('M-52 -194Q-52 -248 0 -248Q52 -248 52 -194Q52 -136 0 -136Q-52 -136 -52 -194z', C.nero) +
      occhi(-206, C.nero, 1, 26, 24) +
      riga('M0 -174L0 -96', 13) +
      riga('M0 -174L0 -104', 4, C.grigio),
    piccione: k =>
      forma('M-40 0L-30 -30L-14 0zM40 0L30 -30L14 0z', C.rosa, 7) +
      uovo('#9aa3bd') +
      piena('M-70 -176Q0 -140 70 -176Q80 -130 60 -126Q0 -100 -60 -126Q-80 -130 -70 -176z', '#4fae8c') +
      due(forma('M-84 -140Q-116 -80 -82 -46Q-58 -70 -58 -112z', '#7680a0')) +
      occhi(-206, '#9aa3bd', 1) +
      forma('M-16 -186Q0 -194 16 -186L0 -156z', C.arancio, 7) +
      forma('M62 -26q24 -8 30 8q22 2 14 18h-54q-6 -18 10 -26z', '#fffaf0', 6),
    pappagallo: k =>
      forma('M-14 -50L14 -50L18 -8L-18 -8z', C.blu, 7) +
      riga('M-50 -30H50', 14) +
      uovo(C.verde, 0.86) +
      piena('M-52 -100Q0 -130 52 -100Q50 -44 0 -44Q-50 -44 -52 -100z', C.giallo) +
      due(forma('M-72 -146Q-104 -90 -74 -52Q-48 -80 -50 -120z', C.rosso)) +
      forma('M-14 -246Q-26 -290 4 -298Q0 -276 20 -288Q18 -264 14 -246z', C.rosso, 7) +
      occhi(-196, C.verde, 1, 30, 24) +
      forma('M-22 -176Q0 -194 22 -176Q26 -146 4 -126Q4 -148 -16 -150Q-28 -160 -22 -176z', '#e9c48a', 7),
    fantasma: k =>
      forma('M-84 -120Q-84 -280 0 -280Q84 -280 84 -120L88 -14Q62 6 44 -18Q24 8 0 -14Q-24 8 -44 -18Q-62 6 -88 -14z', '#f3f0ff') +
      occhio(-28, -196, 24, '#f3f0ff', 0.4) +
      occhio(30, -196, 24, '#f3f0ff', 0.4) +
      riga('M-16 -146Q2 -152 20 -146', 7) +
      tubo('M-80 -130Q-116 -110 -104 -80', '#f3f0ff', 18) +
      tubo('M80 -130Q116 -110 104 -80', '#f3f0ff', 18),
    alieno: k =>
      tubo('M-22 -56V-10', '#7ed957', 18) +
      tubo('M22 -56V-10', '#7ed957', 18) +
      tubo('M-44 -110Q-90 -96 -84 -60', '#7ed957', 16) +
      tubo('M44 -110Q90 -110 92 -90', '#7ed957', 16) +
      forma('M-40 -132Q0 -116 40 -132Q56 -60 40 -46Q0 -34 -40 -46Q-56 -60 -40 -132z', '#7ed957') +
      forma('M-88 -224Q-88 -306 0 -306Q88 -306 88 -224Q80 -140 0 -128Q-80 -140 -88 -224z', '#7ed957') +
      `<g transform="rotate(16 -36 -220)">${piena(ov(-36, -220, 24, 34), I)}</g><g transform="rotate(-16 36 -220)">${piena(ov(36, -220, 24, 34), I)}</g>` +
      piena(ov(-30, -232, 7), '#fff') +
      piena(ov(42, -232, 7), '#fff') +
      ghigno(-158) +
      `<g transform="translate(94 -84)">${forma(rett(-32, -46, 64, 42, 3), '#fffaf0', 6)}${riga('M-32 -44L0 -20L32 -44', 5)}</g>`,
    trancio: k =>
      forma('M-100 -210Q0 -262 100 -210Q104 -180 84 -176Q0 -212 -84 -176Q-104 -180 -100 -210z', '#e09a45') +
      forma('M-82 -180Q0 -216 82 -180L4 -8z', C.giallo) +
      forma(ov(-26, -108, 0.1), C.rosso, 1) +
      forma(ov(36, -166, 15), C.rosso, 6) +
      forma(ov(4, -66, 13), C.rosso, 6) +
      occhi(-142, C.giallo, 0, 26, 19) +
      riga('M-14 -106Q0 -96 14 -106', 6) +
      riga('M-40 -272q-8 -14 0 -26M0 -280q-8 -14 0 -26M40 -272q-8 -14 0 -26', 7),
    robot: k =>
      forma('M-112 -50Q-112 -100 0 -100Q112 -100 112 -50V-24Q0 6 -112 -24z', C.nero) +
      piena(ov(0, -72, 72, 15), '#5b5078') +
      occhio(-26, -112, 24, C.nero, 0) +
      occhio(28, -112, 24, C.nero, 0) +
      riga('M-16 -44l8 -6l8 6l8 -6l8 6', 6, '#ff6a55') +
      riga('M-96 -10l-18 12M96 -10l18 12M-70 2l-10 10M70 2l10 10', 6) +
      forma('M58 -114Q86 -140 78 -160Q60 -146 58 -114z', C.azzurro, 5),
    router: k =>
      riga('M-64 -120L-86 -240M64 -120L86 -240', 18) +
      riga('M-64 -120L-86 -240M64 -120L86 -240', 5, C.grigio) +
      forma(rett(-104, -142, 208, 108, 22), '#fffaf0') +
      occhi(-100, '#fffaf0', 0, 34, 22) +
      riga('M-14 -62Q0 -54 14 -62', 6) +
      riga('M-72 -54v.1M-54 -54v.1M56 -54v.1M74 -54v.1', 11, '#4ff08a') +
      riga('M-34 -206Q0 -236 34 -206M-18 -182Q0 -198 18 -182', 9),
    androide: k =>
      riga('M0 -290V-320', 9) +
      forma(ov(0, -326, 12), C.rosso, 7) +
      tubo('M-24 -56V-12', C.grigio, 18) +
      tubo('M24 -56V-12', C.grigio, 18) +
      forma('M-60 0v-18h50v18zM60 0v-18h-50v18z', C.nero, 7) +
      tubo('M-56 -126Q-96 -110 -84 -66', C.grigio, 16) +
      tubo('M56 -126Q96 -130 94 -170', C.grigio, 16) +
      forma(rett(-58, -148, 116, 100, 12), '#cfd3e6') +
      forma(rett(-30, -124, 60, 36, 6), C.verde, 6) +
      riga('M-22 -106h10l6 -10l8 18l6 -8h12', 5, '#eaffd8') +
      forma(rett(-74, -290, 148, 130, 22), '#cfd3e6') +
      forma(rett(-56, -262, 112, 50, 14), I, 6) +
      piena(ov(-24, -238, 13), '#ff6a55') +
      piena(ov(26, -238, 13), '#ff6a55') +
      riga('M-26 -188Q6 -178 30 -196', 7),
    stampante: k =>
      forma('M-56 -190L-50 -270H50L56 -190z', '#fffaf0') +
      forma(rett(-108, -200, 216, 130, 18), '#cfd3e6') +
      forma('M-64 -92H64L78 -14L-78 -14z', '#fffaf0') +
      riga('M-44 -62h70M-50 -40h92', 7, '#b8b3cc') +
      piena(rett(-76, -100, 152, 14, 6), I) +
      occhi(-154, '#cfd3e6', 1, 34, 24) +
      piena(ov(84, -174, 9), C.rosso),
    shot: k =>
      forma('M-72 -210H72L54 -14Q0 0 -54 -14z', '#eaf6ff') +
      piena('M-62 -166H62L50 -24Q0 -12 -50 -24z', C.arancio) +
      occhi(-124, C.arancio, 1, 28, 24) +
      ghigno(-74) +
      forma('M36 -218Q42 -262 84 -254Q104 -226 78 -196z', '#ffe27a', 7) +
      riga('M58 -212L82 -248', 5),
  };
  // d: la descrizione; cattivo: palpebre pesanti e ghigno
  const disegno = (d, cattivo) => {
      const P = d
        .replace('cosa:', '')
        .split(' ')
        .map(x => x.split('/'));
      return BESTIE[P[0][0]] ? BESTIE[P[0][0]](cattivo) : persona(P, d, cattivo);
    },
    memoria = {},
    svg = (d, cattivo) =>
      (memoria[d + (cattivo ? '!' : '')] ||=
        `<svg class="psg" viewBox="-156 -392 320 400" aria-hidden="true">${disegno(d, cattivo)}</svg>`),
    // una parola sbagliata nella descrizione non si vede: la trova tests/binari.js
    ignote = d =>
      d
        .replace('cosa:', '')
        .split(' ')
        .map(x => x.split('/')[0])
        .filter(k => ![BESTIE, CAPELLI, PELO, CAPPELLI, COPRE, VISO, VESTITI, OGGETTI].some(M => M[k]));
  return { SQ: ['Rossa', 'Blu'], BIN: ['rosso', 'blu'], disegno, svg, ignote };
})();
