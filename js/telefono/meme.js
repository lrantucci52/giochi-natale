// Telefono: Che meme!. La foto sopra la battuta da scrivere, e la scelta tra sei foto.
const fotina = f => {
  const i = el('img', { src: f.src, width: f.w, height: f.h, alt: f.t, referrerpolicy: 'no-referrer' }),
    x = el('div', { class: 'fotina' }, i);
  // se non si carica si guarda quella sulla TV
  i.addEventListener('error', () => x.replaceWith(el('p', { class: 's' }, 'La foto è sulla TV.')));
  return x;
};
Object.assign(V, {
  provini: s => [
    el('h1', {}, 'Scegli la foto'),
    el('p', { class: 's' }, 'Tutti dovranno scriverci una battuta.'),
    el(
      'div',
      { class: 'provini' },
      ...s.o.map(([k, f]) =>
        el(
          'button',
          {
            'aria-label': f.t,
            'aria-pressed': bozza.k === k,
            on: {
              click: () => {
                vibra(10);
                bozza.k = k;
                disegna();
              },
            },
          },
          el('img', { src: f.src, alt: '', referrerpolicy: 'no-referrer' }),
        ),
      ),
    ),
    s.altre ? el('button', { class: 'btn', on: { click: () => rispondi('altre') } }, 'Altre sei') : null,
    el(
      'button',
      { class: 'btn pri sotto', disabled: bozza.k == null || attesa ? '' : false, on: { click: () => rispondi(bozza.k) } },
      bozza.k == null ? 'Tocca una foto' : 'Questa',
    ),
  ],
});
