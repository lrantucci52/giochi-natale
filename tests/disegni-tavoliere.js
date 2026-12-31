// Disegna i tavolieri e i pezzi di forza 4, dama e scacchi e la tavola del tris (tavoliere/*.svg), con lo stesso tratto dei personaggi.
// uso: node tests/disegni-tavoliere.js. Le misure dei campi sono quelle di js/comune/tavoliere.js (TIPI): se cambiano lì si rifà il disegno
const fs = require('fs'),
  path = require('path'),
  QUI = path.join(__dirname, '..'),
  leggi = f => fs.readFileSync(path.join(QUI, f), 'utf8');
const P = new Function(leggi('js/comune/personaggi.js') + ';return Personaggi')(),
  TIPI = new Function(leggi('js/comune/tavoliere.js') + ';return Tavoliere')().TIPI;
const { forma, riga, piena, tondo, ov, I } = P;
const scrivi = (f, vb, d) =>
  fs.writeFileSync(path.join(QUI, 'tavoliere', f + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${d}</svg>`);
const rett = (x, y, w, h, r, c, sp = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${sp ? ` stroke="${I}" stroke-width="${sp}"` : ''}/>`,
  f1 = x => +x.toFixed(1),
  sposta = (x, y, s, d, sx = s) => `<g transform="translate(${x} ${y}) scale(${sx} ${s})">${d}</g>`;
// --- le tavole: una cornice col suo spessore davanti, e le caselle ---
const CHIARA = '#ffeccb',
  SCURA = '#f0913f',
  CORNICE = '#3a2f8f';
const tavola = t => {
  const H = 1000 * t.a,
    x = t.bx * 10,
    y = (t.by / 100) * H,
    w = t.cw * 10,
    h = (t.ch / 100) * H,
    fine = H - 6,
    spesso = H < 900 ? 26 : 16;
  let d = rett(5, 5 + spesso, 990, fine - 5 - spesso, 34, '#241b66', 8) + rett(5, 5, 990, fine - 5 - spesso, 34, CORNICE, 8);
  d += riga(`M26 40Q26 24 42 24L300 24`, 7, '#8f83e6');
  d += rett(f1(x - 9), f1(y - 9), f1(w * 8 + 18), f1(h * 8 + 18), 10, I) + rett(f1(x), f1(y), f1(w * 8), f1(h * 8), 0, CHIARA);
  for (let i = 0; i < 64; i++) {
    const c = i % 8,
      r = (i / 8) | 0;
    if ((r + c) % 2) d += rett(f1(x + c * w), f1(y + r * h), f1(w + 0.4), f1(h + 0.4), 0, SCURA);
  }
  return [`0 0 1000 ${f1(H)}`, d];
};
for (const g of ['dama', 'scacchi']) {
  scrivi(g, ...tavola(TIPI[g]));
  scrivi(g + '-tel', ...tavola({ ...TIPI[g], ...TIPI[g].tel }));
}
// --- le pedine e i pezzi. Il foglio è 156 × 198, il piede sta in (78, 133): js/css li appoggiano così sulla casella ---
const pezzo = (f, d) => scrivi(f, '0 0 156.4 198.1', `<g transform="translate(78.2 133)">${d}</g>`);
const occhi = (x, y, r, d, [gx, gy] = [0, 0]) =>
  (d ? [x - d, x + d] : [x])
    .map(
      q =>
        forma(ov(q, y, r * 0.74, r), '#fff', 3.6) +
        piena(ov(q + gx * r * 0.2, y + r * 0.18 + gy * r * 0.2, r * 0.4, r * 0.58), I) +
        piena(ov(q + r * 0.12 + gx * r * 0.2, y - r * 0.12, r * 0.15, r * 0.2), '#fff'),
    )
    .join('');
const ghigno = (x, y, r, d) =>
  riga(
    `M${x - d - r} ${y - r * 1.5}L${x - d * 0.4} ${y - r * 0.85}M${x + d + r} ${y - r * 1.5}L${x + d * 0.4} ${y - r * 0.85}`,
    5,
  );
const TINTE = {
  b: { c: '#fffaf0', o: '#ddcfae', l: '#ffffff', a: '#ffc51f' },
  n: { c: '#5446c4', o: '#332a86', l: '#9488ee', a: '#ff3d2e' },
};
const W = 6; // il contorno
// una pedina: un dischetto spesso, con la faccia di chi la muove
const disco = (t, y, faccia) =>
  forma(`M-47 ${y}L-47 ${y + 15}A47 34 0 0 0 47 ${y + 15}L47 ${y}z`, t.o, W) +
  forma(ov(0, y, 47, 34), t.c, W) +
  (faccia ? `<ellipse cx="0" cy="${y}" rx="36" ry="24.500" fill="none" stroke="${t.o}" stroke-width="4"/>` : '');
const viso = (k, y) =>
  occhi(0, y - 5, 10, 12) +
  (k === 'n'
    ? ghigno(0, y - 5, 10, 12) + riga(`M-11 ${y + 13}Q0 ${y + 6} 11 ${y + 13}`, 4.5)
    : riga(`M-13 ${y + 8}Q0 ${y + 19} 13 ${y + 8}`, 4.5));
for (const k of 'bn') {
  const t = TINTE[k];
  pezzo(k + 'P-dama', disco(t, -10, 1) + viso(k, -10));
  pezzo(
    k + 'D-dama',
    disco(t, -4) +
      disco(t, -24, 1) +
      viso(k, -22) +
      sposta(
        0,
        -47,
        0.62,
        forma('M-52 4L-62 -58L-30 -28L0 -70L30 -28L62 -58L52 4Q0 -10 -52 4z', k === 'b' ? '#ffc51f' : '#ff3d2e', 9) +
          tondo(0, -72, 9, '#fff', 7) +
          tondo(-62, -62, 8, '#fff', 7) +
          tondo(62, -62, 8, '#fff', 7),
      ),
  );
  // gli scacchi: ognuno ha la sua sagoma, gli occhi e, i Neri, le sopracciglia cattive
  const base =
      forma('M-42 -2Q-42 -15 -31 -18L31 -18Q42 -15 42 -2L42 6Q0 26 -42 6z', t.a, W) +
      riga('M-34 3Q0 17 34 3', 4, k === 'b' ? '#e39a00' : '#b81d12'),
    collo = (x1, x2, y2) =>
      forma(`M${-x1} -14Q${-x1 + 8} -34 ${-x2} ${y2}L${x2} ${y2}Q${x1 - 8} -34 ${x1} -14Q0 -4 ${-x1} -14z`, t.c, W) +
      piena(`M${x2 - 9} ${y2 + 4}Q${x1 - 16} -34 ${x1 - 12} -13L${x1 - 4} -15Q${x1 - 11} -34 ${x2 - 3} ${y2 + 4}z`, t.o),
    sguardo = (y, r, d) => occhi(0, y, r, d) + (k === 'n' ? ghigno(0, y, r, d) : ''),
    bocca = (y, l = 9) =>
      riga(k === 'b' ? `M${-l} ${y}Q0 ${y + l * 0.9} ${l} ${y}` : `M${-l} ${y + 4}Q0 ${y - 2} ${l} ${y + 4}`, 4),
    luce = (x, y, h) => riga(`M${x} ${y}L${x} ${y + h}`, 5, t.l);
  pezzo(
    k + 'P',
    base +
      collo(28, 13, -46) +
      tondo(0, -62, 25, t.c, W) +
      riga('M-16 -72Q-12 -80 -4 -81', 5, t.l) +
      sguardo(-64, 9, 9) +
      bocca(-49, 7),
  );
  pezzo(
    k + 'R',
    base +
      forma('M-29 -14L-25 -74L25 -74L29 -14Q0 -4 -29 -14z', t.c, W) +
      piena('M14 -70L22 -70L25 -14L17 -12z', t.o) +
      forma(
        'M-35 -76L-35 -106L-19 -106L-19 -96L-8 -96L-8 -106L8 -106L8 -96L19 -96L19 -106L35 -106L35 -76Q0 -66 -35 -76z',
        t.c,
        W,
      ) +
      sguardo(-53, 10, 10) +
      bocca(-34, 9),
  );
  pezzo(
    k + 'B',
    base +
      collo(29, 13, -50) +
      forma('M-27 -58Q-30 -84 0 -112Q30 -84 27 -58Q0 -44 -27 -58z', t.c, W) +
      riga('M8 -100L-3 -84', 6) +
      tondo(0, -115, 7, t.a, 5) +
      forma('M-24 -52Q0 -40 24 -52Q28 -44 22 -40Q0 -30 -22 -40Q-28 -44 -24 -52z', t.a, 5) +
      sguardo(-69, 9, 9),
  );
  pezzo(
    k + 'N',
    base +
      forma('M6 -108Q44 -104 42 -52Q41 -30 32 -14L8 -14L20 -62z', t.a, W) +
      forma(
        'M-26 -14Q-28 -30 -15 -42Q-32 -38 -44 -45Q-54 -54 -46 -66Q-34 -80 -26 -92Q-22 -104 -10 -106L-6 -120L8 -106Q28 -96 27 -62Q26 -34 29 -14Q0 -4 -26 -14z',
        t.c,
        W,
      ) +
      piena(ov(-43, -57, 2.6, 3.4), I) +
      riga('M-41 -45Q-31 -47 -26 -53', 4) +
      occhi(-9, -78, 11, 0, [-0.6, 0]) +
      (k === 'n' ? riga('M-22 -95L-2 -87', 5) : ''),
  );
  pezzo(
    k + 'Q',
    base +
      collo(31, 15, -60) +
      forma('M-25 -60Q0 -48 25 -60L36 -100L18 -84L0 -108L-18 -84L-36 -100z', t.c, W) +
      piena('M12 -58L22 -62L31 -88L20 -78z', t.o) +
      [
        [-36, -102],
        [0, -111],
        [36, -102],
      ]
        .map(([x, y]) => tondo(x, y, 6.5, t.a, 4.5))
        .join('') +
      sguardo(-70, 8.5, 9) +
      (k === 'b' ? riga('M-7 -40Q0 -34 7 -40', 4) : riga('M-7 -36Q0 -42 7 -36', 4)),
  );
  pezzo(
    k + 'K',
    base +
      collo(33, 21, -72) +
      forma('M-29 -74Q-34 -96 -18 -100Q0 -90 18 -100Q34 -96 29 -74Q0 -62 -29 -74z', t.a, W) +
      forma('M-5 -98L-5 -108L-14 -108L-14 -118L-5 -118L-5 -127L5 -127L5 -118L14 -118L14 -108L5 -108L5 -98z', t.a, 5) +
      sguardo(-54, 10, 10) +
      forma(
        'M0 -40Q-8 -46 -18 -38Q-20 -30 -24 -32Q-20 -22 -8 -27Q0 -30 0 -32Q0 -30 8 -27Q20 -22 24 -32Q20 -30 18 -38Q8 -46 0 -40z',
        k === 'b' ? '#8a4a22' : I,
        3.5,
      ),
  );
}
// l'ombra è una macchia piatta sola, un po' più a destra del pezzo
scrivi('ombra', '0 0 403.6 291.5', `<ellipse cx="209" cy="153" rx="48" ry="25" fill="${I}" opacity=".3"/>`);
scrivi('ombra-dama', '0 0 403.6 291.5', `<ellipse cx="211" cy="158" rx="49" ry="35" fill="${I}" opacity=".3"/>`);
// --- forza 4: il pannello di dietro, quello davanti coi fori, i gettoni con la faccia ---
{
  const t = TIPI.forza4,
    H = 1000 * t.a,
    w = t.cw * 10,
    h = (t.ch / 100) * H,
    x = t.bx * 10,
    y = (t.by / 100) * H,
    fori = (r, giro = 1) =>
      Array.from({ length: 42 }, (_, i) => [x + ((i % 7) + 0.5) * w, y + (((i / 7) | 0) + 0.5) * h])
        .map(([a, b]) => `M${f1(a - r)} ${f1(b)}a${r} ${r} 0 1 ${giro} ${2 * r} 0a${r} ${r} 0 1 ${giro} ${-2 * r} 0z`)
        .join('');
  const vb = `0 0 1000 ${f1(H)}`,
    r = f1(Math.min(w, h) * 0.41);
  scrivi('forza4-dietro', vb, rett(24, 14, 952, f1(H - 60), 40, '#173a9e'));
  scrivi(
    'forza4',
    vb,
    forma(
      `M70 ${f1(H - 60)}L40 ${f1(H - 6)}L190 ${f1(H - 6)}L170 ${f1(H - 60)}zM930 ${f1(H - 60)}L960 ${f1(H - 6)}L810 ${f1(H - 6)}L830 ${f1(H - 60)}z`,
      '#1d4fc4',
      8,
    ) +
      `<path fill-rule="evenodd" fill="#2a6df0" stroke="${I}" stroke-width="8" d="M46 6H954Q994 6 994 46V${f1(H - 76)}Q994 ${f1(H - 36)} 954 ${f1(H - 36)}H46Q6 ${f1(H - 36)} 6 ${f1(H - 76)}V46Q6 6 46 6z${fori(r, 0)}"/>` +
      riga('M30 56Q30 28 58 28L330 28', 9, '#7fb0ff') +
      `<path d="${fori(r + 7)}" fill="none" stroke="#5b93ff" stroke-width="5"/>`,
  );
  const gettone = (c, o, l, faccia) =>
    tondo(0, 0, 57, c, 6) +
    `<circle r="45" fill="none" stroke="${o}" stroke-width="6"/>` +
    riga('M-38 -22Q-30 -38 -14 -43', 6, l) +
    faccia;
  scrivi(
    'gettone0',
    '-61.4 -60.7 122.8 121.4',
    gettone('#ff3d2e', '#c9210f', '#ffb3a8', occhi(0, -8, 14, 15) + ghigno(0, -8, 14, 15) + riga('M-15 21Q0 11 15 21', 6)),
  );
  scrivi(
    'gettone1',
    '-61.4 -60.7 122.8 121.4',
    gettone('#ffc51f', '#e39a00', '#fff3c2', occhi(0, -8, 14, 15) + riga('M-17 14Q0 30 17 14', 6)),
  );
}
console.log('tavoliere:', fs.readdirSync(path.join(QUI, 'tavoliere')).filter(f => f.endsWith('.svg')).length, 'disegni');
// --- la tavola del tris: nove caselle, le stesse distanze di .tris in css/02-comune.css (bordo 5,5%, spazio 3%) ---
{
  const c = (1000 - 110 - 60 * 0.89) / 3;
  let d =
    rett(5, 25, 990, 970, 60, '#241b66', 10) +
    rett(5, 5, 990, 965, 60, CORNICE, 10) +
    riga('M34 90Q34 34 90 34L300 34', 10, '#8f83e6');
  for (let i = 0; i < 9; i++)
    d += rett(f1(55 + (i % 3) * (c + 26.7)), f1(55 + ((i / 3) | 0) * (c + 26.7)), f1(c), f1(c), 34, i % 2 ? SCURA : CHIARA, 8);
  scrivi('tris', '0 0 1000 1000', d);
}
