// Le fiches, disegnate da noi, con i colori veri dei tavoli: 1 bianca, 5 rossa, 10 blu, 50 verde, 100 nera, 500 viola, 1000 gialla. Sono finte: non valgono soldi.
const Fiches = {
  TAGLI: [1000, 500, 100, 50, 10, 5, 1],
  LARGO: 3.2, // un mucchietto (tre colonne) quante volte è più largo di una fiche
  TINTE: {
    1: ['#fffaf0', '#c9bfe6'],
    5: ['#ff6a58', '#c92f22'],
    10: ['#4db8ff', '#1c7fd0'],
    50: ['#3fc46a', '#1c8a45'],
    100: ['#3a2f8f', '#1d1545'],
    500: ['#b48aff', '#7a4fd6'],
    1000: ['#ffc51f', '#e39a00'],
  },
  // una fiche vista dall'alto, col contorno; sotto si vede un filo del bordo, così impilate fanno spessore
  svg(v) {
    const [a, b] = Fiches.TINTE[v],
      t = `${v}`,
      tacche = Array.from(
        { length: 6 },
        (_, i) => `<path d="M-9-45A46 46 0 0 1 9-45L6.500-31A32 32 0 0 0-6.500-31Z" transform="rotate(${i * 60})"/>`,
      ).join('');
    return `<svg class="fiche" viewBox="-51 -51 102 109" aria-hidden="true"><circle cy="7" r="47" fill="${b}" stroke="#1d1545" stroke-width="6"/><circle r="47" fill="${a}" stroke="#1d1545" stroke-width="6"/><g fill="${v === 1 ? '#4db8ff' : '#fffaf0'}">${tacche}</g><circle r="30" fill="${v === 1 ? '#fffaf0' : b}" stroke="#1d1545" stroke-width="4"/><text y="${[0, 13, 11.5, 9.5, 7.5][t.length]}" text-anchor="middle" style="font-family:var(--insegna)" letter-spacing="-.03em" font-size="${[0, 38, 32, 25, 20][t.length]}" fill="${v === 1 || v === 1000 ? '#1d1545' : '#fff'}">${t}</text></svg>`;
  },
  // quante fiches per arrivare alla cifra, dalla più grande
  conta(n) {
    const L = [];
    for (const v of Fiches.TAGLI)
      while (n >= v) {
        L.push(v);
        n -= v;
      }
    return L;
  },
  // una pila; se è troppo alta si vedono le prime
  pila: (n, max = 9) =>
    `<span class="colonna">${Fiches.conta(n)
      .slice(0, max)
      .map((v, i) => `<i style="--i:${i}">${Fiches.svg(v)}</i>`)
      .join('')}</span>`,
  // tutte le fiches di una persona: tre colonne vicine, con tagli diversi come quando si danno al tavolo
  mucchio(n) {
    const L = Fiches.conta(n),
      cambia = (v, ...in_) => {
        const i = L.indexOf(v);
        if (i >= 0) L.splice(i, 1, ...in_);
      };
    if (L.length < 5) {
      cambia(1000, 500, 100, 100, 100, 100, 100);
      cambia(500, 100, 100, 100, 100, 100);
      cambia(100, 50, 10, 10, 10, 10, 10);
    }
    const C = [L.filter(v => v > 100), L.filter(v => v === 100), L.filter(v => v < 100)].filter(c => c.length);
    return `<span class="mucchio">${C.map(
      c =>
        `<span class="colonna">${c
          .slice(0, 9)
          .map((v, i) => `<i style="--i:${i}">${Fiches.svg(v)}</i>`)
          .join('')}</span>`,
    ).join('')}</span>`;
  },
};
