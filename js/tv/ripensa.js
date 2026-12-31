// «Ho sbagliato a toccare»: dopo un sì o un no segnato per errore si torna alla scelta, e i punti dati si tolgono.
// Un gioco chiama ripensabile(R) un attimo prima di decidere. Il tasto sta dietro «⋯» accanto ad «Avanti» (again, js/tv/pezzi.js), sulla TV
// e sul telefono di chi comanda. Vale solo per l'ultima scelta di quella partita e finché le persone sono le stesse; ricaricando non c'è più.
const RIP_CONTI = ['gara', 'mai', 'maiN', 'dita', 'frasi'];
let ripPrima = null;
const ripChi = () => S.people.map(p => p.id + (p.off ? '-' : '')).join();
const ripensabile = R => {
  // dopo la suspense decide un voto già chiuso, non un tocco: non c'è niente da rifare
  if (R.s === 'svela') return ripBasta();
  ripPrima = {
    id: R.id,
    chi: ripChi(),
    log: S.log.at(-1),
    R: JSON.stringify({ ...R, end: null, rest: null, b: null, man: null, piu: null, presi: null }),
    conti: JSON.stringify(RIP_CONTI.map(k => S[k])),
    bevi: JSON.stringify(S.bev.n),
  };
};
const ripPuo = R =>
  !!R && !R.b && ripPrima?.id === R.id && ripPrima.chi === ripChi() && (!ripPrima.log || S.log.includes(ripPrima.log));
const ripBtn = (t = 'Ho sbagliato a toccare') => (ripPuo(S.R) ? btn('ripensa', ico('undo-2') + t, 'sm') : ''),
  ripTasto = t => altro(ripBtn(t));
// si va avanti: dopo, quella scelta non si può più rifare
const ripBasta = () => (ripPrima = null);

/* azioni dei pulsanti */
Object.assign(ACT, {
  ripensa: () => {
    const R = S.R,
      x = ripPrima;
    if (!ripPuo(R)) return;
    basta(R);
    const da = x.log ? S.log.indexOf(x.log) : -1;
    for (let i = S.log.length - 1; i > da; i--) if (S.log[i].t === G[R.g].n) undo(i);
    JSON.parse(x.conti).forEach((v, i) => (S[RIP_CONTI[i]] = v));
    S.bev.n = JSON.parse(x.bevi);
    S.R = JSON.parse(x.R);
    ripPrima = null;
    G[R.g].ripreso?.(S.R); // se in quel momento correva il tempo, riparte
    say('Scegliete di nuovo: i punti di prima non contano');
  },
});
