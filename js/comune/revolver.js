// La Roulette russa, per la TV e per i telefoni: la rivoltella vista da dietro, con il tamburo che gira. Disegnata da noi, da giocattolo.
// Uno stato: { k cambia a ogni passo, n colpi del tamburo, c colpi già provati (0 a vuoto, 1 partito), p proiettili messi,
// f 'mostra' si vedono i proiettili prima di girare | 'gira' | 'fermo' | 'tira' il cane si alza | 'clic' | 'bum' }.
// Dove sono i proiettili qui non si sa mai: si estrae solo quando si preme (js/giochi/russa.js).
class Revolver {
  static camera(x, y, r, come) {
    const c = (q, f, altro = '') => `<circle r="${(r * q).toFixed(1)}" fill="${f}" ${altro}/>`,
      dentro = {
        chiuso: c(1, '#4b515c') + c(0.86, 'url(#rvC)') + c(0.24, '#2c3038'),
        vuoto:
          c(1, '#30343c') +
          c(0.84, '#08090b') +
          `<path d="M${-r * 0.6} ${r * 0.45}A${r * 0.75} ${r * 0.75} 0 0 0 ${r * 0.6} ${r * 0.45}" fill="none" stroke="#5d6470" stroke-width="1.4" stroke-linecap="round"/>`,
        colpo:
          c(1, '#30343c') +
          c(0.88, 'url(#rvO)') +
          c(0.62, 'none', 'stroke="#8d6118" stroke-width="1.2"') +
          c(0.3, '#f7dc97', 'stroke="#8d6118" stroke-width="1.2"'),
        bum: c(1, '#5a0d12') + c(0.86, '#ff453a') + c(0.42, '#ffe08a'),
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
  // ferma, con un proiettile in vista: per la figura del gioco (tests/figure.js)
  static figura() {
    const r = new Revolver();
    r.camere({ n: 6, c: [], p: 1, f: 'mostra' });
    return r.box.innerHTML;
  }
  constructor() {
    this.box = document.createElement('div');
    this.box.className = 'revolver';
    this.box.innerHTML = `<svg viewBox="-112 -132 224 268" aria-hidden="true"><defs>
<linearGradient id="rvA" x1="0" x2="1"><stop offset="0" stop-color="#3b4049"/><stop offset=".3" stop-color="#a9b0bb"/><stop offset=".52" stop-color="#737a86"/><stop offset="1" stop-color="#282b32"/></linearGradient>
<radialGradient id="rvT" cx=".36" cy=".26" r=".95"><stop offset="0" stop-color="#d9dee6"/><stop offset=".42" stop-color="#8b929e"/><stop offset="1" stop-color="#3a3f48"/></radialGradient>
<radialGradient id="rvC" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#b9c0cb"/><stop offset="1" stop-color="#5b626d"/></radialGradient>
<radialGradient id="rvO" cx=".36" cy=".28" r=".9"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#8d6118"/></radialGradient>
<linearGradient id="rvL" x1="0" x2="1"><stop offset="0" stop-color="#4a2413"/><stop offset=".35" stop-color="#a65c31"/><stop offset=".62" stop-color="#7d4022"/><stop offset="1" stop-color="#36190c"/></linearGradient></defs>
<path d="M-36 62H36C35 84 43 104 49 121 52 131 45 136 36 136H-36C-45 136-52 131-49 121-43 104-35 84-36 62Z" fill="url(#rvL)"/><path d="M-12 84V136M12 84V136" stroke="#0000002e" stroke-width="1.5"/><circle cy="104" r="5.5" fill="url(#rvO)"/><path d="M-3.4 106.5 3.4 101.5" stroke="#6b4710" stroke-width="1.6"/>
<path d="M-27-122Q-27-130-19-130H19Q27-130 27-122V-84C62-74 88-42 88 0 88 46 52 84 0 88-52 84-88 46-88 0-88-42-62-74-27-84Z" fill="url(#rvA)"/><path d="M-9-130H9V-116H-9Z" fill="#15171b"/>
<circle r="82" fill="#17191e"/><g class="rvtam"></g><circle r="12" fill="#30343c"/><circle r="8.5" fill="url(#rvC)"/>
<g class="rvcane"><path d="M-11-124Q0-133 11-124L13-112Q8-106 7-98L8-72Q8-66 0-66-8-66-8-72L-7-98Q-8-106-13-112Z" fill="url(#rvA)" stroke="#1b1e24" stroke-width="2"/><path d="M-8-121H8M-9-117H9M-9.5-113H9.5" stroke="#1b1e24" stroke-width="1.6"/></g>
<g class="rvbum" opacity="0"><path d="M${Revolver.stella(13, 84, 55)}Z" fill="#ff9f0a"/><path d="M${Revolver.stella(13, 71, 47)}Z" fill="#ffe08a"/><text y="13" text-anchor="middle" font-size="39" font-weight="900" font-style="italic" font-family="Inter,system-ui,sans-serif" letter-spacing="-1.5" fill="#b3121b">BANG!</text></g></svg>`;
    const q = c => this.box.querySelector(c);
    [this.tam, this.cane, this.scoppio] = [q('.rvtam'), q('.rvcane'), q('.rvbum')];
    this.a = 0;
  }
  camere({ n, c, p, f }) {
    const passo = (2 * Math.PI) / n,
      r = { 6: 17, 8: 15 }[n] || 12.5,
      fuori = Array.from({ length: n }, (_, i) => {
        const a = (i + 0.5) * passo;
        return `<circle cx="${(Math.sin(a) * 78).toFixed(1)}" cy="${(-Math.cos(a) * 78).toFixed(1)}" r="${n > 8 ? 7 : 10}" fill="#17191e"/>`;
      }).join('');
    this.tam.innerHTML = `<circle r="76" fill="url(#rvT)"/>${fuori}${Array.from({ length: n }, (_, i) =>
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
