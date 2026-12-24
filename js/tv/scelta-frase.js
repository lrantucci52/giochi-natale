/* LA FRASE LA SCEGLIE CHI È DI TURNO, DAL SUO TELEFONO (Non ho mai, Chi è più probabile che…).
   Ne prende una pronta, la scrive, oppure la dice a voce. Un gioco che la usa ha frasi: {
   inizio  come comincia la frase: 'Non ho mai'
   intera  sulla TV la frase si scrive con il suo inizio
   togli   che cosa si leva se chi scrive ha riscritto anche l'inizio (una regex)
   via     R => la frase c'è, si vota }
   R.i quella pronta, R.frase quella scritta; nessuna delle due: è detta a voce. Senza telefono si sceglie sulla TV, come sempre. */
const fraseDi = R => R.frase ?? (R.i == null ? null : tx(R).t),
  sceglieLui = R => !!G[R.g].frasi && R.s === 0 && tel(R.ps[0]),
  // «Inventate da voi» serve solo senza telefoni: con il telefono si decide ogni volta
  vostreDi = g => !!S.vostre[g] && !(G[g].frasi && anyTel()),
  fraseVista = R => cast(['Tocca a']) + avviso('Sceglie la frase dal telefono', 'smartphone');
const fraseTel = (R, id) => {
  if (R.s !== 0 || R.ps[0] !== id) return null;
  const f = G[R.g].frasi,
    pronta = R.i == null ? null : tx(R);
  return {
    v: 'frase',
    k: `fr${R.id}`,
    t: 'Tocca a te',
    s: pronta ? 'Usa questa, oppure scrivine una tua.' : 'Scrivi una frase, oppure fattela suggerire.',
    ini: `${f.inizio}…`,
    sp: pronta && (pronta.t.startsWith(f.inizio) ? pronta.t : `${f.inizio} ${pronta.t}`),
    es: pronta?.es,
    b: [
      ...(pronta ? [['fraV', R.i, 'Usa questa', 'pri']] : []),
      ['hint', '', pronta ? 'Un’altra' : 'Suggeriscimi una frase', ''],
    ],
    b2: [['fraA', '', 'È lunga? Dilla a voce', '']],
  };
};
// quella scritta: sulla TV comincia sempre allo stesso modo
const fraseScritta = (R, id, k, v) => {
  if (R.s !== 0 || R.ps[0] !== id || k !== `fr${R.id}`) return;
  const f = G[R.g].frasi,
    t = String(v)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90)
      .replace(f.togli, '')
      .replace(/[\s.?…]+$/, '');
  if (!t) return;
  R.i = null;
  // «Non sono mai…» resta com'è: è già una frase intera
  const intera = f.intera && /^non /i.test(t);
  R.frase = intera ? 'N' + t.slice(1) : `${f.intera ? f.inizio + ' ' : ''}${t[0].toLowerCase()}${t.slice(1)}`;
  f.via(R);
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  fraV: v => {
    const R = S.R;
    if (R.s === 0 && R.i != null && String(R.i) === String(v)) G[R.g].frasi.via(R);
  },
  fraA: () => {
    const R = S.R;
    if (R.s !== 0) return;
    R.i = null;
    R.frase = null;
    G[R.g].frasi.via(R);
  },
});
