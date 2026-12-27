/* LA SERATA SU UN ALTRO SCHERMO. Persone, punti e squadre stanno nel browser che fa da TV: se si passa a un altro schermo, o quel browser
   non ricorda niente, andrebbero persi. Ogni telefono ne tiene una copia (js/telefono/riporta.js), senza mai niente di segreto: né la
   partita aperta né il Secret Santa. Quando qualcuno inquadra il codice nuovo può riportarla, e gli altri ritrovano il loro posto. */
const Riporta = {
  OGNI: 45000, // una copia nuova a ogni telefono non più spesso di così
  ultima: ['', 0, null],
  copia() {
    const ora = Date.now();
    if (Riporta.ultima[1] && ora - Riporta.ultima[1] < 5000) return Riporta.ultima;
    const usati = Object.fromEntries(Object.entries(S.used).filter(([, L]) => Array.isArray(L) && L.every(Number.isInteger))),
      d = {
        n: S.n,
        p: veri().map(p => [p.id, p.name, p.pts, p.shots, p.beve ? 1 : 0, p.team, p.av, p.nomis ? 1 : 0]),
        q: S.teams.map(t => [t.id, t.name, COL.indexOf(t.col), t.cap]),
        s: S.sera,
        f: S.freq,
      },
      js = JSON.stringify(d);
    d.u = JSON.stringify(usati).length < 40000 ? usati : {}; // frasi e domande già uscite: non fanno partire una copia da sole
    return (Riporta.ultima = [js, ora, d]);
  },
  // la copia da mettere nel prossimo messaggio a questo telefono, se è cambiata
  per(tid, l) {
    if (!S.phones[tid]?.pid || S.prova || Date.now() - (l.copT || 0) < Riporta.OGNI) return;
    const [js, , d] = Riporta.copia();
    if (l.cop === js && Date.now() - l.copT < 300000) return;
    l.cop = js;
    l.copT = Date.now();
    return d;
  },
  // qui non si è ancora giocato: si può mettere la serata di prima
  vuota: () =>
    !S.riportata && !S.log.length && !S.santa && (!S.R || !!S.prova || S.R.s === 'prima') && !S.people.some(p => p.pts),
  // quello che arriva da un telefono si rifà pezzo per pezzo: passano solo numeri, nomi e scelte che esistono
  pulisci(d) {
    if (!d || !Array.isArray(d.p) || !Array.isArray(d.q)) return null;
    const testo = (x, n) => String(x).replace(/\s+/g, ' ').trim().slice(0, n),
      intero = x => (Number.isInteger(x) && Math.abs(x) < 1e7 ? x : 0),
      squadre = d.q
        .slice(0, 15)
        .filter(t => /^t\d{1,2}$/.test(t?.[0]))
        .map(([id, n, c, cap], i) => ({ id, name: testo(n, 20) || `Squadra ${i + 1}`, col: COL[c] || COL[i], cap: String(cap) })),
      nomi = new Set(),
      persone = d.p
        .slice(0, 60)
        .filter(p => {
          const n = Array.isArray(p) && /^p\d{1,5}$/.test(p[0]) && testo(p[1], 16).toLowerCase();
          return n && !nomi.has(n) && !nomi.has(p[0]) && nomi.add(n) && nomi.add(p[0]);
        })
        .map(([id, n, pts, shots, beve, team, av, nomis]) => ({
          id,
          name: testo(n, 16),
          pts: intero(pts),
          shots: Math.max(0, intero(shots)),
          beve: !!beve,
          off: false,
          team: squadre.some(t => t.id === team) ? team : null,
          tel: null,
          av: Avatar.ok(av) ? av : avLibero(),
          nomis: nomis ? 1 : 0,
        }));
    if (!persone.length) return null;
    const usati = {};
    for (const [g, L] of Object.entries(d.u || {}))
      if (G[g] && Array.isArray(L)) usati[g] = L.filter(x => Number.isInteger(x) && x >= 0).slice(-2000);
    return { persone, squadre, usati, sera: d.s === 's' ? 's' : 'n', freq: Object.keys(FREQ).includes(d.f) ? d.f : S.freq };
  },
  // o = { c il codice di prima, io chi ero, d la copia }
  prendi(tid, ph, o) {
    if (!o || typeof o !== 'object') return;
    if (S.riportata !== o.c) {
      const x = Riporta.vuota() && Riporta.pulisci(o.d);
      if (!x) {
        ph.err = 'Qui si sta già giocando un’altra serata: scrivi il tuo nome.';
        return;
      }
      provaFine();
      stop();
      S.R = null;
      S.view = 'home';
      const arrivati = S.people;
      S.n = Math.max(S.n, ...x.persone.map(p => +p.id.slice(1) + 1));
      Object.assign(S, {
        people: x.persone,
        teams: x.squadre,
        used: { ...S.used, ...x.usati },
        sera: x.sera,
        freq: x.freq,
        guide: [],
        visto: true,
        riportata: String(o.c).slice(0, 8),
      });
      // chi era già entrato da qui: se c'era anche prima ritrova il suo posto, se no si aggiunge
      for (const p of arrivati) {
        let q = S.people.find(y => y.name.toLowerCase() === p.name.toLowerCase());
        if (!q) S.people.push((q = { ...p, id: 'p' + S.n++, team: S.teams.length ? smallest() : null }));
        q.tel = p.tel;
        if (S.phones[p.tel]) S.phones[p.tel].pid = q.id;
      }
      capi();
      good();
      say(`Riportata la serata di prima: ${descrivi(S)}`);
    }
    if (P(o.io)) Tel.fai(tid, ph, { t: 'sono', v: o.io });
  },
};
