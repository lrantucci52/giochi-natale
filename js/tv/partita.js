/* I GIOCHI. Per aggiungerne uno: un file in js/giochi con G.nome = {…}, uno in js/testi con TESTI.nome = […], e il nome in TILES (js/tv/pagine.js).
   n nome, sub sottotitolo, ic icona, c colori, tv regola breve, how regole, init preparazione, view schermata TV,
   end a tempo scaduto, chiuso(R, voto) quando si chiude un voto, tel(R, id) schermata del telefono. R.s è il momento della partita. */
const segreta = (R, id, t, w, s, b, es) => ({ v: 'parola', es, k: `${R.g}${R.id}.${R.i}.${R.skip ?? ''}`, t, w, s, b });
/* maggioranza e minoranza, per soldi e per questo o quello */
const meta1 = (R, v, solo) => {
  const a = Object.keys(v).filter(i => v[i] === 'a'),
    b = Object.keys(v).filter(i => v[i] === 'b'),
    [x, y] = a.length > b.length ? [a, b] : [b, a];
  R.A = a;
  R.B = b;
  R.s = 3;
  const uguali = !solo && !y.length;
  R.txt = !x.length
    ? 'Nessun voto'
    : uguali
      ? 'Tutti d’accordo: nessun punto'
      : a.length === b.length
        ? 'Parità perfetta: nessun punto'
        : solo && y.length === 1
          ? `3 punti di coraggio a <b>${N(y[0])}</b>, in minoranza totale`
          : `Un punto alla maggioranza, ${x.length} a ${y.length}`;
  if (a.length !== b.length && !uguali) award([...x.map(i => [i, 1]), ...(solo && y.length === 1 ? [[y[0], solo]] : [])]);
};
const meta2 = (R, a, b) =>
  `<div class="halves">${[
    [a, R.A],
    [b, R.B],
  ]
    .map(
      ([t, L]) =>
        `<div>${big(t)}<p class="n">${L.length}</p><div class="row ${L.length > 6 ? 'many' : ''}">${L.map(i => tag(i)).join('')}</div></div>`,
    )
    .join('')}</div>${mid(R.txt)}`;
