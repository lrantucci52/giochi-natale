// Scacchi: solo le regole (FIDE), senza pagina né telefoni. Uguale nella forma a dama-regole e forza4-regole, così la partita è una sola
// (js/giochi/tavoliere.js): inizio, turno, celle, mosse, fai, esito.
// La posizione è una riga: 64 caselle dall'alto a sinistra (a8) in basso a destra (h1), maiuscole i Bianchi; a chi tocca (0 Bianco, 1 Nero);
// arrocchi ancora possibili (KQkq o -); casella della presa en passant (o -); mezze mosse senza prese né pedoni.
// Una mossa è { id: 'e2e4' o 'e7e8q', p: [da, a], via: [caselle mangiate], torre: [da, a] se è un arrocco, pr: pezzo della promozione }.
const Scacchi = {
  R: 8,
  C: 8,
  SALTI: {
    n: [
      [-2, -1],
      [-2, 1],
      [-1, -2],
      [-1, 2],
      [1, -2],
      [1, 2],
      [2, -1],
      [2, 1],
    ],
    b: [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    r: [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ],
  },
  nome: i => 'abcdefgh'[i % 8] + (8 - (i >> 3)),
  inizio: () => 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR 0 KQkq - 0',
  celle: pos => pos.slice(0, 64),
  turno: pos => +pos[65],
  lato: x => (x === '.' ? -1 : x < 'a' ? 0 : 1),
  // la casella i è attaccata dal colore k?
  attaccata(c, i, k) {
    const r = i >> 3,
      f = i % 8,
      mio = x => (k ? x : x.toUpperCase()),
      e = (y, x) => (y >= 0 && y < 8 && x >= 0 && x < 8 ? c[y * 8 + x] : ''),
      { n, b, r: rette } = Scacchi.SALTI;
    // un pedone bianco attacca verso l'alto: chi attacca i da sotto sta una riga più giù
    const giu = r + (k ? -1 : 1);
    if (e(giu, f - 1) === mio('p') || e(giu, f + 1) === mio('p')) return true;
    if (n.some(([y, x]) => e(r + y, f + x) === mio('n'))) return true;
    for (const [L, z] of [
      [b, 'b'],
      [rette, 'r'],
    ])
      for (const [y, x] of L)
        for (let d = 1; d < 8; d++) {
          const q = e(r + y * d, f + x * d);
          if (q === '.') continue;
          if (q && (q === mio(z) || q === mio('q') || (d === 1 && q === mio('k')))) return true;
          break;
        }
    return false;
  },
  re: (c, k) => c.indexOf(k ? 'k' : 'K'),
  scacco: pos => Scacchi.attaccata(Scacchi.celle(pos), Scacchi.re(pos, Scacchi.turno(pos)), 1 - Scacchi.turno(pos)),
  // le caselle dopo una mossa
  sposta(c, m) {
    const L = [...c],
      [da, a] = m.p;
    for (const v of m.via) L[v] = '.';
    L[a] = m.pr ? (c[da] < 'a' ? m.pr.toUpperCase() : m.pr) : L[da];
    L[da] = '.';
    if (m.torre) {
      L[m.torre[1]] = L[m.torre[0]];
      L[m.torre[0]] = '.';
    }
    return L.join('');
  },
  // le mosse dei pezzi, senza guardare se il proprio re resta sotto scacco
  tutte(pos) {
    const c = Scacchi.celle(pos),
      k = Scacchi.turno(pos),
      [, , arrocchi, ep] = pos.split(' '),
      r = [],
      metti = (da, a, altro = {}) =>
        r.push({ id: Scacchi.nome(da) + Scacchi.nome(a), p: [da, a], via: c[a] === '.' ? [] : [a], ...altro });
    for (let i = 0; i < 64; i++) {
      if (Scacchi.lato(c[i]) !== k) continue;
      const y = i >> 3,
        x = i % 8,
        z = c[i].toLowerCase();
      if (z === 'p') {
        const su = k ? 1 : -1,
          passo = (a, altro) =>
            a >> 3 === (k ? 7 : 0)
              ? [...'qrbn'].forEach(pr => metti(i, a, { ...altro, id: Scacchi.nome(i) + Scacchi.nome(a) + pr, pr }))
              : metti(i, a, altro);
        if (c[i + 8 * su] === '.') {
          passo(i + 8 * su);
          if (y === (k ? 1 : 6) && c[i + 16 * su] === '.') metti(i, i + 16 * su);
        }
        for (const d of [-1, 1]) {
          const a = i + 8 * su + d;
          if (x + d < 0 || x + d > 7) continue;
          if (Scacchi.lato(c[a]) === 1 - k) passo(a);
          else if (Scacchi.nome(a) === ep) metti(i, a, { via: [a - 8 * su], ep: 1 });
        }
        continue;
      }
      const corto = z === 'n' || z === 'k',
        { n, b, r: rette } = Scacchi.SALTI,
        L = z === 'n' ? n : z === 'b' ? b : z === 'r' ? rette : [...b, ...rette];
      for (const [dy, dx] of L)
        for (let d = 1; d < (corto ? 2 : 8); d++) {
          const Y = y + dy * d,
            X = x + dx * d;
          if (Y < 0 || Y > 7 || X < 0 || X > 7) break;
          const a = Y * 8 + X,
            q = Scacchi.lato(c[a]);
          if (q === k) break;
          metti(i, a);
          if (q >= 0) break;
        }
      // arrocco: re e torre mai mossi, niente in mezzo, il re non parte, non passa e non arriva sotto scacco
      if (z !== 'k') continue;
      const libera = j => !Scacchi.attaccata(c, j, 1 - k);
      if (arrocchi.includes(k ? 'k' : 'K') && c[i + 1] === '.' && c[i + 2] === '.' && [i, i + 1, i + 2].every(libera))
        metti(i, i + 2, { torre: [i + 3, i + 1] });
      if (
        arrocchi.includes(k ? 'q' : 'Q') &&
        c[i - 1] === '.' &&
        c[i - 2] === '.' &&
        c[i - 3] === '.' &&
        [i, i - 1, i - 2].every(libera)
      )
        metti(i, i - 2, { torre: [i - 4, i - 1] });
    }
    return r;
  },
  mosse(pos) {
    const c = Scacchi.celle(pos),
      k = Scacchi.turno(pos);
    return Scacchi.tutte(pos).filter(m => {
      const d = Scacchi.sposta(c, m);
      return !Scacchi.attaccata(d, Scacchi.re(d, k), 1 - k);
    });
  },
  fai(pos, m) {
    const c = Scacchi.celle(pos),
      k = Scacchi.turno(pos),
      [, , arrocchi, , mezze] = pos.split(' '),
      [da, a] = m.p,
      pedone = c[da].toLowerCase() === 'p',
      d = Scacchi.sposta(c, m),
      // re o torre si muovono, o la torre viene mangiata: quell'arrocco non c'è più
      perde = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' },
      resta = [...arrocchi].filter(x => !`${perde[da] || ''}${perde[a] || ''}`.includes(x)).join('') || '-',
      riga = ep => `${d} ${1 - k} ${resta} ${ep} ${pedone || m.via.length ? 0 : +mezze + 1}`;
    // l'en passant si segna solo se si può fare davvero: se no due posizioni uguali sembrerebbero diverse (FIDE 9.2)
    if (pedone && Math.abs(a - da) === 16) {
      const con = riga(Scacchi.nome((a + da) / 2)),
        nemico = k ? 'P' : 'p';
      if (((a % 8 > 0 && d[a - 1] === nemico) || (a % 8 < 7 && d[a + 1] === nemico)) && Scacchi.mosse(con).some(x => x.ep))
        return con;
    }
    return riga('-');
  },
  chiave: pos => pos.slice(0, pos.lastIndexOf(' ')),
  // con questi pezzi il colore k può ancora dare matto, con una difesa che lo aiuta?
  puoVincere(pos, k) {
    const c = Scacchi.celle(pos),
      suoi = [...c].flatMap((x, i) => (Scacchi.lato(x) === k && !/k/i.test(x) ? [[x.toLowerCase(), i]] : [])),
      altri = [...c].flatMap((x, i) => (Scacchi.lato(x) === 1 - k && !/k/i.test(x) ? [[x.toLowerCase(), i]] : [])),
      colore = i => ((i >> 3) + i) % 2;
    if (!suoi.length) return false;
    if (suoi.some(([x]) => 'pqr'.includes(x))) return true;
    if (suoi.length === 1 && suoi[0][0] === 'n') return altri.some(([x]) => x !== 'q');
    // solo alfieri sulle caselle di un colore: serve un pezzo che chiuda le caselle dell'altro
    if (suoi.every(([x, i]) => x === 'b' && colore(i) === colore(suoi[0][1])))
      return altri.some(([x, i]) => 'pn'.includes(x) || (x === 'b' && colore(i) !== colore(suoi[0][1])));
    return true;
  },
  // null se si va avanti; v chi vince (0, 1, o null per la patta), t come è finita
  esito(pos, storia = []) {
    const k = Scacchi.turno(pos);
    if (!Scacchi.mosse(pos).length) return Scacchi.scacco(pos) ? { v: 1 - k, t: 'Scacco matto' } : { v: null, t: 'Stallo' };
    if (!Scacchi.puoVincere(pos, 0) && !Scacchi.puoVincere(pos, 1))
      return { v: null, t: 'Con questi pezzi nessuno può dare matto' };
    if (+pos.split(' ')[4] >= 100) return { v: null, t: '50 mosse a testa senza prese né pedoni' };
    const q = Scacchi.chiave(pos);
    if (storia.filter(x => Scacchi.chiave(x) === q).length > 1) return { v: null, t: 'Stessa posizione per la terza volta' };
    return null;
  },
};
