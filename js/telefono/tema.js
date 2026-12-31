// Chiaro o scuro, solo su questo telefono: chiaro finché non si sceglie altro, perché i colori sono quelli della TV. La TV ha il suo, nelle impostazioni.
const Tema = {
  k: 'giochi-natale-tema',
  v: 'light', // '' vuol dire come il telefono
  tinta: Tinte.CASA, // il colore del gioco: lo sfondo è il suo (js/comune/tinte.js)
  luce: matchMedia('(prefers-color-scheme:light)'),
  metti() {
    const t = Tema.v || (Tema.luce.matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = t;
    Tinte.vesti(Tema.tinta, t === 'light');
    $('meta[name=theme-color]').content = Tinte.di(Tema.tinta, t === 'light')['--bg'];
  },
  scegli(v) {
    Tema.v = v;
    try {
      localStorage.setItem(Tema.k, v);
    } catch {}
    Tema.metti();
    disegna();
  },
  riga: () =>
    el(
      'div',
      { class: 'tema' },
      el('span', {}, el('b', {}, 'Schermo'), el('small', {}, 'Solo su questo telefono')),
      el(
        'div',
        { class: 'seg', role: 'group', 'aria-label': 'Schermo chiaro o scuro' },
        ...[
          ['', 'Auto'],
          ['light', 'Chiaro'],
          ['dark', 'Scuro'],
        ].map(([v, t]) => el('button', { 'aria-pressed': String(Tema.v === v), on: { click: () => Tema.scegli(v) } }, t)),
      ),
    ),
};
try {
  Tema.v = localStorage.getItem(Tema.k) ?? 'light';
} catch {}
Tema.luce.addEventListener?.('change', Tema.metti);
Tema.metti();
