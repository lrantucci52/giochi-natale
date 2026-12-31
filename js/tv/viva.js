/* DAL VIVO, nella serata senza TV: quello che sulla TV si muove di continuo (il disegno, la corsa) arriva agli altri telefoni con messaggi
   brevi, senza rifare la schermata. In tanti si mandano meno spesso. Dall'altra parte: js/telefono/viva.js. */
const Viva = {
  ultimo: 0,
  chi: salvo => Object.keys(Tel.live).filter(t => S.phones[t]?.pid && t !== salvo && Date.now() - Tel.live[t].last < 30000),
  // v: quello che c'è adesso; se ne arriva un altro troppo presto, il primo si salta
  manda(k, v, ogni = 300) {
    if (!SOLO || Casa.muta) return;
    const L = Viva.chi();
    if (Date.now() - Viva.ultimo < Math.max(ogni, L.length * 35)) return;
    Viva.ultimo = Date.now();
    for (const t of L) Tel.nota(t, { viva: [k, v] });
  },
  /* il disegno: ogni telefono ha il suo segno, e se perde un pezzo lo richiede (m.t 'disda') */
  segni: {},
  prossimo: 0,
  disegno() {
    if (!SOLO || Casa.muta || Viva.prossimo) return;
    const L = Viva.chi(Quadro.tid);
    Viva.prossimo = setTimeout(
      () => {
        Viva.prossimo = 0;
        let resta = 0;
        for (const t of L) {
          const x = Viva.segni[t]?.k === Quadro.k ? Viva.segni[t] : (Viva.segni[t] = { k: Quadro.k, n: 0 }),
            o = Quadro.tutte.slice(x.n, x.n + 80);
          if (!o.length) continue;
          Tel.nota(t, { viva: ['tela', { k: Quadro.k, i: x.n, o }] });
          x.n += o.length;
          resta += Quadro.tutte.length - x.n;
        }
        if (resta) Viva.disegno();
      },
      Math.max(180, L.length * 30),
    );
  },
  // quante ne ha un telefono: si riparte da lì
  manca(t, m) {
    if (m.k !== Quadro.k || !Number.isInteger(m.n) || m.n < 0) return;
    Viva.segni[t] = { k: m.k, n: Math.min(m.n, Quadro.tutte.length) };
    Viva.disegno();
  },
  // ogni tanto si dice a che punto è: chi ha perso l'ultimo pezzo se ne accorge
  conto() {
    if (SOLO && !Casa.muta && Quadro.k)
      for (const t of Viva.chi(Quadro.tid)) Tel.nota(t, { viva: ['tela', { k: Quadro.k, i: Quadro.tutte.length, o: [] }] });
  },
};
