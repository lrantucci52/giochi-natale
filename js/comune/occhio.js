/* «DAI UN’OCCHIATA». La pagina occhiata.html tiene accanto la TV e un telefono, tutti e due veri: sono questo stesso sito in due riquadri
   (?occhio). Chi prova gioca dal telefono, gli altri li muove il computer (js/tv/occhio.js, js/tv/finti.js).
   Qui la prova si stacca dalla serata vera: la memoria è quella della scheda, che sparisce quando la si chiude, e i messaggi
   passano da una pagina all’altra senza uscire dal computer. */
const OCCHIO = (() => {
  try {
    return self !== top && new URLSearchParams(location.search).has('occhio') && !!top.Filo;
  } catch {
    return false;
  }
})();
if (OCCHIO)
  try {
    Object.defineProperty(self, 'localStorage', { value: self.sessionStorage, configurable: true });
  } catch {}
// lo stesso uso di Rete.collega: top.Filo = { canale: chi lo ascolta }
const Occhio = {
  collega(canali, ricevi, stato) {
    for (const c of canali) top.Filo[c] = js => ricevi(JSON.parse(js));
    setTimeout(stato, 0, 1);
    return {
      manda(dove, o) {
        const js = JSON.stringify(o);
        setTimeout(() => top.Filo[dove]?.(js), 0);
      },
      sveglia() {},
      quali: () => [],
      chiudi() {
        for (const c of canali) delete top.Filo[c];
      },
    };
  },
};