const tabella = g => {
  const t = S.tab[g];
  if (!t?.length) return '';
  return `<div class="row many">${[...t]
    .sort((a, b) => b.n - a.n)
    .slice(0, 6)
    .map(x => `<span class="chip nudo">${NN(x.ids)}&ensp;<b>${x.n}</b></span>`)
    .join('')}</div>${t.length > 1 ? btn('chiudi', 'Chiudi la partita: 3 punti a chi è in testa', 'sm', g) : ''}`;
};
/* segreti: chi ha il telefono guarda lì, gli altri uno alla volta davanti alla TV */
const guarda = (R, fine) => {
  const f = R.ps.filter(i => P(i) && tel(i)),
    senza = R.ps.filter(i => P(i) && !tel(i) && !R.vis[i]),
    tutti = R.ps.every(i => !P(i) || R.vis[i]);
  return `${f.length ? `${senza.length ? '' : big(tutti ? 'Tutti pronti' : 'Guardate il telefono', 'l')}<div class="vota">${f.map(i => `<div class="${R.vis[i] ? 'si' : ''}">${av(i)}${N(i)}</div>`).join('')}</div>` : ''}
  ${senza.length ? `${avviso('Tutti girati! Guarda la TV solo')}${big(N(senza[0]))}<div class="card" id="role">${mid('Nascosto', 'mu')}</div><button class="btn pri hold" id="hold" data-chi="${senza[0]}">Tieni premuto per vedere</button>${R.seen ? btn('visto', senza[1] ? `Fatto, chiama ${N(senza[1])}` : 'Fatto, giratevi tutti', '', senza[0]) : ''}` : btn(fine, tutti ? 'Si comincia' : 'Comincia lo stesso', tutti ? 'pri' : '')}`;
};
const visto = (R, id) => {
  R.vis[id] = true;
};
/* avvio */
const servono = g => G[g].min || 3;
const start = g => {
  const o = G[g],
    n = here().length,
    m = servono(g),
    no = t => {
      S.view = 'home';
      S.R = null;
      side = true;
      say(t);
    };
  if (n < m) return no(`Per «${o.n}» servono almeno ${['', '', '', 'tre', 'quattro', 'cinque'][m]} persone`);
  if (o.teams && S.teams.filter(t => team(t.id).length > 1).length < 2) {
    if (n < 4) return no('Per giocare a squadre servono almeno quattro persone');
    if (S.teams.length > 1 && here().some(p => !T(p.team))) riempi();
    if (S.teams.filter(t => team(t.id).length > 1).length < 2) makeTeams(n > 14 ? 3 : 2);
    say('Squadre fatte a caso. Le cambi da «Squadre»');
  }
  const R = (S.R = { g, id: ++S.bn, s: 0, sel: [], ps: [], spin: 1 });
  S.view = 'game';
  o.init(R);
  beep(520);
};
const fixup = () => {
  // qualcuno è andato via a metà gioco
  const R = S.R;
  if (!R || S.view !== 'game') return;
  const via = i => !P(i) || P(i).off;
  R.sel = R.sel.filter(i => !via(i));
  if (G[R.g].uscito) return G[R.g].uscito(R, via);
  if (R.g === 'manche') {
    if (S.teams.filter(t => team(t.id).length > 1).length < 2) return start('manche');
    if (R.s < 2 && (via(R.ps[0]) || P(R.ps[0]).team !== R.team)) {
      R.q--;
      mancheTurn(R);
      basta(R);
    }
    return;
  }
  if ($('#app [data-a=next].pri')) return;
  if (R.g === 'stress' && R.ps[2] && via(R.ps[2])) R.ps.pop();
  if (R.ps.some(via)) {
    say('È cambiato chi gioca: nuova estrazione');
    start(R.g);
  } else if (here().length < 2) {
    S.view = 'home';
    S.R = null;
  }
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  play: start,
  regole: () => {
    const o = G[S.R.g],
      d = $('#regole');
    d.innerHTML = `<h2>${o.n}</h2><ol>${o.how.map(x => `<li>${x}</li>`).join('')}</ol>${ESEMPI[S.R.g] ? `<div class="es" style="margin-bottom:1.2rem"><b>Un turno, per esempio</b><p>${esc(ESEMPI[S.R.g])}</p></div>` : ''}<p class="mu" style="margin-bottom:1rem">${o.need ? o.need + '. ' : ''}Domande, prove e penitenze si possono sempre rifiutare: se ne pesca un’altra.</p><form method="dialog"><button class="btn pri">Ho capito</button></form>`;
    stop();
    d.showModal();
    return 2;
  },
  next: () => {
    start(S.R.g);
    maybeShot();
  },
  caso: () => {
    const k = TILES.filter(g => G[g] && g !== 'lupus' && g !== S.last && here().length >= servono(g));
    start((S.last = k[rnd(k.length)] || 'vero'));
  },
  step: v => {
    S.R.s = +v;
    basta(S.R);
  },
  hint: () => {
    S.R.own = 0;
    S.R.i = deal(S.R.g);
  },
  help: () => (S.R.h = 1),
  sel: v => toggle(S.R.sel, v),
  liv: v => {
    S.liv = v;
    const R = S.R;
    if (R.i != null && livelli(R.g) && v !== 't' && tx(R).l !== v) R.i = deal(R.g);
  },
  swap: v => {
    const R = S.R,
      L = (R.team ? team(R.team) : here()).filter(p => !R.ps.includes(p.id) && !(R.g === 'stress' && +v === 2 && !p.tel));
    if (!L.length) return say('Non c’è nessun altro da estrarre');
    const c = S.turns[R.g] || {};
    c[R.ps[v]] = Math.max(0, (c[R.ps[v]] || 1) - 1);
    const id = L[rnd(L.length)].id;
    c[id] = (c[id] || 0) + 1;
    R.ps[v] = id;
    R.ver = null;
  },
  meta: v => (S.meta = +v),
  own: () => (S.R.own = 1),
  info: () => {
    const R = S.R;
    R.info = R.info === R.i ? null : R.i;
  },
  visto: v => {
    visto(S.R, v);
    S.R.seen = 0;
  },
  turno: () => {
    S.R.s = 1;
    clock(3);
  },
  chiudi: g => {
    const t = S.tab[g],
      m = Math.max(...t.map(x => x.n));
    if (m > 0)
      award(
        [...new Set(t.filter(x => x.n === m).flatMap(x => x.ids))].map(i => [i, 3]),
        G[g].n,
      );
    else say('Nessuno ha fatto punti');
    S.tab[g] = [];
    if (S.R.s) {
      S.view = 'score';
      S.R = null;
    }
  },
});
