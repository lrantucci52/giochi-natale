// Gioco: Cinque secondi. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/cinque.js.
// R.ps chi risponde e chi legge, R.giu chi decide se vale quando non votano tutti, R.solo 1 se ha deciso uno solo (chi ha sbagliato può
// chiedere il voto, una volta: R.rif), R.gia chi ha già provato la frase, R.poi a chi passa. S.gara i punti della gara, per squadra se ci sono.
G.cinque = {
  n: 'Cinque secondi',
  min: 2,
  sub: 'Tre risposte al volo',
  ic: 'timer',
  c: '#e0521a',
  tv: 'Tre risposte in cinque secondi.',
  tempi: { s: 'Per dire tre cose', L: [5, 7, 10], base: 5 },
  categorie: { nomi: TEMI_CINQUE, su: 1 },
  ok: {
    scelte: {
      tutti: ['Tutti', 'Gli altri votano e vale la maggioranza. A squadre votano gli avversari'],
      legge: ['Chi legge', 'Decide chi ha letto la frase, uno diverso ogni volta. A squadre è sempre un avversario'],
      guida: ['Chi comanda', 'Decidono admin e co-admin: vale il primo che tocca'],
    },
    base: () => (cinSq() ? 'legge' : 'tutti'),
  },
  how: [
    'Appare la frase e una persona la legge ad alta voce. Il tempo è fermo.',
    'Finito di leggere si preme OK, dal telefono di chi legge o, se non ce l’ha, dal computer: solo allora partono i {tempo}.',
    'Gli altri votano se le tre risposte valgono, oppure decide uno solo: si sceglie prima. Se siete pari vi mettete d’accordo, o moneta.',
    '1 punto a chi ce la fa, mini penitenza a chi sbaglia. Vince la gara chi arriva per primo al traguardo.',
    'Se uno sbaglia, la stessa frase può passare ad altri due, uno alla volta. Le risposte già dette non valgono più.',
  ],
  opz: () => [
    okOpz('cinque'),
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
    // a squadre si va a turno tra le squadre, e legge sempre un avversario
    const sq = cinSq() ? fair('cinqueS', pronte()) : null,
      a = fair('cinque', sq ? team(sq) : here());
    R.ps = [a, fair('cinqueL', cinContro(a))];
    R.i = deal('cinque');
  },
  view: R => {
    const a = N(R.ps[0]),
      g = Object.entries(S.gara)
        .filter(x => P(x[0]) || T(x[0]))
        .sort((x, y) => y[1] - x[1]);
    if (R.s === 'pari') return card(tx(R).t) + pariView(R);
    return R.s === 0
      ? `${cast(['Risponde', okDi('cinque') === 'legge' ? 'Legge e dà l’ok' : 'Legge la frase'])}${btn('step', 'Mostra la frase', 'pri', 1)}${
          g.length
            ? `<div class="row many">${g
                .slice(0, 8)
                .map(([i, n]) => latoTag(i, ` <b>${n}</b>`))
                .join('')}</div>`
            : ''
        }`
      : R.s === 1
        ? `${mid(`${N(R.ps[1])} legge, ${a} risponde${R.gia ? '. Le risposte già dette non valgono' : ''}`, 'mu')}${card(tx(R).t, info(R))}<div class="clock">${tempoDi('cinque')}</div>${row(btn('timer', 'OK, via!', 'pri', tempoDi('cinque')), unaltra())}`
        : R.s === 2
          ? `<div class="row">${tag(R.ps[0])}</div>${card(tx(R).t)}${time()}`
          : R.s === 3
            ? `${mid(`Tempo! ${a} ce l’ha fatta?`)}${R.b ? votoView(R) : (R.giu?.length ? mid(`${R.giu.length > 1 ? 'Decidono' : 'Decide'} <b>${NN(R.giu)}</b>`, 'mu') : '') + row(btn('cinque', 'Valido', 'ok', 1), btn('cinque', 'Non valido', '', 0))}`
            : `${volto(R.ps[0])}${R.good ? `${timbrata(R.vinta ? (cinSq() ? `${N(cinLato(R.ps[0]))} vince la gara!` : 'Vince la gara!') : 'Valido!')}${mid(tx(R).t, 'mu')}` : `${timbrata('Non valido', 0)}${mid('Mini penitenza', 'mu')}${card(TESTI.penitenze[R.m].t, '', 'l')}${row(btn('miniN', 'Cambia penitenza', 'sm'), cinRifa(R) && !tel(R.ps[0]) ? btn('cinqueR', 'Non siete d’accordo? Si vota', 'sm') : '')}`}${R.poi ? row(btn('cinqueP', `Ci prova ${N(R.poi)}`, 'pri'), btn('next', 'Un’altra frase'), ripTasto()) : again()}`;
  },
  tel: (R, id) => {
    const [a, b] = R.ps;
    if (R.s === 'pari') return pariTel(R);
    if (id === b) {
      if (R.s === 0) return pronto(R, 'step', 1, 'Leggi la frase tu', `Risponde ${name(a)}.`, 'Mostra la frase');
      if (R.s === 1)
        return segreta(
          R,
          id,
          'Leggi ad alta voce',
          tx(R).t,
          `Poi premi OK: partono i ${aParole(tempoDi('cinque'))} di ${name(a)}.`,
          [
            ['timer', tempoDi('cinque'), 'OK, via!', 'pri'],
            ['hint', '', 'Un’altra', ''],
          ],
          tx(R).es,
        );
      // chi dà l’ok da solo non deve aspettare la fine del tempo
      if (R.s === 2 && okDi('cinque') === 'legge')
        return {
          v: 'parola',
          k: `cg${R.id}.${a}.2`,
          t: `${name(a)} risponde`,
          w: tx(R).t,
          s: 'Tocca solo se le ha dette tutte e tre.',
          b: [['cinque', 1, 'Tre su tre', 'ok grande']],
          calmo: 1,
          lib: 1,
        };
    }
    if (R.s === 3 && !R.b && R.giu?.includes(id))
      return {
        v: 'parola',
        k: `cg${R.id}.${a}.3`,
        t: 'Tempo!',
        w: `${name(a)} ce l’ha fatta?`,
        s: tx(R).t,
        b: [
          ['cinque', 1, 'Valido', 'ok'],
          ['cinque', 0, 'Non valido', 'pri'],
        ],
        lib: R.giu.length > 1 ? 1 : undefined,
      };
    if (id !== a) return null;
    if (R.s < 2)
      return attendi('Rispondi tu', `Tre cose in ${aParole(tempoDi('cinque'))}, appena ${name(b)} finisce di leggere.`);
    if (R.s === 2) return { v: 'parola', k: `cq${R.id}.${a}`, t: 'Tre cose, adesso!', w: tx(R).t };
    if (R.s === 3)
      return R.b
        ? attendi('Tempo!', 'Gli altri votano se vale.')
        : R.giu?.length
          ? attendi('Tempo!', `${R.giu.length > 1 ? 'Decidono' : 'Decide'} ${names(R.giu)}.`)
          : null;
    if (cinRifa(R))
      return {
        v: 'parola',
        k: `cc${R.id}.${a}`,
        t: 'Non valido',
        w: 'Mini penitenza',
        s: TESTI.penitenze[R.m].t,
        b: [['cinqueR', '', 'Non è giusto: si vota', '']],
        calmo: 1,
        lib: 1,
      };
    return R.good
      ? attendi(R.vinta ? 'Hai vinto la gara!' : 'Valido!', 'Un punto per te.')
      : attendi('Mini penitenza', TESTI.penitenze[R.m].t);
  },
  chiuso: (R, b) => {
    const c = conta(b);
    if (!c.si && !c.no) return; // nessun voto: si tocca «Valido» o «Non valido»
    if (c.si !== c.no) return ACT.cinque((c.si || 0) > (c.no || 0) ? 1 : 0);
    pariApri(R, {
      fra: ['si', 'no'],
      nomi: { si: 'Valido', no: 'Non valido' },
      poi: 'cinPari',
      chi: `Le risposte di ${name(R.ps[0])} valgono?`,
    });
  },
  end: R => {
    R.s = 3;
    buzz();
    const come = okDi('cinque'),
      a = R.ps[0];
    if (come === 'tutti') return cinVota(R, cinContro(a));
    // chi risponde non giudica mai se stesso, e se si può neanche un compagno
    const guide = S.guide.filter(i => i !== a && attivo(P(i))),
      contro = guide.filter(i => cinContro(a).some(p => p.id === i)),
      L = come === 'legge' ? [R.ps[1]] : contro.length ? contro : guide;
    R.giu = L.length ? L : [R.ps[1]];
    R.solo = 1;
  },
};
// a squadre la gara è tra squadre: punti insieme, legge e giudica un avversario
const cinSq = () => pronte().length > 1 && here().every(p => p.team),
  cinLato = id => (cinSq() && P(id)?.team) || id,
  cinContro = a => {
    const L = others(a).filter(p => !cinSq() || p.team !== P(a).team);
    return L.length ? L : others(a);
  };
