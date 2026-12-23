/* global Ritratto, TESTI */
// Telefono: Indovina chi?. I personaggi con i disegni (pronti/chi.js) si caricano a parte: servono solo a chi sceglie.
let chiCarico = 0; // 0 da caricare, 1 in arrivo, 2 pronti
const chiPronti = () => {
  if (chiCarico) return chiCarico === 2;
  chiCarico = 1;
  const x = document.createElement('script');
  x.src = $('#pchi').href;
  x.onload = () => {
    chiCarico = 2;
    disegna();
  };
  // rete lenta: si riprova da solo
  x.onerror = () =>
    setTimeout(() => {
      chiCarico = 0;
      disegna();
    }, 2500);
  document.head.append(x);
  return false;
};
const persona = (t, z, c, x) => {
  const f = el('span', { class: 'av foto' });
  if (chiPronti()) f.innerHTML = Ritratto.svg(z, c);
  else f.textContent = t[0];
  return el('button', { class: 'faccia', ...x }, f, el('b', {}, t));
};
Object.assign(V, {
  // la scelta del personaggio segreto tra i 50 della TV
  personaggio: s => {
    if (!chiPronti()) return [el('h1', {}, 'Il personaggio segreto'), el('p', { class: 's' }, 'Carico i personaggi…')];
    const nome = k => (typeof k === 'string' ? s.miei[k.slice(1)] : TESTI.chi[k]?.t),
      dati = k => (typeof k === 'string' ? [`|||||${[...nome(k)][0].toUpperCase()}`, -1] : [TESTI.chi[k].z, TESTI.chi[k].c]);
    if (s.my != null && !bozza.cambia)
      return [
        el('h1', {}, 'Scelto!'),
        el('div', { class: 'faccione' }, persona(nome(s.my), ...dati(s.my), { disabled: '' })),
        el('p', { class: 's' }, attesa ? 'Invio…' : 'Mostralo solo alla tua squadra. Gli altri lo devono scoprire.'),
        el(
          'button',
          {
            class: 'btn',
            on: {
              click: () => {
                bozza.cambia = true;
                disegna();
              },
            },
          },
          'Ne voglio un altro',
        ),
      ];
    return [
      el('h1', {}, 'Il personaggio segreto'),
      el('p', { class: 's' }, 'Sono gli stessi della TV. Scegline uno senza dirlo.'),
      el(
        'div',
        { class: 'facce' },
        ...s.o.map(k =>
          persona(nome(k), ...dati(k), {
            on: {
              click: () => {
                vibra(15);
                bozza = {};
                rispondi(k);
              },
            },
          }),
        ),
      ),
    ];
  },
  // la scacchiera della partita: m = se ne toccano quanti si vuole e poi «Fatto», se no uno solo
  facce: s => {
    const my = s.m ? s.my || [] : null;
    return [
      el('h1', {}, s.t),
      el('p', { class: 's' }, s.s),
      el(
        'div',
        { class: 'facce' },
        ...s.o.map(([i, t, z, c]) =>
          persona(t, z, c, {
            class: `faccia ${my?.includes(i) ? 'giu' : ''} ${bozza.uno === i ? 'scelta' : ''}`,
            'aria-pressed': my ? my.includes(i) : bozza.uno === i,
            on: {
              click: () => {
                vibra(10);
                if (my) return rispondi(my.includes(i) ? my.filter(x => x !== i) : [...my, i]);
                bozza.uno = i;
                disegna();
              },
            },
          }),
        ),
      ),
      s.m
        ? el('button', { class: 'btn pri sotto', on: { click: () => manda({ t: 'visto', k: s.k }) } }, 'Fatto')
        : el(
            'button',
            {
              class: 'btn pri sotto',
              disabled: bozza.uno == null || s.my != null ? '' : false,
              on: { click: () => rispondi(bozza.uno) },
            },
            bozza.uno == null ? 'Tocca un personaggio' : `Diciamo ${s.o.find(o => o[0] === bozza.uno)?.[1]}`,
          ),
    ];
  },
});
