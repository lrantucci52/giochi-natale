// I personaggi: 32 disegni nostri, tutti con lo stesso contorno, gli stessi occhi e gli stessi guanti. Su TV e telefoni.
// Ognuno sta in piedi con i piedi in (0,0) e il corpo sopra, circa 280 di larghezza e 300 di altezza.
// Il colore che la persona ha scelto arriva da --s: scarpe, fiocchi e lo sfondo del bollo. Qui non c'è altro stato.
const Personaggi = (() => {
  const I = '#1d1545', // il contorno, uguale in tutto il sito (--ink in css/01-tema.css)
    ROSA = '#ff8db4',
    GOLA = '#7d1230',
    S = 'var(--s,#2a6df0)';
  const forma = (d, f, w = 10) =>
      `<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
    piena = (d, f) => `<path d="${d}" fill="${f}"/>`,
    riga = (d, w = 7, c = I) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    tondo = (x, y, r, f, w = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${I}" stroke-width="${w}"/>`,
    punto = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,
    ov = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`,
    // più forme fuse in una sagoma sola: prima i contorni, poi i riempimenti
    fuse = (L, f, w = 10) =>
      L.map(d => `<path d="${d}" fill="${I}" stroke="${I}" stroke-width="${w * 2}" stroke-linejoin="round"/>`).join('') +
      L.map(d => piena(d, f)).join(''),
    luce = d => piena(d, '#fff');
  // il corpo più comune: un uovo con i piedi
  const UOVO = 'M-122 -196Q-122 -344 0 -344Q122 -344 122 -196Q122 -70 0 -70Q-122 -70 -122 -196z';

  // o: occhi [x, y, raggio, distanza dal centro]; b: bocca [x, y, misura]; t: dove si appoggia un cappello [x, y, larghezza]
  // s: spalle; a: anche; g: niente gambe; capo: quello che porta in testa quando non ha un cappello scelto
  const CORPI = {
    oca: {
      o: [26, -392, 32, 25],
      t: [30, -436, 78],
      s: [[-78, -190], [82, -190]],
      a: [[-34, -70], [34, -70]],
      c: [18, -352, 1.12],
      ala: 1,
      d: () =>
        fuse(['M-104 -150Q-118 -258 -30 -262Q-22 -300 -34 -360Q-44 -440 28 -446Q96 -444 88 -372Q74 -318 82 -254Q122 -214 110 -146Q98 -58 0 -58Q-92 -60 -104 -150z', 'M-96 -120Q-160 -128 -168 -176Q-126 -196 -92 -172z'], '#fffaf0') +
        riga('M-60 -92Q0 -52 74 -104', 12, '#d9d3ea') +
        forma('M52 -262Q104 -250 96 -196Q74 -206 40 -240z', S, 9) +
        forma('M-34 -292Q28 -266 80 -292Q100 -270 88 -252Q30 -222 -36 -250Q-48 -272 -34 -292z', S, 9),
      viso: b =>
        b === 'boh' || b === 'ansia'
          ? forma('M-6 -356Q28 -374 64 -356Q92 -340 58 -330Q28 -322 -2 -330Q-34 -340 -6 -356z', '#ff8a1c', 9) + riga('M-14 -342Q28 -334 74 -344')
          : forma('M-8 -336Q28 -262 64 -336z', '#d95c0b', 9) + piena('M10 -316Q28 -290 48 -316Q28 -326 10 -316z', ROSA) + forma('M-10 -354Q28 -378 66 -354Q92 -338 60 -332Q28 -326 -6 -332Q-32 -338 -10 -354z', '#ff8a1c', 9),
    },
    gatto: {
      o: [0, -238, 40, 46],
      b: [0, -180, 0.7],
      t: [0, -336, 100],
      d: () =>
        forma('M96 -110Q190 -110 176 -200Q172 -236 196 -250Q226 -240 220 -186Q212 -66 96 -78z', '#ff9d3c') +
        fuse([UOVO, 'M-116 -240L-112 -400L-22 -334z', 'M116 -240L112 -400L22 -334z'], '#ff9d3c') +
        piena('M-96 -300L-94 -364L-54 -332z', ROSA) + piena('M96 -300L94 -364L54 -332z', ROSA) +
        piena('M-66 -96Q-64 -170 0 -170Q64 -170 66 -96Q34 -76 0 -76Q-34 -76 -66 -96z', '#ffe6c4') +
        riga('M0 -338L0 -308M-26 -334L-22 -312M26 -334L22 -312', 10, '#c9641a') +
        riga('M-104 -196L-150 -206M-104 -178L-148 -172M104 -196L150 -206M104 -178L148 -172', 6),
      naso: forma('M-13 -200Q0 -208 13 -200Q8 -186 0 -184Q-8 -186 -13 -200z', ROSA, 6),
    },
    cane: {
      o: [0, -250, 40, 42],
      b: [0, -180, 0.72],
      t: [0, -338, 110],
      d: () =>
        forma(UOVO, '#fff1d6') +
        piena('M6 -338Q112 -334 116 -226Q92 -190 50 -200Q2 -216 6 -338z', '#c47a3d') +
        forma('M-74 -330Q-150 -350 -172 -260Q-180 -190 -146 -176Q-112 -180 -108 -262z', '#8a4a22') +
        forma('M74 -330Q150 -350 172 -260Q180 -190 146 -176Q112 -180 108 -262z', '#8a4a22') +
        forma('M-88 -122Q0 -84 88 -122L92 -98Q0 -58 -92 -98z', S, 9) + tondo(0, -80, 17, '#ffc51f', 8),
      naso: piena(ov(0, -204, 22, 15), I) + luce(ov(-7, -209, 6, 4)),
    },
    panda: {
      o: [0, -244, 34, 46],
      b: [0, -180, 0.66],
      t: [0, -338, 120],
      d: () =>
        tondo(-94, -336, 40, I) + tondo(94, -336, 40, I) + forma(UOVO, '#fffaf0') +
        piena('M-118 -168Q0 -120 118 -168Q112 -74 0 -74Q-112 -74 -118 -168z', I) + piena(ov(0, -112, 62, 40), '#fffaf0') +
        `<g transform="rotate(24 -52 -238)">${piena(ov(-52, -236, 38, 50), I)}</g><g transform="rotate(-24 52 -238)">${piena(ov(52, -236, 38, 50), I)}</g>`,
      naso: piena(ov(0, -198, 16, 11), I),
    },
    rana: {
      o: [0, -326, 42, 62],
      b: [0, -222, 1.28],
      t: [0, -320, 60],
      d: () =>
        fuse(['M-138 -180Q-138 -300 0 -300Q138 -300 138 -180Q138 -70 0 -70Q-138 -70 -138 -180z', ov(-62, -322, 54, 60), ov(62, -322, 54, 60)], '#5ccf3f') +
        piena('M-78 -92Q-76 -140 0 -140Q76 -140 78 -92Q40 -76 0 -76Q-40 -76 -78 -92z', '#d8f5a8') +
        [[-112, -214, 10], [112, -214, 10], [-96, -240, 7], [98, -186, 7]].map(x => punto(x[0], x[1], x[2], '#2f9e3a')).join(''),
    },
    polpo: {
      o: [0, -250, 42, 44],
      b: [0, -184, 0.86],
      t: [0, -362, 120],
      g: 1,
      d: () =>
        fuse(['M-132 -230Q-132 -368 0 -368Q132 -368 132 -230Q132 -140 112 -110L-112 -110Q-132 -140 -132 -230z', 'M-116 -140Q-190 -110 -176 -44Q-160 -10 -128 -24Q-140 -60 -100 -84L-40 -110z', 'M116 -140Q190 -110 176 -44Q160 -10 128 -24Q140 -60 100 -84L40 -110z', 'M-84 -124Q-118 -60 -80 -8Q-50 8 -38 -18Q-60 -50 -28 -110z', 'M84 -124Q118 -60 80 -8Q50 8 38 -18Q60 -50 28 -110z', 'M-34 -120Q-34 -40 0 -2Q34 -40 34 -120z'], '#b566f2') +
        riga('M-34 -110Q-46 -60 -36 -26M34 -110Q46 -60 36 -26M-92 -106Q-116 -76 -112 -46M92 -106Q116 -76 112 -46', 7) +
        [[-84, -318, 13], [-50, -342, 9], [96, -300, 11]].map(x => punto(x[0], x[1], x[2], '#e0b3ff')).join(''),
    },
    squalo: {
      o: [0, -258, 38, 44],
      b: [0, -190, 0.94],
      m: 'cattiva',
      t: [4, -392, 60],
      d: () =>
        forma('M96 -250Q190 -250 206 -330Q212 -190 112 -160z', '#4f8fd8') +
        forma('M-116 -84Q-146 -280 6 -426Q150 -284 116 -84Q0 -52 -116 -84z', '#6ab0f0') +
        piena('M-96 -86Q-112 -206 0 -212Q112 -206 96 -86Q0 -62 -96 -86z', '#fffaf0') +
        riga('M-122 -196L-102 -190M-122 -172L-102 -168M122 -196L102 -190M122 -172L102 -168', 7),
    },
    toro: {
      o: [0, -266, 36, 46],
      b: [0, -138, 0.7],
      t: [0, -344, 100],
      d: () =>
        [1, -1].map(k => `<g transform="scale(${k} 1)">${forma('M78 -316Q150 -314 158 -396Q196 -336 158 -286Q128 -262 84 -274z', '#ffe9c2')}${forma('M112 -262Q170 -276 188 -244Q160 -206 112 -222z', '#6b3422')}</g>`).join('') +
        forma('M-124 -200Q-128 -346 0 -346Q128 -346 124 -200Q124 -70 0 -70Q-124 -70 -124 -200z', '#8c4a2f') + piena('M-34 -340Q-40 -300 -14 -308Q-6 -280 10 -306Q38 -298 34 -340Q0 -352 -34 -340z', '#4b2217') +
        forma('M-98 -166Q-98 -220 0 -220Q98 -220 98 -166Q98 -88 0 -88Q-98 -88 -98 -166z', '#e8b48c', 9) + piena(ov(-44, -182, 13, 10), I) + piena(ov(44, -182, 13, 10), I),
      naso: riga('M-22 -178Q-30 -142 0 -140Q30 -142 22 -178', 17) + riga('M-22 -178Q-30 -142 0 -140Q30 -142 22 -178', 7, '#ffc51f'),
    },
    dado: {
      o: [0, -232, 40, 34],
      b: [0, -172, 0.92],
      t: [20, -344, 130],
      a: [[-48, -96], [48, -96]],
      d: () =>
        forma('M-122 -318L-72 -366L166 -366L122 -318z', '#ff7a66') + forma('M122 -318L166 -366L166 -146L122 -92z', '#c81f2b') +
        forma('M-104 -318L104 -318Q122 -318 122 -300L122 -110Q122 -92 104 -92L-104 -92Q-122 -92 -122 -110L-122 -300Q-122 -318 -104 -318z', '#ff3d2e') +
        [[-20, -342], [48, -342], [114, -342]].map(([x, y]) => luce(ov(x, y, 15, 8))).join('') +
        [[144, -300], [144, -232], [144, -166]].map(([x, y]) => luce(ov(x, y, 8, 15))).join('') +
        [[-92, -122], [92, -122], [-92, -288], [92, -288]].map(([x, y]) => punto(x, y, 13, '#fff')).join(''),
    },
    carta: {
      o: [0, -272, 38, 33],
      b: [0, -196, 0.8],
      t: [0, -388, 120],
      s: [[-104, -200], [104, -200]],
      a: [[-44, -78], [44, -78]],
      d: () =>
        forma('M-88 -392L88 -392Q106 -392 106 -374L106 -92Q106 -74 88 -74L-88 -74Q-106 -74 -106 -92L-106 -374Q-106 -392 -88 -392z', '#fffaf0') +
        `<path d="M-84 -370L84 -370L84 -96L-84 -96z" fill="none" stroke="${S}" stroke-width="7"/>` +
        piena('M-102 -376L-44 -376L-44 -310L-102 -310z', '#fffaf0') + riga('M-86 -362L-86 -318M-60 -362L-84 -338L-58 -318', 11, '#ff3d2e') +
        `<g transform="translate(60 -118) scale(1.15)">${piena('M0 16Q-32 -6 -18 -20Q-6 -28 0 -12Q6 -28 18 -20Q32 -6 0 16z', '#ff3d2e')}</g>`,
      capo: () => forma('M-72 -388L-86 -470L-42 -430L0 -486L42 -430L86 -470L72 -388Q0 -404 -72 -388z', '#ffc51f') + tondo(0, -488, 13, '#ff3d2e', 8) + tondo(-88, -474, 11, '#ff3d2e', 8) + tondo(88, -474, 11, '#ff3d2e', 8),
      naso: forma('M0 -214Q-20 -236 -48 -222Q-70 -210 -88 -228Q-84 -186 -44 -186Q-14 -188 0 -206Q14 -188 44 -186Q84 -186 88 -228Q70 -210 48 -222Q20 -236 0 -214z', '#8a4a22', 8),
    },
    fiche: {
      o: [0, -244, 38, 36],
      b: [0, -190, 0.78],
      t: [0, -350, 100],
      d: () =>
        tondo(0, -212, 142, '#b3202c') +
        `<circle cx="0" cy="-212" r="121" fill="none" stroke="#fffaf0" stroke-width="32" stroke-dasharray="63.4 63.4" transform="rotate(-15 0 -212)"/><circle cx="0" cy="-212" r="137" fill="none" stroke="${I}" stroke-width="0"/>` +
        tondo(0, -212, 96, '#fffaf0', 8) + `<circle cx="0" cy="-212" r="80" fill="none" stroke="#b3202c" stroke-width="5"/>`,
    },
    cavallo: {
      o: [-8, -324, 36, 30],
      b: [-74, -226, 0.66],
      t: [26, -404, 80],
      s: [[-70, -140], [84, -150]],
      a: [[-46, -62], [46, -62]],
      c: [-22, -272, 0.9],
      d: () =>
        forma('M20 -404Q150 -396 146 -226Q142 -150 104 -108L40 -108L70 -260z', '#a5612f') + riga('M112 -350Q128 -330 128 -300M100 -286Q122 -262 118 -226', 8, '#7a4219') +
        forma('M-78 -108Q-84 -146 -50 -176Q-92 -156 -134 -174Q-176 -200 -160 -250Q-136 -290 -84 -330Q-76 -392 -28 -402L-22 -456L30 -400Q90 -372 86 -262Q78 -170 86 -108z', '#ffe0ad') +
        piena('M-128 -178Q-170 -202 -156 -246Q-140 -272 -112 -292Q-92 -262 -96 -226Q-100 -190 -128 -178z', '#ffc98a') +
        forma('M-106 -112L106 -112Q118 -112 116 -98L108 -62L-108 -62L-116 -98Q-118 -112 -106 -112z', S) + punto(-140, -244, 8, I) + punto(-118, -256, 7, I),
    },
    pedone: {
      o: [0, -322, 40, 36],
      b: [0, -272, 0.78],
      t: [0, -406, 110],
      s: [[-62, -170], [62, -170]],
      c: [0, -296, 1.14],
      d: () =>
        forma('M-110 -66Q-108 -108 -72 -124Q-46 -160 -44 -230L44 -230Q46 -160 72 -124Q108 -108 110 -66Q0 -50 -110 -66z', '#8a5cf6') + tondo(0, -312, 100, '#8a5cf6') +
        forma('M-66 -232Q0 -212 66 -232Q80 -212 64 -200Q0 -184 -64 -200Q-80 -212 -66 -232z', S, 9) + luce('M-70 -346Q-60 -384 -24 -394Q-16 -386 -26 -376Q-48 -366 -56 -340Q-66 -332 -70 -346z') + riga('M-84 -92Q0 -76 84 -92', 8, '#6a3fd0'),
    },
    bersaglio: {
      o: [0, -240, 40, 38],
      b: [0, -182, 0.9],
      t: [0, -350, 90],
      d: () =>
        tondo(0, -212, 142, I) + punto(0, -212, 126, '#fffaf0') + punto(0, -212, 104, '#ff3d2e') + punto(0, -212, 78, '#ffe08a'),
      capo: () => riga('M84 -300L148 -386', 12) + forma('M136 -372L150 -430L192 -432L200 -396L164 -364z', S, 9) + riga('M150 -390L190 -420', 6),
    },
    domino: {
      o: [0, -302, 40, 36],
      b: [0, -248, 0.8],
      t: [0, -388, 110],
      s: [[-100, -190], [100, -190]],
      a: [[-44, -78], [44, -78]],
      d: () =>
        forma('M-78 -392L78 -392Q102 -392 102 -368L102 -96Q102 -72 78 -72L-78 -72Q-102 -72 -102 -96L-102 -368Q-102 -392 -78 -392z', '#4b3fb0') +
        riga('M-78 -190L78 -190', 9, '#fff') + tondo(0, -190, 10, '#ffc51f', 7) + [[-52, -156], [52, -156], [0, -128], [-52, -100], [52, -100]].map(([x, y]) => punto(x, y, 14, '#fff')).join(''),
    },
    joypad: {
      o: [0, -262, 44, 38],
      b: [0, -204, 0.74],
      t: [0, -332, 110],
      a: [[-44, -128], [44, -128]],
      s: [[-138, -190], [138, -190]],
      d: () =>
        forma('M-92 -330Q0 -346 92 -330Q176 -318 172 -200Q172 -92 128 -90Q92 -90 66 -140Q0 -132 -66 -140Q-92 -90 -128 -90Q-172 -92 -172 -200Q-176 -318 -92 -330z', '#3ec6e8') +
        forma('M-130 -236L-112 -236L-112 -218L-94 -218L-94 -200L-112 -200L-112 -182L-130 -182L-130 -200L-148 -200L-148 -218L-130 -218z', I, 4) +
        tondo(122, -230, 13, '#ffc51f', 7) + tondo(122, -186, 13, '#ff3d2e', 7) + tondo(100, -208, 13, '#5ccf3f', 7) + tondo(144, -208, 13, ROSA, 7) + luce('M-140 -266Q-128 -302 -92 -308Q-82 -300 -94 -292Q-118 -286 -126 -262Q-136 -254 -140 -266z'),
    },
    pizza: {
      o: [0, -276, 40, 38],
      b: [0, -212, 0.86],
      t: [0, -384, 130],
      s: [[-84, -230], [84, -230]],
      a: [[-24, -110], [24, -110]],
      d: () =>
        forma('M-136 -340L136 -340L22 -84Q0 -56 -22 -84z', '#ffd24a') + piena('M-70 -196L-22 -90Q0 -64 10 -90L-30 -196z', '#ffb52e') +
        tondo(-84, -312, 24, '#ff4a32', 0) + tondo(88, -300, 22, '#ff4a32', 0) + tondo(8, -132, 20, '#ff4a32', 0) + forma('M46 -210Q74 -224 84 -196Q58 -186 46 -210z', '#3fae3a', 6) +
        forma('M-150 -330Q-176 -366 -140 -388Q0 -420 140 -388Q176 -366 150 -330Q0 -360 -150 -330z', '#d98a3a') + riga('M-112 -374Q-60 -386 -20 -388', 9, '#f2b469'),
    },
    hamburger: {
      o: [0, -270, 40, 40],
      b: [0, -222, 0.66],
      t: [0, -352, 110],
      d: () =>
        forma('M-124 -128L124 -128Q132 -72 88 -72L-88 -72Q-132 -72 -124 -128z', '#f0a23c') + forma('M-136 -150Q-140 -120 -112 -120L112 -120Q140 -120 136 -150Q132 -168 0 -168Q-132 -168 -136 -150z', '#7a3b1d') +
        forma('M-146 -176Q-120 -132 -92 -158Q-62 -128 -34 -158Q0 -126 32 -158Q62 -128 92 -158Q122 -134 146 -176z', '#5ccf3f', 9) +
        forma('M-138 -176Q-150 -356 0 -356Q150 -356 138 -176Q0 -160 -138 -176z', '#ffb347') + [[-86, -300, -30], [-40, -330, 10], [40, -332, -10], [92, -296, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${piena(ov(0, 0, 10, 6), '#fff3d0')}</g>`).join(''),
    },
    peperoncino: {
      o: [-4, -286, 40, 40],
      b: [-2, -224, 0.86],
      t: [0, -356, 110],
      s: [[-104, -220], [98, -200]],
      a: [[-30, -92], [34, -104]],
      d: () =>
        forma('M-108 -300Q-104 -372 0 -366Q108 -372 110 -286Q112 -190 66 -130Q24 -82 -60 -60Q-98 -52 -88 -72Q-44 -98 -66 -146Q-112 -214 -108 -300z', '#e3242b') +
        piena('M92 -282Q92 -196 50 -146Q16 -108 -34 -88Q44 -100 78 -150Q106 -196 100 -300z', '#a8121f') + luce('M-84 -300Q-80 -336 -50 -344Q-40 -338 -50 -328Q-66 -318 -68 -296Q-78 -288 -84 -300z'),
      capo: () => forma('M-92 -344Q-54 -386 -12 -376Q-10 -424 34 -440Q50 -430 42 -416Q18 -404 20 -374Q64 -384 94 -340Q58 -352 36 -330Q4 -352 -24 -328Q-54 -352 -92 -344z', '#2f8f3f'),
    },
    avocado: {
      o: [0, -286, 38, 32],
      b: [0, -236, 0.72],
      t: [0, -384, 74],
      d: () =>
        forma('M-128 -186Q-126 -250 -88 -296Q-70 -388 0 -390Q70 -388 88 -296Q126 -250 128 -186Q120 -68 0 -68Q-120 -68 -128 -186z', '#2f8f3f') +
        piena('M-106 -182Q-104 -240 -70 -286Q-56 -366 0 -368Q56 -366 70 -286Q104 -240 106 -182Q98 -88 0 -88Q-98 -88 -106 -182z', '#d5ee7f') + tondo(0, -142, 44, '#a5612f', 9) + luce('M-22 -154Q-16 -172 0 -174Q4 -168 -4 -164Q-12 -160 -14 -150Q-20 -146 -22 -154z'),
    },
    birra: {
      o: [-6, -256, 38, 36],
      b: [-6, -200, 0.84],
      t: [-6, -376, 120],
      s: [[-104, -190], [100, -170]],
      d: () =>
        riga('M96 -278Q188 -290 180 -190Q170 -110 96 -130', 46) + riga('M96 -278Q188 -290 180 -190Q170 -110 96 -130', 24, '#e8f3ff') +
        forma('M-112 -320L100 -320L94 -84Q94 -70 80 -70L-92 -70Q-106 -70 -106 -84z', '#ffb81f') + piena('M-94 -300L-70 -300L-66 -100L-90 -100z', '#ffd873') + [[62, -130, 9], [44, -104, 6], [70, -164, 6]].map(x => punto(x[0], x[1], x[2], '#fff0b8')).join('') +
        fuse([ov(-76, -334, 48, 36), ov(-10, -350, 56, 42), ov(66, -334, 50, 36), 'M-112 -330L104 -330L100 -304Q70 -296 60 -270Q48 -258 42 -280Q36 -302 -112 -302z'], '#fffaf0'),
    },
    cocktail: {
      o: [0, -322, 38, 42],
      b: [0, -264, 0.78],
      t: [-10, -392, 120],
      s: [[-78, -282], [78, -282]],
      a: [[-34, -82], [34, -82]],
      c: [0, -290, 0.92],
      d: () =>
        riga('M0 -190L0 -96', 30) + riga('M0 -190L0 -96', 12, '#dff3ff') + forma('M-84 -84Q0 -124 84 -84Q88 -66 0 -66Q-88 -66 -84 -84z', '#dff3ff') +
        riga('M58 -300L132 -452', 14) + riga('M58 -300L132 -452', 5, '#ffe08a') +
        forma('M-164 -392L164 -392L18 -184Q0 -170 -18 -184z', '#dff3ff') + piena('M-134 -366L134 -366L16 -198Q0 -186 -16 -198z', '#f2683c') + piena('M-134 -366L134 -366L120 -346L-120 -346z', '#ffa35c') +
        luce('M-144 -384L-126 -384L-66 -298L-74 -290z'),
      capo: () => tondo(122, -424, 27, '#7fae2e', 9) + punto(130, -428, 9, '#e3242b'),
    },
    patatine: {
      o: [0, -206, 40, 38],
      b: [0, -150, 0.8],
      t: [0, -330, 120],
      s: [[-112, -180], [112, -180]],
      d: () =>
        [[-96, -372, -12], [-58, -412, -6], [-18, -388, 3], [24, -420, -3], [62, -386, 7], [98, -360, 13]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} -200)">${forma(`M${x - 19} ${y}L${x + 19} ${y}L${x + 19} -220L${x - 19} -220z`, '#ffd24a', 9)}</g>`).join('') +
        forma('M-126 -290Q0 -226 126 -290L104 -84Q102 -70 88 -70L-88 -70Q-102 -70 -104 -84z', '#ff3d2e') + piena('M-108 -112L108 -112L104 -86Q102 -76 88 -76L-88 -76Q-102 -76 -104 -86z', '#ffc51f'),
    },
    uovo: {
      o: [0, -232, 38, 34],
      b: [0, -178, 0.8],
      t: [0, -312, 100],
      d: () =>
        forma('M-150 -190Q-176 -262 -112 -290Q-90 -360 -18 -340Q56 -384 104 -322Q176 -304 156 -224Q178 -146 112 -118Q72 -56 0 -78Q-72 -56 -106 -110Q-162 -126 -150 -190z', '#fffaf0') +
        tondo(0, -208, 94, '#ffc51f') + luce('M-66 -234Q-58 -268 -26 -282Q-16 -276 -24 -266Q-44 -256 -50 -230Q-60 -222 -66 -234z'),
    },
    discoteca: {
      o: [0, -240, 42, 40],
      b: [0, -178, 0.88],
      t: [0, -350, 90],
      d: () => {
        let q = '';
        const C = ['#9fd8ff', '#c9b8ff', '#ffb8dc', '#dff3ff', '#7fb8f0'];
        for (let r = -2; r < 3; r++)
          for (let k = -3; k < 4; k++) {
            const x = k * 40 * (1 - Math.abs(r) * 0.09);
            if (Math.hypot(x, r * 50) < 122) q += piena(ov(x, -212 + r * 50, 17, 21), C[(k * 3 + r * 7 + 28) % 5]);
          }
        return tondo(0, -212, 140, '#6f86d6') + q + luce('M-104 -276L-96 -300L-88 -276L-64 -268L-88 -260L-96 -236L-104 -260L-128 -268z') + luce('M92 -314L98 -332L104 -314L122 -308L104 -302L98 -284L92 -302L74 -308z');
      },
      capo: () => forma('M-24 -350L24 -350L20 -380L-20 -380z', '#b9c4e6', 9) + riga('M0 -382L0 -420', 9),
    },
    vinile: {
      o: [0, -270, 38, 36],
      b: [0, -214, 0.8],
      t: [0, -350, 100],
      d: () => tondo(0, -212, 142, '#2f2760') + `<g fill="none" stroke="#574b99" stroke-width="6"><circle cx="0" cy="-212" r="120"/><circle cx="0" cy="-212" r="104"/></g>` + tondo(0, -212, 84, S, 8) + punto(0, -148, 8, I) + riga('M-118 -258Q-104 -300 -66 -324M118 -166Q104 -124 66 -100', 9, '#8f84d6'),
    },
    radio: {
      o: [0, -216, 46, 80],
      b: [0, -160, 0.72],
      t: [0, -318, 120],
      s: [[-156, -190], [156, -190]],
      d: () =>
        riga('M-104 -316L-104 -358Q-104 -374 -88 -374L88 -374Q104 -374 104 -358L104 -316', 34) + riga('M-104 -316L-104 -358Q-104 -374 -88 -374L88 -374Q104 -374 104 -358L104 -316', 14, '#ffb81f') +
        forma('M-136 -316L136 -316Q158 -316 158 -294L158 -108Q158 -86 136 -86L-136 -86Q-158 -86 -158 -108L-158 -294Q-158 -316 -136 -316z', '#ff8a1c') + tondo(-80, -206, 62, '#ffe6c4', 9) + tondo(80, -206, 62, '#ffe6c4', 9) +
        forma('M-44 -300L44 -300L44 -276L-44 -276z', '#fffaf0', 7) + riga('M6 -296L6 -280', 6, '#ff3d2e') + [-128, -96, 96, 128].map(x => punto(x, -292, 9, I)).join(''),
    },
    fantasma: {
      o: [0, -276, 42, 38],
      b: [0, -206, 0.8],
      m: 'o',
      t: [0, -376, 100],
      s: [[-112, -200], [112, -200]],
      g: 1,
      d: () => forma('M-122 -60Q-130 -380 0 -382Q130 -380 122 -60Q122 -26 94 -44Q70 -66 48 -36Q24 -4 0 -36Q-24 -66 -48 -36Q-74 -4 -96 -36Q-122 -60 -122 -60z', '#ece6ff') + piena('M-108 -90Q-60 -120 20 -100Q90 -90 114 -200L112 -70Q100 -40 72 -66Q46 -58 34 -34Q10 -14 -12 -54Q-40 -70 -60 -36Q-86 -20 -104 -50z', '#cfc4f5'),
    },
    teschio: {
      o: [0, -258, 34, 52],
      b: [0, -142, 0.9],
      m: 'denti',
      t: [0, -372, 116],
      s: [[-96, -150], [96, -150]],
      a: [[-40, -78], [40, -78]],
      d: () =>
        fuse(['M-134 -256Q-134 -382 0 -382Q134 -382 134 -256Q134 -192 92 -170L-92 -170Q-134 -192 -134 -256z', 'M-84 -190L84 -190L78 -92Q74 -72 52 -72L-52 -72Q-74 -72 -78 -92z'], '#fff6e0') +
        piena('M108 -330Q122 -236 60 -186L92 -176Q130 -200 128 -262Q126 -304 108 -330z', '#e2d3b4') + piena('M-18 -196L0 -230L18 -196Q0 -186 -18 -196z', I) +
        piena(ov(-52, -256, 45, 48), I) + piena(ov(52, -256, 45, 48), I) + riga('M-60 -356L-40 -334L-52 -318', 6, '#b9a98a'),
    },
    alieno: {
      o: [0, -250, 72, 0],
      b: [0, -164, 0.86],
      t: [0, -350, 100],
      d: () =>
        riga('M-54 -334Q-84 -390 -96 -410M54 -334Q84 -390 96 -410', 12) + tondo(-100, -418, 20, S, 9) + tondo(100, -418, 20, S, 9) +
        forma('M-138 -250Q-138 -356 0 -356Q138 -356 138 -250Q132 -70 0 -70Q-132 -70 -138 -250z', '#b9e62e') + piena(ov(-98, -200, 12, 9), '#8cbf12') + piena(ov(102, -192, 14, 10), '#8cbf12') + piena(ov(92, -300, 10, 7), '#8cbf12') + piena(ov(-78, -118, 12, 9), '#8cbf12'),
    },
    cactus: {
      o: [0, -280, 40, 36],
      b: [0, -222, 0.84],
      t: [0, -386, 96],
      s: [[-84, -190], [84, -190]],
      d: () =>
        fuse(['M-88 -130L-88 -300Q-88 -392 0 -392Q88 -392 88 -300L88 -130z', 'M80 -262L122 -262Q124 -262 124 -282L124 -318Q144 -346 166 -318L166 -260Q164 -214 122 -212L80 -212z'], '#35b06a') +
        riga('M-56 -352L-56 -330M58 -350L58 -330M-66 -180L-54 -186M62 -180L74 -174M0 -160L10 -166M144 -286L146 -270', 7, '#d5f5c8') +
        forma('M-104 -150L104 -150L86 -80Q84 -70 72 -70L-72 -70Q-84 -70 -86 -80z', '#e0703c') + forma('M-114 -172L114 -172L114 -140L-114 -140z', '#f08a52'),
      capo: () => [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r} 40 -398)">${forma(ov(40, -420, 13, 18), ROSA, 7)}</g>`).join('') + tondo(40, -398, 11, '#ffc51f', 6),
    },
    diavolo: {
      o: [0, -254, 40, 40],
      b: [0, -190, 0.9],
      t: [0, -338, 100],
      d: () =>
        riga('M100 -110Q190 -80 204 -170Q210 -214 184 -232', 24) + riga('M100 -110Q190 -80 204 -170Q210 -214 184 -232', 9, '#d8232e') + forma('M184 -276L214 -222L158 -222z', '#d8232e', 9) +
        forma(UOVO, '#d8232e') + piena('M96 -290Q112 -170 40 -92Q116 -110 118 -204Q118 -258 96 -290z', '#a01222') +
        [1, -1].map(k => `<g transform="scale(${k} 1)">${forma('M34 -336Q54 -352 84 -350Q112 -376 104 -424Q150 -372 118 -316Q104 -296 78 -300z', '#ffe9c2')}</g>`).join(''),
      naso: forma('M-20 -146Q0 -154 20 -146Q22 -104 0 -88Q-22 -104 -20 -146z', I, 4),
    },
    // da qui in poi: solo nelle copertine, non si scelgono
    pallina: {
      o: [0, -262, 40, 35],
      b: [0, -214, 0.74],
      t: [0, -338, 110],
      d: () =>
        tondo(0, -210, 136, '#ffc51f') + piena('M-128 -180Q-80 -92 24 -100Q100 -112 130 -190Q124 -84 0 -79Q-104 -84 -128 -180z', '#f29a12') +
        luce('M-96 -262Q-84 -306 -42 -324Q-30 -318 -40 -306Q-70 -290 -80 -256Q-90 -246 -96 -262z') + tondo(0, -126, 44, '#fff', 8) +
        riga('M-2 -122Q-28 -118 -28 -134Q-28 -148 -15 -148Q-2 -148 -2 -134Q-2 -110 -20 -106M20 -148Q8 -148 8 -127Q8 -106 20 -106Q32 -106 32 -127Q32 -148 20 -148z', 9),
      capo: () => forma('M-62 -330L6 -470L72 -330Q4 -306 -62 -330z', S) + riga('M-38 -372L34 -396M-18 -416L18 -430', 13, '#fff') + forma('M-62 -330L6 -470L72 -330Q4 -306 -62 -330z', 'none') + tondo(6, -474, 20, ROSA, 9),
    },
    robot: {
      o: [0, -262, 40, 44],
      b: [0, -150, 0.8],
      m: 'ansia',
      t: [0, -342, 120],
      s: [[-124, -180], [124, -180]],
      a: [[-50, -80], [50, -80]],
      d: () =>
        tondo(-128, -250, 26, S) + tondo(128, -250, 26, S) + forma('M-96 -346L96 -346Q126 -346 126 -316L126 -104Q126 -74 96 -74L-96 -74Q-126 -74 -126 -104L-126 -316Q-126 -346 -96 -346z', '#a9bfe0') +
        forma('M-82 -318L82 -318Q100 -318 100 -300L100 -224Q100 -206 82 -206L-82 -206Q-100 -206 -100 -224L-100 -300Q-100 -318 -82 -318z', '#33296e', 8) + punto(-104, -96, 7, I) + punto(104, -96, 7, I),
      capo: () => riga('M0 -350L0 -404', 12) + tondo(0, -414, 20, '#ff3d2e', 9),
    },
    trofeo: {
      o: [0, -290, 40, 38],
      b: [0, -230, 0.84],
      t: [0, -378, 130],
      s: [[-70, -170], [70, -170]],
      c: [0, -270, 0.94],
      d: () =>
        [1, -1].map(k => `<g transform="scale(${k} 1)">${riga('M112 -350Q186 -360 176 -290Q160 -232 92 -224', 38)}${riga('M112 -350Q186 -360 176 -290Q160 -232 92 -224', 17, '#ffb81f')}</g>`).join('') +
        forma('M-26 -190L26 -190L34 -122L-34 -122z', '#e89a10') + forma('M-124 -376L124 -376Q128 -180 0 -168Q-128 -180 -124 -376z', '#ffc51f') + piena('M20 -178Q110 -200 116 -366L88 -366Q92 -230 20 -178z', '#f0a010') + forma('M-134 -390L134 -390L134 -364L-134 -364z', '#ffd95c') +
        forma('M-84 -126L84 -126L92 -66L-92 -66z', S) + piena('M-38 -108L38 -108L38 -86L-38 -86z', '#ffd95c'),
    },
  };
  const NOMI = Object.keys(CORPI);
  // il carattere di ognuno. p: colore delle palpebre; e: come le tiene (vedi SGUARDI); m: la bocca quando non succede niente
  for (const [k, p, e, m] of [
    ['oca', '#fffaf0', 'duro'],
    ['gatto', '#ff9d3c', 'sornione', 'ghigno'],
    ['cane', '#e0a566', 'stanco', 'stecchino'],
    ['panda', '#2b2256', 'stanco', 'boh'],
    ['rana', '#5ccf3f', 'sornione', 'ghigno'],
    ['polpo', '#a855e8', 'scettico', 'ghigno'],
    ['squalo', '#6ab0f0', 'duro', 'cattiva'],
    ['toro', '#8c4a2f', 'duro', 'ghigno'],
    ['dado', '#ff3d2e', 'scettico', 'ghigno'],
    ['carta', '#fffaf0', 'sornione', 'ghigno'],
    ['fiche', '#fffaf0', 'duro', 'stecchino'],
    ['cavallo', '#ffe0ad', 'stanco', 'ghigno'],
    ['pedone', '#8a5cf6', 'scettico', 'ghigno'],
    ['bersaglio', '#ffe08a', 'stanco', 'ansia'],
    ['domino', '#4b3fb0', 'sornione', 'ghigno'],
    ['joypad', '#3ec6e8', 'duro', 'cattiva'],
    ['pizza', '#ffd24a', 'sornione', 'ride'],
    ['hamburger', '#ffb347', 'scettico', 'ghigno'],
    ['peperoncino', '#e3242b', 'duro', 'cattiva'],
    ['avocado', '#d5ee7f', 'stanco', 'ghigno'],
    ['birra', '#ffb81f', 'sornione', 'ride'],
    ['cocktail', '#f2683c', 'sornione', 'ghigno'],
    ['patatine', '#ff3d2e', 'scettico', 'stecchino'],
    ['uovo', '#ffc51f', 'stanco', 'boh'],
    ['discoteca', '#6f86d6', 'sornione', 'ghigno'],
    ['vinile', '#574b99', 'sornione', 'stecchino'],
    ['radio', '#ffe6c4', 'duro', 'ghigno'],
    ['fantasma', '#ece6ff', 'stanco', 'o'],
    ['teschio', '#fff6e0', 'sornione', 'denti'],
    ['alieno', '#b9e62e', 'stanco', 'ghigno'],
    ['cactus', '#35b06a', 'scettico', 'stecchino'],
    ['diavolo', '#d8232e', 'duro', 'cattiva'],
    ['pallina', '#ffc51f', 'scettico', 'ghigno'],
    ['trofeo', '#ffc51f', 'sornione', 'ride'],
    ['robot', '#4d4396', 'stanco', 'ansia'],
  ])
    Object.assign(CORPI[k], { p, e, m: m || CORPI[k].m });

  // le facce: occhi a spicchio, come nei cartoni degli anni Trenta, ma con le palpebre: è gente che ha fatto tardi.
  // Per ogni occhio (sinistro, destro) dove arriva la palpebra, da -1 (tutto aperto) a 1: [esterno, interno]. b: sopracciglia; o: occhiaie
  const SGUARDI = {
      sornione: { l: [[-0.05, -0.3], [-0.05, -0.3]] },
      duro: { l: [[-0.72, 0], [-0.72, 0]], b: [[-10, 12], [-10, 12]] },
      stanco: { l: [[0.12, -0.08], [0.12, -0.08]], o: 1 },
      scettico: { l: [[0, -0.02], [-1, -1]], b: [[4, 6], [-6, -26]] },
    },
    occhio = (x, y, r, [gx, gy], chiusi, p, l, b, borsa, verso) => {
      if (chiusi) return riga(`M${x - r * 0.62} ${y + 4}Q${x} ${y + (chiusi === 'su' ? -r * 0.75 : r * 0.6)} ${x + r * 0.62} ${y + 4}`, 11);
      const w = r * 0.68,
        // la palpebra è il pezzo di occhio sopra una corda, storta da fuori a dentro
        [ya, yb] = l ? (verso > 0 ? [l[1], l[0]] : l) : [-1, -1],
        X = v => w * Math.sqrt(Math.max(0, 1 - v * v)),
        c = v => v.toFixed(1),
        palpebra = l && Math.max(ya, yb) > -0.95 ? forma(`M${c(-X(ya))} ${c(ya * r)}A${w} ${r} 0 ${ya + yb > 0 ? 1 : 0} 1 ${c(X(yb))} ${c(yb * r)}Q0 ${c(((ya + yb) / 2) * r + r * 0.12)} ${c(-X(ya))} ${c(ya * r)}z`, p, 8) : '',
        [ba, bb] = b ? (verso > 0 ? [b[1], b[0]] : b) : [0, 0];
      return `<g transform="translate(${x} ${y})">${borsa ? riga(`M${c(-w * 0.7)} ${c(r + 9)}Q0 ${c(r + 19)} ${c(w * 0.7)} ${c(r + 9)}`, 5) : ''}${forma(ov(0, 0, w, r), '#fff', 8)}<g transform="translate(${gx * r * 0.22} ${gy * r * 0.28})">${piena(ov(0, r * 0.18, r * 0.4, r * 0.62), I)}${piena(`M0 ${r * 0.1}L${r * 0.5} ${-r * 0.55}L${r * 0.62} ${-r * 0.02}z`, '#fff')}</g>${palpebra}${b ? riga(`M${c(-w - 2)} ${c(-r - 12 + ba)}L${c(w + 2)} ${c(-r - 12 + bb)}`, 13) : ''}</g>`;
    },
    BOCCHE = {
      ride: forma('M-46 0Q0 14 46 0Q40 50 0 52Q-40 50 -46 0z', GOLA, 8) + piena('M-24 40Q0 18 26 38Q12 48 0 48Q-14 48 -24 40z', ROSA),
      o: forma(ov(0, 22, 19, 25), GOLA, 8) + piena(ov(0, 36, 11, 8), ROSA),
      ansia: forma('M-44 12Q-30 2 -16 12T12 12T44 12L42 40Q28 30 14 40T-16 40T-42 40z', '#fff', 8) + riga('M-15 14L-15 38M14 13L14 39', 6),
      urla: forma('M-52 -4Q0 -30 52 -4Q62 70 0 78Q-62 70 -52 -4z', GOLA, 8) + piena('M-30 58Q0 26 32 56Q16 72 0 72Q-18 72 -30 58z', ROSA) + luce('M-42 -4Q0 -22 42 -4L38 8Q0 -6 -38 8z'),
      cattiva: forma('M-62 0Q-20 26 62 -16Q56 46 4 54Q-44 52 -62 0z', '#fff', 8) + riga('M-32 12L-26 42M0 14L4 52M32 2L38 34', 6),
      boh: riga('M-26 26Q0 8 26 26', 10),
      ghigno: riga('M-40 14Q-2 34 38 4M30 -6Q44 0 46 14', 10),
      stecchino: riga('M20 20L78 -4', 13) + riga('M20 20L78 -4', 5, '#ffe0ad') + riga('M-40 14Q-2 34 38 8', 10),
      denti: forma('M-52 0Q0 14 52 0L50 34Q0 48 -50 34z', '#fff', 8) + riga('M-26 6L-25 38M0 8L0 42M26 6L25 38', 6),
    },
    // quando si spaventa o fa festa spalanca gli occhi
    SVEGLIO = ['urla', 'ansia', 'o'],
    viso = (C, { bocca, guarda = [0, 0], chiusi }) => {
      const [x, y, r, d] = C.o,
        b = bocca || C.m || 'ride',
        g = bocca && SVEGLIO.includes(bocca) ? {} : SGUARDI[C.e] || {},
        uno = (i, X) => occhio(X, y, r, guarda, chiusi, C.p, g.l?.[i], g.b?.[i], g.o, i ? 1 : -1);
      return (
        (d ? uno(0, x - d) : '') + uno(1, x + d) +
        (C.viso ? C.viso(b) : C.b ? `<g transform="translate(${C.b[0]} ${C.b[1]}) scale(${C.b[2]})">${BOCCHE[b]}</g>` : '') + (C.naso || '')
      );
    };
  // i cappelli che si possono scegliere: disegnati largo 100 e appoggiati in (0,0)
  const CAPPELLI = {
    corona: forma('M-52 4L-62 -64L-30 -30L0 -76L30 -30L62 -64L52 4Q0 -10 -52 4z', '#ffc51f') + tondo(0, -78, 9, '#ff3d2e', 7) + tondo(-63, -67, 8, '#ff3d2e', 7) + tondo(63, -67, 8, '#ff3d2e', 7),
    occhiali: { d: forma('M-66 -20L66 -20L62 4Q56 26 32 26Q10 24 6 -2L-6 -2Q-10 24 -32 26Q-56 26 -62 4z', I, 8) + riga('M-50 -8L-34 10M22 -8L38 10', 6, '#8f86c9') },
    cravatta: forma('M36 -22L70 -34L92 34L66 74L48 40z', '#c81f2b', 9) + riga('M50 6L78 -6M60 34L86 18', 7, '#ffc51f') + forma('M-60 -10Q0 -38 60 -20L56 6Q0 -10 -56 14z', '#c81f2b', 9) + forma('M28 -30L58 -32L56 2L34 2z', '#e84a4a', 8),
    paralume: forma('M-34 -96L34 -96L70 2Q0 22 -70 2z', '#ffd95c') + riga('M-18 -90L-34 2M18 -90L34 2', 6, '#e39a00') + riga('M-66 -4Q0 14 66 -4', 8, '#c81f2b') + forma('M-34 -96L34 -96L70 2Q0 22 -70 2z', 'none'),
    ghiaccio: forma('M-58 2Q-74 -46 -20 -58L20 -58Q74 -46 58 2Q0 20 -58 2z', '#7cc4ea') + luce('M-44 -14Q-46 -36 -26 -42Q-18 -38 -26 -30Q-34 -26 -34 -12Q-40 -6 -44 -14z') + forma('M-24 -58L24 -58L20 -78L-20 -78z', '#e8f3ff', 9),
    corna: [1, -1].map(k => `<g transform="scale(${k} 1)">${forma('M22 6Q26 -30 58 -40Q66 -60 60 -82Q92 -54 78 -14Q68 8 54 14z', '#ff3d2e')}</g>`).join(''),
  };
  const occhiali = (C, h) => {
    if (!CAPPELLI[h]?.d) return '';
    const [x, y, r, d] = C.o;
    return `<g transform="translate(${x} ${y}) scale(${(Math.max(60, d + r) / 56).toFixed(2)})">${CAPPELLI[h].d}</g>`;
  };
  const testa = (C, h) => {
    const c = CAPPELLI[h];
    if (!c) return C.capo?.() || '';
    const [x, y, w] = C.t;
    // gli occhiali vanno sugli occhi, il resto sulla testa (e quello che ha già in testa resta)
    if (c.d) return C.capo?.() || '';
    return `<g transform="translate(${x} ${y}) scale(${Math.max(0.8, w / 100)})">${c}</g>`;
  };

  // un arto di gomma, dalla spalla alla mano
  const curva = (a, b, p) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return `M${a[0]} ${a[1]}Q${((a[0] + b[0]) / 2 - (dy / l) * p).toFixed(1)} ${((a[1] + b[1]) / 2 + (dx / l) * p).toFixed(1)} ${b[0]} ${b[1]}`;
  };
  const guanto =
      fuse(['M-24 4Q-30 -26 -8 -28Q26 -34 28 0Q26 26 0 26Q-20 24 -24 4z', ov(-20, -26, 11, 20), ov(2, -36, 11.5, 21), ov(24, -26, 11, 19), 'M-22 10Q-50 4 -44 -14Q-34 -20 -20 -6z'], '#fffaf0', 8) + riga('M-9 -12L-8 -24M12 -13L12 -25', 6),
    pugno = fuse([ov(0, 0, 30, 27)], '#fffaf0', 8) + riga('M-10 -20L-9 -4M8 -21L8 -5', 6),
    scarpa = forma('M-20 -6Q-22 -36 4 -36Q22 -34 28 -20Q58 -20 60 0Q60 6 52 6L-14 6Q-22 6 -20 -6z', S, 9) + riga('M-18 -4L58 -4', 6),
    zampa = forma('M-14 -12L10 -12Q48 -14 62 8Q30 14 -18 8z', '#ff8a1c', 9);
  // il boccale nella mano destra, dietro alle dita
  const boccale = riga('M30 -58Q66 -62 62 -26Q58 2 28 -4', 18) + riga('M30 -58Q66 -62 62 -26Q58 2 28 -4', 7, '#e8f3ff') + forma('M-36 -78L34 -78L30 22L-32 22z', '#ffb81f', 8) + fuse([ov(-24, -82, 18, 14), ov(2, -88, 20, 16), ov(26, -82, 16, 13)], '#fffaf0', 7);
  // il telefono tenuto con due mani: si vede il dietro
  const telefono = forma('M-34 -186L34 -186Q46 -186 46 -174L46 -66Q46 -54 34 -54L-34 -54Q-46 -54 -46 -66L-46 -174Q-46 -186 -34 -186z', '#4a3fa0', 9) + tondo(-26, -166, 8, '#8f86c9', 5);
  // le pose: dove vanno le mani (sinistra e destra), quanto si piega il braccio, quanto gira il guanto, che faccia fa
  const POSE = {
    fermo: { m: [[-176, -120], [176, -120]], p: [26, -26], g: [-150, 150] },
    saluta: { m: [[-176, -120], [196, -330]], p: [26, 34], g: [-150, 14] },
    esulta: { m: [[-196, -400], [196, -400]], p: [-40, 40], g: [-12, 12], salta: 46 },
    regge: { m: [[-104, -560], [104, -560]], p: [-46, 46], g: [-6, 6], bocca: 'ansia', guarda: [0, -1] },
    paura: { m: [[-92, -190], [92, -190]], p: [70, -70], g: [-20, 20], bocca: 'ansia' },
    triste: { m: [[-150, -64], [150, -64]], p: [14, -14], g: [-170, 170], bocca: 'boh', guarda: [0, 1] },
    indica: { m: [[-250, -230], [150, -120]], p: [-14, -60], g: [-80, 150] },
    brinda: { m: [[-122, -130], [186, -330]], p: [90, 40], g: [-130, 8], tiene: 'boccale', bocca: 'ride' },
    scrive: { m: [[-50, -116], [50, -116]], p: [56, -56], g: [-20, 20], pugni: 1, davanti: 1, guarda: [0, 1] },
    fianchi: { m: [[-122, -130], [122, -130]], p: [90, -90], g: [-130, 130] },
  };
  // la figura intera, come stringa SVG. tipo: numero o nome; o: { posa, bocca, guarda, chiusi, cappello }
  const intero = (tipo, o = {}) => {
    const C = CORPI[tipo] || CORPI[NOMI[tipo % NOMI.length]],
      A = { ...POSE[o.posa || 'fermo'], ...Object.fromEntries(Object.entries(o).filter(x => x[1] != null)) },
      sp = C.s || [[-124, -190], [124, -190]],
      an = C.a || [[-48, -78], [48, -78]],
      su = A.salta || 0;
    const gambe = C.g
        ? ''
        : an
            .map((a, i) => {
              const x = i ? 52 : -52,
                d = curva([a[0], a[1] - su], [x, -24 - su * 0.55], i ? 12 : -12);
              return `${riga(d, C.ala ? 30 : 20)}${C.ala ? riga(d, 13, '#ff8a1c') : ''}<g transform="translate(${x} ${-8 - su * 0.55}) scale(${i ? 1 : -1} 1)">${C.ala ? zampa : scarpa}</g>`;
            })
            .join(''),
      braccia = sp
        .map((a, i) => {
          const d = curva(a, A.m[i], A.p[i]);
          return `<g class="br${i}" style="transform-origin:${a[0]}px ${a[1]}px">${C.ala ? riga(d, 56) + riga(d, 36, '#fffaf0') : `${riga(d, 20)}<g transform="translate(${A.m[i]}) rotate(${A.g[i]}) scale(${i ? 1.25 : -1.25} 1.25)">${i && A.tiene ? boccale : ''}${A.pugni || (i && A.tiene) ? pugno : guanto}</g>`}</g>`;
        })
        .join('');
    return `<ellipse cx="0" cy="4" rx="${150 - su}" ry="${20 - su / 6}" fill="${I}" opacity=".22"/><g class="figsu">${gambe}<g transform="translate(0 ${-su})">${C.g ? '<g class="aria">' : ''}<g class="corpo">${C.d(A.bocca || C.m || 'ride')}${testa(C, o.cappello)}${viso(C, A)}${occhiali(C, o.cappello)}</g>${A.davanti ? telefono : ''}${braccia}${C.g ? '</g>' : ''}</g></g>`;
  };
  // solo il busto, per i bolli: c è il centro e la misura dell'inquadratura
  const busto = (tipo, h) => {
    const C = CORPI[NOMI[tipo % NOMI.length]];
    return C.d(C.m || 'ride') + testa(C, h) + viso(C, {}) + occhiali(C, h);
  };
  const quadro = tipo => CORPI[NOMI[tipo % NOMI.length]].c || [0, -218, 1];
  return { NOMI, CORPI, CAPPELLI, POSE, BOCCHE, intero, busto, quadro, forma, riga, piena, tondo, ov, fuse, curva, I, guanto };
})();
