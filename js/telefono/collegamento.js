// Telefono: messaggi da e per la TV.
const manda = o => {
  if (o) {
    if (o.t === 'act') Avvisi.mio = Date.now();
    o.q = mio = Math.max(mio + 1, Date.now());
    if (!RIPETUTI_ALTROVE.includes(o.t)) sospesi = [...sospesi.filter(x => x.o !== o), { o, da: Date.now(), dal: Date.now() }];
  }
  spedisci(o);
};
// voto, missione e disegno hanno già il loro modo di ripetersi; gli altri comandi restano qui finché la TV non li conferma
const RIPETUTI_ALTROVE = ['lan', 'voto', 'mis', 'dis', 'rtc', 're']; // una reazione persa è persa
let sospesi = [];
const spedisci = async o => {
  if (!rete) return;
  const b = { id: D.id, pub: D.pub, a: seq };
  if (o && chiave) b.b = Rete.b64(await Rete.cifra(chiave, o));
  rete.manda('tv', b);
};
// lo stesso comando ha lo stesso numero: se era già arrivato la TV non lo esegue due volte
const ripeti = () => {
  const ora = Date.now();
  sospesi = sospesi.filter(x => ora - x.dal < 12000);
  for (const x of sospesi)
    if (ora - x.da > 1500) {
      x.da = ora;
      spedisci(x.o);
    }
};
const rispondi = (v, k = schermo.k) => {
  // la domanda è cambiata mentre il dito era giù: il tocco era per quella di prima, e non deve rispondere a quella nuova
  if (k !== davanti) return disegna();
  attesa = { t: 'voto', k, v, da: Date.now() };
  schermo = { ...schermo, my: v };
  manda({ t: 'voto', k, v });
  Vice.voto = { k, v };
  attesa.q = mio;
  disegna();
};
const ricevi = async o => {
  if (o.id !== D.id) return;
  if (o.da) return Vice.posta(o); // un altro telefono, nella serata senza TV
  if (!o.hp) return;
  if (host && host !== o.hp) {
    host = null;
    seq = 0;
    Buz.azzera();
  }
  if (!host) {
    host = o.hp;
    chiave = await Rete.coppia(D.priv, host);
  }
  let x;
  try {
    x = await Rete.apri(chiave, Rete.un64(o.b));
  } catch {
    return; // non era per questo telefono
  }
  if (x.e && !SOLO && !dentro) return Casa.eSolo();
  if (x.e && !Vice.epoca(x.e)) return; // la partita è passata a un altro telefono: chi la teneva prima non conta più
  const zitta = visto && Date.now() - visto;
  visto = Date.now();
  const u = Registro.tutto().at(-1);
  if (!zitta && u?.[1] === Registro.BLOCCO && visto - u[0] < 60000)
    manda({ t: 'perche', v: `${Math.round((visto - u[0]) / 1000)}|pagina bloccata, si è ricaricata da sola` });
  // si era perso per un po': resta scritto qui e, con il motivo, anche sulla TV
  if (zitta > 15000) {
    Registro.segna(`La TV non si è sentita per ${Registro.durata(zitta)}`);
    manda({ t: 'perche', v: `${Math.round(zitta / 1000)}|${motivo || 'il telefono era aperto'}` });
    motivo = '';
  }
  if (x.f) sospesi = sospesi.filter(y => y.o.q > x.f);
  if (x.vi) return Vice.arriva(x.vi);
  Vice.via = false;
  if (x.oro) return Buz.orologio(x.oro);
  if (x.bu) return Buz.chiede(x.bu);
  if (x.d != null) return Foglio.conferma(x);
  if (x.l) return Manopola.arriva(x.l);
  if (x.viva) return Viva.arriva(...x.viva);
  if (x.r) return (schermo?.v === 'sintonia' ? Manopola.filo : F?.filo)?.accetta(x.r);
  if (x.copia) Riporta.tieni(x.copia);
  if (x.f > mio) mio = x.f; // l'orologio di questo telefono è tornato indietro: i comandi nuovi vengono comunque dopo quelli già presi
  if (x.q >= seq) {
    const s = (x.ora || x.q) - visto;
    scarto = s < scarto - 60000 ? s : Math.max(scarto, s); // indietro di più di un minuto: è cambiato l'orologio, non è un ritardo
  }
  if (x.q < seq) return;
  const uguale = x.q === seq;
  seq = x.q;
  manda();
  if (uguale) return stato();
  const s = x.s,
    prima = schermo;
  if (prenota && Riporta.leggi(s)) prenota = null; // stava già giocando su un altro schermo: prima di entrare da capo glielo si dice
  if (prenota) {
    if (!s.me && !s.err) {
      schermo = s;
      manda(prenota);
      return stato();
    }
    prenota = null;
  }
  if (attesa) {
    const cambio = attesa.v === 'cambia'; // Carte: non è una risposta, è finita quando non si può più chiedere
    // la TV l'ha già registrata, magari corretta (una puntata più alta del massimo): vale quello che dice lei
    // e se la risposta giusta è già uscita, la nostra è arrivata tardi
    const presa = (s.lib && s.giu != null) || (x.f >= attesa.q && s.my != null);
    if (presa || s.k !== attesa.k || (cambio ? !s.cam : JSON.stringify(s.my) === JSON.stringify(attesa.v))) attesa = null;
    else if (!cambio) s.my = attesa.v;
  }
  if (salto) {
    if (s.k !== salto.k || s.salta == null || s.salta === salto.v) salto = null;
    else s.salta = salto.v;
  }
  if (s.k !== prima?.k) {
    bozza = prima?.me ? {} : Bozze.leggi(s);
    if (s.k && s.k !== 'sq') {
      modifica = false;
      nuovo = false;
    }
  }
  const mandato = Vice.dopo && !attesa && Vice.voto;
  Vice.dopo = false;
  if (prima?.me && s.me && s.me.id === prima.me.id && s.me.pts !== prima.me.pts) presi(s.me.pts - prima.me.pts);
  Avvisi.guarda(s);
  schermo = s; // le preferenze restano aperte finché non arriva qualcosa da fare
  stato();
  tempo(s);
  // mentre si tocca o si scrive la pagina non cambia sotto le dita: si ridisegna appena finito
  const stessa = prima && s.k === prima.k && s.v === prima.v && s.err === prima.err && !s.me === !prima.me;
  if (!premuto && !dito && stessa && Cerca.scrivendo(s)) rimandato = 1;
  else if (premuto || dito || (stessa && scrive())) rimandato = stessa && rimandato < 2 ? 1 : 2;
  else disegna();
  // data un attimo prima che la partita passasse a un altro telefono, che non lo sa: gliela si ridice
  if (mandato && s.k === mandato.k && s.my === null) rispondi(mandato.v, s.k);
};
// quello che si stava scrivendo resta se la pagina si ricarica da sola (iPhone, passando a un’altra app): vale in questa scheda,
// per la stessa persona e la stessa domanda
const Bozze = {
  posto: () => K() + '-bozza',
  salva() {
    if (!schermo?.me || !schermo.k) return;
    const L = Object.entries(bozza).filter(([, v]) => typeof v === 'string');
    try {
      sessionStorage.setItem(Bozze.posto(), JSON.stringify([schermo.me.id, schermo.k, Object.fromEntries(L)]));
    } catch {}
  },
  leggi(s) {
    try {
      const [chi, k, b] = JSON.parse(sessionStorage.getItem(Bozze.posto())) || [];
      if (s.me && chi === s.me.id && k === s.k) return b;
    } catch {}
    return {};
  },
};
addEventListener('input', Bozze.salva);
// punti presi o persi: un segno che sale e sparisce
const presi = n => {
  const e = el('div', { class: `presi ${n < 0 ? 'meno' : ''}`, role: 'status' }, `${n > 0 ? '+' : '−'}${Math.abs(n)}`);
  document.body.append(e);
  vibra(n > 0 ? [40, 60, 40] : 120);
  setTimeout(() => e.remove(), 2200);
};
const scrive = () => document.activeElement?.tagName === 'INPUT' && document.activeElement.type !== 'range';
const riprendi = () =>
  setTimeout(() => {
    if (rimandato && !premuto && !dito && (rimandato > 1 || !scrive())) disegna();
  }, 80);
