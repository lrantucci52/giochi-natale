// La schedina: quello che serve uguale alla TV e al telefono.
const Sch = {
  // le dieci giocate di una partita: ok(gol di chi sta a sinistra, gol di chi sta a destra). l il nome intero, se n è corto
  ESITI: {
    1: { n: '1', ok: (a, b) => a > b },
    X: { n: 'X', ok: (a, b) => a === b },
    2: { n: '2', ok: (a, b) => a < b },
    '1X': { n: '1X', ok: (a, b) => a >= b },
    12: { n: '12', ok: (a, b) => a !== b },
    X2: { n: 'X2', ok: (a, b) => a <= b },
    G: { n: 'Gol', ok: (a, b) => a > 0 && b > 0 },
    N: { n: 'No gol', ok: (a, b) => !a || !b },
    O: { n: 'Over', l: 'Over 2,5', ok: (a, b) => a + b > 2 },
    U: { n: 'Under', l: 'Under 2,5', ok: (a, b) => a + b < 3 },
  },
  SEGNI: ['1', 'X', '2'],
  DOPPIE: ['1X', '12', 'X2'],
  RETI: ['G', 'N', 'O', 'U'],
  nome: e => Sch.ESITI[e].l || Sch.ESITI[e].n,
  PUNTATA: 10, // punti messi su ogni schedina: quando vince diventano 10 × quota
  scrivi: q => q.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  numero: n => n.toLocaleString('it-IT', { useGrouping: true }),
  // le quote di più partite si moltiplicano. mia: per ogni partita quello che si è giocato, '' se è rimasta fuori
  quota: (partite, mia) => Math.round(partite.reduce((a, q, k) => a * (mia[k] ? q[mia[k]] : 1), 1) * 100) / 100,
  vince: q => Math.round(q * Sch.PUNTATA),
  maglia: c =>
    `<svg class="maglia" viewBox="0 0 48 44" aria-hidden="true"><path d="M17 3 4 9 1 20l9 3 1-4v22h26V19l1 4 9-3-3-11-13-6c-2 5-12 5-14 0Z" fill="${c}" stroke="${c === '#25272d' ? '#fff9' : '#0003'}" stroke-width="1.5" stroke-linejoin="round"/><path d="M17 3c2 5 12 5 14 0l3 1.4c-4 7.6-16 7.6-20 0Z" fill="#0002"/></svg>`,
};
