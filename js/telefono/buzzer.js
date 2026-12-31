// Telefono: il buzzer. Conta il momento in cui il dito tocca, non quello in cui il messaggio arriva: per questo il telefono impara
// di quanto il suo orologio è diverso da quello della TV. Le regole dell'ordine sono in js/tv/buzzer.js.
const Buz = {
  L: [], // le prove dell'orologio: { giro quanto ci ha messo, off ora della TV meno la nostra, da quando }
  mio: null, // { k, p quando ho premuto, n quante volte l'ho mandato }
  // si manda la nostra ora, la TV risponde con la sua: a metà del giro sono la stessa ora. Vale la prova con il giro più corto
  prova() {
    spedisci({ t: 'oro', a: performance.now(), ...(dentro ? { c: 1 } : {}) }); // c: in più persone su questo telefono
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
    Buz.raffica = Buz.svelte = 0;
  },
  // cinque prove di fila appena serve, poi una ogni tanto. Un giro lungo può essere tutto da una parte (il telefono appena riacceso, la
  // rete che si sveglia) e l'ora verrebbe sbagliata anche di mezzo secondo: si riprova in fretta finché ce n'è uno corto, o per un po'
  raffica: 0,
  svelte: 0,
  batti() {
    if (schermo?.v !== 'buzzer' || document.hidden || !chiave) return;
    const ora = performance.now(),
      corto = Buz.L.some(x => x.giro < 120),
      ogni = !Buz.L.length ? 1200 : corto || Buz.svelte > 15 ? 5000 : 400;
    if (ora - Buz.raffica < ogni) return;
    const n = Buz.L.length ? 1 : 5;
    Buz.svelte = corto ? 0 : Buz.svelte + 1;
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
    // il dito ha toccato prima che la pagina se ne accorgesse: un attimo, o qualche secondo se il telefono era bloccato. L'ora dei browser
    // vecchi può essere contata da un altro momento, e allora non si usa
    const ora = performance.now(),
      p = ora - quando >= 0 && ora - quando < 10000 ? quando : ora;
    e.classList.add('giu');
    vibra(35);
    // chi tiene il dito giù vede lo stesso che cosa succede: qui la pagina può cambiare subito
    dito = false;
    Buz.tocco = ora;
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
  // chi batte più volte sul pulsante non deve scegliere per sbaglio la risposta che gli appare sotto il dito
  tocco: -1e9,
  sotto: false, // il dito che ha premuto non si è ancora alzato: quando si alza il browser può dire che ha toccato quello che c'è adesso
  presto() {
    const ora = performance.now(),
      si = Buz.sotto || ora - Buz.tocco < 600;
    Buz.sotto = false;
    if (si) Buz.tocco = ora; // finché continua a battere
    return si;
  },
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
      Buz.tocco = performance.now();
      Buz.sotto = true;
      dito = performance.now();
      Buz.premi(ev.timeStamp, e);
    });
    // il click del dito non serve più a niente: su iPhone, se intanto il tasto si è spento, chi batte in fretta ingrandirebbe la pagina
    // (js/comune/doppio-tocco.js)
    e.addEventListener('touchend', ev => ev.cancelable && ev.preventDefault());
    // tastiera e lettori di schermo
    e.addEventListener('click', ev => performance.now() - dito > 700 && Buz.premi(ev.timeStamp, e));
    e.addEventListener('contextmenu', ev => ev.preventDefault());
    Buz.scrivi(e, s);
    return e;
  },
};
// un tocco nuovo, prima che lo senta il pulsante; o il dito che si alza
addEventListener('pointerdown', () => (Buz.sotto = false), true);
addEventListener(
  'pointerup',
  () => {
    if (Buz.sotto) Buz.tocco = performance.now();
    Buz.sotto = false;
  },
  true,
);
setInterval(Buz.batti, 400);
setInterval(Buz.ripeti, 350);
document.addEventListener('visibilitychange', () => !document.hidden && Buz.azzera());
/* s.t in piccolo, s.w la domanda, s.st lo stato del tasto (js/tv/buzzer.js), s.n il posto, s.q quanto dopo il primo, s.s una riga sotto.
   Un tasto con classe «buz» in s.b è il buzzer stesso; gli altri stanno sotto */
V.buzzer = s => {
  m.className = s.tb ? 'buz contv' : 'buz';
  if (!paginaOra.startsWith('buzzer')) Buz.azione = 0; // è tornato: si può premere di nuovo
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
