// Gioco: Non ho mai. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/mai.js. Chi le sceglie: js/tv/scelta-frase.js.
// R.si chi l'ha fatto, R.no chi mai. S.mai: quante volte ognuno ha detto sì, per il riepilogo.
const maiRisponde = R => (R.i == null ? others(R.ps[0]) : here()); // se la frase è sua, chi la dice non risponde
G.mai = {
  n: 'Non ho mai',
  min: 2,
  sub: 'Chi l’ha fatto davvero?',
  cerca: 'mai mai io non ho mai',
  ic: 'hand',
  c: '#0f9f95',
  tv: 'Io non ho mai… e tu? Rispondete la verità.',
  telefoni: 1,
  vostre: 'Le frasi',
  how: [
    'Chi è di turno sceglie la frase dal suo telefono: ne usa una pronta, la scrive, oppure la dice a voce.',
    'Ognuno risponde dal telefono se l’ha fatto o no. Senza telefoni, alza la mano chi l’ha fatto.',
    'La TV mostra chi ha detto sì e chi ha detto no. Uno dei sì, a sorpresa, racconta com’è andata, se gli va.',
    'Si vince vivendo: 1 punto a chi l’ha fatto, e un sorso se ha scelto di bere.',
  ],
  frasi: {
    inizio: 'Non ho mai',
    intera: 1,
    togli: /^(io\s+)?non ho mai\s+/i,
    via: () => ACT.maiV(),
  },
  opz: () => [
    quantiOpz('mai', 'Quante frasi', 'Una a testa'),
    [
      'Chi l’ha fatto',
      S.maiS ? 'Prende un punto, e se ha scelto di bere beve un sorso' : 'Prende un punto',
      seg(
        'maiS',
        [
          [1, 'Un punto e un sorso'],
          [0, 'Un punto'],
        ],
        S.maiS,
      ),
    ],
  ],
  init: R => {
    R.ps = draw('mai', 1);
    R.i = vostreDi('mai') ? null : deal('mai');
  },
  view: R => {
    if (sceglieLui(R)) return fraseVista(R) + giroView('mai');
    const f = fraseDi(R)
      ? card(esc(fraseDi(R)), R.i != null && (!R.s || R.b) ? info(R) : '', R.si && R.s === 4 ? 'l svelata' : 'l')
      : '';
    if (R.s === 0)
      return `${cast(['Tocca a'])}${f || mid('Inventa una frase: «Non ho mai…»')}${row(btn('maiV', R.i == null ? 'Frase detta, si risponde' : 'Si risponde', 'pri'), frasePronta(R))}${giroView('mai')}`;
    const t = f || (R.b ? big(`Ascoltate ${N(R.ps[0])}`, 'l') : mid(`La frase di <b>${N(R.ps[0])}</b>`));
    if (R.s === 2)
      return R.b
        ? `${t}${votoView(R)}`
        : `${t}${mid('Alzi la mano chi l’ha fatto, e toccate i nomi')}${pick(maiRisponde(R))}${btn('maiM', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`;
    const L = R.si,
      sorso = S.maiS ? L.filter(i => P(i)?.beve) : [];
    return `${t}<div class="halves"><div>${big('L’ha fatto')}<p class="n" data-conta="${L.length}">${L.length}</p><div class="row ${L.length > 6 ? 'many' : ''}">${arrivano(L)}</div></div><div>${big('Mai')}<p class="n" data-conta="${R.no.length}">${R.no.length}</p><div class="row ${R.no.length > 6 ? 'many' : ''}">${arrivano(R.no)}</div></div></div>${mid(
      !L.length
        ? 'Siete tutti dei santi. O dei bugiardi.'
        : L.length === 1
          ? `Solo <b>${N(L[0])}</b>! Adesso lo devi raccontare.`
          : `${R.no.length ? '' : 'Tutti! '}<b>${N(R.chi)}</b>, raccontaci com’è andata`,
      'dopo',
    )}${sorso.length ? mid(`${sorso.length > 1 ? 'Bevono' : 'Beve'} un sorso <b>${NN(sorso)}</b>`, 'mu') : ''}${giroFine('mai', 'Il prossimo')}${S.maiN > 3 ? btn('maiR', ico('trophy') + 'Chi ha vissuto di più', 'sm') : ''}`;
  },
  svela: () => suspense('La verità, adesso'),
  // il risultato anche sul telefono: a chi tocca raccontare, e chi beve
  mio: (R, id) => {
    const L = R.si;
    if (R.s !== 4 || !L?.includes(id)) return null;
    return [
      L.length === 1 ? 'Solo tu!' : R.chi === id ? 'Racconta tu' : 'L’hai fatto anche tu',
      [
        L.length === 1 || R.chi === id ? 'Adesso vogliono sapere com’è andata.' : `Racconta ${name(R.chi)}.`,
        S.maiS && P(id)?.beve ? 'E bevi un sorso.' : '',
      ]
        .filter(Boolean)
        .join('\n'),
    ];
  },
  tel: fraseTel,
  voto: fraseScritta,
  chiuso: (R, b) => {
    R.sel = Object.keys(b.v).filter(i => b.v[i] === 's');
    R.no = Object.keys(b.v).filter(i => b.v[i] === 'n');
    svela(R, 'maiF');
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  maiS: v => {
    S.maiS = +v;
  },
  maiV: () => {
    const R = S.R,
      w = maiRisponde(R);
    R.s = 2;
    if (conTel(w).length || S.prova)
      apriVoto(R, {
        t: fraseDi(R) || 'Tu l’hai mai fatto?',
        s: fraseDi(R) ? 'E tu? La verità.' : `La frase la dice a voce ${name(R.ps[0])}.`,
        es: R.i == null ? undefined : tx(R).es,
        who: w,
        barre: 1,
        o: [
          ['s', 'Io sì'],
          ['n', 'Mai'],
        ],
      });
  },
  maiM: () => {
    const R = S.R;
    ripensabile(R);
    R.no = maiRisponde(R)
      .map(p => p.id)
      .filter(i => !R.sel.includes(i));
    ACT.maiF();
  },
  maiF: () => {
    const R = S.R;
    R.si = R.sel.filter(P);
    R.sel = [];
    R.chi = R.si[rnd(R.si.length)];
    if (!S.prova) {
      R.si.forEach(i => (S.mai[i] = (S.mai[i] || 0) + 1));
      S.maiN++;
    }
    award(R.si.map(i => [i, 1]));
    R.s = 4;
  },
  maiR: () => {
    const L = here().sort((a, b) => (S.mai[b.id] || 0) - (S.mai[a.id] || 0)),
      d = $('#regole');
    d.innerHTML = `<h2>Chi ha vissuto di più</h2><p class="mu">Quante volte ha detto «io sì», su ${S.maiN} frasi</p><div class="gradu ${L.length > 8 ? 'due2' : ''}" style="--r:${Math.ceil(L.length / 2)}">${L.map((p, k) => `<div class="${k ? '' : 'primo'}">${av(p.id)}<span class="g">${esc(p.name)}</span><b>${S.mai[p.id] || 0}</b></div>`).join('')}</div><form method="dialog"><button class="btn pri">Chiudi</button></form>`;
    d.showModal();
    return 2;
  },
});
