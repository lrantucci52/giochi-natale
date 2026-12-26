// Telefono: il foglio di Disegna e indovina. Ogni mossa ha un numero: si mandano in ordine e si ripetono finché la TV non le conferma.
const GOMMA = COLORI_T.length - 1;
let F = null; // { k, tela, avuti, mandati, tratto, filo }
const Foglio = {
  colore: 0,
  spesso: 1,
  apri(s) {
    F?.filo?.chiudi();
    F = { k: s.k, tela: Tela(), avuti: s.n, mandati: s.n, quando: 0, punti: null, filo: null }; // quando: l'ultima volta che la TV è andata avanti
    // telefono ricaricato a metà: si riparte da un foglio pulito, anche sulla TV
    for (let i = 0; i < s.n; i++) F.tela.mosse.push(['x']);
    if (s.n) F.tela.fai(['x']);
    const io = F;
    F.e = el('canvas', { class: 'foglio', 'aria-label': 'Disegna qui con il dito' });
    const punto = e => {
      const r = io.e.getBoundingClientRect(),
        lim = v => Math.round(Math.min(1000, Math.max(0, v * 1000)));
      return [lim((e.clientX - r.left) / r.width), lim((e.clientY - r.top) / r.height)];
    };
    io.e.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (io.dito != null) return; // un dito alla volta
      io.dito = e.pointerId;
      io.e.setPointerCapture?.(e.pointerId);
      Foglio.mossa([Foglio.colore, Foglio.spesso, ...(io.ult = punto(e))]);
    });
    io.e.addEventListener('pointermove', e => {
      if (e.pointerId !== io.dito) return;
      const nuovi = [];
      for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
        const p = punto(x);
        if (Math.hypot(p[0] - io.ult[0], p[1] - io.ult[1]) < 4) continue;
        io.ult = p;
        nuovi.push(...p);
      }
      if (!nuovi.length) return;
      io.tela.segui(nuovi);
      (io.punti ||= [-1]).push(...nuovi);
    });
    for (const x of ['pointerup', 'pointercancel', 'lostpointercapture'])
      io.e.addEventListener(x, e => {
        if (e.pointerId !== io.dito) return;
        io.dito = null;
        Foglio.stacca();
      });
    Foglio.chiama();
  },
  chiama() {
    const io = F;
    io.filo?.chiudi();
    io.filo = null;
    Diretto.chiama(
      sdp => manda({ t: 'rtc', sdp }),
      x => Foglio.conferma(x),
    )
      .then(f => (F === io ? (io.filo = f) : f?.chiudi()))
      .catch(() => {});
  },
  // i punti raccolti dall'ultimo giro, già disegnati, diventano una mossa da mandare
  stacca() {
    if (!F?.punti) return;
    const p = F.punti;
    F.punti = null;
    F.tela.mosse.push(p);
  },
  mossa(m) {
    Foglio.stacca();
    F.tela.fai(m);
  },
  conferma(x) {
    if (!F || x.k !== F.k) return;
    if (x.d < F.avuti) {
      F.mandati = x.d; // la TV ne ha meno di quante ne risultavano: si riparte da lì
      if (!x.d) Foglio.chiama(); // ne ha zero: si è ricaricata, il filo è da rifare
    }
    if (x.d !== F.avuti) F.quando = Date.now();
    F.avuti = x.d;
  },
  // 60 volte al secondo con il filo diretto, ogni 100 millesimi con i messaggi normali
  giro() {
    if (!F) return;
    if (schermo?.k !== F.k && !schermo?.k?.startsWith?.(F.k)) {
      F.filo?.chiudi();
      F = null;
      return;
    }
    const ora = Date.now();
    let via = !!F.filo?.pronto;
    if (!via && ora - (F.ultimo || 0) < 95) return;
    Foglio.stacca();
    const M = F.tela.mosse;
    if (F.avuti >= F.mandati) F.quando = Math.max(F.quando, ora - 50); // la TV ha tutto quello che si è mandato
    // la TV è ferma a una mossa che non le è arrivata: si riparte da lì, anche se intanto si continua a disegnare
    if (F.avuti < F.mandati && ora - F.quando > 900) {
      F.mandati = F.avuti;
      F.quando = ora;
      if (via) {
        // il filo diretto sembra aperto ma non porta più niente: si va avanti con i messaggi e intanto si rifà
        via = false;
        Foglio.chiama();
      }
    }
    if (F.mandati >= M.length) return;
    // con i messaggi si ripetono le ultime due mosse: se una si perde, arriva con la prossima
    const i = Math.max(0, via ? F.mandati : Math.max(F.avuti, F.mandati - 2)),
      o = M.slice(i, i + 80);
    F.ultimo = ora;
    F.mandati = i + o.length;
    const m = { t: 'dis', k: F.k, i, o };
    if (via) F.filo.manda(m);
    else manda(m);
  },
};
setInterval(Foglio.giro, 16);
Object.assign(V, {
  tela: s => {
    if (F?.k !== s.k) Foglio.apri(s);
    const usa = (c, sp) => ({
      click: () => {
        if (c != null) Foglio.colore = c;
        if (sp != null) Foglio.spesso = sp;
        disegna();
      },
    });
    requestAnimationFrame(() => {
      const l = F?.e.clientWidth * Math.min(3, devicePixelRatio);
      if (l && F.tela.foglio !== F.e) F.tela.monta(F.e, l);
    });
    m.className = 'dis';
    return [
      el(
        'p',
        { class: 'dparola' },
        el('b', { class: s.w.length > 16 ? 'lunga' : '' }, s.w),
        el('span', { id: 'cd', 'data-fine': s.fine }, ''),
      ),
      F.e,
      el(
        'div',
        { class: 'colori' },
        ...COLORI_T.slice(0, GOMMA).map((c, i) =>
          el('button', { style: `--h:${c}`, 'aria-label': `Colore ${i + 1}`, 'aria-pressed': Foglio.colore === i, on: usa(i) }),
        ),
      ),
      el(
        'div',
        { class: 'attrezzi' },
        ...SPESSORI.map((p, i) =>
          el(
            'button',
            { 'aria-label': ['Sottile', 'Medio', 'Spesso'][i], 'aria-pressed': Foglio.spesso === i, on: usa(null, i) },
            el('i', { style: `--d:${[6, 12, 22][i]}px` }),
          ),
        ),
        ...[
          ['eraser', 'Gomma', () => (Foglio.colore = GOMMA), Foglio.colore === GOMMA],
          ['undo-2', 'Annulla', () => Foglio.mossa(['a'])],
          ['trash-2', 'Pulisci tutto', () => Foglio.mossa(['x'])],
        ].map(([ic, t, f, on]) => {
          const b = el('button', {
            'aria-label': t,
            'aria-pressed': on ?? false,
            on: {
              click: () => {
                f();
                disegna();
              },
            },
          });
          b.innerHTML = ico(ic);
          return b;
        }),
      ),
      ...pulsanti(s),
    ];
  },
});
// i secondi che restano: l'ora della TV si ricava dai suoi messaggi
setInterval(() => {
  const c = $('#cd');
  if (!c) return;
  const f = +c.dataset.fine,
    n = f ? Math.max(0, Math.ceil((f - Date.now() - scarto) / 1000)) : null;
  c.textContent = n == null ? 'In pausa' : n;
  c.className = n != null && n <= 10 ? 'poco' : '';
}, 250);
