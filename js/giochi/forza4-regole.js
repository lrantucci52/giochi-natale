// Forza 4: solo le regole. Stessa forma di scacchi-regole.js.
// La posizione è una riga: 42 caselle dall'alto, 0 e 1 i gettoni, e a chi tocca. Una mossa è { id: la colonna, p: [dove si ferma], via: [] }.
const Forza4 = {
  R: 6,
  C: 7,
  // sulla stessa riga, sulla stessa colonna e sulle due diagonali
  VERSI: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ],
  inizio: (primo = 0) => `${'.'.repeat(42)} ${primo}`,
  celle: pos => pos.slice(0, 42),
  turno: pos => +pos[43],
  lato: x => (x === '.' ? -1 : +x),
  mosse(pos) {
    const r = [];
    for (let c = 0; c < 7; c++)
      for (let y = 5; y >= 0; y--)
        if (pos[y * 7 + c] === '.') {
          r.push({ id: String(c), p: [y * 7 + c], via: [] });
          break;
        }
    return r;
  },
  fai(pos, m) {
    const L = [...Forza4.celle(pos)],
      k = Forza4.turno(pos);
    L[m.p[0]] = k;
    return `${L.join('')} ${1 - k}`;
  },
  // le caselle in fila: quattro, o di più se con un gettone se ne chiudono due insieme
  linea(pos) {
    const r = new Set();
    for (let i = 0; i < 42; i++) {
      if (pos[i] === '.') continue;
      for (const [y, x] of Forza4.VERSI) {
        const L = [0, 1, 2, 3].map(d => [((i / 7) | 0) + y * d, (i % 7) + x * d]);
        if (L.every(([Y, X]) => Y < 6 && X >= 0 && X < 7 && pos[Y * 7 + X] === pos[i])) L.forEach(([Y, X]) => r.add(Y * 7 + X));
      }
    }
    return [...r];
  },
  esito(pos) {
    const li = Forza4.linea(pos);
    if (li.length) return { v: +pos[li[0]], t: 'Quattro in fila', li };
    return pos.indexOf('.') < 0 ? { v: null, t: 'Tavoliere pieno' } : null;
  },
};
