// Telefono: la Slot. Si punta con due tocchi (o uno, se va bene come prima), a turno si tira la leva, e dopo due rulli si sceglie.
const figuraT = (s, c = '') => {
  const e = el('span', { class: `figurat ${c}` });
  e.innerHTML = Slot.figura(s);
  return e;
};
// s.ha i punti, s.pu le puntate possibili, s.pr [simbolo, puntata] proposti, s.my quello che si è già mandato
V.slot = s => {
  // la bozza è una scritta, così resta anche se il telefono ricarica la pagina (Bozze, in collegamento.js)
  const [a, b] = bozza.slot?.split(',').map(Number) || s.my || s.pr,
    sim = a != null && Slot.SIMBOLI[a] ? a : null,
    p = s.pu.includes(b) ? b : s.pr[1],
    uguale = !!s.my && s.my[0] === sim && s.my[1] === p,
    scegli = (x, y) => () => {
      vibra(10);
      bozza.slot = `${x},${y}`;
      Bozze.salva();
      disegna();
    };
  m.className = 'slotm';
  return [
    el('h1', {}, s.t),
    el(
      'div',
      { class: 'simboli' },
      ...Slot.SIMBOLI.map((x, k) =>
        el(
          'button',
          {
            'aria-pressed': k === sim,
            'aria-label': `${x.n}: due uguali per ${Slot.volte(x.due)}, tre uguali per ${Slot.volte(x.tre)}`,
            on: { click: scegli(k, p) },
          },
          figuraT(k),
          el('b', {}, x.n),
          el('span', {}, el('small', {}, '2 uguali'), `×${Slot.volte(x.due)}`),
          el('span', {}, el('small', {}, '3 uguali'), `×${Slot.volte(x.tre)}`),
        ),
      ),
    ),
    el(
      'div',
      { class: 'puntat' },
      el('p', {}, `Hai ${Slot.numero(s.ha)} punti. Quanti ne punti?`),
      el(
        'div',
        { class: 'seg' },
        ...s.pu.map(x =>
          el(
            'button',
            { 'aria-pressed': x === p, disabled: sim == null ? '' : false, on: { click: scegli(sim, x) } },
            x === s.ha ? 'Tutto' : String(x),
          ),
        ),
      ),
    ),
    el(
      'button',
      {
        class: 'btn pri',
        disabled: sim == null || uguale ? '' : false,
        on: {
          click: () => {
            vibra(15);
            rispondi([sim, p]);
          },
        },
      },
      sim == null
        ? 'Tocca un simbolo'
        : uguale
          ? attesa
            ? 'Invio…'
            : 'Puntata fatta'
          : `${s.my ? 'Cambia: ' : 'Punta '}${p} ${Slot.SIMBOLI[sim].su}`,
    ),
    uguale ? el('p', { class: 'f', role: 'status' }, 'Puoi cambiarla finché non si gira.') : null,
  ];
};
// la leva: si trascina giù, o si tocca e basta
V.slotL = s => {
  const [az, v] = s.b[0],
    pomo = el('button', { class: 'pomot', 'aria-label': 'Tira la leva' }),
    corsa = el('div', { class: 'corsat' }, el('i', {}), pomo);
  let da = null,
    mosso = false, // trascinata poco e lasciata: non vale come un tocco
    fatto = false;
  const giu = () => Math.max(1, corsa.clientHeight - pomo.offsetHeight),
    metti = (y, piano) => {
      pomo.style.transition = piano ? 'transform 0.25s' : 'none';
      pomo.style.transform = `translateY(${y}px)`;
    },
    tira = () => {
      if (fatto) return;
      fatto = true;
      metti(giu(), true);
      vibra(60);
      manda({ t: 'act', k: s.k, a: az, v });
      // se il messaggio non arriva la leva torna su, e si può ritirare
      setTimeout(() => {
        fatto = false;
        metti(0, true);
      }, 2500);
    };
  pomo.addEventListener('pointerdown', e => {
    da = e.clientY;
    mosso = false;
    pomo.setPointerCapture?.(e.pointerId);
  });
  pomo.addEventListener('pointermove', e => {
    if (da == null || fatto) return;
    const y = Math.min(giu(), Math.max(0, e.clientY - da));
    if (y > 8) mosso = true;
    metti(y);
    if (y > giu() * 0.7) {
      da = null;
      tira();
    }
  });
  for (const x of ['pointerup', 'pointercancel'])
    pomo.addEventListener(x, () => {
      if (da != null && !fatto) metti(0, true);
      da = null;
    });
  pomo.addEventListener('click', () => mosso || tira());
  m.className = 'slotm';
  return [el('h1', {}, s.t), el('p', { class: 's' }, 'Trascinala giù e guarda la TV.'), corsa];
};
// due rulli fermi: s.gio [simbolo, puntata], s.n quante volte è già uscito, s.ora quanto si incassa subito, s.se [se esce ancora, se non esce]
V.slotk = s => {
  const [sim, p] = s.gio,
    x = Slot.SIMBOLI[sim],
    scelta = (v, titolo, sotto, c) =>
      el(
        'button',
        {
          class: `sceltat ${c}`,
          'aria-pressed': s.my === v,
          on: {
            click: () => {
              vibra(20);
              rispondi(v);
            },
          },
        },
        el('b', {}, titolo),
        el('span', {}, sotto),
      );
  m.className = 'slotm';
  return [
    el('p', { class: 'usciti' }, ...[0, 1].map(k => figuraT(sim, k < s.n ? '' : 'no'))),
    el('h1', {}, s.n > 1 ? 'Due su due!' : 'Ce l’hai!'),
    scelta(1, `Incassa ${Slot.numero(s.ora)}`, 'Sicuri, subito', 'prende'),
    scelta(0, `Rischia per ${Slot.numero(s.se[0])}`, `Esce ${x.c} volte su 20, se no prendi ${Slot.numero(s.se[1])}`, ''),
    el('p', { class: 's' }, `Avevi puntato ${Slot.numero(p)}. Se non scegli, rischi.`),
  ];
};
// mentre gira e alla fine: s.vin quanto è tornato, s.preso quanto si era incassato, s.secco se si riparte da 20, s.beve se tocca un sorso,
// s.dopo quanti girano prima di te
V.slotV = s => {
  const [sim, p] = s.gio,
    netto = s.vin - p;
  m.className = 'c slotv';
  return [
    el('p', { class: 'usciti' }, figuraT(sim)),
    el(
      'h1',
      { class: s.fine && netto > 0 ? 'bene' : '' },
      s.fine
        ? netto > 0
          ? `Hai vinto ${Slot.numero(netto)}!`
          : netto
            ? `Persi ${Slot.numero(-netto)}`
            : 'Puntata ripresa'
        : s.preso != null
          ? `Incassi ${Slot.numero(s.preso)}`
          : `${Slot.numero(p)} ${Slot.SIMBOLI[sim].su}`,
    ),
    el(
      'p',
      { class: 's' },
      s.fine
        ? `Hai ${Slot.numero(s.ha)} punti: sei ${s.pos}°.`
        : s.preso != null
          ? 'Sono tuoi, comunque vada.'
          : s.dopo
            ? s.dopo > 1
              ? `Tocca a te fra ${s.dopo} giri.`
              : 'Dopo tocca a te.'
            : 'Guarda la TV.',
    ),
    s.secco ? el('p', { class: 's' }, 'Eri a secco: riparti da 20.') : null,
    s.beve ? el('p', { class: 's' }, 'Un sorso, oppure fai il rumore della slot.') : null,
  ];
};
