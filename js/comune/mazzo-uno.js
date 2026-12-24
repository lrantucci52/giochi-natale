// Le carte di Uno, disegnate da noi. 108 carte, ognuna con un numero suo:
// colore × 25 + posto (0 lo zero, poi due per ogni numero da 1 a 9, due salta, due cambia giro, due +2), da 100 i quattro jolly, da 104 i quattro +4.
const Uno = {
  COLORI: ['rosso', 'giallo', 'verde', 'blu'],
  TINTE: [
    ['#e23b36', '#b31f25'],
    ['#f6b81a', '#cf8a00'],
    ['#2fa257', '#1b7540'],
    ['#2c74dd', '#1a4fa8'],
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
      typeof t === 'number' ? `${t === 1 || t === 8 ? 'l’' : t ? 'il ' : 'lo '}${t} ${Uno.COLORI[Uno.colore(c)]}` : `«${Uno.nome(c)}»`)(
      Uno.tipo(c),
    ),
  forma: 0.65,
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
    giro: f =>
      `<g fill="${f}"><path d="M-26 9V-3A17 17 0 0 1 -9 -20H7V-31L27 -14 7 3V-8H-7A7 7 0 0 0 -14 -1V9Z"/><path d="M26 -9V3A17 17 0 0 1 9 20H-7V31L-27 14 -7 -3V8H7A7 7 0 0 0 14 1V-9Z"/></g>`,
  },
  cartine: (L, w) =>
    L.map(
      ([x, y, r, col]) =>
        `<rect x="${-w / 2}" y="${-w * 0.75}" width="${w}" height="${w * 1.5}" rx="${w * 0.16}" transform="translate(${x} ${y}) rotate(${r})" fill="${col}" stroke="#fff" stroke-width="3.5"/>`,
    ).join(''),
  faccia(c) {
    const t = Uno.tipo(c),
      nero = c >= 100,
      [a, b] = nero ? ['#2b2c33', '#141519'] : Uno.TINTE[Uno.colore(c)],
      testo = (x, y, d, s, f = '#fff', extra = '') =>
        `<text x="${x}" y="${y}" font-size="${d}" font-weight="850" font-family="Inter,system-ui,sans-serif" text-anchor="middle" letter-spacing="-.04em" fill="${f}" ${extra}>${s}</text>`,
      num = typeof t === 'number',
      // sotto il 6 e il 9 una riga, perché girati sono uguali
      riga = (t === 6 || t === 9) && num,
      angolo = num
        ? `${testo(22, 35, 27, t)}${riga ? '<rect x="14" y="39" width="16" height="3.5" rx="1.7" fill="#fff"/>' : ''}`
        : t === 'jolly'
          ? Uno.petali(22, 25, 11)
          : t === '+2' || t === '+4'
            ? testo(28, 35, 24, t)
            : `<g transform="translate(23 26) scale(.36)">${Uno.segni[t]('#fff', 12)}</g>`,
      centro = num
        ? `${testo(81.5, 153.5, 106, t, b)}${testo(77, 149, 106, t)}${riga ? `<rect x="59.5" y="164.5" width="44" height="8" rx="4" fill="${b}"/><rect x="55" y="160" width="44" height="8" rx="4" fill="#fff"/>` : ''}`
        : t === 'salta' || t === 'giro'
          ? `<g transform="translate(80.5 122.5) scale(1.32)">${Uno.segni[t](b)}</g><g transform="translate(77 119) scale(1.32)">${Uno.segni[t]('#fff')}</g>`
          : t === '+2'
            ? Uno.cartine(
                [
                  [92, 104, 10, b],
                  [64, 128, -8, a],
                ],
                44,
              )
            : t === 'jolly'
              ? Uno.petali(77, 118.5, 48)
              : Uno.cartine(
                  [
                    [48, 122, -21, Uno.TINTE[0][0]],
                    [67, 112, -7, Uno.TINTE[1][0]],
                    [88, 112, 7, Uno.TINTE[2][0]],
                    [107, 122, 21, Uno.TINTE[3][0]],
                  ],
                  37,
                );
    return `<svg class="unoc" viewBox="0 0 154 237" role="img" aria-label="${Uno.nome(c)}"><rect width="154" height="237" fill="#fff"/><rect x="7" y="7" width="140" height="223" rx="11" fill="${a}"/><circle cx="77" cy="118.5" r="62" fill="${nero ? '#ffffff14' : '#ffffff2b'}"/>${centro}${angolo}<g transform="rotate(180 77 118.5)">${angolo}</g></svg>`;
  },
};
// il dorso è un'immagine sola, già pronta: sul tavolo ce ne sono tanti
Uno.dietro = `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 154 237"><rect width="154" height="237" fill="#fff"/><rect x="7" y="7" width="140" height="223" rx="11" fill="#1f2026"/><g fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="9"><circle cx="77" cy="118.5" r="62"/><circle cx="77" cy="118.5" r="84"/><circle cx="77" cy="118.5" r="106"/><circle cx="77" cy="118.5" r="128"/></g>${Uno.petali(77, 118.5, 40)}</svg>`)}">`;
Mazzo.altri.u = Uno;
