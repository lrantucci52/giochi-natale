// Sopra la pagina, senza cambiarla: «Tocca a te» quando il turno arriva, e il velo della pausa.
const Avvisi = {
  tu: false,
  da: 0, // l'ultimo lampo
  mio: 0, // l'ultimo tasto premuto qui
  guarda(s) {
    if (s.tu && !Avvisi.tu) Avvisi.tocca(s);
    Avvisi.tu = !!s.tu;
    Avvisi.pausa(s.pa || 0);
    Avvisi.posto(!!s.ch);
  },
  // un altro telefono chiede il posto di questa persona: una striscia in alto, e risponde lei
  posto(si) {
    const c = $('#cedi');
    if (!si) return c?.remove();
    if (c) return;
    vibra([60, 40, 60]);
    const di = v => () => {
      $('#cedi')?.remove();
      manda({ t: 'posto', v });
    };
    document.body.append(
      el(
        'div',
        { id: 'cedi', role: 'alertdialog', 'aria-label': 'Un altro telefono vuole il tuo posto' },
        el('p', {}, el('b', {}, 'Un altro telefono vuole il tuo posto'), ' Con «Sì» giochi da lì, con gli stessi punti.'),
        el(
          'div',
          {},
          el('button', { class: 'btn', on: { click: di(false) } }, 'No'),
          el('button', { class: 'btn', on: { click: di(true) } }, 'Sì, cambio telefono'),
        ),
      ),
    );
  },
  // un lampo del colore del gioco: si legge con la coda dell'occhio e non blocca le dita
  tocca(s) {
    vibra([90, 60, 90]);
    // quando due si alternano in fretta basta sentire il telefono
    if (Date.now() - Avvisi.da < (['mano', 'bj', 'poker'].includes(s.v) ? 90000 : 15000)) return;
    // ha appena dato lui il via: sta già guardando, e il lampo coprirebbe la prima domanda
    if (Date.now() - Avvisi.mio < 6000) return;
    Avvisi.da = Date.now();
    $('.lampo')?.remove();
    const e = el(
      'div',
      {
        class: `lampo ${['sintonia', 'frecce'].includes(s.v) ? 'sopra' : ''}`,
        role: 'status',
        style: `--g:${s.g?.[1] || '#e3262e'}`,
      },
      'Tocca a te!',
    );
    document.body.append(e);
    setTimeout(() => e.remove(), 1100);
  },
  // 1 in pausa, 2 in pausa e questo telefono può far ripartire
  pausa(n) {
    const v = $('#velo');
    if (+v.dataset.n === n) return;
    v.dataset.n = n;
    v.hidden = !n;
    v.replaceChildren(
      ...(n
        ? [
            el('h1', {}, 'In pausa'),
            el('p', { class: 's' }, n > 1 ? 'Si riparte quando vuoi tu.' : 'Si riparte tra poco.'),
            n > 1 ? el('button', { class: 'btn pri', on: { click: () => manda({ t: 'riprendi' }) } }, 'Riprendi') : '',
          ]
        : []),
    );
  },
};
