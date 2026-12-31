// Telefono: le proposte dei compagni a chi decide per la squadra (che cosa sono: js/tv/proposte.js). Servono a Binario morto e, nei giochi
// con «Solo i capitani», quiz e numeri: il compagno risponde come se toccasse a lui, il capitano vede il nome e che cosa direbbe.
const Proposte = {
  NOTA: 60,
  // il foglio che si apre dal basso con una carta o una proposta, per leggerla bene prima di decidere
  foglio: (chiudi, ...cose) =>
    el(
      'div',
      { class: 'prfoglio', on: { click: e => e.target === e.currentTarget && chiudi() } },
      el('section', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'La carta' }, Proposte.x(chiudi), ...cose),
    ),
  x(chiudi) {
    const e = el('button', { class: 'prx', 'aria-label': 'Chiudi', on: { click: chiudi } });
    e.innerHTML = ico('x');
    return e;
  },
  // la riga di una proposta: la faccia, il nome, che cosa propone e la nota
  riga: ([n, i, a], che, nota, tocca) =>
    el(
      tocca ? 'button' : 'div',
      { class: 'prriga', ...(tocca ? { on: { click: tocca } } : {}) },
      av(n, i, a),
      el('span', {}, el('b', {}, n), el('span', {}, che), nota ? el('q', {}, nota) : null),
      tocca ? freccia() : null,
    ),
  // sotto la domanda, sul telefono di chi propone
  nota: s =>
    el(
      'p',
      { class: s.my == null ? 's' : 'f', role: 'status' },
      s.my == null
        ? `Risponde ${s.a}. Tu proponi: lo vede solo chi risponde.`
        : attesa
          ? 'Invio…'
          : `Proposta a ${s.a}. Puoi cambiarla.`,
    ),
  // nei quiz chi ha proposto sta dentro la risposta: arrivando non sposta niente sotto il dito
  facce(s, k) {
    const L = (s.pr || []).filter(x => x[2] === k).map(x => x[0]);
    if (!L.length || s.giu != null) return null;
    return el(
      'span',
      { class: 'prfacce' },
      ...L.slice(0, 3).map(x => av(...x)),
      el('small', {}, L.length > 2 ? `${L[0][0]} e altri ${L.length - 1}` : L.map(x => x[0]).join(' e ')),
    );
  },
  // le proposte sul telefono del capitano; un numero si tocca e finisce nella casella
  lette: s =>
    s.pr?.length && s.my == null
      ? Proposte.gruppo(
          s.pr.map(([chi, che, v]) =>
            Proposte.riga(
              chi,
              che,
              '',
              s.v === 'numero' &&
                (() => {
                  const n = $('#num');
                  n.value = v;
                  n.dispatchEvent(new Event('input', { bubbles: true }));
                  n.focus();
                }),
            ),
          ),
        )
      : null,
  // «Le proposte della squadra», sotto le proprie scelte
  gruppo: (L, vuoto) =>
    el(
      'section',
      { class: 'prgruppo' },
      el('h2', {}, 'Le proposte dei compagni', L.length ? el('i', {}, String(L.length)) : null),
      ...(L.length ? L : [el('p', { class: 's' }, vuoto)]),
    ),
};
