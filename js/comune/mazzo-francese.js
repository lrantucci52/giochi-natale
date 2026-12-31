// Le carte francesi: numeri e assi disegnati da noi, figure in carte/f*.webp (vedi lib/carte-LICENZA.txt).
// Una carta è mazzo × 54 + posto: seme × 13 + valore (0 asso … 9 dieci, 10 fante, 11 donna, 12 re), poi 52 e 53 i jolly.
// Semi: picche, cuori, fiori, quadri. Così anche con più mazzi ogni carta ha un numero suo.
const Francese = {
  SEMI: ['picche', 'cuori', 'fiori', 'quadri'],
  NUM: ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove', 'Dieci', 'Fante', 'Donna', 'Re'],
  SEGNI: ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'],
  // una carta in una riga di testo: «10♥». Il segno in più evita che i telefoni ci mettano un’emoji
  breve: c => Francese.SEGNI[(c % 54) % 13] + '♠♥♣♦'[Francese.seme(c)] + '\ufe0e',
  FORME: [
    'M0-33C9-19 31-8 31 9 31 19 24 24 17 24 11 24 6 21 3 16 4 24 7 29 12 33H-12C-7 29-4 24-3 16-6 21-11 24-17 24-24 24-31 19-31 9-31-8-9-19 0-33Z',
    'M0 32C-10 18-32 4-32-12-32-24-23-31-14-31-7-31-2-27 0-20 2-27 7-31 14-31 23-31 32-24 32-12 32 4 10 18 0 32Z',
    'M0-33A14.5 14.5 0 0 1 12-10 14.5 14.5 0 1 1 3.5 13C4 23 7 29 12 33H-12C-7 29-4 23-3.5 13A14.5 14.5 0 1 1-12-10 14.5 14.5 0 0 1 0-33Z',
    'M0-34C6-21 14-10 25 0 14 10 6 21 0 34-6 21-14 10-25 0-14-10-6-21 0-34Z',
  ],
  // dove stanno i semi delle carte con il numero, su un foglio 140 × 196
  POSTI: (() => {
    const [l, m, r] = [44, 70, 96],
      [a, b, c, d, e] = [38, 78, 98, 118, 158];
    return {
      2: [
        [m, a],
        [m, e],
      ],
      3: [
        [m, a],
        [m, c],
        [m, e],
      ],
      4: [
        [l, a],
        [r, a],
        [l, e],
        [r, e],
      ],
      5: [
        [l, a],
        [r, a],
        [m, c],
        [l, e],
        [r, e],
      ],
      6: [
        [l, a],
        [r, a],
        [l, c],
        [r, c],
        [l, e],
        [r, e],
      ],
      7: [
        [l, a],
        [r, a],
        [m, 68],
        [l, c],
        [r, c],
        [l, e],
        [r, e],
      ],
      8: [
        [l, a],
        [r, a],
        [m, 68],
        [l, c],
        [r, c],
        [m, 128],
        [l, e],
        [r, e],
      ],
      9: [
        [l, a],
        [r, a],
        [l, b],
        [r, b],
        [m, c],
        [l, d],
        [r, d],
        [l, e],
        [r, e],
      ],
      10: [
        [l, a],
        [r, a],
        [m, 58],
        [l, b],
        [r, b],
        [l, d],
        [r, d],
        [m, 138],
        [l, e],
        [r, e],
      ],
    };
  })(),
  forma: 364 / 510,
  jolly: c => c % 54 > 51,
  seme: c => Math.floor((c % 54) / 13),
  // 1 asso … 13 re
  num: c => ((c % 54) % 13) + 1,
  tinta: k => (k % 2 ? '#d3262f' : '#17181c'),
  nome: c => (Francese.jolly(c) ? 'Jolly' : `${Francese.NUM[Francese.num(c) - 1]} di ${Francese.SEMI[Francese.seme(c)]}`),
  il: c => {
    const n = Francese.nome(c);
    return (/^[AO]/.test(n) ? 'l’' : /^D[o]/.test(n) ? 'la ' : 'il ') + n[0].toLowerCase() + n.slice(1);
  },
  seminoF: k =>
    `<svg class="semino" viewBox="-36 -36 72 72" role="img" aria-label="${Francese.SEMI[k]}"><path d="${Francese.FORME[k]}" fill="${Francese.tinta(k)}"/></svg>`,
  faccia(c) {
    const j = Francese.jolly(c),
      k = j ? c % 2 : Francese.seme(c),
      n = Francese.num(c),
      t = Francese.tinta(k),
      segno = (x, y, s, giu) => `<path d="${Francese.FORME[k]}" transform="translate(${x} ${y}) scale(${giu ? -s : s})"/>`,
      s = Francese.SEGNI[n - 1],
      angolo = j
        ? `<text x="13" y="24" font-size="15" text-anchor="middle">${[...'JOLLY'].map((l, i) => `<tspan x="13" y="${24 + i * 14}">${l}</tspan>`).join('')}</text>`
        : `<text x="14.5" y="29" font-size="${n === 10 ? 24 : 27}" text-anchor="middle"${n === 10 ? ' letter-spacing="-2"' : ''}>${s}</text>${segno(14.5, 43, 0.27)}`,
      mezzo = j
        ? `<g transform="translate(70 98)"><circle r="37" fill="none" stroke="${t}" stroke-width="3"/><path d="M0-27 7.9-10.9 25.7-8.3 12.8 4.2 15.9 21.8 0 13.5-15.9 21.8-12.8 4.2-25.7-8.3-7.9-10.9Z"/></g>`
        : n > 10
          ? `<image href="carte/f${c % 54}.webp" x="27" y="30" width="86" height="136"/>`
          : n === 1
            ? segno(70, 98, k ? 0.95 : 1.25)
            : Francese.POSTI[n].map(([x, y]) => segno(x, y, 0.37, y > 98)).join('');
    return `<svg class="frac" viewBox="0 0 140 196" role="img" aria-label="${Francese.nome(c)}"><rect width="140" height="196" fill="#fffefb"/><g fill="${t}" font-family="Inter,system-ui,sans-serif" font-weight="750">${angolo}<g transform="rotate(180 70 98)">${angolo}</g>${mezzo}</g></svg>`;
  },
  dietro: '<img src="carte/f-dietro.webp" alt="" draggable="false">',
};
Mazzo.altri.f = Francese;
