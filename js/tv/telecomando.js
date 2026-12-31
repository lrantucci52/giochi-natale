/* IL TELECOMANDO CON LE FRECCE. Le TV hanno due modi: un puntatore che si sposta con le frecce (puntatore.js), oppure le frecce arrivano
   alla pagina e tocca a lei spostarsi. Qui si salta al tasto più vicino in quella direzione, con un contorno che si vede da lontano;
   OK lo preme, e dove non ci sono altri tasti la pagina scorre. Vale anche per la tastiera di un computer.
   Certe TV muovono il puntatore e insieme mandano anche i tasti: lì comanda il puntatore, se no ogni tocco varrebbe due volte. */
const Frecce = {
  su: false, // si sta usando le frecce: il contorno è in vista e dopo ogni schermata il fuoco torna sul tasto principale
  cursore: false,
  da: 0, // l'ultima freccia
  vuote: 0,
  daSolo: null,
  auto: 0, // quando il fuoco si è messo da solo su un tasto: un OK partito un attimo prima non era per quello
  PASSI: {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    37: [-1, 0],
    38: [0, -1],
    39: [1, 0],
    40: [0, 1],
  },
  TASTI: 'button,a[href],input,select,summary,[data-a]',
  // dove ci si muove: la finestra aperta sopra le altre, se no tutta la pagina
  box() {
    const d = [...document.querySelectorAll('dialog[open]')].pop();
    return d || ['shot', 'inpausa', 'side'].map(k => document.getElementById(k)).find(e => e && !e.hidden) || document.body;
  },
  vede(e) {
    const q = e.getBoundingClientRect();
    return q.width > 0 && q.height > 0 && !e.disabled && getComputedStyle(e).visibility === 'visible' && !e.closest('[hidden]');
  },
  // sul tavolo della Roulette le puntate tra un numero e l'altro restano per il puntatore: con le frecce si raddoppierebbero i passi
  tutti: box => [...box.querySelectorAll(Frecce.TASTI)].filter(e => Frecce.vede(e) && !(Frecce.su && e.matches('.roriga'))),
  // da dove si parte: il tasto rosso, se no il primo del gioco
  primo(box) {
    const L = Frecce.tutti(box),
      dentro = box === document.body ? L.filter(e => app.contains(e)) : L;
    return dentro.find(e => e.matches('.pri') && !e.matches('.hold')) || dentro.find(e => e.tagName !== 'INPUT') || L[0];
  },
  // il più vicino in quella direzione; a pari distanza vince chi è allineato. Di lato non si salta su un'altra fila
  verso(a, [dx, dy], L) {
    const p = a.getBoundingClientRect(),
      r = Math.sqrt(p.width * p.height);
    let meglio = null,
      min = Infinity;
    for (const e of L) {
      if (e === a || a.contains(e) || e.contains(a)) continue;
      const q = e.getBoundingClientRect(),
        // quanto è avanti, da bordo a bordo, e quanto è fuori fila
        [avanti, centro, fuori, storto] = dx
          ? [
              dx > 0 ? q.left - p.right : p.left - q.right,
              dx * (q.left + q.right - p.left - p.right),
              Math.max(0, q.top - p.bottom, p.top - q.bottom),
              Math.abs(q.top + q.bottom - p.top - p.bottom),
            ]
          : [
              dy > 0 ? q.top - p.bottom : p.top - q.bottom,
              dy * (q.top + q.bottom - p.top - p.bottom),
              Math.max(0, q.left - p.right, p.left - q.right),
              Math.abs(q.left + q.right - p.left - p.right),
            ];
      if (centro <= 1 || avanti < -r * 0.3 || (dx && fuori > Math.max(0, avanti))) continue;
      const v = Math.max(0, avanti) + fuori * (dx ? 3 : 1.4) + storto * 0.12;
      if (v < min) [min, meglio] = [v, e];
    }
    return meglio;
  },
  metti(e) {
    if (e.tabIndex < 0) e.setAttribute('tabindex', '-1'); // un disegno che si tocca, non un vero pulsante
    e.focus({ preventScroll: true });
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  },
  accendi(si) {
    if (si === Frecce.su) return;
    Frecce.su = si;
    document.documentElement.classList.toggle('frecce', si);
  },
  // dopo ogni disegno: chi usa le frecce non resta mai senza un tasto scelto
  dopo() {
    if (!Frecce.su || (OCCHIO && !document.hasFocus())) return; // nella prova le frecce possono essere sul telefono accanto
    const box = Frecce.box(),
      a = document.activeElement;
    if (a && a !== document.body && a !== app && box.contains(a)) return;
    Frecce.scegli(Frecce.primo(box));
  },
  // un tasto scelto da noi, non da chi preme
  scegli(e) {
    if (!e) return;
    Frecce.metti(e);
    Frecce.auto = Date.now();
    Frecce.daSolo = e;
  },
  muovi(passo) {
    const box = Frecce.box(),
      L = Frecce.tutti(box);
    let a = document.activeElement;
    if (!Frecce.su || !L.includes(a)) {
      if (!L.includes(a)) a = Frecce.primo(box);
      Frecce.accendi(true);
      if (a) Frecce.metti(a);
      // la prima freccia fa solo vedere dove si è; in una finestra da leggere scorre già
      if (box.tagName !== 'DIALOG' && a) return;
    }
    const s = Scorri.cosa(box),
      q0 = s.getBoundingClientRect(),
      // quello che sta fuori dal riquadro che scorre non è «sotto» gli altri tasti: prima si scorre
      nascosto = e => {
        const q = e.getBoundingClientRect();
        return (
          s !== document.scrollingElement &&
          s !== box &&
          s.contains(e) &&
          !s.contains(a) &&
          (q.top > q0.bottom || q.bottom < q0.top)
        );
      },
      e =
        a &&
        Frecce.verso(
          a,
          passo,
          L.filter(x => !nascosto(x)),
        );
    // un testo da leggere scorre prima di passare oltre; un tasto lontano non si raggiunge saltando quello che c'è in mezzo
    if (passo[1] && Scorri.puo(s, passo[1])) {
      const q = e && e.getBoundingClientRect(),
        lontano = q && (passo[1] > 0 ? q.top - innerHeight : -q.bottom) > innerHeight * 0.3;
      if (!e || lontano || (!s.contains(e) && !s.contains(a))) return Scorri.di(s, passo[1]);
    }
    if (e) Frecce.metti(e);
    else if (OCCHIO) top.Passa?.(passo); // il telefono della prova è lì accanto
  },
};
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const passo = Frecce.PASSI[e.key] || Frecce.PASSI[e.keyCode],
    t = e.target;
  if (!passo) {
    if (e.key === 'Tab') document.documentElement.classList.remove('punta'); // chi passa alla tastiera rivede il contorno
    if (e.key !== 'Enter' && e.keyCode !== 13) return;
    if (t.tagName === 'INPUT') return;
    if (Frecce.cursore || (t === Frecce.daSolo && Date.now() - Frecce.auto < 400)) e.preventDefault();
    else if (t.dataset?.a && !/^(BUTTON|A)$/.test(t.tagName)) t.click();
    else if (Frecce.su && (t === document.body || t === app)) Frecce.dopo();
    return;
  }
  Frecce.da = Date.now();
  // il puntatore si è spostato insieme alle frecce: se smette, è la TV che ha cambiato modo
  if (Frecce.cursore) {
    if (++Frecce.vuote < 4) return;
    Frecce.cursore = false;
  }
  if (t.tagName === 'INPUT' && passo[0]) {
    if (t.type === 'range') return;
    // dentro un nome le frecce spostano il cursore; arrivati in fondo si esce
    if (
      t.type === 'text' &&
      t.value &&
      !(t.selectionStart === t.selectionEnd && t.selectionEnd === (passo[0] > 0 ? t.value.length : 0))
    )
      return;
  }
  e.preventDefault();
  Frecce.muovi(passo);
});

