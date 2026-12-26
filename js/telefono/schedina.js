// Telefono: la Schedina. Si tocca un segno per partita, la quota si aggiorna da sola e si gioca tutto insieme.
// s.m le partite: [squadra, maglia, squadra, maglia, quote]. s.my la schedina già mandata.
const magliaT = c => {
  const e = el('span', { class: 'magliat' });
  e.innerHTML = Sch.maglia(c);
  return e;
};
// con tante partite si vedono 1 X 2, e le altre sette giocate si aprono partita per partita
let aperteSch = { di: '', L: new Set() };
V.schedina = s => {
  // la bozza è una scritta, così resta anche se il telefono ricarica la pagina (Bozze, in collegamento.js)
  const mia = bozza.sch?.split(',') || [...(s.my || s.m.map(() => ''))],
    quote = s.m.map(x => x[4]),
    n = mia.filter(Boolean).length,
    q = Sch.quota(quote, mia),
    uguale = !!s.my && s.my.join() === mia.join(),
    segno = (k, e) =>
      el(
        'button',
        {
          'aria-pressed': mia[k] === e,
          'aria-label': `${Sch.nome(e)}, quota ${Sch.scrivi(quote[k][e])}`,
          on: {
            click: () => {
              vibra(10);
              mia[k] = mia[k] === e ? '' : e;
              bozza.sch = mia.join();
              Bozze.salva();
              disegna();
            },
          },
        },
        el('b', {}, Sch.nome(e)),
        el('span', {}, Sch.scrivi(quote[k][e])),
      );
  const tante = s.m.length > 5,
    di = `${s.gi}${s.m[0][0]}${s.m[0][2]}`;
  if (aperteSch.di !== di) aperteSch = { di, L: new Set() };
  const scelta = k => !!mia[k] && !Sch.SEGNI.includes(mia[k]), // se la giocata è tra le sette, restano aperte
    aperta = k => !tante || aperteSch.L.has(k) || scelta(k),
    altre = k =>
      el(
        'button',
        {
          class: 'altresch',
          'aria-expanded': aperta(k),
          disabled: scelta(k) ? '' : false,
          'aria-label': 'Altre giocate',
          on: {
            click: () => {
              aperta(k) ? aperteSch.L.delete(k) : aperteSch.L.add(k);
              disegna();
            },
          },
        },
        scelta(k) ? '' : aperta(k) ? '−' : '+7',
      );
  m.className = 'schm';
  return [
    el('h1', {}, s.gi ? `Giornata ${s.gi[0]} di ${s.gi[1]}` : s.t),
    tante ? el('p', { class: 's' }, 'Con +7 si aprono doppie, gol, over e under.') : null,
    ...s.m.map(([c, cc, o, oc], k) =>
      el(
        'section',
        { class: 'partsch', 'aria-label': `${c} contro ${o}` },
        el('p', {}, magliaT(cc), el('span', {}, c), el('span', {}, o), magliaT(oc)),
        el('div', { class: `segnisch ${tante ? 'conaltre' : ''}` }, ...Sch.SEGNI.map(e => segno(k, e)), tante ? altre(k) : null),
        aperta(k) ? el('div', { class: 'segnisch' }, ...Sch.DOPPIE.map(e => segno(k, e))) : null,
        aperta(k) ? el('div', { class: 'segnisch quattrom' }, ...Sch.RETI.map(e => segno(k, e))) : null,
      ),
    ),
    el('p', { class: 's legendasch' }, 'Gol: segnano tutte e due. Over 2,5: almeno tre gol in tutto. 1X: va bene sia 1 sia X.'),
    el(
      'div',
      { class: 'fondosch' },
      n
        ? el(
            'p',
            {},
            el('span', {}, n === 1 ? '1 partita' : `${n} partite`, el('b', {}, `Quota ${Sch.scrivi(q)}`)),
            el('span', {}, 'Se le azzecchi', el('b', {}, `${Sch.numero(Sch.vince(q))} punti`)),
          )
        : el('p', { class: 's' }, 'Tocca una giocata in una o più partite. Per vincere devi azzeccarle tutte.'),
      el(
        'button',
        {
          class: 'btn pri',
          disabled: !n || uguale ? '' : false,
          on: {
            click: () => {
              vibra(15);
              rispondi([...mia]);
            },
          },
        },
        uguale ? (attesa ? 'Invio…' : 'Schedina giocata') : s.my ? 'Cambia la schedina' : 'Gioca la schedina',
      ),
      uguale ? el('p', { class: 'f', role: 'status' }, 'Puoi cambiarla finché non si comincia.') : null,
    ),
  ];
};
// mentre si gioca e alla fine: s.n le partite giocate [squadra, maglia, squadra, maglia, segno, punteggio, 1 se per ora è giusta]
V.schedinaV = s => {
  const giuste = s.n.filter(x => x[6]).length;
  m.className = 'schm';
  return [
    el(
      'h1',
      { class: s.fine ? (s.si ? 'bene' : '') : '' },
      s.fine ? (s.si ? 'Hai vinto!' : 'Schedina persa') : s.si ? 'Per ora vinci' : `${giuste} su ${s.n.length} per ora`,
    ),
    el(
      'p',
      { class: 's' },
      s.fine && !s.si
        ? `Ne hai azzeccate ${giuste} su ${s.n.length}.`
        : `Quota ${Sch.scrivi(s.q)}: ${Sch.numero(Sch.vince(s.q))} punti`,
    ),
    el(
      'div',
      { class: 'scontrino' },
      ...s.n.map(([c, cc, o, oc, e, r, ok]) =>
        el(
          'div',
          { class: ok ? 'si' : 'no' },
          el('span', { class: 'nomis' }, el('span', {}, magliaT(cc), c), el('span', {}, magliaT(oc), o)),
          el('span', { class: 'risu' }, el('b', {}, String(r[0])), el('b', {}, String(r[1]))),
          el('b', { class: 'segnato', 'aria-label': `${Sch.nome(e)}, ${ok ? 'giusto' : 'sbagliato'}` }, Sch.nome(e)),
        ),
      ),
    ),
    s.s ? el('p', { class: 's' }, s.s) : null,
    s.tot ? el('p', { class: 's' }, s.tot) : null,
  ];
};
