// La pista della corsa dei cavalli: una ripresa di lato che corre col gruppo, e la telecronaca. Le regole stanno in js/giochi/cavalli.js.
// I disegni (cavalli/*.svg) li fa tests/disegni.js: ogni cavallo è un foglio con dieci figure in fila, otto della falcata, fermo e vincitore.
// Pista.box resta sempre lo stesso anche se la pagina si ridisegna. A ogni fotogramma si spostano solo dei fogli già disegnati: gira liscia anche su una TV lenta.
const PISTA_L = 190, // quanto è lunga
  PISTA_T = 19, // in quanti secondi la fa il vincitore
  CAV_MUSO = 1.5, // quanto il muso sta davanti al centro del cavallo
  CAV_METRO = 96 / 280, // un metro, in altezze del foglio di un cavallo
  CAV_FALCATA = 3.5; // quanti metri fa una falcata: gli zoccoli non scivolano
/* IL COPIONE: l’arrivo è già deciso, qui si inventa come ci si arriva. Per ogni cavallo t il tempo al traguardo e d quanto sta
   avanti o indietro rispetto a un passo regolare, in sette punti della corsa, f in quanto si ferma. Chi vince quasi sempre rimonta da dietro. */
const pistaCopione = ord => {
  const r = [],
    a = (x, y) => x + Math.random() * (y - x),
    rimonta = Math.random() < 0.7,
    duello = 1 + rnd(Math.min(3, ord.length - 1)); // chi è davanti a poco dalla fine
  let t = PISTA_T;
  ord.forEach((k, posto) => {
    if (posto) t += posto === 1 ? a(0.04, 0.26) : a(0.07, 1.2 / ord.length);
    const d = [0, a(-1.2, 1.4), a(-3.4, 3.4), a(-4, 4), a(-3.4, 3.4), a(-1.6, 1), 0];
    if (!posto) [d[4], d[5]] = rimonta ? [a(-4.4, -2.2), a(-2, -0.8)] : [a(0.5, 2), a(0.2, 0.9)];
    else if (posto === duello) [d[4], d[5]] = [a(1.5, 3.4), a(1.2, 2)];
    r[k] = {
      t: +t.toFixed(3),
      d: d.map(x => +x.toFixed(2)),
      f: posto ? +a(0.75, 1.1).toFixed(2) : 1.7,
    };
  });
  return r;
};
const PUNTI_D = [0, 0.14, 0.32, 0.5, 0.7, 0.88, 1];
// a che punto è un cavallo dopo t secondi
const pistaDove = (x, t) => {
  if (t <= 0) return 0;
  const dentro = u => {
    // parte da fermo e in un attimo è al galoppo
    const passo = (u - (1 - Math.exp(-16 * u)) / 16) / (1 - (1 - Math.exp(-16)) / 16);
    let k = 0;
    while (k < 5 && u > PUNTI_D[k + 1]) k++;
    const h = PUNTI_D[k + 1] - PUNTI_D[k],
      q = (u - PUNTI_D[k]) / h,
      m = j => (j < 1 || j > 5 ? 0 : (x.d[j + 1] - x.d[j - 1]) / (PUNTI_D[j + 1] - PUNTI_D[j - 1])),
      [q2, q3] = [q * q, q * q * q];
    return (
      passo * PISTA_L +
      (2 * q3 - 3 * q2 + 1) * x.d[k] +
      (q3 - 2 * q2 + q) * h * m(k) +
      (3 * q2 - 2 * q3) * x.d[k + 1] +
      (q3 - q2) * h * m(k + 1)
    );
  };
  if (t < x.t) return dentro(t / x.t);
  // dopo il traguardo rallenta fino a fermarsi: chi ha vinto più avanti degli altri, da solo
  return PISTA_L + ((PISTA_L * 1.05) / x.t) * x.f * (1 - Math.exp(-(t - x.t) / x.f));
};
const Pista = {
  box: null,
  per: null, // di quale partita è la pista montata
  t: 0, // secondi dal via; sotto zero si aspetta la partenza
  ora: 0,
  chiesto: 0,
  via: false, // la corsa è partita o sta per partire
  posti: '',
  monta(R) {
    const posto = $('#cavCampo');
    if (!posto) return;
    if (!Pista.box) {
      Pista.box = document.createElement('div');
      Pista.box.className = 'cavpista';
      Pista.box.setAttribute('aria-hidden', 'true');
      new ResizeObserver(() => Pista.misura()).observe(Pista.box);
    }
    if (Pista.box.parentNode !== posto) posto.append(Pista.box);
    if (Pista.per !== R.id) {
      Object.assign(Pista, {
        per: R.id,
        t: R.s === 'arrivo' ? 99 : 0,
        via: false,
        c: null,
        posti: '',
        detto: {},
        lento: 1,
      });
      Pista.crea(R);
    }
    // la pagina si è ridisegnata a metà corsa: la telecronaca riprende da dov'era
    if (R.s === 'corsa' && Pista.detto.x) $('#cronaca').textContent = Pista.detto.x;
    // anche dopo aver ricaricato la pagina: si riparte dal via, l'arrivo è già scritto
    if (R.s === 'corsa' && !Pista.via) Object.assign(Pista, { via: true, t: -3.2, detto: {} });
    if (Pista.fila !== (R.s === 'punta')) Pista.misura();
    if (R.s === 'arrivo') Pista.trionfo(R);
    Pista.muovi();
  },
  // i fogli, dal più lontano al più vicino, e i cavalli: il primo è quello in fondo
  crea(R) {
    Pista.box.innerHTML = `<div class="cavcielo"></div>${['citta', 'tribuna', 'cartelli', 'terra'].map(x => `<div class="cavstrato ${x}"><i></i></div>`).join('')}<div class="cavriga"></div><div class="cavriga fine"><b>Arrivo</b></div>${R.c
      .map(
        (_, k) =>
          `<div class="cavcorre" style="--i:${k}"><i class="cavpolvere"></i><div class="cavfoglio"><img src="cavalli/${k}.svg" alt=""></div><span class="corsia">${cavNum(k)}</span></div>`,
      )
      .join('')}`;
    // quanto si sposta ogni foglio quando la ripresa va avanti: quelli lontani meno
    Pista.fogli = [...Pista.box.querySelectorAll('.cavstrato')].map((e, i) => ({
      e: e.firstChild,
      v: [0.06, 0.4, 1, 1][i],
    }));
    Pista.righe = [...Pista.box.querySelectorAll('.cavriga')];
    Pista.corpi = [...Pista.box.querySelectorAll('.cavcorre')].map((e, k) => ({
      e,
      f: k * 0.37,
      q: -1,
      img: e.querySelector('img'),
    }));
    Pista.misura();
  },
  // h quanto è alto il foglio di un cavallo, m un metro in punti dello schermo
  misura() {
    const { box, corpi } = Pista,
      w = box.clientWidth,
      a = box.clientHeight,
      n = corpi?.length;
    if (!w || !n) return;
    // finché si punta stanno in fila, ognuno sopra la sua scheda; poi uno per corsia
    const fila = (Pista.fila = S.R?.s === 'punta'),
      terra = a * 0.56, // quanto è alta la pista
      h = fila ? Math.min(a * 0.88, (w / n) * 0.84) : Math.min(a * 0.6, (terra / n) * 3),
      passo = (terra - h * 0.36) / n;
    Object.assign(Pista, { w, h, m: h * CAV_METRO });
    box.classList.toggle('infila', fila);
    box.style.setProperty('--h', `${h}px`);
    box.style.setProperty('--a', `${a}px`);
    corpi.forEach((x, k) => (x.e.style.bottom = `${(fila ? 0 : (n - 1 - k) * passo) + a * 0.012}px`));
    for (const f of Pista.fogli) f.largo = parseFloat(getComputedStyle(f.e).backgroundSize) || w; // quanto è largo un foglio, poi si ripete
    Pista.disegna(S.R, 0);
  },
  muovi() {
    Pista.chiesto ||= requestAnimationFrame(Pista.passo);
  },
  // la telecronaca sta nel titolo, sopra la pista
  dici(t) {
    const e = $('#cronaca');
    if (!e || e.textContent === t) return;
    e.textContent = t;
    e.animate?.(
      [
        { opacity: 0, transform: 'translateY(0.6rem)' },
        { opacity: 1, transform: 'none' },
      ],
      220,
    );
  },
  dove: (R, k) => (R.via ? pistaDove(R.via[k], Pista.t) : 0),
  passo(ora) {
    Pista.chiesto = 0;
    const R = S.R;
    if (S.view !== 'game' || R?.g !== 'cavalli' || R.id !== Pista.per || !Pista.box.isConnected) return;
    // il tempo della corsa è quello vero anche se il computer disegna piano
    const vero = Math.min(0.5, (ora - Pista.ora) / 1000 || 0.016),
      ferma = side || shotOn || $('#regole').open; // un pannello copre la corsa: la si aspetta
    Pista.ora = ora;
    if (Pista.via && !ferma) {
      const [k] = R.ord,
        manca = PISTA_L - (Pista.t > 0 ? pistaDove(R.via[k], Pista.t) : 0),
        secondo = R.via[R.ord[1]].t - R.via[k].t,
        // testa a testa: gli ultimi metri al rallentatore
        meta = secondo < 0.2 && manca < 3 && Pista.t < R.via[k].t + 0.12 ? 0.3 : 1;
      Pista.lento += (meta - Pista.lento) * Math.min(1, vero * 9);
      const prima = Pista.t;
      Pista.t += vero * Pista.lento;
      Pista.racconta(R, prima);
    }
    const X = R.c.map((_, k) => Pista.dove(R, k));
    Pista.disegna(R, vero);
    if (R.s === 'corsa') {
      Pista.classifica(R, X);
      Viva.manda('corsa', {
        x: X.map(x => Math.round((Math.min(x, PISTA_L) / PISTA_L) * 1000) / 10),
        t: $('#cronaca')?.textContent || '',
      });
      const e = $('#strada');
      if (e) e.style.transform = `scaleX(${Math.min(1, Math.max(...X) / PISTA_L)})`;
    }
    if (R.s === 'corsa' && Pista.t > R.via[R.ord[0]].t + 1.9) {
      cavArrivo(R);
      render({});
    }
    if (ferma) return void setTimeout(Pista.muovi, 300);
    if (Pista.via && Pista.t < PISTA_T + 9) Pista.muovi();
  },
  // il posto di ognuno, scritto sulle schede mentre corrono
  classifica(R, X) {
    if (Pista.t < 0.9) return;
    const L = X.map((x, k) => [x >= PISTA_L ? 1e4 - R.ord.indexOf(k) : x, k])
        .sort((a, b) => b[0] - a[0])
        .map(x => x[1]),
      js = L.join();
    if (js === Pista.posti || (Pista.ora - (Pista.quando || 0) < 220 && Pista.t < PISTA_T - 0.5)) return;
    Pista.posti = js;
    Pista.quando = Pista.ora;
    L.forEach((k, i) => {
      const e = $(`#app [data-posto="${k}"]`);
      if (!e) return;
      e.textContent = i + 1 + 'º';
      e.closest('.cavallo').classList.toggle('primo', !i);
    });
  },
  // telecronaca e suoni
  racconta(R, prima) {
    const t = Pista.t,
      passa = x => prima < x && t >= x,
      D = Pista.detto,
      nome = k => cavNome(R, k),
      dici = x => {
        D.t = t;
        D.x = x;
        Pista.dici(x);
      };
    for (const [x, y] of [
      [-3, '3'],
      [-2, '2'],
      [-1, '1'],
    ])
      if (passa(x)) {
        dici(y);
        beep(440, 0.14, 'sine', 0.4);
      }
    if (passa(0)) {
      dici('Via!');
      beep(880, 0.5, 'sine', 0.5);
    }
    if (t <= 0) return;
    const X = R.via.map((x, k) => [pistaDove(x, t), k]).sort((a, b) => b[0] - a[0]),
      [[x1, a], [x2, b]] = X,
      z = X.at(-1)[1],
      fine = R.via[R.ord[0]].t,
      ogni = (ms, f) => {
        if (t - (D.zoc || 0) > ms) {
          D.zoc = t;
          f();
        }
      };
    // gli zoccoli: tre colpi e una pausa, sempre più fitti
    if (t < fine + 0.6)
      ogni(0.42, () =>
        [0, 0.09, 0.18].forEach((q, i) => beep(92 + i * 12 + Math.random() * 14, 0.05, 'triangle', 0.1 + (t / fine) * 0.2, q)),
      );
    if (passa(fine)) {
      dici(R.via[R.ord[1]].t - fine < 0.2 ? `Per un soffio: ${nome(R.ord[0])}!` : `${nome(R.ord[0])}!`);
      rullo(0.1);
      jingle();
    }
    // sul rettilineo il titolo segue chi è davanti in quel momento, senza aspettare
    if (t >= fine || t - (D.t || 0) < (D.ult && a !== D.a ? 0.7 : 1.9)) return;
    if (t < 3.4) return void (t > 2 && !D.via && ((D.via = 1), (D.a = a), dici(`${nome(a)} parte forte`)));
    if (t > fine - 4.2) {
      if (!D.ult) {
        D.ult = 1;
        D.a = a;
        dici(x1 - x2 < 1.6 ? `Rettilineo: ${nome(a)} e ${nome(b)}` : `Ultimo rettilineo: ${nome(a)} davanti`);
      } else if (a !== D.a && fine - t > 0.5) {
        D.a = a;
        dici(`Ora è davanti ${nome(a)}!`);
      }
      return;
    }
    if (a !== D.a) {
      D.a = a;
      return dici(['passa in testa', 'si prende il comando', 'ora è davanti a tutti'].map(x => `${nome(a)} ${x}`)[rnd(3)]);
    }
    if (!D.z && t > fine * 0.45) {
      D.z = 1;
      return dici(`${nome(z)} si gode il panorama`);
    }
    if (t - D.t > 3.2) dici(x1 - x2 < 0.7 ? `${nome(a)} e ${nome(b)} testa a testa` : `Sempre ${nome(a)}, ma dietro spingono`);
  },
  // la ripresa: c è il metro che sta sul bordo sinistro
  disegna(R, dt) {
    if (!Pista.m || R?.g !== 'cavalli' || R.id !== Pista.per) return;
    const { t, m, w } = Pista,
      X = R.c.map((_, k) => Pista.dove(R, k)),
      vede = w / m,
      // al via si sta sulle gabbie, poi chi è davanti corre a due terzi dello schermo
      segue = Math.max(...X) + CAV_MUSO - vede * tra(0.2, 0.7, morbida(t, 0.3, 4)),
      ferma = PISTA_L + CAV_MUSO - vede * 0.74, // sul traguardo la ripresa si ferma piano, e la riga resta in vista
      meta = ferma - segue > 60 ? segue : ferma - 2 * Math.log(1 + Math.exp((ferma - segue) / 2));
    Pista.c = Pista.c == null || !dt ? meta : Pista.c + (meta - Pista.c) * (1 - Math.exp(-dt * 12));
    const c = Pista.c;
    for (const f of Pista.fogli)
      f.e.style.transform = `translateX(${(-(((c * m * f.v) % f.largo) + f.largo) % f.largo).toFixed(1)}px)`;
    [CAV_MUSO, PISTA_L + CAV_MUSO].forEach(
      (x, i) => (Pista.righe[i].style.transform = `translateX(${((x - c) * m).toFixed(1)}px)`),
    );
    Pista.corpi.forEach((io, k) => {
      const x = X[k],
        da = io.x ?? x,
        corre = x - da > 0.004;
      io.x = x;
      if (corre) io.f += (x - da) / CAV_FALCATA;
      io.e.style.transform = `translateX(${(Pista.fila ? ((k + 0.5) / X.length) * w : (x - c) * m).toFixed(1)}px)`;
      const q = corre || (!dt && t > 0) ? Math.floor((io.f % 1) * 8) : 8;
      if (q !== io.q) {
        io.q = q;
        io.img.style.transform = `translateX(${-q * 10}%)`;
        io.e.classList.toggle('corre', q < 8);
      }
    });
  },
  // chi ha vinto, da solo in mezzo alla pista
  trionfo(R) {
    if (Pista.box.querySelector('.cavvince')) return;
    const e = document.createElement('div');
    e.className = 'cavvince';
    e.innerHTML = `<i class="cavraggi"></i><div class="cavfoglio"><img src="cavalli/${R.ord[0]}.svg" alt="" style="transform:translateX(-90%)"></div>`;
    Pista.box.append(e);
  },
};
