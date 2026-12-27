// Gioco: L’impostore. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/impostore.js.
// COME VA: si guarda la parola (R.s 0) → chi vuole sceglie il posto ('ordine') → giro di parole (1) → si discute (1.5) → si vota (2) →
// se c'è parità ballottaggio (R.ri), poi accordo o moneta ('pari', js/tv/pari.js) → si scopre chi era ('svela', 'era') → l'impostore
// scoperto prova a dire la parola (3) → se non è finita ('fuori') un'altra parola o si rivota subito → fine (5).
// LE SCELTE (R.reg, copia di S.imp): par le parole 'voce' | 'turno' scritte a turno | 'insieme' scritte tutti insieme; ord 'caso' | 'posto';
// g parole a testa nel primo giro (dopo sempre una); voto 'uno' alla volta | 'tutti' insieme, tanti nomi quanti sono gli impostori rimasti;
// fine 'avanti' finché sono tutti fuori o restano tanti quanti gli altri | 'secco' al primo sbaglio vincono loro; ind 1 se scoperto può indovinare.
// IL GIRO: R.ord chi parla, in ordine; R.t a chi tocca; R.c quale parola del giro; R.giro quale giro. R.par[id] = { 'giro.c': parola scritta }.
// R.pag la pagina aperta con i tre puntini: 'ord' cambiare l'ordine, 'par' le parole, 'id|giro.c' quella che si sta scrivendo.
// R.fuori chi è uscito, R.coda chi sta per essere scoperto, R.esi com'è andato l'ultimo, R.pv chi ha votato bene, R.v chi ha vinto e R.per perché.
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
    'La TV mostra l’ordine: quando tocca a te di’ una sola parola collegata. Poi discutete per {tempo} e votate.',
    'Chi è più votato è fuori, e si scopre chi era. Se era un impostore, può ancora vincere indovinando la parola.',
    'Se non è finita, chi è fuori non parla e non vota: gli altri dicono un’altra parola, o rivotano subito.',
    'In parità si va al ballottaggio. Se siete ancora pari vi mettete d’accordo, oppure decide la moneta.',
    'Con «Infiltrato» nessuno sa di bluffare: quasi tutti hanno la stessa parola, qualcuno ne ha una simile, come panettone e pandoro.',
    'Se trovate tutti gli impostori, 1 punto a ognuno di voi e 1 in più a chi ne ha votato almeno uno. Se vincono loro, 3 punti a chi non è stato scoperto o ha indovinato la parola.',
  ],
  init: R => {
    R.ps = mix(here()).map(p => p.id);
    R.i = deal('impostore');
    R.reg = { ...S.imp }; // le regole scelte prima di iniziare, valgono per tutta la partita
    if (R.reg.par === 'insieme' && !anyTel()) R.reg.par = 'voce'; // nessuno può scrivere di nascosto
    const max = impMax(R.ps.length);
    // in prova con le persone d'esempio lo fa sempre uno di quelli veri: se no sui telefoni non si vede mai
    R.imp = [...mix(R.ps.filter(i => !P(i).f)), ...mix(R.ps.filter(i => P(i).f))].slice(
      0,
      R.reg.n < 0 && max > 1 ? 1 + rnd(max) : impQuanti(R.ps.length),
    );
    R.boh = R.reg.n < 0 && max > 1; // quanti sono si scopre solo alla fine
    Object.assign(R, { fuori: [], via: [], coda: [], pv: {}, par: {}, no: {}, giro: 0, c: 0, t: 0, esi: '', pag: '' });
    R.vis = {};
    // l'ordine è a caso, impostore compreso: se fosse sempre un innocente a cominciare, la TV ne svelerebbe uno.
    // Chi sceglie il posto ritrova quello della partita prima
    const prima = R.reg.ord === 'posto' ? (S.imp.L || []).filter(i => R.ps.includes(i)) : [];
    R.ord = [...prima, ...R.ps.filter(i => !prima.includes(i))];
    R.first = R.ord[0];
  },
  opz: () => {
    const n = here().length,
      max = impMax(n),
      piu = S.imp.n < 0 || impQuanti(n) > 1;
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
      [
        'Le parole',
        {
          voce: 'Si dicono a turno. Chi vuole la scrive anche, così resta sulla TV',
          turno: 'Ognuno la scrive quando tocca a lui, e appare sulla TV',
          insieme: 'Le scrivete tutti insieme, e appaiono in un colpo solo',
        }[S.imp.par],
        seg(
          'impR',
          [['voce', 'A voce'], ['turno', 'Scritte a turno'], ...(anyTel() ? [['insieme', 'Scritte insieme']] : [])],
          S.imp.par === 'insieme' && !anyTel() ? 'voce' : S.imp.par,
        ),
      ],
      ...(S.imp.par === 'insieme' && anyTel()
        ? []
        : [
            [
              'Chi parla prima',
              S.imp.ord === 'posto'
                ? 'Ognuno prende il suo posto dal telefono, o lo spostate sulla TV'
                : 'L’ordine lo sceglie il caso, e si vede sulla TV',
              seg(
                'impT',
                [
                  ['caso', 'A caso'],
                  ['posto', 'Scegliete il posto'],
                ],
                S.imp.ord,
              ),
            ],
          ]),
      [
        'Parole nel primo giro',
        'Quante ne dice ognuno prima del primo voto. Nei giri dopo, una sola',
        seg(
          'impG',
          [1, 2, 3].map(x => [x, x]),
          impGiri(S.imp, n),
        ),
      ],
      ...(piu && S.imp.n >= 0
        ? [
            [
              'Come si vota',
              S.imp.voto === 'tutti'
                ? 'Ognuno vota tanti nomi quanti sono gli impostori: escono insieme i più votati'
                : 'Un nome a testa: esce il più votato, poi decidete se dire un’altra parola',
              seg(
                'impQ',
                [
                  ['uno', 'Uno alla volta'],
                  ['tutti', 'Tutti insieme'],
                ],
                S.imp.voto,
              ),
            ],
          ]
        : []),
      [
        'Se sbagliate',
        S.imp.fine === 'secco'
          ? 'Se mandate fuori uno che non c’entra, avete perso'
          : S.imp.inf
            ? 'Chi avete votato è fuori, ma si continua. Vincono gli infiltrati se restano tanti quanti gli altri'
            : 'Chi avete votato è fuori, ma si continua. Vincono gli impostori se restano tanti quanti gli altri',
        seg(
          'impF',
          [
            ['avanti', 'Si va avanti'],
            ['secco', 'Avete perso'],
          ],
          S.imp.fine,
        ),
      ],
      [
        'Chi è scoperto indovina la parola',
        S.imp.ind ? 'Ha un tentativo: se la dice giusta vince' : 'Chi è scoperto è fuori e basta',
        sw('impO', S.imp.ind, 'Chi è scoperto indovina la parola', 'ind'),
      ],
    ];
  },
  segreto: (R, id) => {
    const x = tx(R),
      imp = R.imp.includes(id);
    // l'infiltrato vede una carta identica a quella degli altri, con un'altra parola
    if (R.reg.inf)
      return {
        l: 'La parola è',
        w: imp ? x.s : x.t,
        d: 'Forse è diversa da quella degli altri. Non dirla.',
        i: IMP_REGOLA_INF,
      };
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
    if (R.s === 0)
      return guarda(R, 'impS', R.reg.ord === 'posto' && R.reg.par !== 'insieme' ? 'Scegliete i posti' : 'Si comincia');
    if (R.s === 'pari') return pariView(R);
    if (R.s === 'ordine')
      return `${big('Chi parla prima?', 'l')}${mid(`${anyTel() ? 'Ognuno può prendere un altro posto dal telefono. ' : ''}Toccate due nomi per scambiarli.`, 'mu')}${impTavola(R, 'ord')}${btn('impS', 'Si comincia', 'pri', 'via')}`;
    if (R.s === 1) return impGiroView(R);
    if (R.s === 1.5)
      return (
        impPagina(R) ||
        `${big(impDomanda(R), 'l')}${impVoce(R)}${impScritte(R) ? impTavola(R) : ''}${time(impScritte(R) && R.ord.length > 5 ? 'breve' : '')}${row(btn('impA', 'Si vota', 'pri'), altro(impScriviBtn()))}`
      );
    if (R.s === 2) {
      const chi = R.ri ? `Ballottaggio${R.spa.length < 5 ? `: ${NN(R.spa)}` : ''}` : impDomanda(R),
        quanti = R.posti > 1 ? mid(`Ognuno vota ${R.posti} nomi: escono insieme i ${R.posti} più votati.`, 'mu') : '';
      if (R.b) return `${big(chi, 'l')}${quanti}${impScritte(R) && !R.man ? impTavola(R, 'mini') : ''}${votoView(R)}`;
      const n = R.sel.length;
      return `${big('Al tre, indicate!', 'l')}${R.ri ? mid(`<b>${chi}</b>`) : ''}${R.out.length ? mid(`Fuori: <b>${NN(R.out)}</b>. Adesso il prossimo più votato.`) : ''}${mid(
        R.posti > 1
          ? `Indicate ${R.posti} persone a testa. Toccate la più votata: se sono pari, toccatele tutte.`
          : 'Toccate la persona più votata. Se sono pari, toccatele tutte.',
      )}${pick((R.spa || impVivi(R)).filter(i => !R.out.includes(i)).map(P))}${btn('impV', n > R.posti ? `Pari in ${n}` : n ? `${NN(R.sel)}: conferma` : 'Conferma', n ? 'pri' : '')}`;
    }
    if (R.s === 'era') return `<div class="mano">${av(R.top)}</div>${big(R.esi, 'l')}`;
    if (R.s === 3)
      return `${big(`Era davvero ${N(R.top)}!`)}<div class="mano">${av(R.top)}</div>${mid(`Adesso <b>${N(R.top)}</b> ha un tentativo per indovinare la parola${R.reg.inf ? ' degli altri' : ''}, ad alta voce.`)}${
        impDaSolo(R) && !R.detta
          ? btn('impL', 'L’ha detta', 'pri')
          : `${mid(impGiudice(R) || impDaSolo(R) ? 'L’ha indovinata?' : 'L’ha indovinata? Ditelo tutti insieme.', 'mu')}${row(btn('impW', 'Sì, vince', '', 1), btn('impW', 'No', 'pri', 0))}`
      }`;
    if (R.s === 'fuori')
      return (
        impPagina(R) ||
        `${big(R.esi, 'l')}${mid(impResto(R))}${impScritte(R) ? impTavola(R) : ''}${row(btn('impG2', 'Un’altra parola a testa', 'pri'), btn('impA', 'Votate subito'), altro(impScriviBtn(), ripBtn()))}`
      );
    return `${big(impTitolo(R), 'l')}${mid(impPerche(R))}<div class="row">${arrivano(R.imp, i => (R.fuori.includes(i) ? '' : '&ensp;<small>mai scoperto</small>'))}</div>${card(tx(R).t, mid(`era la parola${R.reg.inf ? `, ${R.imp.length > 1 ? 'gli infiltrati avevano' : 'l’infiltrato aveva'} <b>${esc(tx(R).s)}</b>` : ''}`, 'mu'), 'l')}${mid(impPuntiT(R), 'mu')}${again()}`;
  },
  tel: (R, id) =>
    R.s === 0
      ? segretoTel(R, id, 'imp', 'La tua parola')
      : !R.ps.includes(id)
        ? null
        : R.s === 5
          ? impTel(R, id)
          : R.s === 'svela'
            ? attendi('Guarda la TV', `${name(R.top)} era ${impUno(R)}?`)
            : R.s === 3 && id === R.top
              ? impScoperto(R)
              : R.s === 3 && id === impGiudice(R)
                ? {
                    v: 'parola',
                    k: 'iw' + R.id + R.top,
                    t: `${name(R.top)} prova a dire la parola. Era`,
                    w: tx(R).t,
                    s: 'L’ha indovinata?',
                    b: [
                      ['impW', 1, 'Sì', 'ok'],
                      ['impW', 0, 'No', 'pri'],
                    ],
                  }
                : R.s === 3
                  ? attendi(`Era davvero ${name(R.top)}!`, 'Ora prova a indovinare la parola.')
                  : R.fuori.includes(id)
                    ? attendi('Sei fuori', 'Non parli e non voti più. Non dire niente a chi gioca ancora.')
                    : R.s === 'pari'
                      ? pariTel(R)
                      : R.s === 'ordine'
                        ? impPostoTel(R, id)
                        : R.s === 1
                          ? impGiroTel(R, id)
                          : R.s === 1.5
                            ? impDopoTel(R, id) ||
                              attendi(R.reg.inf ? 'Chi è l’infiltrato?' : 'Chi è l’impostore?', 'Discutete: chi sta bluffando?')
                            : R.s === 'fuori'
                              ? attendi('Non è finita', 'Decidete insieme: un’altra parola a testa, o votate subito.')
                              : attendi('Guarda la TV', ''),
  telVoto: R => (R.b.tanti ? { s: `Tocca ${R.b.tanti} nomi.` } : {}),
  ruolo: (R, id) =>
    ![0, 3, 5].includes(R.s) && R.ps.includes(id) && !R.fuori.includes(id)
      ? { b: 'la mia parola', ...G.impostore.segreto(R, id) }
      : null,
  voto: (R, id, k, v) => {
    if (R.s === 0) return segretoVoto(R, id, k, 'imp');
    if (R.s === 'ordine') {
      if (k === impPostoTel(R, id).k && R.ord.includes(id) && R.ord[v]) impScambia(R, id, R.ord[v]);
      return;
    }
    // una parola scritta: quella di adesso, o quella appena detta a voce
    const s = R.s === 1 ? impGiroTel(R, id) : R.s === 1.5 && impDopoTel(R, id);
    if (R.fuori.includes(id) || !s?.kp || s.k !== k || typeof v !== 'string') return;
    v = impPulita(v);
    if (!v) return;
    // si rifiuta solo una parola che si vede già: dire altro farebbe capire qualcosa
    if (impGia(R, v)) {
      R.no[id] = (R.no[id] || 0) + 1;
      return;
    }
    (R.par[id] ||= {})[s.kp] = v;
    R.no[id] = 0;
    if (R.s !== 1) return;
    if (R.reg.par === 'insieme') impTutti(R);
    else if (id === R.ord[R.t]) ACT.impD(impK(R) + '.' + R.t);
  },
  // le parole scritte le corregge chi comanda, co-admin compresi (js/tv/comando.js)
  coadmin: ['altroA', 'impPag', 'impP', 'impX'],
  svela: R => `<div class="mano">${av(R.top)}</div>` + suspense(`${N(R.top)} era ${impUno(R)}?`),
  chiuso: (R, b) => {
    // chi ha votato bene almeno una volta prende un punto in più, se poi vincete
    for (const i in b.v) if ([b.v[i]].flat().some(x => R.imp.includes(x))) R.pv[i] = 1;
    impConta(R, conta(b));
  },
  end: R => {
    if (R.s === 'era') return impAvanti(R);
    if (R.s !== 1.5) return;
    buzz();
    ACT.impA();
  },
  // chi se ne va a metà: la partita continua senza di lui, se ha ancora senso
  uscito: (R, via) => {
    if (R.s === 5) return;
    const nuovi = R.ps.filter(i => !R.fuori.includes(i) && via(i) && !R.via.includes(i)),
      restano = impResta(R).length;
    R.via = R.ps.filter(via);
    if (!nuovi.length) return;
    if ([0, 'ordine'].includes(R.s)) {
      say('È cambiato chi gioca: nuova estrazione');
      return start('impostore');
    }
    // chi sta per essere scoperto chiude il suo momento lo stesso
    if (['svela', 'era', 3].includes(R.s)) return;
    if (!restano || restano >= impVivi(R).length - restano) return impRifa();
    if (R.s === 1) {
      const prima = R.ord.slice(0, R.t).filter(i => !via(i)).length;
      R.ord = R.ord.filter(i => !via(i));
      R.t = prima;
      if (R.reg.par === 'insieme') impTutti(R);
      else if (R.t >= R.ord.length) impCiclo(R);
    } else if (R.s === 'pari') pariUscito(R, via);
    else if (R.s === 2) {
      say('È cambiato chi gioca: si rivota');
      ACT.impA();
    }
  },
};
const impRifa = () => {
  say('È cambiato chi gioca: si ricomincia');
  start('impostore');
};
// chi è ancora in gioco, e quanti impostori restano
const impVivi = R => R.ps.filter(i => !R.fuori.includes(i) && P(i) && !P(i).off),
  impResta = R => impVivi(R).filter(i => R.imp.includes(i));
