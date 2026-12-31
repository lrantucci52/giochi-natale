// Gioco: La bomba. Come è fatto un gioco: vedi js/tv/partita.js. I testi: js/testi/bomba.js (TESTI.bomba categorie, TESTI.bombaS lettere).
// R.modo 'tel': la TV e i telefoni dicono a chi tocca; 'mano': la TV dà il tema e il tempo, e passa un oggetto.
// R.gara 'ultimo': chi finisce le vite (R.vite) esce; 'botti': si gioca fino a R.tot botti e non esce nessuno.
// R.sq chi gioca, nell'ordine del giro; R.botti a chi è scoppiata, dalla prima: chi è fuori e chi resta si ricava sempre da qui,
// così correggere l'ultimo botto rimette a posto tutto. R.piu { chi è arrivato dopo: botti con cui parte }.
// R.ha chi ha la bomba, R.da chi ha appena parlato (la sua parola si può contestare), R.torna a chi torna la bomba dopo una contestazione,
// R.cont chi contesta, R.parte chi accende la prossima. Al botto: R.top a chi, R.alt l'altro possibile, R.di di chi è l'ultima parola.
const bomGara = () => S.bom.g || (here().length > 14 ? 'botti' : 'ultimo'),
  bomVite = () => S.bom.v || (here().length < 5 ? 2 : 1),
  bomTel = () => conTel(here()).length > (S.prova ? 0 : 2);
const bomTesto = R => (R.l ? TESTI.bombaS : TESTI.bomba)[R.i],
  bomPerse = (R, id) => R.botti.filter(i => i === id).length + (R.piu[id] || 0),
  bomFuori = (R, id) => R.gara === 'ultimo' && bomPerse(R, id) >= R.vite,
  bomVivi = R => R.sq.filter(i => P(i) && !bomFuori(R, i)),
  bomIn = R => bomVivi(R).filter(i => !P(i).off),
  bomFinita = R => bomIn(R).length < 2 || (R.gara === 'botti' && R.botti.length >= R.tot);
// un tema nuovo: una categoria o delle lettere
const bomPesca = () => {
  const l = +(S.bom.c === 'mix' ? rnd(2) : S.bom.c === 'let');
  return [l, deal(l ? 'bombaS' : 'bomba')];
};
const bomTema = (R, [l, i]) => Object.assign(R, { l, i });
// a chi va la bomba: a caso, più spesso a chi l'ha avuta meno, e in più di tre mai a chi l'ha appena data; oppure il prossimo del giro
const bomProssimo = (R, da) => {
  const L = bomIn(R).filter(i => i !== da);
  if (!L.length) return da;
  if (R.ordine === 'giro') {
    const n = R.sq.length,
      k = R.sq.indexOf(da);
    for (let j = 1; j <= n; j++) if (L.includes(R.sq[(k + j) % n])) return R.sq[(k + j) % n];
  }
  const c = L.length > 2 ? L.filter(i => i !== R.da) : L,
    m = Math.min(...c.map(i => R.giri[i] || 0)),
    x = c.filter(i => (R.giri[i] || 0) <= m + 1);
  return x[rnd(x.length)];
};
const bomDai = (R, id) => {
  R.ha = id;
  R.giri[id] = (R.giri[id] || 0) + 1;
  R.cont = [];
  R.mosse++;
};
// comincia chi l'ha fatta scoppiare; se è fuori, il prossimo. Con l'oggetto in mano lo sapete voi chi sta accanto
const bomParte = R => {
  const u = R.botti.at(-1),
    L = bomIn(R);
  R.parte = u && L.includes(u) ? u : u && R.modo === 'mano' ? null : bomProssimo(R, u);
};
/* contestare l'ultima parola */
const bomContesta = R =>
    R.s === 1 ? !!R.da && P(R.da) && !P(R.da).off && !bomFuori(R, R.da) : R.s === 3 && !!R.alt && !!P(R.alt),
  bomDi = R => (R.s === 1 ? R.da : R.di),
  bomGiudici = R => R.sq.filter(i => i !== bomDi(R) && attivo(P(i))),
  bomServono = R => {
    const n = bomGiudici(R).length;
    return okDi('bomba') === 'riceve' || n < 2 ? 1 : Math.min(4, Math.max(2, Math.ceil(n / 3)));
  };
