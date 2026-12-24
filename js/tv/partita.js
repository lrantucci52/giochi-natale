/* I GIOCHI. Per aggiungerne uno: un file in js/giochi con G.nome = {…}, uno in js/testi con TESTI.nome = […], e il nome in TILES (js/tv/pagine.js).
   n nome, sub sottotitolo, ic icona, c colori, tv regola breve, how regole, init preparazione, view schermata TV,
   cerca altre parole per la ricerca, opz e parola le scelte prima di iniziare (js/tv/prima.js),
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
      ? 'Tutti d’accordo' + seGara(': nessun punto')
      : a.length === b.length
        ? 'Parità perfetta' + seGara(': nessun punto')
        : solo && y.length === 1
          ? seGara(`3 punti di coraggio a <b>${N(y[0])}</b>, in minoranza totale`, `Che coraggio, <b>${N(y[0])}</b>!`)
          : seGara(`Un punto alla maggioranza, ${x.length} a ${y.length}`, `Maggioranza: ${x.length} a ${y.length}`);
  if (a.length !== b.length && !uguali) award([...x.map(i => [i, 1]), ...(solo && y.length === 1 ? [[y[0], solo]] : [])]);
};
const meta2 = (R, a, b) =>
  `<div class="halves">${[
    [a, R.A],
    [b, R.B],
  ]
    .map(
      ([t, L]) =>
        `<div>${big(t)}<p class="n" data-conta="${L.length}">${L.length}</p><div class="row ${L.length > 6 ? 'many' : ''}">${arrivano(L)}</div></div>`,
    )
    .join('')}</div>${mid(R.txt, 'dopo')}`;
const tabella = g => {
  const t = S.tab[g];
  if (!t?.length) return '';
  return `<div class="row many">${[...t]
    .sort((a, b) => b.n - a.n)
    .slice(0, 6)
    .map(x => `<span class="chip nudo">${NN(x.ids)}&ensp;<b>${x.n}</b></span>`)
    .join(
      '',
    )}</div>${t.length > 1 ? btn('chiudi', inGara(g) ? 'Chiudi la partita: 3 punti a chi è in testa' : 'Chiudi la partita', 'sm', g) : ''}`;
};
/* cambiare chi gioca */
const cambiabili = (R, c) =>
  (R.team ? team(R.team) : here()).filter(p => p.id !== R.ps[c] && !(R.g === 'stress' && c === 2 && !tel(p.id)));
