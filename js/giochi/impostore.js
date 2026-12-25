// Gioco: L’impostore. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/impostore.js.
// Se gli impostori sono più di uno si vota più volte (S.imp.voti): 'uno' una volta per impostore, 'fine' finché sono tutti fuori o restano
// tanti quanti gli altri. R.fuori chi è stato votato, R.nv quanti voti fatti, R.pv i punti presi votando giusto, R.poi com'è andato l'ultimo.
// le categorie dei testi sono tante e strette: qui si scelgono a gruppi
const TEMI_IMPOSTORE = [
  ['Cibo e bevande', 'Cibo', 'Bevande'],
  ['Luoghi', 'Luogo'],
  ['Persone', 'Mestiere', 'Personaggio'],
  ['Animali', 'Animale'],
  ['Oggetti e tecnologia', 'Oggetto', 'Tecnologia e vita online'],
  ['Situazioni ed eventi', 'Situazioni', 'Evento', 'Attività'],
  ['Corpo, idee e fenomeni', 'Corpo e sensazioni', 'Concetti', 'Fenomeni'],
];
TESTI.impostore.forEach(x => (x.k = TEMI_IMPOSTORE.findIndex(c => c.includes(x.c, 1))));
G.impostore = {
  categorie: { nomi: TEMI_IMPOSTORE.map(x => x[0]), nota: '. Le sa anche l’impostore' },
  n: 'L’impostore',
  parola: 'ruolo',
  sub: 'Uno non sa la parola',
  ic: 'hat-glasses',
  c: '#6b6b75',
  tv: 'Dite una parola a testa. Qualcuno sta bluffando: scopritelo.',
  min: 4,
  tempi: { s: 'Per discutere prima del voto', L: [60, 120, 180], base: 120 },
  how: [
    'Ognuno vede in segreto la stessa parola sul telefono. Tranne l’impostore, che scopre solo di esserlo.',
    'A turno ognuno dice una sola parola collegata: di solito due giri, uno solo se siete più di 8.',
    'Non si ripete una parola già detta. Poi discutete per {tempo} e si vota.',
    'Se gli impostori sono più di uno si va avanti: chi è fuori non parla e non vota, gli altri dicono un’altra parola e rivotano.',
    'Con «Infiltrato» nessuno sa di bluffare: quasi tutti hanno la stessa parola, qualcuno ne ha una simile, come panettone e pandoro.',
    '1 punto a chi ha votato un impostore, 2 a ogni impostore non scoperto, 1 all’impostore scoperto che indovina la parola: se volete, in quel caso vince lui.',
  ],
  init: R => {
    R.ps = mix(here()).map(p => p.id);
    R.i = deal('impostore');
    R.reg = { ...S.imp }; // le regole scelte prima di iniziare, valgono per tutta la partita
    const max = impMax(R.ps.length);
    // in prova con le persone d'esempio lo fa sempre uno di quelli veri: se no sui telefoni non si vede mai
    R.imp = [...mix(R.ps.filter(i => !P(i).f)), ...mix(R.ps.filter(i => P(i).f))].slice(
      0,
      R.reg.n < 0 && max > 1 ? 1 + rnd(max) : impQuanti(R.ps.length),
    );
    R.boh = R.reg.n < 0 && max > 1; // quanti sono si scopre solo alla fine
    Object.assign(R, { fuori: [], nv: 0, pv: {}, poi: '' });
    R.vis = {};
    R.first = R.ps[rnd(R.ps.length)]; // chiunque: se fosse sempre un innocente, la TV ne svelerebbe uno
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
            ...(S.imp.n < 0 || impQuanti(n) > 1
              ? [
                  [
                    'Quante votazioni',
                    S.imp.voti === 'fine'
                      ? 'Finché li trovate tutti, o restano tanti quanti gli altri: allora vincono loro'
                      : 'Tante quanti sono gli impostori: due impostori, due voti',
                    seg(
                      'impQ',
                      [
                        ['fine', 'Finché serve'],
                        ['uno', 'Una per impostore'],
                      ],
                      S.imp.voti,
                    ),
                  ],
                ]
              : []),
          ]
        : []),
      [
        'Giri di parole',
        'Quante parole dice ognuno prima di discutere',
        seg(
          'impG',
          [1, 2, 3].map(x => [x, x]),
          impGiri(S.imp, n),
        ),
      ],
      [
        'Se scoperto indovina la parola',
        S.imp.vince ? 'Vince da solo: 3 punti a lui, niente a chi l’ha scoperto' : '1 punto a lui, e 1 a chi l’aveva votato',
        seg(
          'impL',
          [
            [0, '1 punto'],
            [1, 'Vince lui'],
          ],
          S.imp.vince ? 1 : 0,
        ),
      ],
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
        : { l: 'Non sei l’impostore. La parola è', w: x.t, d: 'Non dirla: fai capire che la sai.' }),
      // la «i» c'è per tutti ed è identica da fuori: se la parola non ha bisogno di spiegazioni dice come si gioca
      i: !imp && x.es ? x.es[0] : IMP_REGOLA,
    };
  },
  view: R => {
    const L = R.ps.map(P).filter(Boolean),
      two = R.imp.length > 1,
      uno = two ? (R.reg.inf ? 'un infiltrato' : 'un impostore') : R.reg.inf ? 'l’infiltrato' : 'l’impostore',
      dentro = impVivi(R).map(P);
    return R.s === 0
      ? guarda(R, 'impS')
      : R.s === 1
        ? `${R.nv ? `${big(R.poi, 'l')}${R.fuori.length ? `<div class="row">${mid('Fuori:', 'mu')}${R.fuori.map(i => tag(i)).join('')}</div>` : ''}${mid('Non è finita. Un’altra parola a testa, nuova. Comincia', 'mu')}` : mid('Una parola a testa. Comincia', 'mu')}${big(N(R.first))}${mid(`Poi si va in senso orario, ${R.nv ? 'un giro solo' : ['', 'un giro solo', 'per due giri', 'per tre giri'][impGiri(R.reg, R.ps.length)]}.${R.boh ? ` ${R.reg.inf ? 'Quanti infiltrati ci sono' : 'Quanti impostori ci sono'}, lo scoprite alla fine.` : two ? ` ${R.reg.inf ? 'Gli infiltrati' : 'Gli impostori'} sono ${R.imp.length}${R.fuori.some(i => R.imp.includes(i)) ? `, ne ${impResta(R).length === 1 ? 'resta uno' : `restano ${impResta(R).length}`}` : ''}.` : ''}`)}${btn('timer', `Giri finiti: ${aParole(tempoDi('impostore'))} per discutere`, 'pri', tempoDi('impostore'))}`
        : R.s === 1.5
          ? `${mid(`Chi è ${uno}?`)}${time()}${row(btn('impA', 'Si vota', 'pri'))}`
          : R.s === 2
            ? R.b
              ? `${big(R.ri ? 'Parità: si rivota' : `Chi è ${uno}?`, 'l')}${votoView(R)}`
              : `${big('Al tre, indicate!')}${mid('Tocca il più votato. In caso di parità rivotate.')}${pick(dentro, 'impV')}`
            : R.s === 'voti'
              ? `${big(R.poi, 'l')}${mid(`Chi aveva votato ${N(R.top)}?`)}${pick(L.filter(p => p.id !== R.top && (!R.fuori.includes(p.id) || p.id === R.top)))}${btn('impC', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`
              : R.s === 3
                ? `${big(`Era davvero ${N(R.top)}!`)}<div class="mano">${av(R.top)}</div>${mid(`Adesso <b>${N(R.top)}</b> ha un tentativo per indovinare la parola${R.reg.inf ? ' degli altri' : ''}, ad alta voce.`)}${row(btn('impW', 'L’ha indovinata', 'pri', 1), btn('impW', 'Sbagliata', '', 0))}`
                : `${big(impEsito(R), 'l')}${mid(two ? (R.reg.inf ? 'Gli infiltrati erano' : 'Gli impostori erano') : R.reg.inf ? 'L’infiltrato era' : 'L’impostore era')}<div class="row">${arrivano(R.imp)}</div>${card(tx(R).t, mid(R.w == null || (two && !R.w) ? 'era la parola' : R.w ? 'era la parola, e l’ha indovinata' : 'era la parola, e non l’ha indovinata', 'mu'), 'l')}${R.reg.inf ? mid(`${two ? 'Gli infiltrati avevano' : 'L’infiltrato aveva'} <b>${esc(tx(R).s)}</b>`) : ''}${R.s === 4 ? `${mid(`Chi aveva votato ${two ? 'uno di loro' : N(R.imp[0])}?`)}${pick(L.filter(p => (two || p.id !== R.imp[0]) && (!R.fuori.includes(p.id) || p.id === R.top)))}${btn('impP', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}` : again()}`;
  },
  tel: (R, id) =>
    R.s !== 0 && !R.ps.includes(id)
      ? null
      : R.s === 0
        ? segretoTel(R, id, 'imp', 'La tua parola')
        : R.fuori.includes(id) && (R.s < 3 || R.s === 'voti')
          ? { v: 'attesa', t: 'Sei fuori', s: 'Non parli e non voti più. Fai finta di niente e guarda come va a finire.' }
          : R.s < 3 || R.s === 'voti'
            ? {
                v: 'attesa',
                t: R.reg.inf ? 'L’infiltrato' : 'L’impostore',
                s: R.s === 1 ? 'Quando tocca a te, di’ una sola parola collegata.' : 'Discutete: chi sta bluffando?',
              }
            : R.s === 'svela'
              ? { v: 'attesa', t: 'Guarda la TV', s: 'Era davvero l’impostore?' }
              : R.s === 3 && id === impGiudice(R)
                ? {
                    v: 'parola',
                    k: 'iw' + R.id,
                    t: `${name(R.top)} prova a dire la parola. Era`,
                    w: tx(R).t,
                    s: 'L’ha indovinata?',
                    b: [
                      ['impW', 1, 'Sì', 'ok'],
                      ['impW', 0, 'No', 'pri'],
                    ],
                  }
                : impTel(R, id),
  ruolo: (R, id) =>
    R.s > 0 && R.s < 3 && R.ps.includes(id) && !R.fuori.includes(id)
      ? { b: 'la mia parola', ...G.impostore.segreto(R, id) }
      : null,
  voto: (R, id, k) => {
    if (R.s === 0) segretoVoto(R, id, k, 'imp');
  },
  svela: R =>
    suspense(
      R.top
        ? `${N(R.top)} era ${R.reg.inf ? 'un infiltrato' : R.imp.length > 1 || R.boh ? 'un impostore' : 'l’impostore'}?`
        : 'Ancora parità',
    ),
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
// chi è ancora in gioco, e quanti impostori restano
const impVivi = R => R.ps.filter(i => !R.fuori.includes(i) && P(i) && !P(i).off),
  impResta = R => impVivi(R).filter(i => R.imp.includes(i));
const impFinita = R => {
  const n = impResta(R).length;
  return (
    !!R.w || !n || n >= impVivi(R).length - n || ((R.reg.voti !== 'fine' || (R.imp.length < 2 && !R.boh)) && R.nv >= R.imp.length)
  );
};
// dopo un voto: si contano i punti di chi ha votato giusto, poi si finisce o si va avanti con un'altra parola
const impDopo = R => {
  R.nv++;
  if (R.top) R.fuori.push(R.top);
  const visti = !!R.vt,
    fine = impFinita(R),
    preso = R.top && R.imp.includes(R.top);
  R.poi =
    R.top == null
      ? 'Ancora parità: nessuno è fuori'
      : preso
        ? `Scoperto! ${N(R.top)} è fuori`
        : `${N(R.top)} non c’entrava niente, ed è fuori`;
  for (const i in R.vt || {}) if (R.imp.includes(R.vt[i])) R.pv[i] = (R.pv[i] || 0) + 1;
  R.vt = null;
  R.sel = [];
  if (fine) {
    R.s = 4;
    if (visti) ACT.impP();
    return;
  }
  if (!visti && preso) R.s = 'voti';
  else impAncora(R);
};
const impAncora = R => {
  const L = impVivi(R);
  Object.assign(R, { s: 1, ri: 0, first: L[rnd(L.length)], sel: [] });
};
const impEsito = R =>
  R.imp.length > 1
    ? !impResta(R).length
      ? 'Trovati tutti!'
      : R.fuori.some(i => R.imp.includes(i))
        ? `Ne ${impResta(R).length === 1 ? 'mancava uno' : `mancavano ${impResta(R).length}`}`
        : 'Vi hanno fregati'
    : R.top == null
      ? 'Parità: nessuno scoperto'
      : R.imp.includes(R.top)
        ? `Scoperto! Era davvero ${N(R.top)}`
        : `${N(R.top)} non c’entrava niente`;
// chi dice se la parola è giusta: uno che la sa e ha il telefono, mai chi è stato scoperto
const impGiudice = R => R.ps.find(i => !R.imp.includes(i) && attivo(P(i)));
// alla fine ognuno legge anche sul suo telefono com'è andata a lui
const impTel = (R, id) => {
  const io = R.imp.includes(id),
    piu = R.imp.length > 1,
    chi = piu ? (R.reg.inf ? 'un infiltrato' : 'un impostore') : R.reg.inf ? 'l’infiltrato' : 'l’impostore';
  if (R.s === 3)
    return id === R.top
      ? { v: 'attesa', t: 'Ti hanno scoperto!', s: 'Hai un tentativo: di’ la parola ad alta voce.' }
      : {
          v: 'attesa',
          t: `Era davvero ${name(R.top)}!`,
          s: io ? `Anche tu eri ${chi}, e non ti hanno scoperto.` : 'Ora prova a indovinare la parola.',
        };
  return io
    ? {
        v: 'attesa',
        t: R.fuori.includes(id) ? 'Ti hanno scoperto' : 'Non ti hanno scoperto!',
        s: `Eri ${chi}. La parola era: ${tx(R).t}`,
      }
    : { v: 'attesa', t: `Non eri ${chi}`, s: `${piu ? 'Erano' : 'Era'} ${names(R.imp)}. La parola era: ${tx(R).t}` };
};
const IMP_REGOLA =
  'A turno ognuno dice una sola parola collegata a quella segreta. Chi non la conosce bluffa. Alla fine si vota chi è l’impostore.';
const IMP_REGOLA_INF =
  'Quasi tutti hanno la stessa parola, qualcuno ne ha una simile e non lo sa: per esempio panettone e pandoro. Ognuno dice una sola parola collegata alla sua, poi si vota chi ha quella diversa.';
// quanti impostori: li sceglie chi prepara la partita, se no 1 fino a 8 persone, 2 fino a 15, poi 3
const impMax = n => Math.max(1, Math.min(4, Math.floor((n - 1) / 3))),
  impGiri = (r, n) => r.g || (n > 8 ? 1 : 2), // se non si è scelto: due giri, uno solo in tanti
  impQuanti = n => Math.min(impMax(n), (S.imp.n > 0 && S.imp.n) || (n > 15 ? 3 : n > 8 ? 2 : 1));

/* azioni dei pulsanti */
Object.assign(ACT, {
  impO: v => (S.imp[v] = !S.imp[v]),
  impM: v => {
    S.imp.inf = +v;
  },
  impN: v => {
    S.imp.n = +v;
  },
  impG: v => {
    S.imp.g = +v;
  },
  impL: v => {
    S.imp.vince = +v;
  },
  impQ: v => {
    S.imp.voti = v;
  },
  // senza telefoni: chi aveva votato quello appena scoperto
  impC: () => {
    const R = S.R;
    if (R.s !== 'voti') return;
    R.sel.forEach(i => (R.pv[i] = (R.pv[i] || 0) + 1));
    impAncora(R);
  },
  impS: () => {
    S.R.s = 1;
  },
  impA: () => {
    const R = S.R;
    basta(R);
    R.s = 2;
    const w = impVivi(R).map(P);
    if (conTel(w).length)
      apriVoto(R, {
        t: R.ri
          ? 'Parità, si rivota'
          : R.imp.length > 1
            ? R.reg.inf
              ? 'Chi è un infiltrato?'
              : 'Chi è un impostore?'
            : R.reg.inf
              ? 'Chi è l’infiltrato?'
              : 'Chi è l’impostore?',
        who: w,
        nomi: 1,
        noself: 1,
        o: gente(w),
      });
  },
  impV: v => {
    const R = S.R;
    R.top = v;
    svela(R, 'impE', 1.8);
  },
  impE: () => {
    const R = S.R;
    if (R.top && R.imp.includes(R.top)) R.s = 3;
    else impDopo(R);
  },
  impW: v => {
    if (S.R.s !== 3) return;
    S.R.w = +v;
    impDopo(S.R);
  },
  impP: () => {
    const R = S.R,
      d = { ...R.pv };
    R.sel.forEach(i => (d[i] = (d[i] || 0) + 1));
    R.imp.forEach(i => {
      if (!R.fuori.includes(i)) d[i] = (d[i] || 0) + 2;
      else if (R.w && i === R.top) d[i] = (d[i] || 0) + 1;
    });
    // «Vince lui»: chi si salva indovinando la parola prende tutto
    if (R.w && R.reg.vince) for (const i in d) d[i] = i === R.top ? 3 : 0;
    award(Object.entries(d).filter(x => x[1]));
    R.s = 5;
  },
});