let toccato = null, // dove si è appoggiato il dito
  sceso = [0, 0],
  strisciato = false,
  clic = 0, // si aspetta il click dell'ultimo tocco
  muto = false; // un tocco non ne ha avuto nessuno: chi continua a toccare terrebbe ferma la pagina, e non si aspetta finché non ne arriva uno
const alzato = () => {
  clearTimeout(clic);
  clic = 0;
  dito = false;
  riprendi();
};
// su un telefono lento il click arriva un po' dopo che il dito si è alzato: se intanto il tasto si ridisegna, il tocco va perso.
// Si aspetta solo se il click può arrivare: dove il gioco risponde già al dito che scende il tasto è sparito o spento (la tastiera
// di Indovina la parola, i pezzi della dama), e chi ha trascinato non ha toccato un tasto. Lì la pagina cambia subito
const aspettaClic = () => {
  const b = !strisciato && toccato?.isConnected && toccato.closest('button,a,label');
  if (!b || b.disabled || muto) return alzato();
  clic = setTimeout(alzato, 600);
};
addEventListener(
  'pointerdown',
  e => {
    if (clic) muto = true;
    clearTimeout(clic);
    clic = 0;
    dito = true;
    toccato = e.target;
    sceso = [e.clientX, e.clientY];
    strisciato = false;
  },
  true,
);
// se il pezzo toccato sparisce sotto al dito («Chi sono io?» che si copre), il telefono può non dire che il dito si è alzato:
// senza questo la pagina resterebbe ferma fino al tocco dopo
setInterval(() => dito && !toccato?.isConnected && alzato(), 1000);
for (const x of ['pointerup', 'touchend'])
  addEventListener(
    x,
    e => {
      if (e.type === 'pointerup') strisciato = Math.hypot(e.clientX - sceso[0], e.clientY - sceso[1]) > 24;
      // un attimo dopo, quando il gioco ha già fatto la sua parte
      clearTimeout(clic);
      clic = setTimeout(aspettaClic);
    },
    true,
  );
