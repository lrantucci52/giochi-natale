// Le fiches, disegnate da noi, con i colori veri dei tavoli: 1 bianca, 5 rossa, 10 blu, 50 verde, 100 nera, 500 viola, 1000 gialla. Sono finte: non valgono soldi.
const Fiches = {
  TAGLI: [1000, 500, 100, 50, 10, 5, 1],
  LARGO: 3.2, // un mucchietto (tre colonne) quante volte è più largo di una fiche
  TINTE: {
    1: ['#8d93a1', '#666c7a'],
    5: ['#d8342f', '#a01c20'],
    10: ['#2f6fd0', '#1c4690'],
    50: ['#23975a', '#12633a'],
    100: ['#2c2e36', '#0f1014'],
    500: ['#7b43c9', '#502491'],
    1000: ['#f2b51d', '#b97f00'],
  },
  // una fiche vista dall'alto; sotto si vede un filo del bordo, così impilate fanno spessore
  svg(v) {
    const [a, b] = Fiches.TINTE[v],
      t = `${v}`,
      tacche = Array.from(
        { length: 6 },
        (_, i) => `<path d="M-9.5-48.5A49.5 49.5 0 0 1 9.5-48.5L7-35A36 36 0 0 0-7-35Z" transform="rotate(${i * 60})"/>`,
      ).join('');
    return `<svg class="fiche" viewBox="-51 -51 102 109" aria-hidden="true"><circle cy="6" r="49.5" fill="${b}"/><g fill="#ffffffb0" transform="translate(0 6)">${tacche}</g><circle r="49.5" fill="${a}"/><g fill="#fff">${tacche}</g><circle r="35" fill="${b}" fill-opacity=".45"/><circle r="31.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3.6" stroke-opacity=".85"/><circle r="28" fill="${a}"/><text y="${t.length > 3 ? 7.5 : t.length > 2 ? 8.5 : 10}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" letter-spacing="-.04em" font-size="${[0, 30, 28, 24, 20][t.length]}" fill="${v === 1000 ? '#3a2600' : '#fff'}">${t}</text></svg>`;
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
