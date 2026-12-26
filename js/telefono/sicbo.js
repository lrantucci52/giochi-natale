// Telefono: il Sic Bo. Si mettono le fiches sui posti, divisi in quattro pagine; a turno si scuote il bicchiere e i dadi cadono sulla TV.
const conSvg = (tag, h, o = {}) => {
  const e = el(tag, o);
  e.innerHTML = h;
  return e;
};
// s.ha i punti, s.pr la puntata dell'ultima volta, s.my quella già mandata
V.sb = s => {
  // la bozza è una scritta, così resta anche se il telefono ricarica la pagina (Bozze, in collegamento.js)
  const mia = bozza.sb ? JSON.parse(bozza.sb) : { ...(s.my || {}) },
    pag = +bozza.sbp || 0,
    fic = +bozza.sbf || 10,
    messi = SicBo.somma(mia),
    restano = s.ha - messi,
    dove = Object.keys(mia).map(k => SicBo.POSTI[k].n),
    uguale = !!s.my && JSON.stringify(s.my) === JSON.stringify(mia),
    segna = (k, v) => {
      vibra(10);
      bozza[k] = v;
      Bozze.salva();
      disegna();
    },
    posto = k => {
      const p = SicBo.POSTI[k];
      return el(
        'button',
        {
          class: `${p.g} ${mia[k] ? 'piena' : ''}`,
          disabled: restano < 10 ? '' : false,
          'aria-label': `${p.n}, paga ${p.g === 'numero' ? '1:1, 2:1 o 12:1' : p.p}${mia[k] ? `: ${mia[k]} punti` : ''}`,
          on: { click: () => segna('sb', JSON.stringify({ ...mia, [k]: (mia[k] || 0) + Math.min(fic, restano) })) },
        },
        p.d.length ? conSvg('span', SicBo.dadi(p.d)) : el('b', {}, p.t ? String(p.t) : p.n),
        p.g === 'meta' ? el('small', {}, p.s) : null,
        p.g === 'somma' || p.g === 'tutti' ? el('small', {}, p.p) : null,
        mia[k] ? el('span', { class: 'sbfic' }, Ruotone.numero(mia[k])) : null,
      );
    },
    SOPRA = { doppio: 'Doppio, paga 11:1', coppia: 'Due numeri diversi, paga 6:1', tris: 'Un tris preciso, paga 180:1', numero: 'Un numero: 1:1, due volte 2:1, tre 12:1' }; // prettier-ignore
  m.className = 'rnm';
  return [
    el('h1', {}, s.t),
    el(
      'p',
      { class: 's sbdove' },
      messi
        ? `${dove.slice(0, 2).join(', ')}${dove.length > 2 ? ` e altri ${dove.length - 2}` : ''}. Ti restano ${Ruotone.numero(restano)} punti.`
        : `Hai ${Ruotone.numero(s.ha)} punti. Tocca dove vuoi puntare.`,
    ),
    el(
      'div',
      { class: 'seg sbpagine' },
      ...SicBo.PAGINE.map(([n, gr], i) =>
        el(
          'button',
          { 'aria-pressed': i === pag, on: { click: () => segna('sbp', String(i)) } },
          n,
          gr.some(g => SicBo.di(g).some(k => mia[k])) ? el('i', {}) : null,
        ),
      ),
    ),
    el(
      'div',
      { class: 'sbposti' },
      ...SicBo.PAGINE[pag][1].flatMap(g => [
        SOPRA[g] ? el('p', { class: 'f' }, SOPRA[g]) : null,
        el('div', { class: 'sbgriglia g' + g }, ...SicBo.di(g).map(posto)),
      ]),
    ),
    el(
      'div',
      { class: 'rnriga2' },
      el('span', { class: 's' }, 'Ogni tocco'),
      el(
        'div',
        { class: 'seg' },
        ...Ruotone.FICHES.map(x =>
          el('button', { 'aria-pressed': x === fic, on: { click: () => segna('sbf', String(x)) } }, String(x)),
        ),
      ),
      messi
        ? el('button', { class: 'btn sm', on: { click: () => segna('sb', '{}') } }, 'Togli')
        : s.pr
          ? el('button', { class: 'btn sm', on: { click: () => segna('sb', JSON.stringify(s.pr)) } }, 'Come prima')
          : null,
    ),
    el(
      'button',
      {
        class: 'btn pri',
        disabled: !messi || uguale ? '' : false,
        on: {
          click: () => {
            vibra(15);
            rispondi({ ...mia });
          },
        },
      },
      !messi
        ? 'Metti almeno una fiche'
        : uguale
          ? attesa
            ? 'Invio…'
            : 'Puntata fatta'
          : `${s.my ? 'Cambia: ' : 'Punta '}${Ruotone.numero(messi)}`,
    ),
    uguale ? el('p', { class: 'f', role: 'status' }, 'Puoi cambiarla finché non si lancia.') : null,
  ];
};
// il bicchiere: si scuote con il dito, o il telefono stesso dove si può, e i dadi partono. Va bene anche un tocco
V.sbG = s => {
  const vai = unaVolta(s),
    b = conSvg('button', Bugia.bicchiere(''), { class: 'sbbicch', 'aria-label': 'Lancia i dadi' });
  let da = null,
    x = 0,
    verso = 0,
    scosse = 0,
    fatto = 0;
  const parti = () => {
      if (fatto) return;
      fatto = 1;
      b.style.transform = '';
      b.classList.add('via');
      setTimeout(() => {
        b.classList.remove('via');
        fatto = scosse = 0;
      }, 2500);
      vai();
    },
    scossa = () => {
      vibra(15);
      if (++scosse > 3) parti();
    },
    muove = e => {
      if (!b.isConnected) return removeEventListener('devicemotion', muove);
      const a = e.acceleration;
      if (a && Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 14 && e.timeStamp - x > 120) {
        x = e.timeStamp;
        scossa();
      }
    };
  b.addEventListener('pointerdown', e => {
    da = [e.clientX, e.clientY, e.clientX];
    scosse = verso = 0;
    b.setPointerCapture?.(e.pointerId);
  });
  b.addEventListener('pointermove', e => {
    if (!da || fatto) return;
    const dx = e.clientX - da[2];
    b.style.transform = `translate(${e.clientX - da[0]}px,${(e.clientY - da[1]) * 0.4}px) rotate(${(e.clientX - da[0]) / 6}deg)`;
    if (Math.abs(dx) < 14) return;
    da[2] = e.clientX;
    if (verso && Math.sign(dx) !== verso) scossa();
    verso = Math.sign(dx);
  });
  for (const t of ['pointerup', 'pointercancel'])
    b.addEventListener(t, () => {
      da = null;
      if (!fatto) b.style.transform = '';
    });
  b.addEventListener('click', parti);
  addEventListener('devicemotion', muove);
  m.className = 'rnm';
  return [el('h1', {}, s.t), el('p', { class: 's' }, 'Scuoti il bicchiere con il dito, o toccalo. Poi guarda la TV.'), b];
};
// mentre si guarda la TV e alla fine: s.gio le puntate, s.d i dadi usciti, s.vin quanto è tornato
V.sbV = s => {
  const messi = SicBo.somma(s.gio),
    netto = s.vin - messi,
    rende = k => (s.d ? SicBo.POSTI[k].v(s.d) : 0),
    L = Object.keys(s.gio).sort((a, b) => rende(b) - rende(a) || s.gio[b] - s.gio[a]),
    max = 6;
  m.className = 'rnm';
  return [
    el(
      'h1',
      { class: s.d && netto > 0 ? 'bene' : '' },
      !s.d
        ? `${Ruotone.numero(messi)} punti in gioco`
        : netto > 0
          ? `Hai vinto ${Ruotone.numero(netto)}!`
          : netto
            ? `Persi ${Ruotone.numero(-netto)}`
            : 'Vai in pari',
    ),
    el('p', { class: 's' }, s.d ? `Hai ${Ruotone.numero(s.ha)} punti: sei ${s.pos}°.` : 'Guarda la TV.'),
    s.d ? conSvg('div', `${SicBo.dadi(s.d)}<b>${SicBo.dice(s.d)}</b>`, { class: 'sbuscito' }) : null,
    el(
      'div',
      { class: 'sbmie' },
      ...L.slice(0, max).map(k =>
        el(
          'div',
          { class: !s.d ? '' : rende(k) ? 'sbsi' : 'no' },
          el('b', {}, SicBo.POSTI[k].n),
          el('span', {}, rende(k) ? `${Ruotone.numero(s.gio[k])}, paga ${rende(k)}:1` : Ruotone.numero(s.gio[k])),
          rende(k) ? el('b', {}, `+${Ruotone.numero(s.gio[k] * rende(k))}`) : null,
        ),
      ),
    ),
    L.length > max ? el('p', { class: 'f' }, `e altri ${L.length - max} posti`) : null,
    s.zero ? el('p', { class: 's' }, `Eri a zero: riparti da ${SicBo.MINIMO}.`) : null,
    s.beve ? el('p', { class: 's' }, 'Un sorso, oppure gira su te stesso.') : null,
  ];
};
