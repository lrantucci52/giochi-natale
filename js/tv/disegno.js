// Disegno della pagina.
const segna = () => {
  const a = document.activeElement;
  if (!a || a === document.body) return null;
  return {
    id: a.id,
    a: a.dataset?.a,
    v: a.dataset?.v,
    box: a.closest('#side,#app,#top,#nav,#shot')?.id,
    val: a.tagName === 'INPUT' && a.type !== 'range' && a.scritto !== a.value ? a.value : null,
    c: a.type === 'text' ? [a.selectionStart, a.selectionEnd] : null,
  };
};
const ritrova = f => {
  if (!f) return;
  const box = document.getElementById(f.box) || document,
    e = f.id
      ? document.getElementById(f.id)
      : f.a && [...box.querySelectorAll('[data-a]')].find(b => b.dataset.a === f.a && b.dataset.v === f.v);
  if (!e || e === document.activeElement) return;
  if (
    f.val != null &&
    (['nome', 'chiN', 'sapI', 'nomI'].includes(f.id) || f.id?.startsWith('manI') || e.dataset.premio || e.dataset.voto)
  )
    e.value = f.val;
  e.focus({ preventScroll: true });
  if (f.c)
    try {
      e.setSelectionRange(...f.c);
    } catch {}
};
// novità dai telefoni: si raccolgono per un attimo e si disegna una volta sola, solo le parti cambiate.
// Non ruba il fuoco, non cancella quello che si scrive e aspetta che si finisca di premere un pulsante.
let inArrivo = 0,
  premendo = false;
