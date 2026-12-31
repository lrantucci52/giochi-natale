// Tris: la X e il cerchio come pezzi spessi, del colore di chi gioca (--s0 e --s1). Uguali su TV e telefono: k 0 o 1, c una classe in più.
const Segno = (() => {
  const FORMA = ['<path d="M25 24 75 74M75 24 25 74"', '<circle cx="50" cy="48" r="26"'];
  return (k, c = '') =>
    `<svg class="segno s${k} ${c}" viewBox="0 0 100 100" aria-hidden="true">${[
      'segombra',
      'segsotto',
      'segfianco',
      'segfaccia',
      'segluce',
    ]
      .map(x => `${FORMA[k]} class="${x}"/>`)
      .join('')}</svg>`;
})();
