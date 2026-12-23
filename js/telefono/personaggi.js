/* global Ritratto, TESTI, CAMPI */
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
const semplice = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/’/g, "'");
const persona = (t, z, c, x) => {
  const f = el('span', { class: 'av foto' });
  if (chiPronti()) f.innerHTML = Ritratto.svg(z, c);
  else f.textContent = t[0];
  return el('button', { class: 'faccia', ...x }, f, el('b', {}, t));
};
const FILTRO = { t: () => 1, r: x => x.r, f: x => !x.r, i: x => x.i };
Object.assign(V, {
  // la scelta del personaggio segreto da tutto l'elenco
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
    const tutti = [
        ...s.miei.map((_, i) => 'm' + i),
        ...(bozza.ordine ||= mescola(TESTI.chi.map((_, i) => i).filter(i => FILTRO[s.f](TESTI.chi[i])))),
      ],
      q = semplice(bozza.q || '').trim(),
      cat = bozza.c ?? '',
      L = tutti.filter(
        k =>
          (!q || semplice(nome(k)).includes(q)) &&
          (cat === '' || (cat === 'm' ? typeof k === 'string' : typeof k === 'number' && TESTI.chi[k].c === cat)),
      ),
      n = (bozza.n ||= 30),
      ci = CAMPI.map((t, i) => [i, t]).filter(([i]) => tutti.some(k => TESTI.chi[k]?.c === i)),
      filtro = (v, t) =>
        el(
          'button',
          {
            'aria-pressed': cat === v,
            on: {
              click: () => {
                bozza.c = v;
                bozza.n = 30;
                disegna();
              },
            },
          },
          t,
        );
    return [
      el('h1', {}, 'Il personaggio segreto'),
      el('input', {
        type: 'text',
        id: 'cercap',
        value: bozza.q || '',
        placeholder: `Cerca tra ${tutti.length}`,
        maxlength: 24,
        autocomplete: 'off',
        'aria-label': 'Cerca un personaggio',
        on: {
          input: e => {
            bozza.q = e.target.value;
            bozza.n = 30;
            disegna();
          },
        },
      }),
      el(
        'div',
        { class: 'categorie' },
        filtro('', 'Tutti'),
        s.miei.length ? filtro('m', 'I vostri') : null,
        ...ci.map(x => filtro(...x)),
      ),
      L.length
        ? el(
            'div',
            { class: 'facce' },
            ...L.slice(0, n).map(k =>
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
          )
        : el('p', { class: 's' }, 'Nessuno con questo nome.'),
      L.length > n
        ? el(
            'button',
            {
              class: 'btn',
              on: {
                click: () => {
                  bozza.n += 60;
                  disegna();
                },
              },
            },
            `Mostrane altri, ne restano ${L.length - n}`,
          )
        : null,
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
const mescola = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
