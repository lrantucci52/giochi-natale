// Schermo intero. Quando dal computer si avvia un gioco vero ci va da solo; se poi si esce con Esc non insiste più per tutta la serata.
// Finché non è a schermo intero in alto c’è un tasto per tornarci con un tocco. Dove il browser non lo permette (iPhone) non compare niente.
const Schermo = {
  basta: false, // chi è uscito lo ha voluto: non ci si torna da soli
  largo: matchMedia('(min-width: 1000px)'),
  tutto: matchMedia('(display-mode: fullscreen)'), // vale anche per F11
  // senza TV la partita sta in un riquadro invisibile del telefono: a schermo intero coprirebbe tutto e non si toccherebbe più niente.
  // In «Dai un’occhiata» coprirebbe il telefono accanto
  puo: () => !SOLO && !OCCHIO && !!document.fullscreenEnabled,
  pieno: () => !!document.fullscreenElement || Schermo.tutto.matches,
  serve: () => Schermo.puo() && !Schermo.pieno(),
  apri: () => document.documentElement.requestFullscreen(),
  // il browser lo concede solo subito dopo un tocco sul computer: se il gioco parte da un telefono resta com’è
  daSolo: () => {
    if (S.prova || Schermo.basta || !Schermo.largo.matches || !Schermo.serve() || !navigator.userActivation?.isActive) return;
    Schermo.apri().catch(() => {});
  },
};
document.addEventListener('fullscreenchange', () => {
  Schermo.basta = !document.fullscreenElement;
  aggiorna();
});
Schermo.tutto.addEventListener('change', () => aggiorna());

// in alto, solo su schermi larghi
const interoTondo = () =>
  Schermo.serve() && Schermo.largo.matches
    ? `<button class="tondo" data-a="full" data-v="" aria-label="Schermo intero" title="Schermo intero">${ico('maximize')}</button>`
    : '';

/* azioni dei pulsanti */
Object.assign(ACT, {
  full: () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (Schermo.tutto.matches) return say('Per uscire premete F11');
    if (!Schermo.puo()) return say('Qui lo schermo intero non è disponibile');
    Schermo.apri().catch(() => say('Lo schermo intero non è partito. Provate con F11'));
  },
});
