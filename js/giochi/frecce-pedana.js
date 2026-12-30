// Freccette sulla TV: il bersaglio, il mirino, il volo e le freccette piantate. Una scena sola per tutta la partita, che passa da un ridisegno all'altro.
// Il bersaglio si dipinge una volta; sopra c'è una tela trasparente per freccette e ombre, che si ridisegna solo mentre qualcosa si muove.
// Chi guarda sta un po' a sinistra e più in basso del centro: così di ogni freccetta si vede tutto il corpo, e la punta non è mai coperta.
const Pedana = {
  e: null,
  lato: 0,
  MM: 456, // quanti millimetri ci stanno nel bersaglio
  LARGA: 1.36, // la tela delle freccette è più grande: arrivano da fuori
  OCCHIO: [-250, -110, 1000],
  n: {}, // l'ultimo mirino di ogni telefono
  crea() {
    const e = (Pedana.e = document.createElement('div'));
    e.className = 'frepedana';
    e.innerHTML =
      '<i class="frealone"></i><canvas class="frebers"></canvas><div class="frearia"><canvas class="frevolo"></canvas></div><i class="freriga vert" hidden></i><i class="freriga oriz" hidden></i><i class="fremira"></i><p class="frecolpo" aria-live="polite"></p>';
    [Pedana.bers, Pedana.volo] = e.querySelectorAll('canvas');
    [Pedana.v, Pedana.o] = e.querySelectorAll('.freriga');
    Pedana.mirino = e.querySelector('.fremira');
    Pedana.colpo = e.querySelector('.frecolpo');
    e.setAttribute('role', 'img');
    new ResizeObserver(() => Pedana.misura()).observe(e);
    // il carattere dei numeri può arrivare dopo
    document.fonts?.load?.('600 25px Inter').then(
      () => ((Pedana.lato = 0), Pedana.misura()),
      () => {},
    );
  },
  misura() {
    const w = Pedana.e.clientWidth;
    if (!w || w === Pedana.lato) return;
    Pedana.lato = w;
    const px = Math.min(2, devicePixelRatio || 1);
    Bersaglio.dipingi(Pedana.bers, Math.round(w * px), Pedana.MM);
    Pedana.volo.width = Pedana.volo.height = Math.round(w * px * Pedana.LARGA);
    Pedana.disegna();
  },
  vista(x, y, z) {
    const [ox, oy, d] = Pedana.OCCHIO,
      s = d / (d - z);
    return [ox + (x - ox) * s, -(oy + (y - oy) * s), s];
  },
  // freccette piantate, quella in volo (t da 0 a 1) o che trema ancora (scossa)
  disegna(vola, scossa = 0) {
    const R = S.R,
      c = Pedana.volo.getContext('2d'),
      W = Pedana.volo.width;
    if (!W || R?.g !== 'frecce' || !R.fr) return;
    const s = W / Pedana.LARGA / Pedana.MM;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, W);
    c.setTransform(s, 0, 0, s, W / 2, W / 2);
    const L = R.fr.map((d, i) => {
        const ult = i === R.fr.length - 1;
        if (ult && vola != null) return Pedana.inVolo(d, vola);
        return Bersaglio.posizione(d.x, d.y, ult ? scossa : 0);
      }),
      ult = R.fr.at(-1),
      col_ = freLato(R) && col(freLato(R));
    if (ult?.n && vola == null && R.s !== 'tira') {
      const { r, i } = Bersaglio.dove(ult.x, ult.y);
      Bersaglio.accendi(c, { ...ult, r }, i);
    }
    for (const f of L) Bersaglio.ombra(c, f, Pedana.vista);
    // prima quelle più lontane da chi guarda: in alto a destra
    L.map((f, i) => [f, i === L.length - 1 && vola != null ? 1e6 : -f.punta[1] - f.punta[0] * 0.5])
      .sort((a, b) => a[1] - b[1])
      .forEach(([f]) => Bersaglio.freccia(c, { ...f, col: col_ }, Pedana.vista));
  },
  // dove sta a metà strada: parte da davanti a chi guarda, in basso, fa un piccolo arco e la coda segue la strada che fa
  inVolo(d, t) {
    const Z = 800,
      [ox, oy, D] = Pedana.OCCHIO,
      s = D / (D - Z),
      // il punto dello spazio che si vede in basso, un po' dalla parte dove va
      x0 = ox + (60 + d.x * 0.3 - ox) / s,
      y0 = oy + (-330 - oy) / s,
      fine = Bersaglio.posizione(d.x, d.y),
      qui = u => [x0 + (d.x - x0) * u, y0 + (d.y - y0) * u + 130 * u * (1 - u), Z * (1 - u)],
      p = qui(t),
      q = qui(t + 0.02),
      strada = Bersaglio.unita([p[0] - q[0], p[1] - q[1], p[2] - q[2]]),
      k = t ** 3; // alla fine prende la posa in cui resta
    return {
      punta: p,
      coda: Bersaglio.unita(strada.map((v, i) => v * (1 - k) + fine.coda[i] * k)),
      rulla: fine.rulla + (1 - t) * 2.4,
    };
  },
  tonfo(d) {
    if (!S.sound) return;
    beep(d.n ? 128 : 96, 0.12, 'triangle', 0.75);
    beep(66, 0.16, 'sine', 0.6);
    beep(2300, 0.018, 'square', 0.07);
    if (d.m === 3 || d.p === 50) beep(880, 0.22, 'triangle', 0.18, 0.09);
    else if (d.m === 2) beep(740, 0.2, 'triangle', 0.15, 0.09);
  },
  scrivi(d) {
    const e = Pedana.colpo;
    e.innerHTML = d ? `<b>${Bersaglio.nome(d)}</b>${d.n && d.m > 1 ? `<span>${d.p}</span>` : ''}` : '';
    // dalla parte libera: sopra se è arrivata in basso
    e.classList.toggle('su', !!d && d.y < 0);
    if (d && !calm)
      e.animate?.(
        [
          { transform: 'translateX(-50%) scale(.7)', opacity: 0 },
          { transform: 'translateX(-50%)', opacity: 1 },
        ],
        {
          duration: 200,
          easing: 'cubic-bezier(.2,1.5,.4,1)',
        },
      );
  },
  parte(R) {
    const d = R.fr.at(-1),
      { volo } = freTempi(),
      k = Pedana.k,
      t0 = performance.now();
    Pedana.aria = true;
    beep(420, 0.09, 'sine', 0.09);
    let piantata = false;
    const passo = ora => {
      if (Pedana.k !== k || S.R !== R) return void (Pedana.aria = false);
      const t = (ora - t0) / volo;
      if (t < 1) Pedana.disegna(Math.max(0, t));
      else {
        if (!piantata) {
          piantata = true;
          Pedana.tonfo(d);
          Pedana.scrivi(d);
        }
        const s = (t - 1) * volo;
        if (s > 420 || calm) {
          Pedana.aria = false;
          return Pedana.disegna();
        }
        Pedana.disegna(null, 0.17 * Math.exp(-s / 95) * Math.cos(s / 17));
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  },
  // un punto del bersaglio sulla pagina
  metti(e, x, y) {
    const s = Pedana.lato / Pedana.MM;
    e.style.transform = `translate(${x == null ? 0 : x * s}px,${y == null ? 0 : -y * s}px)`;
  },
  /* senza telefono: il mirino scorre da solo, prima di lato poi in altezza. Vale il posto dove si vede, anche se la TV va a scatti */
  FINO: 186,
  corri(R) {
    if (Pedana.gira) return;
    Pedana.t = 0;
    Pedana.prima = 0;
    const passo = ora => {
      const ok = Pedana.aMano() && S.R === R;
      if (!ok) {
        Pedana.gira = 0;
        Pedana.v.hidden = Pedana.o.hidden = true;
        Pedana.dove = null;
        return;
      }
      if (!inPausa()) Pedana.t += Math.min(120, ora - (Pedana.prima || ora));
      Pedana.prima = ora;
      if (Pedana.per !== R.mosse) {
        Pedana.per = R.mosse;
        Pedana.t = 0;
      }
      // avanti e indietro, sempre alla stessa velocità
      const u = (Pedana.t / Bersaglio.LIVELLI[R.liv].scorre) % 2,
        p = -Pedana.FINO + 2 * Pedana.FINO * (u < 1 ? u : 2 - u);
      Pedana.dove = p;
      Pedana.v.hidden = false;
      Pedana.metti(Pedana.v, R.fx ?? p, null);
      Pedana.v.classList.toggle('sta', R.fx != null);
      Pedana.o.hidden = R.fx == null;
      if (R.fx != null) Pedana.metti(Pedana.o, null, p);
      Pedana.gira = requestAnimationFrame(passo);
    };
    Pedana.gira = requestAnimationFrame(passo);
  },
  // si tira da qui: c'è il pulsante sulla pagina
  aMano: () => S.view === 'game' && S.R?.g === 'frecce' && S.R.s === 'tira' && !!$('#app [data-a=freF]'),
  fermo: () => (inPausa() ? null : Pedana.dove),
  /* il mirino mosso dal telefono, in diretta: { k, x, y } in decimi di millimetro */
  arriva(tid, m) {
    const R = S.view === 'game' && S.R,
      id = S.phones[tid]?.pid;
    if (!R || R.g !== 'frecce' || R.s !== 'tira' || R.ps[0] !== id || inPausa() || m.k !== `fr${R.id}.${R.mosse}`) return;
    if (!Number.isInteger(m.x) || !Number.isInteger(m.y) || Math.hypot(m.x, m.y) > 2300) return;
    const primo = Pedana.mirK !== `${R.id}.${R.ps[0]}`;
    Pedana.mirK = `${R.id}.${R.ps[0]}`;
    Pedana.vedi = true;
    if (primo || calm) {
      Pedana.ax.metti(m.x);
      Pedana.ay.metti(m.y);
    } else {
      Pedana.ax.va(m.x);
      Pedana.ay.va(m.y);
    }
    Pedana.mostra(R);
  },
  segui() {
    Pedana.metti(Pedana.mirino, Pedana.ax.x / 10, Pedana.ay.x / 10);
  },
  mostra(R) {
    Pedana.mirino.classList.toggle('su', R.s === 'tira' && !!Pedana.vedi && !Pedana.aMano());
  },
  // il numero grande scorre fino al punteggio nuovo
  conta(R) {
    const e = $('#app .frenum'),
      l = freLato(R),
      a = R.pt[l],
      k = `${R.id}.${l}`,
      da = Pedana.contaK === k ? Pedana.punti : a;
    Pedana.contaK = k;
    Pedana.punti = a;
    if (!e || calm || da === a) return;
    const t0 = performance.now(),
      passo = ora => {
        const t = Math.min(1, Math.max(0, (ora - t0) / 420));
        if (!e.isConnected || Pedana.punti !== a) return;
        e.textContent = Math.round(da + (a - da) * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(passo);
      };
    e.textContent = da;
    requestAnimationFrame(passo);
  },
  // la colonna a destra si stringe quanto basta: la pagina non deve scorrere, neanche su una TV bassa o in tanti
  adatta() {
    const e = $('#app .fredx');
    if (!e) return;
    e.style.cssText = '';
    const sotto = e.offsetTop > $('#frePosto').offsetTop + Pedana.lato * 0.9,
      px = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
      posto = innerHeight - Pedana.su - 2.8 * px - (sotto ? Pedana.lato + 1.4 * px : 0),
      // vale l'altezza più grande vista in questa partita: così tra un lancio e l'altro niente sale o scende
      k = `${S.R.id}.${S.R.s === 'leg'}.${innerWidth}.${innerHeight}`,
      h = (Pedana.alta = Math.max(Pedana.altaK === k ? Pedana.alta : 0, e.offsetHeight)),
      z = Math.max(0.55, Math.min(1, Math.max(posto, sotto ? 0 : Pedana.lato) / h));
    Pedana.altaK = k;
    if (z > 0.995) return void (e.style.minHeight = `${h}px`);
    e.style.cssText = `min-height:${h}px;transform:scale(${z.toFixed(3)});width:${(100 / z).toFixed(2)}%`;
    e.style.marginTop = e.style.marginBottom = `${(-(e.offsetHeight * (1 - z)) / 2).toFixed(1)}px`;
  },
  monta(R) {
    const posto = $('#frePosto');
    if (!posto) return;
    if (!Pedana.e) Pedana.crea();
    if (Pedana.e.parentNode !== posto) posto.append(Pedana.e);
    Pedana.su = Math.round($('#app').getBoundingClientRect().top + scrollY);
    posto.parentNode.style.setProperty('--su', `${Pedana.su}px`);
    Pedana.misura();
    const k = `${R.id}.${R.mosse}`,
      nuovo = Pedana.k !== k,
      prima = Pedana.k;
    Pedana.k = k;
    Pedana.e.setAttribute('aria-label', `Bersaglio. ${R.fr.map(Bersaglio.nome).join(', ') || 'Nessuna freccetta'}`);
    if (nuovo) {
      if (R.s === 'tira') {
        Pedana.scrivi(null);
        if (!R.fr.length) Pedana.vedi = false;
      }
      if (R.s === 'vola' && prima && Date.now() - R.quando < 1500) Pedana.parte(R);
      else {
        Pedana.aria = false;
        Pedana.disegna();
      }
    }
    Pedana.mostra(R);
    Pedana.adatta();
    Pedana.conta(R);
    if (Pedana.aMano()) Pedana.corri(R);
  },
};
addEventListener('resize', () => S.view === 'game' && S.R?.g === 'frecce' && Pedana.adatta());
Pedana.ax = Quadrante.insegui(() => Pedana.mirino && Pedana.segui());
Pedana.ay = Quadrante.insegui(() => Pedana.mirino && Pedana.segui());
