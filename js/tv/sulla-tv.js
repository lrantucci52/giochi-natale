// «Mettilo sulla TV»: chi apre l’indirizzo dal telefono trova i modi che funzionano, dal più comodo. Una pagina non può mandarsi da sola a una TV.
const CORTO = 'giocate.pages.dev'; // porta al sito: cartella corto/
const iPhone =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  android = /Android/.test(navigator.userAgent);
const DUPLICA = [
  iPhone && 'Aprite il Centro di Controllo, toccate «Duplicazione schermo» e scegliete la TV (serve AirPlay).',
  android && 'Abbassate la tendina in alto e toccate «Trasmetti» (sui Samsung «Smart View»), poi scegliete la TV.',
].find(Boolean);
const modiTv = () => {
  const modo = (t, x) => `<li><b>${t}</b><span>${x}</span></li>`,
    link = `<span class="indirizzo">${CORTO}</span>`;
  return `<h2>Mettilo sulla TV</h2><p class="mu">Poi ognuno inquadra il codice e usa il suo telefono.</p><ol class="modi">${modo(
    'Con un computer, il modo migliore',
    `Collegatelo alla TV con il cavo HDMI e aprite ${link}`,
  )}${modo('Con il browser della TV', `Se è una smart TV degli ultimi anni, aprite Internet sulla TV e scrivete ${link}. Il resto si fa dal telefono. Se dopo un po’ compare il salvaschermo, spegnetelo dalle impostazioni della TV.`)}${
    DUPLICA ? modo('Duplicando questo schermo', `${DUPLICA} Questo telefono fa da TV: per giocare ne serve un altro.`) : ''
  }</ol><form method="dialog"><div class="row l"><button type="button" class="btn" data-a="mandaLink" data-v="">${ico('link')}Manda il link</button><button class="btn pri" autofocus>Ho capito</button></div></form>`;
};
// le TV più vecchie del 2024: il sito parte quasi sempre, ma qualcosa può vedersi male
const TV_VECCHIA = !self.CSS?.supports?.('selector(:has(a))');
const tvVecchia = () =>
  TV_VECCHIA && !S.consiglio
    ? `<div class="fascia"><span>Il browser di questo schermo è un po’ vecchio. Se qualcosa si vede male, collegate un computer con il cavo HDMI: i punti vi seguono, basta inquadrare il codice nuovo.</span>${btn('consiglio', 'Va bene', 'sm')}</div>`
    : '';
/* azioni dei pulsanti */
Object.assign(ACT, {
  sullaTv: () => {
    const d = $('#regole');
    d.innerHTML = modiTv();
    d.className = 'sullatv';
    d.showModal();
    d.scrollTop = 0;
    return 2;
  },
  // a sé stessi sul computer, o a chi ha quello collegato alla TV
  mandaLink: () => {
    const url = `https://${CORTO}`;
    if (navigator.share) navigator.share({ title: 'Giochi di Natale', url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => say('Link copiato'));
    return 2;
  },
});
