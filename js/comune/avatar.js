// Avatar: un personaggio (js/comune/personaggi.js) che spunta da un bollo colorato.
// Un avatar è [personaggio, colore] oppure [personaggio, colore, cappello]. I numeri sono salvati nelle serate e nei telefoni: l'ordine non si cambia.
const Avatar = (() => {
  const SFONDI = [
      '#ff3d2e',
      '#ff8a1c',
      '#ffc51f',
      '#8fd12f',
      '#1fae5a',
      '#14bdb8',
      '#4db8ff',
      '#2a6df0',
      '#8a5cf6',
      '#d64fd0',
      '#ff8db4',
      '#fff1d6',
    ],
    COLORI = [
      'rosso',
      'arancione',
      'giallo',
      'verde chiaro',
      'verde',
      'turchese',
      'celeste',
      'blu',
      'viola',
      'fucsia',
      'rosa',
      'panna',
    ];
  // otto per gruppo, nell'ordine di Personaggi.NOMI
  const GRUPPI = [
    ['Animali', ['oca', 'gatto', 'cane', 'panda', 'rana', 'polpo', 'squalo', 'toro']],
    ['Giochi', ['dado', 're di cuori', 'fiche', 'cavallo degli scacchi', 'pedone', 'bersaglio', 'domino', 'joypad']],
    ['Al bar', ['pizza', 'hamburger', 'peperoncino', 'avocado', 'birra', 'cocktail', 'patatine', 'uovo']],
    ['Strani', ['palla da discoteca', 'vinile', 'radio', 'fantasma', 'teschio', 'alieno', 'cactus', 'diavolo']],
  ];
  const QUANTI = 8,
    NOMI = GRUPPI.flatMap(x => x[1]);
  const CAPPELLI = [
    ['corona', 'corona'],
    ['occhiali da sole', 'occhiali'],
    ['cravatta in testa', 'cravatta'],
    ['paralume', 'paralume'],
    ['borsa del ghiaccio', 'ghiaccio'],
    ['corna', 'corna'],
  ];
  const intero = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const ok = a =>
    Array.isArray(a) &&
    (a.length === 2 || (a.length === 3 && intero(a[2], CAPPELLI.length))) &&
    intero(a[0], NOMI.length) &&
    intero(a[1], SFONDI.length);
  // un elemento a caso tra quelli meno usati: con 30 persone nessuno è uguale a un altro
  const raro = (n, usati) => {
    const q = Array.from({ length: n }, (_, i) => usati.filter(u => u === i).length),
      m = Math.min(...q),
      L = q.flatMap((v, i) => (v === m ? [i] : []));
    return L[Math.floor(Math.random() * L.length)];
  };
  const caso = (presi = []) => {
    const P = presi.filter(ok);
    return [
      raro(
        NOMI.length,
        P.map(a => a[0]),
      ),
      raro(
        SFONDI.length,
        P.map(a => a[1]),
      ),
    ];
  };
  // ogni bollo si disegna una volta sola in un foglio nascosto, la prima volta che serve; poi si richiama con <use>
  const pronti = new Set();
  let foglio;
  const bollo = (i, h) => {
    const id = `av${i}${h == null ? '' : 'c' + h}`;
    if (pronti.has(id)) return id;
    if (!foglio) {
      document.body.insertAdjacentHTML(
        'beforeend',
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="avtaglio"><path d="M-40 -60H140V34H92A46 46 0 0 1 96 52A46 46 0 0 1 4 52A46 46 0 0 1 8 34H-40z"/></clipPath></defs></svg>',
      );
      foglio = document.body.lastElementChild.firstElementChild;
    }
    const [x, y, k] = Personaggi.quadro(i),
      m = 0.268 * k;
    foglio.insertAdjacentHTML(
      'beforeend',
      `<g id="${id}"><circle cx="50" cy="52" r="46" fill="var(--s)" stroke="#1d1545" stroke-width="5"/><g clip-path="url(#avtaglio)"><g transform="translate(50 52) scale(${m}) translate(${-x} ${-y})">${Personaggi.busto(i, CAPPELLI[h]?.[1])}</g></g><path d="M4 52A46 46 0 0 0 96 52" fill="none" stroke="#1d1545" stroke-width="5"/></g>`,
    );
    pronti.add(id);
    return id;
  };
  const svg = ([i, c, h]) =>
    `<svg class="vis" viewBox="0 0 100 100" aria-hidden="true" style="--s:${SFONDI[c]}"><use href="#${bollo(i, h)}"/></svg>`;
  // la figura intera, in piedi: o come in Personaggi.intero
  const figura = ([i, c, h], o = {}, classe = '') =>
    `<svg class="fig ${classe}" viewBox="-250 -640 500 670" aria-hidden="true" style="--s:${SFONDI[c]}">${Personaggi.intero(i, { ...o, cappello: CAPPELLI[h]?.[1] })}</svg>`;
  const cappello = h => {
    const c = Personaggi.CAPPELLI[CAPPELLI[h][1]];
    return `<svg viewBox="-96 -112 192 190" aria-hidden="true">${c.d ? `<g transform="scale(1.35)">${c.d}</g>` : c}</svg>`;
  };
  const gruppo = i => Math.floor(i / QUANTI);
  return { SFONDI, COLORI, GRUPPI, QUANTI, CAPPELLI, NOMI, ok, caso, svg, figura, cappello, gruppo };
})();