const contaTurno = (R, esce, entra) => {
  const c = (S.turns[R.g] ||= {});
  c[esce] = Math.max(0, (c[esce] || 1) - 1);
  c[entra] = (c[entra] || 0) + 1;
};
const cambiato = R => {
  R.cam = R.ver = R.pre = null;
};
/* avvio */
const LUNGHI = ['oca', 'disegna', 'carte', 'meme', 'nomi', 'lupus', 'chi', 'navale', 'sapientoni', 'tombola', 'briscola', 'uno'];
// il tavolo per un gioco: persone d'esempio se si è in pochi, squadre se servono
const preparaGente = g => {
  const o = G[g];
  if (veri().filter(p => !p.off).length >= minimo(g)) provaFine();
  else provaInizia(Math.max(6, minimo(g) + 3));
  const n = presenti().length;
  if (o.teams && S.teams.filter(t => team(t.id).length > 1).length < 2) {
    if (S.teams.length > 1 && presenti().some(p => !T(p.team))) riempi();
    if (S.teams.filter(t => team(t.id).length > 1).length < 2) makeTeams(n > 14 ? 3 : 2);
    say('Squadre fatte a caso');
  }
};
const start = g => {
  const o = G[g];
  preparaGente(g);
  const R = (S.R = { g, id: ++S.bn, s: 0, sel: [], ps: [], spin: 1, capi: capiVa(g) });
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
  if (R.s === 'prima') return;
  if (R.capi && R.s !== 'fine' && pronte().length < G[R.g].squadre) {
    say('Le squadre non bastano più: si ricomincia, ognuno per sé');
    return start(R.g);
  }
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

// il gioco a caso esce da una ruota di giochi; un tocco la salta
const ruota = (g, L) => {
  if (calm || L.length < 3 || shotOn || S.R?.g !== g) return say(`A caso: ${G[g].n}`);
  const e = document.createElement('div'),
    giri = [...mix(L.filter(x => x !== g)), ...mix(L.filter(x => x !== g))].slice(0, 13).concat(g);
  let i = 0;
  e.className = 'ruota';
  const passo = () => {
    if (!e.isConnected) return;
    const o = G[giri[i]],
      fine = i === giri.length - 1;
    e.innerHTML = `<div class="${fine ? 'fine' : ''}"><span class="icona" style="--g:${o.c}">${ico(o.ic)}</span><p class="big l">${o.n}</p></div>`;
    beep(fine ? 990 : 380 + i * 22, fine ? 0.35 : 0.04, fine ? 'triangle' : 'square', fine ? 0.3 : 0.07);
    i++;
    setTimeout(fine ? () => e.remove() : passo, fine ? 950 : 60 + i * 9);
  };
  e.addEventListener('click', () => e.remove());
  document.body.append(e);
  passo();
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  regole: () => {
    const o = G[S.R.g],
      d = $('#regole');
    d.innerHTML = `<h2>${o.n}</h2><ol>${o.how.map(x => `<li>${conTempo(S.R.g, x)}</li>`).join('')}${S.R.capi ? '<li><b>Solo i capitani:</b> la squadra decide insieme e risponde una volta sola, dal telefono del capitano. I punti della classifica vanno a tutta la squadra.</li>' : ''}</ol>${ESEMPI[S.R.g] ? `<div class="es" style="margin-bottom:1.2rem"><b>Un turno, per esempio</b><p>${esc(ESEMPI[S.R.g])}</p></div>` : ''}<p class="mu" style="margin-bottom:1rem">${o.need ? o.need + '. ' : ''}Domande, prove e penitenze si possono sempre rifiutare: se ne pesca un’altra.</p>${o.crediti ? `<p class="crediti" style="margin-bottom:1rem">${o.crediti}</p>` : ''}<form method="dialog"><button class="btn pri">Ho capito</button></form>`;
    stop();
    d.showModal();
    return 2;
  },
  next: () => {
    S.giro = S.giro < quanti(S.R.g) ? S.giro + 1 : 1;
    start(S.R.g);
  },
  // un gioco a caso, mai due volte lo stesso finché ce ne sono altri; restano fuori quelli lunghi da preparare
  caso: () => {
    const n = veri().filter(p => !p.off).length,
      brevi = TILES.filter(g => G[g] && !LUNGHI.includes(g)),
      si = brevi.filter(g => n >= minimo(g)),
      scaletta = scelti().some(g => G[g]),
      L = scaletta ? pescaScelti(n) : si.length ? si : brevi, // in pochi si provano tutti
      ora = S.R?.g;
    if (!L.length) {
      say('I giochi scelti sono finiti: aggiungetene altri da «Tutti»');
      if (S.view === 'game') ACT.go('home');
      return;
    }
    let k = L.filter(g => !S.casuali.includes(g) && g !== ora);
    if (!k.length) {
      S.casuali = [];
      k = L.filter(g => g !== ora);
    }
    const g = k[rnd(k.length)] || L[0];
    if (ora) S.casuali.push(ora);
    S.casuali.push(g);
    S.casuale = true;
    S.giro = 1;
    apri(g);
    if (S.R) setTimeout(ruota, 0, g, k);
  },
  step: v => {
    S.R.s = +v;
    basta(S.R);
  },
  hint: () => {
    S.R.own = 0;
    S.R.i = deal(S.R.g);
  },
  altroA: () => {
    S.R.piu = S.R.piu === momento(S.R) ? '' : momento(S.R);
  },
  help: () => (S.R.h = 1),
  sel: v => toggle(S.R.sel, v),
  cambia: v => {
    S.R.cam = v === '' ? null : +v;
  },
  // si sceglie chi entra; se sta già giocando i due si scambiano il compito
  scambia: v => {
    const R = S.R,
      c = R.cam,
      j = R.ps.indexOf(v);
    if (c == null) return;
    if (j < 0) contaTurno(R, R.ps[c], v);
    else R.ps[j] = R.ps[c];
    R.ps[c] = v;
    cambiato(R);
  },
  swap: v => {
    const R = S.R,
      L = cambiabili(R, +v).filter(p => !R.ps.includes(p.id));
    if (!L.length) return say('Non c’è nessun altro da estrarre');
    const id = L[rnd(L.length)].id;
    contaTurno(R, R.ps[v], id);
    R.ps[v] = id;
    cambiato(R);
  },
  quanti: v => {
    const [g, d] = v.split('|');
    S.quanti[g] = Math.min(here().length, Math.max(1, quanti(g) + +d));
  },
  meta: v => {
    S.meta = +v;
  },
  metaS: () => meta1(S.R, S.R.vt, S.R.g === 'lati' ? 3 : 0),
  own: () => (S.R.own = 1),
  info: () => {
    const R = S.R;
    R.info = R.info === R.i ? null : R.i;
  },
  turno: () => {
    S.R.s = 1;
    clock(3);
  },
  chiudi: g => {
    const t = S.tab[g],
      m = Math.max(...t.map(x => x.n));
    if (m > 0 && !inGara(g)) {
      say(`Vince ${names([...new Set(t.filter(x => x.n === m).flatMap(x => x.ids))])}`);
      jingle();
    } else if (m > 0)
      award(
        [...new Set(t.filter(x => x.n === m).flatMap(x => x.ids))].map(i => [i, 3]),
        G[g].n,
      );
    else say('Nessuno ha fatto punti');
    S.tab[g] = [];
    if (S.R.s) {
      S.view = inGara(g) ? 'score' : 'home';
      S.R = null;
    }
  },
});