/* le parole */
const impPiu = R => R.imp.length > 1 || R.boh,
  impUno = R => (impPiu(R) ? (R.reg.inf ? 'un infiltrato' : 'un impostore') : R.reg.inf ? 'l’infiltrato' : 'l’impostore'),
  impLoro = R => (impPiu(R) ? (R.reg.inf ? 'gli infiltrati' : 'gli impostori') : impUno(R)),
  impDomanda = R =>
    impPiu(R) && (R.boh || impResta(R).length > 1)
      ? R.posti > 1
        ? `Chi sono ${impLoro(R)}?`
        : `Chi è ${impUno(R)}?`
      : `Chi è l’${R.reg.inf ? 'infiltrato' : 'impostore'}?`;
// quanti ne restano: si sa, perché di chi esce si dice chi era. Con il numero a sorpresa no
const impResto = R => {
  if (R.boh)
    return `Non è finita. ${R.reg.inf ? 'Quanti infiltrati ci sono' : 'Quanti impostori ci sono'}, lo scoprite alla fine.`;
  const n = impResta(R).length,
    x = R.reg.inf ? ['infiltrato', 'infiltrati'] : ['impostore', 'impostori'];
  return n > 1 ? `Non è finita: restano ${n} ${x[1]} tra di voi.` : `Non è finita: resta un ${x[0]} tra di voi.`;
};
/* il giro di parole */
const impK = R => `${R.giro}.${R.c}`,
  impQuante = R => (R.giro ? 1 : impGiri(R.reg, R.ps.length)),
  impPulita = v => String(v).replace(/\s+/g, ' ').trim().slice(0, 24),
  impUguali = v =>
    v
      .toLowerCase()
      .normalize('NFD')
      .replace(/[^a-z0-9]/g, '');
