// Cartone: i personaggi. Ognuno nasce con i piedi in (0,0) e si mette in posa con posa({...}).
const I = '#1d1545', ROSSO = '#ff3d2e', GIALLO = '#ffc51f', TURCHESE = '#14bdb8', BIANCO = '#fffaf0', ROSA = '#ff8db4', ARANCIO = '#ff8a1c';
const NS = 'http://www.w3.org/2000/svg';
const g = (c, d) => `<g class="${c}">${d}</g>`;
const forma = (d, f, w = 10, x = '') => `<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const cer = (x, y, r, f, w = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${I}" stroke-width="${w}"/>`;
// più forme fuse in una sagoma sola: prima tutti i contorni, poi tutti i riempimenti
const fuse = (L, f, w = 10) => L.map(d => `<path d="${d}" fill="${I}" stroke="${I}" stroke-width="${w * 2}" stroke-linejoin="round"/>`).join('') + L.map(d => `<path d="${d}" fill="${f}"/>`).join('');
const ov = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
// occhi a spicchio, come nei cartoni degli anni Trenta
const occhio = (x, y, r) => `<g transform="translate(${x} ${y})">${forma(ov(0, 0, r * .68, r), '#fff', 8)}<g class="pup"><path d="${ov(0, r * .18, r * .40, r * .62)}" fill="${I}"/><path d="M0 ${r * .1}L${r * .5} ${-r * .55}L${r * .62} ${-r * .02}z" fill="#fff"/></g></g>`;
const occhi = (x, y, r, d) => g('occhi', occhio(x - d, y, r) + occhio(x + d, y, r));
const BOCCHE = {
  ride: s => forma('M-46 0Q0 14 46 0Q40 50 0 52Q-40 50 -46 0z', '#7d1230', 8) + `<path d="M-24 40Q0 18 26 38Q12 48 0 48Q-14 48 -24 40z" fill="${ROSA}"/>`,
  o: s => forma(ov(0, 22, 19, 25), '#7d1230', 8) + `<path d="${ov(0, 36, 11, 8)}" fill="${ROSA}"/>`,
  ansia: s => forma('M-44 12Q-30 2 -16 12T12 12T44 12L42 40Q28 30 14 40T-16 40T-42 40z', '#fff', 8) + `<path d="M-15 14L-15 38M14 13L14 39" stroke="${I}" stroke-width="6"/>`,
  urla: s => forma('M-52 -4Q0 -30 52 -4Q62 70 0 78Q-62 70 -52 -4z', '#7d1230', 8) + `<path d="M-30 58Q0 26 32 56Q16 72 0 72Q-18 72 -30 58z" fill="${ROSA}"/><path d="M-42 -4Q0 -22 42 -4L38 8Q0 -6 -38 8z" fill="#fff"/>`,
  cattiva: s => forma('M-62 0Q-20 26 62 -16Q56 46 4 54Q-44 52 -62 0z', '#fff', 8) + `<path d="M-32 12L-26 42M0 14L4 52M32 2L38 34" stroke="${I}" stroke-width="6"/>`,
  boh: s => `<path d="M-26 22Q0 6 26 22" fill="none" stroke="${I}" stroke-width="10" stroke-linecap="round"/>`
};
const bocca = (x, y, s = 1) => `<g class="bocche" transform="translate(${x} ${y}) scale(${s})">${Object.keys(BOCCHE).map(k => g('b-' + k, BOCCHE[k]())).join('')}</g>`;
const guanto = c => `<g>${fuse(['M-24 4Q-30 -26 -8 -28Q26 -34 28 0Q26 26 0 26Q-20 24 -24 4z', ov(-20, -26, 11, 20), ov(2, -36, 11.5, 21), ov(24, -26, 11, 19), 'M-22 10Q-50 4 -44 -14Q-34 -20 -20 -6z'], c, 8)}<path d="M-9 -12L-8 -24M12 -13L12 -25" stroke="${I}" stroke-width="6" stroke-linecap="round"/></g>`;
const scarpa = c => forma('M-20 -6Q-22 -36 4 -36Q22 -34 28 -20Q58 -20 60 0Q60 6 52 6L-14 6Q-22 6 -20 -6z', c, 9) + `<path d="M-18 -4L58 -4" stroke="${I}" stroke-width="6"/>`;
const luce = (d, o = .95) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;

