// Il Bugiardo, per la TV e per i telefoni: il mazzo, il tamburo a sei colpi, i nomi delle carte. Tutto disegnato da noi, tranne le figure (js/comune/mazzo-francese.js).
// Una carta è mazzo × 24 + posto: 0–5 assi, 6–11 donne, 12–17 re, 18 e 19 jolly, 20 il Diavolo, 21 il Boss, 22 il Caos.
const Bugia = {
  TIPI: [
    ['asso', 'assi', 'un asso'],
    ['donna', 'donne', 'una donna'],
    ['re', 're', 'un re'],
  ],
  DIAVOLO: 20,
  BOSS: 21,
  CAOS: 22,
  // 0 asso, 1 donna, 2 re, 3 jolly, poi il posto delle carte speciali
  tipo: c => (c % 24 < 18 ? Math.floor((c % 24) / 6) : c % 24 < 20 ? 3 : c % 24),
  vera: (c, t) => Bugia.tipo(c) === t || Bugia.tipo(c) === 3,
  quante: (n, t) => (n === 1 ? Bugia.TIPI[t][2] : `${n} ${Bugia.TIPI[t][1]}`),
  // la stessa carta nel mazzo francese: i semi non contano, servono solo a fare un mazzo vero
  fra: c => {
    const k = c % 24;
    return k < 18 ? ((k % 6) % 4) * 13 + [0, 11, 12][Math.floor(k / 6)] : 52 + (k % 2);
  },
  SPECIALI: {
    20: ['Diavolo', '#8f1420', '#ffd9a8'],
    21: ['Boss', '#17181c', '#f0c04a'],
    22: ['Caos', '#2b1d5c', '#8ff0d8'],
  },
  SEGNI: {
    20: '<path d="M-21-17C-31-22-35-34-31-46-24-38-15-33-6-31-2-32 2-32 6-31 15-33 24-38 31-46 35-34 31-22 21-17 27-8 27 6 20 17 14 27 7 33 0 38-7 33-14 27-20 17-27 6-27-8-21-17Z" fill="currentColor"/><g fill="var(--f)"><path d="M-17-8-4-1C-5 5-14 5-17-8ZM17-8 4-1C5 5 14 5 17-8Z"/><path d="M-13 13C-5 18 5 18 13 13 8 26-8 26-13 13Z"/></g>',
    21: '<g fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"><circle r="25"/><path d="M0-38V-14M0 38V14M-38 0H-14M38 0H14"/></g><circle r="5" fill="currentColor"/>',
    22: '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0C5-9 17-4 15 7 12 20-9 21-16 8-25-10-8-29 11-26 32-22 38 3 28 20"/><path d="M34 6 28 20 15 14"/></g>',
  },
  nome: c => Bugia.SPECIALI[c % 24]?.[0] || Francese.nome(Bugia.fra(c)),
  il: c => (c % 24 > 19 ? `il ${Bugia.nome(c)}` : Francese.il(Bugia.fra(c))),
  forma: 364 / 510,
  faccia(c) {
    const x = Bugia.SPECIALI[c % 24];
    if (!x) return Francese.faccia(Bugia.fra(c));
    const [nome, fondo, tinta] = x,
      s = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${Bugia.SEGNI[c % 24]}</g>`;
    return `<svg class="frac" viewBox="0 0 140 196" role="img" aria-label="${nome}" style="--f:${fondo}"><rect width="140" height="196" fill="#fffefb"/><rect x="5" y="5" width="130" height="186" rx="8" fill="${fondo}"/><g color="${tinta}">${s(23, 27, 0.33)}<g transform="rotate(180 70 98)">${s(23, 27, 0.33)}</g>${s(70, 90, 1.05)}</g><text x="70" y="158" font-size="21" font-weight="750" font-family="Inter,system-ui,sans-serif" text-anchor="middle" fill="${tinta}">${nome}</text></svg>`;
  },
  // il naso lungo: il segno del gioco, sul dorso delle carte
  naso: '<path d="M-26-3C-26-19-14-29 0-29 13-29 22-21 24-9L56-6C60-5.5 60 2 56 2.5L23 5C19 17 11 24 0 24-14 24-26 14-26-3Z"/>',
  // quanto si rischia con n colpi già partiti a vuoto
  rischio: n => (n > 4 ? 'Resta solo quello buono' : `Rischio 1 su ${6 - n}`),
  // n vite rimaste su tot; persa: quella appena andata via. dadi: le vite sono i dadi che restano
  cuori: (n, tot, persa, dadi) =>
    `<span class="bugcuori ${dadi ? 'cubi' : ''}" role="img" aria-label="${n} ${dadi ? 'dadi' : 'vite'}">${Array.from(
      { length: Math.max(tot, n) },
      (_, i) =>
        `<svg viewBox="0 0 24 22" class="${i < n ? 'si' : persa && i === n ? 'persa' : ''}">${dadi ? '<rect x="2" y="1" width="20" height="20" rx="5"/>' : '<path d="M12 21C4 15 1 11 1 7 1 3.5 3.7 1 7 1 9.2 1 11 2.1 12 4 13 2.1 14.8 1 17 1 20.3 1 23 3.5 23 7 23 11 20 15 12 21Z"/>'}</svg>`,
    ).join('')}</span>`,
  // quanti dadi restano, in poco posto
  resta: n => `<u class="cifre">${n}</u>${Bugia.cuori(1, 1, 0, 1)}`,
  // i numeri dei dadi: uno e più di uno
  FACCE: [
    ['', ''],
    ['uno', 'uno'],
    ['due', 'due'],
    ['tre', 'tre'],
    ['quattro', 'quattro'],
    ['cinque', 'cinque'],
    ['sei', 'sei'],
  ],
  quanti: (n, f) => `${n === 1 ? 'un' : n} ${Bugia.FACCE[f][n > 1 ? 1 : 0]}`,
  dadi: n => (n === 1 ? 'Un dado' : `${n || 'Nessun'} dad${n ? 'i' : 'o'}`),
  // un dado visto dall'alto; jolly: gli uno valgono sempre, e il loro punto è una stella
  dado(f, jolly) {
    const P = [
        [],
        [[0, 0]],
        [
          [-1, -1],
          [1, 1],
        ],
        [
          [-1, -1],
          [0, 0],
          [1, 1],
        ],
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ],
        [
          [-1, -1],
          [1, -1],
          [0, 0],
          [-1, 1],
          [1, 1],
        ],
        [
          [-1, -1],
          [1, -1],
          [-1, 0],
          [1, 0],
          [-1, 1],
          [1, 1],
        ],
      ][f],
      uno = f === 1;
    return `<svg class="bugdado" viewBox="0 0 100 100" role="img" aria-label="${f ? Bugia.FACCE[f][0] : 'dado coperto'}"><rect x="3" y="5" width="94" height="93" rx="20" fill="#b9ab90"/><rect x="3" y="2" width="94" height="92" rx="20" fill="${uno && jolly ? '#ffe08a' : '#fffaf0'}"/>${
      uno && jolly
        ? '<path d="M50 17 59.4 36.5 80.9 39.2 65 54 69 75 50 64.5 31 75 35 54 19.1 39.2 40.6 36.5Z" fill="#c81e2b"/>'
        : P.map(
            ([x, y]) =>
              `<circle cx="${50 + x * 25}" cy="${48 + y * 25}" r="${uno ? 15 : 9.5}" fill="${uno ? '#c81e2b' : '#23262e'}"/>`,
          ).join('')
    }</svg>`;
  },
  // il bicchiere capovolto, con il segno del gioco
  bicchiere: k =>
    `<svg class="bugbicch ${k}" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="106" rx="52" ry="10" fill="#0006"/><path d="M27 14Q28 6 37 6H83Q92 6 93 14L108 98Q109 108 97 109 60 113 23 109 11 108 12 98Z" fill="#2b2e36"/><path d="M27 14Q28 6 37 6H50L42 111Q31 110 23 109 11 108 12 98Z" fill="#ffffff14"/><path d="M14 88 106 88 108 98Q109 108 97 109 60 113 23 109 11 108 12 98Z" fill="#d9a441"/><g transform="translate(54 50) scale(.5)" fill="#d9a441">${Bugia.naso}</g></svg>`,
  // il tamburo visto davanti: n colpi già partiti a vuoto. Il prossimo è in alto; bum: è quello col colpo
  tamburo(n, { gira = n, bum, k = '' } = {}) {
    const camere = Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3,
        x = (Math.sin(a) * 31).toFixed(1),
        y = (-Math.cos(a) * 31).toFixed(1);
      return i < n
        ? `<circle cx="${x}" cy="${y}" r="11.5" fill="#15161a"/>`
        : `<g transform="translate(${x} ${y})"><circle r="11.5" fill="${bum && i === n ? '#ff453a' : '#d9a441'}"/><circle r="4.5" fill="${bum && i === n ? '#fff' : '#8a5f17'}"/></g>`;
    }).join('');
    return `<svg class="tamburo ${k}" viewBox="-58 -58 116 116" role="img" aria-label="${n} colpi a vuoto su 6"><g class="tamgira" style="--a:${-60 * gira}deg;--b:${-60 * n}deg"><circle r="54" fill="#5d6169"/><circle r="50" fill="#a5abb5"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${(Math.sin(((i + 0.5) * Math.PI) / 3) * 55).toFixed(1)}" cy="${(-Math.cos(((i + 0.5) * Math.PI) / 3) * 55).toFixed(1)}" r="9" fill="#5d6169"/>`).join('')}${camere}<circle r="8" fill="#5d6169"/><circle r="3.5" fill="#2b2d33"/></g></svg>`;
  },
};
Bugia.dietro = `<img alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 196"><rect width="140" height="196" fill="#fffefb"/><rect x="5" y="5" width="130" height="186" rx="8" fill="#23262e"/><rect x="12" y="12" width="116" height="172" rx="5" fill="none" stroke="#d9a441" stroke-opacity=".55" stroke-width="1.5"/><g fill="#d9a441"><g transform="translate(60 62) scale(.68)">${Bugia.naso}</g><g transform="rotate(180 70 98) translate(60 62) scale(.68)">${Bugia.naso}</g></g><path d="M34 98H106" stroke="#d9a441" stroke-opacity=".55" stroke-width="1.5"/></svg>`)}">`;
Mazzo.altri.b = Bugia;