// scritte tutti insieme: finché non ci sono tutte non si vedono
const impCoperta = (R, k) => R.s === 1 && R.reg.par === 'insieme' && k === impK(R);
const impVisibili = (R, i) => Object.entries(R.par[i] || {}).filter(([k]) => !impCoperta(R, k)),
  impScritte = R => R.ps.some(i => impVisibili(R, i).length),
  impGia = (R, v) => R.ps.some(i => impVisibili(R, i).some(([, x]) => impUguali(x) === impUguali(v)));
// quale parola sta dicendo, o ha appena detto, questa persona. Niente se nel primo giro non ha ancora parlato
const impUltima = (R, i) => {
  const k = R.ord.indexOf(i);
  if (k < 0) return null;
  if (R.s !== 1 || R.reg.par === 'insieme' || k <= R.t) return impK(R);
  return R.c ? `${R.giro}.${R.c - 1}` : R.giro > 1 ? `${R.giro - 1}.0` : R.giro ? `0.${impGiri(R.reg, R.ps.length) - 1}` : null;
};
const impParte = R => {
  R.s = 1;
  R.t = 0;
  R.pag = '';
  R.sel = [];
};
// un altro giro: chi è rimasto, nello stesso ordine, ma comincia quello dopo
const impAltroGiro = R => {
  const k = R.ord.indexOf(R.first),
    vivi = impVivi(R),
    L = [...R.ord.slice(k + 1), ...R.ord.slice(0, k + 1)].filter(i => vivi.includes(i));
  R.ord = [...L, ...vivi.filter(i => !L.includes(i))];
  R.first = R.ord[0];
  R.giro++;
  R.c = 0;
  R.manca = [];
  impParte(R);
};
// hanno parlato tutti: un'altra parola a testa, oppure si discute
const impCiclo = R => {
  R.manca = R.reg.par === 'insieme' ? impVivi(R).filter(i => !R.par[i]?.[impK(R)]) : [];
  R.pag = '';
  if (R.c + 1 < impQuante(R)) {
    R.c++;
    return impParte(R);
  }
  R.s = 1.5;
  R.posti = impPosti(R);
  clock(tempoDi('impostore'));
};
const impTutti = R => {
  const w = impVivi(R),
    k = impK(R);
  if (w.length && w.every(i => R.par[i]?.[k]))
    traPoco(
      R,
      600,
      () => R.s === 1 && impK(R) === k,
      () => impCiclo(R),
    );
};
const impScambia = (R, a, b) => {
  const x = R.ord.indexOf(a),
    y = R.ord.indexOf(b);
  // chi ha già parlato in questo giro resta dov'è
  if (x < 0 || y < 0 || x === y || (R.s === 1 && Math.min(x, y) < R.t)) return;
  [R.ord[x], R.ord[y]] = [b, a];
  if (!R.t && !R.c) R.first = R.ord[0];
  if (R.reg.ord === 'posto') S.imp.L = [...R.ord];
};
/* la TV: i posti in fila, con chi parla adesso e le parole già scritte. modo: 'ord' si scambiano, 'par' si correggono, 'mini' durante il voto */
const impTavola = (R, modo = '') => {
  const fila =
      modo === 'ord'
        ? R.ord
        : [...R.ord.filter(i => P(i)), ...R.fuori.filter(i => P(i) && !R.ord.includes(i))].filter(
            i => modo !== 'mini' || (impVisibili(R, i).length && !R.fuori.includes(i)), // mentre si vota solo chi ha una parola scritta (in tanti, le ultime due: se no il voto esce dalla TV)
          ),
    turni = R.s === 1 && R.reg.par !== 'insieme',
    n = fila.length;
  return `<div class="posti ${n > 14 ? 'tanti' : n > 10 ? 'molti' : ''} ${modo}" style="--col:${n < 6 ? n : Math.ceil(n / 2)}">${fila
    .map((i, k) => {
      const fuori = R.fuori.includes(i),
        fatto = turni ? k < R.t : R.s === 1 && !!R.par[i]?.[impK(R)],
        parole = modo === 'ord' ? [] : impVisibili(R, i),
        ult = modo === 'par' && !fuori && impUltima(R, i),
        testo =
          modo === 'par'
            ? `${parole.map(([q, w]) => `<button class="chip nudo" data-a="impPag" data-v="${i}|${q}" aria-label="${esc(w)}, di ${N(i)}: correggi">${esc(w)}</button>`).join('')}${ult && !parole.some(x => x[0] === ult) ? `<button class="chip nudo piu" data-a="impPag" data-v="${i}|${ult}" aria-label="Scrivi la parola di ${N(i)}">${ico('plus')}Scrivi</button>` : ''}`
            : (modo === 'mini' && n > 14 ? parole.slice(-2) : parole).map(([, w]) => `<span>${esc(w)}</span>`).join(''),
        dentro = `<i>${fuori ? '' : modo === 'mini' ? '' : k + 1}</i>${av(i)}<b>${N(i)}</b>${modo === 'ord' ? '' : `<p>${testo}</p>`}`,
        cl = `${turni && k === R.t ? 'ora' : ''} ${fatto ? 'fatto' : ''} ${fuori ? 'via' : ''}`;
      return modo === 'ord'
        ? `<button class="${cl}" data-a="impZ" data-v="${i}" aria-pressed="${R.sel.includes(i)}" ${turni && k < R.t ? 'disabled' : ''} aria-label="${N(i)}, posto ${k + 1}">${dentro}</button>`
        : `<div class="${cl}">${dentro}</div>`;
    })
    .join('')}</div>`;
};
const impScriviBtn = () => btn('impPag', 'Scrivi o correggi una parola', 'sm', 'par');
// le pagine dietro i tre puntini
const impPagina = R => {
  if (R.pag === 'ord')
    return `${big('Cambiate l’ordine', 'l')}${mid('Toccate due nomi per scambiarli. Chi ha già parlato resta dov’è.', 'mu')}${impTavola(R, 'ord')}${btn('impPag', 'Fatto', 'pri')}`;
  if (R.pag === 'par')
    return `${big('Quale parola?', 'l')}${mid('Toccate quella da correggere, o «Scrivi» accanto a un nome.', 'mu')}${impTavola(R, 'par')}${btn('impPag', 'Fatto', 'pri')}`;
  const [i, k] = R.pag.split('|');
  if (!k || !P(i)) return '';
  const w = impCoperta(R, k) ? '' : R.par[i]?.[k] || '';
  return `${big(`La parola di ${N(i)}`, 'l')}<form id="impF" class="add"><input type="text" id="manIp" maxlength="24" autocomplete="off" value="${esc(w)}" aria-label="La parola di ${N(i)}"><button class="btn pri">Segna</button></form>${row(w ? btn('impX', 'Togli', 'sm') : '', btn('impPag', 'Lascia così', 'sm', 'par'))}`;
};
const impVoce = R => {
  const L = (R.manca || []).filter(i => P(i) && !R.fuori.includes(i) && !R.par[i]?.[`${R.giro}.${R.s === 1 ? R.c - 1 : R.c}`]);
  return L.length
    ? mid(`${L.length > 5 ? 'Chi non l’ha scritta' : `<b>${NN(L)}</b>`}: ${L.length > 1 ? 'ditela' : 'dilla'} a voce`)
    : '';
};
const impGiroView = R => {
  const p = impPagina(R),
    q = impQuante(R),
    quale = q > 1 ? `Parola ${R.c + 1} di ${q}. ` : '',
    ora = R.ord[R.t],
    poi = R.ord[R.t + 1];
  if (p) return p;
  const sotto = mid(
    quale +
      (R.boh
        ? `${R.reg.inf ? 'Quanti infiltrati ci sono' : 'Quanti impostori ci sono'}, lo scoprite alla fine.`
        : impResta(R).length > 1
          ? `${R.reg.inf ? 'Gli infiltrati' : 'Gli impostori'} tra voi sono ${impResta(R).length}.`
          : R.imp.length > 1
            ? `Resta un ${R.reg.inf ? 'infiltrato' : 'impostore'}.`
            : 'Una sola parola, mai già detta.'),
    'mu',
  );
  if (R.reg.par === 'insieme') {
    const w = impVivi(R),
      n = w.filter(i => R.par[i]?.[impK(R)]).length,
      senza = w.filter(i => !tel(i));
    return `${big('Scrivete la vostra parola', 'l')}${sotto}${impVoce(R)}${impTavola(R)}${senza.length ? mid(`Chi è senza telefono la dice a voce appena le altre appaiono.`, 'mu') : ''}${row(btn('impD', n === w.length ? 'Mostra le parole' : `Mostra le parole: ${n} di ${w.length}`, n >= w.length - senza.length ? 'pri' : '', `${impK(R)}.${R.t}`), altro(impScriviBtn()))}`;
  }
  return `<div class="tocca-a">${av(ora)}<p class="big l">Tocca a ${N(ora)}</p>${poi ? `<span class="mu mid">poi ${N(poi)}</span>` : ''}</div>${sotto}${impTavola(R)}${row(btn('impD', 'Avanti', 'pri', `${impK(R)}.${R.t}`), altro(impScriviBtn(), btn('impPag', 'Cambia l’ordine', 'sm', 'ord')))}`;
};
/* i telefoni */
const impPostoTel = (R, id) => ({
  v: 'scegli',
  k: `io${R.id}`,
  t: `Parli per ${R.ord.indexOf(id) + 1}º`,
  s: 'Se vuoi un altro posto toccalo: vi scambiate.',
  fi: 1,
  lib: 1,
  o: R.ord.map((i, k) => [k, `${k + 1}. ${name(i)}`]),
  my: R.ord.indexOf(id),
  inv: 'Puoi cambiare finché non si comincia.',
});
// kp: per quale parola è quello che scrive. Il numero in fondo cambia se la TV rifiuta una parola: si riparte dal campo vuoto
const impCampo = (R, id, kp, x) => ({ k: `ip${R.id}.${kp}.${R.no[id] || 0}`, kp, max: 24, ...x });
const IMP_GIA = 'Questa l’hanno già detta: scegline un’altra.';
const impDopoTel = (R, id) => {
  // detta a voce e non scritta: chi vuole la scrive, senza fretta
  const kp = impUltima(R, id);
  if (!kp || R.par[id]?.[kp]) return null;
  return impCampo(R, id, kp, {
    v: 'frase',
    lib: 1,
    calmo: 1,
    t: 'Vuoi scriverla?',
    s: R.no[id] ? IMP_GIA : 'Se la scrivi, la parola che hai detto resta sulla TV. Se no va bene così.',
    ini: 'La parola che hai detto',
    et: 'La parola che hai detto',
  });
};
const impGiroTel = (R, id) => {
  const io = R.ord.indexOf(id),
    kp = impK(R),
    no = R.no[id];
  if (io < 0) return attendi('Guarda la TV', '');
  if (R.reg.par === 'insieme')
    return R.par[id]?.[kp]
      ? attendi(`Hai scritto «${R.par[id][kp]}»`, 'Appare sulla TV quando ci sono tutte.')
      : impCampo(R, id, kp, {
          v: 'testo',
          t: 'Scrivi una parola',
          s: no ? IMP_GIA : 'Una sola, collegata a quella segreta. Gli altri la vedono quando ci sono tutte.',
          ph: 'La tua parola',
        });
  if (io === R.t) {
    const voce = R.reg.par === 'voce';
    return impCampo(R, id, kp, {
      v: voce ? 'frase' : 'testo',
      tu: 1,
      t: 'Tocca a te',
      s: no
        ? IMP_GIA
        : voce
          ? 'Di’ una sola parola collegata, ad alta voce.'
          : 'Scrivi una sola parola collegata: appare sulla TV.',
      ph: 'La tua parola',
      ini: 'Oppure scrivila anche qui',
      et: 'La parola che dici',
      b: [['impD', `${kp}.${R.t}`, voce ? 'L’ho detta' : 'La dico a voce', voce ? 'pri' : 'lieve']],
    });
  }
  if (io < R.t) return impDopoTel(R, id) || attendi('Fatto', `Adesso tocca a ${name(R.ord[R.t])}.`);
  const n = io - R.t;
  return attendi(
    n === 1 ? 'Dopo tocca a te' : `Parli per ${io + 1}º`,
    `Adesso tocca a ${name(R.ord[R.t])}.${n > 1 ? ` Prima di te ancora ${n}.` : ''}`,
  );
};
/* il voto */
const impVota = R => {
  ripBasta(); // un voto nuovo: lo sbaglio di prima non si corregge più
  R.s = 2;
  R.sel = [];
  R.b = null;
  R.pag = '';
  const w = impVivi(R).map(P),
    o = R.ri ? R.spa.map(P) : w;
  if (conTel(w).length)
    apriVoto(R, {
      t: R.ri ? 'Ballottaggio' : impDomanda(R),
      s: R.ri ? 'Erano pari: scegli tra loro.' : undefined,
      who: w,
      nomi: 1,
      noself: 1,
      o: gente(o),
      ...(R.posti > 1 ? { tanti: R.posti } : {}),
    });
};
// i più votati escono; se per l'ultimo posto sono pari si va al ballottaggio, e se sono pari ancora ci si mette d'accordo
const impConta = (R, c) => {
  const nomi = R.ri ? R.spa : impVivi(R),
    { presi, pari, posti } = perPosti(nomi, c, R.posti);
  R.out.push(...presi);
  if (!pari.length) return impFuori(R);
  R.posti = posti;
  R.spa = pari;
  if (!R.ri) {
    R.ri = 1;
    return impVota(R);
  }
  pariApri(R, { fra: pari, posti, poi: 'impU', chi: 'Chi mandate fuori?', esito: { uno: 'Fuori', piu: 'Fuori' } });
};
const impFuori = R => {
  R.coda = R.out;
  R.out = [];
  R.spa = null;
  R.ri = 0;
  impAvanti(R);
};
// il prossimo da scoprire; se non ce n'è più si guarda se è finita
const impAvanti = R => {
  basta(R);
  R.coda = R.coda.filter(P);
  if (R.coda.length) {
    R.top = R.coda.shift();
    return svela(R, 'impE', 1.8);
  }
  const n = impResta(R).length;
  if (!n && R.imp.some(i => !R.fuori.includes(i))) return impRifa(); // l'ultimo se n'è andato a metà
  if (!n) return impFine(R, 'voi', 'tutti');
  if (n >= impVivi(R).length - n) return impFine(R, 'loro', 'pochi');
  R.s = 'fuori';
  R.posti = impPosti(R);
};
// un momento per leggere chi era, se dopo c'è subito qualcun altro da scoprire
const impEra = R => {
  if (!R.coda.length) return impAvanti(R);
  R.s = 'era';
  clock(3);
};
const impPosti = R => (R.reg.voto === 'tutti' && !R.boh ? impResta(R).length || 1 : 1);
const impFine = (R, chi, per) => {
  basta(R);
  R.v = chi;
  R.per = per;
  R.s = 5;
  award(
    chi === 'voi' ? R.ps.filter(i => P(i) && !R.imp.includes(i)).map(i => [i, 1 + (R.pv[i] || 0)]) : impVinti(R).map(i => [i, 3]),
  );
};
// gli impostori che hanno vinto: chi ha indovinato la parola e chi non è stato scoperto. Chi è stato scoperto e ha sbagliato, no
const impVinti = R => (R.v === 'loro' ? R.imp.filter(i => P(i) && (i === R.w || !R.fuori.includes(i))) : []);
const impNome = piu => (S.R.reg.inf ? (piu ? 'Gli infiltrati' : 'L’infiltrato') : piu ? 'Gli impostori' : 'L’impostore'),
  impTitolo = R =>
    R.v === 'voi'
      ? 'Avete vinto!'
      : impVinti(R).length > 1
        ? `Vincono ${impNome(1).toLowerCase()}`
        : R.imp.length > 1
          ? `Vince ${NN(impVinti(R))}`
          : `Vince ${impNome(0).toLowerCase()}`;
