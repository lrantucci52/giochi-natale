// L'inizio di un gioco: il suo colore riempie lo schermo con la sua figura, poi si apre sulla partita. Un secondo, sopra a tutto,
// e non ferma niente: sotto si può già toccare.
const sipario = g => {
  if (calm || !document.body.animate) return;
  $('.sipario')?.remove();
  const e = document.createElement('div');
  e.className = 'sipario';
  e.style.setProperty('--g', G[g].c);
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `${figura(g).replace('lazy', 'eager')}<b>${esc(G[g].n)}</b>`;
  document.body.append(e);
  const molla = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
  e.firstChild.animate(
    [
      { transform: 'scale(0.6)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 420, easing: molla },
  );
  e.lastChild.animate(
    [
      { transform: 'translateY(1.4rem)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    {
      duration: 420,
      delay: 70,
      fill: 'backwards',
      easing: molla,
    },
  );
  e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  e.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'scale(1.06)' },
    ],
    {
      duration: 320,
      delay: 760,
      fill: 'forwards',
      easing: 'ease-in',
    },
  ).onfinish = () => e.remove();
};
