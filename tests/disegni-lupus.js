// I fondali di Lupus in fabula: il paese di notte, all'alba e al voto davanti ai falò. Scrive lupus/*.svg: node tests/disegni-lupus.js
// Case, chiesa e abeti stanno ai lati: in mezzo si legge. Disegno 1920×1080, si taglia ai bordi (css/19-lupus.css).
const fs = require('fs'),
  OUT = __dirname + '/../lupus/';
const svg = (w, h, x) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${x}</svg>\n`;
// tre ore, gli stessi pezzi: cielo dall'alto, colline, abeti, muri, tetti, finestre, terra
const ORE = {
  notte: {
    I: '#0a0624',
    cielo: ['#17123f'],
    colli: ['#272066', '#1e1852'],
    abeti: '#171043',
    muri: ['#3a3085', '#332a78'],
    tetti: ['#5b3a9c', '#4b2f88'],
    luci: ['#ffc51f', '#1a1448'],
    terra: '#150f3a',
    strada: '#2b2368',
  },
  alba: {
    I: '#170c36',
    cielo: ['#2a2064', '#452a7a', '#6d3585', '#9c4480'],
    colli: ['#6a3378', '#4c2968'],
    abeti: '#35205a',
    muri: ['#7c4488', '#6d3b7e'],
    tetti: ['#c4576f', '#a94a70'],
    luci: ['#ffd98a', '#3a2364'],
    terra: '#281a50',
    strada: '#4a2d6c',
  },
  fuoco: {
    I: '#12061c',
    cielo: ['#22123d'],
    colli: ['#3a1c48', '#30173f'],
    abeti: '#27123a',
    muri: ['#7a3f4c', '#6b3548'],
    tetti: ['#a9483f', '#93403f'],
    luci: ['#ffb030', '#3d1c3c'],
    terra: '#341a34',
    strada: '#5a2c3e',
  },
};
const scena = (ora, c) => {
  const p = (d, f, w = 7) => `<path d="${d}" fill="${f}" stroke="${c.I}" stroke-width="${w}" stroke-linejoin="round"/>`,
    tondo = (x, y, r, f, w = 0) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${c.I}" stroke-width="${w}"` : ''}/>`,
    finestra = (x, y, accesa, w = 34, h = 44) =>
      p(`M${x} ${y}h${w}v${h}h${-w}z`, c.luci[accesa ? 0 : 1], 6) +
      `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${c.I}" stroke-width="4"/>`,
    casa = (x, y, w, h, t, k, luci) =>
      p(`M${x + w * 0.68} ${y - h - t * 0.95}h30v${t * 0.7}h-30z`, c.muri[1]) + // il comignolo
      p(`M${x} ${y}V${y - h}H${x + w}V${y}z`, c.muri[k]) +
      p(`M${x - 22} ${y - h + 6}L${x + w / 2} ${y - h - t}L${x + w + 22} ${y - h + 6}z`, c.tetti[k]) +
      luci.map(([a, b, s]) => finestra(x + a * w, y - b * h, s)).join('') +
      p(`M${x + w * 0.4} ${y}v-58q0-22 21-22t21 22v58z`, c.I === '#0a0624' ? '#241c60' : c.luci[1], 6),
    abete = (x, y, h) => {
      const w = h * 0.46;
      return p(
        `M${x} ${y - h}L${x + w * 0.36} ${y - h * 0.64}H${x + w * 0.2}L${x + w * 0.48} ${y - h * 0.34}H${x + w * 0.28}L${x + w * 0.62} ${y - h * 0.06}H${x - w * 0.62}L${x - w * 0.28} ${y - h * 0.34}H${x - w * 0.48}L${x - w * 0.2} ${y - h * 0.64}H${x - w * 0.36}z`,
        c.abeti,
        6,
      );
    },
    occhi = (x, y) => [-11, 11].map(k => `<path d="M${x + k - 8} ${y}q8 ${-9} 16 0q-8 7 -16 0z" fill="#ffc51f"/>`).join('');
  const cielo =
    c.cielo.map((f, i) => `<rect y="${i * 190}" width="1920" height="${1080 - i * 190}" fill="${f}"/>`).join('') +
    (ora === 'notte'
      ? [
          [330, '#1d174c'],
          [240, '#251e5d'],
          [165, '#30286f'],
        ]
          .map(([r, f]) => tondo(1610, 330, r, f))
          .join('') +
        tondo(1610, 330, 104, '#ffe9a8', 8) +
        tondo(1580, 300, 17, '#f0cf78') +
        tondo(1640, 356, 24, '#f0cf78') +
        tondo(1648, 290, 10, '#f0cf78')
      : ora === 'alba'
        ? tondo(960, 800, 250, '#b04472') + tondo(960, 800, 165, '#d95468', 8)
        : '') +
    (ora === 'alba'
      ? []
      : [
          [120, 210],
          [300, 130],
          [470, 300],
          [700, 170],
          [890, 120],
          [1120, 210],
          [1290, 140],
          [1400, 420],
          [1790, 190],
          [1830, 480],
          [90, 470],
          [610, 430],
        ]
    )
      .map(
        ([x, y], i) =>
          `<path d="M${x} ${y - 9 - (i % 3) * 3}L${x + 4} ${y - 4}L${x + 9 + (i % 3) * 3} ${y}L${x + 4} ${y + 4}L${x} ${y + 9 + (i % 3) * 3}L${x - 4} ${y + 4}L${x - 9 - (i % 3) * 3} ${y}L${x - 4} ${y - 4}z" fill="#cfc4ff"/>`,
      )
      .join('');
  // il lupo che ulula, sul colle sotto la luna
  const lupo =
    ora === 'notte'
      ? `<g transform="translate(1540 812)">${p('M0 0L8 -62Q10 -98 36 -112L46 -132L30 -178L44 -164L50 -184L62 -160L112 -196L84 -142Q88 -112 76 -92L84 -44L90 0H66L60 -40L40 -44L30 0z', c.abeti, 6)}</g>`
      : '';
  return svg(
    1920,
    1080,
    cielo +
      p('M-20 1100V820Q160 700 380 800T820 840Q1060 800 1260 850T1640 800Q1800 770 1940 830V1100z', c.colli[0]) +
      lupo +
      p('M-20 1100V900Q220 830 520 905T1120 920Q1480 890 1940 890V1100z', c.colli[1]) +
      [
        [395, 905, 190],
        [468, 920, 150],
        [1462, 915, 170],
        [1385, 925, 130],
        [330, 900, 240],
      ]
        .map(a => abete(...a))
        .join('') +
      (ora === 'notte' ? occhi(468, 884) + occhi(1462, 872) : '') +
      casa(-60, 960, 230, 170, 130, 1, [[0.62, 0.72, 0]]) +
      casa(150, 985, 190, 130, 110, 0, [
        [0.12, 0.78, 1],
        [0.7, 0.78, ora === 'fuoco'],
      ]) +
      // la chiesa, a destra
      p('M1690 985V700H1790V985z', c.muri[0]) +
      p('M1672 706L1740 560L1808 706z', c.tetti[0]) +
      `<path d="M1740 560v-54M1722 524h36" stroke="${c.I}" stroke-width="9"/>` +
      finestra(1723, 745, 0, 34, 52) +
      casa(1775, 985, 210, 150, 120, 1, [[0.15, 0.75, 1]]) +
      casa(1540, 995, 165, 115, 95, 1, [[0.1, 0.8, ora !== 'alba']]) +
      p('M-20 1100V978Q300 1000 700 985T1300 990T1940 975V1100z', c.terra) +
      `<path d="M820 1080Q900 1020 880 992H1030Q1040 1030 1140 1080z" fill="${c.strada}"/>` +
      abete(60, 1060, 170) +
      abete(1870, 1065, 190),
  );
};
for (const o in ORE) fs.writeFileSync(`${OUT}${o}.svg`, scena(o, ORE[o]));
// il falò: due fiamme che si alternano nella pagina, e la legna
const I = '#12061c',
  f = (d, c, w = 8) => `<path d="${d}" fill="${c}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round"/>`;
fs.writeFileSync(
  OUT + 'falo.svg',
  svg(
    300,
    360,
    f(
      'M150 14Q176 70 222 108Q286 168 262 244Q240 318 150 322Q60 318 38 244Q20 176 74 128Q82 166 106 168Q92 84 150 14z',
      '#ff4b3e',
    ) +
      f(
        'M158 104Q166 150 200 180Q238 222 214 270Q194 314 150 314Q100 312 86 268Q76 226 108 196Q116 222 132 218Q128 156 158 104z',
        '#ff9a3d',
        7,
      ) +
      f(
        'M152 200Q166 232 184 250Q198 276 182 298Q168 314 150 314Q128 314 118 294Q110 268 130 250Q140 236 152 200z',
        '#ffe27a',
        6,
      ) +
      f('M30 318L250 282L262 312L42 348z', '#8a4b20') +
      f('M270 318L50 282L38 312L258 348z', '#a9602c'),
  ),
);
