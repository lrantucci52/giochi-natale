// La pausa della partita: ferma il tempo, copre la TV e i telefoni, e finché non si riprende nessuno può fare niente.
// Il tasto è nella testata, in tutti i giochi, quando c'è un tempo che corre. R.man2: fermato a mano, non riparte da solo.
const inPausa = () => S.view === 'game' && !!S.R?.man2 && S.R.rest != null;
const siFerma = R => R.s !== 'prima' && (!!R.end || R.rest != null);
const pausaBtn = () => `<button class="tondo" data-a="pausa" data-v="" aria-label="Pausa" title="Pausa">${ico('pause')}</button>`;
const pausaView = () =>
  inPausa() && !side
    ? `<div class="stage">${ico('pause')}${big('In pausa')}${mid(S.R.g === 'bomba' ? 'La miccia è ferma' : `Il tempo è fermo a ${left()} secondi`)}${btn('pausa', ico('play') + 'Riprendi', 'pri')}</div>`
    : '';
// riprende chi comanda, o chi racconta a Lupus
const puoRiprendere = id => Comando.puo(id) || (S.R.g === 'lupus' && S.lup.narr === id);
