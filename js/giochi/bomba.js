// Gioco: La bomba. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/bomba.js.
// Con i telefoni la bomba passa da uno schermo all'altro (R.sq chi gioca, R.ha chi ce l'ha); senza, si passa un mandarino.
const bombaOra = R => {
  // il più lontano possibile dall'ultima volta: tocca a tutti, ma non si sa a chi
  const L = R.sq.filter(i => P(i) && !P(i).off && tel(i) && i !== R.ha),
    n = R.giri || (R.giri = {}),
    m = Math.min(...L.map(i => n[i] || 0)),
    x = L.filter(i => (n[i] || 0) === m);
  R.ha = x.length ? x[rnd(x.length)] : R.ha;
  n[R.ha] = (n[R.ha] || 0) + 1;
  R.mosse = (R.mosse || 0) + 1;
};
const bombaPaga = R => {
  if (S.bomF) R.m = TESTI.penitenze.indexOf(unoDi(TESTI.penitenze));
};
const bombaTel = () => conTel(here()).length > 2;
G.bomba = {
  n: 'La bomba',
  min: 2,
  sub: 'Passala prima del botto',
  cerca: 'parole categoria mandarino',
  ic: 'bomb',
  c: '#ff453a',
  tv: 'Di’ una parola della categoria e passa la bomba.',
  how: [
    'La TV dà una categoria. Chi ha la bomba dice una cosa di quella categoria e la passa.',
    'Con i telefoni la bomba salta da uno schermo all’altro: dilla ad alta voce, poi tocca «Passa». Senza telefoni passatevi un mandarino.',
    'Non si ripete una parola già detta. Se gli altri non la accettano, ne dici un’altra.',
    'Il tempo è segreto, ma il ticchettio accelera. Chi ha la bomba in mano al botto perde 1 punto.',
  ],
  telefoni: 1,
  opz: () => [
    [
      'La bomba',
      bombaTel()
        ? 'Salta da uno schermo all’altro, oppure passate un oggetto'
        : 'Con almeno 3 telefoni può saltare da uno schermo all’altro',
      bombaTel()
        ? seg(
            'bombaM',
            [
              ['tel', 'Sui telefoni'],
              ['mano', 'Un mandarino'],
            ],
            S.bombaM,
          )
        : '<b>Un mandarino</b>',
    ],
    [
      'La miccia',
      'Il momento esatto resta segreto',
      seg(
        'bombaL',
        [
          ['c', 'Corta'],
          ['m', 'Media'],
          ['l', 'Lunga'],
        ],
        S.miccia,
      ),
    ],
    [
      'Al botto',
      S.bomF ? 'Un punto in meno e una mini penitenza' : 'Chi ha la bomba in mano perde un punto',
      seg(
        'bombaF',
        [
          [0, 'Un punto in meno'],
          [1, 'Anche penitenza'],
        ],
        S.bomF,
      ),
    ],
    ['Volume', 'Si deve sentire il ticchettio', audioView()],
  ],
  init: R => {
    R.i = deal('bomba');
    R.modo = bombaTel() ? S.bombaM : 'mano';
  },
  view: R =>
    R.s === 0
      ? `${mid('La categoria è', 'mu')}${card(tx(R).t)}${mid(R.modo === 'tel' ? 'La bomba salta da un telefono all’altro: teneteli in mano' : 'Prendete un mandarino: passa di mano in mano', 'mu')}${row(btn('bombaV', 'Accendi la miccia', 'pri'), unaltra())}`
      : R.s === 1
        ? `${card(tx(R).t, '', 'l')}${R.modo === 'tel' ? `<div class="mano viva">${av(R.ha)}<p class="big">${N(R.ha)}</p></div>${mid('ha la bomba: dilla e passala', 'mu')}${btn('bombaP', 'Passa', '', R.mosse)}` : `<div class="miccia">${ico('bomb')}</div>${mid('Dilla e passa il mandarino')}`}`
        : R.s === 2
          ? `<p class="big boom">BOOM!</p>${mid('Chi ha il mandarino in mano?')}${pick(here(), 'bomba')}`
          : `<p class="big boom">BOOM!</p>${mid('È scoppiata in mano a')}<div class="mano">${av(R.top)}<p class="big">${N(R.top)}</p></div>${R.m == null ? '' : `${mid('Mini penitenza', 'mu')}${card(TESTI.penitenze[R.m].t, '', 'l')}${btn('miniN', 'Cambia penitenza', 'sm')}`}${again()}`,
  fa: R => R.s === 1 && 'passa la bomba',
  tel: (R, id) => {
    if (R.s === 0)
      return R.modo === 'tel'
        ? { v: 'attesa', t: 'La bomba', s: 'Tieni il telefono in mano: tra poco può arrivare da te.' }
        : null;
    if (R.s === 1 && R.modo === 'tel')
      return id === R.ha
        ? { v: 'bomba', k: `bo${R.id}.${R.mosse}`, t: tx(R).t, b: [['bombaP', R.mosse, 'Detta! Passa']] }
        : { v: 'attesa', t: `Ce l’ha ${name(R.ha)}`, s: tx(R).t };
    if (R.s > 1)
      return {
        v: 'botto',
        k: `bb${R.id}`,
        t: R.top === id ? 'È scoppiata in mano a te!' : R.top ? `È scoppiata in mano a ${name(R.top)}` : '',
        tu: R.top === id,
      };
    return null;
  },
  // chi ha la bomba perde il telefono o va via: la bomba salta da sola
  senza: R => R.s === 1 && R.modo === 'tel' && bombaOra(R),
  uscito: (R, via) => {
    if (R.s === 1 && R.modo === 'tel' && via(R.ha)) bombaOra(R);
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
    if (R.modo === 'tel') {
      R.top = R.ha;
      give([R.ha], -1);
      bombaPaga(R);
      R.s = 3;
    } else R.s = 2;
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
  bombaV: () => {
    const R = S.R;
    R.s = 1;
    if (R.modo === 'tel') {
      R.sq = conTel(here()).map(p => p.id);
      bombaOra(R);
    }
    {
      const [a, b] = { c: [12, 25], m: [25, 60], l: [50, 100] }[S.miccia];
      clock(a + rnd(b - a + 1));
    }
  },
  bombaP: v => {
    if (S.R.s !== 1 || +v !== S.R.mosse) return; // tocco arrivato tardi
    bombaOra(S.R);
    beep(1200, 0.08, 'sine', 0.3);
  },
  bomba: v => {
    S.R.top = v;
    give([v], -1);
    bombaPaga(S.R);
    S.R.s = 3;
  },
});
