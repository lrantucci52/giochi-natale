// Chiaro o scuro, solo su questo telefono: come il telefono, oppure come si sceglie qui. La TV ha il suo, nelle impostazioni.
const Tema = {
  k: 'giochi-natale-tema',
  v: '',
  luce: matchMedia('(prefers-color-scheme:light)'),
  metti() {
    const t = Tema.v || (Tema.luce.matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = t;
    $('meta[name=theme-color]').content = t === 'light' ? '#f2f2f7' : '#000000';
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
  Tema.v = localStorage.getItem(Tema.k) || '';
} catch {}
Tema.luce.addEventListener?.('change', Tema.metti);
Tema.metti();
