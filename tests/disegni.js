// Disegna le copertine dei giochi (figure/*.svg) e le reazioni (reazioni/*.svg) coi personaggi di js/comune/personaggi.js e gli oggetti qui sotto.
// uso: node tests/disegni.js [gioco,gioco]   poi node tests/disegni.js foglio  fa vedere tutto in una pagina (tests/out/disegni.html)
// Il foglio è 560 × 420: la scena sta in basso, perché nella scheda sopra ci sono il nome e la frase.
const fs = require('fs'),
  path = require('path'),
  QUI = path.join(__dirname, '..');
const P = new Function(fs.readFileSync(path.join(QUI, 'js/comune/personaggi.js'), 'utf8') + ';return Personaggi')(),
  LETTERE = JSON.parse(fs.readFileSync(path.join(__dirname, 'lettere-insegna.json'), 'utf8'));
const { forma, riga, piena, tondo, ov, I, guanto, fuse } = P;
const R = '#ff3d2e',
  A = '#ff8a1c',
  G = '#ffc51f',
  L = '#8fd12f',
  V = '#1fae5a',
  T = '#14bdb8',
  C = '#4db8ff',
  B = '#2a6df0',
  W = '#8a5cf6',
  F = '#d64fd0',
  K = '#ff8db4',
  N = '#fffaf0',
  S = '#2f2760',
  M = '#8a4a22';
const f1 = x => +x.toFixed(1);
// sposta, ruota, ingrandisci
const m = (x, y, s, r, d) =>
  `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${d}</g>`;
// un personaggio: x dei piedi, y dei piedi, grandezza, colore, e come in Personaggi.intero (r: gradi)
const p = (nome, x, y, s, col, o = {}) =>
  `<g transform="translate(${x} ${y}) scale(${o.gira ? -s : s} ${s})${o.r ? ` rotate(${o.r})` : ''}" style="--s:${col}">${P.intero(nome, o)}</g>`;
// solo il corpo, che spunta: senza gambe e braccia
const mezzo = (nome, x, y, s, col, r = 0, o = {}) =>
  m(x, y, s, r, `<g style="--s:${col}">${P.busto(P.NOMI.indexOf(nome), o.cappello)}</g>`);
// una scritta con le lettere delle insegne, centrata in (x, y): contorno se c'è
const t = (s, x, y, g, col = N, w = 0, r = 0) => {
  let a = 0;
  const L1 = [...s]
      .map(c => {
        if (c === ' ') return ((a += 300), '');
        const [av, d] = LETTERE[c],
          q = `<path transform="translate(${a} 0)" d="${d}"/>`;
        a += av;
        return q;
      })
      .join(''),
    k = g / 1000;
  return `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k}) translate(${f1(-a / 2)} 350)" fill="${col}">${w ? `<g fill="${I}" stroke="${I}" stroke-width="${f1((w * 2) / k)}" stroke-linejoin="round"><g>${L1}</g><g transform="translate(0 ${f1((w * 0.8) / k)})">${L1}</g></g>` : ''}${L1}</g>`;
};
const rett = (x, y, w, h, r, c, sp = 7) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${I}" stroke-width="${sp}" stroke-linejoin="round"/>`,
  pieno = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
// --- oggetti, centrati in (0,0) ---
const carta = (dentro, c = N, w = 84, h = 120) => rett(-w / 2, -h / 2, w, h, 12, c) + dentro;
const CUORE = 'M0 30Q-44 0 -34 -22Q-20 -38 0 -16Q20 -38 34 -22Q44 0 0 30z',
  PICCHE = 'M0 -34Q42 4 32 18Q18 30 6 12L14 34L-14 34L-6 12Q-18 30 -32 18Q-42 4 0 -34z',
  FIORI = 'M-12 0A15 15 0 1 1 -6 -16A15 15 0 1 1 6 -16A15 15 0 1 1 12 0A12 12 0 0 1 4 4L12 32L-12 32L-4 4A12 12 0 0 1 -12 0z',
  QUADRI = 'M0 -34L26 0L0 34L-26 0z';
const cfr = (v, seme, c) => carta(t(v, -22, -36, 34, c) + m(6, 14, 1, 0, piena(seme, c)));
const dado = (n, c = N) => {
  const q = {
    1: [[0, 0]],
    2: [
      [-20, -20],
      [20, 20],
    ],
    3: [
      [-22, -22],
      [0, 0],
      [22, 22],
    ],
    4: [
      [-20, -20],
      [20, -20],
      [-20, 20],
      [20, 20],
    ],
    5: [
      [-22, -22],
      [22, -22],
      [-22, 22],
      [22, 22],
      [0, 0],
    ],
    6: [
      [-20, -24],
      [20, -24],
      [-20, 0],
      [20, 0],
      [-20, 24],
      [20, 24],
    ],
  }[n];
  return (
    rett(-44, -44, 88, 88, 18, c) +
    q.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${c === N ? I : '#fff'}"/>`).join('')
  );
};
const nuvola = (d, c = N, w = 170, h = 96, coda = 1) =>
  forma(
    `M${-w / 2 + 24} ${-h / 2}L${w / 2 - 24} ${-h / 2}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 24}L${w / 2} ${h / 2 - 24}Q${w / 2} ${h / 2} ${w / 2 - 24} ${h / 2}L${coda * 10 + 22} ${h / 2}L${coda * 34} ${h / 2 + 34}L${coda * 10 - 16} ${h / 2}L${-w / 2 + 24} ${h / 2}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 24}L${-w / 2} ${-h / 2 + 24}Q${-w / 2} ${-h / 2} ${-w / 2 + 24} ${-h / 2}z`,
    c,
    7,
  ) + d;
const orologio = d =>
  rett(-14, -98, 28, 24, 6, N) +
  m(52, -62, 1, 42, rett(-10, -14, 20, 24, 5, N)) +
  tondo(0, 0, 78, R, 8) +
  tondo(0, 0, 58, N, 7) +
  d;