const impPerche = R => {
  const piu = R.imp.length > 1,
    erano = `${impNome(piu)} ${piu ? 'erano' : 'era'}`;
  return {
    tutti: piu ? `Li avete trovati tutti. ${erano}` : `${R.esi}. ${erano}`,
    parola: `${N(R.w)} ha indovinato la parola. ${erano}`,
    sbaglio: `${N(R.top)} non c’entrava niente. ${erano}`,
    pochi: `${R.esi}. ${piu ? 'Sono rimasti tanti quanti gli altri' : 'È rimasto con uno solo di voi'}. ${erano}`,
  }[R.per];
};
const impPuntiT = R =>
  !inGara('impostore')
    ? ''
    : R.v === 'voi'
      ? `1 punto a tutti gli altri${Object.keys(R.pv).length ? `, 2 a chi ${R.imp.length > 1 ? 'ne ha votato almeno uno' : 'l’aveva votato'}` : ''}.`
      : `3 punti a ${NN(impVinti(R))}.`;
// chi dice se la parola è giusta: uno che la sa e ha il telefono. Finché c'è un altro impostore da trovare va bene solo chi è già
// fuori: se la TV scrivesse «lo dice Elena», Elena sarebbe di sicuro innocente
const impGiudice = R =>
  R.ps.find(i => !R.imp.includes(i) && attivo(P(i)) && (R.fuori.includes(i) || (!R.boh && !impResta(R).length)));