const CORPI = {
  dado: { s: [[-122, -190], [122, -190]], a: [[-48, -96], [48, -96]], y: -210, sc: ['#2a6df0', '#2a6df0'], d: () =>
    forma('M-122 -318L-72 -366L166 -366L122 -318z', '#ff7a66') + forma('M122 -318L166 -366L166 -146L122 -92z', '#c81f2b') + forma('M-104 -318L104 -318Q122 -318 122 -300L122 -110Q122 -92 104 -92L-104 -92Q-122 -92 -122 -110L-122 -300Q-122 -318 -104 -318z', ROSSO) +
    [[-20, -342], [48, -342], [114, -342]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="#fff"/>`).join('') + [[144, -300], [144, -232], [144, -166]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="15" fill="#fff"/>`).join('') +
    `<circle cx="-92" cy="-122" r="13" fill="#fff"/><circle cx="92" cy="-122" r="13" fill="#fff"/><circle cx="-92" cy="-288" r="13" fill="#fff"/><circle cx="92" cy="-288" r="13" fill="#fff"/>` + occhi(0, -232, 40, 34) + bocca(0, -172, .92) },
  oca: { s: [[-78, -190], [82, -190]], a: [[-34, -70], [34, -70]], y: -200, ala: 1, d: () =>
    fuse(['M-104 -150Q-118 -258 -30 -262Q-22 -300 -34 -360Q-44 -440 28 -446Q96 -444 88 -372Q74 -318 82 -254Q122 -214 110 -146Q98 -58 0 -58Q-92 -60 -104 -150z', 'M-96 -120Q-160 -128 -168 -176Q-126 -196 -92 -172z'], BIANCO) + `<path d="M-60 -92Q0 -52 74 -104" fill="none" stroke="#d9d3ea" stroke-width="12" stroke-linecap="round"/>` +
    g('testa', occhi(26, -392, 32, 25) + g('becco', `<g class="b-chiuso">${forma('M-6 -356Q28 -374 64 -356Q92 -340 58 -330Q28 -322 -2 -330Q-34 -340 -6 -356z', ARANCIO, 9)}<path d="M-14 -342Q28 -334 74 -344" stroke="${I}" stroke-width="7" fill="none" stroke-linecap="round"/></g><g class="b-aperto">${forma('M-8 -336Q28 -262 64 -336z', '#d95c0b', 9)}<path d="M10 -316Q28 -290 48 -316Q28 -326 10 -316z" fill="${ROSA}"/>${forma('M-10 -354Q28 -378 66 -354Q92 -338 60 -332Q28 -326 -6 -332Q-32 -338 -10 -354z', ARANCIO, 9)}</g>`) +
      `<g transform="translate(0 -7)">` + forma('M-30 -424Q-22 -520 58 -520Q132 -512 142 -448Q112 -470 86 -456Q92 -440 90 -424z', ROSSO) + cer(142, -438, 21, '#fff', 9) + forma('M-38 -442Q28 -462 96 -440Q108 -420 92 -408Q30 -428 -34 -408Q-52 -424 -38 -442z', '#fff', 9) + '</g>') },
  re: { s: [[-104, -200], [104, -200]], a: [[-44, -78], [44, -78]], y: -230, sc: [ROSSO, ROSSO], d: () =>
    forma('M-88 -392L88 -392Q106 -392 106 -374L106 -92Q106 -74 88 -74L-88 -74Q-106 -74 -106 -92L-106 -374Q-106 -392 -88 -392z', BIANCO) + `<path d="M-84 -370L84 -370L84 -96L-84 -96z" fill="none" stroke="${TURCHESE}" stroke-width="7"/>` +
    `<text x="-79" y="-318" font-family="Chango" font-size="46" fill="${ROSSO}" stroke="${BIANCO}" stroke-width="12" paint-order="stroke">K</text><g transform="translate(60 -118) scale(1.15)"><path d="M0 16Q-32 -6 -18 -20Q-6 -28 0 -12Q6 -28 18 -20Q32 -6 0 16z" fill="${ROSSO}"/></g>` +
    forma('M-72 -388L-86 -470L-42 -430L0 -486L42 -430L86 -470L72 -388Q0 -404 -72 -388z', GIALLO) + cer(0, -488, 13, ROSSO, 8) + cer(-88, -474, 11, ROSSO, 8) + cer(88, -474, 11, ROSSO, 8) + occhi(0, -272, 38, 33) + bocca(0, -196, .8) +
    forma('M0 -214Q-20 -236 -48 -222Q-70 -210 -88 -228Q-84 -186 -44 -186Q-14 -188 0 -206Q14 -188 44 -186Q84 -186 88 -228Q70 -210 48 -222Q20 -236 0 -214z', '#8a4a22', 8) },
  palla: { s: [[-124, -204], [124, -204]], a: [[-46, -88], [46, -88]], y: -205, sc: [TURCHESE, TURCHESE], d: () =>
    cer(0, -210, 136, GIALLO) + `<path d="M-128 -180Q-80 -92 24 -100Q100 -112 130 -190Q124 -84 0 -79Q-104 -84 -128 -180z" fill="#f29a12" opacity=".7"/>` + luce('M-96 -262Q-84 -306 -42 -324Q-30 -318 -40 -306Q-70 -290 -80 -256Q-90 -246 -96 -262z') +
    `<g>${cer(0, -128, 46, '#fff', 8)}<text x="0" y="-110" text-anchor="middle" font-family="Chango" font-size="46" fill="${I}">90</text></g>` + occhi(0, -262, 40, 35) + bocca(0, -214, .74) +
    forma('M-62 -330L6 -470L72 -330Q4 -306 -62 -330z', TURCHESE) + `<path d="M-40 -372L38 -398M-20 -416L22 -432" stroke="#fff" stroke-width="13"/>` + forma('M-62 -330L6 -470L72 -330Q4 -306 -62 -330z', 'none') + cer(6, -474, 20, ROSA, 9) },
  bomba: { s: [[-152, -214], [152, -214]], a: [[-56, -78], [56, -78]], y: -214, sc: [ROSSO, ROSSO], d: () =>
    `<path class="miccia" d="M34 -410Q60 -480 118 -470Q166 -458 168 -500" fill="none" stroke="${I}" stroke-width="30" stroke-linecap="round"/><path d="M34 -410Q60 -480 118 -470Q166 -458 168 -500" fill="none" stroke="#ffdf9a" stroke-width="13" stroke-linecap="round"/>` +
    forma('M-52 -372L-46 -424Q0 -440 50 -424L56 -372z', '#4a3fa0') + cer(0, -222, 172, '#3a2f8f') + `<path class="ira" d="${ov(0, -222, 167, 167)}" fill="${ROSSO}" opacity="0"/><path d="M-162 -180Q-100 -84 30 -92Q128 -104 166 -210Q160 -62 0 -55Q-140 -62 -162 -180z" fill="${I}" opacity=".45"/>` +
    luce('M-128 -270Q-116 -334 -58 -362Q-40 -358 -54 -340Q-92 -318 -106 -266Q-120 -250 -128 -270z') + luce(ov(-20, -372, 10, 7)) + occhi(0, -258, 56, 48) + g('ciglia', `<path d="M-112 -336L-26 -304" stroke="${I}" stroke-width="22" stroke-linecap="round"/><path d="M112 -336L26 -304" stroke="${I}" stroke-width="22" stroke-linecap="round"/>`) + bocca(0, -182, 1.25) + g('fiamma', '') }
};
// un arto di gomma dalla spalla alla mano: contorno spesso e, per l'oca, il bianco dentro
const curva = (a, b, p) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return `M${a[0]} ${a[1]}Q${mx - dy / l * p} ${my + dx / l * p} ${b[0]} ${b[1]}`; };
function pers(tipo, dove, x, y, s = 1) {
  const C = CORPI[tipo], el = document.createElementNS(NS, 'g'); el.setAttribute('class', 'pers ' + tipo);
  const hose = c => C.ala ? `<path class="${c}" fill="none" stroke="${I}" stroke-width="56" stroke-linecap="round"/><path class="${c}" fill="none" stroke="${BIANCO}" stroke-width="36" stroke-linecap="round"/>` : `<path class="${c}" fill="none" stroke="${I}" stroke-width="20" stroke-linecap="round"/>`;
  const gam = c => C.ala ? `<path class="${c}" fill="none" stroke="${I}" stroke-width="30"/><path class="${c}" fill="none" stroke="${ARANCIO}" stroke-width="13"/>` : `<path class="${c}" fill="none" stroke="${I}" stroke-width="20"/>`;
  const piede = i => C.ala ? forma('M-14 -12L10 -12Q48 -14 62 8Q30 14 -18 8z', ARANCIO, 9) : scarpa(C.sc[i]);
  el.innerHTML = `<ellipse class="ombra" cx="0" cy="6" rx="150" ry="20" fill="${I}" opacity=".22"/>` + gam('g0') + gam('g1') + `<g class="p0">${piede(0)}</g><g class="p1">${piede(1)}</g><g class="tutto"><g class="dietro"></g><g class="corpo">${C.d()}</g>${hose('m0')}${hose('m1')}<g class="h0">${C.ala ? '' : guanto(BIANCO)}</g><g class="h1">${C.ala ? '' : guanto(BIANCO)}</g><g class="sudore">${[0, 1, 2].map(() => forma('M0 -20Q16 4 12 12Q0 26 -12 12Q-16 4 0 -20z', '#8fe3ff', 7)).join('')}</g></g>`;
  dove.appendChild(el);
  const q = c => el.querySelector('.' + c), Q = c => [...el.querySelectorAll('.' + c)], P = { el, tipo };
  const tr = (e, v) => e && e.setAttribute('transform', v), pup = Q('pup'), oc = q('occhi'), bo = Object.keys(BOCCHE).map(k => [k, q('b-' + k)]).filter(b => b[1]), su = [...q('sudore').children], G = [q('g0'), q('g1')], cen = { oca: [26, -392], bomba: [0, -258], re: [0, -272], palla: [0, -262], dado: [0, -232] }[tipo];
  P.posa = o => {
    const { x: X = x, y: Y = y, s: S = s, r = 0, salta = 0, sx = 1, sy = 1, mani = [[-150, -60], [150, -60]], piega = [30, -30], giroM = [0, 0], sguardo = [0, 0], chiusi = 0, bocca: b = 'ride', suda = 0, t = 0, nero = 0, passo = 0, ira = 0 } = o;
    tr(el, `translate(${X} ${Y}) scale(${S})`); const alza = -salta;
    tr(q('tutto'), `translate(0 ${alza}) translate(0 -60) rotate(${r}) scale(${sx} ${sy}) translate(0 60)`);
    q('ombra').setAttribute('opacity', .22 * Math.max(.25, 1 - salta / 300));
    C.a.forEach((a, i) => { const gx = (i ? 52 : -52) + 0, sal = Math.max(0, salta - 18), py = -8 - sal - (passo ? Math.max(0, Math.sin(passo + i * Math.PI)) * 26 : 0), an = [a[0] * sx, -60 + (a[1] + 60) * sy + alza]; const d = curva(an, [gx, py - 16], (i ? -1 : 1) * 12); Q('g' + i).forEach(e => e.setAttribute('d', d)); tr(q('p' + i), `translate(${gx} ${py}) scale(${i ? 1 : -1} 1)`); });
    C.s.forEach((a, i) => { Q('m' + i).forEach(e => e.setAttribute('d', curva(a, mani[i], piega[i]))); tr(q('h' + i), `translate(${mani[i][0]} ${mani[i][1]}) rotate(${giroM[i]}) scale(${i ? 1.25 : -1.25} 1.25)`); });
    pup.forEach(e => tr(e, `translate(${sguardo[0] * 9} ${sguardo[1] * 11})`));
    const bat = chiusi || (caso(Math.floor(t / .16) + tipo.length * 31) > .965 ? .92 : 0); tr(oc, `translate(${cen[0]} ${cen[1]}) scale(1 ${1 - bat}) translate(${-cen[0]} ${-cen[1]})`);
    if (tipo === 'oca') { const ap = b !== 'boh' && b !== 'ansia'; q('b-chiuso').style.display = ap ? 'none' : ''; q('b-aperto').style.display = ap ? '' : 'none'; } else bo.forEach(([k, e]) => { e.style.display = k === b ? '' : 'none'; });
    su.forEach((e, i) => { const f = ((t * 1.4 + i * .37) % 1), l = i % 2 ? 1 : -1; e.style.display = suda > i * .3 ? '' : 'none'; tr(e, `translate(${l * (118 + f * 46 + i * 8)} ${C.y - 150 - Math.sin(f * Math.PI) * 44 + f * 60}) rotate(${l * 35}) scale(${1.15 - f * .5})`); });
    if (tipo === 'bomba') { q('ira').setAttribute('opacity', ira); tr(q('ciglia'), `translate(0 ${ira * 14})`); q('fiamma').innerHTML = fiamma(168, -512, t, .9 + ira * .7); }
    el.classList.toggle('nero', !!nero);
  };
  return P;
}
// la fiammella: una stella che cambia forma a scatti, come disegnata a mano a dodici disegni al secondo
function stella(x, y, r1, r2, n, seme, gir = 0) { let d = ''; for (let i = 0; i < n * 2; i++) { const a = gir + i * Math.PI / n, r = (i % 2 ? r2 : r1) * (.8 + .4 * caso(seme * 17 + i)); d += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(1) + ' ' + (y + Math.sin(a) * r).toFixed(1); } return d + 'z'; }
const fiamma = (x, y, t, s) => { const k = Math.floor(t * 12) % 7; return forma(stella(x, y, 62 * s, 32 * s, 8, k + 1, k), GIALLO, 9) + `<path d="${stella(x, y, 36 * s, 18 * s, 7, k + 9, k * 2)}" fill="${ROSSO}"/><circle cx="${x}" cy="${y}" r="${11 * s}" fill="#fff"/>`; };
