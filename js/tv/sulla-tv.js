// «Mettilo sulla TV»: chi apre l’indirizzo dal telefono trova i modi che funzionano, dal più comodo. Una pagina non può mandarsi da sola a una TV.
// giocate.pages.dev porta al sito (cartella corto/). Nella prova di un ramo con githack si resta all’indirizzo di prova
const CORTO = location.hostname.endsWith('.githack.com')
  ? location.host + new URL('.', location.href).pathname
  : 'giocate.pages.dev';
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
  }${
    PICCOLO.matches && primaVolta()
      ? `<li><b>Su questo schermo</b><span>Va bene anche un tablet, o un telefono girato di lato. Per giocare servono altri telefoni.</span>${btn('consiglio', 'Usa questo schermo', 'sm')}</li>`
      : ''
  }</ol><form method="dialog"><div class="row l"><button type="button" class="btn" data-a="mandaLink" data-v="">${ico('link')}Manda il link</button><button class="btn pri" autofocus>Ho capito</button></div></form>`;
};
// la pagina che comincia la serata senza TV (js/telefono/casa.js). via: senza chiedere altro
const soloUrl = via => `t.html?solo${via ? '&via' : ''}${Tel.prova.replace('?', '&')}`;
// dalla TV o dal computer: la serata senza TV comincia sul telefono di uno
const senzaTvModo = () => {
  const q = qrcode(0, 'M');
  q.addData(new URL(soloUrl(true), location.href).href);
  q.make();
  return `<h2>Senza TV</h2><p class="mu">Si gioca solo con i telefoni.</p><div class="senzatv"><div class="qr" role="img" aria-label="QR code per cominciare senza TV">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><ol class="modi"><li><b>Uno di voi inquadra qui</b><span>Il suo telefono comincia la serata e sceglie i giochi.</span></li><li><b>Gli altri inquadrano lui</b><span>Sul suo telefono appare un codice per far entrare tutti.</span></li></ol></div><form method="dialog"><div class="row l"><button class="btn pri" autofocus>Ho capito</button></div></form>`;
};
const apriFoglio = h => {
  const d = $('#regole');
  d.innerHTML = h;
  d.className = 'sullatv';
  d.showModal();
  d.scrollTop = 0;
  return 2;
};
// le TV più vecchie del 2024: il sito parte quasi sempre, ma qualcosa può vedersi male
const TV_VECCHIA = !self.CSS?.supports?.('selector(:has(a))');
const tvVecchia = () =>
  TV_VECCHIA && !S.consiglio
    ? `<div class="fascia"><span>Il browser di questo schermo è un po’ vecchio. Se qualcosa si vede male, collegate un computer con il cavo HDMI: i punti vi seguono, basta inquadrare il codice nuovo.</span>${btn('consiglio', 'Va bene', 'sm')}</div>`
    : '';
/* azioni dei pulsanti */
Object.assign(ACT, {
  sullaTv: () => apriFoglio(modiTv()),
  senzaTv: () => apriFoglio(senzaTvModo()),
  // a sé stessi sul computer, o a chi ha quello collegato alla TV
  mandaLink: () => {
    const url = `https://${CORTO}`;
    if (navigator.share) navigator.share({ title: 'Giochi di Natale', url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => say('Link copiato'));
    return 2;
  },
});
