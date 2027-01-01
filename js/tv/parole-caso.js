// Parole a caso: tira fuori una o più parole, per i giochi che si fanno a voce. Non è una partita e non dà punti.
// S.par: c il tipo ('' = di tutto), f la difficoltà (0 = tutte), n quante, chi la persona che le vede sul telefono ('' = tutti, sulla TV),
// L quelle uscite adesso, via quelle già uscite, per non ripetersi. Le parole sono quelle dei giochi, più poche altre in js/testi/parole.js.
const PAR_TIPI = [
  ['Oggetti', [['impostore', 'Oggetto'], ['mimi', 'Oggetti']]],
  ['Animali', [['impostore', 'Animale'], ['mimi', 'Animali']]],
  ['Mestieri', [['impostore', 'Mestiere'], ['mimi', 'Mestieri']]],
  ['Cibo e bevande', [['impostore', 'Cibo'], ['impostore', 'Bevande']]],
  ['Luoghi', [['impostore', 'Luogo']]],
  ['Personaggi', [['impostore', 'Personaggio'], ['mimi', 'Personaggi']]],
  ['Azioni', [['impostore', 'Attività'], ['mimi', 'Azioni']]],
  ['Film e serie', [['mimi', 'Film e serie']]],
]; // prettier-ignore
let parElenco = null; // [{ t, k tipo, l, f }], senza doppioni: si prepara la prima volta che serve
const parTutte = () => {
  if (parElenco) return parElenco;
  const viste = new Set();
  parElenco = [
    ...TESTI.parole,
    ...PAR_TIPI.flatMap(([, fonti], k) =>
      fonti.flatMap(([g, c]) =>
        TESTI[g].filter(x => (g === 'mimi' ? MIMI_K[x.k] : x.c) === c).map(x => ({ t: x.t, k, l: x.l, f: x.f })),
      ),
    ),
  ].filter(x => {
    const t = semplice(x.t);
    return !viste.has(t) && viste.add(t);
  });
  return parElenco;
};
const parAdatte = () =>
  parTutte().filter(x => adatta(x) && (S.par.c === '' || x.k === +S.par.c) && (!S.par.f || x.f === S.par.f));
const parPesca = () => {
  const p = S.par,
    L = parAdatte().map(x => x.t);
  let nuove = L.filter(t => !p.via.includes(t));
  // finite: si ricomincia, ma non da quelle appena lette
  if (nuove.length < p.n) {
    p.via = p.via.filter(t => !L.includes(t) || p.L.includes(t));
    nuove = L.filter(t => !p.via.includes(t));
  }
  p.L = mix(nuove).slice(0, p.n);
  p.via.push(...p.L);
};
const parChi = () => P(S.par.chi) && !P(S.par.chi).off && P(S.par.chi).tel && P(S.par.chi);
// segreta: sulla TV non ci va, nemmeno se il telefono si è scollegato
const parNascosta = () => !!S.par.chi;
const paroleTel = id => {
  const p = S.par;
  if (!parNascosta() || p.chi !== id || !p.L.length) return null;
  return {
    v: 'parola',
    k: `par${p.via.length}`,
    t: p.L.length > 1 ? 'Le vedi solo tu' : 'La vedi solo tu',
    w: p.L.join(', '),
  };
};
Object.assign(VIEW, {
  parole: () => {
    const p = S.par,
      c = parChi(),
      n = p.L.length,
      con = vicini(),
      sullo = !n
        ? figura('parole') + mid(p.n > 1 ? 'Quali parole escono?' : 'Che parola esce?', 'mu')
        : !parNascosta()
          ? p.L.map(t => `<p class="big draw">${esc(t)}</p>`).join('')
          : c
            ? `${av(c.id)}${mid(`${n > 1 ? 'Le parole sono' : 'La parola è'} sul telefono di <b>${N(c.id)}</b>`)}`
            : mid('Il telefono scelto non è collegato: scegliete chi vede la parola', 'mu');
    return `<div class="pescate"><div><div class="cartello n${n > 1 && !parNascosta() ? n : 1}" role="status">${sullo}</div>
    ${row(btn('parN', !n ? (p.n > 1 ? 'Tira fuori le parole' : 'Tira fuori una parola') : p.n > 1 ? 'Altre parole' : 'Un’altra parola', 'pri grande'), n && parNascosta() ? btn('parM', 'Mostra a tutti') : '')}</div>
    <div><div class="row many l">${[['', 'Un po’ di tutto'], ...PAR_TIPI.map((x, i) => [i, x[0]])]
      .map(
        ([i, t]) =>
          `<button class="chip nudo" data-a="parC" data-v="${i}" aria-pressed="${String(p.c) === String(i)}">${t}</button>`,
      )
      .join('')}</div>
    <div class="lista"><div><span class="g"><b>Difficoltà</b></span>${seg(
      'parF',
      [
        [0, 'Tutte'],
        [1, 'Facile'],
        [2, 'Media'],
        [3, 'Difficile'],
      ],
      p.f,
    )}</div><div><span class="g"><b>Quante alla volta</b></span>${seg(
      'parQ',
      [1, 2, 3, 5].map(x => [x, x]),
      p.n,
    )}</div>${
      con.length || parNascosta()
        ? `<div><span class="g"><b>Chi la vede</b><small>${parNascosta() ? 'Solo una persona, sul suo telefono' : 'Tutti, sulla TV'}</small></span>${seg(
            'parV',
            [
              ['', 'Tutti'],
              ['uno', 'Uno solo'],
            ],
            parNascosta() ? 'uno' : '',
          )}${parNascosta() ? `<div class="sottoz row many l">${con.map(x => chip(x.id, 'parP', x.id === p.chi)).join('')}</div>` : ''}</div>`
        : ''
    }</div></div></div>`;
  },
});
const parVia = () => {
  parPesca();
  if (parNascosta() || calm) return beep(700, 0.08);
  const L = mix(parAdatte())
    .slice(0, 24)
    .map(x => x.t);
  requestAnimationFrame(() => {
    if (S.view === 'parole' && !parNascosta()) spin([...app.querySelectorAll('.cartello .draw')], L, S.par.L);
  });
};
// cambiata una scelta, quello che era uscito non c'entra più
const parSvuota = () => {
  clearInterval(spinT);
  S.par.L = [];
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  parN: () => {
    // «Uno solo», ma nessuno con il telefono: prima si sceglie
    if (parNascosta() && !parChi()) return say('Scegliete chi vede la parola');
    parVia();
  },
  parM: () => {
    S.par.chi = '';
  },
  parC: v => {
    S.par.c = v;
    parSvuota();
  },
  parF: v => {
    S.par.f = +v;
    parSvuota();
  },
  parQ: v => {
    S.par.n = +v;
    parSvuota();
  },
  parV: v => {
    parSvuota();
    S.par.chi = v ? vicini()[0]?.id || '' : '';
  },
  parP: v => {
    parSvuota();
    S.par.chi = v;
  },
});
