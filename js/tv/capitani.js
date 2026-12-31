// Capitani: ogni squadra ne ha uno, il primo che entra (si cambia da «Squadre» o dal suo telefono).
// Nei giochi dove ognuno risponde da solo si può scegliere, nella pagina prima, «Solo i capitani»: una risposta per squadra, dal telefono
// del capitano. Un gioco lo permette con squadre: n, il minimo di squadre. Durante la partita (R.capi) here() e P() danno una squadra
// al posto di ogni persona, con lo stesso aspetto: così il gioco non deve sapere niente.
// Il capitano non c'entra con chi comanda la TV (js/tv/comando.js).
const presenti = () => S.people.filter(p => !p.off);
const pronte = () => S.teams.filter(t => team(t.id).length);
const accesoT = p => !!p.tel && !p.senza && !Tel.perso(p);
// chi risponde per la squadra: il capitano; se non c'è, o il suo telefono non va, un compagno con il telefono finché non torna
const risponde = t => {
  const L = team(t.id),
    c = L.find(p => p.id === t.cap);
  return (c && accesoT(c) && c) || L.find(accesoT) || c || L[0];
};
// una squadra che gioca come una persona sola
const latoDaT = t => {
  const p = risponde(t);
  return { id: t.id, name: t.name, squadra: 1, tel: p?.tel || null, senza: p?.senza, f: p?.f, av: p?.av, off: !p, team: t.id };
};
const soloCapi = () => !!S.R?.capi;
const capiVa = g => !!G[g].squadre && S.capi && pronte().length >= G[g].squadre;
const capiPuo = g => !!G[g].squadre && presenti().length >= G[g].squadre * 2;
const capiOpz = g => {
  const va = capiVa(g);
  return [
    'Chi risponde',
    va
      ? 'Una risposta per squadra, dal telefono del capitano'
      : `Ognuno per sé${pronte().length > 1 ? ', e i punti si sommano a quelli della squadra' : ''}`,
    seg(
      'capiS',
      [
        [0, 'Tutti'],
        [1, 'Solo i capitani'],
      ],
      va ? 1 : 0,
    ),
  ];
};
const latoId = p => (soloCapi() ? T(p.team) && risponde(T(p.team))?.id === p.id && p.team : p.id);
// i compagni propongono una risposta al capitano senza dirla ad alta voce (js/tv/proposte.js): nelle domande con le risposte pronte e nei
// numeri. [la schermata della domanda, dove si tengono le proposte], o null se adesso non c'è niente da proporre
const daProporre = (R, t) => {
  const b = R.b,
    s = !b
      ? G[R.g].tel?.(R, t.id)
      : b.type === 'numero' && b.who.includes(t.id)
        ? { v: 'numero', k: b.k, t: b.t, u: b.u, my: b.v[t.id] ?? null }
        : null;
  return s && (s.v === 'numero' || (s.v === 'quiz' && s.giu == null)) ? [s, `${s.k}.${t.id}`] : null;
};
// che cosa si è proposto, da leggere sul telefono del capitano
const propostaT = (s, v) => (s.v === 'numero' ? String(v).replace('.', ',') : s.o[v]);
const proposteTel = (R, t) => {
  const x = daProporre(R, t);
  return !x || x[0].my != null
    ? {}
    : {
        pr: Proposte.lista(
          R,
          x[1],
          team(t.id).map(p => p.id),
        ).map(([chi, v]) => [chi, propostaT(x[0], v), v]),
      };
};
const propone = (R, p, k, v) => {
  const t = T(p.team),
    x = t && daProporre(R, t);
  if (!x || x[0].my != null || k !== `${x[1]}.p`) return;
  if (
    x[0].v === 'numero'
      ? Number.isFinite(v) && Math.abs(v) < 1e15
      : Number.isInteger(v) && v >= 0 && v < x[0].o.length && !x[0].no?.includes(v)
  )
    Proposte.metti(R, x[1], p.id, v);
};
// il telefono dei compagni: si decide insieme, ma risponde uno solo
const compagnoTel = (R, p) => {
  const t = T(p.team);
  if (!t)
    return { v: 'attesa', t: 'Si gioca a squadre', s: 'Per ora sei senza squadra. Scegline una toccando il tuo nome in alto.' };
  const x = daProporre(R, t),
    chi = risponde(t).name;
  if (x)
    return x[0].my == null
      ? { ...x[0], k: `${x[1]}.p`, my: Proposte.mia(R, x[1], p.id), a: chi, b: undefined, calmo: 1 }
      : { v: 'attesa', t: `${chi} ha risposto`, s: `Per ${t.name}. Guarda la TV.` };
  const s = G[R.g].tel?.(R, t.id);
  // risultati e posizioni sono di tutta la squadra
  if (s && !R.b && (s.v === 'attesa' || s.giu != null)) return s;
  const esito = !s && !R.b && verdetto(R, p);
  if (esito) return esito;
  return { v: 'attesa', t: `Risponde ${chi}`, s: `Decidete insieme: per ${t.name} vale solo il suo telefono.` };
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  capiS: v => {
    const g = S.R.g,
      n = G[g].squadre;
    if (!+v) return void (S.capi = 0);
    if (!pronte().length) {
      makeTeams(Math.max(n, presenti().length > 14 ? 3 : 2));
      say('Squadre fatte a caso');
    } else if (S.teams.length > 1 && presenti().some(p => !T(p.team))) riempi();
    if (pronte().length < n) return say(`Per questo gioco servono almeno ${n} squadre`);
    S.capi = 1;
  },
});