const cinVota = (R, L) => {
  const who = conTel(L);
  if (who.length)
    apriVoto(R, {
      t: `Le risposte di ${name(R.ps[0])} valgono?`,
      s: tx(R).t,
      who,
      barre: 1,
      o: [
        ['si', 'Valido'],
        ['no', 'Non valido'],
      ],
    });
};
// ha detto no una persona sola: chi ha risposto può chiedere, una volta, il voto di tutti
const cinRifa = R => R.s === 4 && !R.good && R.solo && !R.rif && here().length > 2;

/* azioni dei pulsanti */
Object.assign(ACT, {
  cinque: v => {
    const R = S.R,
      a = R.ps[0];
    // il primo che tocca chiude: gli altri tocchi arrivati insieme non contano. Prima del suono si può solo dire che vale
    if (R.g !== 'cinque' || !(R.s === 3 || (R.s === 2 && +v))) return;
    basta(R);
    if (R.s === 2) R.solo = 1;
    R.b = null;
    ripensabile({ ...R, s: 3 });
    R.good = +v;
    R.s = 4;
    if (+v) {
      give([a], 1);
      const l = cinLato(a);
      S.gara[l] = (S.gara[l] || 0) + 1;
      if (S.gara[l] >= S.meta) {
        R.vinta = 1;
        S.gara = {};
        vittoria();
      }
    } else {
      R.m = TESTI.penitenze.indexOf(unoDi(TESTI.penitenze));
      // la stessa frase a un altro, al massimo in tre: poi se ne prende una nuova
      R.gia = [...(R.gia || []), a];
      const L = here().filter(p => p.id !== R.ps[1] && !R.gia.includes(p.id)),
        contro = L.filter(p => cinContro(a).includes(p)); // a squadre prima gli avversari
      R.poi = S.cinP && R.gia.length < 3 && L.length ? fair('cinque', contro.length ? contro : L) : null;
    }
  },
  cinPari: ([v]) => {
    S.R.s = 3;
    ACT.cinque(v === 'si' ? 1 : 0);
  },
  cinqueR: () => {
    const R = S.R;
    if (!cinRifa(R)) return;
    // votano tutti, compagni compresi, tranne chi ha appena deciso
    const L = others(R.ps[0]),
      w = L.filter(p => !R.giu?.includes(p.id));
    Object.assign(R, { rif: 1, s: 3, giu: null, poi: null, m: null });
    R.gia.pop();
    cinVota(R, w.length ? w : L);
  },
  cinS: v => {
    S.cinP = +v;
  },
  cinqueP: () => {
    const R = S.R;
    if (R.s !== 4 || !R.poi) return;
    R.ps[0] = R.poi;
    R.poi = R.b = R.good = R.giu = R.solo = R.rif = null;
    // se chi legge è un compagno di chi prova adesso, legge un altro
    if (cinSq() && P(R.ps[1])?.team === P(R.ps[0]).team) R.ps[1] = fair('cinqueL', cinContro(R.ps[0]));
    R.s = 1;
  },
  miniN: () => {
    const R = S.R;
    R.m = TESTI.penitenze.indexOf(unoDi(TESTI.penitenze.filter((_, i) => i !== R.m)));
  },
});
