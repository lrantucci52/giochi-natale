// La Roulette russa, per la TV e per i telefoni: la rivoltella vista da dietro, con il tamburo che gira. Disegnata da noi, a tinte piatte col contorno.
// Uno stato: { k cambia a ogni passo, n colpi del tamburo, c colpi già provati (0 a vuoto, 1 partito), p proiettili messi,
// f 'mostra' si vedono i proiettili prima di girare | 'gira' | 'fermo' | 'tira' il cane si alza | 'clic' | 'bum' }.
// Dove sono i proiettili qui non si sa mai: si estrae solo quando si preme (js/giochi/russa.js).
class Revolver {
  static camera(x, y, r, come) {
    const c = (q, f, altro = '') => `<circle r="${(r * q).toFixed(1)}" fill="${f}" ${altro}/>`,
      bordo = `stroke="#1d1545" stroke-width="${(r * 0.22).toFixed(1)}"`,
      dentro = {
        chiuso: c(0.92, '#7d85ad', bordo) + c(0.24, '#1d1545'),
        vuoto:
          c(0.92, '#1d1545', bordo) +
          `<path d="M${-r * 0.5} ${r * 0.35}A${r * 0.62} ${r * 0.62} 0 0 0 ${r * 0.5} ${r * 0.35}" fill="none" stroke="#7d85ad" stroke-width="2.2" stroke-linecap="round"/>`,
        colpo: c(0.92, '#ffc51f', bordo) + c(0.36, '#fffaf0', bordo),
        bum: c(0.92, '#ff3d2e', bordo) + c(0.42, '#ffc51f'),
      }[come];
    return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">${dentro}</g>`;
  }
  static stella(punte, a, b) {
    return Array.from({ length: punte * 2 }, (_, i) => {
      const r = i % 2 ? b : a * (i % 4 ? 0.88 : 1),
        t = (i * Math.PI) / punte;
      return `${(Math.sin(t) * r * 1.3).toFixed(1)} ${(-Math.cos(t) * r * 0.86).toFixed(1)}`;
    }).join('L');
  }
  // ferma, con un proiettile in vista: per la guida (tests/guida.js)
  static figura() {
    const r = new Revolver();
    r.camere({ n: 6, c: [], p: 1, f: 'mostra' });
    return r.box.innerHTML;
  }
  constructor() {
    this.box = document.createElement('div');
    this.box.className = 'revolver';
    this.box.innerHTML = `<svg viewBox="-112 -136 224 276" aria-hidden="true"><g stroke="#1d1545" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<path d="M-36 62H36C35 84 43 104 49 121 52 131 45 136 36 136H-36C-45 136-52 131-49 121-43 104-35 84-36 62Z" fill="#c4622f"/><path d="M8 88C9 104 14 118 18 133H36C45 136 52 131 49 121 43 104 35 90 36 80Z" fill="#9c4520" stroke="none"/><path d="M-30 112Q0 122 30 112" fill="none" stroke-width="4"/><circle cy="100" r="6" fill="#ffc51f" stroke-width="4"/>
<path d="M-27-122Q-27-130-19-130H19Q27-130 27-122V-84C62-74 88-42 88 0 88 46 52 84 0 88-52 84-88 46-88 0-88-42-62-74-27-84Z" fill="#aeb5d6"/><path d="M27-84C62-74 88-42 88 0 88 46 52 84 0 88 40 70 68 40 66 0 66-34 48-62 27-72Z" fill="#7d85ad" stroke="none"/><path d="M-27-122Q-27-130-19-130H19Q27-130 27-122V-84C62-74 88-42 88 0 88 46 52 84 0 88-52 84-88 46-88 0-88-42-62-74-27-84Z" fill="none"/>
<circle r="80" fill="#1d1545" stroke="none"/><g class="rvtam" stroke="none"></g><circle r="12" fill="#ffc51f" stroke-width="4"/>
<g class="rvcane"><path d="M-12-124Q0-133 12-124L14-112Q9-106 8-98L9-72Q9-65 0-65-9-65-9-72L-8-98Q-9-106-14-112Z" fill="#ff6a58"/><path d="M-6-120H6M-6-112H6" stroke-width="3"/></g>
<g class="rvbum" opacity="0"><path d="M${Revolver.stella(13, 86, 56)}Z" fill="#ff3d2e"/><path d="M${Revolver.stella(13, 71, 47)}Z" fill="#ffc51f" stroke-width="4"/><text y="13" text-anchor="middle" font-size="37" font-family="Insegna,system-ui,sans-serif" fill="#fffaf0" stroke-width="8" paint-order="stroke">Bang!</text></g></g></svg>`;
    const q = c => this.box.querySelector(c);
    [this.tam, this.cane, this.scoppio] = [q('.rvtam'), q('.rvcane'), q('.rvbum')];
    this.a = 0;
  }
  camere({ n, c, p, f }) {
    const passo = (2 * Math.PI) / n,
      r = { 6: 17, 8: 15 }[n] || 12.5,
      fuori = Array.from({ length: n }, (_, i) => {
        const a = (i + 0.5) * passo;
        return `<circle cx="${(Math.sin(a) * 78).toFixed(1)}" cy="${(-Math.cos(a) * 78).toFixed(1)}" r="${n > 8 ? 7 : 10}" fill="#1d1545"/>`;
      }).join('');
    this.tam.innerHTML = `<circle r="75" fill="#d5daf0"/>${fuori}${Array.from({ length: n }, (_, i) =>
      Revolver.camera(
        Math.sin(i * passo) * 50,
        -Math.cos(i * passo) * 50,
        r,
        f === 'mostra' ? (i < p ? 'colpo' : 'vuoto') : c[i] === 1 ? 'bum' : c[i] === 0 ? 'vuoto' : 'chiuso',
      ),
    ).join('')}`;
  }
  // posto: dove sta nella pagina. Il pezzo è sempre lo stesso, così la pagina si può ridisegnare senza far ripartire i movimenti
  monta(posto, s, fermo) {
    if (this.box.parentNode !== posto) posto.append(this.box);
    if (this.k === s.k) return;
    const prima = this.f,
      va = (e, passi, o) => !fermo && this.k !== undefined && e.animate?.(passi, o);
    this.box.setAttribute('role', 'img');
    this.box.setAttribute('aria-label', `Tamburo da ${s.n}, ${s.c.length} già provati`);
    this.box.dataset.f = s.f;
    this.f = s.f;
    this.camere(s);
    const passo = 360 / s.n,
      su = s.f === 'clic' || s.f === 'bum' ? s.c.length - 1 : s.c.length,
      a = -passo * su,
      da = this.a,
      gira = x => `rotate(${x}deg)`;
    this.a = a;
    this.tam.style.transform = gira(a);
    if (s.f === 'gira')
      va(this.tam, [{ transform: gira(a + 1440) }, { transform: gira(a) }], {
        duration: 1600,
        easing: 'cubic-bezier(.15,.5,.2,1)',
      });
    else if (Math.abs(a - da) > 1 && s.f === 'fermo')
      va(this.tam, [{ transform: gira(a + passo) }, { transform: gira(a) }], {
        duration: 380,
        easing: 'cubic-bezier(.3,1.4,.5,1)',
      });
    const su2 = 'translateY(-9px) scale(1.07)',
      cane = s.f === 'tira' ? su2 : 'none';
    this.cane.style.transform = cane;
    if (s.f === 'tira') {
      va(this.cane, [{ transform: 'none' }, { transform: su2 }], { duration: 900, easing: 'ease-in-out' });
      va(
        this.box,
        Array.from({ length: 17 }, (_, i) => ({
          transform: `translate(${((i % 2 ? 1 : -1) * i) / 11}px,${((i % 3) - 1) * (i / 14)}px)`,
        })),
        { duration: 1500 },
      );
    } else if (prima === 'tira') va(this.cane, [{ transform: su2 }, { transform: 'none' }], { duration: 70 });
    if (s.f === 'clic')
      va(this.box, [{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'none' }], { duration: 200 });
    this.scoppio.setAttribute('opacity', s.f === 'bum' ? 1 : 0);
    if (s.f === 'bum') {
      va(
        this.scoppio,
        [
          { transform: 'translateY(-50px) scale(.1)' },
          { transform: 'scale(1.18) rotate(-5deg)', offset: 0.55 },
          { transform: 'none' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
      va(
        this.box,
        [0, -14, 12, -8, 5, 0].map(x => ({ transform: `translateX(${x}px) rotate(${x / 5}deg)` })),
        { duration: 480 },
      );
    }
    this.k = s.k;
  }
}
