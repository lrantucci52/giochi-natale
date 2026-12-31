// Gioco: Chi è più probabile che…. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/probabile.js. Chi le sceglie: js/tv/scelta-frase.js.
// Due modi, scelti prima (S.proM): votano tutti, oppure uno sceglie e gli altri indovinano (R.uno, js/giochi/probabile-uno.js).
// R.ct i voti di ognuno, R.top i più votati. La classifica si svela dal basso (js/tv/rivela.js), poi chi è primo si difende.
const probHow = [
  'A turno uno sceglie la frase dal suo telefono: ne usa una pronta, la scrive, oppure la dice a voce.',
  'Ognuno vota in segreto la persona più adatta, anche se stesso, dal telefono. Senza telefoni si indica al tre.',
  'La TV svela la classifica dal basso, fino al primo posto.',
  'Chi è primo ha {tempo} per difendersi.',
  '1 punto a chi ha votato la persona più votata, 2 se quella persona si è votata da sola.',
];
G.probabile = {
  n: 'Chi è più probabile che…',
  sub: 'Votate uno di voi',
  cerca: 'propenso più probabile voto classifica indovina scelta',
  ic: 'pointer',
  c: '#e08600',
  get tv() {
    return S.proM ? 'Uno sceglie in segreto. Voi indovinate chi.' : 'Chi di voi è il più adatto? Votate.';
  },
  telefoni: 1,
  vostre: 'Le frasi',
  tempi: { s: 'Per difendersi, a chi è primo', L: [15, 30, 60], base: 15, via: () => !!S.proM },
  // chi indovina gioca per i punti: di partenza è in gara
  punta: () => !!S.proM,
  senzaGuida: () => !!S.proM,
  get how() {
    return S.proM ? ProbUno.how : probHow;
  },
  opz: () => [
    [
      'Come si vota',
      S.proM ? 'Uno sceglie in segreto, gli altri indovinano chi ha scelto' : 'Ognuno dice la sua, e conta la persona più votata',
      seg(
        'proM',
        [
          [0, 'Tutti insieme'],
          [1, 'Uno alla volta'],
        ],
        S.proM,
      ),
    ],
    ...(anyTel() && !S.proM
      ? [
          [
            'Il voto',
            S.proV
              ? 'Alla fine si vede chi ha votato la persona al primo posto'
              : inGara('probabile')
                ? 'I nomi non si dicono, ma dai punti qualcosa si può capire'
                : 'Nessuno saprà chi ha votato chi',
            seg(
              'proV',
              [
                [0, 'Segreto'],
                [1, 'Alla fine si vede'],
              ],
              S.proV,
            ),
          ],
        ]
      : []),
    S.proM
      ? sorsoOpz('probabile', 'Chi viene scelto', 'Un sorso alla persona scelta, se beve')
      : sorsoOpz('probabile', 'Chi è primo', 'Un sorso a chi prende più voti, se ha scelto di bere'),
  ],
  frasi: {
    inizio: 'Chi è più probabile che',
    togli: /^(chi è più probabile\s+)?(che\s+)?/i,
    via: () => ACT.prob(),
  },
  init: R => {
    R.ps = draw('probabile', 1);
    R.uno = S.proM;
    R.i = vostreDi('probabile') ? null : deal('probabile');
  },
  tel: fraseTel,
  voto: fraseScritta,
  view: R => {
    if (sceglieLui(R)) return fraseVista(R);
    if (R.uno) return ProbUno.view(R);
    const detta = fraseDi(R),
      f = detta
        ? card(esc(detta) + '?', R.i != null && (!R.s || R.b) ? info(R) : '', R.s ? 'l' : '')
        : big(R.s && tel(R.ps[0]) ? `Ascoltate ${N(R.ps[0])}` : 'La frase la dite voi', 'l'),
      testa =
        R.s === 4 && detta
          ? mid(`Chi è più probabile che <b>${esc(detta)}</b>?`)
          : `${mid('Chi è più probabile che…', 'mu')}${f}`;
    if (R.s === 0) return `${testa}${row(btn('prob', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), frasePronta(R))}`;
    if (R.s === 1) return testa + count();
    if (R.s === 2)
      return R.b
        ? testa + votoView(R)
        : `${testa}${mid('Chi ha più dita puntate addosso?')}${pick(here())}${R.sel.length ? btn('dita', 'Conferma', 'pri') : btn('next', 'Salta')}`;
    if (R.s === 'podio') return `${testa}${podioView(R)}`;
    if (R.s === 3)
      return `${testa}${mid(`<b>${NN(R.top)}</b> ha più dita addosso. Chi l’ha indicato?`)}${difesa(R)}${pick(here())}${btn('dita2', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`;
    if (R.s === 'riepilogo') return probRiepilogo();
    const fine = `${again()}${S.frasi.length > 2 ? btn('probR', ico('trophy') + 'Il riepilogo', 'sm') : ''}`;
    if (!R.top.length) return `${testa}${big('Nessun voto')}${fine}`;
    return R.ct
      ? `${testa}<div class="verdetto"><div class="eletto"><div class="facce f${Math.min(R.top.length, 3)}">${R.top.slice(0, 3).map(av).join('')}</div><p class="big ${R.top.length > 1 ? 'l' : ''}">${NN(R.top)}</p>${mid(`${R.ct[R.top[0]]} ${R.ct[R.top[0]] === 1 ? 'voto' : 'voti'} su ${R.tot}`, 'mu')}${probChi(R)}${sorsoView(R, R.top)}${difesa(R)}</div>${R.fila.length > 1 ? podioView(R, 5) : ''}</div>${fine}`
      : `${testa}${big(NN(R.top))}${sorsoView(R, R.top)}${difesa(R)}${fine}`;
  },
  telVoto: (R, id) => (R.uno && id === R.ps[0] ? ProbUno.suo(R) : null),
  svela: R => volto(R.ps[0]) + suspense('Ha scelto'),
  mio: (R, id) =>
    R.uno
      ? ProbUno.mio(R, id)
      : R.s === 4 && R.top.includes(id)
        ? [
            'Hanno scelto te!',
            [R.end || R.rest != null ? 'Difenditi ad alta voce.' : '', sorsoTel(R, R.top, id)].filter(Boolean).join('\n'),
          ]
        : null,
  chiuso: (R, b) => {
    if (R.uno) return ProbUno.chiuso(R, b);
    R.ct = conta(b);
    R.vt = b.v;
    R.tot = Object.keys(b.v).length;
    R.top = primi(R.ct);
    if (R.top.length) podioInizia(R);
    else R.s = 4;
  },
  end: R => {
    if (R.s === 'podio') {
      if (podioAvanti(R)) return;
      R.s = 4;
      probSegna(R);
      festa();
      award(
        Object.entries(R.vt)
          .filter(([, v]) => R.top.includes(v))
          .map(([i, v]) => [i, v === i ? 2 : 1]),
        undefined,
        !R.pal,
      );
      return clock(tempoDi('probabile'));
    }
    if (R.s > 2) return buzz(); // finita la difesa: si resta qui
    R.s = 2;
    beep(990, 0.4);
  },
};
// chi ha votato la persona al primo posto, se si è scelto di farlo vedere. Vale la scelta fatta prima di votare
const probChi = R => {
  const L = R.pal && R.top.length === 1 ? Object.keys(R.vt).filter(i => P(i) && R.vt[i] === R.top[0]) : [];
  return L.length ? mid(`Voto di <b>${NN(L)}</b>`, 'mu') : '';
};
// l: se la frase va bene anche nella «Serata soft», per il riepilogo. Di quelle scritte da voi non si può sapere
const probSegna = R => {
  R.top.forEach(i => (S.dita[i] = (S.dita[i] || 0) + 1));
  S.frasi = [
    ...S.frasi,
    { t: fraseDi(R) || '', top: R.top, l: R.i != null ? tx(R).l : S.sera === 's' ? 's' : 'h', n: R.ct?.[R.top[0]] || 0 },
  ].slice(-60);
};
// un po' di tempo a chi è stato votato, che partono da soli
const difesa = R =>
  !R.top.length
    ? ''
    : R.end || R.rest != null
      ? mid(R.top.length > 1 ? 'Difendetevi!' : 'Difenditi!') + time('breve')
      : mid('Tempo!', 'mu');
