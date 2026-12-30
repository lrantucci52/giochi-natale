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
// di un gioco si vede la figura, delle altre pagine l'icona sul suo colore
const icona = ([n, c, g]) => {
  if (g) return el('img', { class: 'disegno', src: `figure/${g}.webp`, alt: '', width: 560, height: 420, decoding: 'async' });
  const e = el('span', { class: 'icona', style: `--g:${c}` });
  e.innerHTML = ico(n);
  return e;
};
// le scelte prima della partita: le prime due aperte, delle altre si legge il titolo con quello che va già bene, e si aprono
// con un tocco. Gli elenchi lunghi (le categorie) partono sempre chiusi
let cmApri = '';
const chiuse = c => {
  const L = c.pr ? c.v.filter(g => g.t) : [];
  return L.filter(
    (g, i) =>
      g.t !== cmApri && g.L.length > 1 && g.L.every(x => 'sc'.includes(x[0])) && (g.L.length > 6 || (L.length > 3 && i > 1)),
  );
};
const scelto = g => {
  const L = g.L.filter(x => x[4]);
  return L.length > 1 ? `${L.length} scelte` : L[0]?.[3] || 'No';
};
const tastoCm = (s, x, fa = () => comando(s, x)) => {
  const [k, a, v, t, on, sotto, ic] = x,
    esce = a === 'go' && v === 'home' && k === 'z' && s.g;
  return el(
    'button',
    {
      class: `k k${k} ${cmOra === a + '|' + v ? 'ora' : ''}`,
      'aria-pressed': 'swc'.includes(k) || (k === 'z' && !s.g) ? String(!!on) : false,
      on: { click: fa },
    },
    ic ? icona(ic) : null,
    esce ? (Date.now() - cmEsci < 4000 ? 'Tocca ancora per uscire' : 'Esci dal gioco') : t,
    sotto ? el('small', {}, sotto) : null,
    k === 'w' ? el('span', {}, on ? 'Sì' : 'No') : null,
  );
};
// PER ANDARE AVANTI. Quando chi comanda non ha più niente da fare nella sua schermata, il tasto rosso della TV sta in fondo alla pagina,
// sempre in vista: non deve cercarlo dentro «Comandi». Prima c'è chi segnare, se la TV lo chiede («Chi l'ha detta giusta a voce?»).
const Vai = {
  di: '', // la schermata della TV per cui è apparso, e da quando: un tocco dato alla risposta che c'era prima non deve saltare il risultato
  da: 0,
  serve(s) {
    if (!s.cm || s.notte || s.pa || s.cm.c || ['attesa', 'idea', 'nome', 'segreto', 'nomi'].includes(s.v)) return [];
    if (Profili.tocca(s)) return [];
    const L = s.cm.v.flatMap(g => g.L).filter(x => x[0] === 'p' && x[1] !== 'chiudiV');
    return L.length < 3 ? L : [];
  },
  barra(s) {
    const L = Vai.serve(s);
    if (!L.length) return null;
    if (Vai.di !== s.cm.k) {
      Vai.di = s.cm.k;
      Vai.da = Date.now();
    }
    const chi = s.cm.v.filter(g => g.t?.endsWith('?') && g.L.every(x => x[0] === 'c')),
      apri = () => {
        modifica = 'comandi';
        disegna();
      };
    return el(
      'div',
      { class: 'vai' },
      ...chi.map(g =>
        g.L.length > 8
          ? el('button', { class: 'cmr', on: { click: apri } }, el('span', {}, g.t), el('b', {}, 'Segna'))
          : el(
              'div',
              { class: 'vaichi' },
              el('p', { class: 'cmt' }, g.t),
              el('div', { class: 'cmg' }, ...g.L.map(x => tastoCm(s, x))),
            ),
      ),
      el('div', { class: 'vaiora' }, ...L.map(x => tastoCm(s, x, () => Date.now() - Vai.da > 600 && comando(s, x)))),
    );
  },
};
const comandi = s => {
  const c = s.cm,
    tasto = x => tastoCm(s, x),
    // prima il pulsante principale, in fondo le altre pagine
    tutti = c.v.flatMap(g => g.L),
    primi = tutti.filter(x => x[0] === 'p'),
    ultimi = tutti.filter(x => x[0] === 'z'),
    ridotte = chiuse(c),
    gruppi = c.v
      .map(g => ({ ...g, chiuso: ridotte.includes(g), L: g.L.filter(x => !'pz'.includes(x[0])) }))
      .filter(g => g.L.length);
  return el(
    'section',
    { class: 'cm', 'aria-label': 'Comandi della TV' },
    c.t ? el('p', { class: 's' }, c.t) : null,
    // quello che sul computer si scriverebbe: la risposta di chi gioca a voce, il nome di chi non ha il telefono
    c.c
      ? modulo(
          'cmc',
          {
            type: 'text',
            ...(c.c[1] ? { inputmode: 'decimal' } : {}),
            maxlength: c.c[2] > 0 ? c.c[2] : 90,
            placeholder: c.c[0],
            autocomplete: 'off',
            'aria-label': c.c[0],
          },
          c.c[3],
          v => {
            bozza.cmc = '';
            comando(s, ['i', 'campo', v]);
          },
        )
      : null,
    ...primi.map(tasto),
    ...gruppi.map(g =>
      g.chiuso
        ? el(
            'button',
            {
              class: 'cmr',
              on: {
                click: () => {
                  cmApri = g.t;
                  disegna();
                },
              },
            },
            el('span', {}, g.t),
            el('b', {}, scelto(g)),
          )
        : el(
            'div',
            { class: `cmg ${g.L.every(x => x[0] === 'g') ? 'giochi' : ''}` },
            g.t && g.L[0][3] !== g.t ? el('p', { class: 'cmt' }, g.t, g.q ? el('b', {}, g.q) : null) : null,
            ...g.L.map(tasto),
          ),
    ),
    ultimi.length ? el('div', { class: 'cmg cmz' }, ...ultimi.map(tasto)) : null,
    // l'admin sceglie i co-admin; chi non è solo può smettere
    c.ad || !c.solo
      ? el(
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
          bozza.passa ? 'Fatto' : c.ad ? (c.solo ? 'Aggiungi un co-admin' : 'Co-admin') : 'Non voglio comandare',
        )
      : null,
    bozza.passa
      ? el(
          'div',
          { class: 'cmg' },
          c.ad
            ? el(
                'p',
                { class: 's' },
                c.a.length
                  ? 'Possono scegliere e avviare i giochi. Durante la partita comandi solo tu.'
                  : 'Nessun altro ha il telefono collegato.',
              )
            : null,
          ...(c.ad ? c.a : []).map(([i, n, on]) =>
            el('button', { class: 'k kc', 'aria-pressed': String(!!on), on: { click: () => manda({ t: 'guida', v: i }) } }, n),
          ),
          c.solo
            ? null
            : el(
                'button',
                { class: 'k kb', on: { click: () => ((bozza.passa = false), manda({ t: 'guida', v: s.me.id })) } },
                c.ad ? 'Non voglio più essere admin' : 'Smetto di essere co-admin',
              ),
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