const stella = (r1, r2, n, g = 0) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = g + (i * Math.PI) / n - Math.PI / 2,
      r = i % 2 ? r2 : r1;
    d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`;
  }
  return d + 'z';
};
const spicchi = (r, n, col, dentro = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2,
      b = a + (2 * Math.PI) / n;
    return `<path d="M${f1(Math.cos(a) * dentro)} ${f1(Math.sin(a) * dentro)}L${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}A${r} ${r} 0 0 1 ${f1(Math.cos(b) * r)} ${f1(Math.sin(b) * r)}L${f1(Math.cos(b) * dentro)} ${f1(Math.sin(b) * dentro)}z" fill="${col[i % col.length]}" stroke="${I}" stroke-width="4"/>`;
  }).join('');
const moneta = (r = 34, c = G) =>
  tondo(0, 0, r, c, 7) + `<circle r="${r * 0.62}" fill="none" stroke="#e39a00" stroke-width="5"/>`;
const fiche = (c, r = 38) =>
  tondo(0, 0, r, c, 7) +
  `<circle r="${r - 9}" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="${f1(((r - 9) * Math.PI) / 6)} ${f1(((r - 9) * Math.PI) / 6)}"/>` +
  `<circle r="${r - 19}" fill="${N}"/>`;
const mic =
  riga('M0 40L0 110', 26) +
  riga('M0 40L0 110', 12, '#8f86c9') +
  tondo(0, 0, 40, '#cfd6ea', 8) +
  riga('M-28 -14L28 -14M-34 6L34 6M-14 -34L-14 32M14 -34L14 32', 4, '#8f86c9') +
  rett(-34, 26, 68, 20, 8, R);
const quadro = (w, h, celle, col) => rett(-w / 2, -h / 2, w, h, 14, col) + celle;
const scacchi = (n, q, a, b) =>
  Array.from({ length: n * n }, (_, i) => {
    const x = i % n,
      y = (i / n) | 0;
    return pieno(f1((x - n / 2) * q), f1((y - n / 2) * q), q + 0.5, q + 0.5, 0, (x + y) % 2 ? b : a);
  }).join('');
const pedina = (c, corona) =>
  `<ellipse cx="0" cy="14" rx="46" ry="26" fill="${c}" stroke="${I}" stroke-width="7"/><path d="M-46 0L-46 14M46 0L46 14" stroke="${I}" stroke-width="7"/><path d="M-46 0H46V14H-46z" fill="${c}"/><ellipse cx="0" cy="0" rx="46" ry="26" fill="${c}" stroke="${I}" stroke-width="7"/><ellipse cx="0" cy="0" rx="28" ry="15" fill="none" stroke="${I}" stroke-width="4" opacity=".45"/>` +
  (corona ? m(0, 2, 0.5, 0, P.CAPPELLI.corona) : '');
const bomba =
  riga('M22 -112Q36 -156 74 -148Q104 -140 106 -168', 22) +
  riga('M22 -112Q36 -156 74 -148Q104 -140 106 -168', 9, '#ffdf9a') +
  forma('M-32 -88L-28 -120Q0 -130 32 -120L36 -88z', '#4a3fa0', 8) +
  tondo(0, 0, 106, '#3a2f8f', 8) +
  piena('M-98 24Q-60 82 20 78Q80 70 100 8Q96 100 0 102Q-84 98 -98 24z', '#241b66') +
  piena('M-78 -30Q-70 -68 -36 -84Q-24 -82 -32 -70Q-56 -58 -64 -26Q-72 -18 -78 -30z', '#fff') +
  m(106, -176, 0.62, 0, forma(stella(62, 32, 8), G, 9) + piena(stella(36, 18, 7), R));
const occhioni = (x, y, r, d, c = '') =>
  [x - d, x + d]
    .map(
      q =>
        `<g transform="translate(${q} ${y})">${forma(ov(0, 0, r * 0.68, r), '#fff', 7)}${piena(ov(0, r * 0.18, r * 0.4, r * 0.62), I)}${piena(`M0 ${r * 0.1}L${r * 0.5} ${-r * 0.55}L${r * 0.62} ${-r * 0.02}z`, '#fff')}</g>`,
    )
    .join('') + c;
const cattivi = (x, y, d, r) =>
  riga(
    `M${x - d - r} ${y - r * 1.5}L${x - d * 0.35} ${y - r * 0.8}M${x + d + r} ${y - r * 1.5}L${x + d * 0.35} ${y - r * 0.8}`,
    12,
  );
// il lupo e la bomba con la faccia: compaiono solo qui e nei loro giochi
const lupo =
  fuse(
    [
      'M-122 -196Q-122 -344 0 -344Q122 -344 122 -196Q122 -70 0 -70Q-122 -70 -122 -196z',
      'M-118 -240L-124 -420L-26 -334z',
      'M118 -240L124 -420L26 -334z',
    ],
    '#7b86b8',
  ) +
  piena('M-100 -300L-104 -378L-56 -330z', '#4d5688') +
  piena('M100 -300L104 -378L56 -330z', '#4d5688') +
  piena('M-86 -186Q-60 -226 0 -206Q60 -226 86 -186Q92 -90 0 -86Q-92 -90 -86 -186z', '#dfe4f7') +
  occhioni(0, -256, 36, 44) +
  cattivi(0, -256, 44, 36) +
  piena(ov(0, -204, 20, 14), I) +
  m(0, -176, 1, 0, P.BOCCHE.cattiva);
const cattiva = bomba + occhioni(0, -20, 34, 32) + cattivi(0, -20, 32, 32) + m(0, 28, 0.82, 0, P.BOCCHE.cattiva);
const luna =
  tondo(0, 0, 120, '#fff3b8', 8) +
  [
    [-50, -40, 20],
    [40, 30, 26],
    [30, -60, 12],
  ]
    .map(([x, y, r]) => piena(ov(x, y, r, r), '#f2dd80'))
    .join('');
const matita =
  rett(-18, -110, 36, 150, 4, G) +
  pieno(-6, -106, 12, 142, 0, '#ffe08a') +
  forma('M-18 40L18 40L0 86z', '#ffe0ad', 7) +
  piena('M-7 68L7 68L0 86z', I) +
  rett(-18, -140, 36, 32, 10, K);
const telefono = d => rett(-44, -78, 88, 156, 18, S) + pieno(-34, -64, 68, 122, 8, N) + d;
const pistola =
  tondo(0, 0, 92, '#b9c4e6', 9) +
  Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    return tondo(f1(Math.cos(a) * 54), f1(Math.sin(a) * 54), 22, i ? S : G, 7);
  }).join('') +
  tondo(0, 0, 16, '#8f9ac6', 7);
const cavalloCorsa = (col, n, x, y, s) =>
  p('cavallo', x, y, s, col, {
    m: [
      [-190, -230],
      [150, -110],
    ],
  });
const nota = (x, y, c) =>
  m(x, y, 1, 0, riga('M10 20L10 -34L40 -42L40 12', 9, I) + tondo(0, 22, 12, c, 6) + tondo(30, 14, 12, c, 6));
// i pezzi di Binario morto sono quelli del gioco
const del = (file, nome) => new Function(fs.readFileSync(path.join(QUI, file), 'utf8') + ';return ' + nome)(),
  pezzo = (svg, x, y, w, h) => svg.replace('<svg', `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="visible"`);
const D = {
  // --- fuori dai giochi ---
  gruppo: () =>
    p('gatto', 150, 400, 0.62, B, { posa: 'saluta', gira: 1 }) +
    p('birra', 420, 400, 0.62, V, { posa: 'saluta' }) +
    p('dado', 285, 408, 0.74, W, { posa: 'esulta' }),
  coppa: () =>
    p('trofeo', 280, 404, 0.68, R, { posa: 'esulta' }) +
    m(110, 120, 0.8, -10, forma(stella(40, 18, 5), G, 9)) +
    m(456, 150, 0.6, 14, forma(stella(40, 18, 5), G, 9)),
  // --- da ridere ---
  binari: () => {
    const Treno = del('js/giochi/binari-treno.js', 'Treno'),
      Passeggeri = del('js/comune/passeggeri.js', 'Passeggeri'),
      binario = y =>
        [...Array(10)].map((_, i) => riga(`M${20 + i * 60} ${y - 10}l-14 24`, 16, M)).join('') +
        riga(`M-20 ${y}H590`, 17, I) +
        riga(`M-20 ${y}H590`, 6, '#d8d3ea');
    return (
      binario(286) +
      binario(394) +
      pezzo(Treno.svg, -4, 62, 292, 230) +
      pezzo(Passeggeri.svg('corna/rosso diavolo/rosso camicia/bianco caffe', 1), 262, 62, 178, 222) +
      pezzo(Passeggeri.svg('crocchia/grigio tondi vestito/viola soldi'), 388, 170, 178, 222)
    );
  },
  oca: () =>
    p('birra', 455, 398, 0.44, R, { posa: 'esulta' }) +
    p('oca', 270, 408, 0.82, R, { posa: 'esulta' }) +
    m(116, 338, 1.06, -14, dado(5)) +
    m(190, 382, 0.6, 12, dado(3, R)),
  meme: () =>
    m(250, 230, 1, -5, rett(-150, -118, 300, 236, 14, G, 9) + rett(-122, -90, 244, 180, 6, C, 7)) +
    m(
      250,
      392,
      0.62,
      -5,
      `<g style="--s:${R}">${P.CORPI.gatto.d()}</g>` + occhioni(0, -238, 44, 46) + m(0, -186, 0.86, 0, P.BOCCHE.urla),
    ) +
    t('AHAH!', 250, 150, 56, N, 6, -5) +
    p('uovo', 452, 408, 0.52, W, { posa: 'esulta', chiusi: 'su' }),
  carte: () =>
    m(196, 236, 1.7, -16, carta(t('...', 0, -20, 46, N), I)) +
    m(300, 220, 1.7, 4, carta(t('?!', 0, 0, 62, I))) +
    p('pizza', 424, 408, 0.6, R, { posa: 'indica', cappello: 'corna' }),
  disegna: () =>
    m(
      200,
      222,
      1,
      -3,
      riga('M-70 100L-100 178M70 100L100 178', 16, I) +
        rett(-128, -110, 256, 220, 10, N, 8) +
        riga('M-90 50Q-60 -60 -20 20Q10 60 30 -20Q50 -70 90 -30', 13, F) +
        tondo(-60, -60, 20, G, 6),
    ) +
    p('polpo', 430, 400, 0.62, B, { posa: 'indica' }) +
    m(300, 250, 0.72, 58, matita),
  mai: () =>
    p('birra', 178, 404, 0.66, R, { posa: 'saluta', gira: 1 }) + p('panda', 392, 404, 0.68, G, { posa: 'paura', bocca: 'o' }),
  probabile: () =>
    p('toro', 118, 404, 0.56, V, { posa: 'indica', gira: 1 }) +
    p('peperoncino', 446, 404, 0.56, B, { posa: 'indica' }) +
    p('teschio', 282, 408, 0.66, R, { posa: 'fianchi', bocca: 'ansia' }) +
    m(282, 118, 0.7, 0, forma('M-26 -50L26 -50L26 0L54 0L0 60L-54 0L-26 0z', R, 9)),
  completa: () =>
    m(230, 190, 1.35, -3, nuvola(t('bla bla', -4, -14, 32, I) + riga('M-56 22L56 22', 9, R), N, 210, 110, 1)) +
    p('polpo', 400, 408, 0.7, R, { posa: 'saluta' }),
  lati: () =>
    p('pizza', 140, 404, 0.66, R, { posa: 'fianchi' }) +
    p('hamburger', 424, 404, 0.68, B, { posa: 'fianchi' }) +
    t('o', 284, 250, 120, G, 8),
  // --- quiz e parole ---
  buzzer: () =>
    m(
      216,
      250,
      1.02,
      -3,
      riga('M0 -186V-150M-106 -164L-88 -132M106 -164L88 -132M-170 -106L-138 -88', 22, I) +
        riga('M0 -186V-150M-106 -164L-88 -132M106 -164L88 -132M-170 -106L-138 -88', 9, G) +
        forma('M-180 58V98C-180 124 -100 144 0 144S180 124 180 98V58z', '#b87a00', 9) +
        `<ellipse cx="0" cy="58" rx="180" ry="58" fill="${G}" stroke="${I}" stroke-width="9"/>` +
        forma('M-126 8V52C-126 74 -70 90 0 90S126 74 126 52V8z', '#97101a', 9) +
        forma('M-126 12C-126 -52 -72 -104 0 -104S126 -52 126 12C126 34 70 52 0 52S-126 34 -126 12z', R, 9) +
        riga('M-94 -16C-86 -46 -62 -68 -30 -76M-6 -80H-4', 13, '#ffb3aa'),
    ) + p('toro', 448, 408, 0.66, B, { posa: 'indica', bocca: 'urla' }),
  nomi: () =>
    m(120, 300, 1.5, -8, rett(-44, -44, 88, 88, 14, R) + t('A', 0, 0, 74, N)) +
    m(230, 336, 1.2, 8, rett(-44, -44, 88, 88, 14, G) + t('B', 0, 0, 74, I)) +
    m(166, 176, 1.1, 6, rett(-44, -44, 88, 88, 14, C) + t('C', 0, 0, 74, I)) +
    p('cane', 412, 404, 0.72, R, { posa: 'esulta' }),
  lettere: () =>
    [
      ['P', V],
      ['A', G],
      ['R', N],
      ['T', V],
      ['Y', V],
    ]
      .map(([c, k], i) =>
        m(82 + i * 98, 190 + (i % 2) * 14, 1, i % 2 ? 4 : -4, rett(-44, -44, 88, 88, 14, k) + t(c, 0, 0, 68, I)),
      )
      .join('') + p('gatto', 280, 480, 0.62, B, { posa: 'regge', bocca: 'ride' }),
  trivia: () => t('?', 180, 220, 330, G, 11, -8) + p('teschio', 392, 404, 0.74, B, { posa: 'saluta', bocca: 'ride' }),
  raffica: () =>
    m(170, 254, 1.35, -8, orologio(t('8', 0, 0, 78, I))) +
    p('toro', 402, 404, 0.68, R, {
      m: [
        [-210, -250],
        [180, -100],
      ],
      r: -8,
    }),
  rovescio: () =>
    `<g transform="translate(372 96) rotate(180) scale(.66)" style="--s:${B}">${P.intero('peperoncino', { posa: 'esulta' })}</g>` +
    m(168, 262, 1.6, 8, riga('M-46 -46L46 46M46 -46L-46 46', 50) + riga('M-46 -46L46 46M46 -46L-46 46', 28, R)),
  sapientoni: () =>
    m(
      214,
      232,
      1,
      -4,
      quadro(
        300,
        224,
        [0, 1, 2]
          .map(y =>
            [0, 1, 2]
              .map(
                x =>
                  rett(-138 + x * 95, -100 + y * 69, 86, 60, 8, y === 1 && x === 2 ? G : B, 6) +
                  t(`${(y + 1) * 100}`, -95 + x * 95, -70 + y * 69, 28, y === 1 && x === 2 ? I : N),
              )
              .join(''),
          )
          .join(''),
        S,
      ),
    ) + p('alieno', 446, 404, 0.56, R, { posa: 'indica' }),
  fake: () =>
    m(
      196,
      234,
      1.05,
      -8,
      rett(-130, -140, 260, 280, 8, N, 8) +
        t('NEWS', 0, -98, 52, I) +
        pieno(-104, -62, 98, 92, 6, C) +
        riga(
          'M14 -54L104 -54M14 -26L104 -26M14 2L104 2M14 28L80 28M-104 58L104 58M-104 86L104 86M-104 112L30 112',
          9,
          '#a59fc4',
        ) +
        m(-55, 26, 0.24, 0, `<g style="--s:${R}">${P.CORPI.alieno.d()}</g>`),
    ) + p('fantasma', 422, 400, 0.7, W, { posa: 'paura', bocca: 'urla' }),
  lingua: () =>
    m(152, 150, 1.05, -4, nuvola(t('Hola!', 0, 0, 44, I), G, 180, 88, 1)) +
    m(410, 128, 0.95, 5, nuvola(t('Hello!', 0, 0, 40, I), C, 190, 84, -1)) +
    m(120, 288, 0.8, 5, nuvola(t('Ciao!', 0, 0, 44, I), K, 170, 84, 1)) +
    p('polpo', 300, 424, 0.68, R, { posa: 'saluta', bocca: 'urla' }),
  emoji: () =>
    m(110, 210, 1.1, -8, tondo(0, 0, 62, G, 8) + occhioni(0, -14, 20, 18) + m(0, 10, 0.55, 0, P.BOCCHE.ride)) +
    m(250, 180, 1.5, 6, forma(CUORE, R, 6)) +
    m(
      392,
      210,
      1,
      -4,
      rett(-56, -40, 112, 86, 10, S) + rett(-56, -66, 112, 30, 6, N) + riga('M-34 -64L-46 -38M4 -64L-8 -38M42 -64L30 -38', 9),
    ) +
    p('uovo', 250, 456, 0.56, B, { posa: 'esulta' }),
  numero: () => t('42', 190, 230, 210, G, 11, -5) + p('pallina', 414, 404, 0.72, W, { posa: 'indica' }),
  // --- bluff ---
  impostore: () =>
    p('pedone', 92, 398, 0.52, B) +
    p('pedone', 468, 398, 0.52, B) +
    p('pedone', 280, 408, 0.72, R, { posa: 'fianchi', bocca: 'cattiva' }) +
    m(
      280,
      408,
      0.72,
      0,
      forma(
        'M-86 -352Q-40 -368 0 -346Q40 -368 86 -352Q92 -302 52 -292Q18 -286 0 -310Q-18 -286 -52 -292Q-92 -302 -86 -352z',
        I,
        6,
      ) + occhioni(0, -324, 26, 38),
    ),
  lupus: () =>
    m(150, 170, 1, 0, luna) +
    m(372, 446, 0.92, 0, lupo) +
    m(
      236,
      392,
      1,
      0,
      fuse([ov(-26, 0, 34, 26), ov(14, -8, 38, 30), ov(40, 6, 28, 22)], N, 7) +
        tondo(-54, -4, 18, S, 6) +
        occhioni(-56, -10, 9, 7),
    ),
  bugia: () =>
    m(150, 270, 1.3, -14, carta(rett(-30, -48, 60, 96, 6, N, 5) + t('?', 0, 0, 56, R), R)) +
    m(230, 262, 1.3, 6, carta(rett(-30, -48, 60, 96, 6, N, 5) + t('?', 0, 0, 56, B), B)) +
    p('carta', 420, 404, 0.66, V, { posa: 'fianchi', bocca: 'cattiva' }) +
    m(420, 404, 0.66, 0, riga('M4 -228L-170 -246', 34) + riga('M4 -228L-170 -246', 16, '#ffc98a')),
  bugiad: () =>
    m(
      214,
      262,
      1.4,
      -12,
      forma('M-70 60L-52 -76L52 -76L70 60Q0 84 -70 60z', M, 8) +
        riga('M-58 -26Q0 -10 58 -26', 12, G) +
        `<ellipse cx="0" cy="-76" rx="52" ry="12" fill="#a5612f" stroke="${I}" stroke-width="8"/>`,
    ) +
    m(122, 372, 0.72, -10, dado(6)) +
    m(210, 384, 0.66, 14, dado(2)) +
    p('dado', 420, 404, 0.62, B, { posa: 'paura', bocca: 'cattiva' }),
  vero: () =>
    m(112, 250, 1, -8, tondo(0, 0, 74, V, 8) + riga('M-32 2L-8 28L36 -26', 24, N)) +
    m(460, 250, 1, 8, tondo(0, 0, 74, R, 8) + riga('M-26 -26L26 26M26 -26L-26 26', 24, N)) +
    p('fantasma', 286, 402, 0.8, W, {
      m: [
        [-190, -230],
        [190, -230],
      ],
      p: [-30, 30],
      bocca: 'boh',
    }),
  conosci: () =>
    p('panda', 158, 404, 0.68, R, { posa: 'fianchi' }) +
    p('toro', 402, 404, 0.68, V, { posa: 'paura', bocca: 'o' }) +
    m(268, 116, 0.9, 0, nuvola(m(0, 2, 1.1, 0, piena(CUORE, R)), N, 130, 92, -1)),
  bevi: () =>
    p('birra', 386, 404, 0.74, R, { posa: 'fianchi', bocca: 'cattiva' }) +
    m(168, 216, 1.2, -6, nuvola(t('?!', 0, 0, 74, R), N, 180, 124, 1)),
  fronte: () =>
    p('avocado', 290, 440, 0.84, R, { posa: 'fermo', bocca: 'boh', guarda: [0, -1] }) +
    m(290, 108, 1.02, 90, telefono('')) +
    t('RE', 290, 108, 62, R),
  // --- a squadre ---
  ovvia: () =>
    m(
      236,
      320,
      1,
      0,
      rett(-170, -10, 110, 100, 8, C, 8) +
        rett(-60, -72, 116, 162, 8, G, 8) +
        rett(56, 26, 108, 64, 8, A, 8) +
        t('2', -115, 40, 58, I) +
        t('1', -2, 8, 74, I) +
        t('3', 110, 58, 44, I),
    ) +
    p('radio', 452, 404, 0.5, R, { posa: 'indica' }) +
    m(232, 176, 0.6, -10, mic),
  tabu: () =>
    p('rana', 190, 404, 0.82, R, { posa: 'paura', bocca: 'boh' }) +
    m(
      414,
      226,
      1,
      5,
      rett(-92, -120, 184, 240, 16, N, 8) +
        pieno(-78, -104, 156, 48, 8, F) +
        t('SOLE', 0, -80, 40, N) +
        [-26, 14, 54, 92]
          .map(
            (y, i) =>
              riga(`M-54 ${y}L${[44, 28, 50, 20][i]} ${y}`, 12, '#a59fc4') + riga(`M-66 ${y}L${[56, 40, 62, 32][i]} ${y}`, 5, R),
          )
          .join(''),
    ),
  sintonia: () =>
    m(
      238,
      356,
      1,
      0,
      forma('M-196 0A196 196 0 0 1 196 0z', N, 9) +
        [
          [-0.36, C],
          [-0.18, G],
          [0, R],
          [0.18, G],
        ]
          .map(([a, c]) => {
            const q = 1.02 + a,
              b = q + 0.18;
            const X = (g, r) => `${f1(-Math.cos(g) * r)} ${f1(-Math.sin(g) * r)}`;
            return `<path d="M0 0L${X(q, 186)}A186 186 0 0 1 ${X(b, 186)}z" fill="${c}" stroke="${I}" stroke-width="4"/>`;
          })
          .join('') +
        riga('M0 0L-74 -150', 16, R) +
        tondo(0, 0, 40, R, 9),
    ) + p('alieno', 460, 404, 0.52, R, { posa: 'indica' }),
  mimi: () =>
    piena('M150 -20L410 -20L520 420L40 420z', '#ffffff3d') +
    `<ellipse cx="280" cy="392" rx="210" ry="26" fill="#ffffff66"/>` +
    p('cactus', 280, 398, 0.82, R, {
      m: [
        [-210, -300],
        [200, -140],
      ],
      p: [-60, -60],
      g: [-30, 120],
      bocca: 'o',
    }),
  intesa: () =>
    p('panda', 106, 404, 0.56, R, { posa: 'fermo' }) +
    p('cane', 280, 408, 0.6, B, { posa: 'paura', bocca: 'boh', guarda: [0, -1] }) +
    p('gatto', 452, 404, 0.56, V, { posa: 'fermo' }) +
    m(110, 134, 0.72, 0, nuvola(riga('M-50 0L46 0', 16, B), N, 160, 80, 1)) +
    m(446, 134, 0.72, 0, nuvola(riga('M-46 0L50 0', 16, R), N, 160, 80, -1)),
  chi: () =>
    m(
      248,
      240,
      1,
      -3,
      quadro(
        400,
        270,
        [
          ['gatto', C],
          ['teschio', G],
          ['oca', K],
          ['uovo', V],
          ['', S],
          ['alieno', A],
        ]
          .map(([n, c], i) => {
            const x = -126 + (i % 3) * 126,
              y = -64 + ((i / 3) | 0) * 126;
            return (
              rett(x - 54, y - 56, 108, 112, 10, c, 7) +
              (n
                ? m(
                    x,
                    y + 78,
                    0.34,
                    0,
                    `<svg x="-160" y="-390" width="320" height="216" viewBox="-160 -390 320 216">${mezzo(n, 0, n === 'oca' ? 110 : 40, 1, R)}</svg>`,
                  )
                : t('?', x, y, 90, G))
            );
          })
          .join(''),
        S,
      ),
    ),
  // --- sfide ---
  bomba: () => m(300, 268, 1.24, 6, cattiva),
  miccia: () => m(262, 262, 1.3, 0, cattiva),
  cinque: () => t('5', 170, 226, 300, R, 11, -7) + p('toro', 402, 404, 0.7, G, { posa: 'esulta', bocca: 'urla' }),
  stress: () =>
    p('avocado', 160, 404, 0.7, B, { posa: 'paura', bocca: 'ansia' }) +
    p('radio', 414, 404, 0.66, R, { posa: 'indica', bocca: 'urla' }) +
    nota(268, 130, R) +
    nota(214, 78, G),
  sfide: () =>
    p('dado', 146, 404, 0.68, B, {
      m: [
        [-110, -250],
        [190, -260],
      ],
      p: [70, 20],
      bocca: 'cattiva',
    }) +
    p('domino', 422, 404, 0.68, G, {
      m: [
        [-190, -260],
        [110, -250],
      ],
      p: [-20, -70],
      bocca: 'cattiva',
    }) +
    m(288, 156, 1, 0, forma(stella(64, 34, 9), G, 8) + t('VS', 0, 0, 40, I)),
  frecce: () =>
    m(
      224,
      250,
      1,
      0,
      tondo(0, 0, 160, I, 6) +
        spicchi(134, 20, [N, S]) +
        `<circle r="86" fill="none" stroke="${R}" stroke-width="16"/><circle r="126" fill="none" stroke="${R}" stroke-width="16"/>` +
        tondo(0, 0, 26, V, 6) +
        tondo(0, 0, 11, R, 5),
    ) +
    m(
      236,
      244,
      1,
      -36,
      riga('M0 0L110 0', 15) +
        riga('M4 0L108 0', 5, '#cfd6ea') +
        rett(92, -15, 80, 30, 8, G) +
        forma('M166 0L204 -40L250 -40L226 0L250 40L204 40z', R, 8),
    ) +
    p('bersaglio', 470, 408, 0.42, B, { posa: 'esulta' }),
  russa: () => m(204, 244, 1.4, 8, pistola) + p('fantasma', 432, 400, 0.6, G, { posa: 'paura', bocca: 'ansia' }),
  soldi: () =>
    m(
      168,
      270,
      1.3,
      -10,
      [16, 0]
        .map(d => m(d, -d * 1.4, 1, 0, rett(-88, -48, 176, 96, 10, '#5fdc7f') + tondo(0, 0, 28, N, 6) + t('€', 0, 0, 38, V)))
        .join(''),
    ) +
    m(238, 372, 0.9, 0, moneta()) +
    m(80, 380, 0.8, 0, moneta()) +
    p('squalo', 420, 404, 0.66, G, { posa: 'indica' }),
  // --- da tavolo ---
  forza4: () =>
    m(
      230,
      258,
      1,
      0,
      rett(-172, -122, 344, 262, 22, B, 9) +
        Array.from({ length: 20 }, (_, i) => {
          const x = i % 5,
            y = (i / 5) | 0,
            c = '....R' + '..RG.' + '.RGG.' + 'RGRGG';
          const k = c[i];
          return tondo(-132 + x * 66, -84 + y * 62, 25, k === 'R' ? R : k === 'G' ? G : '#153a8f', 5);
        }).join(''),
    ) +
    m(362, 66, 1, 0, tondo(0, 0, 27, R, 6)) +
    p('pallina', 474, 408, 0.42, R, { posa: 'esulta' }),
  dama: () =>
    `<g transform="translate(224 284) scale(1 .62) rotate(45)">${rett(-134, -134, 268, 268, 10, M, 10)}${scacchi(4, 60, '#ffe0ad', '#b5672f')}</g>` +
    m(224, 226, 1, 0, pedina(N)) +
    m(224, 196, 1, 0, pedina(N, 1)) +
    m(142, 284, 0.92, 0, pedina(R)) +
    m(306, 284, 0.92, 0, pedina(R)) +
    p('gatto', 462, 404, 0.46, R, { posa: 'paura', bocca: 'boh' }),
  scacchi: () =>
    p('cavallo', 176, 404, 0.86, R, { posa: 'fianchi' }) + p('pedone', 422, 404, 0.66, B, { posa: 'paura', bocca: 'ansia' }),
  tris: () =>
    m(
      220,
      246,
      1,
      -4,
      rett(-144, -144, 288, 288, 26, N, 9) +
        riga('M-48 -120L-48 120M48 -120L48 120M-120 -48L120 -48M-120 48L120 48', 10, '#cfc6e6') +
        [
          [-96, -96],
          [0, 0],
          [96, 96],
        ]
          .map(([x, y]) => m(x, y, 1, 0, riga('M-24 -24L24 24M24 -24L-24 24', 28) + riga('M-24 -24L24 24M24 -24L-24 24', 14, R)))
          .join('') +
        [
          [96, -96],
          [-96, 96],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${I}" stroke-width="28"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${B}" stroke-width="14"/>`,
          )
          .join(''),
    ) + p('domino', 446, 404, 0.56, G, { posa: 'saluta' }),
  navale: () =>
    m(
      262,
      262,
      1.2,
      -5,
      forma('M-150 0L150 0L118 76L-112 76z', R, 9) +
        piena('M-140 12L142 12L136 26L-134 26z', N) +
        rett(-70, -56, 116, 56, 8, N, 8) +
        rett(-34, -96, 54, 42, 6, G, 8) +
        [-44, -10, 22].map(x => tondo(x, -28, 10, C, 5)).join('') +
        riga('M46 -30L104 -54', 22) +
        riga('M46 -30L104 -54', 9, '#cfd6ea'),
    ) +
    m(446, 440, 0.6, 8, `<g style="--s:${R}">${P.busto(6)}</g>`) +
    forma('M-20 372Q30 336 80 366T180 366T280 366T380 366T480 366T600 366L600 460L-20 460z', B, 9) +
    riga('M60 404Q90 388 120 402M260 408Q290 392 320 406M430 408Q460 392 490 406', 8, C),
  // --- scommesse ---
  schedina: () =>
    m(
      170,
      236,
      1.05,
      -8,
      rett(-104, -140, 208, 280, 10, N, 8) +
        pieno(-88, -124, 176, 44, 6, V) +
        t('1 X 2', 0, -102, 32, N) +
        [0, 1, 2, 3]
          .map(y => [0, 1, 2].map(x => rett(-78 + x * 56, -62 + y * 50, 42, 38, 6, [1, 0, 2, 0][y] === x ? G : N, 5)).join(''))
          .join(''),
    ) +
    m(
      400,
      278,
      1.18,
      0,
      tondo(0, 0, 102, N, 9) +
        m(0, 0, 1, 0, forma(stella(40, 32, 5), I, 4)) +
        [0, 72, 144, 216, 288]
          .map(
            r =>
              `<g transform="rotate(${r})">${riga('M0 -36L0 -66', 7)}${piena('M-24 -96Q0 -104 24 -96L16 -68L-16 -68z', I)}</g>`,
          )
          .join(''),
    ),
  ruotone: () =>
    m(
      280,
      262,
      1,
      0,
      tondo(0, 0, 178, G, 10) +
        spicchi(154, 14, [R, N, B, G, V, K, W]) +
        Array.from(
          { length: 14 },
          (_, i) => `<circle cx="${f1(Math.cos(i * 0.4488) * 166)}" cy="${f1(Math.sin(i * 0.4488) * 166)}" r="6" fill="#fff"/>`,
        ).join('') +
        tondo(0, 0, 46, G, 9) +
        m(0, 0, 0.8, 0, forma(stella(40, 18, 5), N, 7)),
    ) + m(280, 74, 1, 0, forma('M-28 -34L28 -34L0 34z', R, 9)),
  slot: () =>
    m(
      260,
      262,
      1.1,
      0,
      rett(-150, -130, 300, 262, 30, R, 9) +
        rett(-126, -84, 252, 112, 12, N, 8) +
        riga('M-42 -80L-42 24M42 -80L42 24', 7) +
        t('7', -84, -28, 84, R) +
        t('7', 0, -28, 84, R) +
        t('7', 84, -28, 84, R) +
        rett(-96, 56, 192, 40, 10, G, 7) +
        riga('M152 -10L190 -10L190 -96', 24) +
        riga('M152 -10L190 -10L190 -96', 9, '#cfd6ea') +
        tondo(190, -108, 26, G, 8),
    ),
  cavalli: () =>
    p('cavallo', 430, 402, 0.5, B, {
      m: [
        [-190, -250],
        [180, -200],
      ],
      r: -6,
    }) +
    p('cavallo', 236, 408, 0.7, R, {
      m: [
        [-200, -300],
        [190, -180],
      ],
      r: -8,
      bocca: 'urla',
    }) +
    riga('M486 200L550 200M500 250L556 250', 12, '#ffffffb0'),
  roulette: () =>
    m(
      250,
      250,
      1,
      0,
      tondo(0, 0, 170, M, 10) +
        spicchi(142, 18, [R, I]) +
        tondo(0, 0, 88, G, 8) +
        tondo(0, 0, 56, M, 7) +
        riga('M-40 0L40 0M0 -40L0 40', 15) +
        riga('M-40 0L40 0M0 -40L0 40', 6, G) +
        tondo(76, -84, 16, N, 6),
    ) + p('pallina', 474, 408, 0.42, R, { posa: 'esulta' }),
  sicbo: () => m(140, 300, 1.5, -12, dado(4)) + m(420, 300, 1.5, 12, dado(6)) + p('dado', 284, 400, 0.78, G, { posa: 'esulta' }),
  // --- carte ---
  briscola: () =>
    m(120, 250, 1.6, -14, carta(m(0, 0, 1.05, 0, moneta(30) + piena(stella(14, 7, 8), R)))) +
    m(
      206,
      238,
      1.6,
      2,
      carta(riga('M0 -36L0 34', 22) + riga('M0 -36L0 34', 10, C) + riga('M-22 16L22 16', 16) + riga('M-22 16L22 16', 6, G)),
    ) +
    p('carta', 412, 404, 0.7, V, { posa: 'saluta', bocca: 'ride' }),
  uno: () =>
    [
      [-34, R, '7'],
      [-11, G, '2'],
      [11, V, '5'],
      [34, B, '+4'],
    ]
      .map(
        ([r, c, n]) =>
          `<g transform="translate(280 470) rotate(${r}) translate(0 -290)">${rett(-66, -96, 132, 192, 18, N, 9)}${rett(-54, -84, 108, 168, 10, c, 0)}<ellipse rx="44" ry="70" fill="${N}" stroke="${I}" stroke-width="6" transform="rotate(24)"/>${t(n, 0, 0, n.length > 1 ? 50 : 80, c === G ? '#e39a00' : c)}</g>`,
      )
      .join(''),
  blackjack: () =>
    m(170, 236, 1.9, -12, cfr('A', PICCHE, I)) +
    m(270, 236, 1.9, 8, cfr('K', CUORE, R)) +
    p('teschio', 456, 404, 0.5, R, { posa: 'saluta', bocca: 'ride', cappello: 'occhiali' }),
  scopa: () =>
    m(
      196,
      240,
      1.7,
      -8,
      carta(
        [
          [-20, -36],
          [20, -36],
          [-20, 0],
          [20, 0],
          [0, -18],
          [-20, 36],
          [20, 36],
        ]
          .map(([x, y]) => m(x, y, 0.32, 0, moneta()))
          .join(''),
      ),
    ) +
    m(
      378,
      224,
      1,
      20,
      riga('M0 -170L0 40', 24) +
        riga('M0 -170L0 40', 11, M) +
        forma('M-38 40L38 40L66 150L-66 150z', G, 9) +
        riga('M-28 70L-40 146M0 66L0 146M28 70L40 146', 6, '#c98a00') +
        rett(-42, 30, 84, 24, 8, R),
    ),
  scopone: () =>
    [-30, -10, 10, 30]
      .map(
        (r, i) =>
          `<g transform="translate(200 470) rotate(${r}) translate(0 -260) scale(1.45)">${carta(m(0, 0, 0.8, 0, [moneta(30), riga('M0 -36L0 34', 22) + riga('M0 -36L0 34', 10, C) + riga('M-20 16L20 16', 14), forma('M-24 -30L24 -30Q22 6 0 8Q-22 6 -24 -30zM-6 8L6 8L8 30L-8 30z', R, 6), riga('M-18 34L18 -34', 22) + riga('M-18 34L18 -34', 10, V)][i]))}</g>`,
      )
      .join('') + p('gatto', 440, 404, 0.58, G, { posa: 'saluta' }),
  tressette: () =>
    [-20, 0, 20]
      .map(
        r =>
          `<g transform="translate(210 480) rotate(${r}) translate(0 -260) scale(1.7)">${carta(t('3', 0, 0, 82, [R, V, B][(r + 20) / 20]))}</g>`,
      )
      .join('') + p('panda', 440, 404, 0.58, R, { posa: 'esulta' }),
  poker: () =>
    m(150, 226, 1.7, -12, cfr('A', QUADRI, R)) +
    m(238, 222, 1.7, 6, cfr('A', PICCHE, I)) +
    [
      [330, 372, R],
      [330, 350, R],
      [330, 328, R],
      [424, 380, B],
      [424, 358, B],
      [510, 384, V],
    ]
      .map(([x, y, c]) => m(x, y, 1, 0, `<g transform="scale(1 .6)">${fiche(c, 46)}</g>`))
      .join('') +
    p('squalo', 418, 340, 0.4, G, { posa: 'fianchi' }),
  burraco: () =>
    [-45, -30, -15, 0, 15, 30, 45]
      .map(
        (r, i) =>
          `<g transform="translate(250 500) rotate(${r}) translate(0 -290) scale(1.3)">${cfr('456789J'[i], i === 3 ? QUADRI : CUORE, R)}</g>`,
      )
      .join('') + p('uovo', 474, 408, 0.42, B, { posa: 'saluta' }),
  // --- altro ---
  santa: () =>
    m(
      176,
      306,
      1.1,
      0,
      rett(-96, -72, 192, 150, 10, R, 9) +
        rett(-106, -100, 212, 44, 8, R, 9) +
        pieno(-18, -96, 36, 170, 0, G) +
        riga('M-18 -92L-18 74M18 -92L18 74', 6) +
        m(0, -96, 1.1, 0, P.CAPPELLI.fiocco),
    ) +
    p('oca', 404, 408, 0.72, R, { posa: 'saluta' }) +
    m(
      404,
      408,
      0.72,
      0,
      m(
        30,
        -436,
        0.9,
        6,
        forma('M-52 6Q-46 -86 30 -92Q100 -86 112 -24Q84 -44 58 -30Q62 -10 56 6z', R, 9) +
          tondo(114, -16, 17, N, 7) +
          forma('M-60 -8Q0 -28 66 -8Q76 12 60 22Q0 6 -56 22Q-74 10 -60 -8z', N, 8),
      ),
    ),
  tombola: () =>
    m(
      196,
      244,
      1,
      -6,
      rett(-160, -92, 320, 196, 14, N, 9) +
        pieno(-146, -80, 292, 34, 6, R) +
        [0, 1, 2]
          .map(y =>
            [0, 1, 2, 3, 4]
              .map(x =>
                (x + y * 2) % 3
                  ? rett(-140 + x * 57, -36 + y * 44, 50, 38, 5, (x + y) % 4 ? '#ffeccb' : G, 4) +
                    t(`${x * 18 + y * 7 + 3}`, -115 + x * 57, -17 + y * 44, 22, I)
                  : '',
              )
              .join(''),
          )
          .join(''),
    ) + p('pallina', 444, 404, 0.62, B, { posa: 'saluta' }),
  ruota: () =>
    m(200, 250, 1, 0, tondo(0, 0, 158, I, 0) + spicchi(148, 8, [R, G, V, C]) + tondo(0, 0, 30, N, 8)) +
    m(200, 84, 1, 0, forma('M-24 -30L24 -30L0 30z', N, 8)) +
    p('peperoncino', 446, 404, 0.56, W, { posa: 'saluta' }),
  dadi: () => m(130, 300, 1.4, -14, dado(6)) + m(236, 220, 1, 16, dado(3, B)) + p('dado', 404, 404, 0.76, G, { posa: 'esulta' }),
  parole: () =>
    m(196, 204, 1.3, -4, nuvola(t('Aa', 0, 0, 86, W), N, 200, 126, 1)) +
    p('teschio', 420, 404, 0.62, R, { posa: 'paura', bocca: 'o' }),
  libero: () => p('joypad', 178, 404, 0.74, R, { posa: 'saluta', gira: 1 }) + p('domino', 414, 404, 0.7, G, { posa: 'saluta' }),
  premi: () =>
    p('trofeo', 260, 398, 0.86, R, { posa: 'fianchi' }) +
    m(446, 372, 1.1, 0, moneta()) +
    m(446, 346, 1.1, 0, moneta()) +
    m(82, 378, 1.1, 0, moneta()),
};
// --- le reazioni che dal telefono salgono in TV (reazioni/*.svg, 200 × 200), nell'ordine di js/comune/faccine.js ---
const muso = (c, o) =>
    tondo(0, 0, 82, c, 9) +
    piena('M-74 26Q-50 74 0 74Q50 74 74 26Q66 84 0 84Q-66 84 -74 26z', '#1d154522') +
    piena('M-58 -34Q-48 -60 -22 -66Q-14 -62 -22 -54Q-40 -46 -48 -28Q-56 -26 -58 -34z', '#fff') +
    o,
  lacrima = 'M0 -20Q20 6 14 18A15 15 0 0 1 -14 18Q-20 6 0 -20z';
