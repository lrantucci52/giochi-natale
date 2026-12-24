// Gioco: L’impostore. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/impostore.js.
G.impostore = {
  n: 'L’impostore',
  sub: 'Uno non sa la parola',
  ic: 'hat-glasses',
  c: '#6b6b75',
  tv: 'Dite una parola a testa. Qualcuno sta bluffando: scopritelo.',
  min: 4,
  tempi: { s: 'Per discutere prima del voto', L: [60, 120, 180], base: 120 },
  how: [
    'Ognuno vede in segreto la stessa parola sul telefono. Tranne l’impostore, che scopre solo di esserlo.',
    'A turno ognuno dice una sola parola collegata: due giri, uno solo se siete più di 8.',
    'Discutete per {tempo}, poi si vota.',
    'Con «Infiltrato» nessuno sa di bluffare: quasi tutti hanno la stessa parola, qualcuno ne ha una simile, come panettone e pandoro.',
    '1 punto a chi ha votato un impostore, 2 a ogni impostore non scoperto, 1 all’impostore scoperto che indovina la parola.',
  ],
  init: R => {
    R.ps = mix(here()).map(p => p.id);
    R.i = deal('impostore');
    R.reg = { ...S.imp }; // le regole scelte prima di iniziare, valgono per tutta la partita
    const max = impMax(R.ps.length);
    R.imp = mix(R.ps).slice(0, R.reg.n < 0 && max > 1 ? 1 + rnd(max) : impQuanti(R.ps.length));
    R.boh = R.reg.n < 0 && max > 1; // quanti sono si scopre solo alla fine
    R.vis = {};
    R.first = R.ps.find(i => !R.imp.includes(i));
  },
  opz: () => {
    const n = here().length,
      max = impMax(n);
    return [
      [
        'Come si gioca',
        S.imp.inf
          ? 'L’infiltrato riceve una parola simile alla vostra, e non sa di essere lui'
          : 'L’impostore sa di esserlo e deve bluffare',
        seg(
          'impM',
          [
            [0, 'Impostore'],
            [1, 'Infiltrato'],
          ],
          S.imp.inf ? 1 : 0,
        ),
      ],
      ...(S.imp.inf
        ? []
        : [
            [
              'L’impostore sa la categoria',
              S.imp.cat ? 'Per esempio: «Cose che si mangiano»' : 'Parte senza sapere di che cosa si parla',
              sw('impO', S.imp.cat, 'L’impostore sa la categoria', 'cat'),
            ],
            [
              'L’impostore ha un aiuto',
              S.imp.aiuto ? 'Una parola che c’entra: per «gelato», «estate»' : 'Deve capire tutto dagli altri',
              sw('impO', S.imp.aiuto, 'L’impostore ha un aiuto', 'aiuto'),
            ],
          ]),
      ...(max > 1
        ? [
            [
              S.imp.inf ? 'Quanti infiltrati' : 'Quanti impostori',
              S.imp.n < 0
                ? 'Il numero lo decide il caso e lo scoprite alla fine'
                : 'Se sono più di uno, non si conoscono tra loro',
              seg(
                'impN',
                [...Array.from({ length: max }, (_, i) => [i + 1, i + 1]), [-1, 'A sorpresa']],
                S.imp.n < 0 ? -1 : impQuanti(n),
              ),
            ],
          ]
        : []),
    ];
  },
  segreto: (R, id) => {
    const x = tx(R),
      imp = R.imp.includes(id);
    // l'infiltrato vede una carta identica a quella degli altri, con un'altra parola
    if (R.reg.inf)
      return { l: 'La parola è', w: imp ? x.s : x.t, d: 'Forse è diversa da quella degli altri. Non dirla.', i: IMP_REGOLA_INF };
    return {
      ...(imp
        ? {
            l:
              [R.reg.cat && `Categoria: ${x.c}`, R.reg.aiuto && x.a && `Aiuto: ${x.a}`].filter(Boolean).join('\n') ||
              'Non sai niente',
            w: 'Sei l’impostore',
            d: 'Non conosci la parola: ascolta gli altri e fai finta di niente.',
          }
        : { l: 'La parola è', w: x.t, d: 'Non dirla: fai capire che la sai.' }),
      // la «i» c'è per tutti ed è identica da fuori: se la parola non ha bisogno di spiegazioni dice come si gioca
      i: !imp && x.es ? x.es[0] : IMP_REGOLA,
    };
  },
  view: R => {
    const L = R.ps.map(P).filter(Boolean),
      two = R.imp.length > 1,
      uno = R.reg.inf ? 'l’infiltrato' : 'l’impostore';
    return R.s === 0
      ? guarda(R, 'impS')
      : R.s === 1
        ? `${mid('Una parola a testa. Comincia', 'mu')}${big(N(R.first))}${mid(`Poi si va in senso orario, ${R.ps.length > 8 ? 'un giro solo' : 'per due giri'}.${R.boh ? ` ${R.reg.inf ? 'Quanti infiltrati ci sono' : 'Quanti impostori ci sono'}, lo scoprite alla fine.` : two ? ` ${R.reg.inf ? 'Gli infiltrati' : 'Gli impostori'} sono ${R.imp.length}.` : ''}`)}${btn('timer', `Giri finiti: ${aParole(tempoDi('impostore'))} per discutere`, 'pri', tempoDi('impostore'))}`
        : R.s === 1.5
          ? `${mid(`Chi è ${uno}?`)}${time()}${row(btn('impA', 'Si vota', 'pri'), pausa())}`
          : R.s === 2
            ? R.b
              ? `${big(R.ri ? 'Parità: si rivota' : `Chi è ${uno}?`, 'l')}${votoView(R)}`
              : `${big('Al tre, indicate!')}${mid('Tocca il più votato. In caso di parità rivotate.')}${pick(L, 'impV')}`
            : R.s === 3
              ? `${big(N(R.top))}${mid(R.reg.inf ? 'era un infiltrato! Un tentativo per indovinare la parola degli altri.' : 'era un impostore! Un tentativo per indovinare la parola.')}${row(btn('impW', 'L’ha indovinata', 'pri', 1), btn('impW', 'Sbagliata', '', 0))}`
              : `${mid(`${R.top == null ? 'Ancora parità, nessuno scoperto.' : R.imp.includes(R.top) ? 'Scoperto!' : N(R.top) + ' non c’entrava.'} ${two ? (R.reg.inf ? 'Gli infiltrati erano' : 'Gli impostori erano') : R.reg.inf ? 'L’infiltrato era' : 'L’impostore era'} <b>${NN(R.imp)}</b>. La parola era`)}${card(tx(R).t)}${R.reg.inf ? mid(`${two ? 'Gli infiltrati avevano' : 'L’infiltrato aveva'} <b>${esc(tx(R).s)}</b>`) : ''}${R.s === 4 ? `${mid(`Chi aveva votato ${two ? 'uno di loro' : N(R.imp[0])}?`)}${pick(L.filter(p => two || p.id !== R.imp[0]))}${btn('impP', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}` : again()}`;
  },
  tel: (R, id) =>
    R.s !== 0 && !R.ps.includes(id)
      ? null
      : R.s === 0
        ? segretoTel(R, id, 'imp', 'La tua parola')
        : R.s < 3
          ? {
              v: 'attesa',
              t: R.reg.inf ? 'L’infiltrato' : 'L’impostore',
              s: R.s === 1 ? 'Quando tocca a te, di’ una sola parola collegata.' : 'Discutete: chi sta bluffando?',
            }
          : null,
  ruolo: (R, id) => (R.s > 0 && R.s < 3 && R.ps.includes(id) ? { b: 'la mia parola', ...G.impostore.segreto(R, id) } : null),
  voto: (R, id, k) => {
    if (R.s === 0) segretoVoto(R, id, k, 'imp');
  },
  chiuso: (R, b) => {
    const t = primi(conta(b));
    if (t.length !== 1 && !R.ri && t.length) {
      R.ri = 1;
      ACT.impA();
      return;
    }
    R.vt = b.v;
    ACT.impV(t.length === 1 ? t[0] : null);
  },
  end: () => {
    buzz();
    ACT.impA();
  },
};
const IMP_REGOLA =
  'A turno ognuno dice una sola parola collegata a quella segreta. Chi non la conosce bluffa. Alla fine si vota chi è l’impostore.';
const IMP_REGOLA_INF =
  'Quasi tutti hanno la stessa parola, qualcuno ne ha una simile e non lo sa: per esempio panettone e pandoro. Ognuno dice una sola parola collegata alla sua, poi si vota chi ha quella diversa.';
// quanti impostori: li sceglie chi prepara la partita, se no 1 fino a 8 persone, 2 fino a 15, poi 3
const impMax = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 3))),
  impQuanti = n => Math.min(impMax(n), (S.imp.n > 0 && S.imp.n) || (n > 15 ? 3 : n > 8 ? 2 : 1));