// se non c'è nessuno così la dice, poi la legge sul suo telefono e risponde lui: se vince la vedono tutti, quindi non può barare
const impDaSolo = R => !impGiudice(R) && attivo(P(R.top));
const impScoperto = R => {
  if (!impDaSolo(R)) return attendi('Ti hanno scoperto!', 'Hai un tentativo: di’ la parola ad alta voce.');
  return R.detta
    ? {
        v: 'parola',
        k: 'iw' + R.id + R.top,
        t: 'La parola era',
        w: tx(R).t,
        s: 'Avevi detto questa? Non dirla se hai sbagliato: gli altri giocano ancora.',
        b: [
          ['impW', 1, 'Sì', 'ok'],
          ['impW', 0, 'No', 'pri'],
        ],
      }
    : {
        ...attendi('Ti hanno scoperto!', 'Hai un tentativo: di’ la parola ad alta voce. Poi la leggi qui.'),
        k: 'id' + R.id + R.top,
        b: [['impL', '', 'L’ho detta', 'pri']],
      };
};
// alla fine ognuno legge anche sul suo telefono com'è andata a lui
const impTel = (R, id) => {
  const io = R.imp.includes(id),
    erano = `${R.imp.length > 1 ? 'Erano' : 'Era'} ${names(R.imp)}.`,
    parola = `La parola era: ${tx(R).t}.`,
    presi = inGara('impostore') && R.presi?.d[id] ? `\n${punti(R.presi.d[id])} per te.` : '';
  if (!io) return attendi(R.v === 'voi' ? 'Avete vinto!' : 'Avete perso', `${erano} ${parola}${presi}`);
  return impVinti(R).includes(id)
    ? attendi(
        'Hai vinto!',
        `Eri ${impUno(R)}${R.w === id ? ' e hai indovinato' : R.fuori.includes(id) ? '' : ' e non ti hanno scoperto'}. ${parola}${presi}`,
      )
    : attendi('Hai perso', `Eri ${impUno(R)} e ti hanno scoperto. ${parola}`);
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
  impR: v => {
    S.imp.par = v;
  },
  impT: v => {
    S.imp.ord = v;
  },
  impQ: v => {
    S.imp.voto = v;
  },
  impF: v => {
    S.imp.fine = v;
  },
  // tutti hanno visto la parola: prima i posti, se si scelgono, poi il giro
  impS: v => {
    const R = S.R;
    if (R.s === 0 && v !== 'via' && R.reg.ord === 'posto' && R.reg.par !== 'insieme') {
      R.s = 'ordine';
      R.sel = [];
    } else if (R.s === 0 || R.s === 'ordine') {
      if (R.reg.ord === 'posto') S.imp.L = [...R.ord];
      R.first = R.ord[0];
      impParte(R);
    }
  },
  // avanti con la parola dopo. v dice di quale turno era il tocco: in due sullo stesso tasto non se ne salta uno
  impD: v => {
    const R = S.R;
    if (R.s !== 1 || v !== `${impK(R)}.${R.t}`) return;
    R.sel = [];
    if (R.reg.par === 'insieme' || ++R.t >= R.ord.length) impCiclo(R);
    else beep(520, 0.08, 'sine', 0.2);
  },
  impZ: v => {
    const R = S.R;
    toggle(R.sel, v);
    if (R.sel.length < 2) return;
    impScambia(R, ...R.sel);
    R.sel = [];
  },
  impPag: v => {
    S.R.pag = v;
    S.R.sel = [];
    S.R.piu = '';
  },
  // la parola scritta o corretta da chi comanda
  impP: v => {
    const R = S.R,
      [i, k] = R.pag.split('|');
    if (!k || !P(i) || !(v = impPulita(v))) return;
    (R.par[i] ||= {})[k] = v;
    R.pag = 'par';
    if (R.s === 1 && R.reg.par === 'insieme') impTutti(R);
  },
  impX: () => {
    const R = S.R,
      [i, k] = R.pag.split('|');
    if (R.par[i]) delete R.par[i][k];
    R.pag = 'par';
  },
  impG2: () => {
    if (S.R.s === 'fuori') impAltroGiro(S.R);
  },
  impA: () => {
    const R = S.R;
    basta(R);
    Object.assign(R, { ri: 0, spa: null, out: [], pari: null });
    R.posti = impPosti(R);
    impVota(R);
  },
  // senza telefoni: i nomi toccati sono i più votati; se sono più dei posti, sono pari
  impV: () => {
    const R = S.R,
      L = R.sel;
    if (R.s !== 2 || R.b || !L.length) return;
    ripensabile(R);
    R.sel = [];
    if (L.length > R.posti) return impConta(R, Object.fromEntries(L.map(i => [i, 1])));
    R.out.push(...L);
    R.posti -= L.length;
    if (!R.posti) impFuori(R);
  },
  impU: L => {
    const R = S.R;
    R.out.push(...L);
    impFuori(R);
  },
  impE: () => {
    const R = S.R,
      era = R.imp.includes(R.top);
    R.fuori.push(R.top);
    if (era && R.reg.ind && P(R.top)) {
      R.s = 3;
      R.detta = 0;
      return;
    }
    R.esi = era ? `Scoperto! ${N(R.top)} è fuori` : `${N(R.top)} non c’entrava niente, ed è fuori`;
    if (!era && R.reg.fine === 'secco') return impFine(R, 'loro', 'sbaglio');
    impEra(R);
  },
  impL: () => {
    if (S.R.s === 3) S.R.detta = 1;
  },
  impW: v => {
    const R = S.R;
    if (R.s !== 3) return;
    ripensabile(R);
    if (+v) {
      R.w = R.top;
      return impFine(R, 'loro', 'parola');
    }
    R.esi = `${N(R.top)} non l’ha indovinata, ed è fuori`;
    impEra(R);
  },
});