/* «INDIETRO» SUL TELECOMANDO. Il browser tornerebbe alla pagina di prima e la serata sparirebbe dallo schermo. La prima volta invece
   chiude quello che è aperto, o dice come si esce; la seconda, senza aver toccato altro, lascia il sito come in ogni pagina. */
const Indietro = {
  pronto: !!history.state?.giochi,
  prepara() {
    if (Indietro.pronto || fermo) return;
    Indietro.pronto = true;
    history.pushState({ giochi: 1 }, '');
  },
  fai() {
    const d = [...document.querySelectorAll('dialog[open]')].pop();
    if (d) return d.close();
    if (shotOn || inPausa()) return;
    if (side) {
      if (side === 'impo' && impoP) ACT.impoP(IMPO_IN.includes(impoP) ? 'altro' : '');
      else ACT.side();
      return render({ a: 'side' });
    }
    if (S.view === 'game' && S.R?.s !== 'prima') return say('Per uscire dal gioco scegliete «Esci»');
    if (S.view !== 'home' && S.view !== 'entra') {
      ACT.go('home');
      return render({ a: 'go' });
    }
    say('Ancora «Indietro» per uscire dal sito');
  },
};
for (const x of ['click', 'keydown']) addEventListener(x, Indietro.prepara);
addEventListener('popstate', () => {
  if (!Indietro.pronto) return;
  Indietro.pronto = false;
  if (!fermo) Indietro.fai();
});