// chi è stato il più votato, quante volte e per che cosa
const probRiepilogo = () => {
  const chi = [...new Set(S.frasi.flatMap(x => x.top))]
    .filter(P)
    .map(i => [i, S.frasi.filter(x => x.top.includes(i))])
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 5);
  return `${big('Che cosa pensano di voi', 'l')}<div class="riepilogo">${chi
    .map(
      ([i, L]) =>
        `<div>${av(i)}<div><b>${N(i)}</b><span class="mu"> ${L.length === 1 ? 'una volta' : L.length + ' volte'} al primo posto</span><p>${
          [...L]
            .filter(x => x.t && adatta(x))
            .sort((a, b) => b.n - a.n)
            .slice(0, 2)
            .map(x => `…${esc(x.t)}`)
            .join('<br>') || (L.some(x => x.t) ? '' : 'Per una frase vostra')
        }</p></div></div>`,
    )
    .join('')}</div>${again()}`;
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  proV: v => {
    S.proV = +v;
  },
  probR: () => {
    basta(S.R);
    S.R.s = 'riepilogo';
  },
  prob: () => {
    const R = S.R;
    if (anyTel() || S.prova) {
      R.s = 2;
      if (R.uno) return ProbUno.apri(R);
      R.pal = S.proV;
      apriVoto(R, {
        t: fraseDi(R) ? `Chi è più probabile che ${fraseDi(R)}?` : 'Chi è più probabile che…',
        s: `${fraseDi(R) ? '' : `La frase la dice a voce ${name(R.ps[0])}. `}${R.pal ? 'Alla fine si vede chi ha votato il primo.' : 'Il voto è segreto.'} Puoi scegliere anche te.`,
        es: R.i == null ? undefined : tx(R).es,
        who: here(),
        barre: 2,
        nomi: 1,
        o: gente(here()),
      });
    } else {
      R.s = 1;
      clock(3);
    }
  },
  dita: () => {
    const R = S.R;
    R.top = R.sel;
    R.sel = [];
    probSegna(R);
    R.s = 3;
    clock(tempoDi('probabile'));
  },
  dita2: () => {
    const R = S.R;
    ripensabile(R);
    award(R.sel.map(i => [i, R.top.includes(i) ? 2 : 1]));
    R.s = 4;
  },
});
