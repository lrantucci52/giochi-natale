// Telefono: la Roulette. Il tavolo in piedi: si tocca un numero, una riga tra due numeri o un colore, e ci va una fiche.
// Tenendo il dito giù si vede sotto quale puntata si è, e la fiche si lascia dove si vuole. A turno si lancia la pallina.
// La bozza è una scritta, così resta anche se il telefono ricarica la pagina (Bozze, in collegamento.js): un pezzo per ogni gesto,
// «posto.punti-posto.punti», separati da virgole, così «Togli» leva l'ultimo.
const roLeggi = t =>
    (t || '')
      .split(',')
      .filter(Boolean)
      .map(x => x.split('-').map(y => y.split('.').map(Number))),
  roScrivi = L => L.map(x => x.map(y => y.join('.')).join('-')).join(',');
const roHtml = h => {
  const e = el('div', { class: 'rotavolo' });
  e.innerHTML = h;
  return e;
};
const roMieFiches = (L, f) =>
  L.map(([k, n]) => `<span class="romessa ${Roulette.taglio(n)} ${f == null ? '' : Roulette.POSTI[k].n.includes(f) ? 'rovince' : 'roperde'}" style="${Roulette.punto(k, 1)}"><small>${Roulette.corto(n)}</small></span>`).join(''); // prettier-ignore
