// Telefono di chi comanda: i pulsanti che si vedono sulla TV. Mentre si aspetta stanno nella pagina, se no si aprono dalla testata.
let cmOra = '', // appena toccato: si vede subito, prima che la TV risponda
  cmEsci = 0; // uscire da un gioco chiede due tocchi
const comando = (s, [k, a, v]) => {
  const esce = a === 'go' && v === 'home' && k === 'z' && s.g;
  if (esce && Date.now() - cmEsci > 4000) {
    cmEsci = Date.now();
    disegna();
    return;
  }
  cmEsci = 0;
  vibra(12);
  cmOra = a + '|' + v;
  manda({ t: 'cmd', k: s.cm.k, a, v });
  setTimeout(() => (cmOra = ''), 1200);
  disegna();
};
const comandi = s => {
  const c = s.cm,
    tasto = x => {
      const [k, a, v, t, on, sotto] = x,
        esce = a === 'go' && v === 'home' && k === 'z' && s.g;
      return el(
        'button',
        {
          class: `k k${k} ${cmOra === a + '|' + v ? 'ora' : ''}`,
          'aria-pressed': 'swc'.includes(k) || (k === 'z' && !s.g) ? String(!!on) : false,
          on: { click: () => comando(s, x) },
        },
        esce ? (Date.now() - cmEsci < 4000 ? 'Tocca ancora per uscire' : 'Esci dal gioco') : t,
        sotto ? el('small', {}, sotto) : null,
        k === 'w' ? el('span', {}, on ? 'Sì' : 'No') : null,
      );
    },
    // prima il pulsante principale, in fondo le altre pagine
    tutti = c.v.flatMap(g => g.L),
    primi = tutti.filter(x => x[0] === 'p'),
    ultimi = tutti.filter(x => x[0] === 'z'),
    gruppi = c.v.map(g => ({ ...g, L: g.L.filter(x => !'pz'.includes(x[0])) })).filter(g => g.L.length);
  return el(
    'section',
    { class: 'cm', 'aria-label': 'Comandi della TV' },
    c.t ? el('p', { class: 's' }, c.t) : null,
    ...primi.map(tasto),
    ...gruppi.map(g =>
      el(
        'div',
        { class: `cmg ${g.L.every(x => x[0] === 'g') ? 'giochi' : ''}` },
        g.t && g.L[0][3] !== g.t ? el('p', { class: 'cmt' }, g.t, g.q ? el('b', {}, g.q) : null) : null,
        ...g.L.map(tasto),
      ),
    ),
    ultimi.length ? el('div', { class: 'cmg cmz' }, ...ultimi.map(tasto)) : null,
    el(
      'button',
      {
        class: 'k kpassa',
        'aria-expanded': !!bozza.passa,
        on: {
          click: () => {
            bozza.passa = !bozza.passa;
            disegna();
          },
        },
      },
      bozza.passa ? 'Tengo io i comandi' : 'Passa i comandi a un altro',
    ),
    bozza.passa
      ? el(
          'div',
          { class: 'cmg' },
          ...(c.a.length
            ? c.a.map(([i, n]) =>
                el('button', { class: 'k kc', on: { click: () => ((bozza.passa = false), manda({ t: 'guida', v: i })) } }, n),
              )
            : [el('p', { class: 's' }, 'Nessun altro ha il telefono collegato.')]),
        )
      : null,
  );
};
V.comandi = s =>
  s.cm
    ? [
        el('h1', {}, 'Comandi'),
        el('p', { class: 's' }, 'I pulsanti che vedi sulla TV.'),
        comandi(s),
        el(
          'button',
          {
            class: 'btn',
            on: {
              click: () => {
                modifica = false;
                disegna();
              },
            },
          },
          'Torna al gioco',
        ),
      ]
    : V.attesa(s);
