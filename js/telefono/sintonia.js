// Telefono: Sintonia. Chi dà l'indizio sceglie la coppia, vede il bersaglio e scrive (o dice) l'indizio; i compagni spostano la lancetta con il dito;
// le altre squadre dicono da che parte è il centro. La lancetta va alla TV in diretta: con il filo diretto se si apre, se no con i messaggi di sempre.
const Manopola = {
  k: '', // di quale turno
  e: null, // il quadrante: resta lo stesso elemento finché dura il turno, così la pagina si può ridisegnare mentre lo si tocca
  n: 900, // dove si vede
  meta: 900, // dove deve arrivare
  chi: '', // chi la sta muovendo, se non sono io
  quando: 0,
  mia: 0, // l'ultima volta che l'ho mossa io
  filo: null,
  apri(s) {
    const k = s.k + s.f;
    if (Manopola.k === k) return;
    if (!Manopola.k.startsWith(s.k)) Object.assign(Manopola, { n: s.p, meta: s.p, chi: '', mia: 0 });
    Manopola.k = k;
    Manopola.chiudi();
    const e = (Manopola.e = el('div', { class: `manop ${s.f}` }));
    e.innerHTML = Quadrante.svg({ n: Manopola.n, t: s.bt, w: s.w });
    if (s.f !== 'muove') return;
    e.setAttribute('role', 'slider');
    e.setAttribute('tabindex', '0');
    e.setAttribute('aria-label', `Lancetta tra ${s.a} e ${s.z}`);
    e.setAttribute('aria-valuemin', 0);
    e.setAttribute('aria-valuemax', 100);
    trascinaLancetta({
      e,
      ora: () => Manopola.meta,
      puo: () => schermo?.f === 'muove' && !Manopola.altri() && !schermo.pa,
      muove: Manopola.muove,
    });
    e.addEventListener('keydown', ev => {
      const d = { ArrowLeft: -20, ArrowDown: -20, ArrowRight: 20, ArrowUp: 20 }[ev.key];
      if (!d || Manopola.altri()) return;
      ev.preventDefault();
      Manopola.muove(Quadrante.lim(Manopola.meta + d), true);
    });
  },
  // un compagno la sta muovendo proprio adesso
  altri: () => !!Manopola.chi && Date.now() - Manopola.quando < 1300,
  muove(n, fine) {
    const M = Manopola;
    if (Math.round(n / 60) !== Math.round(M.n / 60)) vibra(5);
    M.n = M.meta = n;
    M.mia = Date.now();
    M.scrivi();
    if (!M.filo && !M.provo) M.chiama();
    M.manda(fine);
    if (fine) manda({ t: 'act', k: schermo.k, a: 'sinPos', v: n });
  },
  // sul filo ogni movimento, con i messaggi undici al secondo
  manda(subito) {
    const M = Manopola,
      via = !!M.filo?.pronto,
      ora = Date.now(),
      aspetta = via || subito ? 0 : 90 - (ora - (M.ultimo || 0));
    if (aspetta > 0) {
      M.dopo ||= setTimeout(() => {
        M.dopo = 0;
        M.manda(true);
      }, aspetta);
      return;
    }
    if (schermo?.f !== 'muove') return;
    M.ultimo = ora;
    M.conto = Math.max((M.conto || 0) + 1, ora);
    const m = { t: 'lan', k: schermo.k, p: M.meta, n: M.conto };
    if (via) M.filo.manda(m);
    else spedisci(m);
  },
  chiama() {
    const k = Manopola.k;
    Manopola.provo = true;
    Diretto.chiama(
      sdp => manda({ t: 'rtc', sdp }),
      () => {},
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
    // stavo tirando anch'io, ma l'aveva già presa lui
    M.chi = chi || '';
    M.quando = Date.now();
    M.segui(n);
    M.scrivi();
    clearTimeout(M.via);
    M.via = setTimeout(M.scrivi, 1350);
  },
  segui(n) {
    const M = Manopola;
    M.meta = n;
    if (M.gira) return;
    let prima = performance.now();
    const passo = t => {
      const manca = M.meta - M.n,
        dt = Math.min(100, Math.max(1, t - prima));
      prima = t;
      M.gira = 0;
      M.n = Math.abs(manca) < 1.5 ? M.meta : M.n + manca * (1 - Math.exp(-dt / 90));
      Quadrante.muovi(M.e, M.n);
      if (M.n !== M.meta) M.gira = requestAnimationFrame(passo);
    };
    M.gira = requestAnimationFrame(passo);
  },
  scrivi() {
    const M = Manopola,
      s = schermo;
    if (!M.gira) Quadrante.muovi(M.e, M.n);
    if (s?.f !== 'muove') return;
    M.e?.setAttribute('aria-valuenow', Math.round(M.meta / 18));
    const e = $('#manchi'),
      n = M.altri() && (M.chi === 'tv' ? 'La spostano dalla TV' : `La sposta ${nomeDi(s, M.chi)}`);
    if (e) e.textContent = n || (s.si ? 'Si sta fermando: se la muovete riparte' : 'Trascinala: sulla TV si muove con te');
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
    // dove l'ha lasciata la TV: non mentre la sto muovendo io, o se l'ho appena lasciata
    if (s.p !== Manopola.meta && Date.now() - Manopola.mia > 900 && !Manopola.altri()) Manopola.segui(s.p);
    const quadro = [Manopola.e, estremi(s)],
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
        ...pulsanti(s),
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
