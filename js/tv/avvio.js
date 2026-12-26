// Avvio: riprende la serata salvata e collega i telefoni.
{
  const d = load();
  S = completaSerata(d || {});
  sistemaAvatar();
  if (!d) S.view = 'entra';
  if (S.R && !G[S.R.g]) S.R = null;
  tempoRipreso();
}
if (['localhost', '127.0.0.1'].includes(location.hostname)) Tel.prova = location.search;
render();
Tel.avvia().then(() => render());
Foto.carica();
Visite.conta('tv');

// una versione nuova si prende da sola appena si apre la pagina; dopo, lo dice la pagina dei giochi e si sceglie quando
let toccato = false;
addEventListener('pointerdown', () => (toccato = true), { once: true });
const guardaV = async libero => {
  if (nuovaV || fermo) return;
  nuovaV = !!(await Versione.aggiorna(libero));
  if (nuovaV) aggiorna();
};
guardaV(() => !toccato);
setInterval(() => guardaV(() => false), 600000);

// la pagina va a scatti anche da ferma: si tolgono subito le animazioni, e dalla prossima apertura anche il 3D
const provaScatti = () => {
  if (leggera || Leggera.scelta() || document.hidden) return;
  const L = [];
  let da = 0;
  const passo = t => {
    if (da) L.push(t - da);
    da = t;
    if (L.length < 40) return requestAnimationFrame(passo);
    if (L.sort((a, b) => a - b)[20] < 55 || document.hidden) return; // almeno 18 immagini al secondo
    Leggera.scrivi('auto');
    Leggera.mostra();
  };
  requestAnimationFrame(passo);
};
setTimeout(provaScatti, 6000);

// il browser non cancella i dati della serata quando gli manca spazio
navigator.storage?.persist?.().catch(() => {});

// lo schermo del computer resta acceso durante la serata
let sveglio;
const tieniAcceso = async () => {
  if (document.hidden || (sveglio && !sveglio.released)) return;
  try {
    sveglio = await navigator.wakeLock?.request('screen');
  } catch {}
};
for (const x of ['pointerdown', 'keydown']) addEventListener(x, tieniAcceso);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  tieniAcceso();
  Tel.sveglia();
  guardaV(() => false);
});

// la rete del computer è cambiata o è tornata
addEventListener('online', () => Tel.sveglia());

// due schede aperte si pesterebbero i piedi: comanda l'ultima, l'altra si ferma
if (self.BroadcastChannel) {
  const canale = new BroadcastChannel('giochi-natale-tv');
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