// s.ha i punti, s.pr la puntata dell'ultima volta, s.my quella già mandata, s.us gli ultimi numeri
V.ro = s => {
  const gesti = bozza.ro != null ? roLeggi(bozza.ro) : (s.my || []).map(x => [x]),
    mia = Roulette.unisci(gesti.flat()),
    fic = +bozza.rof || 10,
    messi = Roulette.somma(mia),
    restano = Math.floor((s.ha - messi) / 10) * 10,
    ordina = L => [...L].sort((a, b) => a[0] - b[0]).join('|'),
    uguale = !!s.my && ordina(s.my) === ordina(mia),
    ruota = !!bozza.ror,
    segna = L => {
      vibra(10);
      bozza.ro = roScrivi(L);
      Bozze.salva();
      disegna();
    },
    metti = L => {
      // L: [[posto, quante fiches]…]; con una sola, se i punti non bastano si mettono quelli che restano
      const serve = fic * L.reduce((a, x) => a + x[1], 0);
      if (L.length === 1 && restano >= 10) return segna([...gesti, [[L[0][0], Math.min(serve, restano)]]]);
      if (serve <= restano) segna([...gesti, L.map(([k, n]) => [k, n * fic])]);
    },
    riga = el('p', { class: 'rodove', role: 'status' }),
    scrivi = k => {
      const p = Roulette.POSTI[k];
      riga.replaceChildren(el('b', {}, p.d), ` ${Roulette.paga(k)}`);
    },
    ultimo = gesti.at(-1);
  if (ultimo?.length === 1) scrivi(ultimo[0][0]);
  else if (ultimo) riga.textContent = `${ultimo.length} puntate, ${Roulette.numero(Roulette.somma(ultimo))} punti`;
  else riga.textContent = ruota ? 'Un numero e i suoi quattro vicini' : 'Tocca un numero, o la riga tra due';
  m.className = 'rom';
  return [
    el(
      'div',
      { class: 'rotesta' },
      el(
        'p',
        {},
        el('b', {}, Roulette.numero(s.ha - messi)),
        ' punti',
        messi ? el('span', {}, ` su ${Roulette.numero(s.ha)}`) : null,
      ),
      el(
        'div',
        { class: 'seg' },
        ...['Tavolo', 'Ruota'].map((t, i) =>
          el(
            'button',
            {
              'aria-pressed': ruota === !!i,
              on: {
                click: () => {
                  bozza.ror = i ? '1' : '';
                  Bozze.salva();
                  disegna();
                },
              },
            },
            t,
          ),
        ),
      ),
    ),
    riga,
    ruota ? roRuota(metti, restano, fic) : roTappeto(mia, k => metti([[k, 1]]), scrivi, restano),
    el(
      'div',
      { class: 'rofondo' },
      ...Roulette.FICHES.map(
        x =>
        el('button', {
          class: `rofic ${Roulette.taglio(x)}`,
          'aria-pressed': x === fic,
          'aria-label': `Fiche da ${x}`,
          on: {
            click: () => {
              bozza.rof = String(x);
              Bozze.salva();
              disegna();
            },
          },
        }, el('span', {}, String(x))), // prettier-ignore
      ),
      messi
        ? el('button', { class: 'btn sm', on: { click: () => segna(gesti.slice(0, -1)) } }, 'Togli')
        : s.pr
          ? el('button', { class: 'btn sm', on: { click: () => segna(s.pr.map(x => [x])) } }, 'Come prima')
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
            rispondi(mia.map(x => [...x]));
          },
        },
      },
      !messi
        ? 'Metti almeno una fiche'
        : uguale
          ? attesa
            ? 'Invio…'
            : 'Puntata fatta, puoi cambiarla'
          : `${s.my ? 'Cambia: ' : 'Punta '}${Roulette.numero(messi)}`,
    ),
  ];
};
// il tavolo da toccare. Il dito che scorre mostra dove cadrebbe la fiche e quali numeri copre; fuori dal tavolo non si punta
const roTappeto = (mia, fatto, scrivi, restano) => {
  const e = roHtml(Roulette.tavolo({ dritto: 1, a: 'ro', sopra: roMieFiches(mia) })),
    t = e.firstChild,
    B = [...t.querySelectorAll('[data-v]')],
    numeri = B.filter(b => b.classList.contains('ron')),
    sotto = ev => document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.rotav [data-v]')?.dataset.v,
    mostra = k => {
      const L = k == null ? [] : Roulette.POSTI[k].n;
      numeri.forEach(b => b.classList.toggle('coperto', L.includes(+b.dataset.v)));
      if (k != null) scrivi(k);
    };
  let ora = null,
    da = null;
  t.addEventListener('pointerdown', ev => {
    if (restano < 10 || !ev.isPrimary) return;
    t.setPointerCapture?.(ev.pointerId);
    da = [ev.clientX, ev.clientY];
    ora = sotto(ev) ?? null;
    mostra(ora);
  });
  t.addEventListener('pointermove', ev => {
    if (!da) return;
    // appena il dito scorre le righe diventano più larghe: è più facile fermarcisi sopra
    if (Math.hypot(ev.clientX - da[0], ev.clientY - da[1]) > 8) t.classList.add('scorre');
    const k = sotto(ev) ?? null;
    if (k === ora) return;
    ora = k;
    vibra(5);
    mostra(k);
  });
  t.addEventListener('pointerup', () => {
    const k = ora;
    da = ora = null;
    t.classList.remove('scorre');
    if (k != null) fatto(+k);
    else mostra(null);
  });
  t.addEventListener('pointercancel', () => {
    da = ora = null;
    t.classList.remove('scorre');
    mostra(null);
  });
  // la tastiera e chi legge con la voce premono senza il dito
  t.addEventListener('click', ev => {
    const b = ev.target.closest('[data-v]');
    if (b && !ev.detail && restano >= 10) fatto(+b.dataset.v);
  });
  t.addEventListener('contextmenu', ev => ev.preventDefault());
  if (restano < 10) t.classList.add('finite');
  return e;
};
// una ruota ferma: è sempre lo stesso disegno, si fa una volta sola
let roDisegno = null;
const roTela = (lato, legno) => {
  const px = Math.min(900, Math.round(lato * Math.min(2, devicePixelRatio || 1)));
  if (roDisegno?.px !== px) {
    const [a, b] = [document.createElement('canvas'), document.createElement('canvas')];
    Roulette.cornice(a, px);
    Roulette.disco(b, px);
    roDisegno = { px, a, b };
  }
  const c = el('canvas', { width: px, height: px }),
    x = c.getContext('2d');
  if (legno) x.drawImage(roDisegno.a, 0, 0);
  x.drawImage(roDisegno.b, 0, 0);
  return c;
};
// le puntate della ruota: un numero con i suoi vicini, o uno dei quattro pezzi con un nome
const roRuota = (metti, restano, fic) => {
  const lato = Math.max(190, Math.min(innerWidth - 40, innerHeight - (innerHeight < 620 ? 372 : 440), 380)),
    b = el('button', { class: 'rocerchio', style: `--l:${lato}px`, 'aria-label': 'Ruota: tocca un numero' }, roTela(lato * 1.38));
  b.addEventListener('click', ev => {
    const r = b.getBoundingClientRect(),
      g = (Math.atan2(ev.clientX - r.left - r.width / 2, -(ev.clientY - r.top - r.height / 2)) * 180) / Math.PI,
      n = Roulette.RUOTA[ev.detail ? Math.round((g + 360) / (360 / 37)) % 37 : 0];
    metti(Roulette.vicini(n).map(x => [Roulette.dove([x]), 1]));
  });
  b.disabled = restano < 5 * fic;
  return el(
    'div',
    { class: 'rosettori' },
    b,
    el(
      'div',
      { class: 'ropezzi' },
      ...Roulette.SETTORI.map(([n, L]) => {
        const q = L.reduce((a, x) => a + x[1], 0);
        return el(
          'button',
          { disabled: restano < q * fic ? '' : false, on: { click: () => metti(L.map(([N0, k]) => [Roulette.dove(N0), k])) } },
          el('b', {}, n),
          el('small', {}, `${q} fiches, ${Roulette.numero(q * fic)} punti`),
        );
      }),
    ),
  );
};
// la pallina da lanciare con il dito, intorno alla ruota: s.a l'angolo a cui è ferma sulla TV. Quanto forte non conta
V.roL = s => {
  const lato = Math.min(innerWidth * 1.24, 640),
    tela = roTela(lato, 1),
    palla = el('span', { class: 'roballo' }, el('i', {})),
    ruota = el('button', { class: 'rogira', 'aria-label': 'Lancia la pallina' }, tela, palla),
    vai = unaVolta(s);
  let ang = 0,
    da = null,
    fatta = 0,
    partita = 0;
  const angolo = e => {
      const r = ruota.getBoundingClientRect();
      return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
    },
    metti = () => (palla.style.transform = `rotate(${ang}deg)`),
    parti = verso => {
      partita = 1;
      palla.style.transition = 'transform 2.4s cubic-bezier(0.15, 0.6, 0.3, 1)';
      ang += verso * 1440;
      metti();
      vai();
    };
  ruota.addEventListener('pointerdown', e => {
    da = angolo(e);
    fatta = partita = 0;
    ruota.setPointerCapture?.(e.pointerId);
    palla.style.transition = 'none';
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
      parti(Math.sign(fatta));
    }
  });
  for (const x of ['pointerup', 'pointercancel']) ruota.addEventListener(x, () => (da = null));
  // un tocco e basta la lancia lo stesso; una partita già non si ripete
  ruota.addEventListener('click', () => partita || Math.abs(fatta) > 6 || parti(-1));
  m.className = 'rom';
  return [
    el('h1', {}, s.t),
    s.suoi ? roMiei(s.suoi) : el('p', { class: 's' }, 'Dalle una spinta con il dito e guarda la TV.'),
    el('div', { class: 'romezza' }, ruota),
  ];
};
const roMiei = (L, f) =>
  el('div', { class: `romiei ${L.length > 8 ? 'tanti' : ''}`, 'aria-label': 'I tuoi numeri' }, ...L.map(n => el('span', { class: `ronum ${Roulette.colore(n)} ${f == null ? '' : f === n ? 'roesce' : 'rospento'}` }, String(n)))); // prettier-ignore
