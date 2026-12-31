// Telefono: avvio, collegamento e schermo acceso.
const avvio = async () => {
  // la versione si guarda a collegamento fatto: Safari, se chiede una pagina mentre apre il collegamento allo stesso sito, lo perde
  let guardata = false;
  if (!Rete.pronta) return chiediCodice('Questo browser non riesce a collegarsi');
  if (codice.length !== 8) return SOLO ? Casa.inizio() : chiediCodice('Entra nei giochi');
  try {
    D = JSON.parse(localStorage.getItem(K()));
  } catch {}
  Vice.e = D?.e || 0;
  if (!D?.priv) {
    // prima volta qui: il nome si scrive subito, mentre il telefono si collega
    if (!OCCHIO) {
      schermo = { v: 'nome', libere: [] };
      disegna();
    }
    D = { id: Rete.caso(12), ...(await Rete.nuoveChiavi()) };
    try {
      localStorage.setItem(K(), JSON.stringify(D));
    } catch {}
  }
  rete = await Rete.collega(codice, ['t/' + D.id], ricevi, (n, perche) => {
    if (!n && su) {
      Registro.segna(`Nessun server risponde: ${perche}${document.hidden ? ', a pagina chiusa' : ''}`);
      motivo ||= `rete: ${perche}`;
    }
    if (n && giuDa) Registro.segna(`Di nuovo collegato dopo ${Registro.durata(Date.now() - giuDa)}`);
    su = n;
    if (n) giuDa = 0;
    else giuDa ||= Date.now();
    stato();
    if (!n) return;
    manda();
    if (!guardata) Versione.aggiorna(() => !scrive() && !bozza.nome && !nuovo); // chi sta entrando perderebbe il nome, o la scelta della faccia
    guardata = true;
  });
  let provato = 0;
  const risveglia = () => {
    provato = Date.now();
    rete.sveglia();
    manda();
  };
  setInterval(() => {
    stato();
    ripeti();
    riapri();
    const ora = Date.now(),
      zitta = ora - visto;
    // la TV risponde almeno ogni 5 secondi: se tace, forse il collegamento è morto senza dirlo. Se tace da un pezzo si insiste meno
    if (visto && !document.hidden && zitta > 9000 && ora - provato > (zitta > 60000 ? 20000 : 5000)) risveglia();
    // un comando o un tocco che la TV non conferma: non si aspetta il prossimo segno di vita
    if ((sospesi.some(x => ora - x.dal > 1800) || (attesa && ora - attesa.da > 1800)) && ora - provato > 5000) risveglia();
    if (attesa && Date.now() - attesa.da > 1800) {
      attesa.da = Date.now();
      manda({ t: attesa.t, k: attesa.k, v: attesa.v });
    }
    if (salto && Date.now() - salto.da > 1800) mandaSalto();
    if (misInvio && Date.now() - misInvio.da > 1800) {
      misInvio.da = Date.now();
      manda({ t: 'mis', k: misInvio.k, v: misInvio.v });
    }
  }, 1000);
  setInterval(() => {
    manda();
    Casa.ricorda();
  }, 5000);
  setInterval(() => {
    if (!host || prenota) manda(prenota);
  }, 2000);
  // se si sta scrivendo il nome si aspetta che abbia finito
  const manca = () => {
    if (visto) return;
    if (scrive()) return setTimeout(manca, 2000);
    m.className = 'c';
    m.replaceChildren(
      el('h1', {}, SOLO ? 'Non trovo la serata' : 'Non trovo la TV'),
      el(
        'p',
        { class: 's' },
        `${SOLO ? 'Controlla che chi l’ha cominciata abbia ancora la pagina aperta' : 'Controlla che sulla TV i giochi siano aperti'}. Continuo a provare da solo.`,
      ),
      el('p', { class: 's' }, `Il codice usato è ${codice.slice(0, 4)} ${codice.slice(4)}.`),
      el('button', { class: 'btn', on: { click: () => chiediCodice('Cambia codice') } }, 'Cambia codice'),
    );
  };
  setTimeout(manca, 15000);
  let via = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) via = Date.now();
    else {
      tornato = Date.now();
      if (via) Registro.segna(`Pagina riaperta dopo ${Registro.durata(tornato - via)}: schermo spento o un’altra app`);
      motivo ||= via ? 'schermo spento o un’altra app' : '';
      risveglia();
      stato();
      luce();
      setTimeout(() => su && Versione.aggiorna(() => !scrive() && !dito && schermo?.v === 'attesa'), 2500);
    }
  });
  for (const [x, dove] of [
    ['online', self],
    ['pageshow', self],
    ['change', navigator.connection],
  ])
    dove?.addEventListener?.(x, risveglia);
};
/* SAFARI, su iPhone, dopo un po' in secondo piano può non aprire più nessun collegamento finché la pagina non si ricarica
   (bugs.webkit.org 308073; Chrome sullo stesso iPhone sì). Se nessun server risponde e il sito invece si raggiunge, la si ricarica:
   nome, carte e quello che si stava scrivendo restano. Le volte dopo si aspetta sempre di più, per non ricaricare a vuoto. */
let giuDa = 0,
  riapre = false;
const riapri = async () => {
  if (su || riapre || !giuDa || !visto || document.hidden || navigator.onLine === false) return;
  let u = {};
  try {
    u = JSON.parse(sessionStorage.getItem('riaperta')) || {};
  } catch {
    return; // senza memoria non si saprebbe quante volte è già successo
  }
  const ora = Date.now(),
    n = ora - (u.t || 0) > 300000 ? 0 : u.n,
    // appena riaperta la pagina basta poco; se la rete è caduta mentre si guardava, prima si riprova con calma
    aspetta = ora - tornato < 30000 ? 3500 : 15000;
  if (ora - Math.max(giuDa, tornato) < aspetta + (scrive() || dito || premuto ? 6000 : 0)) return;
  if (n && ora - u.t < 10000 * 2 ** n) return;
  riapre = true;
  try {
    const r = await fetch(location.pathname, { cache: 'no-store', signal: AbortSignal.timeout?.(4000) });
    if (r.ok && !su && !document.hidden) {
      sessionStorage.setItem('riaperta', JSON.stringify({ t: Date.now(), n: n + 1 }));
      Registro.segna(Registro.BLOCCO);
      return (dentro ? top : self).location.reload();
    }
  } catch {} // manca proprio la rete: ricaricare toglierebbe anche la pagina
  riapre = false;
};
let blocco;
const luce = async () => {
  try {
    blocco = await navigator.wakeLock?.request('screen');
  } catch {}
};
// con il dito il browser lo permette solo quando si alza (pointerdown vale per il mouse): se no l'iPhone si spegne e si scollega
for (const x of ['pointerup', 'touchend', 'click'])
  addEventListener(
    x,
    () => {
      if (!blocco || blocco.released) luce();
    },
    true,
  );
addEventListener('hashchange', () => location.reload());
Casa.monta();
if (!Profili.avvia()) avvio();
if (!dentro) setTimeout(() => Visite.conta('telefono'), 4000); // prima il collegamento: vedi sopra, Safari
