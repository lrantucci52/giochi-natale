// Burraco: che cos'è un gioco valido. Serve uguale alla TV, che decide, e al telefono, che accende i pulsanti mentre si toccano le carte.
// Le carte sono quelle francesi di js/comune/mazzo-francese.js, due mazzi con quattro jolly: 0…107.
// Un gioco è un insieme di carte: l'ordine e il posto della matta si ricavano ogni volta. La matta riempie il buco; se non ce n'è sta in fondo.
// Bur.gioco(carte) → { k: 's' scala o 'c' numeri uguali, s: seme, n: numero, L: carte in ordine, w: la matta, da, a: posti della scala }
// oppure { no: perché non va }. Nella scala l'asso sta al posto 0, sotto il due, o al 13, sopra il re.
const Bur = {
  jolly: c => c % 54 > 51,
  // jolly e due (le pinelle)
  matta: c => c % 54 > 51 || (c % 54) % 13 === 1,
  seme: c => Math.floor((c % 54) / 13),
  num: c => (c % 54) % 13, // 0 l'asso … 12 il re
  uguali: (a, b) => a % 54 === b % 54 || (Bur.jolly(a) && Bur.jolly(b)),
  punti: c => (Bur.jolly(c) ? 30 : [15, 20, 5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 10][Bur.num(c)]),
  somma: L => L.reduce((a, c) => a + Bur.punti(c), 0),
  NUMERI: ['assi', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'fanti', 'donne', 're'],
  gioco(carte) {
    if (carte.length < 3) return { no: 'Servono almeno 3 carte' };
    const jolly = carte.filter(Bur.jolly),
      due = carte.filter(c => !Bur.jolly(c) && Bur.matta(c)),
      vere = carte.filter(c => !Bur.matta(c));
    if (!vere.length) return { no: 'Con le sole matte non si fa un gioco' };
    if (vere.length > 1 && vere.every(c => Bur.num(c) === Bur.num(vere[0]))) {
      const w = [...jolly, ...due];
      return w.length > 1
        ? { no: 'Una matta sola in ogni gioco' }
        : { k: 'c', n: Bur.num(vere[0]), L: [...vere.sort((a, b) => (a % 54) - (b % 54)), ...w], w: w[0] ?? null };
    }
    const s = Bur.seme(vere[0]);
    if (vere.some(c => Bur.seme(c) !== s)) return { no: 'Servono carte in fila dello stesso seme, o tutte dello stesso numero' };
    if (new Set(vere.map(Bur.num)).size < vere.length) return { no: 'In una scala non ci sono due carte uguali' };
    // l'asso sotto o sopra, il due al suo posto o come matta: si tiene il modo con meno matte e,
    // a parità, quello con più carte vere in fila: nelle regole di gara può valere un semipulito
    const asso = vere.some(c => !Bur.num(c)),
      suo = due.find(c => Bur.seme(c) === s);
    let m = null,
      no = 'Non sono in fila';
    for (const sopra of asso ? [0, 1] : [0])
      for (const naturale of suo == null ? [0] : [1, 0]) {
        const w = [...jolly, ...due.filter(c => !naturale || c !== suo)];
        if (w.length > 1) {
          no = 'Una matta sola in ogni gioco';
          continue;
        }
        const P = new Map(vere.map(c => [!Bur.num(c) && sopra ? 13 : Bur.num(c), c]));
        if (naturale) P.set(1, suo);
        const da = Math.min(...P.keys()),
          a = Math.max(...P.keys()),
          buchi = a - da + 1 - P.size;
        if (buchi > w.length || (m && (m.w != null) < w.length)) continue;
        // la matta: nel buco, se no in fondo; sotto l'asso non c'è posto, e allora va in cima
        let q = null;
        if (w.length) {
          if (buchi) for (q = da; P.has(q);) q++;
          else q = da ? da - 1 : a + 1;
          P.set(q, w[0]);
        }
        const posti = [...P.keys()].sort((x, y) => x - y);
        const g = { k: 's', s, L: posti.map(x => P.get(x)), w: w[0] ?? null, da: posti[0], a: posti.at(-1), q };
        if (!m || (m.w != null) > w.length || Bur.fila(g) > Bur.fila(m)) m = g;
      }
    return m || { no };
  },
  // carte in più in un gioco che c'è già: deve restare dello stesso tipo
  attacca(g, carte) {
    const r = Bur.gioco([...g.L, ...carte]);
    if (r.no) return r;
    return r.k === g.k ? r : { no: 'Non va con questo gioco' };
  },
  // quante carte vere sono in fila, senza contare la matta
  fila(g) {
    const i = g.L.indexOf(g.w);
    return Math.max(i, g.L.length - 1 - i);
  },
  // che burraco è: null finché le carte sono meno di 7. Con le regole di gara (gara) ci sono anche semipulito, reale e super
  tipo(g, gara) {
    if (g.L.length < 7) return null;
    if (g.w == null)
      return !gara ? 'pulito' : g.k === 'c' ? (g.L.length > 7 ? 'super' : 'pulito') : g.L.length > 12 ? 'reale' : 'pulito';
    if (!gara) return 'sporco';
    // semipulito: anche senza la matta le carte in fila, o uguali, sono almeno 7
    return Bur.fila(g) > 6 ? 'semipulito' : 'sporco';
  },
  PREMI: { sporco: 100, semipulito: 150, pulito: 200, super: 250, reale: 300 },
  NOMI: { sporco: 'sporco', semipulito: 'semipulito', pulito: 'pulito', super: 'super', reale: 'reale' },
  // il nome di un gioco: «5–9 di picche», «Re», per chi lo deve riconoscere
  SEGNO: ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K', 'A'],
  nome: g =>
    g.k === 'c'
      ? Bur.NUMERI[g.n][0].toUpperCase() + Bur.NUMERI[g.n].slice(1)
      : `${Bur.SEGNO[Math.min(g.da, 13)]}–${Bur.SEGNO[Math.min(g.a, 13)]} di ${Francese.SEMI[g.s]}`,
  /* CHE COSA SI PUÒ FARE. d: { poz: il pozzetto è già preso, bur: c'è un burraco, presto: non hanno ancora giocato tutti, vieta: l'unica
     carta del monte appena presa } */
  vietata: (c, H, d) => d.vieta === c && !H.some(x => x !== c && Bur.uguali(x, c)),
  // calate le carte, con quelle che restano (H) si deve potere finire il turno. Risponde perché no, o niente
  resta(H, d) {
    if (H.length > 1) return '';
    if (!H.length) return d.poz ? 'Per chiudere serve ancora una carta da scartare' : '';
    if (d.poz && !d.bur) return 'Manca un burraco: tieni almeno 2 carte';
    return Bur.scarto(H[0], H, d) && `Poi non potresti scartare: ${Bur.scarto(H[0], H, d)}`;
  },
  scarto(c, H, d) {
    if (Bur.vietata(c, H, d)) return 'l’hai appena presa dal monte';
    if (H.length > 1 || !d.poz) return '';
    if (!d.bur) return 'per chiudere serve un burraco';
    if (Bur.matta(c)) return 'non si chiude con una matta';
    return d.presto ? 'si chiude solo dopo che hanno giocato tutti' : '';
  },
  // un gioco nuovo: i giochi che ci sono già, le carte scelte, la mano
  cala(G, carte, H, d) {
    const g = Bur.gioco(carte);
    if (g.no) return g;
    if (g.k === 'c' && G.some(x => x.k === 'c' && x.n === g.n))
      return { no: `Un gioco di ${Bur.NUMERI[g.n]} c’è già: attaccale lì` };
    const no = Bur.resta(
      H.filter(c => !carte.includes(c)),
      { ...d, bur: d.bur || g.L.length > 6 },
    );
    return no ? { no } : g;
  },
  lega(G, i, carte, H, d) {
    const g = Bur.attacca(G[i], carte);
    if (g.no) return g;
    const no = Bur.resta(
      H.filter(c => !carte.includes(c)),
      { ...d, bur: d.bur || g.L.length > 6 },
    );
    return no ? { no } : g;
  },
  /* LA MANO IN ORDINE: per seme (e poi per numero) o per numero; le matte in fondo */
  ordina(L, numero) {
    const v = c => {
      const n = Bur.num(c) || 13;
      return Bur.jolly(c) ? 9999 : Bur.matta(c) ? 9000 + Bur.seme(c) : numero ? n * 10 + Bur.seme(c) : Bur.seme(c) * 100 + n;
    };
    return [...L].sort((a, b) => v(a) - v(b) || a - b);
  },
};
