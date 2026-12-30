/* LA TV SENZA RETE. Se per un po' nessun server risponde la TV lo dice in ogni pagina, e continua a provare da sola.
   Se invece il sito si raggiunge e sono solo i collegamenti a non aprirsi più (un difetto di alcuni browser), la pagina si ricarica:
   la serata è salvata a ogni mossa e si riparte dallo stesso punto. Le volte dopo si aspetta sempre di più. */
const FuoriRete = {
  DOPO: 12000, // una caduta breve non si racconta
  BLOCCO: 60000,
  // senza telefoni e con la partita già aperta non interessa a nessuno
  si: () =>
    !!Tel.r && !Tel.su && Date.now() - Tel.da > FuoriRete.DOPO && (S.people.some(p => p.tel) || (Tel.giaSu && S.view !== 'game')),
  // nessuno può rispondere: il tempo della partita si ferma, finché la rete torna o si tocca «Vai avanti sulla TV»
  ferma: () => !!Tel.r && !Tel.su && Date.now() - Tel.da > 8000 && conTel(presenti()).some(p => !p.senza),
  view: () =>
    FuoriRete.si()
      ? `<div class="assenti" role="status">${ico('smartphone')}<p>La TV non è collegata a internet: i telefoni sono fermi. Guardate il Wi-Fi, appena torna si riprende da qui.</p>${S.view === 'game' && S.R?.att && FuoriRete.ferma() ? btn('daTv', 'Vai avanti sulla TV', 'sm') : ''}</div>`
      : '',
  ricarica: false,
  battito: Date.now(),
  desta: 0, // l'ultima volta che la pagina si è risvegliata
  async ripara() {
    const ora = Date.now();
    // TV in attesa, pagina ferma: il tempo passato così non conta, al risveglio il collegamento ha un minuto per tornare
    if (ora - FuoriRete.battito > 15000) FuoriRete.desta = ora;
    FuoriRete.battito = ora;
    if (FuoriRete.ricarica || fermo || !Tel.giaSu || Tel.su || document.hidden || navigator.onLine === false || premendo) return;
    let u;
    try {
      u = JSON.parse(sessionStorage.getItem('riaperta-tv')) || {};
    } catch {
      return; // senza memoria non si saprebbe quante volte è già successo
    }
    const n = ora - (u.t || 0) > 1800000 ? 0 : u.n;
    if (ora - Math.max(Tel.da, FuoriRete.desta) < FuoriRete.BLOCCO * 2 ** n || n > 4) return;
    FuoriRete.ricarica = true;
    try {
      const r = await fetch(location.pathname, { cache: 'no-store' });
      save();
      // solo se la serata è davvero salvata: se no ricaricare la perderebbe
      if (r.ok && !Tel.su && !document.hidden && salvata('')?.net?.codice === S.net?.codice) {
        sessionStorage.setItem('riaperta-tv', JSON.stringify({ t: Date.now(), n: n + 1 }));
        Registro.segna('TV: ' + Registro.BLOCCO[0].toLowerCase() + Registro.BLOCCO.slice(1));
        return location.reload();
      }
    } catch {} // manca proprio la rete
    FuoriRete.ricarica = false;
  },
};
setInterval(FuoriRete.ripara, 5000);
