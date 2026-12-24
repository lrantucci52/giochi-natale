// Gioco: Cinque secondi. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/cinque.js.
G.cinque = {
  n: 'Cinque secondi',
  min: 2,
  sub: 'Tre risposte al volo',
  ic: 'timer',
  c: '#f27a1a',
  tv: 'Tre risposte in cinque secondi.',
  how: [
    'Appare la frase e una persona la legge ad alta voce. Il tempo è fermo.',
    'Finito di leggere si preme OK, dal telefono di chi legge o, se non ce l’ha, dal computer: solo allora partono i 5 secondi.',
    'Gli altri decidono se le tre risposte valgono. La parità vale come valido.',
    '1 punto a chi ce la fa, mini penitenza a chi sbaglia. Vince la gara chi arriva per primo al traguardo.',
    'Se uno sbaglia, la stessa frase può passare ad altri due, uno alla volta. Le risposte già dette non valgono più.',
  ],
  opz: () => [
    [
      'Traguardo',
      'Vince la gara chi ci arriva per primo',
      seg(
        'meta',
        [
          [3, '3 punti'],
          [5, '5 punti'],
          [10, '10 punti'],
        ],
        S.meta,
      ),
    ],
    [
      'Se sbagli',
      S.cinP ? 'La stessa frase passa a un altro, senza ripetere le risposte' : 'La frase finisce lì',
      seg(
        'cinS',
        [
          [1, 'Ci prova un altro'],
          [0, 'Solo penitenza'],
        ],
        S.cinP,
      ),
    ],
  ],
  init: R => {
    R.ps = draw('cinque', 2);
    R.i = deal('cinque');
  },
  view: R => {
    const a = N(R.ps[0]),
      g = Object.entries(S.gara)
        .filter(x => P(x[0]))
        .sort((x, y) => y[1] - x[1]);
    return R.s === 0
      ? `${cast(['Risponde', 'Legge la frase'])}${btn('step', 'Mostra la frase', 'pri', 1)}${
          g.length
            ? `<div class="row many">${g
                .slice(0, 8)
                .map(([i, n]) => tag(i, ` <b>${n}</b>`))
                .join('')}</div>`
            : ''
        }`
      : R.s === 1
        ? `${mid(`${N(R.ps[1])} legge, ${a} risponde${R.gia ? '. Le risposte già dette non valgono' : ''}`, 'mu')}${card(tx(R).t, info(R))}<div class="clock">5</div>${row(btn('timer', 'OK, via!', 'pri', 5), unaltra())}`
        : R.s === 2
          ? `${mid(a, 'mu')}${card(tx(R).t)}${time()}`
          : R.s === 3
            ? `${mid(`Tempo! ${a} ce l’ha fatta?`)}${R.b ? votoView(R) : row(btn('cinque', 'Valido', 'ok', 1), btn('cinque', 'Non valido', '', 0))}`
            : `${R.good ? big(R.vinta ? `${a} vince la gara!` : 'Valido!') : `${mid(`Non valido. ${a}, mini penitenza`, 'mu')}${card(TESTI.penitenze[R.m].t, '', 'l')}${btn('miniN', 'Cambia penitenza', 'sm')}`}${R.poi ? row(btn('cinqueP', `Ci prova ${N(R.poi)}`, 'pri'), btn('next', 'Un’altra frase')) : again()}`;
  },
  tel: (R, id) => {
    const [a, b] = R.ps;
    if (id === b) {
      if (R.s === 0) return pronto(R, 'step', 1, 'Leggi la frase tu', `Risponde ${name(a)}.`, 'Mostra la frase');
      if (R.s === 1)
        return segreta(
          R,
          id,
          'Leggi ad alta voce',
          tx(R).t,
          `Poi premi OK: partono i 5 secondi di ${name(a)}.`,
          [
            ['timer', 5, 'OK, via!', 'pri'],
            ['hint', '', 'Un’altra', ''],
          ],
          tx(R).es,
        );
    }
    if (id !== a) return null;
    if (R.s < 2) return attendi('Rispondi tu', `Tre cose in 5 secondi, appena ${name(b)} finisce di leggere.`);
    if (R.s === 2) return { v: 'parola', k: `cq${R.id}.${a}`, t: 'Tre cose, adesso!', w: tx(R).t };
    if (R.s === 3) return R.b ? attendi('Tempo!', 'Gli altri decidono se vale.') : null;
    return R.good
      ? attendi(R.vinta ? 'Hai vinto la gara!' : 'Valido!', 'Un punto per te.')
      : attendi('Mini penitenza', TESTI.penitenze[R.m].t);
  },
  chiuso: (R, b) => {
    const c = conta(b);
    ACT.cinque((c.si || 0) >= (c.no || 0) ? 1 : 0);
  },
  end: R => {
    R.s = 3;
    buzz();
    const w = others(R.ps[0]);
    if (conTel(w).length)
      apriVoto(R, {
        t: `Le risposte di ${name(R.ps[0])} valgono?`,
        who: conTel(w),
        barre: 1,
        o: [
          ['si', 'Valido'],
          ['no', 'Non valido'],
        ],
      });
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  cinque: v => {
    const R = S.R,
      a = R.ps[0];
    R.b = null;
    R.good = +v;
    R.s = 4;
    if (+v) {
      give([a], 1);
      S.gara[a] = (S.gara[a] || 0) + 1;
      if (S.gara[a] >= S.meta) {
        R.vinta = 1;
        S.gara = {};
        vittoria();
      }
    } else {
      R.m = TESTI.penitenze.indexOf(unoDi(TESTI.penitenze));
      // la stessa frase a un altro, al massimo in tre: poi se ne prende una nuova
      R.gia = [...(R.gia || []), a];
      const L = here().filter(p => p.id !== R.ps[1] && !R.gia.includes(p.id));
      R.poi = S.cinP && R.gia.length < 3 && L.length ? fair('cinque', L) : null;
    }
  },
  cinS: v => {
    S.cinP = +v;
  },
  cinqueP: () => {
    const R = S.R;
    if (R.s !== 4 || !R.poi) return;
    R.ps[0] = R.poi;
    R.poi = R.b = R.good = null;
    R.s = 1;
  },
  miniN: () => {
    const R = S.R;
    R.m = TESTI.penitenze.indexOf(unoDi(TESTI.penitenze.filter((_, i) => i !== R.m)));
  },
});
