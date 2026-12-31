// Telefono: le proposte dei compagni a chi decide per la squadra (che cosa sono: js/tv/proposte.js). Servono a Binario morto e, nei giochi
// con «Solo i capitani», a ogni domanda: il compagno risponde come se toccasse a lui, il capitano vede il nome e che cosa direbbe.
const Proposte = {
  NOTA: 60,
  // il foglio che si apre dal basso con una carta o una proposta, per leggerla bene prima di decidere
  foglio: (chiudi, ...cose) =>
    el(
      'div',
      { class: 'prfoglio', on: { click: e => e.target === e.currentTarget && chiudi() } },
      el(
        'section',
        { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'La carta' },
        Proposte.x(chiudi),
        ...cose,
      ),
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
  // «Le proposte della squadra», sotto le proprie scelte
  gruppo: (L, vuoto) =>
    el(
      'section',
      { class: 'prgruppo' },
      el('h2', {}, 'Le proposte dei compagni', L.length ? el('i', {}, String(L.length)) : null),
      ...(L.length ? L : [el('p', { class: 's' }, vuoto)]),
    ),
};