const RE = [
  () =>
    muso(G, riga('M-48 -14Q-32 -36 -16 -14M16 -14Q32 -36 48 -14', 10) + m(0, 8, 0.92, 0, P.BOCCHE.urla)) +
    [-1, 1].map(k => m(k * 78, 12, 1.25, k * 24, forma(lacrima, C, 7))).join(''),
  () =>
    m(-26, 10, 1.7, 26, guanto) +
    `<g transform="translate(34 16) scale(-1.7 1.7) rotate(20)">${guanto}</g>` +
    riga('M-4 -92L-2 -70M-56 -84L-44 -66M50 -86L38 -68', 9, G),
  () =>
    muso(C, occhioni(0, -22, 26, 28) + m(0, 18, 0.7, 0, P.BOCCHE.urla)) +
    m(-74, 44, 1.05, 24, guanto) +
    `<g transform="translate(74 44) scale(-1.05 1.05) rotate(24)">${guanto}</g>`,
  () =>
    forma('M-86 14Q-92 -52 -28 -50Q0 -58 28 -50Q92 -52 86 14Q74 82 0 82Q-74 82 -86 14z', R, 9) +
    piena('M-66 -8Q-62 -32 -42 -34Q-36 -28 -44 -22Q-56 -14 -58 0Q-66 2 -66 -8z', '#fff') +
    forma('M0 -48Q-20 -72 -56 -62Q-44 -44 -34 -40Q-18 -36 0 -48Q18 -36 34 -40Q44 -44 56 -62Q20 -72 0 -48z', V, 7) +
    riga('M0 -52Q2 -74 16 -84', 9) +
    occhioni(0, 2, 18, 24) +
    m(0, 30, 0.6, 0, P.BOCCHE.cattiva),
  () =>
    forma(
      'M-6 -94Q34 -62 34 -30Q46 -36 46 -54Q78 -14 66 32Q52 86 0 86Q-54 86 -66 34Q-74 -4 -44 -34Q-42 -14 -28 -10Q-36 -56 -6 -94z',
      R,
      9,
    ) +
    piena('M2 -36Q14 -10 34 4Q48 36 28 60Q14 76 0 76Q-22 74 -34 54Q-44 30 -24 12Q-2 -8 2 -36z', G) +
    occhioni(0, 26, 17, 18) +
    m(0, 48, 0.42, 0, P.BOCCHE.ride),
];
// --- gli oggetti della slot e del Ruotone (slot/*.svg, ruotone/*.svg): il foglio è 224 × 224 con lo zero in mezzo, se non è scritto un altro ---
const lustro = (x, y, r, g = 0) =>
  m(x, y, r / 30, g, piena('M-26 -2Q-20 -26 2 -30Q12 -26 4 -18Q-10 -14 -14 4Q-22 12 -26 -2z', '#fff'));
