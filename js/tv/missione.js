// Sfida segreta: durante la serata il telefono di uno a caso riceve una sorpresa, e solo lui sa quale:
// una parola strana da infilare nei discorsi oppure, se ha scelto di bere, uno shottino. Si può sempre rifiutare, e chi non la vuole
// (p.nomis, dal suo telefono) non la riceve più.
// S.mis.cur la sfida in corso { n, id, sh: 1 se è lo shottino, i, s, fino, cambi, chi, ok }. s: offerta, corso, scaduta sul telefono;
// detta, svela, beccato si vedono sulla TV, che fino a quel momento non fa capire niente.
const MIS_MIN = 10; // minuti per dirla
const MIS_FREQ = [
  [20, 'Rara'],
  [12, 'Normale'],
  [6, 'Spesso'],
];
const MIS_INFO = 'Ogni tanto a uno a caso arriva una sorpresa sul telefono. Quale, lo scopre solo lui';
const misTesto = () => TESTI.missione[S.mis.cur.i];
const misPronti = () => presenti().filter(p => !p.f && !p.nomis && tel(p.id) && !Tel.perso(p));
const misPesca = () => {
  const U = (S.used.missione ||= []),
    f = S.diff,
    L = numeri(TESTI.missione).filter(i => Math.abs(TESTI.missione[i].f - f) < 2);
  let ok = L.filter(i => !U.includes(i));
  if (!ok.length) {
    S.used.missione = [];
    ok = L;
  }
  const i = ok[rnd(ok.length)];
  S.used.missione.push(i);
  return i;
};
const misFissa = () => (S.mis.poi = Date.now() + S.mis.ogni * (0.7 + Math.random() * 0.6) * 6e4);
const misFine = () => {
  S.mis.cur = null;
  misFissa();
};
// tocca a chi ne ha avute meno, mai due volte di fila, mai a chi è di turno
const misDai = () => {
  const M = S.mis,
    R = S.view === 'game' && S.R;
  let L = misPronti();
  if (L.length < 2 || presenti().length < 3) return false; // con un telefono solo si saprebbe subito chi è
  L = L.filter(p => p.id !== M.ultimo && !R?.ps?.includes?.(p.id));
  if (!L.length) return false;
  const min = Math.min(...L.map(p => M.conta[p.id] || 0)),
    p = mix(L.filter(p => (M.conta[p.id] || 0) === min))[0];
  M.conta[p.id] = min + 1;
  M.ultimo = p.id;
  // lo shottino è raro come sulla TV, e solo per chi beve e non è già al massimo che ha scelto
  const sh = FREQ[S.freq][1] && p.beve && p.shots < S.cap && Math.random() < 0.3 ? 1 : 0;
  M.cur = { n: ++S.bn, id: p.id, sh, i: sh ? -1 : misPesca(), s: 'offerta', fino: Date.now() + 4 * 6e4, cambi: 0 };
  return true;
};
// ogni pochi secondi: si dà una missione nuova, si chiude quella scaduta. Mai durante Lupus e L'impostore, dove si bluffa già
const misGuarda = () => {
  const M = S.mis,
    c = M.cur,
    ora = Date.now();
  if (fermo || !M.on || S.prova) return;
  if (!c) {
    if (!M.poi || M.poi - ora > MIS_FREQ[0][0] * 1.4 * 6e4) misFissa();
    if (ora < M.poi || (S.view === 'game' && ['lupus', 'impostore'].includes(S.R?.g)) || !misDai()) return;
    return aggiorna();
  }
  if (['detta', 'svela', 'beccato'].includes(c.s)) return misTv(S.view !== 'game' && S.view !== 'santa');
  const p = P(c.id);
  if (!p || p.off || !misVale(c) || (c.s !== 'corso' && ora > c.fino)) misFine();
  else if (c.s === 'corso' && ora > c.fino) Object.assign(c, { s: 'scaduta', fino: ora + 6e4 });
  else return;
  aggiorna();
};
setInterval(misGuarda, 3000);
// la TV parla solo fuori dai giochi o tra un turno e l'altro, come lo shottino
const misTv = via => {
  const c = S.mis.cur;
  if (!via || shotOn || side || !c || !['detta', 'svela', 'beccato'].includes(c.s)) return false;
  if (!P(c.id)) {
    misFine();
    return false;
  }
  if (c.s === 'beccato' && !P(c.chi)) c.s = 'detta';
  shotOn = { mis: 1, ids: [] };
  stop();
  jingle();
  aggiorna();
  return true;
};
const misChiudi = () => {
  misFine();
  shotOn = null;
  if (S.R && !S.R.man2 && !S.R.att) play();
};
// lo shottino proposto in segreto vale solo finché la persona beve e non è al massimo: può cambiare idea mentre l'offerta è aperta
const misVale = c => !c.sh || (P(c.id).beve && P(c.id).shots < S.cap);
const misView = () => {
  const c = S.mis.cur;
  if (!c) return '';
  const w = `<p class="mid">Doveva dire</p><p class="big parolona">«${esc(misTesto().t)}»</p>`;
  if (c.s === 'detta')
    return `<div class="stage">${ico('venetian-mask')}<p class="mid">Sfida segreta</p><p class="big l">Qualcuno ha appena detto una parola strana, e nessuno se n’è accorto. Chi è stato?</p>${mid('Un tentativo solo, decidete insieme')}${pick(presenti(), 'misG', [])}<div class="row">${btn('misG', 'Nessuna idea')}</div></div>`;
  if (c.s === 'beccato')
    return `<div class="stage">${ico('venetian-mask')}<p class="mid">Sfida segreta fallita</p><div class="facce">${av(c.chi)}${av(c.id)}</div><p class="big l">${N(c.chi)} ha beccato ${N(c.id)}!</p>${w}<div class="row">${btn('misB', `Un punto a ${N(c.chi)}`)}${btn('misX', 'Avanti senza punti', 'due2')}</div></div>`;
  return `<div class="stage">${ico('venetian-mask')}<p class="mid">${c.ok ? 'Beccato!' : 'Nessuno se n’è accorto. Era'}</p><div class="facce">${av(c.id)}</div><p class="big">${N(c.id)}</p>${w}<div class="row">${c.ok ? btn('misX', 'Niente punto, si continua') : `${btn('misS', `L’ha detta davvero: un punto a ${N(c.id)}`)}${btn('misX', 'Non l’ha detta', 'due2')}`}</div></div>`;
};
// che cosa vede il telefono di chi ha la missione, sopra alla schermata del gioco
const misTel = id => {
  const c = S.mis.cur;
  if (!c || c.id !== id || !S.mis.on || !['offerta', 'corso', 'scaduta', 'detta'].includes(c.s) || !misVale(c)) return null;
  const k = `${c.n}.${c.s}.${c.cambi}`;
  if (c.sh) return { k, s: c.s, sh: 1 };
  return {
    k,
    s: c.s,
    w: misTesto().t,
    cam: !c.cambi,
    min: MIS_MIN,
    g:
      c.s === 'corso'
        ? presenti()
            .filter(p => p.id !== id)
            .map(p => [p.id, p.name])
        : undefined,
  };
};
const misVoto = (id, k, v) => {
  const c = S.mis.cur;
  if (!c || misTel(id)?.k !== k) return; // arrivato due volte, o in ritardo
  if (c.sh) {
    if (v === 'bevuto') P(id).shots++;
    if (v === 'bevuto' || v === 'no') misFine();
  } else if (c.s === 'offerta') {
    if (v === 'si') Object.assign(c, { s: 'corso', fino: Date.now() + MIS_MIN * 6e4 });
    else if (v === 'cambia' && !c.cambi) Object.assign(c, { i: misPesca(), cambi: 1 });
    else if (v === 'no') misFine();
  } else if (c.s === 'corso') {
    if (v === 'detta') c.s = 'detta';
    else if (P(v) && v !== id) Object.assign(c, { s: 'beccato', chi: v });
  } else if (c.s === 'scaduta') misFine();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  misO: () => {
    S.mis.on = !S.mis.on;
    S.mis.cur = null;
    misFissa();
  },
  misF: v => {
    S.mis.ogni = +v;
    misFissa();
  },
  misN: () => {
    if (S.mis.cur) return void say('C’è già una sfida in giro');
    say(misDai() ? 'Sfida partita. Non vi diciamo a chi' : 'Servono almeno tre persone e due telefoni collegati');
  },
  misG: v => {
    const c = S.mis.cur;
    Object.assign(c, { s: 'svela', ok: v === c.id ? 1 : 0 });
    v === c.id ? good() : vittoria();
  },
  misS: () => {
    award([[S.mis.cur.id, 1]], 'Sfida segreta');
    misChiudi();
  },
  misB: () => {
    award([[S.mis.cur.chi, 1]], 'Sfida segreta');
    misChiudi();
  },
  misX: () => misChiudi(),
});
