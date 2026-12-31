// Disegna le copertine dei giochi (figure/*.svg) e le reazioni (reazioni/*.svg) coi personaggi di js/comune/personaggi.js e gli oggetti qui sotto.
// uso: node tests/disegni.js [gioco,gioco]   poi node tests/disegni.js foglio  fa vedere tutto in una pagina (tests/out/disegni.html)
// Il foglio è 560 × 420: la scena sta in basso, perché nella scheda sopra ci sono il nome e la frase.
const fs = require('fs'),
  path = require('path'),
  QUI = path.join(__dirname, '..');
const P = new Function(fs.readFileSync(path.join(QUI, 'js/comune/personaggi.js'), 'utf8') + ';return Personaggi')(),
  LETTERE = JSON.parse(fs.readFileSync(path.join(__dirname, 'lettere-insegna.json'), 'utf8'));
const { forma, riga, piena, tondo, ov, I, guanto, fuse } = P;
const R = '#ff3d2e', A = '#ff8a1c', G = '#ffc51f', L = '#8fd12f', V = '#1fae5a', T = '#14bdb8', C = '#4db8ff', B = '#2a6df0', W = '#8a5cf6', F = '#d64fd0', K = '#ff8db4', N = '#fffaf0', S = '#2f2760', M = '#8a4a22';
const f1 = x => +x.toFixed(1);
// sposta, ruota, ingrandisci
const m = (x, y, s, r, d) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${d}</g>`;
// un personaggio: x dei piedi, y dei piedi, grandezza, colore, e come in Personaggi.intero (r: gradi)
const p = (nome, x, y, s, col, o = {}) => `<g transform="translate(${x} ${y}) scale(${o.gira ? -s : s} ${s})${o.r ? ` rotate(${o.r})` : ''}" style="--s:${col}">${P.intero(nome, o)}</g>`;
// solo il corpo, che spunta: senza gambe e braccia
const mezzo = (nome, x, y, s, col, r = 0, o = {}) => m(x, y, s, r, `<g style="--s:${col}">${P.busto(P.NOMI.indexOf(nome), o.cappello)}</g>`);
// una scritta con le lettere delle insegne, centrata in (x, y): contorno se c'è
const t = (s, x, y, g, col = N, w = 0, r = 0) => {
  let a = 0;
  const L1 = [...s].map(c => {
      if (c === ' ') return (a += 300), '';
      const [av, d] = LETTERE[c],
        q = `<path transform="translate(${a} 0)" d="${d}"/>`;
      a += av;
      return q;
    }).join(''),
    k = g / 1000;
  return `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${k}) translate(${f1(-a / 2)} 350)" fill="${col}">${w ? `<g fill="${I}" stroke="${I}" stroke-width="${f1((w * 2) / k)}" stroke-linejoin="round"><g>${L1}</g><g transform="translate(0 ${f1((w * 0.8) / k)})">${L1}</g></g>` : ''}${L1}</g>`;
};
const rett = (x, y, w, h, r, c, sp = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${I}" stroke-width="${sp}" stroke-linejoin="round"/>`,
  pieno = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
// --- oggetti, centrati in (0,0) ---
const carta = (dentro, c = N, w = 84, h = 120) => rett(-w / 2, -h / 2, w, h, 12, c) + dentro;
const CUORE = 'M0 30Q-44 0 -34 -22Q-20 -38 0 -16Q20 -38 34 -22Q44 0 0 30z', PICCHE = 'M0 -34Q42 4 32 18Q18 30 6 12L14 34L-14 34L-6 12Q-18 30 -32 18Q-42 4 0 -34z', FIORI = 'M-12 0A15 15 0 1 1 -6 -16A15 15 0 1 1 6 -16A15 15 0 1 1 12 0A12 12 0 0 1 4 4L12 32L-12 32L-4 4A12 12 0 0 1 -12 0z', QUADRI = 'M0 -34L26 0L0 34L-26 0z';
const cfr = (v, seme, c) => carta(t(v, -22, -36, 34, c) + m(6, 14, 1, 0, piena(seme, c)));
const dado = (n, c = N) => {
  const q = { 1: [[0, 0]], 2: [[-20, -20], [20, 20]], 3: [[-22, -22], [0, 0], [22, 22]], 4: [[-20, -20], [20, -20], [-20, 20], [20, 20]], 5: [[-22, -22], [22, -22], [-22, 22], [22, 22], [0, 0]], 6: [[-20, -24], [20, -24], [-20, 0], [20, 0], [-20, 24], [20, 24]] }[n];
  return rett(-44, -44, 88, 88, 18, c) + q.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${c === N ? I : '#fff'}"/>`).join('');
};
const nuvola = (d, c = N, w = 170, h = 96, coda = 1) => forma(`M${-w / 2 + 24} ${-h / 2}L${w / 2 - 24} ${-h / 2}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 24}L${w / 2} ${h / 2 - 24}Q${w / 2} ${h / 2} ${w / 2 - 24} ${h / 2}L${coda * 10 + 22} ${h / 2}L${coda * 34} ${h / 2 + 34}L${coda * 10 - 16} ${h / 2}L${-w / 2 + 24} ${h / 2}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 24}L${-w / 2} ${-h / 2 + 24}Q${-w / 2} ${-h / 2} ${-w / 2 + 24} ${-h / 2}z`, c, 7) + d;
const orologio = d => rett(-14, -98, 28, 24, 6, N) + m(52, -62, 1, 42, rett(-10, -14, 20, 24, 5, N)) + tondo(0, 0, 78, R, 8) + tondo(0, 0, 58, N, 7) + d;
const stella = (r1, r2, n, g = 0) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = g + (i * Math.PI) / n - Math.PI / 2, r = i % 2 ? r2 : r1; d += `${i ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; } return d + 'z'; };
const spicchi = (r, n, col, dentro = 0) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2, b = a + (2 * Math.PI) / n; return `<path d="M${f1(Math.cos(a) * dentro)} ${f1(Math.sin(a) * dentro)}L${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}A${r} ${r} 0 0 1 ${f1(Math.cos(b) * r)} ${f1(Math.sin(b) * r)}L${f1(Math.cos(b) * dentro)} ${f1(Math.sin(b) * dentro)}z" fill="${col[i % col.length]}" stroke="${I}" stroke-width="4"/>`; }).join('');
const moneta = (r = 34, c = G) => tondo(0, 0, r, c, 7) + `<circle r="${r * 0.62}" fill="none" stroke="#e39a00" stroke-width="5"/>`;
const fiche = (c, r = 38) => tondo(0, 0, r, c, 7) + `<circle r="${r - 9}" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="${f1(((r - 9) * Math.PI) / 6)} ${f1(((r - 9) * Math.PI) / 6)}"/>` + `<circle r="${r - 19}" fill="${N}"/>`;
const mic = riga('M0 40L0 110', 26) + riga('M0 40L0 110', 12, '#8f86c9') + tondo(0, 0, 40, '#cfd6ea', 8) + riga('M-28 -14L28 -14M-34 6L34 6M-14 -34L-14 32M14 -34L14 32', 4, '#8f86c9') + rett(-34, 26, 68, 20, 8, R);
const quadro = (w, h, celle, col) => rett(-w / 2, -h / 2, w, h, 14, col) + celle;
const scacchi = (n, q, a, b) => Array.from({ length: n * n }, (_, i) => { const x = i % n, y = (i / n) | 0; return pieno(f1((x - n / 2) * q), f1((y - n / 2) * q), q + 0.5, q + 0.5, 0, (x + y) % 2 ? b : a); }).join('');
const pedina = (c, corona) => `<ellipse cx="0" cy="14" rx="46" ry="26" fill="${c}" stroke="${I}" stroke-width="7"/><path d="M-46 0L-46 14M46 0L46 14" stroke="${I}" stroke-width="7"/><path d="M-46 0H46V14H-46z" fill="${c}"/><ellipse cx="0" cy="0" rx="46" ry="26" fill="${c}" stroke="${I}" stroke-width="7"/><ellipse cx="0" cy="0" rx="28" ry="15" fill="none" stroke="${I}" stroke-width="4" opacity=".45"/>` + (corona ? m(0, 2, 0.5, 0, P.CAPPELLI.corona) : '');
const bomba = riga('M22 -112Q36 -156 74 -148Q104 -140 106 -168', 22) + riga('M22 -112Q36 -156 74 -148Q104 -140 106 -168', 9, '#ffdf9a') + forma('M-32 -88L-28 -120Q0 -130 32 -120L36 -88z', '#4a3fa0', 8) + tondo(0, 0, 106, '#3a2f8f', 8) + piena('M-98 24Q-60 82 20 78Q80 70 100 8Q96 100 0 102Q-84 98 -98 24z', '#241b66') + piena('M-78 -30Q-70 -68 -36 -84Q-24 -82 -32 -70Q-56 -58 -64 -26Q-72 -18 -78 -30z', '#fff') + m(106, -176, 0.62, 0, forma(stella(62, 32, 8), G, 9) + piena(stella(36, 18, 7), R));
const occhioni = (x, y, r, d, c = '') => [x - d, x + d].map(q => `<g transform="translate(${q} ${y})">${forma(ov(0, 0, r * 0.68, r), '#fff', 7)}${piena(ov(0, r * 0.18, r * 0.4, r * 0.62), I)}${piena(`M0 ${r * 0.1}L${r * 0.5} ${-r * 0.55}L${r * 0.62} ${-r * 0.02}z`, '#fff')}</g>`).join('') + c;
const cattivi = (x, y, d, r) => riga(`M${x - d - r} ${y - r * 1.5}L${x - d * 0.35} ${y - r * 0.8}M${x + d + r} ${y - r * 1.5}L${x + d * 0.35} ${y - r * 0.8}`, 12);
// il lupo e la bomba con la faccia: compaiono solo qui e nei loro giochi
const lupo = fuse(['M-122 -196Q-122 -344 0 -344Q122 -344 122 -196Q122 -70 0 -70Q-122 -70 -122 -196z', 'M-118 -240L-124 -420L-26 -334z', 'M118 -240L124 -420L26 -334z'], '#7b86b8') + piena('M-100 -300L-104 -378L-56 -330z', '#4d5688') + piena('M100 -300L104 -378L56 -330z', '#4d5688') + piena('M-86 -186Q-60 -226 0 -206Q60 -226 86 -186Q92 -90 0 -86Q-92 -90 -86 -186z', '#dfe4f7') + occhioni(0, -256, 36, 44) + cattivi(0, -256, 44, 36) + piena(ov(0, -204, 20, 14), I) + m(0, -176, 1, 0, P.BOCCHE.cattiva);
const cattiva = bomba + occhioni(0, -20, 34, 32) + cattivi(0, -20, 32, 32) + m(0, 28, 0.82, 0, P.BOCCHE.cattiva);
const luna = tondo(0, 0, 120, '#fff3b8', 8) + [[-50, -40, 20], [40, 30, 26], [30, -60, 12]].map(([x, y, r]) => piena(ov(x, y, r, r), '#f2dd80')).join('');
const matita = rett(-18, -110, 36, 150, 4, G) + pieno(-6, -106, 12, 142, 0, '#ffe08a') + forma('M-18 40L18 40L0 86z', '#ffe0ad', 7) + piena('M-7 68L7 68L0 86z', I) + rett(-18, -140, 36, 32, 10, K);
const telefono = d => rett(-44, -78, 88, 156, 18, S) + pieno(-34, -64, 68, 122, 8, N) + d;
const pistola = tondo(0, 0, 92, '#b9c4e6', 9) + Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 - Math.PI / 2; return tondo(f1(Math.cos(a) * 54), f1(Math.sin(a) * 54), 22, i ? S : G, 7); }).join('') + tondo(0, 0, 16, '#8f9ac6', 7);
const cavalloCorsa = (col, n, x, y, s) => p('cavallo', x, y, s, col, { m: [[-190, -230], [150, -110]] });
const nota = (x, y, c) => m(x, y, 1, 0, riga('M10 20L10 -34L40 -42L40 12', 9, I) + tondo(0, 22, 12, c, 6) + tondo(30, 14, 12, c, 6));
const D = {
  // --- fuori dai giochi ---
  gruppo: () => p('gatto', 150, 400, 0.62, B, { posa: 'saluta', gira: 1 }) + p('birra', 420, 400, 0.62, V, { posa: 'saluta' }) + p('dado', 285, 408, 0.74, W, { posa: 'esulta' }),
  coppa: () => p('trofeo', 280, 400, 0.86, R, { posa: 'esulta' }) + m(110, 120, 0.8, -10, forma(stella(40, 18, 5), G, 9)) + m(456, 150, 0.6, 14, forma(stella(40, 18, 5), G, 9)),
  // --- da ridere ---
  oca: () => p('birra', 455, 398, 0.44, R, { posa: 'esulta' }) + p('oca', 270, 408, 0.82, R, { posa: 'esulta' }) + m(116, 338, 1.06, -14, dado(5)) + m(190, 382, 0.6, 12, dado(3, R)),
  meme: () => m(250, 230, 1, -5, rett(-150, -118, 300, 236, 14, G, 9) + rett(-122, -90, 244, 180, 6, C, 7)) + m(250, 392, 0.62, -5, `<g style="--s:${R}">${P.CORPI.gatto.d()}</g>` + occhioni(0, -238, 44, 46) + m(0, -186, 0.86, 0, P.BOCCHE.urla)) + t('AHAH!', 250, 150, 56, N, 6, -5) + p('uovo', 452, 408, 0.52, W, { posa: 'esulta', chiusi: 'su' }),
  carte: () => m(196, 236, 1.7, -16, carta(t('...', 0, -20, 46, N), I)) + m(300, 220, 1.7, 4, carta(t('?!', 0, 0, 62, I))) + p('pizza', 424, 408, 0.6, R, { posa: 'indica', cappello: 'corna' }),
  disegna: () => m(200, 222, 1, -3, riga('M-70 100L-100 178M70 100L100 178', 16, I) + rett(-128, -110, 256, 220, 10, N, 8) + riga('M-90 50Q-60 -60 -20 20Q10 60 30 -20Q50 -70 90 -30', 13, F) + tondo(-60, -60, 20, G, 6)) + p('polpo', 430, 400, 0.62, B, { posa: 'indica' }) + m(300, 250, 0.72, 58, matita),
  mai: () => p('birra', 178, 404, 0.66, R, { posa: 'saluta', gira: 1 }) + p('panda', 392, 404, 0.68, G, { posa: 'paura', bocca: 'o' }),
  probabile: () => p('coniglio', 118, 404, 0.56, V, { posa: 'indica', gira: 1 }) + p('ciambella', 446, 404, 0.56, B, { posa: 'indica' }) + p('robot', 282, 408, 0.66, R, { posa: 'fianchi', bocca: 'ansia' }) + m(282, 118, 0.7, 0, forma('M-26 -50L26 -50L26 0L54 0L0 60L-54 0L-26 0z', R, 9)),
  completa: () => m(230, 190, 1.35, -3, nuvola(t('bla bla', -4, -14, 32, I) + riga('M-56 22L56 22', 9, R), N, 210, 110, 1)) + p('polpo', 400, 408, 0.7, R, { posa: 'saluta' }),
  lati: () => p('pizza', 140, 404, 0.66, R, { posa: 'fianchi' }) + p('hamburger', 424, 404, 0.68, B, { posa: 'fianchi' }) + t('o', 284, 250, 120, G, 8),
  // --- quiz e parole ---
  nomi: () => m(120, 300, 1.5, -8, rett(-44, -44, 88, 88, 14, R) + t('A', 0, 0, 74, N)) + m(230, 336, 1.2, 8, rett(-44, -44, 88, 88, 14, G) + t('B', 0, 0, 74, I)) + m(166, 176, 1.1, 6, rett(-44, -44, 88, 88, 14, C) + t('C', 0, 0, 74, I)) + p('cane', 412, 404, 0.72, R, { posa: 'esulta' }),
  lettere: () => [['P', V], ['A', G], ['R', N], ['T', V], ['Y', V]].map(([c, k], i) => m(82 + i * 98, 190 + (i % 2) * 14, 1, (i % 2 ? 4 : -4), rett(-44, -44, 88, 88, 14, k) + t(c, 0, 0, 68, I))).join('') + p('gatto', 280, 480, 0.62, B, { posa: 'regge', bocca: 'ride' }),
  trivia: () => t('?', 180, 220, 330, G, 11, -8) + p('robot', 392, 404, 0.74, B, { posa: 'saluta', bocca: 'ride' }),
  raffica: () => m(170, 254, 1.35, -8, orologio(t('8', 0, 0, 78, I))) + p('coniglio', 402, 404, 0.68, R, { m: [[-210, -250], [180, -100]], r: -8 }),
  rovescio: () => `<g transform="translate(372 96) rotate(180) scale(.66)" style="--s:${B}">${P.intero('ciambella', { posa: 'esulta' })}</g>` + m(168, 262, 1.6, 8, riga('M-46 -46L46 46M46 -46L-46 46', 50) + riga('M-46 -46L46 46M46 -46L-46 46', 28, R)),
  sapientoni: () => m(214, 232, 1, -4, quadro(300, 224, [0, 1, 2].map(y => [0, 1, 2].map(x => rett(-138 + x * 95, -100 + y * 69, 86, 60, 8, y === 1 && x === 2 ? G : B, 6) + t(`${(y + 1) * 100}`, -95 + x * 95, -70 + y * 69, 28, y === 1 && x === 2 ? I : N)).join('')).join(''), S)) + p('alieno', 446, 404, 0.56, R, { posa: 'indica' }),
  fake: () => m(196, 234, 1.05, -8, rett(-130, -140, 260, 280, 8, N, 8) + t('NEWS', 0, -98, 52, I) + pieno(-104, -62, 98, 92, 6, C) + riga('M14 -54L104 -54M14 -26L104 -26M14 2L104 2M14 28L80 28M-104 58L104 58M-104 86L104 86M-104 112L30 112', 9, '#a59fc4') + m(-55, 26, 0.24, 0, `<g style="--s:${R}">${P.CORPI.alieno.d()}</g>`)) + p('fantasma', 422, 400, 0.7, W, { posa: 'paura', bocca: 'urla' }),
  lingua: () => m(152, 150, 1.05, -4, nuvola(t('Hola!', 0, 0, 44, I), G, 180, 88, 1)) + m(410, 128, 0.95, 5, nuvola(t('Hello!', 0, 0, 40, I), C, 190, 84, -1)) + m(120, 288, 0.8, 5, nuvola(t('Ciao!', 0, 0, 44, I), K, 170, 84, 1)) + p('polpo', 300, 424, 0.68, R, { posa: 'saluta', bocca: 'urla' }),
  emoji: () => m(110, 210, 1.1, -8, tondo(0, 0, 62, G, 8) + occhioni(0, -14, 20, 18) + m(0, 10, 0.55, 0, P.BOCCHE.ride)) + m(250, 180, 1.5, 6, forma(CUORE, R, 6)) + m(392, 210, 1, -4, rett(-56, -40, 112, 86, 10, S) + rett(-56, -66, 112, 30, 6, N) + riga('M-34 -64L-46 -38M4 -64L-8 -38M42 -64L30 -38', 9)) + p('uovo', 250, 456, 0.56, B, { posa: 'esulta' }),
  numero: () => t('42', 190, 230, 210, G, 11, -5) + p('pallina', 414, 404, 0.72, W, { posa: 'indica' }),
  // --- bluff ---
  impostore: () => p('pedone', 92, 398, 0.52, B) + p('pedone', 468, 398, 0.52, B) + p('pedone', 280, 408, 0.72, R, { posa: 'fianchi', bocca: 'cattiva' }) + m(280, 408, 0.72, 0, forma('M-86 -352Q-40 -368 0 -346Q40 -368 86 -352Q92 -302 52 -292Q18 -286 0 -310Q-18 -286 -52 -292Q-92 -302 -86 -352z', I, 6) + occhioni(0, -324, 26, 38)),
  lupus: () => m(150, 170, 1, 0, luna) + m(372, 446, 0.92, 0, lupo) + m(236, 392, 1, 0, fuse([ov(-26, 0, 34, 26), ov(14, -8, 38, 30), ov(40, 6, 28, 22)], N, 7) + tondo(-54, -4, 18, S, 6) + occhioni(-56, -10, 9, 7)),
  bugia: () => m(150, 270, 1.3, -14, carta(rett(-30, -48, 60, 96, 6, N, 5) + t('?', 0, 0, 56, R), R)) + m(230, 262, 1.3, 6, carta(rett(-30, -48, 60, 96, 6, N, 5) + t('?', 0, 0, 56, B), B)) + p('carta', 420, 404, 0.66, V, { posa: 'fianchi', bocca: 'cattiva' }) + m(420, 404, 0.66, 0, riga('M4 -228L-170 -246', 34) + riga('M4 -228L-170 -246', 16, '#ffc98a')),
  bugiad: () => m(214, 262, 1.4, -12, forma('M-70 60L-52 -76L52 -76L70 60Q0 84 -70 60z', M, 8) + riga('M-58 -26Q0 -10 58 -26', 12, G) + `<ellipse cx="0" cy="-76" rx="52" ry="12" fill="#a5612f" stroke="${I}" stroke-width="8"/>`) + m(122, 372, 0.72, -10, dado(6)) + m(210, 384, 0.66, 14, dado(2)) + p('dado', 420, 404, 0.62, B, { posa: 'paura', bocca: 'cattiva' }),
  vero: () => m(112, 250, 1, -8, tondo(0, 0, 74, V, 8) + riga('M-32 2L-8 28L36 -26', 24, N)) + m(460, 250, 1, 8, tondo(0, 0, 74, R, 8) + riga('M-26 -26L26 26M26 -26L-26 26', 24, N)) + p('fantasma', 286, 402, 0.8, W, { m: [[-190, -230], [190, -230]], p: [-30, 30], bocca: 'boh' }),
  conosci: () => p('panda', 158, 404, 0.68, R, { posa: 'fianchi' }) + p('coniglio', 402, 404, 0.68, V, { posa: 'paura', bocca: 'o' }) + m(268, 116, 0.9, 0, nuvola(m(0, 2, 1.1, 0, piena(CUORE, R)), N, 130, 92, -1)),
  bevi: () => p('birra', 386, 404, 0.74, R, { posa: 'fianchi', bocca: 'cattiva' }) + m(168, 216, 1.2, -6, nuvola(t('?!', 0, 0, 74, R), N, 180, 124, 1)),
  fronte: () => p('avocado', 290, 440, 0.84, R, { posa: 'fermo', bocca: 'boh', guarda: [0, -1] }) + m(290, 108, 1.02, 90, telefono('')) + t('RE', 290, 108, 62, R),
  // --- a squadre ---
  ovvia: () => m(236, 320, 1, 0, rett(-170, -10, 110, 100, 8, C, 8) + rett(-60, -72, 116, 162, 8, G, 8) + rett(56, 26, 108, 64, 8, A, 8) + t('2', -115, 40, 58, I) + t('1', -2, 8, 74, I) + t('3', 110, 58, 44, I)) + p('radio', 452, 404, 0.5, R, { posa: 'indica' }) + m(232, 176, 0.6, -10, mic),
  tabu: () => p('rana', 190, 404, 0.82, R, { posa: 'paura', bocca: 'boh' }) + m(414, 226, 1, 5, rett(-92, -120, 184, 240, 16, N, 8) + pieno(-78, -104, 156, 48, 8, F) + t('SOLE', 0, -80, 40, N) + [-26, 14, 54, 92].map((y, i) => riga(`M-54 ${y}L${[44, 28, 50, 20][i]} ${y}`, 12, '#a59fc4') + riga(`M-66 ${y}L${[56, 40, 62, 32][i]} ${y}`, 5, R)).join('')),
  sintonia: () => m(238, 356, 1, 0, forma('M-196 0A196 196 0 0 1 196 0z', N, 9) + [[-0.36, C], [-0.18, G], [0, R], [0.18, G]].map(([a, c]) => { const q = 1.02 + a, b = q + 0.18; const X = (g, r) => `${f1(-Math.cos(g) * r)} ${f1(-Math.sin(g) * r)}`; return `<path d="M0 0L${X(q, 186)}A186 186 0 0 1 ${X(b, 186)}z" fill="${c}" stroke="${I}" stroke-width="4"/>`; }).join('') + riga('M0 0L-74 -150', 16, R) + tondo(0, 0, 40, R, 9)) + p('alieno', 460, 404, 0.52, R, { posa: 'indica' }),
  mimi: () => piena('M150 -20L410 -20L520 420L40 420z', '#ffffff3d') + `<ellipse cx="280" cy="392" rx="210" ry="26" fill="#ffffff66"/>` + p('cactus', 280, 398, 0.82, R, { m: [[-210, -300], [200, -140]], p: [-60, -60], g: [-30, 120], bocca: 'o' }),
  intesa: () => p('panda', 106, 404, 0.56, R, { posa: 'fermo' }) + p('cane', 280, 408, 0.6, B, { posa: 'paura', bocca: 'boh', guarda: [0, -1] }) + p('gatto', 452, 404, 0.56, V, { posa: 'fermo' }) + m(110, 134, 0.72, 0, nuvola(riga('M-50 0L46 0', 16, B), N, 160, 80, 1)) + m(446, 134, 0.72, 0, nuvola(riga('M-46 0L50 0', 16, R), N, 160, 80, -1)),
  chi: () => m(248, 240, 1, -3, quadro(400, 270, [['gatto', C], ['robot', G], ['oca', K], ['uovo', V], ['', S], ['alieno', A]].map(([n, c], i) => { const x = -126 + (i % 3) * 126, y = -64 + ((i / 3) | 0) * 126; return rett(x - 54, y - 56, 108, 112, 10, c, 7) + (n ? m(x, y + 78, 0.34, 0, `<svg x="-160" y="-390" width="320" height="216" viewBox="-160 -390 320 216">${mezzo(n, 0, n === 'oca' ? 110 : 40, 1, R)}</svg>`) : t('?', x, y, 90, G)); }).join(''), S)),
  // --- sfide ---
  bomba: () => m(300, 268, 1.24, 6, cattiva),
  miccia: () => m(262, 262, 1.3, 0, cattiva),
  cinque: () => t('5', 170, 226, 300, R, 11, -7) + p('coniglio', 402, 404, 0.7, G, { posa: 'esulta', bocca: 'urla' }),
  stress: () => p('avocado', 160, 404, 0.7, B, { posa: 'paura', bocca: 'ansia' }) + p('radio', 414, 404, 0.66, R, { posa: 'indica', bocca: 'urla' }) + nota(268, 130, R) + nota(214, 78, G),
  sfide: () => p('dado', 146, 404, 0.68, B, { m: [[-110, -250], [190, -260]], p: [70, 20], bocca: 'cattiva' }) + p('domino', 422, 404, 0.68, G, { m: [[-190, -260], [110, -250]], p: [-20, -70], bocca: 'cattiva' }) + m(288, 156, 1, 0, forma(stella(64, 34, 9), G, 8) + t('VS', 0, 0, 40, I)),
  frecce: () => m(224, 250, 1, 0, tondo(0, 0, 160, I, 6) + spicchi(134, 20, [N, S]) + `<circle r="86" fill="none" stroke="${R}" stroke-width="16"/><circle r="126" fill="none" stroke="${R}" stroke-width="16"/>` + tondo(0, 0, 26, V, 6) + tondo(0, 0, 11, R, 5)) + m(236, 244, 1, -36, riga('M0 0L110 0', 15) + riga('M4 0L108 0', 5, '#cfd6ea') + rett(92, -15, 80, 30, 8, G) + forma('M166 0L204 -40L250 -40L226 0L250 40L204 40z', R, 8)) + p('bersaglio', 470, 408, 0.42, B, { posa: 'esulta' }),
  russa: () => m(204, 244, 1.4, 8, pistola) + p('fantasma', 432, 400, 0.6, G, { posa: 'paura', bocca: 'ansia' }),
  soldi: () => m(168, 270, 1.3, -10, [16, 0].map(d => m(d, -d * 1.4, 1, 0, rett(-88, -48, 176, 96, 10, '#5fdc7f') + tondo(0, 0, 28, N, 6) + t('€', 0, 0, 38, V))).join('')) + m(238, 372, 0.9, 0, moneta()) + m(80, 380, 0.8, 0, moneta()) + p('squalo', 420, 404, 0.66, G, { posa: 'indica' }),
  // --- da tavolo ---
  forza4: () => m(230, 258, 1, 0, rett(-172, -122, 344, 262, 22, B, 9) + Array.from({ length: 20 }, (_, i) => { const x = i % 5, y = (i / 5) | 0, c = '....R' + '..RG.' + '.RGG.' + 'RGRGG'; const k = c[i]; return tondo(-132 + x * 66, -84 + y * 62, 25, k === 'R' ? R : k === 'G' ? G : '#153a8f', 5); }).join('')) + m(362, 66, 1, 0, tondo(0, 0, 27, R, 6)) + p('pallina', 474, 408, 0.42, R, { posa: 'esulta' }),
  dama: () => `<g transform="translate(224 284) scale(1 .62) rotate(45)">${rett(-134, -134, 268, 268, 10, M, 10)}${scacchi(4, 60, '#ffe0ad', '#b5672f')}</g>` + m(224, 226, 1, 0, pedina(N)) + m(224, 196, 1, 0, pedina(N, 1)) + m(142, 284, 0.92, 0, pedina(R)) + m(306, 284, 0.92, 0, pedina(R)) + p('gatto', 462, 404, 0.46, R, { posa: 'paura', bocca: 'boh' }),
  scacchi: () => p('cavallo', 176, 404, 0.86, R, { posa: 'fianchi' }) + p('pedone', 422, 404, 0.66, B, { posa: 'paura', bocca: 'ansia' }),
  tris: () => m(220, 246, 1, -4, rett(-144, -144, 288, 288, 26, N, 9) + riga('M-48 -120L-48 120M48 -120L48 120M-120 -48L120 -48M-120 48L120 48', 10, '#cfc6e6') + [[-96, -96], [0, 0], [96, 96]].map(([x, y]) => m(x, y, 1, 0, riga('M-24 -24L24 24M24 -24L-24 24', 28) + riga('M-24 -24L24 24M24 -24L-24 24', 14, R))).join('') + [[96, -96], [-96, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${I}" stroke-width="28"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${B}" stroke-width="14"/>`).join('')) + p('domino', 446, 404, 0.56, G, { posa: 'saluta' }),
  navale: () => m(262, 262, 1.2, -5, forma('M-150 0L150 0L118 76L-112 76z', R, 9) + piena('M-140 12L142 12L136 26L-134 26z', N) + rett(-70, -56, 116, 56, 8, N, 8) + rett(-34, -96, 54, 42, 6, G, 8) + [-44, -10, 22].map(x => tondo(x, -28, 10, C, 5)).join('') + riga('M46 -30L104 -54', 22) + riga('M46 -30L104 -54', 9, '#cfd6ea')) + m(446, 440, 0.6, 8, `<g style="--s:${R}">${P.busto(6)}</g>`) + forma('M-20 372Q30 336 80 366T180 366T280 366T380 366T480 366T600 366L600 460L-20 460z', B, 9) + riga('M60 404Q90 388 120 402M260 408Q290 392 320 406M430 408Q460 392 490 406', 8, C),
  // --- scommesse ---
  schedina: () => m(170, 236, 1.05, -8, rett(-104, -140, 208, 280, 10, N, 8) + pieno(-88, -124, 176, 44, 6, V) + t('1 X 2', 0, -102, 32, N) + [0, 1, 2, 3].map(y => [0, 1, 2].map(x => rett(-78 + x * 56, -62 + y * 50, 42, 38, 6, [1, 0, 2, 0][y] === x ? G : N, 5)).join('')).join('')) + m(400, 278, 1.18, 0, tondo(0, 0, 102, N, 9) + m(0, 0, 1, 0, forma(stella(40, 32, 5), I, 4)) + [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r})">${riga('M0 -36L0 -66', 7)}${piena('M-24 -96Q0 -104 24 -96L16 -68L-16 -68z', I)}</g>`).join('')),
  ruotone: () => m(280, 262, 1, 0, tondo(0, 0, 178, G, 10) + spicchi(154, 14, [R, N, B, G, V, K, W]) + Array.from({ length: 14 }, (_, i) => `<circle cx="${f1(Math.cos(i * 0.4488) * 166)}" cy="${f1(Math.sin(i * 0.4488) * 166)}" r="6" fill="#fff"/>`).join('') + tondo(0, 0, 46, G, 9) + m(0, 0, 0.8, 0, forma(stella(40, 18, 5), N, 7))) + m(280, 74, 1, 0, forma('M-28 -34L28 -34L0 34z', R, 9)),
  slot: () => m(260, 262, 1.1, 0, rett(-150, -130, 300, 262, 30, R, 9) + rett(-126, -84, 252, 112, 12, N, 8) + riga('M-42 -80L-42 24M42 -80L42 24', 7) + t('7', -84, -28, 84, R) + t('7', 0, -28, 84, R) + t('7', 84, -28, 84, R) + rett(-96, 56, 192, 40, 10, G, 7) + riga('M152 -10L190 -10L190 -96', 24) + riga('M152 -10L190 -10L190 -96', 9, '#cfd6ea') + tondo(190, -108, 26, G, 8)),
  cavalli: () => p('cavallo', 408, 398, 0.62, B, { m: [[-190, -250], [180, -200]], r: -6 }) + p('cavallo', 196, 408, 0.86, R, { m: [[-200, -300], [190, -180]], r: -8, bocca: 'urla' }) + riga('M470 180L548 180M450 230L520 230M476 280L552 280', 12, '#ffffffb0'),
  roulette: () => m(250, 250, 1, 0, tondo(0, 0, 170, M, 10) + spicchi(142, 18, [R, I]) + tondo(0, 0, 88, G, 8) + tondo(0, 0, 56, M, 7) + riga('M-40 0L40 0M0 -40L0 40', 15) + riga('M-40 0L40 0M0 -40L0 40', 6, G) + tondo(76, -84, 16, N, 6)) + p('pallina', 474, 408, 0.42, R, { posa: 'esulta' }),
  sicbo: () => m(140, 300, 1.5, -12, dado(4)) + m(420, 300, 1.5, 12, dado(6)) + p('dado', 284, 400, 0.78, G, { posa: 'esulta' }),
  // --- carte ---
  briscola: () => m(120, 250, 1.6, -14, carta(m(0, 0, 1.05, 0, moneta(30) + piena(stella(14, 7, 8), R)))) + m(206, 238, 1.6, 2, carta(riga('M0 -36L0 34', 22) + riga('M0 -36L0 34', 10, C) + riga('M-22 16L22 16', 16) + riga('M-22 16L22 16', 6, G))) + p('carta', 412, 404, 0.7, V, { posa: 'saluta', bocca: 'ride' }),
  uno: () => [[-34, R, '7'], [-11, G, '2'], [11, V, '5'], [34, B, '+4']].map(([r, c, n]) => `<g transform="translate(280 470) rotate(${r}) translate(0 -290)">${rett(-66, -96, 132, 192, 18, N, 9)}${rett(-54, -84, 108, 168, 10, c, 0)}<ellipse rx="44" ry="70" fill="${N}" stroke="${I}" stroke-width="6" transform="rotate(24)"/>${t(n, 0, 0, n.length > 1 ? 50 : 80, c === G ? '#e39a00' : c)}</g>`).join(''),
  blackjack: () => m(170, 236, 1.9, -12, cfr('A', PICCHE, I)) + m(270, 236, 1.9, 8, cfr('K', CUORE, R)) + p('robot', 456, 404, 0.5, R, { posa: 'saluta', bocca: 'ride', cappello: 'cilindro' }),
  scopa: () => m(196, 240, 1.7, -8, carta([[-20, -36], [20, -36], [-20, 0], [20, 0], [0, -18], [-20, 36], [20, 36]].map(([x, y]) => m(x, y, 0.32, 0, moneta())).join(''))) + m(378, 224, 1, 20, riga('M0 -170L0 40', 24) + riga('M0 -170L0 40', 11, M) + forma('M-38 40L38 40L66 150L-66 150z', G, 9) + riga('M-28 70L-40 146M0 66L0 146M28 70L40 146', 6, '#c98a00') + rett(-42, 30, 84, 24, 8, R)),
  scopone: () => [-30, -10, 10, 30].map((r, i) => `<g transform="translate(200 470) rotate(${r}) translate(0 -260) scale(1.45)">${carta(m(0, 0, 0.8, 0, [moneta(30), riga('M0 -36L0 34', 22) + riga('M0 -36L0 34', 10, C) + riga('M-20 16L20 16', 14), forma('M-24 -30L24 -30Q22 6 0 8Q-22 6 -24 -30zM-6 8L6 8L8 30L-8 30z', R, 6), riga('M-18 34L18 -34', 22) + riga('M-18 34L18 -34', 10, V)][i]))}</g>`).join('') + p('gatto', 440, 404, 0.58, G, { posa: 'saluta' }),
  tressette: () => [-20, 0, 20].map(r => `<g transform="translate(210 480) rotate(${r}) translate(0 -260) scale(1.7)">${carta(t('3', 0, 0, 82, [R, V, B][(r + 20) / 20]))}</g>`).join('') + p('panda', 440, 404, 0.58, R, { posa: 'esulta' }),
  poker: () => m(150, 226, 1.7, -12, cfr('A', QUADRI, R)) + m(238, 222, 1.7, 6, cfr('A', PICCHE, I)) + [[330, 372, R], [330, 350, R], [330, 328, R], [424, 380, B], [424, 358, B], [510, 384, V]].map(([x, y, c]) => m(x, y, 1, 0, `<g transform="scale(1 .6)">${fiche(c, 46)}</g>`)).join('') + p('squalo', 418, 340, 0.4, G, { posa: 'fianchi' }),
  burraco: () => [-45, -30, -15, 0, 15, 30, 45].map((r, i) => `<g transform="translate(250 500) rotate(${r}) translate(0 -290) scale(1.3)">${cfr('456789J'[i], i === 3 ? QUADRI : CUORE, R)}</g>`).join('') + p('uovo', 474, 408, 0.42, B, { posa: 'saluta' }),
  // --- altro ---
  santa: () => m(176, 306, 1.1, 0, rett(-96, -72, 192, 150, 10, R, 9) + rett(-106, -100, 212, 44, 8, R, 9) + pieno(-18, -96, 36, 170, 0, G) + riga('M-18 -92L-18 74M18 -92L18 74', 6) + m(0, -96, 1.1, 0, P.CAPPELLI.fiocco)) + p('oca', 404, 408, 0.72, R, { posa: 'saluta' }) + m(404, 408, 0.72, 0, m(30, -436, 0.9, 6, forma('M-52 6Q-46 -86 30 -92Q100 -86 112 -24Q84 -44 58 -30Q62 -10 56 6z', R, 9) + tondo(114, -16, 17, N, 7) + forma('M-60 -8Q0 -28 66 -8Q76 12 60 22Q0 6 -56 22Q-74 10 -60 -8z', N, 8))),
  tombola: () => m(196, 244, 1, -6, rett(-160, -92, 320, 196, 14, N, 9) + pieno(-146, -80, 292, 34, 6, R) + [0, 1, 2].map(y => [0, 1, 2, 3, 4].map(x => ((x + y * 2) % 3 ? rett(-140 + x * 57, -36 + y * 44, 50, 38, 5, (x + y) % 4 ? '#ffeccb' : G, 4) + t(`${x * 18 + y * 7 + 3}`, -115 + x * 57, -17 + y * 44, 22, I) : '')).join('')).join('')) + p('pallina', 444, 404, 0.62, B, { posa: 'saluta' }),
  ruota: () => m(200, 250, 1, 0, tondo(0, 0, 158, I, 0) + spicchi(148, 8, [R, G, V, C]) + tondo(0, 0, 30, N, 8)) + m(200, 84, 1, 0, forma('M-24 -30L24 -30L0 30z', N, 8)) + p('ciambella', 446, 404, 0.56, W, { posa: 'saluta' }),
  dadi: () => m(130, 300, 1.4, -14, dado(6)) + m(236, 220, 1, 16, dado(3, B)) + p('dado', 404, 404, 0.76, G, { posa: 'esulta' }),
  parole: () => m(196, 204, 1.3, -4, nuvola(t('Aa', 0, 0, 86, W), N, 200, 126, 1)) + p('robot', 420, 404, 0.62, R, { posa: 'paura', bocca: 'o' }),
  libero: () => p('joypad', 178, 404, 0.74, R, { posa: 'saluta', gira: 1 }) + p('domino', 414, 404, 0.7, G, { posa: 'saluta' }),
  premi: () => p('trofeo', 260, 398, 0.86, R, { posa: 'fianchi' }) + m(446, 372, 1.1, 0, moneta()) + m(446, 346, 1.1, 0, moneta()) + m(82, 378, 1.1, 0, moneta()),
};
// --- le reazioni che dal telefono salgono in TV (reazioni/*.svg, 200 × 200), nell'ordine di js/comune/faccine.js ---
const muso = (c, o) => tondo(0, 0, 82, c, 9) + piena('M-74 26Q-50 74 0 74Q50 74 74 26Q66 84 0 84Q-66 84 -74 26z', '#1d154522') + piena('M-58 -34Q-48 -60 -22 -66Q-14 -62 -22 -54Q-40 -46 -48 -28Q-56 -26 -58 -34z', '#fff') + o,
  lacrima = 'M0 -20Q20 6 14 18A15 15 0 0 1 -14 18Q-20 6 0 -20z';