const cuoreV = 'M0 0Q-50 -24 -40 -58Q-26 -84 0 -62Q26 -84 40 -58Q50 -24 0 0z';
const TORI = [
  ['#ffc51f', '#e39a00'],
  ['#ff6a58', '#c92f22'],
  ['#4db8ff', '#1c7fd0'],
  ['#b48aff', '#7a4fd6'],
];
// il toro che corre verso destra, senza zampe: il corpo e la zampa sono due figure, così in pista si muovono da sole
const toro = ([c, d]) =>
  riga('M-78 -30Q-112 -46 -102 -6', 15) +
  riga('M-78 -30Q-112 -46 -102 -6', 5, c) +
  piena(ov(-101, 2, 9, 12), I) +
  forma('M-88 -12Q-92 -44 -60 -46Q-32 -48 -10 -70Q18 -94 46 -74Q68 -56 64 -18Q58 26 28 32Q-8 16 -44 28Q-82 30 -88 -12z', c, 9) +
  piena('M-82 0Q-60 18 -40 14Q-4 6 26 18Q48 14 56 -6Q52 22 27 27Q-8 11 -44 23Q-76 24 -82 0z', d) +
  riga('M-10 -52Q-22 -30 -12 -10', 6, d) +
  forma('M74 -34Q80 -62 106 -68Q100 -50 98 -30z', '#d9c08a', 7) +
  forma('M42 -26Q18 -34 12 -22Q22 -4 44 -10z', d, 7) +
  forma('M38 -38Q58 -56 82 -40Q104 -22 106 6Q106 30 88 32Q70 32 60 14Q40 -4 38 -38z', c, 8) +
  piena('M44 -36Q58 -48 72 -42Q62 -30 60 -14Q48 -20 44 -36z', d) +
  forma('M52 -38Q50 -76 90 -84Q76 -66 76 -40Q64 -30 52 -38z', '#ffe9c2', 7) +
  forma('M74 8Q88 -8 106 0Q114 24 96 34Q76 34 74 8z', '#ffe6c4', 7) +
  piena(ov(90, 12, 4, 5), I) +
  piena(ov(102, 12, 3.4, 4.6), I) +
  riga('M90 24Q86 42 98 42Q106 38 102 24', 9) +
  riga('M90 24Q86 42 98 42Q106 38 102 24', 4.5, G) +
  forma(ov(78, -14, 10, 11), '#fff', 5) +
  piena(ov(81, -11, 5, 6), I) +
  riga('M62 -28L92 -16', 9);
