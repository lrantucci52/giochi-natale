// Telefono: Sintonia. Chi dà l'indizio sceglie la coppia, vede il bersaglio e scrive (o dice) l'indizio; i compagni spostano la lancetta con il dito;
// le altre squadre dicono da che parte è il centro. La lancetta va alla TV in diretta: con il filo diretto se si apre, se no con i messaggi di sempre.
const Manopola = {
  k: '', // di quale turno
  e: null, // il quadrante: resta lo stesso elemento finché dura il turno, così la pagina si può ridisegnare mentre lo si tocca
  ago: Quadrante.insegui(n => Quadrante.muovi(Manopola.e, n)),
  // dove si vede, e dove deve arrivare
  get n() {
    return Manopola.ago.x;
  },
  get meta() {
    return Manopola.ago.meta;
  },
  chi: '', // chi la sta muovendo, se non sono io
  quando: 0,
  tira: false, // la sto trascinando io
  ferma: null, // dove l'ho lasciata: si ripete finché la TV non dice di averla presa
  filo: null,
  apri(s) {
    const M = Manopola,
      k = s.k + s.f;
    if (M.k === k) return;
    const nuovo = !M.k.startsWith(s.k);
    M.k = k;
    M.chiudi();
    M.tira = false;
    M.ferma = null;
    const e = (M.e = el('div', { class: `manop ${s.f}` }));
    e.innerHTML = Quadrante.svg({ n: nuovo ? s.p : M.n, t: s.bt, w: s.w, ins: s.ins });
    if (nuovo) {
      Object.assign(M, { chi: '', letto: s, mia: 0 });
      M.ago.metti(s.p);
    }
    if (s.f !== 'muove') return;
    // anche i due estremi fanno parte di dove si trascina: più posto per il dito
    e.append(estremi(s));
    const q = e.querySelector('.quad');
    q.setAttribute('role', 'slider');
    q.setAttribute('tabindex', '0');
    q.setAttribute('aria-label', `Lancetta tra ${s.a} e ${s.z}`);
    q.setAttribute('aria-valuemin', 0);
    q.setAttribute('aria-valuemax', 100);
    trascinaLancetta({
      e,
      ora: () => M.n,
      puo: () => schermo?.f === 'muove' && schermo.k + schermo.f === M.k && !M.altri() && !schermo.pa,
      muove: M.muove,
      // gliel'ha presa un altro, o è arrivata la pausa: si torna dov'è sulla TV
      via: () => {
        if (M.tira && !M.altri() && schermo) M.ago.va(schermo.p);
        M.tira = false;
      },
    });
    q.addEventListener('keydown', ev => {
      const d = { ArrowLeft: -20, ArrowDown: -20, ArrowRight: 20, ArrowUp: 20 }[ev.key];
      if (!d || M.altri()) return;
      ev.preventDefault();
      M.muove(Quadrante.lim(M.meta + d), true);
    });
    if (s.fl) M.chiama();
  },
  // un compagno la sta muovendo proprio adesso
  altri: () => !!Manopola.chi && Date.now() - Manopola.quando < 1300,
  muove(n, fine) {
    const M = Manopola;
    if (Math.round(n / 60) !== Math.round(M.n / 60)) vibra(5);
    M.ago.metti(n);
    M.tira = !fine;
    M.mia = Date.now();
    M.ferma = null;
    if (M.scritto !== !!fine) M.scrivi();
    M.scritto = !!fine;
    if (!M.filo) M.chiama();
    if (!fine) return M.manda();
    clearTimeout(M.dopo);
    M.dopo = 0;
    M.scrivi();
    M.ferma = { ...M.dove(), f: 1 };
    M.ripeti(0);
  },
  dove: () => ({
    t: 'lan',
    k: schermo.k,
    p: Quadrante.lim(Manopola.meta),
    n: (Manopola.conto = Math.max((Manopola.conto || 0) + 1, Date.now())),
  }),
  // sul filo quaranta movimenti al secondo, con i messaggi undici
  manda(subito) {
    const M = Manopola,
      via = !!M.filo?.pronto,
      ora = Date.now(),
      aspetta = subito ? 0 : (via ? 25 : 90) - (ora - (M.ultimo || 0));
    if (aspetta > 0) {
      M.dopo ||= setTimeout(() => {
        M.dopo = 0;
        M.manda(true);
      }, aspetta);
      return;
    }
    if (schermo?.f !== 'muove') return;
    M.ultimo = ora;
    M.spedisci(M.dove());
  },
  spedisci(m) {
    const f = Manopola.filo;
    try {
      if (f?.pronto) return f.manda(m);
    } catch {}
    spedisci(m);
  },
  // l'ultima posizione deve arrivare: sul filo e con i messaggi, finché la TV non risponde (12 secondi al massimo)
  ripeti(volte) {
    const M = Manopola,
      m = M.ferma;
    clearTimeout(M.ancora);
    if (!m || schermo?.f !== 'muove' || schermo.k !== m.k || volte > 15) return void (M.ferma = null);
    if (M.filo?.pronto) M.spedisci(m);
    spedisci(m);
    M.ancora = setTimeout(M.ripeti, 800, volte + 1);
  },
  chiama() {
    const k = Manopola.k;
    if (Manopola.provo) return;
    Manopola.provo = true;
    Diretto.chiama(
      sdp => manda({ t: 'rtc', sdp }),
      () => {},
      { ordered: false, maxRetransmits: 0 },
    )
      .then(f => (Manopola.k === k ? (Manopola.filo = f) : f?.chiudi()))
      .catch(() => {});
  },
  chiudi() {
    Manopola.filo?.chiudi();
    Manopola.filo = null;
    Manopola.provo = false;
  },
  // dalla TV: dove l'ha messa un compagno. [turno, posizione, chi, quando]
  arriva([k, n, chi, t]) {
    const M = Manopola;
    if (k !== schermo?.k || !Number.isInteger(n) || t < (M.t || 0)) return;
    M.t = t;
    if (chi === schermo.me?.id) return;
    // stavo tirando anch'io, ma l'aveva già presa lui. Se nessuno la tiene più e la muovo io, è una notizia vecchia
    if (!chi && (M.tira || M.ferma)) return;
    M.chi = chi || '';
    M.quando = Date.now();
    M.ferma = null;
    M.ago.va(n);
    M.scrivi();
    clearTimeout(M.via);
    M.via = setTimeout(M.scrivi, 1350);
  },
  // la schermata nuova dice dov'è sulla TV: vale sempre, tranne mentre la sto muovendo o la TV non sa ancora dove l'ho lasciata
  leggi(s) {
    const M = Manopola;
    if (M.ferma && s.pn >= M.ferma.n) M.ferma = null;
    if (M.letto === s) return;
    M.letto = s;
    if (s.f !== 'muove' || (!M.tira && !M.ferma && !M.altri())) if (s.p !== M.meta) M.ago.va(s.p);
  },
  scrivi() {
    const M = Manopola,
      s = schermo;
    if (s?.f !== 'muove') return;
    M.e?.querySelector('[role=slider]')?.setAttribute('aria-valuenow', Math.round(M.meta / 18));
    const e = $('#manchi'),
      n =
        M.altri() &&
        (M.chi === 'tv' ? (SOLO ? 'La sposta chi comanda' : 'La spostano dalla TV') : `La sposta ${nomeDi(s, M.chi)}`);
    if (e)
      e.textContent = n || (s.si ? 'Si sta fermando: se la muovete riparte' : senzaTv('Trascinala: sulla TV si muove con te'));
    M.e?.classList.toggle('presa', !!n);
  },
};
// il nome di un compagno, dalle squadre che il telefono conosce già
const nomeDi = (s, id) => (s.me?.squadre || []).flatMap(x => x[4]).find(x => x[0] === id)?.[1] || 'un compagno';
// l'indizio ha dentro una parola della coppia o un numero? Si avvisa una volta, poi decide chi lo scrive
const indizioStrano = (s, v) => {
  const L = t =>
      t
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .split(/[^a-z0-9]+/)
        .filter(x => x.length > 3),
    radice = x => x.slice(0, Math.max(4, x.length - 2)),
    vietate = L(`${s.a} ${s.z}`).map(radice);
  if (L(v).some(x => vietate.some(y => x.startsWith(y)))) return 'C’è una parola della coppia: non vale.';
  return /\d/.test(v) ? 'I numeri non valgono, se non fanno parte di un nome.' : '';
};
let indizioK = ''; // per quale indizio si è già avvisato
const estremi = s => el('div', { class: 'manest' }, el('b', {}, s.a), el('b', {}, s.z));
Object.assign(V, {
  sintonia: s => {
    m.className = 'sintel';
    if (s.f === 'coppia')
      return [
        el('h1', {}, 'Quale coppia usi?'),
        el(
          'p',
          { class: 's' },
          s.tv ? 'Poi gli altri si girano e tu vedi il bersaglio sulla TV.' : 'Quella scelta va sulla TV. Poi vedi il bersaglio.',
        ),
        el(
          'div',
          { class: 'coppie' },
          ...s.o.map(([v, a, b]) =>
            el(
              'button',
              { 'aria-pressed': s.my === v, on: { click: () => (vibra(12), rispondi(v)) } },
              el('b', {}, a),
              el('i', { 'aria-hidden': 'true' }),
              el('b', {}, b),
            ),
          ),
        ),
        ...pulsanti(s),
      ];
    Manopola.apri(s);
    Manopola.leggi(s);
    const quadro = [Manopola.e, s.f === 'muove' ? null : estremi(s)],
      detto = s.ind ? el('p', { class: 'manind' }, `«${s.ind}»`) : null;
    if (s.f === 'indizio') {
      const nota = el('p', { class: 'mannota', role: 'alert' });
      return [
        el('h1', {}, s.bt == null ? 'Dai il tuo indizio' : 'Il bersaglio è qui'),
        ...quadro,
        riga({ id: 'ind', placeholder: 'Il tuo indizio', 'aria-label': 'Il tuo indizio', maxlength: 50 }, v => {
          const male = indizioStrano(s, v);
          if (male && indizioK !== s.k + v) {
            indizioK = s.k + v;
            nota.textContent = `${male} Cambialo, o mandalo di nuovo se va bene lo stesso.`;
            return;
          }
          rispondi(v);
        }),
        nota,
        el('p', { class: 's' }, 'Un’idea sola, al massimo cinque parole. Niente numeri e niente parole della coppia.'),
        ...pulsanti(s),
      ];
    }
    if (s.f === 'muove') {
      setTimeout(Manopola.scrivi);
      return [
        detto || el('p', { class: 's' }, `Indizio di ${s.da}, detto a voce`),
        ...quadro,
        el('p', { class: 's', id: 'manchi', role: 'status' }, 'Trascinala: sulla TV si muove con te'),
        // chi la ferma dice anche dove l'ha messa, se l'ultimo a muoverla è stato lui
        ...pulsanti(s, '', a =>
          a === 'sinConf' && Manopola.mia > Manopola.quando ? { lan: Manopola.ferma || Manopola.dove() } : null,
        ),
      ];
    }
    if (s.f === 'lato')
      return [
        el('h1', {}, 'Da che parte è il centro?'),
        detto,
        ...quadro,
        el(
          'div',
          { class: 'manlati' },
          ...pulsanti(s).map((b, i) => {
            const v = 'sd'[i];
            b.className = 'btn';
            b.setAttribute('aria-pressed', s.my === v);
            b.innerHTML = i ? `<span>A destra</span>${ico('arrow-right')}` : `${ico('arrow-left')}<span>A sinistra</span>`;
            return b;
          }),
        ),
        el(
          'p',
          { class: 's' },
          s.my
            ? 'Vale per tutta la squadra. Potete cambiare finché non si scopre.'
            : 'Decidete insieme: basta che lo tocchi uno.',
        ),
      ];
    return [el('h1', {}, s.t), s.s ? el('p', { class: 's' }, s.s) : null, detto, ...quadro, ...pulsanti(s)];
  },
});
