// Telefono: la copia di persone, punti e squadre che la TV manda ogni tanto. Se si passa a un altro schermo, o la TV ha perso tutto,
// si inquadra il codice nuovo e da qui si riporta la serata (js/tv/riporta.js). Dentro non c'è mai niente di segreto.
const Riporta = {
  POSTO: 'giochi-natale-copia',
  DURA: 20 * 3600000, // il giorno dopo è un'altra serata
  tieni(d) {
    if (!schermo?.me || prof) return;
    try {
      localStorage.setItem(Riporta.POSTO, JSON.stringify({ t: Date.now(), c: codice, io: schermo.me.id, d }));
    } catch {}
  },
  // quella di prima, se è di un altro codice e la TV di adesso la può prendere: s.nuova non ha ancora giocato, s.da l'ha già ripresa
  leggi(s) {
    if (prof || s.me || !(s.nuova || s.da)) return null;
    try {
      const x = JSON.parse(localStorage.getItem(Riporta.POSTO));
      if (!x || x.c === codice || Date.now() - x.t > Riporta.DURA) return null;
      if (s.nuova ? x.d.p.length < 2 : s.da !== x.c) return null;
      const io = x.d.p.find(p => p[0] === x.io);
      return io && { ...x, nome: io[1], quanti: x.d.p.length };
    } catch {
      return null;
    }
  },
  // al posto della pagina del nome: due tasti, e chi vuole entra da capo
  pagina(s) {
    const x = !bozza.daCapo && Riporta.leggi(s);
    return (
      x && [
        el('h1', {}, `Ciao ${x.nome}!`),
        el(
          'p',
          { class: 's' },
          s.err ||
            (s.nuova
              ? `Stavate già giocando in ${x.quanti}. Riportiamo qui persone${x.d.q.length ? ', punti e squadre' : ' e punti'}?`
              : 'La serata di prima è già qui: ritrovi il tuo posto e i tuoi punti.'),
        ),
        el(
          'button',
          {
            class: 'btn pri',
            on: {
              click: e => {
                const b = e.currentTarget;
                b.disabled = true;
                setTimeout(() => (b.disabled = false), 4000);
                vibra(15);
                manda({ t: 'riporta', v: { c: x.c, io: x.io, d: s.nuova ? x.d : 0 } });
              },
            },
          },
          s.nuova ? 'Sì, continuiamo' : `Continua come ${x.nome}`,
        ),
        el('button', { class: 'btn', on: { click: () => ((bozza.daCapo = 1), disegna()) } }, 'No, entro da capo'),
      ]
    );
  },
};
