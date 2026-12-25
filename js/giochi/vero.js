// Gioco: Vero o falso. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/vero.js.
G.vero = {
  n: 'Vero o falso',
  min: 2,
  sub: 'Smascherate chi racconta',
  ic: 'message-circle-question-mark',
  c: '#ff453a',
  tv: 'Racconta una cosa su di te: vera o inventata?',
  vostre: 'Che cosa raccontare',
  tempi: { s: 'Per fare domande a chi racconta', L: [30, 60, 90], base: 30 },
  how: [
    'Una persona estratta dice una frase su di sé, vera o inventata. Con il telefono segna in segreto se è vera.',
    'Gli altri le fanno domande per {tempo}.',
    'Poi tutti votano: dal telefono, oppure pollice su o giù.',
    '1 punto a chi indovina. Se sbaglia più della metà, 2 punti a chi ha raccontato.',
  ],
  opz: () => [quantiOpz('vero', 'Quanti raccontano', 'Uno alla volta')],
  init: R => {
    R.ps = draw('vero', 1);
  },
  view: R => {
    const a = R.ps[0],
      A = N(a);
    return R.s === 0
      ? `${cast(['Tocca a'])}${tel(a) ? mid(R.ver == null ? 'Di’ una cosa su di te, vera o inventata. Sul telefono segna in segreto se è vera' : 'Verità registrata: adesso dilla a tutti', 'mu') : ''}${R.i == null ? '' : card(tx(R).t, tel(a) ? '' : info(R), 'l')}${row(btn('timer', 'Frase detta, via alle domande', 'pri', tempoDi('vero')), frasePronta(R))}${giroView('vero')}`
      : R.s === 1
        ? `${mid(`Fate domande a <b>${A}</b>`)}${time()}${row(btn('veroV', 'Si vota', 'pri'))}`
        : R.s === 2
          ? R.b
            ? big('Vero o falso?', 'l') + votoView(R)
            : `${big('Pollice su o giù?')}${mid(`${A}, svela la verità. Poi toccate chi ha indovinato.`)}${pick(others(a))}${btn('veroM', R.sel.length ? 'Conferma' : 'Non ha indovinato nessuno', 'pri')}`
          : R.s === 3
            ? `${mid(`${A}, è il momento della verità`)}${R.ver == null ? row(btn('veroS', 'Era vero', 'pri', 1), btn('veroS', 'Era falso', 'pri', 0)) : btn('veroS', 'Svela', 'pri', R.ver ? 1 : 0)}`
            : `${R.ver != null ? big(R.ver ? 'Era vero' : 'Era falso') : ''}${mid(R.sel.length ? 'Hanno indovinato' : 'Non ha indovinato nessuno', 'mu')}<div class="row many">${arrivano(R.sel)}</div>${R.top ? mid(seGara(`2 punti a <b>${A}</b>, che ha ingannato più di metà gruppo`, `<b>${A}</b> ha ingannato più di metà gruppo`)) : ''}${giroFine('vero', 'Il prossimo')}`;
  },
  tel: (R, id) =>
    id === R.ps[0] && R.s === 3
      ? {
          v: 'parola',
          k: 'vs' + R.id,
          t: 'È il momento della verità',
          w: 'La tua frase era…',
          b:
            R.ver == null
              ? [
                  ['veroS', 1, 'Vera', 'pri'],
                  ['veroS', 0, 'Falsa', 'pri'],
                ]
              : [['veroS', R.ver ? 1 : 0, 'Svela', 'pri']],
        }
      : id === R.ps[0] && R.s < 2
        ? {
            v: 'scegli',
            k: 'ver' + R.id,
            t: 'La tua frase è…',
            s: R.s
              ? 'Lo sai solo tu. Gli altri lo scoprono alla fine.'
              : 'Di’ ad alta voce una cosa su di te, vera o inventata. Qui segna com’è: non lo vede nessuno.',
            o: [
              [true, 'Vera'],
              [false, 'Falsa'],
            ],
            my: R.ver ?? null,
            ...(R.i == null ? {} : { sp: tx(R).t, es: tx(R).es }),
            b: [
              ...(R.ver == null
                ? []
                : R.s
                  ? [['veroV', '', 'Basta domande, si vota', 'pri']]
                  : [['timer', tempoDi('vero'), 'Frase detta, via alle domande', 'pri']]),
              ...(R.s ? [] : [['hint', '', R.i == null ? 'Suggeriscimi una frase' : 'Un’altra', '']]),
            ],
          }
        : id === R.ps[0] && R.s === 2 && R.b
          ? attendi('Votano gli altri', 'Faccia impassibile: poi sveli tu.')
          : null,
  mio: (R, id) => {
    if (R.s !== 4 || !R.vt) return null;
    const era = `Era ${R.ver ? 'vera' : 'falsa'}.`;
    if (id === R.ps[0]) return R.nv ? [R.top ? 'Ci sono cascati!' : 'Non ci sono cascati', ''] : null;
    return R.vt[id] ? [R.sel.includes(id) ? 'Indovinato!' : `${name(R.ps[0])} ti ha fregato!`, era] : null;
  },
  suo: R => (R.s === 0 ? [[R.ps[0], 'timer']] : []),
  voto: (R, id, k, v) => {
    if (k === 'ver' + R.id && id === R.ps[0] && R.s < 2) R.ver = !!v;
  },
  chiuso: (R, b) => {
    R.vt = b.v;
    R.s = 3;
  },
  svela: R => `${mid(`La frase di ${N(R.ps[0])} era`, 'mu')}<p class="big forse"><span>Vera</span><span>Falsa</span></p>`,
  end: () => ACT.veroV(),
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  veroV: () => {
    const R = S.R;
    basta(R);
    R.s = 2;
    const w = others(R.ps[0]);
    if (conTel(w).length)
      apriVoto(R, {
        t: `La frase di ${name(R.ps[0])} è…`,
        who: w,
        o: [
          ['v', 'Vera'],
          ['f', 'Falsa'],
        ],
      });
  },
  veroS: v => {
    const R = S.R;
    R.ver = !!+v;
    svela(R, 'veroF', 1.8);
  },
  veroF: () => {
    const R = S.R;
    R.sel = Object.keys(R.vt).filter(i => (R.vt[i] === 'v') === R.ver);
    R.nv = Object.keys(R.vt).length;
    ACT.veroP();
  },
  veroM: () => {
    S.R.nv = others(S.R.ps[0]).length;
    ACT.veroP();
  },
  veroP: () => {
    const R = S.R;
    R.top = R.nv > 0 && R.nv - R.sel.length > R.nv / 2;
    award([...R.sel.map(i => [i, 1]), ...(R.top ? [[R.ps[0], 2]] : [])]);
    R.s = 4;
  },
});