const impFine = R => {
  if (!R.vt) return;
  R.sel = Object.keys(R.vt).filter(i => R.imp.includes(R.vt[i]));
  ACT.impP();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  impO: v => (S.imp[v] = !S.imp[v]),
  impM: v => {
    S.imp.inf = +v;
  },
  impN: v => {
    S.imp.n = +v;
  },
  impS: () => {
    S.R.s = 1;
  },
  impA: () => {
    const R = S.R;
    basta(R);
    R.s = 2;
    const w = R.ps.map(P).filter(p => p && !p.off);
    if (conTel(w).length)
      apriVoto(R, {
        t: R.ri ? 'Parità, si rivota' : R.reg.inf ? 'Chi è l’infiltrato?' : 'Chi è l’impostore?',
        who: w,
        nomi: 1,
        noself: 1,
        o: gente(w),
      });
  },
  impV: v => {
    const R = S.R;
    R.top = v;
    R.s = v && R.imp.includes(v) ? 3 : 4;
    if (R.s === 4) impFine(R);
  },
  impW: v => {
    S.R.w = +v;
    S.R.s = 4;
    impFine(S.R);
  },
  impP: () => {
    const R = S.R,
      d = {};
    R.sel.forEach(i => (d[i] = 1));
    R.imp.forEach(i => {
      if (i !== R.top) d[i] = (d[i] || 0) + 2;
      else if (R.w) d[i] = (d[i] || 0) + 1;
    });
    award(Object.entries(d));
    R.s = 5;
  },
});
