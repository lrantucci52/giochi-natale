// Più persone sullo stesso telefono: chi non ce l’ha, o ce l’ha scarico, gioca da quello di un altro con la sua pagina.
// Ognuno resta un telefono a sé anche per la TV (chiavi, voti e segreti suoi): qui ogni persona è questa stessa pagina in un riquadro,
// t.html?p=1, e se ne vede una per volta. Per passare dall’una all’altra la pagina di prima si chiude e chi arriva dice chi è.
// Con una persona sola tutto questo non c’è: la pagina è quella di sempre. L’elenco sta sul telefono: [{ p: '' la prima, '1', '2', n: nome, av }].
const PROFILI_MAX = 3;
const Profili = {
  L: [],
  qui: '', // chi ha il telefono adesso
  verso: null, // la pagina è coperta: a chi si passa ('?' non si sa)
  riquadri: {},
  visto: '',
  dove: () => 'giochi-natale-tel-' + codice + '-chi',
  leggi() {
    try {
      const L = JSON.parse(localStorage.getItem(Profili.dove()));
      if (Array.isArray(L) && L.length) return L;
    } catch {}
    return [{ p: '' }];
  },
  salva() {
    try {
      localStorage.setItem(Profili.dove(), JSON.stringify(Profili.L));
    } catch {}
  },
  // all’avvio: vero se in questa pagina ci sono i riquadri, e non una persona sola
  avvia() {
    if (dentro) return false;
    Profili.L = Profili.leggi();
    prof = Profili.L[0].p;
    if (Profili.L.length < 2 || codice.length !== 8) return false;
    Profili.monta();
    return true;
  },
  monta() {
    document.body.classList.add('condiviso');
    document.body.append(
      el('nav', { id: 'proftab', 'aria-label': 'Chi gioca da questo telefono' }),
      el('div', { id: 'profpag' }),
      el('section', { id: 'profcopri', class: 'c' }),
    );
    for (const x of Profili.L) Profili.riquadro(x.p);
    const nuovo = Profili.L.at(-1);
    if (nuovo.n) Profili.chiudi('?');
    else Profili.apri(nuovo.p); // appena aggiunto: scrive il nome, non c’è niente da nascondere
    setInterval(Profili.giro, 400);
    // messo via o bloccato: chi lo riprende dice chi è
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Profili.L.length > 1) Profili.chiudi('?');
    });
  },
  riquadro(p) {
    const q = new URLSearchParams(location.search);
    q.set('p', p);
    const f = el('iframe', { src: `${location.pathname}?${q}#${codice}`, title: 'La pagina di una persona' });
    Profili.riquadri[p] = f;
    $('#profpag').append(f);
  },
  // che cosa sa la pagina di quella persona: vedi self.profilo qui sotto
  chi: p => Profili.riquadri[p]?.contentWindow?.profilo?.() || {},
  chiudi(verso) {
    Profili.chi(Profili.qui).chiudi?.();
    Profili.verso = verso;
    Profili.mostra();
  },
  apri(p) {
    Profili.qui = p;
    Profili.verso = null;
    Profili.mostra();
  },
  mostra() {
    for (const x of Profili.L) {
      const si = Profili.verso == null && x.p === Profili.qui,
        f = Profili.riquadri[x.p];
      f.classList.toggle('su', si);
      if (f.contentWindow) f.contentWindow.velata = !si;
    }
    Profili.visto = '';
    Profili.giro();
  },
  giro() {
    for (const x of [...Profili.L]) {
      const c = Profili.chi(x.p);
      if (c.via && Profili.L.length > 1) Profili.togli(x.p); // ha ripreso il suo telefono
      if (!c.n) continue;
      if (x.n !== c.n || String(x.av) !== String(c.av)) {
        Object.assign(x, { n: c.n, av: c.av, id: c.id });
        Profili.salva();
      }
    }
    // la prima volta il riquadro non era ancora pronto
    for (const x of Profili.L) {
      const w = Profili.riquadri[x.p].contentWindow;
      if (w) w.velata = !(Profili.verso == null && x.p === Profili.qui);
    }
    const tocca = Profili.L.filter(x => Profili.chi(x.p).tocca).map(x => x.p),
      ora = JSON.stringify([Profili.L, Profili.qui, Profili.verso, tocca]);
    if (ora === Profili.visto) return;
    const prima = Profili.visto && JSON.parse(Profili.visto)[3];
    if (prima && tocca.some(p => p !== Profili.qui && !prima.includes(p)) && !tocca.includes(Profili.qui)) vibra([60, 40, 60]);
    Profili.visto = ora;
    document.body.classList.toggle('solo', Profili.L.length < 2);
    $('#proftab').replaceChildren(...Profili.L.map(x => Profili.linguetta(x, tocca.includes(x.p))));
    $('#profcopri').hidden = Profili.verso == null;
    if (Profili.verso != null) $('#profcopri').replaceChildren(...Profili.copertina(tocca));
  },
  faccia: x => av(x.n || '?', x.id || '', x.av),
  linguetta(x, tocca) {
    const mia = Profili.verso == null && x.p === Profili.qui;
    return el(
      'button',
      {
        class: tocca && !mia ? 'tocca' : '',
        'aria-pressed': String(mia),
        on: { click: () => mia || (x.n ? Profili.chiudi(x.p) : Profili.apri(x.p)) },
      },
      Profili.faccia(x),
      el('span', {}, el('b', {}, x.n || 'Nuovo nome'), tocca && !mia ? el('small', {}, 'Tocca a te') : null),
    );
  },
  copertina(tocca) {
    const a = Profili.L.find(x => x.p === Profili.verso),
      altri = Profili.L.filter(x => x !== a && x.n),
      di = Profili.L.find(x => x.p === Profili.qui && x !== a)?.n,
      sono = (x, c) =>
        el(
          'button',
          { class: `btn ${c}`, on: { click: () => Profili.apri(x.p) } },
          Profili.faccia(x),
          el('span', {}, `Sono ${x.n}`, tocca.includes(x.p) ? el('small', {}, 'Tocca a te') : null),
        );
    return [
      el('h1', {}, a ? `Passa il telefono a ${a.n}` : 'Chi ha il telefono?'),
      el(
        'p',
        { class: 's' },
        a ? `La pagina${di ? ` di ${di}` : ' di prima'} è chiusa.` : 'Ognuno ha la sua pagina: gli altri non guardano.',
      ),
      el('div', { class: 'profsono' }, ...(a ? [sono(a, 'pri')] : []), ...altri.map(x => sono(x, ''))),
    ];
  },
  aggiungi() {
    // finora era una persona sola: il suo nome si segna adesso
    if (!Profili.L[0].n && schermo?.me) Object.assign(Profili.L[0], { n: schermo.me.n, av: schermo.me.av, id: schermo.me.id });
    Profili.L.push({ p: String(Math.max(...Profili.L.map(x => +x.p)) + 1) });
    Profili.salva();
    if (!document.body.classList.contains('condiviso')) return location.reload();
    const { p } = Profili.L.at(-1);
    Profili.riquadro(p);
    Profili.apri(p);
  },
  togli(p) {
    if (Profili.L.length < 2) return;
    const suo = Profili.qui === p;
    Profili.L = Profili.L.filter(x => x.p !== p);
    Profili.riquadri[p]?.remove();
    delete Profili.riquadri[p];
    Profili.salva();
    try {
      localStorage.removeItem('giochi-natale-tel-' + codice + (p && '-' + p));
    } catch {}
    if (suo) {
      Profili.qui = Profili.L[0].p;
      if (Profili.verso == null) Profili.verso = Profili.L.length > 1 ? '?' : Profili.qui;
    }
    if (Profili.verso === p) Profili.verso = Profili.L.length > 1 ? '?' : Profili.qui;
    Profili.mostra();
  },
  /* nella pagina di una persona */
  // ha qualcosa da fare adesso. Di notte in Lupus dipenderebbe dal ruolo, e si capirebbe: lì vale per tutti, finché non hanno guardato
  tocca(s) {
    if (!s?.me || s.err || s.me.off || s.pa) return false;
    if (!s.notte || s.v === 'segreto') {
      if (s.tu || s.v === 'punta' || (s.v === 'burraco' && !s.lib) || (s.v === 'nomi' && !s.fin && !s.my?.f)) return true;
      if (s.v === 'attesa' || s.calmo) return false;
      // una domanda senza risposta, o tasti suoi: la bomba, «Passa il telefono a…», dire se una risposta vale
      return s.my === null || (s.my === undefined && !s.lib && !!s.b?.length);
    }
    return !!s.k && (s.v === 'scegli' || s.k.startsWith('st')) && Profili.letta !== s.k;
  },
  letta: '', // l’ultima pagina che questa persona ha avuto davanti
  // le righe in fondo alle preferenze
  righe(s) {
    const io = dentro ? parent.profili : Profili,
      n = io.L.length,
      riga = (t, s, b, f) =>
        el(
          'div',
          {},
          el('span', {}, el('b', {}, t), el('small', {}, s)),
          el('button', { class: 'btn sm2', on: { click: f } }, b),
        );
    return [
      n < PROFILI_MAX
        ? riga('Un altro gioca da qui', 'Se è senza telefono, o gli si è scaricato', 'Aggiungi', () => io.aggiungi())
        : null,
      n > 1
        ? riga(`Togli ${s.me.n} da qui`, 'Ha ripreso il suo telefono, o smette', bozza.via ? 'Sicuro?' : 'Togli', () => {
            if (!bozza.via) {
              bozza.via = 1;
              return disegna();
            }
            manda({ t: 'lascia' });
            setTimeout(() => io.togli(prof), 600);
          })
        : null,
    ];
  },
};
self.profili = Profili;
if (dentro) {
  self.velata = true; // finché chi sta fuori non la mostra
  document.documentElement.classList.add('riquadro');
}
// chi sta fuori dal riquadro chiede da qui: nome, se tocca a lui, e che la pagina si chiuda
self.profilo = () => {
  if (!self.velata) Profili.letta = schermo?.k;
  return Profili.dice();
};
Profili.dice = () => ({
  n: schermo?.me?.n,
  av: schermo?.me?.av,
  id: schermo?.me?.id,
  tocca: Profili.tocca(schermo),
  via: !schermo?.me && !!schermo?.alt,
  chiudi() {
    document.activeElement?.blur?.();
    premuto = dito = false;
    Coperta.chiudi(true);
    disegna();
  },
});
