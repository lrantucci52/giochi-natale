// Gioco: Vero o falso. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/vero.js.
G.vero = {
  n: 'Vero o falso',
  min: 2,
  sub: 'Smascherate chi racconta',
  ic: 'message-circle-question-mark',
  c: '#ff6a58',
  tv: 'Racconta una cosa su di te: vera o inventata?',
  vostre: 'Che cosa raccontare',
  tempi: { s: 'Per fare domande a chi racconta', L: [30, 60, 90], base: 30 },
  how: [
    'Una persona estratta dice una frase su di sé, vera o inventata. Con il telefono segna in segreto se è vera.',
    'Gli altri le fanno domande per {tempo}.',
    'Poi tutti votano: dal telefono, oppure pollice su o giù.',
    'Se scegliete «Due verità e una bugia», le frasi sono tre e gli altri cercano la bugia.',
    '1 punto a chi indovina. Se sbaglia più della metà, 2 punti a chi ha raccontato.',
  ],
  opz: () => [
    inFondo([
      'Quante frasi',
      S.verT ? 'Tre frasi a testa: gli altri cercano la bugia' : 'Una frase a testa, vera o inventata',
      seg(
        'verT',
        [
          [0, 'Una'],
          [1, 'Due verità e una bugia'],
        ],
        S.verT,
      ),
    ]),
    quantiOpz('vero', 'Quanti raccontano', 'Uno alla volta'),
  ],
  init: R => {
    R.ps = draw('vero', 1);
    R.tre = S.verT ? 1 : 0;
  },
  view: R => {
    const a = R.ps[0],
      A = N(a);
    return R.s === 0
      ? `${cast(['Tocca a'])}${tel(a) ? mid(R.tre ? (R.ver == null ? 'Pensa a due cose vere su di te e a una inventata. Sul telefono segna in segreto qual è la bugia' : 'Bugia registrata: adesso di’ le tre frasi a tutti') : R.ver == null ? 'Di’ una cosa su di te, vera o inventata. Sul telefono segna in segreto se è vera' : 'Verità registrata: adesso dilla a tutti', 'mu') : R.tre ? mid('Di’ tre frasi su di te: due vere e una inventata', 'mu') : ''}${R.i == null ? '' : card(tx(R).t, tel(a) ? '' : info(R), 'l')}${row(btn('timer', R.tre ? 'Dette, via alle domande' : 'Frase detta, via alle domande', 'pri', tempoDi('vero')), R.tre ? '' : frasePronta(R))}${giroView('vero')}`
      : R.s === 1
        ? `${mid('Fate domande a', 'mu')}${volto(a)}${time()}${row(btn('veroV', 'Si vota', 'pri'))}`
        : R.s === 2
          ? R.b
            ? big(R.tre ? 'Qual è la bugia?' : 'Vero o falso?', 'l') + votoView(R)
            : `${big(R.tre ? 'Una, due o tre dita?' : 'Pollice su o giù?')}${mid(`${A}, svela la ${R.tre ? 'bugia' : 'verità'}. Poi toccate chi ha indovinato.`)}${pick(others(a))}${btn('veroM', R.sel.length ? 'Conferma' : 'Non ha indovinato nessuno', 'pri')}`
          : R.s === 3
            ? `${volto(a)}${mid('È il momento della verità')}${R.ver == null ? `${R.tre ? mid('Qual era la bugia?') : ''}${row(...veroScelte(R).map(([v, t]) => btn('veroS', R.tre ? t : `Era ${v ? 'vero' : 'falso'}`, 'pri', +v)))}` : btn('veroS', 'Svela', 'pri', +R.ver)}`
            : `${volto(a)}${R.ver != null ? timbrata(R.tre ? `La bugia era ${VERO_TRE[R.ver - 1]}` : R.ver ? 'Era vero' : 'Era falso', !R.tre && R.ver) : ''}${mid(R.sel.length ? 'Hanno indovinato' : 'Non ha indovinato nessuno', 'mu')}<div class="row many">${arrivano(R.sel)}</div>${R.top ? mid(seGara(`2 punti a <b>${A}</b>, che ha ingannato più di metà gruppo`, `<b>${A}</b> ha ingannato più di metà gruppo`)) : ''}${giroFine('vero', 'Il prossimo')}`;
  },
  tel: (R, id) =>
    id === R.ps[0] && R.s === 3
      ? {
          v: 'parola',
          k: 'vs' + R.id,
          t: 'È il momento della verità',
          w: R.tre ? 'La bugia era…' : 'La tua frase era…',
          b: R.ver == null ? veroScelte(R).map(([v, t]) => ['veroS', +v, t, 'pri']) : [['veroS', +R.ver, 'Svela', 'pri']],
        }
      : id === R.ps[0] && R.s < 2
        ? {
            v: 'scegli',
            k: 'ver' + R.id,
            t: R.tre ? 'La bugia è…' : 'La tua frase è…',
            s: R.s
              ? 'Lo sai solo tu. Gli altri lo scoprono alla fine.'
              : R.tre
                ? 'Di’ ad alta voce tre cose su di te: due vere e una inventata. Qui segna la bugia: non lo vede nessuno.'
                : 'Di’ ad alta voce una cosa su di te, vera o inventata. Qui segna com’è: non lo vede nessuno.',
            o: veroScelte(R),
            my: R.ver ?? null,
            ...(R.i == null ? {} : { sp: tx(R).t, es: tx(R).es }),
            b: [
              ...(R.ver == null
                ? []
                : R.s
                  ? [['veroV', '', 'Basta domande, si vota', 'pri']]
                  : [['timer', tempoDi('vero'), R.tre ? 'Dette, via alle domande' : 'Frase detta, via alle domande', 'pri']]),
              ...(R.s || R.tre ? [] : [['hint', '', R.i == null ? 'Suggeriscimi una frase' : 'Un’altra', '']]),
            ],
          }
        : id === R.ps[0] && R.s === 2 && R.b
          ? attendi('Votano gli altri', 'Faccia impassibile: poi sveli tu.')
          : null,
  mio: (R, id) => {
    if (R.s !== 4 || !R.vt) return null;
    const era = R.tre ? `La bugia era ${VERO_TRE[R.ver - 1]}.` : `Era ${R.ver ? 'vera' : 'falsa'}.`;
    if (id === R.ps[0]) return R.nv ? [R.top ? 'Ci sono cascati!' : 'Non ci sono cascati', ''] : null;
    return R.vt[id] ? [R.sel.includes(id) ? 'Indovinato!' : `${name(R.ps[0])} ti ha fregato!`, era] : null;
  },
  suo: R => (R.s === 0 ? [[R.ps[0], 'timer']] : []),
  voto: (R, id, k, v) => {
    if (k === 'ver' + R.id && id === R.ps[0] && R.s < 2 && veroScelte(R).some(x => x[0] === v)) R.ver = v;
  },
  chiuso: (R, b) => {
    R.vt = b.v;
    R.s = 3;
  },
  svela: R =>
    R.tre
      ? volto(R.ps[0]) + suspense('La sua bugia era')
      : `${volto(R.ps[0])}${mid('La sua frase era', 'mu')}<p class="big forse"><span>Vera</span><span>Falsa</span></p>`,
  end: () => ACT.veroV(),
};
// R.ver che cosa ha segnato chi racconta: vera o falsa, oppure con tre frasi (R.tre) qual è la bugia, 1, 2 o 3
const VERO_TRE = ['la prima', 'la seconda', 'la terza'];
const veroScelte = R =>
  R.tre
    ? [
        [1, 'La prima'],
        [2, 'La seconda'],
        [3, 'La terza'],
      ]
    : [
        [true, 'Vera'],
        [false, 'Falsa'],
      ];

/* azioni dei pulsanti */
Object.assign(ACT, {
  verT: v => {
    S.verT = +v;
  },
  veroV: () => {
    const R = S.R;
    basta(R);
    R.s = 2;
    const w = others(R.ps[0]);
    if (conTel(w).length)
      apriVoto(R, {
        t: R.tre ? `Qual è la bugia di ${name(R.ps[0])}?` : `La frase di ${name(R.ps[0])} è…`,
        who: w,
        o: R.tre
          ? veroScelte(R)
          : [
              ['v', 'Vera'],
              ['f', 'Falsa'],
            ],
      });
  },
  veroS: v => {
    const R = S.R;
    if (R.ver == null) ripensabile(R);
    R.ver = R.tre ? +v : !!+v;
    svela(R, 'veroF', 1.8);
  },
  veroF: () => {
    const R = S.R;
    R.sel = Object.keys(R.vt).filter(i => (R.tre ? R.vt[i] : R.vt[i] === 'v') === R.ver);
    R.nv = Object.keys(R.vt).length;
    ACT.veroP();
  },
  veroM: () => {
    ripensabile(S.R);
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