// chi può farlo dal suo telefono: al botto vale solo per dire che la parola non andava, il contrario si fa dalla TV
const bomPuo = (R, id) => {
  if (R.modo !== 'tel' || !bomContesta(R) || id === bomDi(R) || (R.s === 3 && R.alt !== R.di)) return false;
  const come = okDi('bomba');
  return come === 'tutti' || (come === 'riceve' && R.s === 1 && id === R.ha && !R.rif);
};
const bomTasto = (R, id) => {
  if (!bomPuo(R, id)) return undefined;
  const n = R.cont.length,
    di = name(bomDi(R)),
    quanti = n ? ` (${n} di ${bomServono(R)})` : '';
  return [
    [
      'bombaN',
      `${R.mosse}|${id}`,
      R.cont.includes(id) ? `Contestata${quanti}. Ci ripenso` : `La parola di ${di} non vale${quanti}`,
      '',
    ],
  ];
};
// la bomba torna a chi ha detto la parola; se è già scoppiata, il botto passa da uno all'altro
const bomIndietro = R => {
  if (!bomContesta(R)) return;
  if (R.s === 1) {
    const da = R.da;
    R.torna = R.ha;
    R.da = null;
    R.rif = 1;
    if (R.prima) bomTema(R, R.prima);
    R.ha = da;
    R.cont = [];
    R.mosse++;
    beep(240, 0.3, 'square', 0.2);
    return say(`Non vale: la bomba torna a ${name(da)}`);
  }
  R.botti.pop();
  R.botti.push(R.alt);
  [R.top, R.alt] = [R.alt, R.top];
  R.cont = [];
  R.mosse++;
  bomParte(R);
  say(`Corretto: è scoppiata in mano a ${name(R.top)}`);
};
const bomBotto = (R, id) => {
  R.top = id;
  R.botti.push(id);
  R.m = S.bomF ? TESTI.penitenze.indexOf(unoDi(TESTI.penitenze)) : null;
  R.s = 3;
  R.cont = [];
  bomParte(R);
};
// fine partita. Fino all'ultimo: 3, 2 e 1 punto agli ultimi tre rimasti (mai a chi esce per primo). A botti: un punto in meno a botto
const bomFine = R => {
  if (R.s === 'fine') return;
  basta(R);
  const L = R.sq.filter(i => P(i));
  if (R.gara === 'botti') {
    const m = Math.min(...L.map(i => bomPerse(R, i)));
    R.vince = L.filter(i => bomPerse(R, i) === m);
    award(L.filter(i => bomPerse(R, i)).map(i => [i, -R.botti.filter(x => x === i).length]));
  } else {
    const usciti = L.filter(i => bomFuori(R, i)).sort((a, b) => R.botti.lastIndexOf(b) - R.botti.lastIndexOf(a)),
      dentro = bomIn(R),
      livelli = [dentro.length ? dentro : bomVivi(R), ...usciti.map(i => [i])];
    R.vince = livelli[0];
    R.posti = Object.fromEntries(livelli.flatMap((x, k) => x.map(i => [i, k + 1])));
    R.pt = Object.fromEntries(
      livelli.slice(0, 3).flatMap((x, k) => (k && k === livelli.length - 1 ? [] : x.map(i => [i, 3 - k]))),
    );
    award(Object.entries(R.pt));
  }
  R.s = 'fine';
  vittoria();
};
/* pezzi di pagina */
// tutti in piedi sul prato. Chi ha la bomba la regge sopra la testa e gli altri la guardano; chi è fuori resta in fondo, triste
const bomPalco = (R, L, come) => {
  const occhi = L.indexOf(R.s === 1 ? (R.modo === 'tel' ? R.ha : null) : R.s === 0 ? R.parte : null),
    vita = i => {
      const n = R.vite - bomPerse(R, i);
      return R.gara === 'botti'
        ? bomPerse(R, i)
          ? `<small>${ico('bomb')}${bomPerse(R, i)}</small>`
          : ''
        : bomFuori(R, i)
          ? '<small>fuori</small>'
          : R.vite > 1
            ? `<small aria-label="${n} vite">${'<i></i>'.repeat(n)}</small>`
            : '';
    };
  return Folla.ritti(
    L,
    (id, i) => {
      const via = bomFuori(R, id) || P(id).off,
        x = {
          c: via ? 'via' : i === occhi ? 'ora' : '',
          sotto: vita(id),
          posa: via ? 'triste' : i === occhi ? 'regge' : ['fermo', 'paura', 'fianchi'][i % 3],
          guarda: via ? undefined : Folla.verso(i, occhi),
        };
      return come ? { ...x, ...come(id, via) } : x;
    },
    occhi < 0 ? '' : `<div class="volante ${R.s === 1 ? 'accesa' : ''}">${figura('miccia')}</div>`,
  );
};
const bomSq = R => R.sq.filter(i => P(i));
// la bomba sta sopra la testa di chi ce l'ha; quando passa, vola con un arco da uno all'altro
const bomVola = R => {
  const b = app.querySelector('.volante'),
    chi = app.querySelector('.ritti .ora');
  if (!b || !chi) return void (bomVola.da = null);
  const f = chi.querySelector('.fg'),
    h = f.offsetHeight,
    alt = 1.35 * (h / 670) * 300,
    x = chi.offsetLeft + f.offsetLeft + f.offsetWidth / 2,
    y = chi.offsetTop + f.offsetTop + h * 0.955 - 1.35 * (h / 670) * 690,
    k = `${R.id}.${R.mosse}`,
    da = bomVola.da;
  Object.assign(b.style, { height: `${alt}px`, width: `${(alt * 4) / 3}px`, left: `${x}px`, top: `${y}px` });
  bomVola.da = { x, y, k, chi: chi.dataset.chi };
  if (!da || calm || da.chi === chi.dataset.chi || R.s !== 1) return;
  const dx = da.x - x,
    dy = da.y - y,
    su = Math.min(260, 60 + Math.abs(dx) * 0.22);
  b.animate?.(
    [
      { transform: `translate(${dx}px,${dy}px) rotate(0)`, easing: 'cubic-bezier(.2,.6,.5,1)' },
      {
        transform: `translate(${dx / 2}px,${dy / 2 - su}px) rotate(${dx < 0 ? 180 : -180}deg)`,
        easing: 'cubic-bezier(.5,0,.8,.4)',
      },
      { transform: `translate(0,0) rotate(${dx < 0 ? 360 : -360}deg)` },
    ],
    { duration: 420 },
  );
};
const bomStato = R => {
  const n = bomIn(R).length;
  return R.gara === 'botti' ? `Botto ${Math.min(R.tot, R.botti.length + 1)} di ${R.tot}` : `In gioco in ${n}`;
};
const bomAvanti = R =>
  bomFinita(R)
    ? btn('bombaZ', 'Vedi chi ha vinto', 'pri')
    : btn('bombaV', R.botti.length ? 'Accendi la prossima' : 'Accendi la miccia', 'pri');
