// Telefono: Indovina la parola. La griglia e la tastiera. Scrive chi è di turno, o ognuno la sua; gli altri vedono la stessa griglia e aiutano.
// La griglia non si ridisegna a ogni lettera: si cambiano solo le caselle, così si può scrivere in fretta.
const Tentativo = {
  p: '', // di quale parola
  v: '', // quello che si sta scrivendo
  viste: 0, // quante righe si sono già scoperte
  da: 0, // quando ha cominciato a scoprirsi l'ultima
  no: '', // l'ultima parola non accettata già scossa
  // una parola nuova, o la pagina appena aperta: le righe di prima non si riscoprono
  apri(s) {
    const T = Tentativo;
    if (T.p !== s.p) Object.assign(T, { p: s.p, v: '', viste: s.r.length, da: 0, no: '' });
    if (s.r.length > T.viste) {
      // senza turni la parola nuova può essere di un altro: quello che si sta scrivendo resta
      if (!s.col || s.r.some(x => x[0] === T.v)) T.v = '';
      Object.assign(T, { viste: s.r.length, da: Date.now() });
    }
    if (!s.io) T.v = '';
  },
  // quanto manca perché l'ultima riga sia tutta scoperta, in millisecondi
  resta: s => Math.max(0, Tentativo.da + Lettere.durata(s.n) * 1000 - Date.now()),
  scrive: () => schermo?.v === 'lettere' && schermo.io && !schermo.pa && !attesa && (schermo.col || !Tentativo.resta(schermo)),
  puo: () => Tentativo.scrive() && !schermo.gi && !Tentativo.resta(schermo),
  tasto(x) {
    const T = Tentativo,
      s = schermo;
    if (!T.scrive()) return;
    const v = x === '-' ? T.v.slice(0, -1) : (T.v + x).slice(0, s.n);
    if (v === T.v) return;
    T.v = v;
    vibra(8);
    T.scrivi();
    if (s.ins) spedisci({ t: 'let', k: s.k, v }); // sulla TV si vede mentre si scrive
  },
  invia() {
    const T = Tentativo;
    if (!T.puo()) return;
    if (T.v.length < schermo.n) return T.dici(`Servono ${schermo.n} lettere`);
    vibra(15);
    rispondi(T.v);
  },
  dici(t) {
    const e = $('.letdice'),
      r = $('.letriga.ora');
    if (e) e.textContent = t;
    if (r) {
      const c = r.classList.contains('no0') ? 'no1' : 'no0';
      r.classList.remove('no0', 'no1');
      r.classList.add(c);
    }
  },
  scrivi() {
    const v = Tentativo.v;
    m.querySelectorAll('.letriga.ora .let').forEach((e, i) => {
      e.textContent = (v[i] || '').toUpperCase();
      e.className = `let ${v[i] ? 'su' : ''}`;
    });
    const i = m.querySelector('.lettast .manda1');
    if (i) i.disabled = v.length < schermo.n || !Tentativo.puo();
    const d = $('.letdice');
    if (d) d.textContent = '';
  },
};
V.lettere = s => {
  const T = Tentativo;
  T.apri(s);
  m.className = 'lettel';
  const resta = T.resta(s),
    passato = resta ? (Date.now() - T.da) / 1000 : 0,
    n = s.r.length,
    // i tasti prendono il colore quando le lettere si sono scoperte, e anche la fine aspetta
    colori = Lettere.tasti(resta ? s.r.slice(0, -1) : s.r),
    fine = !!s.w && !resta,
    scossa = s.no && T.no !== `${s.p}.${n}.${s.no[0]}` ? 'no0' : '';
  if (s.no) T.no = `${s.p}.${n}.${s.no[0]}`;
  if (resta) {
    clearTimeout(T.poi);
    T.poi = setTimeout(() => schermo?.v === 'lettere' && !modifica && disegna(), resta + 30);
  }
  const cella = (x, c, i, k) =>
      el(
        'i',
        {
          class: `let ${c || (x ? 'su' : '')} ${resta && k === n - 1 ? 'letgira' : ''}`,
          style: `--k:${i}${passato ? `;--via:${passato.toFixed(2)}s` : ''}`,
        },
        (x || '').toUpperCase(),
      ),
    griglia = el(
      'div',
      { class: 'letgri', role: 'img', 'aria-label': `${n} tentativi su ${s.ri}` },
      ...Array.from({ length: s.ri }, (_, k) => {
        const [w, c] = s.r[k] || [k === n && s.io ? T.v : '', ''];
        return el(
          'div',
          { class: `letriga ${k === n && s.io ? `ora ${scossa}` : ''} ${fine && w === s.w ? 'letsalta' : ''}` },
          ...Array.from({ length: s.n }, (_, i) => cella(w[i], c[i], i, k)),
        );
      }),
    ),
    tasto = (x, dentro, c, nome, premi) => {
      const b = el('button', { class: c, 'aria-label': nome, type: 'button' });
      b.innerHTML = dentro;
      // la lettera entra appena si tocca: con due pollici il dito dopo scende prima che il primo si alzi
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        premi();
      });
      b.addEventListener('click', e => e.detail || premi()); // da tastiera e da lettore di schermo
      return b;
    },
    tastiera = el(
      'div',
      { class: `lettast ${s.io ? '' : 'letferma'}` },
      ...Lettere.TASTI.map((r, k) =>
        el(
          'div',
          {},
          k === 2 ? tasto('', 'Invio', 'largo manda1', 'Invio', T.invia) : null,
          ...[...r].map(x =>
            tasto(x, x.toUpperCase(), colori[x] || '', x + (colori[x] ? `, ${Lettere.NOMI[colori[x]]}` : ''), () => T.tasto(x)),
          ),
          k === 2 ? tasto('-', ico('delete'), 'largo', 'Cancella', () => T.tasto('-')) : null,
        ),
      ),
    );
  setTimeout(() => {
    const i = m.querySelector('.lettast .manda1');
    if (i) i.disabled = T.v.length < s.n || (!!s.col && !T.puo());
    // su un telefono piccolo un titolo o un avviso su due righe: si stringono le caselle, non si scorre
    const troppo = document.scrollingElement.scrollHeight - innerHeight;
    if (troppo > 0) m.style.setProperty('--u', `${Math.max(20, Math.floor(u - troppo / s.ri))}px`);
  });
  // le caselle riempiono lo spazio che c'è tra il titolo e la tastiera, senza far scorrere la pagina
  const largo = Math.min(innerWidth - 32, 520),
    u = Math.max(22, Math.min((largo - (s.n - 1) * 5) / s.n, (innerHeight - 372) / s.ri - 5, 62));
  m.style.setProperty('--u', `${Math.floor(u)}px`);
  return [
    el('h1', { role: 'status' }, resta ? 'Vediamo…' : s.t),
    fine && s.r.at(-1)?.[0] !== s.w ? el('p', { class: 'letera' }, s.w.toUpperCase()) : null,
    griglia,
    el('p', { class: 's letdice', role: 'status' }, resta ? '' : attesa ? 'Invio…' : s.no?.[1] || s.s),
    ...(s.w ? (resta ? [] : pulsanti(s)) : [tastiera]),
  ];
};
addEventListener('resize', () => schermo?.v === 'lettere' && !modifica && disegna());
// chi gioca da un computer scrive con la sua tastiera
addEventListener('keydown', e => {
  if (schermo?.v !== 'lettere' || modifica || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return;
  const x = e.key.length === 1 && Lettere.pulita(e.key, 1);
  if (x) Tentativo.tasto(x);
  else if (e.key === 'Backspace') Tentativo.tasto('-');
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') Tentativo.invia();
});