const zampa = ([c, d]) =>
  forma('M-15 -48L15 -48Q16 -14 9 4L12 34L-11 34L-11 6Q-18 -14 -15 -48z', d, 8) + forma('M-13 32L13 32L17 52L-14 52z', I, 5);
const fiamma =
  forma('M56 -34Q-10 -50 -56 -8Q-24 -8 -50 8Q-22 8 -44 26Q8 44 56 32z', A, 8) +
  piena('M56 -20Q8 -26 -12 0Q4 0 -4 12Q24 24 56 18z', G);
// il razzo punta a destra; la fascia scura in mezzo è il finestrino con chi è a bordo (640 × 300)
const razzo =
  forma('M-196 -70L-262 -132L-176 -132L-96 -88z', R, 9) +
  forma('M-196 74L-262 136L-176 136L-96 92z', R, 9) +
  rett(-250, -52, 52, 108, 14, '#8f9ac6', 9) +
  forma('M-206 -84Q-20 -122 140 -84Q180 -74 206 -52L206 56Q180 78 140 88Q-20 126 -206 88Q-222 2 -206 -84z', N, 9) +
  piena('M-204 44Q-20 84 204 34L204 54Q180 74 140 84Q-20 120 -202 84z', '#d9d3ea') +
  forma('M184 -66Q262 -40 296 2Q262 46 184 70Q204 2 184 -66z', R, 9) +
  piena('M196 56Q260 32 288 4Q262 6 200 24z', '#c81f2b') +
  forma('M-176 -46Q-180 2 -176 48L156 42Q172 2 156 -40z', S, 8) +
  riga('M-120 -82L-70 -90M60 -90L110 -82', 7, '#d9d3ea') +
  forma('M-80 96L-120 142L10 142L30 100z', R, 9);
