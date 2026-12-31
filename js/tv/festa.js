// Coriandoli per chi vince: due scoppi dai lati e una pioggia di carta lucida, pochi secondi, sopra a tutto, senza disturbare i clic.
// Ogni pezzetto gira su se stesso e cambia luce: ha una faccia chiara e una scura.
const festa = () => {
  if (calm) return;
  $('canvas.festa')?.remove();
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    W = (c.width = Math.min(1920, innerWidth)),
    H = (c.height = Math.round((innerHeight * W) / innerWidth)),
    u = W / 1920,
    // chiaro, scuro
    CARTE = [
      ['#ffd45c', '#c98a12'],
      ['#ffe9a8', '#e0a92e'],
      ['#ff4b45', '#a3131a'],
      ['#ffffff', '#c9c4ba'],
      ['#35c76a', '#137a3a'],
      ['#3f9bff', '#1355b0'],
    ],
    a = (da, fino) => da + Math.random() * (fino - da);
  c.className = 'festa';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const P0 = Array.from({ length: 210 }, (_, i) => {
    const pioggia = i > 139,
      lato = i % 2 ? 1 : -1,
      k = a(0.65, 1.5); // vicino o lontano: più grande e più veloce
    return {
      x: pioggia ? a(0, W) : lato > 0 ? -10 : W + 10,
      y: pioggia ? a(-0.9, -0.05) * H : H * 0.82,
      vx: pioggia ? a(-1, 1) * u : lato * a(7, 27) * u * k,
      vy: pioggia ? a(1, 3) * u : -a(17, 35) * u,
      via: pioggia ? 25 : i < 70 ? 0 : 22, // il secondo scoppio arriva dopo
      a: a(0, 6),
      va: a(-0.12, 0.12),
      g: a(0, 6),
      vg: a(0.09, 0.24),
      l: a(13, 22) * u * k,
      h: (i % 5 ? 0.62 : 0.2) * k, // ogni tanto una strisciolina
      k,
      c: CARTE[i % CARTE.length],
    };
  });
  let prima = performance.now(),
    da = 0;
  const passo = ora => {
    const d = Math.min(3, (ora - prima) / 16.7);
    prima = ora;
    da += d;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, W, H);
    x.globalAlpha = Math.min(1, Math.max(0, (270 - da) / 50));
    for (const p of P0) {
      if (da < p.via) continue;
      p.vx *= 0.975 ** d;
      p.vy = Math.min(4.2 * u * p.k, p.vy * 0.985 ** d + 0.5 * u * d);
      p.g += p.vg * d;
      p.x += (p.vx + Math.sin(p.g * 0.6) * 1.1 * u) * d;
      p.y += p.vy * d;
      p.a += p.va * d;
      const giro = Math.cos(p.g),
        co = Math.cos(p.a),
        se = Math.sin(p.a);
      x.setTransform(co, se, -se * giro, co * giro, p.x, p.y);
      x.fillStyle = p.c[giro > 0 ? 0 : 1];
      x.fillRect(-p.l / 2, (-p.l * p.h) / 2, p.l, p.l * p.h);
    }
    if (da < 270 && c.isConnected) requestAnimationFrame(passo);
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
