// LE REAZIONI: chi aspetta tocca una faccina sul telefono e quella sale in TV, ai lati, con l'immagine di chi l'ha mandata.
// Non toccano la partita: niente salvataggio, niente disegno della pagina, e se una si perde non importa.
const Reazioni = {
  // si possono mandare durante un gioco e a fine serata, solo quando sul telefono non c'è altro da fare.
  // A Lupus mai: chi è fuori non deve farsi capire
  puo(s) {
    const R = S.view === 'game' && S.R;
    return (
      !S.noRe &&
      s.v === 'attesa' &&
      !!s.me &&
      !s.me.off &&
      !s.ruolo &&
      !s.b?.length &&
      !shotOn &&
      !inPausa() &&
      (R ? R.g !== 'lupus' && R.s !== 'prima' : S.view === 'fine')
    );
  },
  ultima: {}, // telefono: quando ha mandato l'ultima
  lato: 0,
  arriva(tid, m) {
    const p = P(S.phones[tid]?.pid),
      ora = Date.now();
    if (!p || !Number.isInteger(m.v) || m.v < 0 || m.v >= FACCINE.length || ora - (Reazioni.ultima[tid] || 0) < 300) return;
    if ((document.hidden && !SOLO) || !Reazioni.puo(Tel.schermo(tid))) return;
    Reazioni.ultima[tid] = ora;
    if (SOLO) return Viva.faccina(m.v, p);
    let q = $('#reazioni');
    if (!q) {
      q = document.createElement('div');
      q.id = 'reazioni';
      q.setAttribute('aria-hidden', 'true');
      document.body.append(q);
    }
    if (q.children.length > 13) return; // in tanti insieme: bastano queste
    const e = document.createElement('div');
    // un po' a sinistra e un po' a destra: in mezzo c'è il gioco
    const x = 1 + Math.random() * 9;
    e.style.cssText = `${(Reazioni.lato ^= 1) ? 'left' : 'right'}:${x.toFixed(1)}%;--dx:${(Math.random() * 6 - 3).toFixed(1)}rem;--r:${Math.round(Math.random() * 24 - 12)}deg`;
    e.innerHTML = `<img src="reazioni/${m.v}.webp" alt="">${av(p.id)}`;
    e.addEventListener('animationend', x => x.target === e && e.remove());
    q.append(e);
    setTimeout(() => e.remove(), 4000);
  },
};

/* azioni dei pulsanti */
ACT.noRe = () => {
  S.noRe = S.noRe ? 0 : 1;
};