const aggiorna = () => {
  inArrivo ||= setTimeout(() => {
    inArrivo = 0;
    if (hold.on) return Tel.tutti();
    if (premendo) {
      Tel.tutti(); // i telefoni non aspettano chi tiene premuto sulla TV
      return aggiorna();
    }
    render(undefined, true);
  }, 40);
};
const preme = on => (premendo = on);
addEventListener('pointerdown', () => preme(true), true);
for (const x of ['pointerup', 'pointercancel', 'blur']) addEventListener(x, () => setTimeout(preme, 0, false), true);
const metti = (e, html, leggero) => {
  html = conD(html);
  if (leggero && e.fatto === html) return;
  e.fatto = html;
  e.innerHTML = html;
};
// un numero che sale fino al suo valore, con il ticchettio
const sali = e => {
  if (!e || calm) return;
  const n = +e.dataset.conta,
    t0 = performance.now();
  let v = 0;
  const passo = ora => {
    if (!e.isConnected) return;
    const k = Math.max(0, Math.min(1, (ora - t0) / 1500)), // il primo fotogramma può essere di un attimo prima
      x = Math.round(n * (1 - (1 - k) ** 3));
    if (x !== v) {
      e.textContent = v = x;
      beep(300 + x * 6, 0.04, 'square', 0.06);
    }
    if (k < 1) requestAnimationFrame(passo);
    else good();
  };
  e.textContent = 0;
  requestAnimationFrame(passo);
};
let passata = '';
// se una schermata non si può disegnare si torna ai giochi: punti e persone non si perdono
const vista = () => {
  try {
    const h = VIEW[S.view]();
    return ['game', 'santa'].includes(S.view)
      ? `${nuoviView() || assentiView() || FuoriRete.view()}${S.view === 'santa' && S.prova && !occhiata() ? `<div class="assenti">${provaView()}</div>` : ''}${S.view === 'game' ? soloSuo(h) : h}`
      : (nuoviView() || FuoriRete.view()) + h; // chi vuole il posto di un altro aspetta un sì anche fuori dai giochi
  } catch (e) {
    console.error(e);
    S.view = 'home';
    S.R = null;
    say('Questa partita si è interrotta: i punti sono salvi, ricominciatela');
    return VIEW.home();
  }
};
// il colore della stanza: quello del gioco, o quello che comanda adesso (a Uno)
const tintaDi = R => (R.s !== 'prima' && G[R.g].tinta?.(R)) || G[R.g].c;
let disegna = false;
// togliere un campo in cui si sta scrivendo fa partire «change», che chiede un altro disegno: quello aspetta il suo turno
const render = (from, leggero) => {
  if (disegna) return aggiorna();
  disegna = true;
  try {
    ridisegna(from, leggero);
  } finally {
    disegna = false;
    // anche se qualcosa qui non si è potuto disegnare: la serata si salva e ogni telefono riceve la sua schermata
    if (!fermo) {
      save();
      Tel.tutti();
    }
  }
};
// mentre si vota le risposte possono essere lunghe: se la pagina è più alta della TV si stringe un passo alla volta
// (foto e nomi più piccoli, via le barre, nomi ancora più piccoli, solo le facce), così «Chiudi il voto» resta sempre in vista
const entraTutto = (R, leggero) => {
  if (S.view !== 'game' || !R || innerWidth < 1000) return;
  const alta = () => {
    Spazi.metti(); // sui browser vecchi: se no si misura una pagina più bassa di quella che si vedrà
    return document.scrollingElement.scrollHeight > innerHeight + 1;
  };
  while (R.b && !R.man && app.querySelector('.vota') && (R.b.st || 0) < 4 && alta()) {
    R.b.st = (R.b.st || 0) + 1;
    metti(app, vista(), leggero);
  }
  app.classList.toggle('fitto', alta()); // non basta: più piccole anche la frase e le risposte
};
const ridisegna = (from, leggero) => {
  if (fermo) return;
  capi();
  Comando.scegli();
  clearInterval(tick);
  const f = segna(),
    chiuso = $('#side').hidden;
  if ((S.view === 'game' && !S.R) || !VIEW[S.view]) S.view = 'home';
  if (S.view !== 'game') rientrano();
  if (S.prova && S.view !== 'game' && !(S.view === 'santa' && S.santa?.prova)) provaFine();
  if (!S.people.length && !S.visto && S.view === 'home') S.view = 'entra';
  let R = S.R;
  const ambiente = (S.view === 'game' && G[R.g].ambiente?.(R)) || ''; // colori di un momento: la notte e il rogo di Lupus
  document.documentElement.dataset.theme = S.tema;
  const tinta = S.view === 'game' ? tintaDi(R) : Tinte.CASA;
  document.documentElement.style.setProperty('--g', tinta);
  Tinte.vesti(tinta, S.tema === 'light');
  // la platea si toglie e si rimette dopo aver misurato la pagina: Platea.metti
  document.body.className = `${{ game: 'gioco partita', entra: 'gioco', home: 'inizio' }[S.view] || ''} ${ambiente}`;
  const nav = [
    ['home', 'Giochi', 'dices'],
    ['teams', 'Squadre', 'users'],
    ['santa', 'Secret Santa', 'gift'],
    ['score', 'Classifica', 'trophy'],
  ]
    .map(
      ([k, t, i]) =>
        `<button data-a="go" data-v="${k}" aria-label="${t}" ${S.view === k ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span></button>`,
    )
    .join('');
  const html = vista();
  metti(app, html, leggero);
  // stessa: { momento: come } nel gioco, per i momenti che continuano la schermata di prima e non devono riapparire da capo
  const fase = S.R && (G[S.R.g].stessa?.[S.R.s] ?? S.R.s),
    ora = [S.view, S.R?.id, fase, S.R?.i, S.R?.f, S.R?.q, S.santa?.k, S.santa?.st, S.cat].join();
  app.classList.toggle('nuova', ora !== passata); // si muove solo quando la schermata cambia davvero
  const conta = ora !== passata;
  passata = ora; // prima del resto: se la partita si interrompe, cambiano anche testata e barra
  metti($('#nav'), S.view === 'game' ? sottoView() : nav, leggero);
  R = S.R;
  metti($('#top'), topView(), leggero);
  msgPosto();
  metti($('#occhio'), occhioView(), leggero);
  if (!Platea.metti(R, leggero)) entraTutto(R, leggero);
  const ferma = pausaView();
  $('#inpausa').hidden = !ferma;
  metti($('#inpausa'), ferma, leggero);
  const sd = $('#side'),
    y = sd.scrollTop;
  sd.hidden = !side;
  sd.className = side && !chiuso ? 'fermo' : '';
  metti(sd, side ? sideView() : '', leggero);
  sd.scrollTop = y;
  const o = $('#shot'),
    q = shotOn;
  o.hidden = !q;
  o.className = q?.mis ? 'mis' : '';
  const shottino = q?.mis
    ? misView()
    : q
      ? `<div class="stage"><svg class="b" viewBox="-4 -10 128 134" aria-hidden="true"><path d="M20 12H100L90 108Q89 116 81 116H39Q31 116 30 108Z" fill="#dff4ff"/><path d="${q.pen ? 'M29 84Q60 90 91 84L89 98H31Z' : 'M23 36Q40 28 60 36T97 36L89 98H31Z'}" fill="#ff9a1f"/><path d="M32 22H44L51 90H40Z" fill="#fff" opacity=".75"/><path d="M20 12H100L90 108Q89 116 81 116H39Q31 116 30 108ZM31 98H89" fill="none" stroke="#1d1545" stroke-width="7" stroke-linejoin="round"/>${q.pen ? '' : '<path d="M8 22L2 14M112 22L118 14M60 4V-4" stroke="#1d1545" stroke-width="6" stroke-linecap="round"/>'}</svg><p class="mid">${q.t}</p>${q.ids.length > 1 ? `<div class="facce">${q.ids.map(av).join('')}</div>` : ''}<p class="big draw ${q.ids.length > 3 ? 'l' : ''}">${NN(q.ids)}</p>${q.pen ? `<p class="mid">Scegli chi fa questa penitenza: <b>${q.pen}</b></p>` : ''}<div class="row">${btn('drank', q.pen ? 'Fatto, si continua' : 'Salute, si continua', '', q.pen ? 0 : 1)}${q.pen ? btn('penN', 'Cambia penitenza', 'due2') : btn('drank', 'Stavolta no', 'due2', 0)}</div></div>`
      : '';
  metti(o, shottino, leggero);
  if (S.view === 'game') G[S.R.g].dopo?.(S.R);
  if (S.view === 'dadi') Dadi.monta();
  barreMuovi();
  if (conta) app.querySelectorAll('[data-conta]').forEach(sali);
  const L = [...app.querySelectorAll('.draw')];
  if (q?.spin) {
    q.spin = 0;
    spin([...o.querySelectorAll('.draw')], mix(drinkers().map(p => p.name)), [names(q.ids)]);
  } else if (R?.spin && S.view === 'game' && !q) {
    R.spin = 0;
    spin(L, mix((R.team ? team(R.team) : here()).map(p => p.name)), R.ps.map(name));
  }
  if (S.spinS) {
    S.spinS = 0;
    const s = S.santa;
    if (s && s.k < s.o.length) spin(L, s.o.slice(s.k).map(name), [name(s.o[s.k])]);
  }
  if (S.spinF) {
    if (S.fin) spin(L, S.spinF, [name(S.fin.id)]);
    S.spinF = 0;
  }
  if (S.view !== 'game' || R.g !== 'bomba' || R.s !== 1) document.body.classList.remove('tic');
  if (S.view === 'game' && R?.end) tick = setInterval(onTick, 100);
  if (from) {
    const box = q ? o : side ? sd : app,
      same =
        from.a !== 'side' &&
        !['next', 'play', 'hit', 'step'].includes(from.a) &&
        [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === from.a && b.dataset.v === from.v && box.contains(b));
    (
      same ||
      (side && !q
        ? (Veglia.TV || Frecce.su ? null : $('#nome')) || sd.querySelector('button') // su una TV aprirebbe la tastiera sopra il pannello
        : box.querySelector('.stage .pri') || box.querySelector('.stage .btn:not([data-a=guarda]):not([data-a=bombaX])')) ||
      app
    ).focus({
      preventScroll: true,
    });
    if (['go', 'play', 'next'].includes(from.a)) scrollTo(0, 0);
  } else ritrova(f);
  Frecce.dopo();
  Scorri.mostra();
};