const palazzo = (x, w, h, c, luci, d = '') =>
  rett(x, -h, w, h + 30, 4, c, 6) + luci.map(([a, b]) => pieno(x + a, -h + b, 16, 20, 2, G)).join('') + d;
const griglia = (n, r, salta, px = 28, py = 36) =>
  Array.from({ length: n * r }, (_, i) => i)
    .filter(i => !salta.includes(i))
    .map(i => [16 + (i % n) * px, 20 + ((i / n) | 0) * py]);
const scatola = (c, d) =>
  rett(-84, -34, 168, 122, 10, c, 9) +
  pieno(-80, 62, 160, 22, 4, d) +
  rett(-24, -34, 48, 122, 0, N, 7) +
  rett(-96, -62, 192, 42, 10, c, 9) +
  pieno(-90, -32, 180, 9, 2, d) +
  rett(-26, -62, 52, 42, 0, N, 7) +
  forma('M0 -62Q-60 -112 -70 -84Q-72 -62 0 -62z', N, 8) +
  forma('M0 -62Q60 -112 70 -84Q72 -62 0 -62z', N, 8) +
  rett(-14, -76, 28, 24, 8, N, 7);
const PACCHI = [
  [R, '#c81f2b'],
  [A, '#d9660a'],
  [C, '#1c86d6'],
  [L, '#5fa512'],
  [W, '#6336c9'],
];
// più pezzi già disegnati con lo stesso contorno attorno a tutti
const fuse2 = (d, c) => `<g fill="${I}" stroke="${I}" stroke-width="17" stroke-linejoin="round">${d}</g><g fill="${c}">${d}</g>`;
// la luna che ha fatto tardi: occhi mezzi chiusi e un ghigno storto
const lunatica =
  [-34, 34]
    .map(x =>
      m(
        x,
        -12,
        1,
        0,
        forma(ov(0, 0, 24, 30), '#fff', 7) +
          piena(ov(5, 9, 10, 14), I) +
          piena('M7 0L16 -4L14 8z', '#fff') +
          forma('M-24 -4A24 30 0 0 1 24 -4Q0 2 -24 -4z', '#f2bf45', 6) +
          riga('M-16 38Q0 46 16 38', 5),
      ),
    )
    .join('') + riga('M-30 54Q4 74 36 46M30 40Q42 42 44 54', 8);
