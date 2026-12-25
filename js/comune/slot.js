// La slot: i simboli e quanto rendono, uguali alla TV e al telefono.
// Ogni rullo ha 20 caselle e si può fermare su ognuna: c è quante sono di quel simbolo, quindi esce c volte su 20.
// Se il simbolo esce una volta si riprende la puntata, due volte si prende per «due», tre volte per «tre».
// I moltiplicatori sono scelti perché ogni simbolo renda in media quello che si punta: tests/slot.js rifà i conti su tutti gli 8000 casi.
const Slot = {
  CASELLE: 20,
  SIMBOLI: [
    { f: 'ciliegie', n: 'Ciliegie', su: 'sulle ciliegie', di: 'di ciliegie', c: 6, due: 2, tre: 6.7 },
    { f: 'limone', n: 'Limone', su: 'sul limone', di: 'di limoni', c: 5, due: 3, tre: 10 },
    { f: 'uva', n: 'Uva', su: 'sull’uva', di: 'd’uva', c: 4, due: 4, tre: 29 },
    { f: 'quadrifoglio', n: 'Quadrifoglio', su: 'sul quadrifoglio', di: 'di quadrifogli', c: 3, due: 7, tre: 81 },
    { f: 'diamante', n: 'Diamante', su: 'sul diamante', di: 'di diamanti', c: 2, due: 15, tre: 352 },
  ],
  // le tre strisce, casella per casella
  RULLI: ['01020130214012301423', '02103102401201302143', '01204103120103204123'].map(x => [...x].map(Number)),
  PUNTATE: [10, 20, 50],
  PARTENZA: 100,
  MINIMO: 20, // chi scende sotto riparte da qui
  volte: k => k.toLocaleString('it-IT'),
  numero: n =>
    n < 1e6
      ? n.toLocaleString('it-IT', { useGrouping: true })
      : `${(n / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 1 })} mln`,
  // per quanto si moltiplica la puntata se il simbolo s esce n volte
  rende: (s, n) => [0, 1, Slot.SIMBOLI[s].due, Slot.SIMBOLI[s].tre][n],
  paga: (s, n, p) => Math.round(Slot.rende(s, n) * p),
  // due rulli fermi, il simbolo è uscito n volte: quanto vale in media andare avanti. È quello che si può incassare subito
  incasso: (s, n, p) => {
    const e = Slot.SIMBOLI[s].c / Slot.CASELLE;
    return Math.round((e * Slot.rende(s, n + 1) + (1 - e) * Slot.rende(s, n)) * p);
  },
  figura: s => `<img class="simbolo" src="slot/${Slot.SIMBOLI[s].f}.webp" alt="" width="224" height="224">`,
};
