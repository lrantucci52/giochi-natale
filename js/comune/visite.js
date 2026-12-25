// Conta le visite con Cloudflare Web Analytics, senza cookie. Il contatore sta in una paginetta a parte (visite/), invisibile:
// non vede né il codice della partita, che è nell'indirizzo dei telefoni, né niente del gioco, e le due pagine restano chiuse agli script esterni.
// Parte con calma dopo l'apertura; se è bloccato o non risponde non cambia nulla. Le prove automatiche e il computer di chi sviluppa non contano.
const Visite = {
  conta(pagina) {
    if (navigator.webdriver || location.protocol !== 'https:') return;
    setTimeout(() => {
      const f = document.createElement('iframe');
      f.hidden = true;
      f.title = 'Contatore delle visite';
      f.referrerPolicy = 'no-referrer';
      f.src = `visite/${location.hostname.endsWith('.workers.dev') ? 'cf-' : ''}${pagina}.html`; // ogni indirizzo ha il suo contatore
      document.body.append(f);
    }, 3000);
  },
};
