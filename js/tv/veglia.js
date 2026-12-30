/* LA TV RESTA ACCESA. Si gioca dai telefoni e il telecomando non lo tocca nessuno: dopo qualche minuto molte TV farebbero partire il
   salvaschermo. Dove si può lo si chiede al browser; quelli delle TV spesso non lo sanno fare, e lì aiuta un video che gira, muto e
   invisibile. Dove non basta nemmeno quello si toglie dalle impostazioni della TV: lo dice «Collegamento». */
const Veglia = {
  chiave: null,
  film: null,
  TV: Leggera.TV.test(navigator.userAgent),
  async tieni() {
    if (document.hidden || fermo || SOLO) return;
    Veglia.gira();
    if (Veglia.chiave && !Veglia.chiave.released) return;
    try {
      Veglia.chiave = await navigator.wakeLock?.request('screen');
    } catch {}
  },
  gira() {
    if (!Veglia.TV) return;
    if (!Veglia.film) {
      const v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, src: 'video/veglia.mp4' });
      v.setAttribute('muted', '');
      v.setAttribute('aria-hidden', 'true');
      v.tabIndex = -1;
      v.className = 'veglia';
      document.body.append((Veglia.film = v));
    }
    if (Veglia.film.paused) Veglia.film.play()?.catch?.(() => {}); // senza un tocco può dire di no: ci si riprova
  },
};
for (const x of ['pointerdown', 'keydown']) addEventListener(x, Veglia.tieni);
document.addEventListener('visibilitychange', Veglia.tieni);
setInterval(Veglia.tieni, 60000);
setTimeout(Veglia.tieni, 5000); // prima la pagina e i telefoni
