// Dama italiana: solo le regole (Federazione Italiana Dama). Stessa forma di scacchi-regole.js.
// La posizione è una riga: 64 caselle dall'alto, b e n le pedine bianche e nere, B e N le dame; a chi tocca (0 Bianco); mezze mosse senza
// prese né pedine. Si gioca sulle caselle scure e il cantone, scuro, è in basso a destra di tutti e due.
// Una mossa è { id: '23-14-5' con i numeri delle caselle, p: [da, dove si posa…], via: [caselle mangiate, in ordine] }.
const Dama = {
  R: 8,
  C: 8,
  scura: i => ((i >> 3) + i) % 2 === 0,
  numero: i => (i >> 1) + 1,
  inizio: () =>
    `${Array.from({ length: 64 }, (_, i) => (!Dama.scura(i) ? '.' : i < 24 ? 'n' : i > 39 ? 'b' : '.')).join('')} 0 0`,
  celle: pos => pos.slice(0, 64),
  turno: pos => +pos[65],
  lato: x => (x === '.' ? -1 : 'bB'.includes(x) ? 0 : 1),
  dama: x => x === 'B' || x === 'N',
  // le quattro diagonali, o solo quelle in avanti per una pedina; salto 1 o 2
  passi(c, da, i, salto) {
    const k = Dama.lato(c[da]),
      y = i >> 3,
      x = i % 8;
    return (Dama.dama(c[da]) ? [-1, 1] : [k ? 1 : -1]).flatMap(dy =>
      [-1, 1].flatMap(dx => {
        const Y = y + dy * salto,
          X = x + dx * salto;
        return Y < 0 || Y > 7 || X < 0 || X > 7 ? [] : [[Y * 8 + X, (y + dy) * 8 + x + dx]];
      }),
    );
  },
  // tutte le prese di un pezzo, portate fino in fondo. Una pedina non può mangiare una dama
  prese(c, da) {
    const k = Dama.lato(c[da]),
      r = [];
    const avanti = (i, p, via) => {
      let oltre = false;
      for (const [a, sopra] of Dama.passi(c, da, i, 2)) {
        if (Dama.lato(c[sopra]) !== 1 - k || via.includes(sopra)) continue; // lo stesso pezzo non si salta due volte
        if (Dama.dama(c[sopra]) && !Dama.dama(c[da])) continue;
        if (c[a] !== '.' && a !== da) continue; // la casella di partenza intanto è vuota
        oltre = true;
        avanti(a, [...p, a], [...via, sopra]);
      }
      if (!oltre && via.length) r.push({ p, via });
    };
    avanti(da, [da], []);
    return r;
  },
  mosse(pos) {
    const c = Dama.celle(pos),
      k = Dama.turno(pos),
      miei = [...c].flatMap((x, i) => (Dama.lato(x) === k ? [i] : [])),
      pronta = m => ({ ...m, id: m.p.map(Dama.numero).join('-') });
    let P = miei.flatMap(i => Dama.prese(c, i));
    if (!P.length)
      return miei.flatMap(i =>
        Dama.passi(c, i, i, 1)
          .filter(([a]) => c[a] === '.')
          .map(([a]) => pronta({ p: [i, a], via: [] })),
      );
    // le precedenze, in ordine: più pezzi; con la dama invece che con la pedina; più dame; la dama incontrata prima
    const tieni = f => {
      const m = Math.max(...P.map(f));
      P = P.filter(x => f(x) === m);
    };
    tieni(m => m.via.length);
    tieni(m => (Dama.dama(c[m.p[0]]) ? 1 : 0));
    tieni(m => m.via.filter(i => Dama.dama(c[i])).length);
    tieni(m => -m.via.findIndex(i => Dama.dama(c[i])));
    return P.map(pronta);
  },
  fai(pos, m) {
    const L = [...Dama.celle(pos)],
      k = Dama.turno(pos),
      da = m.p[0],
      a = m.p[m.p.length - 1],
      x = L[da],
      pedina = !Dama.dama(x);
    L[da] = '.';
    for (const v of m.via) L[v] = '.';
    L[a] = a >> 3 === (k ? 7 : 0) ? x.toUpperCase() : x;
    return `${L.join('')} ${1 - k} ${pedina || m.via.length ? 0 : +pos.slice(67) + 1}`;
  },
  chiave: pos => pos.slice(0, 66),
  esito(pos, storia = []) {
    const k = Dama.turno(pos);
    if (![...Dama.celle(pos)].some(x => Dama.lato(x) === k)) return { v: 1 - k, t: 'Mangiati tutti i pezzi' };
    if (!Dama.mosse(pos).length) return { v: 1 - k, t: 'Bloccati tutti i pezzi' };
    if (+pos.slice(67) >= 80) return { v: null, t: '40 mosse a testa senza prese né pedine' };
    const q = Dama.chiave(pos);
    if (storia.filter(x => Dama.chiave(x) === q).length > 1) return { v: null, t: 'Stessa posizione per la terza volta' };
    return null;
  },
};
