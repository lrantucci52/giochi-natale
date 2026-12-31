// La lancetta di Sintonia, in tempo reale. Come il disegno, il movimento non passa dal salvataggio e non ridisegna la pagina:
// arriva dal telefono di un compagno (js/telefono/sintonia.js), si vede sulla TV e torna ai telefoni degli altri.
// Uno alla volta: finché uno la muove gli altri aspettano. Quando la lascia il telefono ripete dov'è (f: 1) finché la TV non risponde di averla
// presa (Lancetta.f, nella schermata s.pn): se un messaggio si perde, telefono e TV non restano in due posti diversi.
const Lancetta = {
  ago: Quadrante.insegui(n => {
    const t = Math.round(n / 60),
      ora = Date.now();
    if (t !== Lancetta.tacca && ora - (Lancetta.tic || 0) > 70 && S.R?.g === 'sintonia') {
      if (Lancetta.tacca != null) beep(1250, 0.018, 'triangle', 0.05);
      Lancetta.tic = ora;
    }
    Lancetta.tacca = t;
    Quadrante.muovi($('#sinq'), n);
  }),
  // dove si vede adesso sulla TV: insegue R.lan
  get vista() {
    return Lancetta.ago.x;
  },
  set vista(n) {
    Lancetta.ago.metti(n);
  },
  chi: null, // chi la sta muovendo
  da: 0,
  n: {}, // l'ultimo movimento di ogni telefono: quelli arrivati in ritardo non contano
  f: {}, // l'ultima volta che ogni telefono l'ha lasciata
  fili: {},
  // l'ha in mano qualcun altro?
  presa: id => !!Lancetta.chi && Lancetta.chi !== id && Date.now() - Lancetta.da < 1200,
  ora: () => (S.view === 'game' && S.R?.g === 'sintonia' && (S.R.s === 3 || S.R.s === 4) && !inPausa() ? S.R : null),
  arriva(tid, m) {
    const R = Lancetta.ora(),
      id = S.phones[tid]?.pid;
    if (!R || m.k !== sinK(R) || !sinGira(R).some(p => p.id === id) || !Number.isInteger(m.p) || !(m.n > (Lancetta.n[tid] || 0)))
      return;
    if (m.p < 0 || m.p > Quadrante.FINE) return;
    Lancetta.n[tid] = m.n;
    if (m.f) {
      Lancetta.f[tid] = m.n;
      aggiorna(); // la risposta al telefono
    }
    if (Lancetta.presa(id)) return Tel.nota(tid, { l: [m.k, R.lan, Lancetta.chi, Date.now()] });
    // era già lì: chi l'ha appena fermata non ci sta ripensando
    if (m.p !== R.lan) Lancetta.metti(R, id, m.p);
    else if (R.s === 3) Object.assign(Lancetta, { chi: id, da: Date.now() });
    if (m.f) Lancetta.lascia(id);
  },
  // id: chi la muove, oppure 'tv'
  metti(R, id, p) {
    Object.assign(Lancetta, { chi: id, da: Date.now() });
    R.lan = p;
    // qualcuno ci ha ripensato: il conto alla rovescia si ferma
    if (R.s === 4) {
      ACT.sinAsp();
      render(undefined, true);
    }
    Lancetta.nome();
    if (calm) Lancetta.vista = p;
    else Lancetta.ago.va(p);
    Lancetta.dillo(R);
  },
  lascia(id) {
    if (Lancetta.chi !== id) return;
    Lancetta.chi = null;
    Lancetta.nome();
  },
  // sotto il quadrante: chi la sta muovendo
  nome(prima) {
    const e = $('#sinchi');
    if (!e) return;
    const vuota = !e.innerHTML,
      h = sinChi();
    if (e.testo === h) return; // a ogni movimento sarebbe un ridisegno inutile
    e.innerHTML = e.testo = h;
    if (vuota && !prima) Lancetta.adatta(S.R); // la riga è appena comparsa
  },
  // ai telefoni dei compagni e di chi ha dato l'indizio, poche volte al secondo: lì si muove da sola fino al punto dopo
  dillo(R) {
    const L = [...sinGira(R), P(R.ps[0])].filter(p => p && p.id !== Lancetta.chi && attivo(p));
    if (!L.length) return;
    Lancetta.dopo ||= setTimeout(
      () => {
        Lancetta.dopo = 0;
        if (S.R !== R || !Lancetta.ora()) return;
        const l = [sinK(R), R.lan, Lancetta.chi, Date.now()];
        for (const p of L) if (P(p.id)?.tel) Tel.nota(p.tel, { l });
        Viva.manda('lancetta', l.slice(0, 2), 0);
      },
      L.length > 6 ? 400 : 180,
    );
  },
  async offerta(tid, m) {
    const R = Lancetta.ora();
    if (!R || typeof m.sdp !== 'string' || m.sdp.length > 9000 || !sinGira(R).some(p => p.id === S.phones[tid]?.pid)) return;
    Lancetta.fili[tid]?.chiudi();
    delete Lancetta.fili[tid];
    try {
      const f = await Diretto.rispondi(
        m.sdp,
        sdp => Tel.nota(tid, { r: sdp }),
        x => Lancetta.arriva(tid, x),
      );
      if (f) Lancetta.fili[tid] = f;
    } catch {}
  },
  // il quadrante è grande quanto ci sta: quello che gli sta sotto cambia, la pagina non deve scorrere.
  // Nello stesso turno si può solo restringere, così non va avanti e indietro
  adatta(R) {
    const e = $('.sinquadro'),
      d = document.scrollingElement;
    if (!e || innerWidth <= 1000) return;
    const k = `${sinK(R)}|${R.s < 3 ? 0 : 1}|${innerWidth}|${innerHeight}`;
    if (Lancetta.per !== k) Object.assign(Lancetta, { per: k, largo: 0 });
    const metti = () => e.style.setProperty('--q', Lancetta.largo ? `${Lancetta.largo}px` : '100%');
    metti();
    for (let i = 0; i < 4; i++) {
      const troppo = d.scrollHeight - innerHeight,
        w = $('#sinq').offsetWidth,
        meno = Math.max(innerHeight * 0.45, w - Math.ceil(troppo / 0.56) - 2);
      if (troppo < 1 || meno >= w) break;
      Lancetta.largo = meno;
      metti();
    }
  },
  // dopo ogni ridisegno il quadrante è un elemento nuovo
  monta(R) {
    const e = $('#sinq');
    if (!e) return;
    Lancetta.nome(true);
    Lancetta.adatta(R);
    Lancetta.tacca = null; // rimetterla a posto non fa rumore
    // finito il turno i fili con i telefoni non servono più
    if (R.s !== 3 && R.s !== 4) {
      for (const t in Lancetta.fili) Lancetta.fili[t].chiudi();
      Lancetta.fili = {};
      Lancetta.chi = null;
    }
    // prima di giocare e a carte scoperte sta esattamente dov'è; se no finisce il movimento che stava facendo
    if (R.s < 3 || R.s > 5 || calm) Lancetta.vista = R.lan;
    else {
      Quadrante.muovi(e, Lancetta.vista);
      if (Lancetta.ago.meta !== R.lan) Lancetta.ago.va(R.lan);
    }
    if (e.pronto) return;
    e.pronto = true;
    // dal computer si può sempre: con il mouse, o con il dito se lo schermo principale è un tablet
    trascinaLancetta({
      e,
      qui: () => $('#sinq') || e,
      ora: () => S.R.lan,
      puo: () => !!Lancetta.ora() && !Lancetta.presa('tv'),
      muove: (n, fine) => {
        Lancetta.metti(S.R, 'tv', n);
        Lancetta.vista = n; // chi trascina qui la vuole sotto il dito
        if (!fine) return;
        Lancetta.lascia('tv');
        aggiorna();
      },
    });
  },
};
addEventListener('resize', () => {
  if (S.view === 'game' && S.R?.g === 'sintonia' && $('#sinq')) Lancetta.adatta(S.R);
});