const O = {
  'slot/ciliegie': () =>
    riga('M-40 26Q-30 -46 34 -84Q44 -30 46 34', 16) +
    riga('M-40 26Q-30 -46 34 -84Q44 -30 46 34', 6, V) +
    forma('M34 -84Q-22 -108 -56 -74Q-20 -44 34 -84z', V, 8) +
    riga('M20 -82Q-10 -86 -34 -76', 5) +
    tondo(-42, 48, 42, R, 9) +
    tondo(48, 56, 42, R, 9) +
    piena('M-78 60Q-42 96 -6 62Q-12 86 -42 86Q-70 84 -78 60zM12 68Q48 104 84 70Q78 94 48 94Q20 92 12 68z', '#c81f2b') +
    lustro(-52, 38, 22) +
    lustro(38, 46, 22),
  'slot/limone': () =>
    m(
      0,
      4,
      1,
      -24,
      forma(
        'M-100 0Q-84 -8 -76 -28Q-54 -66 0 -66Q56 -66 78 -26Q84 -10 100 -4Q106 6 96 12Q84 14 78 26Q54 66 0 66Q-56 66 -78 24Q-84 12 -98 10Q-106 6 -100 0z',
        G,
        9,
      ) +
        piena('M-72 22Q-10 52 74 18Q50 62 0 62Q-50 62 -72 22z', '#f29a12') +
        lustro(-34, -24, 26) +
        [
          [20, -30],
          [44, -10],
          [6, 2],
          [-20, 14],
        ]
          .map(([x, y]) => piena(ov(x, y, 4, 4), '#f29a12'))
          .join(''),
    ) + m(68, -56, 0.9, -34, forma('M0 0Q-14 -44 26 -48Q38 -12 0 0z', V, 8)),
  'slot/uva': () =>
    riga('M4 -56Q0 -82 18 -98', 18) +
    riga('M4 -56Q0 -82 18 -98', 7, M) +
    [
      [-54, -30],
      [0, -36],
      [54, -30],
      [-30, 6],
      [28, 6],
      [0, 42],
      [-54, -30],
    ]
      .map(([x, y]) => tondo(x, y, 30, I, 14))
      .join('') +
    tondo(0, 76, 24, I, 12) +
    [
      [-54, -30],
      [54, -30],
      [0, -36],
      [-30, 6],
      [28, 6],
      [0, 42],
    ]
      .map(([x, y]) => tondo(x, y, 30, W, 6) + lustro(x - 8, y - 6, 13))
      .join('') +
    tondo(0, 78, 23, W, 6) +
    lustro(-6, 72, 10) +
    forma('M6 -62Q30 -96 76 -80Q86 -54 60 -48Q50 -66 6 -62z', V, 7),
  'slot/quadrifoglio': () =>
    riga('M8 10Q14 60 48 92', 20) +
    riga('M8 10Q14 60 48 92', 9, V) +
    fuse2([0, 90, 180, 270].map(r => m(0, -8, 1.06, r + 45, `<path d="${cuoreV}"/>`)).join(''), V) +
    [0, 90, 180, 270].map(r => m(0, -8, 1.06, r + 45, riga('M0 -12L0 -44', 6, '#0f7d3c'))).join('') +
    lustro(-40, -46, 16) +
    lustro(32, -48, 14),
  'slot/diamante': () =>
    forma('M-62 -70L62 -70L104 -18L0 92L-104 -18z', C, 9) +
    piena('M-58 -65L-32 -18L-98 -18z', '#bfe6ff') +
    piena('M58 -65L32 -18L98 -18z', '#2f95e6') +
    piena('M-58 -65L58 -65L32 -18L-32 -18z', '#dff3ff') +
    piena('M-98 -18L-32 -18L0 86z', '#7ccbff') +
    piena('M98 -18L32 -18L0 86z', '#1c7fd0') +
    riga('M-102 -18L102 -18M-32 -18L0 88L32 -18M-32 -18L-60 -68M32 -18L60 -68M-32 -18L0 -68L32 -18', 5) +
    forma('M-62 -70L62 -70L104 -18L0 92L-104 -18z', 'none', 9),
  ...Object.fromEntries(PACCHI.map((c, i) => [`ruotone/pacco${i}`, () => scatola(...c)])),
  // la palla nera del biliardo: si vede bene in mezzo ai chiodi e nello spicchio verde
  'ruotone/pallina': () =>
    tondo(0, 0, 92, '#3a2f8f', 10) +
    piena('M-86 16Q-40 66 24 58Q70 50 86 10Q78 86 0 88Q-76 86 -86 16z', '#241b66') +
    tondo(10, 4, 46, N, 7) +
    t('8', 10, 4, 66, I) +
    lustro(-52, -44, 26),
  ...Object.fromEntries(
    TORI.flatMap((c, i) => [
      [`ruotone/toro${i}`, () => m(-3, 6, 0.95, 0, toro(c))],
      [`ruotone/zampa${i}`, () => zampa(c)],
    ]),
  ),
  // il toro intero, per lo spicchio e i pulsanti
  'ruotone/toro': () =>
    m(
      -2,
      14,
      0.94,
      0,
      [
        [-66, 14, 40],
        [-34, 18, -30],
        [24, 22, 34],
        [44, 14, -42],
      ]
        .map(([x, y, g]) => m(x, y, 0.92, g, m(0, 34, 1, 0, zampa(TORI[1]))))
        .join('') + toro(TORI[1]),
    ),
  'ruotone/razzo': () =>
    m(4, 6, 0.36, -38, m(-316, 0, 1.5, 0, fiamma) + razzo + [-104, -8, 88].map(x => tondo(x, 0, 32, C, 8)).join('')),
  'ruotone/volo': [640, 300, () => razzo],
  'ruotone/fiamma': [128, 100, () => fiamma],
  'ruotone/paracadute': () =>
    riga('M-88 -22L0 96L88 -22M-32 -20L0 96L32 -20', 6) +
    forma(
      'M-98 -20Q-98 -104 0 -104Q98 -104 98 -20Q82 -38 64 -20Q48 -38 32 -20Q16 -38 0 -20Q-16 -38 -32 -20Q-48 -38 -64 -20Q-82 -38 -98 -20z',
      R,
      8,
    ) +
    piena('M-32 -26Q-34 -88 0 -99Q34 -88 32 -26Q16 -40 0 -26Q-16 -40 -32 -26z', N) +
    riga('M-32 -20Q-36 -88 0 -104Q36 -88 32 -20', 5),
  'ruotone/luna': () =>
    tondo(0, 0, 100, '#ffe08a', 9) +
    [
      [-62, 34, 14],
      [58, -58, 12],
      [66, 40, 18],
      [-20, -76, 9],
    ]
      .map(([x, y, r]) => piena(ov(x, y, r, r), '#f2bf45'))
      .join('') +
    lunatica,
  'ruotone/botto': () =>
    forma(stella(106, 62, 11, 0.1), R, 9) + piena(stella(76, 46, 11, 0.3), G) + t('BOOM', 0, 2, 44, N, 7, -8),
  'ruotone/stella': () => forma(stella(98, 46, 5), G, 12),
  // la città: due file di palazzi che scorrono (il foglio si ripete), e il sipario ai lati
  'ruotone/citta': [
    1200,
    420,
    () =>
      m(
        -600,
        210,
        1,
        0,
        palazzo(0, 130, 210, '#4a3fa0', griglia(4, 5, [1, 6, 7, 12, 15, 18])) +
          palazzo(122, 104, 300, '#3a2f8f', griglia(3, 7, [0, 4, 8, 9, 13, 17, 20])) +
          palazzo(
            222,
            164,
            170,
            '#5a4fb5',
            griglia(5, 3, [2, 5, 9, 11]),
            m(304, -200, 1, 0, riga('M-40 20L-40 40M40 20L40 40', 8) + rett(-62, -26, 124, 50, 10, I, 5) + t('BAR', 0, 0, 40, K)),
          ) +
          palazzo(380, 112, 260, '#3a2f8f', griglia(3, 6, [1, 3, 8, 10, 14, 16])) +
          palazzo(486, 150, 190, '#4a3fa0', griglia(4, 4, [0, 6, 9, 15])) +
          palazzo(
            630,
            100,
            340,
            '#5a4fb5',
            griglia(3, 8, [2, 3, 7, 11, 12, 18, 22]),
            riga('M680 -340L680 -390', 8) + tondo(680, -396, 9, R, 5),
          ) +
          palazzo(
            724,
            156,
            150,
            '#3a2f8f',
            griglia(5, 2, [1, 6]),
            m(
              802,
              -176,
              1,
              0,
              riga('M-50 16L-50 34M50 16L50 34', 8) + rett(-80, -24, 160, 46, 10, I, 5) + t('CASINO', 0, 0, 25, G),
            ),
          ) +
          palazzo(874, 118, 280, '#4a3fa0', griglia(3, 7, [1, 5, 6, 10, 14, 19])) +
          palazzo(986, 126, 200, '#5a4fb5', griglia(4, 4, [3, 5, 8, 14])) +
          palazzo(1106, 96, 250, '#3a2f8f', griglia(3, 6, [0, 7, 9, 13, 17])),
      ),
  ],
  'ruotone/sfondo': [
    1200,
    300,
    () =>
      m(
        -600,
        150,
        1,
        0,
        [
          [0, 90, 120],
          [84, 120, 190],
          [198, 70, 90],
          [262, 130, 230],
          [386, 90, 140],
          [470, 110, 250],
          [574, 80, 110],
          [648, 140, 180],
          [782, 90, 240],
          [866, 120, 130],
          [980, 90, 210],
          [1064, 140, 150],
        ]
          .map(([x, w, h]) => pieno(x, -h, w, h + 10, 0, '#2c2372'))
          .join(''),
      ),
  ],
  'ruotone/tenda': [
    300,
    900,
    () =>
      forma('M-160 -460L120 -460Q150 -160 30 60Q-20 180 -160 220z', '#c81f2b', 12) +
      piena(
        'M-104 -454Q-70 -200 -150 100L-160 100L-160 -454zM-10 -454Q30 -200 -70 130L-108 158Q-30 -160 -56 -454zM80 -454Q104 -200 0 76L-28 106Q50 -160 40 -454z',
        '#96131f',
      ) +
      forma(
        'M-160 -460L134 -460L134 -400Q110 -372 85 -400Q60 -372 36 -400Q11 -372 -13 -400Q-38 -372 -62 -400Q-87 -372 -111 -400Q-136 -372 -160 -400z',
        R,
        10,
      ) +
      forma('M-160 178Q-60 160 8 60L34 78Q-30 196 -160 222z', G, 9),
  ],
};
// --- la corsa dei cavalli (cavalli/*.svg): ogni cavallo è un foglio con dieci figure in fila: otto della falcata, fermo, e il vincitore ---
const CAV = { L: 320, H: 280, N: 10 };
// [manto, più scuro, criniera, colori del fantino]: i colori del fantino sono CAV_COLORI in js/giochi/cavalli.js
const CAVALLI = [
  ['#a5612f', '#7a4219', '#3a1d10', '#ff3d2e'],
  ['#4a3b63', '#33284a', '#1d1545', '#4db8ff'],
  ['#e8b06a', '#c98a3d', '#fff0c8', '#ffc51f'],
  ['#cfd3e6', '#a3a9c6', '#6d7396', '#b48aff'],
  ['#c9642f', '#9c4519', '#ffd08a', '#ff8a1c'],
  ['#7a4a35', '#5a3222', '#1d1545', '#fffaf0'],
  ['#f3ead8', '#d3c4a4', '#b08a5a', '#ff8db4'],
  ['#e0a35a', '#b97a30', '#1d1545', '#14bdb8'],
];
// una zampa a due pezzi: h l'anca, z lo zoccolo, verso 1 il ginocchio in avanti, -1 indietro
const gambaC = ([hx, hy], [fx, fy], verso, c, dentro) => {
  const [a, b] = [47, 47],
    d = Math.min(Math.hypot(fx - hx, fy - hy), a + b - 0.5),
    base = Math.atan2(fy - hy, fx - hx),
    g = Math.acos((a * a + d * d - b * b) / (2 * a * d)),
    q = base - verso * g,
    kx = hx + Math.cos(q) * a,
    ky = hy + Math.sin(q) * a,
    w = Math.atan2(fy - ky, fx - kx),
    X = kx + Math.cos(w) * b,
    Y = ky + Math.sin(w) * b;
  const v = `M${f1(hx)} ${f1(hy)}L${f1(kx)} ${f1(ky)}`,
    u = `M${f1(kx)} ${f1(ky)}L${f1(X)} ${f1(Y)}`,
    z = `<g transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1((w * 180) / Math.PI - 90)})">${piena('M-9 -8L9 -8L14 9L-9 9z', I)}</g>`;
  return riga(v, 34) + riga(u, 25) + z + riga(v, dentro ? 20 : 21, c) + riga(u, 12, c);
};
const corsiero = ([c, d, crine, seta], k, fase) => {
  // fase: 0-1 la falcata; -1 fermo; -2 ha vinto
  const corre = fase >= 0,
    vince = fase === -2,
    T2 = Math.PI * 2,
    su = corre ? Math.sin((fase + 0.08) * T2) * 9 - 6 : -4,
    giro = corre ? Math.sin((fase + 0.3) * T2) * 4 : 0,
    piede = (h, sfasa) => {
      if (!corre) return [h + (sfasa > 0.4 ? 4 : -6) + (sfasa % 0.4 ? 9 : 0), -2];
      const u = (((fase + sfasa) % 1) + 1) % 1;
      return u < 0.34
        ? [h + 52 - (u / 0.34) * 112, -2]
        : [h - 60 + ((u - 0.34) / 0.66) * 112, -2 - Math.sin(((u - 0.34) / 0.66) * Math.PI) * 46];
    },
    A1 = [-64, -90 + su],
    S1 = [48, -88 + su],
    testa = vince ? -20 : corre ? 16 + Math.sin((fase + 0.55) * T2) * 7 : 0,
    coda = corre ? Math.sin(fase * T2) * 8 : 34;
  const zampe = dietro =>
    gambaC(A1, piede(-64, dietro ? 0.1 : 0), -1, dietro ? d : c, dietro) +
    gambaC(S1, piede(46, dietro ? 0.56 : 0.46), 1, dietro ? d : c, dietro);
  const corpo = 'M-98 -112Q-94 -148 -52 -148Q-8 -138 32 -148Q68 -150 76 -122Q80 -92 52 -80Q0 -64 -52 -80Q-98 -84 -98 -112z',
    fantino =
      `<g transform="translate(0 ${f1(vince ? -4 : corre ? Math.sin((fase + 0.4) * T2) * 4 : 0)})">` +
      riga('M-12 -166L22 -150L2 -118', 25) +
      riga('M-12 -166L22 -150L2 -118', 13, '#fffaf0') +
      forma('M-10 -132L12 -128L22 -110L-10 -112z', I, 4) +
      (vince
        ? forma('M-26 -168Q-32 -216 -4 -224Q22 -226 20 -196L10 -160z', seta, 8) +
          riga('M10 -210Q40 -210 52 -236', 21) +
          riga('M10 -210Q40 -210 52 -236', 9, seta) +
          tondo(54, -238, 9, '#ffd9b8', 6) +
          tondo(4, -240, 16, '#ffd9b8', 7) +
          forma('M-16 -240Q-14 -262 8 -260Q26 -256 26 -240L36 -236Q30 -230 -16 -238z', seta, 7)
        : forma('M-30 -170Q-28 -200 8 -208Q38 -212 40 -194Q36 -174 -4 -156Q-26 -152 -30 -170z', seta, 8) +
          riga('M28 -192Q40 -166 66 -166', 21) +
          riga('M28 -192Q40 -166 66 -166', 9, seta) +
          tondo(68, -165, 8, '#ffd9b8', 6) +
          tondo(48, -216, 16, '#ffd9b8', 7) +
          forma('M28 -216Q28 -238 50 -238Q68 -236 70 -218L80 -214Q74 -208 28 -214z', seta, 7)) +
      '</g>';
  return (
    `<g transform="rotate(${f1(giro)} 0 -90)">` +
    `<g transform="translate(-92 ${f1(-124 + su)}) rotate(${f1(coda)})">${forma('M6 8Q-30 -26 -58 -6Q-50 -2 -62 14Q-44 8 -40 18Q-24 6 4 22z', crine, 7)}</g></g>` +
    zampe(1) +
    `<g transform="rotate(${f1(giro)} 0 -90) translate(0 ${f1(su)})">` +
    `<g transform="rotate(${f1(testa)} 56 -128)">` +
    forma('M66 -196L60 -224L82 -208z', c, 7) +
    forma(
      'M20 -146Q50 -170 70 -202Q90 -214 106 -200L142 -172Q152 -156 138 -148Q122 -144 108 -156Q98 -158 94 -150Q84 -122 72 -104z',
      c,
      9,
    ) +
    forma('M22 -142Q14 -158 26 -164Q26 -178 42 -182Q44 -198 60 -200Q66 -212 82 -206Q62 -174 40 -146z', crine, 7) +
    piena('M124 -160Q136 -172 143 -164Q146 -154 137 -151Q126 -150 124 -160z', d) +
    piena(ov(139, -164, 3, 4), I) +
    (vince ? forma('M106 -160Q120 -152 138 -152Q130 -134 110 -144z', '#fff', 5) : riga('M108 -158Q120 -152 134 -154', 5)) +
    forma(ov(98, -184, 10, 11), '#fff', 5) +
    piena(ov(101, -181, 5, 6), I) +
    forma('M88 -186A10 11 0 0 1 108 -186Q98 -180 88 -186z', d, 4) +
    riga('M84 -164L102 -150M66 -166L118 -176', 5) +
    '</g>' +
    '</g>' +
    `<g transform="rotate(${f1(giro)} 0 -90) translate(0 ${f1(su)})">` +
    piena('M20 -146L44 -148L72 -108L50 -82z', c) +
    '</g>' +
    `<g transform="rotate(${f1(giro)} 0 -90)"><g transform="translate(0 ${f1(su)})">${forma(corpo, c, 9)}${piena('M-92 -106Q-50 -84 0 -84Q48 -84 72 -108Q70 -92 50 -84Q0 -69 -52 -84Q-88 -88 -92 -106z', d)}${piena('M30 -140L66 -140L72 -118L56 -104L36 -112z', c)}</g></g>` +
    zampe(0) +
    `<g transform="rotate(${f1(giro)} 0 -90) translate(0 ${f1(su)})">` +
    piena('M-92 -112Q-90 -138 -62 -142L-40 -110L-52 -88Q-88 -90 -92 -112z', c) +
    piena('M34 -138L64 -138L70 -118L62 -92L34 -90z', c) +
    forma('M-74 -144L-20 -146L-18 -94L-70 -92z', '#fffaf0', 7) +
    t(String(k + 1), -46, -118, 46, I) +
    fantino +
    '</g>'
  );
};
const ZOLLA = Array.from({ length: 24 }, (_, i) => [(i * 137) % 600, ((i * 71) % 260) + 14, 14 + ((i * 29) % 26)]);
const PUBBLICO = [
  'gatto',
  'birra',
  'diavolo',
  'panda',
  'cocktail',
  'teschio',
  'rana',
  'polpo',
  'pizza',
  'cane',
  'squalo',
  'alieno',
  'toro',
  'uovo',
];
const C2 = {
  ...Object.fromEntries(
    CAVALLI.map((x, k) => [
      `cavalli/${k}`,
      [
        CAV.L * CAV.N,
        CAV.H,
        () =>
          m(
            (-CAV.L * CAV.N) / 2,
            128,
            1,
            0,
            Array.from({ length: CAV.N }, (_, i) =>
              m(CAV.L * (i + 0.5) - 5, 0, 1, 0, corsiero(x, k, i < 8 ? i / 8 : 7 - i)),
            ).join(''),
          ),
      ],
    ]),
  ),
  // gli spalti: due file di pubblico, e sotto i cartelloni. Si ripetono
  'cavalli/tribuna': [
    1120,
    300,
    () =>
      m(
        -560,
        150,
        1,
        0,
        pieno(0, -300, 1120, 300, 0, '#4a3fa0') +
          pieno(0, -300, 1120, 26, 0, R) +
          riga('M0 -274L1120 -274', 8) +
          [0, 1]
            .map(
              f =>
                pieno(0, -190 + f * 84, 1120, 84, 0, ['#5a4fb5', '#4a3fa0'][f]) +
                riga(`M0 ${-190 + f * 84}L1120 ${-190 + f * 84}`, 6) +
                PUBBLICO.slice(f * 7, f * 7 + 7)
                  .map(
                    (n, i) =>
                      `<svg x="${i * 160 + 16 + f * 40}" y="${-268 + f * 84}" width="118" height="${78}" viewBox="-160 -400 320 212">${mezzo(n, 0, n === 'oca' ? 110 : 0, 1, [R, G, C, V, F, T, A][(i * 3 + f) % 7])}</svg>`,
                  )
                  .join(''),
            )
            .join(''),
      ),
  ],
  'cavalli/cartelli': [
    1440,
    84,
    () =>
      m(
        -720,
        42,
        1,
        0,
        [
          ['BIRRA TIEPIDA', G, I],
          ['PIZZA DI IERI', R, N],
          ['BANCA DEL SONNO', C, I],
          ['MUTANDE VOLANTI', K, I],
        ]
          .map(([s, c, k], i) => rett(i * 360, -80, 360, 84, 0, c, 8) + t(s, i * 360 + 180, -38, s.length > 13 ? 25 : 30, k))
          .join(''),
      ),
  ],
  // la terra della pista: zolle e un solco ogni tanto, per vedere la velocità
  'cavalli/terra': [
    600,
    300,
    () =>
      m(-300, -150, 1, 0, ZOLLA.map(([x, y, w]) => riga(`M${x} ${y}L${x + w} ${y}`, 7, y % 3 ? '#d9985a' : '#f5c98d')).join('')),
  ],
};
Object.assign(O, C2);
// l'icona del sito: l'oca che fa caciara, coi raggi dietro (icone/icona.svg; il .png per iPhone è la stessa immagine a 180 px, senza angoli tondi)
const icona = () => {
  let raggi = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI,
      q = d => `${f1(90 + 170 * Math.cos(a + d))} ${f1(112 + 170 * Math.sin(a + d))}`;
    raggi += `<path d="M90 112L${q(-0.13)}L${q(0.13)}z" fill="#ffd95a"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><defs><clipPath id="q"><rect width="180" height="180" rx="40"/></clipPath></defs><g clip-path="url(#q)"><path fill="${A}" d="M0 0h180v180H0z"/>${raggi}${mezzo('oca', ...ICONA)}</g></svg>`;
};
const ICONA = [80, 236, 0.46, '#fffaf0'];
// il dorso delle carte da gioco: l'oca a due teste, come le figure, così non c'è un verso; f francesi, n napoletane, p piacentine
const dorso = (h, c, chiaro, tinta) => {
  const rombi = Array.from({ length: 60 }, (_, i) => [(i % 6) * 28, ((i / 6) | 0) * 34])
    .filter(([, y]) => y < h + 34)
    .map(([x, y]) => `M${x} ${y - 17}l14 17l-14 17l-14 -17z`)
    .join('');
  const testa = `<g clip-path="url(#m)">${m(h < 200 ? 66 : 65, 42 + 447 * (h < 200 ? 0.31 : 0.36), h < 200 ? 0.31 : 0.36, 0, `<g style="--s:${tinta}">${P.busto(P.NOMI.indexOf('oca'))}</g>`)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 ${h}"><defs><clipPath id="d"><rect x="8" y="8" width="124" height="${h - 16}" rx="9"/></clipPath><clipPath id="m"><rect x="28" y="34" width="84" height="${h / 2 - 34}"/></clipPath></defs><path fill="${N}" d="M0 0h140v${h}H0z"/><g clip-path="url(#d)"><path fill="${c}" d="M0 0h140v${h}H0z"/><path d="${rombi}" fill="${chiaro}"/></g><rect x="8" y="8" width="124" height="${h - 16}" rx="9" fill="none" stroke="${I}" stroke-width="4"/><rect x="28" y="34" width="84" height="${h - 68}" rx="12" fill="${G}"/>${testa}<g transform="rotate(180 70 ${h / 2})">${testa}</g><path d="M28 ${h / 2}H112" stroke="${I}" stroke-width="4"/><rect x="28" y="34" width="84" height="${h - 68}" rx="12" fill="none" stroke="${I}" stroke-width="4"/></svg>`;
};
const DORSI = { f: [196, B, '#4a93ff', R], n: [231.5, R, '#ff7a6c', B], p: [253.8, V, '#48c97d', R] };
// chi esce dal foglio di lato: da dove a dove arriva; il foglio si allarga e i piedi restano in fondo
const LARGO = {
  blackjack: [0, 587],
  briscola: [0, 595],
  burraco: [-50, 584],
  buzzer: [18, 602],
  cavalli: [0, 564],
  cinque: [0, 584],
  completa: [0, 583],
  dadi: [0, 601],
  dama: [0, 568],
  disegna: [0, 566],
  forza4: [0, 584],
  frecce: [0, 580],
  gruppo: [-13, 582],
  impostore: [-37, 596],
  intesa: [-33, 590],
  libero: [-16, 597],
  meme: [0, 588],
  navale: [-28, 607],
  nomi: [0, 599],
  numero: [0, 572],
  oca: [0, 570],
  probabile: [-6, 569],
  roulette: [0, 584],
  ruota: [0, 593],
  santa: [0, 568],
  sapientoni: [0, 569],
  scopone: [-28, 592],
  sintonia: [0, 575],
  soldi: [0, 565],
  tombola: [0, 606],
  tressette: [0, 591],
  tris: [0, 593],
  trivia: [0, 585],
};
const una = k => {
  const [a, b] = LARGO[k] || [0, 560],
    h = (b - a) * 0.75;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a} ${f1(420 - h)} ${b - a} ${f1(h)}">${D[k]()}</svg>`;
};
const quali =
  process.argv[2] === 'foglio' || !process.argv[2]
    ? Object.keys(D)
    : process.argv[2] === 'oggetti'
      ? []
      : process.argv[2].split(',');
