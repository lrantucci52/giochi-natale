// Avvio: riprende la serata salvata e collega i telefoni.
{
  let d = load();
  if (SOLO && d?.net?.codice !== location.hash.slice(1)) d = null; // era di un'altra serata
  S = completaSerata(d || {});
  sistemaAvatar();
  if (!d) S.view = 'entra';
  if (OCCHIO) occhioParte();
  if (SOLO) Casa.parte();
  if (S.R && !G[S.R.g]) S.R = null;
  if (SOLO) Casa.riprende();
  tempoRipreso();
}
if (['localhost', '127.0.0.1'].includes(location.hostname)) Tel.prova = location.search;
if (SOLO) Tel.prova = '?solo' + Tel.prova.replace(/[?&]casa/, '').replace('?', '&');
render();
Tel.avvia().then(() => render());
Foto.carica();
if (!SOLO && !OCCHIO) Visite.conta('tv');

// una versione nuova si prende da sola appena si apre la pagina; dopo, lo dice la pagina dei giochi e si sceglie quando
let toccato = false;
addEventListener('pointerdown', () => (toccato = true), { once: true });
const guardaV = async libero => {
  if (nuovaV || fermo || OCCHIO) return;
  nuovaV = !!(await Versione.aggiorna(libero));
  if (nuovaV) aggiorna();
};
guardaV(() => !toccato);
setInterval(() => guardaV(() => false), 600000);

// la pagina va a scatti anche da ferma: via le sfocature, e dalla prossima apertura il 3D parte meno fitto
const provaScatti = () => {
  if (senzaVetro || document.hidden) return;
  const L = [];
  let da = 0;
  const passo = t => {
    if (da) L.push(t - da);
    da = t;
    if (L.length < 40) return requestAnimationFrame(passo);
    if (L.sort((a, b) => a - b)[20] < 55 || document.hidden) return; // almeno 18 immagini al secondo
    Leggera.scrivi('1', '-vetro');
    Leggera.mostra();
  };
  requestAnimationFrame(passo);
};
setTimeout(provaScatti, 6000);

// il browser non cancella i dati della serata quando gli manca spazio
navigator.storage?.persist?.().catch(() => {});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  Tel.sveglia();
  guardaV(() => false);
});

// la rete del computer è cambiata o è tornata
addEventListener('online', () => Tel.sveglia());

// due schede aperte si pesterebbero i piedi: comanda l'ultima, l'altra si ferma
if (self.BroadcastChannel && !OCCHIO) {
  const canale = new BroadcastChannel(DOVE);
  canale.onmessage = () => {
    if (fermo) return;
    fermo = true;
    clearInterval(tick);
    Tel.r?.chiudi();
    side = false;
    shotOn = null;
    $('#side').hidden = $('#shot').hidden = true;
    $('#top').innerHTML = $('#nav').innerHTML = '';
    app.innerHTML = `<div class="stage"><h2>I giochi sono aperti in un’altra scheda</h2><button class="btn pri" id="qui">Continua qui</button></div>`;
    $('#qui').addEventListener('click', () => location.reload());
  };
  canale.postMessage('aperto');
}
