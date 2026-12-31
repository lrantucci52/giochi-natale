// I PASSAGGI. Dalla scheda alla sua pagina: la scatola toccata si allarga e la figura vola al suo posto (Volo).
// Dalla pagina alla partita: buio, si accende il faro, l'oggetto del gioco cade sul palco con il titolo (sipario).
// Stanno sopra a tutto e non fermano niente: sotto si può già toccare. Solo transform e opacity, per le TV lente.
const MOLLA = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
const Volo = {
  // prima di cambiare pagina: dove sta la scheda toccata
  da: b => {
    const f = !calm && document.body.animate && b.classList.contains('tile') && b.querySelector('.disegno');
    return f ? { scatola: b.getBoundingClientRect(), figura: f.getBoundingClientRect() } : null;
  },
  // dopo: la pagina nuova parte da lì
  a(da) {
    if (!da) return;
    const c = $('.prima .copertina'),
      f = c?.querySelector('.disegno');
    if (!f) return;
    const parti = (e, r, fondo) => {
      const q = e.getBoundingClientRect();
      return [
        { transform: `translate(${r.left - q.left}px, ${r.top - q.top}px) scale(${r.width / q.width}, ${r.height / q.height})` },
        fondo,
      ];
    };
    const o = { duration: 460, easing: MOLLA },
      v = document.createElement('i');
    v.className = 'volo';
    c.prepend(v);
    v.animate(parti(v, da.scatola, { transform: 'none' }), o);
    // la figura resta delle sue proporzioni: conta la larghezza
    const q = f.getBoundingClientRect(),
      k = Math.max(da.figura.width / q.width, da.figura.height / q.height) * 0.8;
    f.animate(
      [
        {
          transform: `translate(${da.figura.left + da.figura.width / 2 - q.left - q.width / 2}px, ${da.figura.top + da.figura.height / 2 - q.top - q.height / 2}px) scale(${k})`,
        },
        { transform: 'none' },
      ],
      o,
    );
    for (const e of [...c.children, c.nextElementSibling])
      if (e !== v && e !== f)
        e.animate(
          [
            { opacity: 0, transform: 'translateY(0.8rem)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 300,
            delay: 180,
            fill: 'backwards',
            easing: 'ease-out',
          },
        );
    c.classList.add('vola');
    setTimeout(() => {
      c.classList.remove('vola');
      v.remove();
    }, 480);
  },
};
const sipario = g => {
  if (calm || !document.body.animate) return;
  $('.sipario')?.remove();
  const e = document.createElement('div');
  e.className = 'sipario';
  e.style.setProperty('--cop', Tinte.copertina(G[g].c));
  e.style.setProperty('--bordo', Tinte.bordo(G[g].c));
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `<i class="faro"></i><i class="ombra"></i>${figura(g).replace('lazy', 'eager')}<b>${esc(G[g].n)}</b>`;
  document.body.append(e);
  const [faro, ombra, f, b] = e.children,
    su = (x, da, o) => x.animate(da, { fill: 'both', easing: MOLLA, ...o });
  e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
  su(faro, [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0.55, offset: 0.5 }, { opacity: 1 }], {
    duration: 320,
    delay: 90,
    easing: 'linear',
  });
  // cade, si schiaccia appena, si ferma
  su(
    f,
    [
      { transform: 'translateY(-90vh) rotate(-9deg)', easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
      { transform: 'translateY(0) scale(1.05, 0.93)', offset: 0.5, easing: 'ease-out' },
      { transform: 'translateY(-3.2vh) scale(0.99, 1.02)', offset: 0.72, easing: 'ease-in' },
      { transform: 'none' },
    ],
    { duration: 640, delay: 120 },
  );
  su(
    ombra,
    [
      { opacity: 0, transform: 'scale(0.5)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 320, delay: 120, easing: 'ease-in' },
  );
  su(
    b,
    [
      { opacity: 0, transform: 'translateY(3rem) scale(1.25)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 300, delay: 430 },
  );
  beep(150, 0.16, 'triangle', 0.3, 0.42);
  su(f, [{ transform: 'none' }, { transform: 'scale(1.5)' }], {
    duration: 300,
    delay: 1250,
    easing: 'ease-in',
    fill: 'forwards',
  });
  e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, delay: 1270, fill: 'forwards', easing: 'ease-in' }).onfinish =
    () => e.remove();
};
