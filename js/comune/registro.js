// REGISTRO DEL COLLEGAMENTO: le ultime cadute con ora e motivo, sulla TV e su ogni telefono. Serve a capire dopo che cosa è successo;
// resta in questo browser. Il telefono, quando torna, dice alla TV perché mancava.
const Registro = {
  posto: () =>
    'giochi-natale-registro' + (self.location.search.includes('p=') ? new URLSearchParams(location.search).get('p') : ''),
  BLOCCO: 'Collegamento bloccato: la pagina si è ricaricata da sola',
  L: null, // [[quando, testo]], l'ultimo in fondo
  tutto() {
    if (!Registro.L)
      try {
        Registro.L = JSON.parse(localStorage.getItem(Registro.posto())) || [];
      } catch {
        Registro.L = [];
      }
    return Registro.L;
  },
  segna(testo) {
    const L = Registro.tutto(),
      ora = Date.now(),
      u = L.at(-1);
    testo = String(testo).slice(0, 160);
    if (u && u[1] === testo && ora - u[0] < 60000) return; // un errore che si ripete si scrive una volta
    L.push([ora, testo]);
    if (L.length > 60) L.splice(0, L.length - 60);
    try {
      localStorage.setItem(Registro.posto(), JSON.stringify(L));
    } catch {}
  },
  // le righe da leggere, la più nuova in cima: [ora, testo]
  righe: () =>
    [...Registro.tutto()]
      .reverse()
      .slice(0, 30)
      .map(([t, x]) => [new Date(t).toLocaleTimeString('it-IT'), x]),
  durata: ms => (ms < 90000 ? `${Math.round(ms / 1000)} secondi` : `${Math.round(ms / 60000)} minuti`),
};
addEventListener('error', e => e.message && Registro.segna(`Errore della pagina: ${e.message}`));
addEventListener('unhandledrejection', e => Registro.segna(`Errore della pagina: ${e.reason?.message || e.reason}`));