const bomComincia = R => (R.parte ? `Comincia <b>${N(R.parte)}</b>` : 'Comincia chi sta accanto a chi è fuori');
// il tasto della TV per dire che l'ultima parola non valeva, o che invece valeva
const bomCorreggi = R =>
  R.modo === 'mano'
    ? R.s === 3
      ? btn('bombaX', 'Era un’altra persona', 'sm', R.mosse)
      : ''
    : bomContesta(R)
      ? btn(
          'bombaX',
          // dalla TV e da chi comanda vale subito; i telefoni che contestano si contano
          R.s === 1 || R.alt === R.di
            ? `Non vale: ${R.s === 1 ? 'torna a' : 'è scoppiata a'} ${N(bomDi(R))}${R.cont.length ? ` (${R.cont.length} di ${bomServono(R)})` : ''}`
            : `La parola di ${N(R.di)} valeva`,
          'sm',
          R.mosse,
        )
      : '';
const bomVedi = {
  0: R =>
    `<div class="mano">${big(bomComincia(R))}</div>${mid(
      R.modo === 'tel'
        ? `${bomStato(R)}. Il tema appare quando si accende la miccia`
        : 'Prendete un cuscino: è la bomba, e passa di mano in mano',
    )}${bomAvanti(R)}${bomPalco(R, bomSq(R))}`,
  1: R =>
    `${card(bomTesto(R).t, R.l ? '' : info(R), R.modo === 'mano' || bomTesto(R).t.length > 34 ? '' : 'g')}${R.torna ? mid(`Non valeva: <b>${N(R.ha)}</b> ne dice un’altra`) : ''}${
      R.modo === 'tel'
        ? `${row(btn('bombaP', 'Detta! Passa', '', R.mosse), bomCorreggi(R), altro(btn('bombaC', 'Cambia tema', 'sm')))}`
        : `<div class="miccia">${figura('miccia')}</div>${mid('Dilla e passa il cuscino')}${row(altro(btn('bombaC', 'Cambia tema', 'sm')))}`
    }${bomPalco(R, bomSq(R))}`,
  2: R =>
    `${insegna('BOOM!', 'boom')}${big('Chi ha il cuscino in mano?')}${bomPalco(R, bomIn(R), () => ({ a: 'bomba', posa: 'paura', bocca: 'urla' }))}`,
  3: R => {
    const v = R.vite - bomPerse(R, R.top),
      esito =
        R.gara === 'botti'
          ? `Botto ${R.botti.length} di ${R.tot}`
          : v < 1
            ? 'È fuori'
            : v === 1
              ? 'Resta con una vita sola'
              : `Resta con ${v} vite`,
      altri = bomSq(R).filter(i => i !== R.top);
    return `<div class="scoppio"><div class="colpito">${Folla.stella}<div class="fg">${Avatar.figura(P(R.top).av, { posa: 'esulta', bocca: 'urla', guarda: [0, -1] })}</div></div><div class="detto">${insegna('BOOM!', 'boom')}${big(N(R.top))}${mid(`${esito}${bomFinita(R) ? '' : `. ${bomComincia(R)}`}`)}${
      R.m == null ? '' : `<div class="card frase">${mid('Mini penitenza', 'mu')}${big(TESTI.penitenze[R.m].t, 'l')}</div>`
    }${sorsoView(R, [R.top])}${row(bomAvanti(R), bomCorreggi(R), R.m == null ? '' : altro(btn('miniN', 'Cambia penitenza', 'sm')))}</div></div>${
      R.m != null ? '' : bomPalco(R, altri, (id, via) => (via ? {} : { posa: 'esulta', bocca: 'ride', guarda: [0, -0.6] }))
    }`;
  },
  fine: R => {
    if (R.gara === 'ultimo')
      return `<div class="finale">${podioTre(R)}</div>${mid(seGara('In classifica: 3 punti a chi resta, 2 al secondo, 1 al terzo'), 'mu')}${again('Altra partita')}`;
    const L = R.sq.filter(i => P(i)).sort((a, b) => bomPerse(R, a) - bomPerse(R, b)),
      n = bomPerse(R, R.vince[0]);
    return `${big(R.vince.length > 4 ? `Vincono in ${R.vince.length}` : `${R.vince.length > 1 ? 'Vincono' : 'Vince'} ${NN(R.vince)}`)}${mid(
      n ? `Solo ${n} ${n > 1 ? 'botti' : 'botto'}` : 'Mai scoppiata in mano',
    )}${mid(seGara('In classifica: un punto in meno per ogni botto'), 'mu')}${
      L.length > 14
        ? bomPalco(R, L) // in tanti l'elenco non ci sta: i botti si leggono sotto i nomi
        : `<div class="gradu ${L.length > 6 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map(
            (i, k) =>
              `<div class="${R.vince.includes(i) ? 'primo' : ''}" style="--k:${k}"><b class="posto">${1 + L.filter(j => bomPerse(R, j) < bomPerse(R, i)).length}</b>${av(i)}<span class="g">${N(i)}</span><b>${bomPerse(R, i)}</b></div>`,
          ).join('')}</div>`
    }${again('Altra partita')}`;
  },
};
const bomScelta = (k, L, on) =>
  seg(
    'bombaS',
    L.map(([v, t]) => [`${k}|${v}`, t]),
    `${k}|${on}`,
  );