for (const x of ['click', 'pointercancel', 'touchcancel', 'blur']) addEventListener(x, alzato, true);
addEventListener('click', () => (muto = false), true);
addEventListener('focusout', riprendi);
const stato = () => {
  const r = $('#rete'),
    // una caduta che si riprende in un attimo non è da raccontare
    ok = (su || (giuDa && Date.now() - giuDa < 3000)) && Date.now() - visto < 26000,
    torna = visto && Date.now() - tornato < 6000; // appena riaperta la pagina: si sta già ricollegando, niente allarmi
  r.className = ok || torna || (!visto && su) ? '' : 'no';
  r.textContent = ok
    ? ''
    : torna
      ? 'Mi ricollego…'
      : !visto
        ? su
          ? SOLO
            ? 'Entro nella serata…'
            : 'Cerco la TV…'
          : 'Mi collego…'
        : Date.now() - Math.max(visto, tornato) < 45000
          ? 'Collegamento perso, riprovo da solo…'
          : su
            ? SOLO
              ? 'Chi tiene la partita ha il telefono spento: riaccendetelo e si riparte da qui.'
              : 'La TV non risponde: guarda che i giochi siano ancora aperti. Se ha un codice nuovo, inquadralo: ritrovi i tuoi punti.'
            : 'Questo telefono non si collega: ricarica la pagina, o prova con un altro browser.';
};
