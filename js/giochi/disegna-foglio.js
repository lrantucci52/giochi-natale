// Il disegno che arriva dal telefono e appare sulla TV. Non sta dentro S: sarebbero troppi salvataggi. Se la TV si ricarica
// lo rimanda il telefono, che tiene tutte le mosse finché la TV non dice quante ne ha ricevute.
const Quadro = {
  k: '', // di quale turno è il disegno
  n: 0, // mosse ricevute, in ordine
  tid: '', // da quale telefono
  tela: Tela(),
  prima: new Map(), // mosse arrivate prima di quelle che le precedono: { posto: mossa }
  tutte: [], // le mosse così come sono arrivate, per gli altri telefoni nella serata senza TV
  coda: [], // punti ancora da tracciare: si distribuiscono sui fotogrammi, così il tratto scorre anche se i messaggi arrivano a gruppi
  filo: null,
  galleria: [], // i disegni della partita, in piccolo, per la fine
  nuovo(k) {
    Object.assign(Quadro, { k, n: 0, tela: Tela(), prima: new Map(), coda: [], tutte: [] });
  },
  // un gruppo di mosse: m.i il posto della prima, m.o le mosse
  arriva(tid, m) {
    const R = S.view === 'game' && S.R;
    if (!R || R.g !== 'disegna' || R.s !== 'disegna' || m.k !== disK(R) || S.phones[tid]?.pid !== disSu(R) || !Array.isArray(m.o))
      return;
    if (Quadro.k !== m.k) Quadro.nuovo(m.k);
    Quadro.tid = tid;
    // i messaggi fanno strade diverse e possono scavalcarsi: chi arriva presto aspetta il suo turno
    m.o.forEach((o, j) => {
      const i = m.i + j;
      if (Number.isInteger(i) && i >= Quadro.n && i < Quadro.n + 600) Quadro.prima.set(i, o);
    });
    for (let o; (o = Quadro.prima.get(Quadro.n)); Quadro.n++) {
      Quadro.prima.delete(Quadro.n);
      Quadro.tutte.push(o);
      if (o[0] === -1) for (let i = 1; i < o.length; i += 2) Quadro.coda.push([-1, o[i], o[i + 1]]);
      else Quadro.coda.push(o);
    }
    Quadro.traccia();
    Quadro.conferma();
    Viva.disegno();
  },
  traccia() {
    if (Quadro.anima) return;
    const passo = () => {
      // con il filo diretto arrivano di continuo: quasi subito. Con i messaggi a gruppi: distribuiti fino al prossimo
      const q = Quadro.coda,
        fra = Quadro.filo?.pronto ? 1.5 : 4;
      for (let i = Math.max(1, Math.ceil(q.length / fra)); i > 0 && q.length; i--) Quadro.tela.fai(q.shift());
      Quadro.anima = q.length ? requestAnimationFrame(passo) : 0;
    };
    Quadro.anima = requestAnimationFrame(passo);
  },
  // quante ne ho: sul filo subito, con i messaggi al massimo due volte al secondo
  conferma() {
    const o = { k: Quadro.k, d: Quadro.n };
    if (Quadro.filo?.pronto) return Quadro.filo.manda(o);
    Quadro.dopo ||= setTimeout(() => {
      Quadro.dopo = 0;
      Tel.nota(Quadro.tid, { k: Quadro.k, d: Quadro.n });
    }, 450);
  },
  async offerta(tid, m) {
    const R = S.view === 'game' && S.R;
    if (!R || R.g !== 'disegna' || typeof m.sdp !== 'string' || m.sdp.length > 9000 || S.phones[tid]?.pid !== disSu(R)) return;
    Quadro.filo?.chiudi();
    Quadro.filo = null;
    try {
      Quadro.filo = await Diretto.rispondi(
        m.sdp,
        sdp => Tel.nota(tid, { r: sdp }),
        x => Quadro.arriva(tid, x),
      );
    } catch {}
  },
  // dopo ogni ridisegno della pagina il foglio è un elemento nuovo: ci si rimette sopra il disegno
  monta(R) {
    const e = $('#foglio');
    if (!e) return;
    if (Quadro.k !== disK(R)) Quadro.nuovo(disK(R));
    if (Quadro.tela.foglio !== e) Quadro.tela.monta(e, Math.min(1400, e.clientWidth * devicePixelRatio));
  },
  // fine del turno: una copia piccola per la galleria
  conserva(R) {
    Quadro.coda.splice(0).forEach(o => Quadro.tela.fai(o));
    if (Quadro.k !== disK(R) || Quadro.tela.vuota()) return;
    const c = document.createElement('canvas');
    Quadro.tela.monta(c, 420);
    Quadro.galleria.push({ w: R.w, id: R.ps[0], src: c.toDataURL('image/jpeg', 0.75) });
  },
};
// ogni tanto si ripete a che punto si è: se la TV si è ricaricata, il telefono capisce che deve rimandare tutto
setInterval(() => {
  const R = S.view === 'game' && S.R;
  if (R?.g === 'disegna' && R.s === 'disegna' && !fermo)
    Tel.nota(P(disSu(R))?.tel, { k: disK(R), d: Quadro.k === disK(R) ? Quadro.n : 0 });
  if (R?.g === 'disegna' && R.s !== 'fine' && !R.carta) Viva.conto();
}, 1500);
