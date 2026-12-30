// Forza 4, dama e scacchi: solo le regole, senza browser. Scacchi: quante posizioni si raggiungono, contro i numeri noti (perft).
// Dama: contro un secondo programma scritto a parte dal regolamento, su migliaia di posizioni a caso, e i casi delle precedenze.
const fs = require('fs'),
  path = require('path');
const leggi = f => fs.readFileSync(path.join(__dirname, '../js/giochi/', f), 'utf8');
const { Scacchi, Dama, Forza4 } = new Function(
  ['scacchi', 'dama', 'forza4'].map(x => leggi(x + '-regole.js')).join('\n') + ';return { Scacchi, Dama, Forza4 }',
)();
let ok = 0,
  no = 0;
const T = (n, c, x = '') => {
  if (c) ok++;
  else no++;
  console.log(c ? ' ok' : '!! FALLITO', n, c ? '' : x);
};
const caso = (() => {
  let s = 20261230;
  return n => ((s = (s * 1103515245 + 12345) & 0x7fffffff), Math.floor((s / 0x7fffffff) * n) % n);
})();

/* SCACCHI */
const daFen = f => {
  const [c, t, a, e, m] = f.split(' ');
  return `${c.replace(/\//g, '').replace(/\d/g, n => '.'.repeat(n))} ${t === 'w' ? 0 : 1} ${a} ${e} ${m || 0}`;
};
const perft = (pos, n) => {
  const L = Scacchi.mosse(pos);
  return n === 1 ? L.length : L.reduce((s, m) => s + perft(Scacchi.fai(pos, m), n - 1), 0);
};
// posizioni e numeri di chessprogramming.org/Perft_Results: arrocchi, en passant con il re scoperto, promozioni
for (const [nome, fen, L] of [
  ['inizio', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', [20, 400, 8902, 197281]],
  ['Kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039, 97862]],
  ['finale', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812, 43238]],
  ['promozioni', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', [6, 264, 9467]],
  ['promozioni, Nero', 'r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ -', [6, 264, 9467]],
  ['posizione 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', [44, 1486, 62379]],
  ['posizione 6', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - -', [46, 2079, 89890]],
])
  L.forEach((n, i) => {
    const x = perft(daFen(fen), i + 1);
    T(`scacchi, ${nome}, ${i + 1} mosse: ${n}`, x === n, x);
  });
const gioca = (E, pos, ids) => {
  const st = [];
  for (const id of ids.split(' ')) {
    const m = E.mosse(pos).find(x => x.id === id);
    if (!m) throw Error('mossa impossibile ' + id);
    st.push(pos);
    pos = E.fai(pos, m);
  }
  return [pos, st];
};
let [q, st] = gioca(Scacchi, Scacchi.inizio(), 'f2f3 e7e5 g2g4 d8h4');
T('scacco matto in due', Scacchi.esito(q, st)?.v === 1 && Scacchi.esito(q, st).t === 'Scacco matto');
T('stallo', Scacchi.esito(daFen('7k/5Q2/6K1/8/8/8/8/8 b - -'))?.t === 'Stallo');
[q, st] = gioca(Scacchi, Scacchi.inizio(), 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1');
T('due volte non basta', Scacchi.esito(q, st) === null);
[q, st] = gioca(Scacchi, Scacchi.inizio(), 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
T('terza volta: patta', Scacchi.esito(q, st)?.v === null);
// il re si muove e torna: gli arrocchi non ci sono più, quindi la posizione non è la stessa
[q, st] = gioca(Scacchi, daFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq -'), 'e1e2 e8e7 e2e1 e7e8 e1e2 e8e7 e2e1 e7e8');
T('senza arrocco è un’altra posizione', Scacchi.esito(q, st) === null);
T('en passant segnato solo se si può fare', gioca(Scacchi, Scacchi.inizio(), 'e2e4')[0].split(' ')[3] === '-');
T('en passant segnato', gioca(Scacchi, Scacchi.inizio(), 'e2e4 a7a6 e4e5 d7d5')[0].split(' ')[3] === 'd6');
T(
  '50 mosse',
  Scacchi.esito(daFen('4k3/8/8/8/8/8/8/R3K3 w - - 100'))?.v === null && !Scacchi.esito(daFen('4k3/8/8/8/8/8/8/R3K3 w - - 99')),
);
T('il matto vince anche alla cinquantesima', Scacchi.esito(daFen('R5k1/5ppp/8/8/8/8/8/4K3 b - - 100'))?.v === 0);
for (const [f, patta] of [
  ['4k3/8/8/8/8/8/8/4K3 w - -', 1],
  ['4k3/8/8/8/8/8/8/4KB2 w - -', 1],
  ['4k3/8/8/8/8/8/8/4KN2 w - -', 1],
  ['4kb2/8/8/8/8/8/8/2B1K3 w - -', 1], // f8 e c1: tutti e due sulle scure
  ['2b1k3/8/8/8/8/8/8/2B1K3 w - -', 0],
  ['4k1n1/8/8/8/8/8/8/4KN2 w - -', 0],
  ['4k3/8/8/8/8/8/8/3NKN2 w - -', 0],
  ['4k3/7p/8/8/8/8/8/4K3 w - -', 0],
])
  T(`nessuno può vincere ${f}`, (Scacchi.esito(daFen(f))?.t.startsWith('Con questi') || false) === !!patta);

/* DAMA: un secondo programma, scritto in un altro modo (coordinate, lista dei pezzi, tutte le strade e poi si ordina) */
const altra = pos => {
  const k = +pos[65],
    M = new Map();
  for (let i = 0; i < 64; i++) if (pos[i] !== '.') M.set(`${i >> 3},${i % 8}`, pos[i]);
  const mio = x => (k ? /n/i : /b/i).test(x),
    re = x => x === x.toUpperCase(),
    dentro = (y, x) => y >= 0 && x >= 0 && y < 8 && x < 8,
    n = (y, x) => y * 4 + (x >> 1) + 1,
    prese = [],
    passi = [];
  for (const [w, z] of M) {
    if (!mio(z)) continue;
    const [y0, x0] = w.split(',').map(Number),
      dir = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ].filter(d => re(z) || d[0] === (k ? 1 : -1));
    for (const [a, b] of dir)
      if (dentro(y0 + a, x0 + b) && !M.has(`${y0 + a},${x0 + b}`)) passi.push(`${n(y0, x0)}-${n(y0 + a, x0 + b)}`);
    const pila = [{ y: y0, x: x0, id: [n(y0, x0)], presi: [] }];
    while (pila.length) {
      const s = pila.pop();
      for (const [a, b] of dir) {
        const m = `${s.y + a},${s.x + b}`,
          Y = s.y + 2 * a,
          X = s.x + 2 * b,
          v = M.get(m);
        if (!v || mio(v) || s.presi.some(p => p[0] === m) || (re(v) && !re(z))) continue;
        if (!dentro(Y, X) || (M.has(`${Y},${X}`) && `${Y},${X}` !== w)) continue;
        const t = { y: Y, x: X, id: [...s.id, n(Y, X)], presi: [...s.presi, [m, v]] };
        pila.push(t);
        prese.push({
          id: t.id.join('-'),
          n: t.presi.length,
          d: re(z),
          q: t.presi.filter(p => re(p[1])).length,
          i: t.presi.findIndex(p => re(p[1])),
        });
      }
    }
  }
  if (!prese.length) return passi.sort();
  prese.sort((a, b) => b.n - a.n || b.d - a.d || b.q - a.q || a.i - b.i);
  const [p] = prese;
  return prese
    .filter(x => x.n === p.n && x.d === p.d && x.q === p.q && x.i === p.i)
    .map(x => x.id)
    .sort();
};
let viste = 0,
  diverse = 0,
  multiple = 0;
const prova = pos => {
  const a = Dama.mosse(pos);
  viste++;
  if (a.some(m => m.via.length > 2)) multiple++;
  if (a.map(m => m.id).sort() + '' !== altra(pos) + '') {
    if (!diverse++) console.log(pos, a.map(m => m.id).sort() + '', '|', altra(pos) + '');
  }
  return a;
};
for (let g = 0; g < 400; g++) {
  let pos = Dama.inizio();
  const s = [];
  for (;;) {
    const L = prova(pos);
    if (Dama.esito(pos, s)) break;
    s.push(pos);
    pos = Dama.fai(pos, L[caso(L.length)]);
  }
}
// posizioni inventate, con molte dame: lì le precedenze contano di più
for (let g = 0; g < 30000; g++) {
  const c = Array(64).fill('.');
  for (let i = 0; i < 64; i++)
    if (Dama.scura(i) && caso(100) < 45) {
      const x = 'bnBNNB'[caso(6)];
      c[i] = (x === 'b' && i < 8) || (x === 'n' && i > 55) ? x.toUpperCase() : x;
    }
  prova(`${c.join('')} ${caso(2)} 0`);
}
T(
  `dama: ${viste} posizioni uguali a un secondo programma (${multiple} con prese da tre in su)`,
  !diverse && multiple > 500,
  diverse,
);
// i casi del regolamento. d(bianchi, neri): numeri delle caselle, le dame con la D
const casella = n => {
    const y = (n - 1) >> 2;
    return y * 8 + ((n - 1) % 4) * 2 + (y % 2);
  },
  d = (b, n, t = 0) => {
    const c = Array(64).fill('.');
    for (const [L, x] of [
      [b, 'b'],
      [n, 'n'],
    ])
      for (const y of L.split(' ').filter(Boolean)) c[casella(parseInt(y))] = /D/.test(y) ? x.toUpperCase() : x;
    return `${c.join('')} ${t} 0`;
  },
  ids = pos =>
    Dama.mosse(pos)
      .map(m => m.id)
      .sort()
      .join(' ');
T(
  'numeri delle caselle',
  Array.from({ length: 32 }, (_, i) => Dama.numero(casella(i + 1))).join() === Array.from({ length: 32 }, (_, i) => i + 1).join(),
);
T('all’inizio 7 mosse', Dama.mosse(Dama.inizio()).length === 7);
T(
  'mangiare è obbligatorio',
  ids(d('22 32', '18')).split(' ').length === 1 && /^22-1/.test(ids(d('22 32', '18'))),
  ids(d('22 32', '18')),
);
T('la pedina non mangia la dama', !Dama.mosse(d('22 32', '18D')).some(m => m.via.length));
T('la pedina non mangia indietro', !Dama.mosse(d('14', '18')).some(m => m.via.length));
T(
  'la dama mangia indietro',
  Dama.mosse(d('14D', '18')).every(m => m.via.length),
);
T(
  'chi non ha mosse perde',
  Dama.esito(d('', '1'))?.v === 1 && Dama.esito(d('29', '25 26 22'))?.t === 'Bloccati tutti i pezzi',
  JSON.stringify(Dama.esito(d('29', '25 26 22'))),
);
{
  const m = Dama.mosse(d('6', '30')).find(x => x.p[1] < 8);
  T('la pedina in fondo diventa dama', Dama.celle(Dama.fai(d('6', '30'), m))[m.p[1]] === 'B');
}

/* FORZA 4 */
const quattro = (pos, k) => {
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 7; x++)
      for (const [a, b] of [
        [0, 1],
        [1, 0],
        [1, 1],
        [-1, 1],
      ])
        if (
          [0, 1, 2, 3].every(
            i => y + a * i >= 0 && y + a * i < 6 && x + b * i < 7 && pos[(y + a * i) * 7 + x + b * i] === String(k),
          )
        )
          return true;
  return false;
};
let sbagli = 0,
  pari = 0;
for (let g = 0; g < 20000; g++) {
  let pos = Forza4.inizio(g % 2);
  for (;;) {
    const e = Forza4.esito(pos),
      v = quattro(pos, 0) ? 0 : quattro(pos, 1) ? 1 : -1;
    if ((e ? (e.v ?? -1) : -1) !== v || (!e && !pos.includes('.'))) sbagli++;
    if (e) {
      if (e.v === null) pari++;
      break;
    }
    const L = Forza4.mosse(pos);
    if (L.some(m => m.p[0] < 35 && pos[m.p[0] + 7] === '.')) sbagli++; // un gettone non resta a mezz'aria
    pos = Forza4.fai(pos, L[caso(L.length)]);
  }
}
T(`forza 4: 20000 partite, ${pari} pari`, !sbagli && pari > 10, sbagli);
// quante partite diverse nelle prime mosse: numeri noti (oeis.org/A212693 conta le posizioni, qui le sequenze)
const conta = (pos, n) =>
  Forza4.esito(pos)
    ? 0
    : n === 1
      ? Forza4.mosse(pos).length
      : Forza4.mosse(pos).reduce((s, m) => s + conta(Forza4.fai(pos, m), n - 1), 0);
T('forza 4: 7 alla sesta', conta(Forza4.inizio(), 6) === 7 ** 6);
T('forza 4: alla settima una colonna può essere piena', conta(Forza4.inizio(), 7) === 7 ** 7 - 7, conta(Forza4.inizio(), 7));
console.log(`regole del tavoliere: ${ok} giuste, ${no} sbagliate`);
process.exit(no ? 1 : 0);
