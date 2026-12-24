// Le carte di Uno, disegnate da noi. 108 carte, ognuna con un numero suo:
// colore × 25 + posto (0 lo zero, poi due per ogni numero da 1 a 9, due salta, due cambia giro, due +2), da 100 i quattro jolly, da 104 i quattro +4.
const Uno = {
  COLORI: ['rosso', 'giallo', 'verde', 'blu'],
  // fondo, numero sul bianco, segno nell'angolo (sul giallo il bianco non si leggerebbe)
  TINTE: [
    ['#dc332f', '#d42a27', '#fff'],
    ['#f8bd1d', '#b87400', '#3d2a00'],
    ['#229150', '#1c8447', '#fff'],
    ['#2569d6', '#1f61cb', '#fff'],
  ],
  colore: c => (c < 100 ? Math.floor(c / 25) : null),
  // 0…9, 'salta', 'giro', '+2', 'jolly', '+4'
  tipo: c =>
    c >= 104 ? '+4' : c >= 100 ? 'jolly' : (k => (k < 19 ? Math.ceil(k / 2) : k < 21 ? 'salta' : k < 23 ? 'giro' : '+2'))(c % 25),
  punti: c => (t => (typeof t === 'number' ? t : c < 100 ? 20 : 50))(Uno.tipo(c)),
  nome: c =>
    c < 100
      ? `${{ salta: 'Salta turno', giro: 'Cambia giro', '+2': 'Più due' }[Uno.tipo(c)] ?? Uno.tipo(c)} ${Uno.COLORI[Uno.colore(c)]}`
      : { jolly: 'Cambia colore', '+4': 'Più quattro' }[Uno.tipo(c)],
  il: c =>
    (t =>
      typeof t === 'number'
        ? `${t === 1 || t === 8 ? 'l’' : t ? 'il ' : 'lo '}${t} ${Uno.COLORI[Uno.colore(c)]}`
        : `«${Uno.nome(c)}»`)(Uno.tipo(c)),
  forma: 0.65,
  // la foglia: due angoli tondi e due vivi. È il disegno di tutte le carte: bianca con il numero dentro
  foglia: (x, y, w, h, r, q, f) =>
    `<path d="M${x + r} ${y}H${x + w - q}a${q} ${q} 0 0 1 ${q} ${q}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + q}a${q} ${q} 0 0 1 ${-q} ${-q}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z" ${f}/>`,
  // i quattro petali: il segno dei jolly e del dorso
  petali: (x, y, r) =>
    [0, 1, 2, 3]
      .map(
        i =>
          `<path d="M0 0C0 ${-r * 0.85} ${r * 0.12} ${-r} ${r} ${-r}C${r} ${-r * 0.12} ${r * 0.85} 0 0 0Z" transform="translate(${x + [1, 1, -1, -1][i] * r * 0.06} ${y + [-1, 1, 1, -1][i] * r * 0.06}) rotate(${i * 90})" fill="${Uno.TINTE[i][0]}"/>`,
      )
      .join(''),
  segni: {
    salta: (f, k = 9) => `<g fill="none" stroke="${f}" stroke-width="${k}"><circle r="27"/><path d="M-19 19 19 -19"/></g>`,
    giro: (f, k = 9) =>
      `<g transform="rotate(38)" fill="none" stroke="${f}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"><path d="M-15 25V-24M-27 -13 -15 -25 -3 -13"/><path d="M15 -25V24M27 13 15 25 3 13"/></g>`,
  },
  // l'angolo in alto a sinistra è grande apposta: con tante carte in mano è l'unico pezzo che si vede
  faccia(c) {
    const t = Uno.tipo(c),
      nero = c >= 100,
      [fondo, scuro, segno] = nero ? ['#1d1e24', '#1d1e24', '#fff'] : Uno.TINTE[Uno.colore(c)],
      testo = (x, y, d, s, f, extra = '') =>
        `<text x="${x}" y="${y}" font-size="${d}" font-weight="800" font-family="Inter,system-ui,sans-serif" text-anchor="middle" letter-spacing="-.045em" fill="${f}" ${extra}>${s}</text>`,
      num = typeof t === 'number',
      // sotto il 6 e il 9 una riga, perché girati sono uguali
      riga = num && (t === 6 || t === 9),
      angolo = num
        ? `${testo(29, 45, 42, t, segno)}${riga ? `<rect x="19" y="49.5" width="20" height="4.5" rx="2.2" fill="${segno}"/>` : ''}`
        : t === 'jolly'
          ? Uno.petali(32, 34, 16)
          : t === '+2' || t === '+4'
            ? testo(36, 45, 36, t, segno)
            : `<g transform="translate(33 34) scale(.58)">${Uno.segni[t](segno, 10)}</g>`,
      dentro = num
        ? `${testo(75, 153.5, 98, t, scuro)}${riga ? `<rect x="56" y="163" width="42" height="8" rx="4" fill="${scuro}"/>` : ''}`
        : t === '+2'
          ? testo(74, 141, 66, t, scuro)
          : t === 'jolly'
            ? Uno.petali(77, 118.5, 38)
            : t === '+4'
              ? Uno.TINTE.map(
                  ([f], i) =>
                    `<rect x="-17" y="-26" width="34" height="52" rx="7" transform="translate(${[52, 69, 86, 103][i]} ${[121, 114, 114, 121][i]}) rotate(${[-20, -7, 7, 20][i]})" fill="${f}" stroke="#fff" stroke-width="4"/>`,
                ).join('')
              : `<g transform="translate(77 118.5) scale(1.22)">${Uno.segni[t](scuro, 10)}</g>`;
    return `<svg class="unoc" viewBox="0 0 154 237" role="img" aria-label="${Uno.nome(c)}"><rect width="154" height="237" fill="#fff"/><rect x="6" y="6" width="142" height="225" rx="12" fill="${fondo}"/>${Uno.foglia(28, 51.5, 98, 134, 50, 12, 'fill="#fff"')}${dentro}${angolo}<g transform="rotate(180 77 118.5)">${angolo}</g></svg>`;
  },
};
// il dorso è un'immagine sola, già pronta: sul tavolo ce ne sono tanti
Uno.dietro = `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 154 237"><rect width="154" height="237" fill="#fff"/><rect x="6" y="6" width="142" height="225" rx="12" fill="#1d1e24"/>${[0, 1].map(i => Uno.foglia(30 - i * 9, 56 - i * 13, 94 + i * 18, 125 + i * 26, 48 + i * 9, 11 + i * 2, 'fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="2.5"')).join('')}${Uno.petali(77, 118.5, 30)}</svg>`)}">`;
Mazzo.altri.u = Uno;
