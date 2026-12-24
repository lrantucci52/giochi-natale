// Gioco: Non ho mai. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/mai.js.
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
    'Una persona estratta legge la frase sulla TV. Se preferite inventarle voi, lo scegliete prima di partire.',
    'Ognuno risponde dal telefono se l’ha fatto o no. Senza telefoni, alza la mano chi l’ha fatto.',
    'La TV mostra chi ha detto sì e chi ha detto no. Uno dei sì, a sorpresa, racconta com’è andata, se gli va.',
    'Si vince vivendo: 1 punto a chi l’ha fatto.',
  ],
  opz: () => [quantiOpz('mai', 'Quante frasi', 'Una a testa')],
  init: R => {
    R.ps = draw('mai', 1);
    R.i = S.vostre.mai ? null : deal('mai');
  },
  view: R => {
    const f = R.i == null ? '' : card(tx(R).t, R.s ? '' : info(R), 'l');
    if (R.s === 0)
      return `${cast(['Tocca a'])}${f || mid('Inventa una frase: «Non ho mai…»')}${row(btn('maiV', R.i == null ? 'Frase detta, si risponde' : 'Si risponde', 'pri'), frasePronta(R))}${giroView('mai')}`;
    const t = f || mid(`La frase di <b>${N(R.ps[0])}</b>`);
    if (R.s === 2)
      return R.b
        ? `${t}${votoView(R)}`
        : `${t}${mid('Alzi la mano chi l’ha fatto, e toccate i nomi')}${pick(maiRisponde(R))}${btn('maiM', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`;
    const L = R.si;
    return `${t}<div class="halves"><div>${big('L’ha fatto')}<p class="n" data-conta="${L.length}">${L.length}</p><div class="row ${L.length > 6 ? 'many' : ''}">${arrivano(L)}</div></div><div>${big('Mai')}<p class="n" data-conta="${R.no.length}">${R.no.length}</p><div class="row ${R.no.length > 6 ? 'many' : ''}">${arrivano(R.no)}</div></div></div>${mid(
      !L.length
        ? 'Siete tutti dei santi. O dei bugiardi.'
        : L.length === 1
          ? `Solo <b>${N(L[0])}</b>! Adesso lo devi raccontare.`
          : `${R.no.length ? '' : 'Tutti! '}<b>${N(R.chi)}</b>, raccontaci com’è andata`,
      'dopo',
    )}${giroFine('mai', 'Il prossimo')}${S.maiN > 3 ? btn('maiR', ico('trophy') + 'Chi ha vissuto di più', 'sm') : ''}`;
  },
  svela: () => suspense('La verità, adesso'),
  tel: (R, id) =>
    R.s === 0 && R.ps[0] === id
      ? {
          v: 'parola',
          k: `ma${R.id}.${R.i ?? ''}`,
          t: 'Tocca a te',
          w: R.i == null ? 'Non ho mai…' : tx(R).t,
          s: R.i == null ? 'Di’ a voce una cosa che non hai mai fatto.' : 'Leggila ad alta voce.',
          b: [
            ['maiV', '', 'Detta, si risponde', 'pri'],
            ['hint', '', R.i == null ? 'Suggeriscimi una frase' : 'Un’altra', ''],
          ],
          lib: 1,
        }
      : null,
  chiuso: (R, b) => {
    R.sel = Object.keys(b.v).filter(i => b.v[i] === 's');
    R.no = Object.keys(b.v).filter(i => b.v[i] === 'n');
    svela(R, 'maiF');
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  maiV: () => {
    const R = S.R,
      w = maiRisponde(R);
    R.s = 2;
    if (conTel(w).length || S.prova)
      apriVoto(R, {
        t: R.i == null ? 'L’hai mai fatto?' : tx(R).t,
        s: R.i == null ? `La frase l’ha detta ${name(R.ps[0])}.` : 'E tu? La verità.',
        who: w,
        o: [
          ['s', 'Io sì'],
          ['n', 'Mai'],
        ],
      });
  },
  maiM: () => {
    const R = S.R;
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
