// Telefono: il Ruotone. Si mettono le fiches sui posti, a turno si spinge la ruota o si lascia la pallina, nei bonus si sceglie il pacco, il toro o se scendere.
const figuraR = (f, c) => {
  const e = el('span', { class: c });
  e.innerHTML = Ruotone.figura(f);
  return e;
};
// s.ha i punti, s.pr la puntata dell'ultima volta, s.my quella già mandata
V.rn = s => {
  // la bozza è una scritta, così resta anche se il telefono ricarica la pagina (Bozze, in collegamento.js)
  const mie = bozza.rn?.split(',').map(Number) || s.my || [],
    mia = Ruotone.POSTI.map((_, k) => mie[k] || 0),
    fic = +bozza.rnf || 10,
    messi = Ruotone.somma(mia),
    restano = s.ha - messi,
    uguale = !!s.my && s.my.join() === mia.join(),
    segna = v => {
      vibra(10);
      bozza.rn = v.join();
      Bozze.salva();
      disegna();
    };
  m.className = 'rnm';
  return [
    el('h1', {}, s.t),
    el(
      'p',
      { class: 's' },
      messi
        ? `Ti restano ${Ruotone.numero(restano)} punti su ${Ruotone.numero(s.ha)}.`
        : `Hai ${Ruotone.numero(s.ha)} punti. Tocca dove vuoi puntare.`,
    ),
    el(
      'div',
      { class: 'rnposti' },
      ...Ruotone.POSTI.map((p, k) =>
        el(
          'button',
          {
            style: `--t:${p.t}`,
            class: mia[k] ? 'piena' : '',
            disabled: restano < 10 ? '' : false,
            'aria-label': `${p.x ? `${p.x} volte la puntata` : `Bonus ${p.n}, ${Ruotone.rende(p)}`}, ${p.c} spicchi su 48${mia[k] ? `: ${mia[k]} punti` : ''}`,
            on: {
              click: () => segna(mia.map((x, i) => (i === k ? x + Math.min(fic, restano) : x))),
            },
          },
          p.f ? figuraR(p.f, 'rnico') : null,
          el('span', {}, el('b', {}, p.n), el('small', {}, p.x ? `${p.c} su 48` : `fino a ×${p.a}`)),
          mia[k] ? el('span', { class: 'rnfic' }, Ruotone.numero(mia[k])) : null,
        ),
      ),
    ),
    el(
      'div',
      { class: 'rnriga2' },
      el('span', { class: 's' }, 'Ogni tocco'),
      el(
        'div',
        { class: 'seg' },
        ...Ruotone.FICHES.map(x =>
          el(
            'button',
            {
              'aria-pressed': x === fic,
              on: {
                click: () => {
                  bozza.rnf = String(x);
                  Bozze.salva();
                  disegna();
                },
              },
            },
            String(x),
          ),
        ),
      ),
      messi
        ? el('button', { class: 'btn sm', on: { click: () => segna(mia.map(() => 0)) } }, 'Togli')
        : s.pr
          ? el('button', { class: 'btn sm', on: { click: () => segna(s.pr) } }, 'Come prima')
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
            rispondi([...mia]);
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
    uguale ? el('p', { class: 'f', role: 'status' }, 'Puoi cambiarla finché non si gira.') : null,
  ];
};
// una cosa da fare per tutti: se il messaggio non arriva dopo un po' si può rifare
const unaVolta = s => {
  let fatto = false;
  return () => {
    if (fatto) return;
    fatto = true;
    vibra(60);
    manda({ t: 'act', k: s.k, a: s.b[0][0], v: s.b[0][1] });
    setTimeout(() => (fatto = false), 2500);
  };
};
// la ruota vera, da spingere con il dito: s.a l'angolo a cui è ferma sulla TV. Quanto forte non conta
V.rnG = s => {
  const tela = el('canvas', {}),
    ruota = el('button', { class: 'rngira', 'aria-label': 'Gira la ruota' }, tela),
    vai = unaVolta(s);
  let ang = s.a,
    da = null,
    t0 = 0,
    fatta = 0;
  const angolo = e => {
      const r = ruota.getBoundingClientRect();
      return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
    },
    metti = () => (tela.style.transform = `rotate(${ang}deg)`),
    parti = verso => {
      tela.style.transition = 'transform 2.4s cubic-bezier(0.15, 0.6, 0.3, 1)';
      ang += verso * 1080;
      metti();
      vai();
    };
  metti();
  Ruotone.disegna(tela, Math.min(900, Math.round(innerWidth * 1.24 * Math.min(2, devicePixelRatio || 1))));
  ruota.addEventListener('pointerdown', e => {
    da = angolo(e);
    t0 = fatta = 0;
    ruota.setPointerCapture?.(e.pointerId);
    tela.style.transition = 'none';
  });
  ruota.addEventListener('pointermove', e => {
    if (da == null) return;
    const g = angolo(e),
      d = ((g - da + 540) % 360) - 180;
    da = g;
    ang += d;
    fatta += d;
    metti();
    if (Math.abs(fatta) > 26) {
      da = null;
      t0 = 1;
      parti(Math.sign(fatta));
    }
  });
  for (const x of ['pointerup', 'pointercancel']) ruota.addEventListener(x, () => (da = null));
  // un tocco e basta la gira lo stesso; una spinta già partita non si ripete
  ruota.addEventListener('click', () => t0 || Math.abs(fatta) > 6 || parti(1));
  m.className = 'rnm';
  return [
    el('h1', {}, s.t),
    el('p', { class: 's' }, 'Dalle una spinta e guarda la TV.'),
    el('div', { class: 'rnmezza' }, el('i', {}), ruota),
  ];
};
V.rnL = s => {
  const vai = unaVolta(s),
    b = el('button', { class: 'rnlascia', 'aria-label': 'Lascia la pallina' });
  b.innerHTML = Ruotone.figura('pallina');
  b.addEventListener('click', () => {
    b.classList.add('via');
    setTimeout(() => b.classList.remove('via'), 2500);
    vai();
  });
  m.className = 'rnm nelbonus verdern';
  return [el('h1', {}, s.t), el('p', { class: 's' }, 'Tocca la pallina quando vuoi: cade sulla TV.'), b];
};
// bonus Pacchi: s.p quanto si è puntato
V.rnP = s => {
  m.className = 'rnm nelbonus';
  return [
    el('h1', {}, s.my == null ? 'Scegli un pacco' : `Hai il pacco ${s.my + 1}`),
    el(
      'p',
      { class: 's' },
      s.my == null ? `Moltiplica i tuoi ${Ruotone.numero(s.p)} punti, da 1 a 25 volte.` : 'Puoi cambiarlo finché non si aprono.',
    ),
    el(
      'div',
      { class: 'rnscelta' },
      ...Array.from({ length: 15 }, (_, i) =>
        el(
          'button',
          {
            'aria-pressed': s.my === i,
            'aria-label': `Pacco ${i + 1}`,
            on: {
              click: () => {
                vibra(15);
                rispondi(i);
              },
            },
          },
          figuraR(`pacco${(i + Math.floor(i / 5) * 2) % 5}`, 'rnico'),
          el('b', {}, String(i + 1)),
        ),
      ),
    ),
  ];
};
// bonus Tori: s.p quanto si gioca
V.rnR = s => {
  m.className = 'rnm nelbonus rosarn';
  return [
    el('h1', {}, s.my == null ? 'Chi vince la corsa?' : `Tifi per ${Ruotone.TORI[s.my].n}`),
    el('p', { class: 's' }, `Con i tuoi ${Ruotone.numero(s.p)} punti: il primo li moltiplica per 20, poi per 8, per 3 e per 1.`),
    el(
      'div',
      { class: 'rnscelta rnquattro' },
      ...Ruotone.TORI.map((x, i) =>
        el(
          'button',
          {
            style: `--t:${x.t}`,
            'aria-pressed': s.my === i,
            on: {
              click: () => {
                vibra(15);
                rispondi(i);
              },
            },
          },
          figuraR(`toro${i}`, 'rnico'),
          el('b', {}, x.n),
        ),
      ),
    ),
    s.my == null ? null : el('p', { class: 's' }, 'Puoi cambiarla finché non si parte.'),
  ];
};
// bonus Razzo: s.ta a che tappa si è
V.rnS = s => {
  const ora = Ruotone.TAPPE[s.ta] * s.p,
    scelta = (v, titolo, sotto, c) =>
      el(
        'button',
        {
          class: `rnbivio ${c}`,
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
  m.className = 'rnm nelbonus notturno';
  return [
    figuraR('razzo', 'rnico grandern'),
    el('h1', {}, `Sei a ×${Ruotone.TAPPE[s.ta]}`),
    scelta(1, `Scendo con ${Ruotone.numero(ora)}`, 'Sicuri, subito', 'prendern'),
    scelta(0, 'Resto', `Metà delle volte sali a ${Ruotone.numero(Ruotone.TAPPE[s.ta + 1] * s.p)}, metà cadi e prendi ${Ruotone.numero(Ruotone.CADE * s.p)}`, ''), // prettier-ignore
    el('p', { class: 's' }, 'Se non scegli, scendi.'),
  ];
};
// mentre si guarda la TV e alla fine: s.den con quanto si gioca il bonus (s.entra: è appena uscito), s.re il toro scelto, s.gio le puntate, s.p il posto uscito, s.mul per quanto si moltiplica, s.vin quanto è tornato
V.rnV = s => {
  const messi = Ruotone.somma(s.gio),
    p = s.p == null ? null : Ruotone.POSTI[s.p],
    mio = p && (s.den || s.gio[s.p]),
    bonus = mio && !p.x,
    netto = s.vin - messi;
  m.className = `rnm ${bonus ? ['nelbonus', 'nelbonus verdern', 'nelbonus rosarn', 'nelbonus notturno'][s.p - 4] : ''}`;
  if (bonus && s.entra) {
    if (bozza.entrato !== s.gio.join() + s.p) vibra([40, 60, 40, 60, 120]);
    bozza.entrato = s.gio.join() + s.p;
    return [
      figuraR(p.f, 'rnico rnentrata'),
      el('h1', { class: 'rngrido' }, `${p.n}!`),
      el(
        'p',
        { class: 's' },
        `Giochi il bonus con ${Ruotone.numero(mio)} punti${mio > Ruotone.CASA ? '' : ', li mette la casa'}.`,
      ),
    ];
  }
  return [
    el(
      'h1',
      { class: s.fine && netto > 0 ? 'bene' : '' },
      s.fine
        ? netto > 0
          ? `Hai vinto ${Ruotone.numero(netto)}!`
          : netto
            ? `Persi ${Ruotone.numero(-netto)}`
            : 'Vai in pari'
        : !p
          ? `${Ruotone.numero(messi)} punti in gioco`
          : s.pac
            ? `Il tuo è il pacco ${s.pac}`
            : s.re != null
              ? `Forza ${Ruotone.TORI[s.re].n}!`
              : s.sceso
                ? `Sceso con ${Ruotone.numero(s.sceso * mio)}`
                : mio
                  ? p.x
                    ? `Esce ${p.n}!`
                    : 'Sei nel bonus!'
                  : `Esce ${p.n}`,
    ),
    el(
      'p',
      { class: 's' },
      s.fine ? `Hai ${Ruotone.numero(s.ha)} punti: sei ${s.pos}°.` : p && !mio ? 'Non ci avevi puntato.' : 'Guarda la TV.',
    ),
    bonus && s.fine
      ? el(
          'div',
          { class: 'rnvolte' },
          figuraR(p.f, 'rnico'),
          el('b', {}, `×${s.mul}`),
          el('small', {}, `${Ruotone.numero(mio)} punti diventano ${Ruotone.numero(s.vin)}`),
        )
      : bonus
        ? figuraR(p.f, 'rnico rnguarda')
        : null,
    el(
      'div',
      { class: 'rnposti fermi' },
      ...Ruotone.POSTI.flatMap((x, k) =>
        s.gio[k]
          ? [
              el(
                'div',
                {
                  style: `--t:${x.t}`,
                  class: s.p == null ? '' : s.p === k ? 'rnsi' : 'no',
                },
                x.f ? figuraR(x.f, 'rnico') : null,
                el('b', {}, x.n),
                el('span', { class: 'rnfic' }, Ruotone.numero(s.gio[k])),
                s.fine && s.p === k && !bonus ? el('small', {}, `×${s.mul} = ${Ruotone.numero(s.vin)}`) : null,
              ),
            ]
          : [],
      ),
    ),
    s.zero ? el('p', { class: 's' }, `Eri a zero: riparti da ${Ruotone.MINIMO}.`) : null,
    s.beve ? el('p', { class: 's' }, 'Un sorso, oppure gira su te stesso.') : null,
  ];
};
