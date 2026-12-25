// Telefono: il Bugiardo. La mano è quella di tutti i giochi di carte (js/telefono/mano.js), ma se ne scelgono da una a tre (s.mx) e si mettono coperte.
// s.ty a che carta si gioca, s.pr quelle buone, s.vt quello che ti resta: [colpi a vuoto] del tamburo o [vite, quante all'inizio].
// 'bugpena': chi rischia preme il grilletto, o sceglie a chi sparare. s.d il tamburo [colpi a vuoto, da dove gira, bum, come], s.cu le vite.
const ManoBug = {
  gara: '',
  tocca(c) {
    const M = Mano.molte,
      solo = x => x % 24 === Bugia.DIAVOLO;
    if (M.has(c)) M.delete(c);
    else {
      // una alla volta, o il Diavolo da solo: la nuova prende il posto delle altre
      if (schermo.mx === 1 || solo(c) || [...M].some(solo)) M.clear();
      if (M.size > 2) M.delete([...M][0]);
      M.add(c);
    }
    vibra(8);
    disegna();
  },
};
const quelloCheResta = s => {
  const e = el('div', { class: 'bugresta' });
  e.innerHTML =
    s.vt.length > 1
      ? s.vt[2]
        ? Bugia.resta(s.vt[0])
        : Bugia.cuori(...s.vt.slice(0, 2))
      : `${Bugia.tamburo(s.vt[0])}<small>${Bugia.rischio(s.vt[0])}</small>`;
  return e;
};
Object.assign(V, {
  bugia: s => {
    m.className = 'mia mbugia';
    Mazzo.prendi('f');
    const cop = Mano.coperte,
      gara = s.k.slice(2).split('.', 2).join();
    if (ManoBug.gara !== gara) Mano.molte.clear();
    ManoBug.gara = gara;
    for (const c of Mano.molte) if (!s.h.includes(c)) Mano.molte.delete(c);
    if (cop) Mano.molte.clear();
    const sel = s.h.filter(c => Mano.molte.has(c)),
      va = s.ca && ManoBur.via !== s.k,
      sp = sel.find(c => c % 24 > 19),
      frase = cop
        ? 'Tieni premuto sulle carte per sbirciare'
        : !sel.length
          ? s.ca
            ? `Scegli ${s.mx > 1 ? 'da una a tre carte' : 'una carta'}: per gli altri sono ${Bugia.TIPI[s.ty][1]}`
            : ''
          : sp != null
            ? `È ${Bugia.il(sp)}`
            : sel.every(c => s.pr.includes(c))
              ? 'È la verità'
              : 'È una bugia';
    return [
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, s.t),
        el('div', { class: 'testab' }, cop || !s.h.length ? null : tastoCopri(), tastoAiuto(s)),
        s.s ? el('p', { class: 's' }, s.s) : null,
      ),
      el(
        'div',
        { class: 'tavolino bugtav' },
        el('div', { class: 'bugsegna' }, el('small', {}, 'Si gioca a'), el('b', {}, Bugia.TIPI[s.ty][1])),
        el('p', { class: 's' }, s.tx),
        quelloCheResta(s),
      ),
      s.h.length
        ? // a carte coperte non si vede neanche quali sono buone
          Mano.ventaglio(
            cop ? { ...s, pr: [] } : s,
            largoM(),
            Math.max(130, innerHeight - (s.b.length || s.ca ? 372 : 330) - 24),
            130,
          )
        : null,
      el('p', { class: 'f avvisom bugfrase' }, frase),
      el(
        'div',
        { class: 'tastim' },
        ...pulsanti(s),
        cop && s.h.length
          ? el('button', { class: `btn giocam ${s.ca ? 'pri' : ''}`, on: { click: () => Mano.copri(false) } }, 'Scopri le carte')
          : s.ca
            ? el(
                'button',
                {
                  class: 'btn pri giocam',
                  disabled: va && sel.length ? false : '',
                  on: { click: () => ManoBur.manda('bugG', sel.join()) },
                },
                sel.length ? `Metti ${Bugia.quante(sel.length, s.ty)}` : 'Tocca le carte',
              )
            : s.b.length || !s.h.length
              ? null
              : el('p', { class: 'f giocam' }, 'Intanto puoi già scegliere'),
      ),
    ];
  },
  bugpena: s => {
    m.className = 'mbugpena';
    const e = s.d || s.cu ? el('div', { class: 'bugrischia' }) : null;
    if (e) {
      const [n, gira, bum, k] = s.d || [];
      e.innerHTML = s.d ? Bugia.tamburo(n, { gira, bum, k }) : Bugia.cuori(...s.cu);
    }
    return [
      el('h1', {}, s.t),
      s.s ? el('p', { class: 's' }, s.s) : null,
      e,
      s.b?.length > 1 ? el('div', { class: 'bugmira' }, ...pulsanti(s)) : pulsanti(s)[0],
    ];
  },
});
