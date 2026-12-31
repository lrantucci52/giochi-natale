// Le carte di Uno, disegnate da noi. 108 carte, ognuna con un numero suo:
// colore × 25 + posto (0 lo zero, poi due per ogni numero da 1 a 9, due salta, due cambia giro, due +2), da 100 i quattro jolly, da 104 i quattro +4.
const Uno = {
  COLORI: ['rosso', 'giallo', 'verde', 'blu'],
  // fondo della carta, numero sul bianco. La stanza prende il colore che comanda: STANZE
  TINTE: [
    ['#ff3d2e', '#ff3d2e'],
    ['#ffc51f', '#ffb000'],
    ['#22b862', '#1fae5a'],
    ['#3b82ff', '#2a6df0'],
  ],
  STANZE: ['#ff3d2e', '#ffc51f', '#1fae5a', '#2a6df0'],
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
          `<path d="M0 0C0 ${-r * 0.85} ${r * 0.12} ${-r} ${r} ${-r}C${r} ${-r * 0.12} ${r * 0.85} 0 0 0Z" transform="translate(${x + [1, 1, -1, -1][i] * r * 0.09} ${y + [-1, 1, 1, -1][i] * r * 0.09}) rotate(${i * 90})" fill="${Uno.TINTE[i][0]}" stroke="#1d1545" stroke-width="${r * 0.13}" stroke-linejoin="round"/>`,
      )
      .join(''),
  // un segno col contorno: prima largo e blu notte, poi il colore sopra
  segni: {
    salta: f =>
      ['#1d1545', 21, f, 11]
        .map((x, i, L) =>
          i % 2 ? '' : `<g fill="none" stroke="${x}" stroke-width="${L[i + 1]}"><circle r="27"/><path d="M-19 19 19 -19"/></g>`,
        )
        .join(''),
    giro: f =>
      ['#1d1545', 20, f, 10]
        .map((x, i, L) =>
          i % 2
            ? ''
            : `<g transform="rotate(38)" fill="none" stroke="${x}" stroke-width="${L[i + 1]}" stroke-linecap="round" stroke-linejoin="round"><path d="M-16 26V-24M-29 -12 -16 -25 -3 -12"/><path d="M16 -26V24M29 12 16 25 3 12"/></g>`,
        )
        .join(''),
  },
  // l'angolo in alto a sinistra è grande apposta: con tante carte in mano è l'unico pezzo che si vede
  faccia(c) {
    const t = Uno.tipo(c),
      nero = c >= 100,
      ink = '#1d1545',
      [fondo, scuro] = nero ? ['#3a2f8f', '#3a2f8f'] : Uno.TINTE[Uno.colore(c)],
      testo = (x, y, d, s, f, w) =>
        `<text x="${x}" y="${y}" font-size="${d}" font-family="Insegna,sans-serif" text-anchor="middle" letter-spacing="-.02em" fill="${f}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke">${s}</text>`,
      num = typeof t === 'number',
      // sotto il 6 e il 9 una riga, perché girati sono uguali
      riga = num && (t === 6 || t === 9),
      angolo = num
        ? `${testo(33, 46, 38, t, '#fff', 9)}${riga ? `<rect x="21" y="51" width="24" height="7" rx="3.5" fill="#fff" stroke="${ink}" stroke-width="3"/>` : ''}`
        : t === 'jolly'
          ? Uno.petali(34, 36, 16)
          : t === '+2' || t === '+4'
            ? testo(40, 45, 32, t, '#fff', 9)
            : `<g transform="translate(35 36) scale(.52)">${Uno.segni[t]('#fff')}</g>`,
      dentro = num
        ? `${testo(77, 151, 92, t, scuro, 13)}${riga ? `<rect x="52" y="161" width="50" height="10" rx="5" fill="${scuro}" stroke="${ink}" stroke-width="4"/>` : ''}`
        : t === '+2'
          ? testo(77, 139, 58, t, scuro, 12)
          : t === 'jolly'
            ? Uno.petali(77, 118.5, 37)
            : t === '+4'
              ? Uno.TINTE.map(
                  ([f], i) =>
                    `<rect x="-17" y="-26" width="34" height="52" rx="7" transform="translate(${[50, 68, 86, 104][i]} ${[121, 114, 114, 121][i]}) rotate(${[-20, -7, 7, 20][i]})" fill="${f}" stroke="${ink}" stroke-width="5"/>`,
                ).join('')
              : `<g transform="translate(77 118.5) scale(1.16)">${Uno.segni[t](scuro)}</g>`;
    return `<svg class="unoc" viewBox="0 0 154 237" role="img" aria-label="${Uno.nome(c)}"><rect width="154" height="237" fill="#fffaf0"/><rect x="9" y="9" width="136" height="219" rx="13" fill="${fondo}"/>${Uno.foglia(26, 53, 102, 131, 52, 13, `fill="#fffaf0" stroke="${ink}" stroke-width="5"`)}${dentro}${angolo}<g transform="rotate(180 77 118.5)">${angolo}</g></svg>`;
  },
};
// il dorso è un'immagine sola, già pronta: sul tavolo ce ne sono tanti
Uno.dietro = `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 154 237"><rect width="154" height="237" fill="#fffaf0"/><rect x="9" y="9" width="136" height="219" rx="13" fill="#3a2f8f"/>${Uno.foglia(26, 53, 102, 131, 52, 13, 'fill="#5546b8" stroke="#1d1545" stroke-width="5"')}${Uno.petali(77, 118.5, 34)}</svg>`)}">`;
Mazzo.altri.u = Uno;
