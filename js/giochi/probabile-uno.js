// Chi è più probabile che…, «Uno alla volta» (S.proM, fissata in R.uno): chi è di turno sceglie in segreto una persona, gli altri indovinano quale.
// 1 punto a chi indovina, niente a chi ha scelto. R.ps[0] chi sceglie, R.vt i voti, R.giu la persona scelta, R.sel chi ha indovinato.
// Senza telefoni si indica tutti insieme al tre, poi chi è di turno dice chi aveva in mente: R.vt manca e R.giu non si sa.
const ProbUno = {
  how: [
    'A turno uno sceglie la frase dal suo telefono, poi dice in segreto chi di voi è il più adatto. Può scegliere anche se stesso.',
    'Gli altri provano a indovinare chi ha scelto. Senza telefoni si indica al tre, poi chi è di turno svela la sua scelta.',
    '1 punto a chi indovina. Chi ha scelto non ne prende.',
  ],
  // il titolo di ogni momento: la frase in piccolo, e la domanda che conta
  testa(R, domanda) {
    const f = fraseDi(R);
    return `<div class="testanome">${av(R.ps[0])}${mid(f ? `Chi è più probabile che <b>${esc(f)}</b>?` : `La frase la dice <b>${N(R.ps[0])}</b>`)}</div>${big(domanda, 'l')}`;
  },
  view(R) {
    const a = R.ps[0],
      f = fraseDi(R),
      chi = `Chi sceglie ${N(a)}?`;
    if (R.s === 0)
      return `${cast(['Sceglie'])}${mid('Chi è più probabile che…', 'mu')}${f ? card(esc(f) + '?', R.i == null ? '' : info(R), 'l') : big('La frase la dite voi', 'l')}${row(btn('prob', anyTel() ? 'Si vota' : 'Conta fino a tre', 'pri'), frasePronta(R))}`;
    if (R.s === 1) return ProbUno.testa(R, chi) + mid('Al tre indicate tutti chi ha in mente, secondo voi') + count();
    if (R.s === 2)
      return R.b
        ? ProbUno.testa(R, chi) + votoView(R)
        : `${ProbUno.testa(R, 'Chi ha indovinato?')}${mid(`<b>${N(a)}</b> dice chi aveva in mente. Toccate chi l’aveva indicato.`)}${pick(others(a))}${btn('probM', R.sel.length ? 'Conferma' : 'Nessuno', 'pri')}`;
    if (R.giu == null)
      return R.vt
        ? `${ProbUno.testa(R, `${N(a)} non ha risposto`)}${again()}`
        : `${ProbUno.testa(R, R.sel.length ? NN(R.sel) : 'Nessuno ha indovinato')}${again()}`;
    // chi hanno detto gli altri, dal nome più votato
    const c = conta({ v: Object.fromEntries(Object.entries(R.vt).filter(([i, v]) => i !== a && v !== R.giu)) }),
      altri = Object.keys(c)
        .filter(P)
        .sort((x, y) => c[y] - c[x])
        .slice(0, 3);
    return `${mid(f ? `Chi è più probabile che <b>${esc(f)}</b>?` : 'Chi è più probabile che…')}<div class="eletto">${av(R.giu)}${mid(a === R.giu ? `${N(a)} ha detto il proprio nome` : `${N(a)} ha scelto`, 'mu')}<p class="big">${N(R.giu)}</p>${mid(
      R.sel.length
        ? R.sel.length > 12
          ? `Hanno indovinato in <b>${R.sel.length}</b>`
          : `${R.sel.length > 1 ? 'Hanno' : 'Ha'} indovinato <b>${NN(R.sel)}</b>`
        : 'Non l’ha indovinato nessuno',
    )}${altri.length ? mid(`Avete detto anche ${lista(altri.map(i => `${N(i)}\u00a0(${c[i]})`))}`, 'mu') : ''}${sorsoView(R, [R.giu])}</div>${again()}`;
  },
  // il telefono di chi sceglie: per tutti gli altri la domanda è «Chi sceglie…?»
  suo(R) {
    const f = fraseDi(R);
    return {
      t: f ? `Chi è più probabile che ${f}?` : 'Chi è più probabile che…',
      s: `${f ? '' : 'Di’ la frase a voce. '}Scegli tu, puoi dire anche te. Gli altri provano a indovinare chi.`,
    };
  },
  apri(R) {
    const a = R.ps[0],
      f = fraseDi(R);
    apriVoto(R, {
      // chi indovina non deve dire la sua: la domanda grande è un'altra
      t: `Chi sceglie ${name(a)}?`,
      s: f
        ? `Chi è più probabile che ${f}? Prova a indovinare la sua risposta.`
        : `La frase la dice a voce ${name(a)}. Prova a indovinare la sua risposta.`,
      es: R.i == null ? undefined : tx(R).es,
      who: here(),
      ultimo: a,
      nomi: 1,
      o: gente(here()),
    });
  },
  chiuso(R, b) {
    const a = R.ps[0];
    R.vt = b.v;
    R.giu = P(b.v[a]) ? b.v[a] : null;
    R.sel = R.giu == null ? [] : Object.keys(b.v).filter(i => i !== a && b.v[i] === R.giu);
    if (R.giu == null) R.s = 4;
    else svela(R, 'probM');
  },
  mio(R, id) {
    const a = R.ps[0];
    if (R.s !== 4 || !R.vt || R.giu == null) return null;
    const suo = R.giu === id ? 'te' : name(R.giu),
      sorso = sorsoTel(R, [R.giu], id);
    if (id === a)
      return [
        R.sel.length ? `${names(R.sel)} ${R.sel.length > 1 ? 'hanno' : 'ha'} indovinato` : 'Non l’ha indovinato nessuno!',
        sorso,
      ];
    if (!(id in R.vt)) return R.giu === id ? [`${name(a)} ha scelto te!`, sorso] : null;
    return [
      R.sel.includes(id) ? 'Indovinato!' : 'Stavolta no',
      [`${name(a)} ha scelto ${suo}.`, sorso].filter(Boolean).join('\n'),
    ];
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  proM: v => {
    S.proM = +v;
  },
  // la scelta è svelata, oppure a voce si è segnato chi ha indovinato: i punti una volta sola
  probM: () => {
    const R = S.R;
    if (!R.uno || R.s === 4) return;
    if (!R.vt) ripensabile(R);
    R.s = 4;
    give(R.sel, 1);
  },
});
