// Telefono: il burraco. Si toccano più carte (Mano.molte) e i pulsanti si accendono da soli: che cosa è valido lo dice js/comune/burraco.js,
// lo stesso che usa la TV. s.giu i giochi del tuo lato, s.loro quelli degli altri, s.mon il monte, s.tal quante ne restano da pescare,
// s.pe se hai già pescato, s.pr le carte appena prese, s.d quello che serve per sapere che cosa si può fare.
const ManoBur = {
  numero: false, // la mano per numero invece che per seme
  gara: '',
  via: '', // la schermata in cui si è già mandato un comando
  loro: false, // si guardano i giochi degli altri
  tocca(c) {
    if (Mano.molte.has(c)) Mano.molte.delete(c);
    else Mano.molte.add(c);
    vibra(8);
    disegna();
  },
  manda(a, v) {
    if (ManoBur.via === schermo.k) return;
    ManoBur.via = schermo.k;
    vibra(20);
    manda({ t: 'act', k: schermo.k, a, v });
    disegna();
    // se la TV non risponde si può riprovare
    setTimeout(() => {
      if (ManoBur.via !== schermo?.k) return;
      ManoBur.via = '';
      disegna();
    }, 5100);
  },
};
// un gioco sul tavolo, in poco spazio: che cos'è, quante carte, e se c'è una matta. Se le carte scelte ci vanno, si accende
const tesseraBur = (s, g, va) => {
  const tipo = Bur.tipo(g, s.gara),
    e = el(
      va ? 'button' : 'div',
      {
        class: `tesbur ${va ? 'vabene' : ''} ${tipo || ''}`,
        ...(va ? { on: { click: () => ManoBur.manda('burA', `${g.id}|${[...Mano.molte].join()}`) } } : {}),
      },
      el(
        'b',
        { class: g.k === 's' && g.s % 2 ? 'rosso' : '' },
        g.k === 'c' ? Bur.nome(g) : `${Bur.SEGNO[g.da]}–${Bur.SEGNO[g.a]}`,
        g.k === 's' ? el('i', { 'aria-label': `di ${Francese.SEMI[g.s]}` }, '♠♥♣♦'[g.s] + '\uFE0E') : null,
      ),
      el('small', {}, tipo ? Bur.NOMI[tipo] : `${g.L.length} di 7`),
      g.w != null && !tipo ? el('u', { 'aria-label': 'con una matta' }, 'matta') : null,
    );
  return e;
};
Object.assign(V, {
  burraco: s => {
    m.className = 'mia mburraco';
    const cop = Mano.coperte,
      gara = s.k.split('.')[0];
    if (ManoBur.gara !== gara) {
      Mano.molte.clear();
      ManoBur.loro = false;
    }
    ManoBur.gara = gara;
    for (const c of Mano.molte) if (!s.h.includes(c)) Mano.molte.delete(c);
    if (cop) Mano.molte.clear();
    const H = Bur.ordina(s.h, ManoBur.numero),
      sel = H.filter(c => Mano.molte.has(c)),
      io = !!s.d && !(ManoBur.via === s.k),
      pesca = !!s.d && !s.pe,
      ok = io && s.pe && sel.length,
      // fuori dal proprio turno si vede solo se le carte scelte fanno un gioco
      prova = sel.length > 2 ? (s.d ? Bur.cala(s.giu, sel, s.h, s.d) : Bur.gioco(sel)) : { no: '' },
      dove = ok ? s.giu.filter((g, i) => !Bur.lega(s.giu, i, sel, s.h, s.d).no) : [],
      scarto = sel.length === 1 && s.d ? Bur.scarto(sel[0], s.h, s.d) : '',
      cala = ok && sel.length > 2 && !prova.no,
      W = largoM(),
      basso = innerHeight < 640,
      mostra = ManoBur.loro ? s.loro.flatMap(([, G]) => G) : s.giu,
      // i giochi stanno su due righe; se sono di più si scorre di lato, e prima vengono quelli dove le carte vanno bene
      giochi = [...mostra].sort((a, b) => dove.includes(b) - dove.includes(a)),
      col = Math.floor((W - 18) / 80),
      // sui telefoni bassi, con il monte in vista, i giochi stanno su una riga sola
      righe = basso && pesca && s.mon.length ? 1 : 2,
      frase = cop
        ? 'Tieni premuto sulle carte per sbirciare'
        : !sel.length
          ? s.d && s.pe
            ? 'Tocca le carte da calare o da scartare'
            : ''
          : dove.length
            ? `Tocca il gioco ${dove.length > 1 ? 'acceso' : Bur.nome(dove[0])} per aggiungere`
            : sel.length > 2
              ? prova.no || `${Bur.nome(prova)}: va bene`
              : s.d && s.pe
                ? sel.length > 1
                  ? 'Per un gioco servono almeno 3 carte'
                  : scarto
                    ? scarto[0].toUpperCase() + scarto.slice(1)
                    : ''
                : '',
      ordina = el('button', {
        class: 'btn sm2 occhio',
        'aria-label': ManoBur.numero ? 'Metti in ordine per seme' : 'Metti in ordine per numero',
        on: {
          click: () => {
            ManoBur.numero = !ManoBur.numero;
            vibra(8);
            disegna();
          },
        },
      });
    ordina.innerHTML = ManoBur.numero ? Mazzo.semino && '<b>♠♥</b>' : '<b>123</b>';
    const file = giochi.length > col ? righe : 1,
      sopra = 296 + (W < 300 ? 10 : 0) + (file - 1) * 52 + (s.mon.length && pesca ? 65 : 0);
    return [
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, s.t),
        el('div', { class: 'testab' }, cop ? null : ordina, cop ? null : tastoCopri(), tastoAiuto(s)),
      ),
      el(
        'div',
        { class: 'tavolino burtav' },
        pesca && s.mon.length
          ? el(
              'div',
              { class: 'burmon', style: `--passo:${Math.min(24, (W - 24 - 40 - 58) / Math.max(1, s.mon.length - 1))}px` },
              el('small', {}, 'Monte'),
              ...s.mon.map(c => cartina(c, 'f')),
            )
          : null,
        el(
          'div',
          { class: 'burtit' },
          el(
            'small',
            {},
            ManoBur.loro ? `Giochi di ${s.loro.map(x => x[0]).join(' e ')}` : s.noi ? `Tuoi e di ${s.noi}` : 'I tuoi giochi',
          ),
          el(
            'button',
            { on: { click: () => ((ManoBur.loro = !ManoBur.loro), disegna()) } },
            ManoBur.loro ? 'I tuoi' : 'Gli altri',
          ),
        ),
        el(
          'div',
          { class: `burgio ${giochi.length > righe * col ? 'molti' : ''}`, style: `--col:${col};--righe:${righe}` },
          ...(giochi.length ? giochi.map(g => tesseraBur(s, g, dove.includes(g))) : [el('p', { class: 'f' }, 'Ancora niente')]),
        ),
      ),
      Mano.ventaglio({ ...s, h: H }, W, Math.max(120, innerHeight - sopra - 76), 124),
      el('p', { class: 'f avvisom burfrase' }, frase),
      el(
        'div',
        { class: 'tastim' },
        ...(cop
          ? [el('button', { class: `btn giocam ${s.d ? 'pri' : ''}`, on: { click: () => Mano.copri(false) } }, 'Scopri le carte')]
          : pesca
            ? pulsanti(s)
            : s.pe
              ? [
                  ...pulsanti(s),
                  el(
                    'button',
                    {
                      class: `btn ${sel.length === 1 && !dove.length ? 'pri' : ''}`,
                      disabled: ok && sel.length === 1 && !scarto ? false : '',
                      on: { click: () => ManoBur.manda('burS', String(sel[0])) },
                    },
                    'Scarta',
                  ),
                  el(
                    'button',
                    {
                      class: `btn ${cala ? 'pri' : ''}`,
                      disabled: cala ? false : '',
                      on: { click: () => ManoBur.manda('burC', sel.join()) },
                    },
                    'Cala',
                  ),
                ]
              : [
                  el(
                    'p',
                    { class: 'f giocam' },
                    s.pz ? `Pozzetto preso. ${s.tal} carte da pescare` : `${s.tal} carte da pescare`,
                  ),
                ]),
      ),
    ];
  },
});
