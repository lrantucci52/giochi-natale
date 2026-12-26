// Coriandoli per chi vince: pochi secondi, sopra a tutto, senza disturbare i clic.
const festa = () => {
  if (calm) return;
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    W = (c.width = innerWidth),
    H = (c.height = innerHeight),
    u = W / 1920,
    COLORI_F = ['#ff453a', '#30d158', '#ffd60a', '#0a84ff', '#bf5af2', '#ffffff'];
  c.className = 'festa';
  document.body.append(c);
  const P0 = Array.from({ length: 170 }, (_, i) => ({
    x: i % 2 ? 0 : W,
    y: H * 0.75,
    vx: (i % 2 ? 1 : -1) * (6 + Math.random() * 20) * u,
    vy: -(14 + Math.random() * 20) * u,
    a: Math.random() * 6,
    va: (Math.random() - 0.5) * 0.35,
    l: (9 + Math.random() * 10) * u,
    c: COLORI_F[i % COLORI_F.length],
  }));
  let prima = performance.now(),
    da = 0;
  const passo = ora => {
    const d = Math.min(3, (ora - prima) / 16.7);
    prima = ora;
    da += d;
    x.clearRect(0, 0, W, H);
    x.globalAlpha = Math.min(1, Math.max(0, (230 - da) / 50));
    for (const p of P0) {
      p.vx *= 0.985 ** d;
      p.vy = Math.min(5 * u, p.vy + 0.55 * u * d);
      p.x += p.vx * d;
      p.y += p.vy * d;
      p.a += p.va * d;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.a);
      x.scale(1, Math.cos(p.a * 2));
      x.fillStyle = p.c;
      x.fillRect(-p.l / 2, -p.l / 3, p.l, p.l * 0.66);
      x.restore();
    }
    if (da < 230) requestAnimationFrame(passo);
    else c.remove();
  };
  requestAnimationFrame(passo);
};
// Gli errori della squadra, grandi in mezzo alla TV per un attimo: n croci rosse, sopra a tutto, senza fermare niente
const croci = n => {
  $('.croci')?.remove();
  const e = document.createElement('div');
  e.className = 'croci';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `<i>${ico('x')}</i>`.repeat(n);
  document.body.append(e);
  setTimeout(() => e.remove(), calm ? 1700 : 1150);
};
const vittoria = () => {
  jingle();
  festa();
};
