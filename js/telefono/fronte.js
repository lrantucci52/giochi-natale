// Telefono: Chi sono io?. Il telefono in fronte: il proprio personaggio appare solo quando lo schermo guarda gli altri, e si copre da solo.
// QUANDO SI SCOPRE: si tocca «Mettilo in fronte», si gira il telefono, e il nome esce dopo 3, 2, 1. Il sensore dice se è davvero girato:
// di traverso, dritto, e dalla parte opposta a quando si è toccato il pulsante. Così chi resta a guardarlo non vede niente.
// QUANDO SI COPRE: appena si tocca lo schermo, si inclina verso l'alto, si raddrizza o si gira verso di sé. Per riscoprirlo si riparte da capo.
// Senza sensore, o se l'iPhone non dà il permesso: conto alla rovescia più lungo, e si copre con un tocco.
// Il nome sta nella pagina solo mentre si vede: prima e dopo non c'è, neanche nascosto.
const Fronte = {
  e: null, // il foglio a tutto schermo
  chi: null, // di chi è il personaggio: il proprio, o quello di chi si è fatto prestare il telefono
  f: '', // via si sta girando | conta | su si legge | giu coperto
  sensore: null, // com'è girato adesso: { su: [x, y] dov'è l'alto, alza quanto lo schermo guarda in alto, verso: [x, y] da che parte guarda }
  primo: null, // da che parte guardava quando si è toccato il pulsante
  verso: null, // e da che parte guarda da quando è in fronte: segue piano chi si gira a parlare
  da: 0, // da quando è in questa fase
  fermo: 0, // da quando è nella posizione giusta
  nato: 0, // quando è apparsa la pagina che si vede
  forza: 0, // 1 parte lo stesso, senza guardare la posizione
  provato: 0, // 1 se in fronte la posizione è stata giusta almeno una volta: da lì in poi si copre da solo
  giro: 0,
  legge({ alpha, beta, gamma }) {
    if (beta == null || gamma == null) return;
    const g = Math.PI / 180,
      [a, b, c] = [(alpha || 0) * g, beta * g, gamma * g],
      { sin, cos } = Math,
      F = Fronte;
    F.sensore = {
      ora: Date.now(),
      su: [-cos(b) * sin(c), sin(b)],
      alza: cos(b) * cos(c),
      verso: [cos(a) * sin(c) + sin(a) * sin(b) * cos(c), sin(a) * sin(c) - cos(a) * sin(b) * cos(c)],
    };
    F.passo();
  },
  ha: () => !!Fronte.sensore && Date.now() - Fronte.sensore.ora < 1500,
  // l'angolo tra due direzioni sul piano, in gradi. null se una delle due guarda troppo in alto o in basso per dirlo
  angolo([x, y], [v, w]) {
    const n = Math.hypot(x, y) * Math.hypot(v, w);
    return Math.hypot(x, y) < 0.25 || Math.hypot(v, w) < 0.25
      ? null
      : (Math.acos(Math.max(-1, Math.min(1, (x * v + y * w) / n))) * 180) / Math.PI;
  },
  // dritto e di traverso, come sta in fronte
  dritto(largo) {
    const s = Fronte.sensore;
    return Math.abs(s.su[0]) > (largo ? 0.45 : 0.7) && s.alza < (largo ? 0.6 : 0.45);
  },
  girato() {
    const a = Fronte.primo && Fronte.angolo(Fronte.primo, Fronte.sensore.verso);
    return a == null || a > 95;
  },
  async apri(chi) {
    const F = Fronte;
    F.chiudi();
    Object.assign(F, { chi, f: 'via', sensore: null, primo: null, verso: null, fermo: 0, forza: 0, provato: 0, da: Date.now() });
    F.e = el('div', { id: 'fronte', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Il telefono in fronte' });
    F.e.style.setProperty('--g', schermo.g?.[1] || '#b8430a');
    F.e.addEventListener('pointerdown', F.tocca);
    F.e.addEventListener('contextmenu', x => x.preventDefault());
    document.body.append(F.e);
    vibra(15);
    F.disegna();
    // l'iPhone lo chiede una volta, e solo dopo un tocco
    try {
      F.chiede = 1;
      await self.DeviceOrientationEvent?.requestPermission?.();
    } catch {}
    F.chiede = 0;
    if (!F.e || F.f !== 'via') return;
    F.da = Date.now();
    addEventListener('deviceorientation', F.legge);
    F.giro = setInterval(F.passo, 100);
  },
  chiudi() {
    const F = Fronte;
    removeEventListener('deviceorientation', F.legge);
    clearInterval(F.giro);
    F.e?.remove();
    F.e = F.chi = null;
    F.f = '';
  },
  fase(f) {
    Object.assign(Fronte, { f, da: Date.now(), fermo: 0 });
    Fronte.disegna();
  },
  copri() {
    if (Fronte.f !== 'su') return;
    Fronte.fase('giu');
    vibra([40, 50, 40]);
  },
  // un tocco qualunque copre; il bordo no, lì ci sono le dita che lo tengono
  tocca(x) {
    if (Fronte.f !== 'su') return;
    x.preventDefault();
    const b = 14;
    if (x.clientX < b || x.clientY < b || x.clientX > innerWidth - b || x.clientY > innerHeight - b) return;
    Fronte.copri();
  },
  passo() {
    const F = Fronte,
      ora = Date.now(),
      t = ora - F.da,
      s = F.ha() && F.sensore;
    if (!F.e || F.chiede) return;
    if (F.f === 'via') {
      if (F.forza || (!s && t > 900)) return F.fase('conta');
      if (!s) return;
      F.primo ||= s.verso;
      const va = F.dritto() && F.girato();
      F.fermo = va ? F.fermo || ora : 0;
      if (va && ora - F.fermo > 500) return F.fase('conta');
      // non capisce la posizione (il sensore di certi telefoni è impreciso): si parte lo stesso, con un tasto
      if (t > 7000 && !F.e.querySelector('.frolo')) F.disegna();
      return;
    }
    if (F.f === 'conta') {
      // si è riabbassato mentre contava
      if (s && !F.forza && !(F.dritto(1) && F.girato())) return F.fase('via');
      const n = Math.ceil((F.durata() - t) / 1000),
        e = F.e.querySelector('.fronum');
      if (n < 1) {
        F.provato = s && !F.forza ? 1 : 0; // fin qui il sensore ha detto giusto: se si abbassa appena esce il nome, si copre lo stesso
        return F.fase('su');
      }
      if (e && e.textContent !== String(n)) {
        e.textContent = n;
        vibra(20);
      }
      F.ruota();
      return;
    }
    if (F.f === 'su' && s) {
      F.verso ||= s.verso;
      const via = F.angolo(F.verso, s.verso);
      if (!F.dritto(1) || (via != null && via > 105)) return F.provato && F.copri();
      F.provato = 1;
      // chi si gira a parlare con un altro porta con sé anche il telefono: la direzione di prima si aggiorna piano
      const k = Math.min(1, (ora - (F.ultimo || ora)) / 3000);
      F.verso = F.verso.map((x, i) => x + (s.verso[i] - x) * k);
      F.ultimo = ora;
      F.ruota();
    }
  },
  durata: () => (Fronte.ha() && !Fronte.forza ? 3000 : 5000),
  // la scritta sta dritta per chi guarda, comunque si tenga il telefono e anche con la rotazione bloccata
  ruota() {
    const F = Fronte,
      q = F.e?.querySelector('.frogira');
    if (!q) return;
    const pagina = screen.orientation?.angle ?? self.orientation ?? 0,
      s = F.ha() && F.sensore.su;
    let g = innerWidth > innerHeight ? 0 : 90;
    if (s && Math.abs(s[0]) > 0.5) g = ((((s[0] > 0 ? 90 : -90) - pagina) % 360) + 360) % 360;
    const lato = g % 180 !== 0,
      [w, h] = lato ? [innerHeight, innerWidth] : [innerWidth, innerHeight],
      k = [g, w, h, F.testo()].join();
    if (q.di === k) return;
    q.di = k;
    q.style.cssText = `width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${g}deg)`;
    const b = q.querySelector('b');
    if (b) F.riempi(b, w * 0.86, h * 0.68);
  },
  // il nome più grande che ci sta, senza spezzare le parole
  riempi(b, w, h) {
    b.style.width = `${w}px`;
    let c = Math.min(h * 0.72, 260);
    do b.style.fontSize = `${(c *= 0.94)}px`;
    while (c > 20 && (b.scrollWidth > w + 1 || b.scrollHeight > h));
  },
  dati: () =>
    schermo?.v !== 'fronte' ? null : schermo.io?.[0] === Fronte.chi ? schermo.io : schermo.p.find(x => x[0] === Fronte.chi),
  testo: () => (Fronte.f === 'su' ? Fronte.dati()?.[3] || '' : Fronte.f),
  disegna() {
    const F = Fronte,
      altrui = F.chi !== schermo?.io?.[0],
      n = altrui && F.dati()?.[1],
      // il tocco che copre non deve premere anche il tasto che appare lì sotto
      tasto = (t, c, fa) => el('button', { class: `btn ${c}`, on: { click: () => Date.now() - F.nato > 450 && fa() } }, t),
      esce = () => {
        F.chiudi();
        bozza.di = null;
        disegna();
      };
    F.nato = Date.now();
    F.e.className = `fro${F.f}`;
    F.e.replaceChildren(
      ...(F.f === 'via'
        ? [
            el('div', { class: 'frotel', 'aria-hidden': 'true' }, el('i', {}, '?')),
            el('h1', {}, 'Giralo e mettilo in fronte'),
            el('p', { class: 's' }, 'Di traverso, con lo schermo verso gli altri. Il nome esce solo dopo.'),
            Date.now() - F.da > 7000
              ? tasto('Fallo partire lo stesso', 'frolo', () => {
                  F.forza = 1;
                  F.fase('conta');
                })
              : null,
            tasto('Annulla', '', esce),
          ].filter(Boolean)
        : F.f === 'conta'
          ? [
              el(
                'div',
                { class: 'frogira' },
                el('p', { class: 'fronum' }, String(Math.ceil(F.durata() / 1000))),
                el('p', {}, F.ha() ? 'Schermo verso gli altri' : 'In fronte, schermo verso gli altri!'),
              ),
            ]
          : F.f === 'su'
            ? [el('div', { class: 'frogira' }, el('b', {}, F.testo()), el('p', {}, 'Un tocco copre il nome'))]
            : [
                el('h1', {}, 'Coperto'),
                el('p', { class: 's' }, n ? `Ora ridai il telefono, ${n}.` : 'Ora puoi abbassarlo.'),
                tasto('Rimettilo in fronte', 'pri', () => F.apri(F.chi)),
                tasto(n ? 'Fatto' : 'Torna al gioco', '', esce),
              ]),
    );
    F.ruota();
  },
  // è arrivata una schermata nuova: il personaggio cambiato appare subito al posto dell'altro; se è stato indovinato, o la partita è finita, si chiude
  guarda() {
    const F = Fronte;
    if (!F.e) return;
    const x = F.dati();
    if (!x || x[5] || schermo.pa) return F.chiudi();
    if (F.f === 'su' && F.e.querySelector('b')?.textContent !== x[3]) {
      F.disegna();
      vibra([30, 60, 30]);
    }
  },
};
addEventListener('resize', () => Fronte.ruota());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  Fronte.copri();
  if (schermo?.v === 'fronte' && bozza.di) {
    bozza.di = null;
    disegna();
  }
});
// la schermata con il telefono in mano: il proprio personaggio non c'è mai, quelli degli altri si aprono uno alla volta
V.fronte = s => {
  const dice = (a, x, w) => manda({ t: 'fro', a, v: x[0], n: x[2], w }),
    vai = (di, piu = {}) => ({
      click: () => {
        Object.assign(bozza, { di, scrivi: 0, sicuro: 0, froN: '' }, piu);
        disegna();
      },
    }),
    ritratto = x => {
      const f = el('span', { class: 'av foto ritratto' }),
        c = x[4] >= 0 && chiPronti() && TESTI.chi[x[4]];
      if (c) f.innerHTML = Ritratto.svg(c.z, c.c);
      else {
        f.textContent = [...x[3]][0].toUpperCase();
        f.classList.add('frolett');
      }
      return f;
    },
    x = bozza.di && s.p.find(y => y[0] === bozza.di);
  m.className = 'fropag';
  if (x) {
    const [id, n, , w, , posto, telefono] = x;
    return [
      el('p', { class: 's frochie' }, `${n} è`),
      el('div', { class: 'fropers' }, ritratto(x), el('h1', { role: 'status' }, w)),
      ...(posto
        ? [el('p', { class: 's' }, `L’ha indovinato per ${posto}°.`)]
        : bozza.scrivi
          ? [
              el('p', { class: 's' }, `Scegli tu chi diventa ${n}. Va bene anche uno di voi.`),
              modulo(
                'froN',
                { type: 'text', maxlength: 30, placeholder: 'Un nome', autocomplete: 'off', 'aria-label': 'Un nome' },
                'Dai questo',
                v => {
                  dice('scrivi', x, v);
                  Object.assign(bozza, { scrivi: 0, froN: '' });
                  disegna();
                },
              ),
            ]
          : [
              telefono ? null : el('button', { class: 'btn pri', on: { click: () => Fronte.apri(id) } }, `In fronte a ${n}`),
              el('button', { class: 'btn', on: { click: () => dice('cambia', x) } }, 'Non lo conosce, cambia'),
              el('button', { class: 'btn', on: vai(id, { scrivi: 1 }) }, 'Scrivilo tu'),
              el(
                'button',
                {
                  class: 'btn ok',
                  on: {
                    click: () => {
                      dice('ok', x);
                      bozza.di = null;
                      disegna();
                    },
                  },
                },
                'L’ha indovinato!',
              ),
            ]),
      el(
        'button',
        { class: 'btn frotorna', on: vai(bozza.scrivi ? id : null) },
        bozza.scrivi ? 'Annulla' : 'Copri e torna indietro',
      ),
    ].filter(Boolean);
  }
  const io = s.io,
    mio = !io
      ? [
          el('h1', {}, 'Si gioca già'),
          el('p', { class: 's' }, 'Rispondi alle domande degli altri, oppure entra anche tu.'),
          el('button', { class: 'btn pri', on: { click: () => manda({ t: 'fro', a: 'entro' }) } }, 'Dammi un personaggio'),
        ]
      : io[5]
        ? [
            el('div', { class: 'fropers' }, ritratto(io), el('h1', {}, `Eri ${io[3]}`)),
            el('p', { class: 's' }, `Hai indovinato per ${io[5]}°. Adesso rispondi agli altri.`),
          ]
        : bozza.sicuro
          ? [
              el('h1', {}, 'Gli altri hanno detto di sì?'),
              el('p', { class: 's' }, 'Il nome appare qui e sulla TV: se non è quello, avrai rovinato la sorpresa.'),
              el(
                'button',
                {
                  class: 'btn pri',
                  on: {
                    click: () => {
                      bozza.sicuro = 0;
                      dice('ok', io);
                      disegna();
                    },
                  },
                },
                'Sì, l’ho indovinato',
              ),
              el('button', { class: 'btn', on: vai(null) }, 'Non ancora'),
            ]
          : [
              el('h1', {}, 'Chi sei?'),
              el('p', { class: 's' }, 'Lo vedono tutti tranne te. Fai domande da sì o no.'),
              el('button', { class: 'btn pri grande', on: { click: () => Fronte.apri(io[0]) } }, 'Mettilo in fronte'),
              el(
                'div',
                { class: 'frodue' },
                el('button', { class: 'btn', on: vai(null, { sicuro: 1 }) }, 'L’ho indovinato'),
                el(
                  'button',
                  {
                    class: 'btn',
                    on: {
                      click: () => {
                        dice('cambia', io);
                        bozza.nuovo = io[2] + 1;
                        disegna();
                      },
                    },
                  },
                  'Cambiamelo',
                ),
              ),
              el(
                'p',
                { class: 's piccolo', role: 'status' },
                bozza.nuovo === io[2]
                  ? 'Fatto: hai un personaggio nuovo.'
                  : '«Cambiamelo» se gli altri dicono che non lo conosci.',
              ),
            ];
  return [
    ...mio,
    s.p.length
      ? el('p', { class: 'frotit' }, el('b', {}, 'Gli altri'), ' Tocca un nome per leggere chi è, senza farti vedere.')
      : null,
    el(
      'div',
      { class: 'frofac' },
      ...s.p.map(x =>
        el(
          'button',
          { class: x[5] ? 'fatto' : '', on: vai(x[0]) },
          av(x[1], x[0], x[7]),
          el('b', {}, x[1]),
          x[5] ? el('small', {}, `${x[5]}°`) : null,
        ),
      ),
    ),
  ].filter(Boolean);
};
