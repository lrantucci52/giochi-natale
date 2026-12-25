// Telefono: avvio, collegamento e schermo acceso.
const avvio = async () => {
  Versione.aggiorna(() => !scrive());
  if (!Rete.pronta) return chiediCodice('Questo browser non riesce a collegarsi');
  if (codice.length !== 8) return chiediCodice('Entra nei giochi');
  try {
    D = JSON.parse(localStorage.getItem(K()));
  } catch {}
  if (!D?.priv) {
    // prima volta qui: il nome si scrive subito, mentre il telefono si collega
    schermo = { v: 'nome', err: '', libere: [] };
    disegna();
    D = { id: Rete.caso(12), ...(await Rete.nuoveChiavi()) };
    try {
      localStorage.setItem(K(), JSON.stringify(D));
    } catch {}
  }
  rete = await Rete.collega(codice, ['t/' + D.id], ricevi, n => {
    su = n;
    stato();
    if (n) manda();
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
    // la TV risponde almeno ogni 8 secondi: se tace, forse il collegamento è morto senza dirlo
    if (visto && !document.hidden && Date.now() - Math.max(visto, provato) > 12000) risveglia();
    if (attesa && Date.now() - attesa.da > 1800) {
      attesa.da = Date.now();
      // una risposta che la TV non conferma: forse il collegamento è morto, non si aspetta il prossimo segno di vita
      if (Date.now() - provato > 6000) risveglia();
      manda({ t: attesa.t, k: attesa.k, v: attesa.v });
    }
    if (salto && Date.now() - salto.da > 1800) mandaSalto();
    if (misInvio && Date.now() - misInvio.da > 1800) {
      misInvio.da = Date.now();
      manda({ t: 'mis', k: misInvio.k, v: misInvio.v });
    }
  }, 1000);
  setInterval(() => manda(), 8000);
  setInterval(() => {
    if (!host || prenota) manda(prenota);
  }, 2000);
  // se si sta scrivendo il nome si aspetta che abbia finito
  const manca = () => {
    if (visto) return;
    if (scrive()) return setTimeout(manca, 2000);
    m.className = 'c';
    m.replaceChildren(
      el('h1', {}, 'Non trovo la TV'),
      el('p', { class: 's' }, 'Controlla che sul computer i giochi siano aperti. Continuo a provare da solo.'),
      el('p', { class: 's' }, `Il codice usato è ${codice.slice(0, 4)} ${codice.slice(4)}.`),
      el('button', { class: 'btn', on: { click: () => chiediCodice('Cambia codice') } }, 'Cambia codice'),
    );
  };
  setTimeout(manca, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      risveglia();
      luce();
      Versione.aggiorna(() => !scrive() && schermo?.v === 'attesa');
    }
  });
  for (const [x, dove] of [
    ['online', self],
    ['pageshow', self],
    ['change', navigator.connection],
  ])
    dove?.addEventListener?.(x, risveglia);
};
let blocco;
const luce = async () => {
  try {
    blocco = await navigator.wakeLock?.request('screen');
  } catch {}
};
addEventListener('pointerdown', () => {
  if (!blocco || blocco.released) luce();
});
addEventListener('hashchange', () => location.reload());
if (!Profili.avvia()) avvio();
if (!dentro) Visite.conta('telefono');
