// Telefono: il buzzer. Conta il momento in cui il dito tocca, non quello in cui il messaggio arriva: per questo il telefono impara
// di quanto il suo orologio è diverso da quello della TV. Le regole dell'ordine sono in js/tv/buzzer.js.
const Buz = {
  L: [], // le prove dell'orologio: { giro quanto ci ha messo, off ora della TV meno la nostra, da quando }
  mio: null, // { k, p quando ho premuto, n quante volte l'ho mandato }
  // si manda la nostra ora, la TV risponde con la sua: a metà del giro sono la stessa ora. Vale la prova con il giro più corto
  prova() {
    spedisci({ t: 'oro', a: performance.now() });
  },
  orologio([a, t1, t2]) {
    const ora = performance.now(),
      giro = ora - a - (t2 - t1);
    if (!(giro >= 0) || giro > 5000) return;
    Buz.L = [...Buz.L.filter(x => ora - x.da < 60000), { giro, off: (t1 - a + (t2 - ora)) / 2, da: ora }].slice(-30);
  },
  off: () => (Buz.L.length ? Buz.L.reduce((a, b) => (b.giro < a.giro ? b : a)).off : null),
  // un orologio nuovo: un'altra TV, la partita passata a un altro telefono, lo schermo che si riaccende
  azzera() {
    Buz.L = [];
    Buz.raffica = 0;
  },
  // cinque prove di fila appena serve, poi una ogni tanto
  raffica: 0,
  batti() {
    if (schermo?.v !== 'buzzer' || document.hidden || !chiave) return;
    const ora = performance.now();
    if (ora - Buz.raffica < (Buz.L.length ? 5000 : 1200)) return;
    const n = Buz.L.length ? 1 : 5;
    Buz.raffica = ora;
    for (let i = 0; i < n; i++) setTimeout(Buz.prova, i * 110);
  },
  // l'ora della TV in cui si è premuto, se la si sa
  ora: p => (Buz.off() == null ? undefined : Math.round(p + Buz.off())),
  puo: s => s?.v === 'buzzer' && s.st === 'su' && !s.pa && Buz.mio?.k !== s.k,
  dillo() {
    const x = Buz.mio;
    x.n++;
    spedisci({ t: 'buz', k: x.k, o: Buz.ora(x.p) });
  },
  // la TV chiede se si è premuto: si risponde sempre, così non aspetta
  chiede: k => (Buz.mio?.k === k ? Buz.dillo() : spedisci({ t: 'buz', k, n: 1 })),
  // finché la TV non lo sa si ripete
  ripeti() {
    const x = Buz.mio;
    if (x && x.n < 40 && schermo?.v === 'buzzer' && schermo.k === x.k && schermo.my == null && !schermo.pa) Buz.dillo();
  },
  premi(quando, e) {
    const s = schermo;
    if (davanti !== s?.k) return;
    const x = (s.b || []).find(b => b[3] === 'buz'), // un tasto con il suo comando: lo Stop dell'Intesa
      gia = Date.now() - Buz.azione < 1500;
    if (x ? gia || s.pa : !Buz.puo(s)) return;
    // il dito ha toccato un attimo prima che la pagina se ne accorgesse
    const ora = performance.now(),
      p = ora - quando >= 0 && ora - quando < 1000 ? quando : ora;
    e.classList.add('giu');
    vibra(35);
    if (x) {
      Buz.azione = Date.now();
      manda({ t: 'act', k: s.k, a: x[0], v: x[1], o: Buz.ora(p) });
      return void setTimeout(() => e.classList.remove('giu'), 1500);
    }
    Buz.mio = { k: s.k, p, n: 0 };
    Buz.dillo();
    Buz.scrivi(e, { ...s, st: 'preso' });
  },
  azione: 0,
  SCRITTE: { su: 'Premi', preso: 'Preso!', io: 'Tocca a\u00a0te', no: 'Fermo' },
  scrivi(e, s) {
    e.className = `bztasto ${s.st === 'preso' ? 'giu' : s.st}`;
    const t = s.st === 'fila' ? `${s.n}°` : s.st === 'su' && s.etichetta ? s.etichetta : Buz.SCRITTE[s.st];
    e.firstChild.replaceChildren(el('span', {}, el('b', {}, t), s.q ? el('small', {}, s.q) : null));
    e.disabled = s.st === 'no' || s.st === 'io' || s.st === 'fila';
  },
  tasto(s) {
    const e = el('button', { type: 'button' }, el('span', { class: 'cupola' }));
    let dito = -1e9;
    // pointerdown e non click, che arriva quando il dito si alza
    e.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return;
      dito = performance.now();
      Buz.premi(ev.timeStamp, e);
    });
    // tastiera e lettori di schermo
    e.addEventListener('click', ev => performance.now() - dito > 700 && Buz.premi(ev.timeStamp, e));
    e.addEventListener('contextmenu', ev => ev.preventDefault());
    Buz.scrivi(e, s);
    return e;
  },
};
setInterval(Buz.batti, 400);
setInterval(Buz.ripeti, 350);
document.addEventListener('visibilitychange', () => !document.hidden && Buz.azzera());
/* s.t in piccolo, s.w la domanda, s.st lo stato del tasto (js/tv/buzzer.js), s.n il posto, s.q quanto dopo il primo, s.s una riga sotto.
   Un tasto con classe «buz» in s.b è il buzzer stesso; gli altri stanno sotto */
V.buzzer = s => {
  m.className = 'buz';
  Buz.batti();
  const suo = (s.b || []).find(b => b[3] === 'buz'),
    st = suo ? 'su' : s.st === 'su' && Buz.mio?.k === s.k ? 'preso' : s.st;
  return [
    s.t ? el('p', { class: 's bzt' }, s.t) : null,
    s.w ? el('h1', { class: `bzw ${s.w.length > 90 ? 'lunga' : ''}`, dir: 'auto' }, s.w) : null,
    Buz.tasto({ ...s, st, ...(suo ? { etichetta: suo[2] } : {}) }),
    el('p', { class: 's bzs', role: 'status' }, s.s || ' '),
    ...pulsanti({ ...s, b: (s.b || []).filter(b => b !== suo) }),
  ];
};