if (process.argv[2] === 'foglio' || !process.argv[2])
  RE.forEach((f, i) =>
    fs.writeFileSync(
      path.join(QUI, `reazioni/${i}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200">${f()}</svg>`,
    ),
  );
if (!process.argv[2]) fs.writeFileSync(path.join(QUI, 'icone/icona.svg'), icona());
for (const k of quali) fs.writeFileSync(path.join(QUI, 'figure', k + '.svg'), una(k));
if (process.argv[2] === 'foglio') {
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  fs.writeFileSync(
    path.join(__dirname, 'out/disegni.html'),
    `<body style="margin:0;background:#ff9d5c;font:14px sans-serif">${quali.map(k => `<div style="display:inline-block;width:236px"><img src="../../figure/${k}.svg" width="236" height="177" style="background:#0000000d;display:block">${k}</div>`).join('')}`,
  );
}
if (!process.argv[2] || process.argv[2] === 'oggetti')
  for (const [k, v] of Object.entries(DORSI)) fs.writeFileSync(path.join(QUI, `carte/${k}-dietro.svg`), dorso(...v));
if (!process.argv[2] || process.argv[2] === 'oggetti')
  for (const [k, v] of Object.entries(O)) {
    const [w, h, d] = Array.isArray(v) ? v : [224, 224, v];
    fs.writeFileSync(
      path.join(QUI, k + '.svg'),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}">${d()}</svg>`,
    );
  }
console.log(quali.length, 'disegni,', Math.round(quali.reduce((s, k) => s + una(k).length, 0) / 1024), 'KB');
