// LE PROPOSTE DEI COMPAGNI. Quando per una squadra gioca uno solo (il capitano), gli altri possono suggerirgli che cosa fare dal loro
// telefono, senza dirlo ad alta voce: lui vede i nomi, tocca, legge e decide. Le usano Binario morto e, con «Solo i capitani»
// (js/tv/capitani.js), i quiz e i numeri.
// R.pro = { schermata: { persona: proposta } }: una a testa, l'ultima vale. Sul telefono: js/telefono/proposte.js.
const Proposte = {
  NOTA: 60, // quanto può essere lunga la nota
  via: R => (R.pro = {}),
  metti(R, k, id, v) {
    const p = (R.pro ||= {});
    // restano solo quelle delle ultime schermate: una per squadra, più quelle appena passate
    for (const x of Object.keys(p).slice(0, -40)) delete p[x];
    p[k] ||= {};
    delete p[k][id]; // la più nuova sta in fondo
    p[k][id] = v;
  },
  mia: (R, k, id) => R.pro?.[k]?.[id] ?? null,
  // per il telefono di chi decide: [[chi, proposta]], solo di chi è ancora nella squadra
  lista: (R, k, L) =>
    Object.entries(R.pro?.[k] || {})
      .filter(([i]) => L.includes(i) && P(i))
      .map(([i, v]) => [[name(i), i, P(i).av], v]),
  nota: n => (typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, Proposte.NOTA) : ''),
};