const RE = [
  () => muso(G, riga('M-48 -14Q-32 -36 -16 -14M16 -14Q32 -36 48 -14', 10) + m(0, 8, 0.92, 0, P.BOCCHE.urla)) + [-1, 1].map(k => m(k * 78, 12, 1.25, k * 24, forma(lacrima, C, 7))).join(''),
  () => m(-26, 10, 1.7, 26, guanto) + `<g transform="translate(34 16) scale(-1.7 1.7) rotate(20)">${guanto}</g>` + riga('M-4 -92L-2 -70M-56 -84L-44 -66M50 -86L38 -68', 9, G),
  () => muso(C, occhioni(0, -22, 26, 28) + m(0, 18, 0.7, 0, P.BOCCHE.urla)) + m(-74, 44, 1.05, 24, guanto) + `<g transform="translate(74 44) scale(-1.05 1.05) rotate(24)">${guanto}</g>`,
  () => forma('M-86 14Q-92 -52 -28 -50Q0 -58 28 -50Q92 -52 86 14Q74 82 0 82Q-74 82 -86 14z', R, 9) + piena('M-66 -8Q-62 -32 -42 -34Q-36 -28 -44 -22Q-56 -14 -58 0Q-66 2 -66 -8z', '#fff') + forma('M0 -48Q-20 -72 -56 -62Q-44 -44 -34 -40Q-18 -36 0 -48Q18 -36 34 -40Q44 -44 56 -62Q20 -72 0 -48z', V, 7) + riga('M0 -52Q2 -74 16 -84', 9) + occhioni(0, 2, 18, 24) + m(0, 30, 0.6, 0, P.BOCCHE.cattiva),
  () => forma('M-6 -94Q34 -62 34 -30Q46 -36 46 -54Q78 -14 66 32Q52 86 0 86Q-54 86 -66 34Q-74 -4 -44 -34Q-42 -14 -28 -10Q-36 -56 -6 -94z', R, 9) + piena('M2 -36Q14 -10 34 4Q48 36 28 60Q14 76 0 76Q-22 74 -34 54Q-44 30 -24 12Q-2 -8 2 -36z', G) + occhioni(0, 26, 17, 18) + m(0, 48, 0.42, 0, P.BOCCHE.ride),
];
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
const una = k => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 420">${D[k]()}</svg>`;
const quali = process.argv[2] === 'foglio' || !process.argv[2] ? Object.keys(D) : process.argv[2].split(',');
if (process.argv[2] === 'foglio' || !process.argv[2]) RE.forEach((f, i) => fs.writeFileSync(path.join(QUI, `reazioni/${i}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200">${f()}</svg>`));
if (!process.argv[2]) fs.writeFileSync(path.join(QUI, 'icone/icona.svg'), icona());
for (const k of quali) fs.writeFileSync(path.join(QUI, 'figure', k + '.svg'), una(k));
if (process.argv[2] === 'foglio') {
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'out/disegni.html'), `<body style="margin:0;background:#ff9d5c;font:14px sans-serif">${quali.map(k => `<div style="display:inline-block;width:236px"><img src="../../figure/${k}.svg" width="236" height="177" style="background:#0000000d;display:block">${k}</div>`).join('')}`);
}
console.log(quali.length, 'disegni,', Math.round(quali.reduce((s, k) => s + una(k).length, 0) / 1024), 'KB');