const roDado = f => el('p', { class: 'rouscito' }, el('span', { class: `ronum ${Roulette.colore(f)}` }, String(f)));
// mentre si guarda la TV e alla fine: s.gio le puntate, s.f il numero uscito, s.vin quanto si è guadagnato o perso, s.pr quanto è in prigione
V.roV = s => {
  const messi = Roulette.somma(s.gio);
  m.className = 'rom rocentro';
  return [
    s.f != null ? roDado(s.f) : null,
    el(
      'h1',
      { class: s.fine && s.vin > 0 ? 'bene' : '' },
      !s.fine
        ? `${Roulette.numero(messi)} punti in gioco`
        : s.vin > 0
          ? `Hai vinto ${Roulette.numero(s.vin)}!`
          : s.vin
            ? s.pr
              ? `${Roulette.numero(-s.vin)} in meno`
              : `Persi ${Roulette.numero(-s.vin)}`
            : 'Vai in pari',
    ),
    el('p', { class: 's' }, s.fine ? `Hai ${Roulette.numero(s.ha)} punti: sei ${s.pos}°.` : 'Guarda la TV.'),
    s.pr
      ? el(
          'p',
          { class: 's' },
          s.ult
            ? `${Roulette.numero(s.pr)} sono in prigione: la partita è finita, ne torna la metà.`
            : `${Roulette.numero(s.pr)} sono in prigione: se escono al prossimo giro li riprendi.`,
        )
      : null,
    s.senza ? el('p', { class: 's' }, `Eri senza fiches: riparti da ${Roulette.MINIMO}.`) : null,
    s.beve ? el('p', { class: 's' }, 'Un sorso, oppure gira su te stesso.') : null,
    roHtml(Roulette.tavolo({ dritto: 1, sopra: roMieFiches(s.gio, s.f), classe: k => (s.f == null ? '' : Roulette.POSTI[k].n.includes(s.f) ? 'ropreso' : 'rospento') })), // prettier-ignore
  ];
};
// l'alcolica: s.suoi i numeri di chi guarda, s.f quello uscito, s.bevi i sorsi, s.squat 1 se non beve
V.roA = s => {
  const mio = s.f != null && s.suoi.includes(s.f),
    quanti = s.squat ? (s.bevi > 1 ? `${s.bevi} squat` : 'Uno squat') : s.bevi > 1 ? `Bevi ${s.bevi} sorsi` : 'Bevi un sorso';
  m.className = 'rom rocentro';
  return [
    s.f != null ? roDado(s.f) : null,
    el(
      'h1',
      {},
      s.fine
        ? s.bevi
          ? quanti
          : 'Stavolta ti salvi'
        : s.f == null
          ? 'I tuoi numeri'
          : mio
            ? 'È tuo!'
            : s.f
              ? 'Non è tuo'
              : 'Zero: tutti!',
    ),
    el('p', { class: 's' }, s.f == null ? 'Rosso: bevi. Nero: scegli chi beve.' : s.fine ? 'Guarda la TV.' : ' '),
    roMiei(s.suoi, s.f),
  ];
};