G.bomba = {
  n: 'La bomba',
  min: 2,
  sub: 'Passala prima del botto',
  cerca: 'parole categoria cuscino lettere sillabe passa la bomba',
  ic: 'bomb',
  c: '#ff6a58',
  tv: 'Di’ una cosa giusta e passa la bomba.',
  ok: {
    scelte: {
      tutti: ['Tutti', 'Chiunque contesta dal telefono: se siete abbastanza, la bomba torna indietro'],
      riceve: ['Chi riceve', 'Chi ha appena ricevuto la bomba la rimanda indietro, una volta sola'],
      guida: ['Chi comanda', 'Solo dal computer, o dal telefono di admin e co-admin'],
    },
    base: () => 'tutti',
  },
  how: [
    'La TV dà una categoria o delle lettere. Chi ha la bomba dice ad alta voce una cosa giusta e la passa.',
    'Con i telefoni si tocca «Detta! Passa» e la bomba va a un altro, a caso: la TV mostra a chi tocca. Senza, vi passate un cuscino.',
    'Se la parola è sbagliata o già detta si contesta: la bomba torna a chi l’ha detta, che ne dice un’altra. Vale anche subito dopo il botto.',
    'Quando scoppia non lo sa nessuno. Chi ce l’ha in mano è fuori, oppure perde una vita. Vince chi resta per ultimo.',
  ],
  telefoni: 1,
  opz: () => {
    const g = bomGara(),
      conT = bomTel() && S.bombaM === 'tel';
    return [
      [
        'La bomba',
        !bomTel()
          ? 'La TV dà il tema e il tempo. Con almeno 3 telefoni la bomba salta anche dall’uno all’altro'
          : conT
            ? 'Salta da un telefono all’altro, e la TV mostra a chi tocca'
            : 'La TV dà il tema e il tempo, voi vi passate un oggetto',
        bomTel()
          ? seg(
              'bombaM',
              [
                ['tel', 'Sui telefoni'],
                ['mano', 'Solo sulla TV'],
              ],
              S.bombaM,
            )
          : '<b>Solo sulla TV</b>',
      ],
      [
        'Si gioca',
        g === 'ultimo' ? 'Chi la fa scoppiare esce. Vince chi resta' : 'Non esce nessuno. Vince chi la fa scoppiare meno volte',
        bomScelta(
          'g',
          [
            ['ultimo', 'Fino all’ultimo'],
            ['botti', 'A botti'],
          ],
          g,
        ),
      ],
      g === 'ultimo'
        ? [
            'Vite',
            'Quante volte può scoppiarti in mano prima di uscire',
            bomScelta(
              'v',
              [
                [1, 'Una'],
                [2, 'Due'],
                [3, 'Tre'],
              ],
              bomVite(),
            ),
          ]
        : [
            'Quanti botti',
            'Quanto dura la partita',
            bomScelta(
              'n',
              [
                [5, '5'],
                [8, '8'],
                [13, '13'],
              ],
              S.bom.n,
            ),
          ],
      [
        'Che cosa si dice',
        {
          cat: 'Cose di una categoria',
          let: 'Parole con certe lettere, all’inizio, alla fine o dove volete',
          mix: 'Una volta una categoria, una volta delle lettere, a caso',
        }[S.bom.c],
        bomScelta(
          'c',
          [
            ['cat', 'Categorie'],
            ['let', 'Lettere'],
            ['mix', 'Tutte e due'],
          ],
          S.bom.c,
        ),
      ],
      [
        'La miccia',
        {
          c: 'Scoppia tra 10 e 30 secondi',
          m: 'Scoppia tra 10 secondi e un minuto',
          l: 'Scoppia tra 20 secondi e un minuto e mezzo',
          s: 'La prima è lunga, le ultime cortissime',
        }[S.miccia],
        seg(
          'bombaL',
          [
            ['c', 'Corta'],
            ['m', 'Media'],
            ['l', 'Lunga'],
            ['s', 'Si accorcia'],
          ],
          S.miccia,
        ),
      ],
      ...(conT
        ? [
            ['Chi contesta', ...okOpz('bomba').slice(1)],
            [
              'A chi passa',
              S.bom.p === 'caso' ? 'Non si sa mai a chi arriva' : 'Sempre nello stesso ordine, quello che si vede sulla TV',
              bomScelta(
                'p',
                [
                  ['caso', 'A caso'],
                  ['giro', 'In giro'],
                ],
                S.bom.p,
              ),
            ],
            inFondo([
              'Il tema',
              S.bom.q ? 'Ce ne sono quattro: a ogni passaggio ne esce uno a caso' : 'Uno solo, fino al botto',
              bomScelta(
                'q',
                [
                  [0, 'Uno per bomba'],
                  [1, 'Cambia sempre'],
                ],
                S.bom.q,
              ),
            ]),
          ]
        : []),
      inFondo([
        'Al botto',
        S.bomF ? 'Chi la fa scoppiare fa anche una mini penitenza' : 'Nessuna penitenza',
        seg(
          'bombaF',
          [
            [0, 'Niente'],
            [1, 'Mini penitenza'],
          ],
          S.bomF,
        ),
      ]),
      sorsoOpz('bomba', 'Chi la fa scoppiare', 'Un sorso a chi ce l’ha in mano al botto, se ha scelto di bere'),
      inFondo(['Volume', 'Si deve sentire il ticchettio', audioView()]),
    ];
  },
  init: R => {
    Object.assign(R, {
      modo: bomTel() ? S.bombaM : 'mano',
      gara: bomGara(),
      vite: bomVite(),
      tot: S.bom.n,
      ordine: S.bom.p,
      sq: mix(here()).map(p => p.id),
      botti: [],
      piu: {},
      giri: {},
      cont: [],
      mosse: 0,
    });
    R.parte = fair('bomba', here());
  },
  view: R => bomVedi[R.s](R),
  ambiente: R =>
    R.s === 'prima' || (R.s === 'fine' && R.gara === 'ultimo') ? '' : R.s === 2 || R.s === 3 ? 'prateria botto' : 'prateria',
  dopo: bomVola,
  fa: R => (R.s === 1 ? 'passa la bomba' : bomFinita(R) ? 'va avanti' : 'accende la miccia'),
  tel: (R, id) => {
    if (R.s === 'fine')
      return R.vince.includes(id)
        ? attendi('Hai vinto!', '')
        : R.posti?.[id]
          ? attendi(`${R.posti[id]}° posto`, `Vince ${names(R.vince)}.`)
          : attendi('Partita finita', 'Guarda la TV.');
    const gioca = R.sq.includes(id),
      fuori = gioca && bomFuori(R, id),
      conTema = R.modo === 'tel' || R.s === 1;
    if (R.s === 0)
      return id === R.parte
        ? pronto(
            R,
            'bombaV',
            '',
            'Cominci tu',
            conTema ? 'Il tema appare quando accendi la miccia.' : 'Prendi il cuscino, poi accendi.',
            'Accendi la miccia',
          )
        : attendi('La bomba', R.modo === 'tel' ? 'Tieni il telefono in mano: tra poco può arrivare da te.' : 'Guarda la TV.');
    if (R.s === 1) {
      if (!gioca) return attendi('Entri dalla prossima bomba', bomTesto(R).t);
      if (R.modo === 'mano')
        return attendi(fuori ? 'Sei fuori' : bomTesto(R).t, fuori ? bomTesto(R).t : 'Dilla e passa il cuscino.');
      if (id === R.ha)
        return {
          v: 'bomba',
          k: `bo${R.id}.${R.mosse}`,
          tit: R.torna ? 'Non valeva! Dinne un’altra' : undefined,
          t: bomTesto(R).t,
          b: [['bombaP', R.mosse, 'Detta! Passa']],
          b2: bomTasto(R, id),
        };
      return {
        v: 'attesa',
        k: `ba${R.id}.${R.mosse}`,
        t: `${fuori ? 'Sei fuori. ' : ''}Tocca a ${name(R.ha)}`,
        s: bomTesto(R).t,
        b: bomTasto(R, id),
        calmo: 1,
        lib: 1,
      };
    }
    const v = {
      v: 'botto',
      k: `bb${R.id}.${R.botti.length}.${R.s}.${R.mosse}`,
      n: `${R.id}.${R.botti.length}.${R.top}`,
      calmo: 1,
      lib: 1,
    };
    if (R.s === 2)
      return !gioca || fuori
        ? v
        : {
            ...v,
            n: `${R.id}.${R.botti.length}`,
            t: 'Hai tu il cuscino in mano?',
            b: [['bombaI', id, 'Sì, ce l’ho io', 'pri']],
          };
    const mio = R.top === id,
      resta = R.vite - bomPerse(R, id),
      finita = bomFinita(R),
      avanti = finita ? bomIn(R).length === 1 && bomIn(R)[0] === id : R.parte === id;
    return {
      ...v,
      mio,
      t: mio ? 'È scoppiata in mano a te!' : `È scoppiata in mano a ${name(R.top)}`,
      s: [
        mio && R.gara === 'ultimo'
          ? resta < 1
            ? 'Sei fuori.'
            : resta === 1
              ? 'Resti con una vita sola.'
              : `Resti con ${resta} vite.`
          : '',
        mio && R.m != null ? `Mini penitenza: ${TESTI.penitenze[R.m].t}` : '',
        mio ? sorsoTel(R, [id], id) : '',
        avanti && !finita ? 'La prossima la cominci tu.' : '',
      ]
        .filter(Boolean)
        .join(' '),
      b: avanti
        ? [finita ? ['bombaZ', '', 'Vedi chi ha vinto', 'pri'] : ['bombaV', '', 'Accendi la prossima', 'pri']]
        : undefined,
      b2: bomTasto(R, id),
    };
  },
  corrNota: 'Il numero sono le volte che è scoppiata in mano a ognuno.',
  corr: R =>
    R.sq
      .filter(i => P(i))
      .map(id => ({
        k: 'botti',
        id,
        v: bomPerse(R, id),
        min: R.piu[id] || 0,
        max: R.gara === 'ultimo' ? R.vite : 99,
        cosa: 'botti',
        sotto: bomFuori(R, id) ? 'fuori' : '',
      })),
  corrFa: (R, k, id, v) => {
    const prima = bomPerse(R, id),
      n = v - prima,
      era = R.botti;
    if (R.s === 'fine' || R.s === 2 || v < (R.piu[id] || 0)) return;
    if (n > 0) R.botti = [...era, ...Array(n).fill(id)];
    else {
      const via = era
        .map((x, j) => (x === id ? j : -1))
        .filter(j => j >= 0)
        .slice(n);
      R.botti = n ? era.filter((_, j) => !via.includes(j)) : era;
    }
    // deve restare qualcuno in gioco, e con la miccia accesa almeno due
    if (bomIn(R).length < (R.s === 1 ? 2 : 1)) {
      R.botti = era;
      return;
    }
    R.alt = null; // l'ultimo botto non è più quello di prima
    if (R.s === 1 && bomFuori(R, R.ha)) bomDai(R, bomProssimo(R, R.ha));
    if (R.s !== 1) bomParte(R);
    return prima;
  },
  // chi se ne va o va in pausa: la bomba salta a un altro, e se resta uno solo si finisce
  uscito: (R, via) => {
    if (R.s === 'fine') return;
    if (bomIn(R).length < 2) {
      if (R.botti.length) return bomFine(R);
      S.view = 'home';
      S.R = null;
      return;
    }
    if (R.s === 1 && R.modo === 'tel') {
      if (R.da && via(R.da)) R.da = null;
      if (R.torna && via(R.torna)) R.torna = null;
      if (via(R.ha)) {
        R.da = R.torna = null;
        bomDai(R, bomProssimo(R, R.ha));
      }
    }
    if (R.s === 0 || R.s === 3) {
      if (R.alt && !P(R.alt)) R.alt = null;
      if (R.parte && via(R.parte)) R.parte = bomProssimo(R, R.parte);
    }
  },
  tic: R => {
    const q = 1 - (R.end - Date.now()) / (R.len * 1000),
      ora = Date.now();
    if (ora < (R.tic || 0)) return;
    R.tic = ora + 950 - 780 * q ** 1.5;
    ticchetta(q);
    document.body.style.setProperty('--tic', (0.15 + q * 0.5).toFixed(2));
    document.body.classList.toggle('tic');
  },
  end: R => {
    scoppio();
    if (R.modo === 'mano') {
      R.s = 2;
      return;
    }
    // la parola contestabile è quella di chi ha appena passato; se la bomba era tornata indietro, è quella che non valeva
    R.di = R.da || (R.torna && R.ha);
    R.alt = R.da || R.torna;
    R.mosse++;
    bomBotto(R, R.ha);
    if (R.alt && (!P(R.alt) || (bomFuori(R, R.alt) && R.alt !== R.top))) R.alt = null;
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  bombaM: v => (S.bombaM = v),
  bombaF: v => {
    S.bomF = +v;
  },
  bombaL: v => {
    S.miccia = v;
  },
  bombaS: v => {
    const [k, x] = v.split('|');
    S.bom[k] = 'vnq'.includes(k) ? +x : x;
  },
  // si accende: il tema appare adesso, come la carta che si gira quando parte il tempo
  bombaV: () => {
    const R = S.R;
    if (R.g !== 'bomba' || (R.s !== 0 && R.s !== 3) || bomFinita(R)) return;
    // chi è arrivato intanto entra adesso, messo come chi sta peggio
    const L = bomIn(R),
      peggio = Math.max(0, ...L.map(i => bomPerse(R, i)));
    for (const p of here())
      if (!R.sq.includes(p.id)) {
        R.sq.push(p.id);
        R.piu[p.id] = peggio;
        R.giri[p.id] = Math.min(...L.map(i => R.giri[i] || 0));
      }
    R.q4 = S.bom.q && R.modo === 'tel' ? [0, 1, 2, 3].map(bomPesca) : null;
    bomTema(R, R.q4 ? R.q4[0] : bomPesca());
    Object.assign(R, { s: 1, da: null, torna: null, alt: null, di: null, rif: 0, prima: null, tic: 0, top: null });
    if (R.modo === 'tel') bomDai(R, R.parte && bomIn(R).includes(R.parte) ? R.parte : bomProssimo(R));
    const f = R.gara === 'botti' ? 1 - R.botti.length / R.tot : bomIn(R).length / R.sq.length,
      [a, b] = { c: [10, 30], m: [10, 60], l: [20, 90], s: [Math.round(8 + 22 * f), Math.round(15 + 75 * f)] }[S.miccia];
    clock(a + rnd(b - a + 1));
  },
  bombaP: v => {
    const R = S.R;
    if (R.g !== 'bomba' || R.s !== 1 || +v !== R.mosse) return; // tocco arrivato tardi
    const chi = R.ha,
      a = R.torna && bomIn(R).includes(R.torna) ? R.torna : bomProssimo(R, chi);
    if (!R.torna) R.rif = 0;
    R.torna = null;
    R.da = chi;
    bomDai(R, a);
    if (R.q4) {
      R.prima = [R.l, R.i];
      bomTema(R, R.q4[rnd(4)]);
    }
    beep(1200, 0.08, 'sine', 0.3);
  },
  // un telefono contesta l'ultima parola, o ci ripensa
  bombaN: v => {
    const R = S.R,
      [m, id] = v.split('|');
    if (R.g !== 'bomba' || +m !== R.mosse || !bomPuo(R, id)) return;
    toggle(R.cont, id);
    if (R.cont.length >= bomServono(R)) bomIndietro(R);
  },
  bombaX: v => {
    const R = S.R;
    if (R.g !== 'bomba' || +v !== R.mosse) return;
    if (R.modo === 'tel') return void bomIndietro(R);
    if (R.s !== 3) return;
    R.botti.pop();
    R.s = 2;
  },
  bombaC: () => {
    const R = S.R;
    if (R.g !== 'bomba' || R.s !== 1) return;
    bomTema(R, bomPesca());
    if (R.q4) R.q4 = [0, 1, 2].map(bomPesca).concat([[R.l, R.i]]);
    R.prima = null;
  },
  // senza telefoni che passano la bomba: si dice a chi è scoppiata, dalla TV o dal suo telefono
  bomba: v => {
    const R = S.R;
    if (R.g !== 'bomba' || R.s !== 2 || !bomIn(R).includes(v)) return;
    R.mosse++;
    bomBotto(R, v);
  },
  bombaI: v => ACT.bomba(v),
  bombaZ: () => {
    if (S.R.g === 'bomba' && S.R.s === 3 && bomFinita(S.R)) bomFine(S.R);
  },
});
