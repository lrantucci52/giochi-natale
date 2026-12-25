// Telefono: il Bugiardo con i dadi. s.h i tuoi dadi (si coprono con l'occhio, tenendo premuto si sbirciano), s.pu l'ultima puntata [quanti, faccia, chi],
// s.da da dove si parte [quanti, faccia], s.tot i dadi in gioco, s.va 1 se gli uno valgono sempre, s.vt le vite.
// Si manda un numero solo: quanti × 10 + faccia (s.n [azione, minimo, massimo, passo]).
const Punt = { k: '', n: 1, f: 2, via: '' }; // la schermata, quello che si sta scegliendo, la schermata in cui si è già parlato
const puntaDadi = s => {
  const alza = !s.pu || Punt.n > s.pu[0] || (Punt.n === s.pu[0] && Punt.f > s.pu[1]),
    metti = (n, f) => {
      Punt.n = n;
      Punt.f = f;
      vibra(8);
      disegna();
    },
    piu = (d, nome, ic) => {
      const e = el('button', {
        class: 'bugpiu',
        'aria-label': nome,
        disabled: Punt.n + d < 1 || Punt.n + d > s.tot ? '' : false,
        on: { click: () => metti(Punt.n + d, Punt.f) },
      });
      e.innerHTML = ico(ic);
      return e;
    };
  return [
    el(
      'div',
      { class: 'bugpunta' },
      piu(-1, 'Un dado in meno', 'minus'),
      el('p', { 'aria-live': 'polite' }, el('b', { class: 'cifre' }, Punt.n), el('small', {}, Punt.n > 1 ? 'dadi' : 'dado')),
      piu(1, 'Un dado in più', 'plus'),
    ),
    el(
      'div',
      { class: 'bugfacce', role: 'group', 'aria-label': 'Di che numero' },
      ...[1, 2, 3, 4, 5, 6].map(f => {
        const e = el('button', {
          'aria-label': Bugia.FACCE[f][0],
          'aria-pressed': f === Punt.f,
          on: { click: () => metti(Punt.n, f) },
        });
        e.innerHTML = Bugia.dado(f, s.va);
        return e;
      }),
    ),
    el(
      'button',
      {
        class: 'btn pri bugdi',
        disabled: alza && Punt.via !== s.k ? false : '',
        on: {
          click: () => {
            Punt.via = s.k;
            vibra(20);
            manda({ t: 'act', k: s.k, a: s.n[0], v: Punt.n * 10 + Punt.f });
            disegna();
            // se la TV non risponde si può riprovare
            setTimeout(() => {
              if (Punt.via !== schermo?.k) return;
              Punt.via = '';
              disegna();
            }, 5100);
          },
        },
      },
      alza ? `Di’ «${Bugia.quanti(Punt.n, Punt.f)}»` : 'Più dadi, o un numero più alto',
    ),
  ];
};
Object.assign(V, {
  bugdadi: s => {
    m.className = 'mia mbugia mbugdadi';
    if (Punt.k !== s.k && s.n) [Punt.k, Punt.n, Punt.f] = [s.k, ...s.da];
    const cop = Mano.coperte,
      miei = el('div', {
        class: `bugmiei ${cop ? 'chiusi' : ''}`,
        on: { pointerdown: e => cop && e.currentTarget.classList.add('sbircia') },
      }),
      detto = el('div', { class: 'bugdetto' });
    miei.innerHTML = s.h.map(d => `<span>${Bugia.dado(d, s.va)}${Bugia.dado(0)}</span>`).join('');
    detto.innerHTML = s.pu
      ? `<small></small><p><b>${s.pu[0]}</b><i>×</i>${Bugia.dado(s.pu[1], s.va)}</p>`
      : `<small></small><p><b>${s.tot}</b> dadi</p>`;
    detto.firstChild.textContent = s.pu ? `${s.pu[2]} dice` : 'In gioco';
    return [
      el(
        'div',
        { class: 'testam' },
        el('h1', {}, s.t),
        el('div', { class: 'testab' }, tastoCopri(!cop), tastoAiuto(s)),
        s.s ? el('p', { class: 's' }, s.s) : null,
      ),
      el(
        'div',
        { class: 'tavolino bugtav' },
        detto,
        el('p', { class: 's' }, s.pu ? `${s.tot} dadi in gioco` : ''),
        quelloCheResta(s),
      ),
      miei,
      cop ? el('p', { class: 'f avvisom' }, 'Tieni premuto sui dadi per sbirciare') : null,
      ...(s.n ? puntaDadi(s) : []),
      s.b.length ? el('div', { class: 'tastim' }, ...pulsanti(s)) : null,
    ];
  },
});
for (const t of ['pointerup', 'pointercancel', 'blur'])
  addEventListener(t, () => document.querySelector('.bugmiei.sbircia')?.classList.remove('sbircia'));
