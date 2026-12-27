// Gioco: Sfide lampo. Come è fatto un gioco: vedi js/tv/partita.js. Le frasi: js/testi/sfide.js.
G.sfide = {
  n: 'Sfide lampo',
  min: 2,
  sub: 'Un minuto, uno contro uno',
  ic: 'trophy',
  c: '#a94be0',
  tv: 'Uno contro uno, un minuto.',
  need: 'Servono oggetti di casa: cambia prova se manca qualcosa',
  tempi: { s: 'Quanto dura la sfida', L: [30, 60, 90], base: 60 },
  how: [
    'Due sfidanti, la stessa prova, {tempo}.',
    'Prima controllate di avere gli oggetti: se mancano, cambiate prova.',
    'Alla fine gli altri votano dal telefono chi ha vinto. 2 punti a chi vince, 1 a testa se vince «Parità».',
  ],
  init: R => {
    const t = S.teams.filter(t => team(t.id).length);
    R.ps = t.length > 1 ? draw('sfideT', 2, t).map(x => fair('sfide', team(x))) : draw('sfide', 2);
    R.i = deal('sfide');
  },
  view: R => {
    const x = tx(R),
      c = card(
        x.t,
        mid(x.p) + (R.s ? '' : `<p class="mu">${x.c === 'niente' ? 'Non serve niente' : 'Serve: ' + x.c}</p>${info(R)}`),
        'l',
      );
    if (R.s === 'pari') return pariView(R);
    return R.s === 0
      ? `${cast(['Sfidante', 'Sfidante'])}${c}${row(btn('timer', `Via, ${aParole(tempoDi('sfide'))}`, 'pri', tempoDi('sfide')), unaltra())}`
      : R.s === 1
        ? `<div class="difronte">${volto(R.ps[0])}<span class="mid mu">contro</span>${volto(R.ps[1])}</div>${c}${time()}${row(btn('sfideF', 'Finita prima'))}`
        : R.s === 2
          ? R.b
            ? `${big('Chi ha vinto?', 'l')}${votoView(R)}`
            : `${big('Chi ha vinto?')}${pick(R.ps.map(P), 'sfide')}${btn('sfide', 'Parità', '', 'x')}`
          : `${R.top ? mid('Vince', 'mu') + volto(R.top) : big('Parità')}${mid(x.t, 'mu')}${again()}`;
  },
  tel: (R, id) => {
    const [a, b] = R.ps,
      x = tx(R);
    if (R.s === 'pari') return pariTel(R);
    if (!R.ps.includes(id)) return R.s === 1 ? attendi('Guarda la sfida', 'Alla fine voti chi ha vinto.', R.ps) : null;
    const contro = `Contro ${name(id === a ? b : a)}`;
    if (R.s < 2)
      return {
        v: 'parola',
        k: `sl${R.id}.${R.i}.${R.s}`,
        t: contro,
        w: x.t,
        s: R.s ? x.p : `${x.p}\n${x.c === 'niente' ? 'Non serve niente' : 'Serve: ' + x.c}`,
        es: x.es,
        b: R.s
          ? [['sfideF', '', 'Finita', 'pri grande']]
          : [
              ['timer', tempoDi('sfide'), 'Siamo pronti, via!', 'pri'],
              ['hint', '', 'Un’altra prova', ''],
            ],
      };
    if (R.s === 2) return R.b ? attendi('Tempo!', 'Gli altri votano chi ha vinto.') : null;
    return R.top
      ? attendi(R.top === id ? 'Hai vinto!' : `Ha vinto ${name(R.top)}`, R.top === id ? contro : 'Hai perso la sfida.')
      : attendi('Parità', contro);
  },
  // lo decidono gli altri dal telefono; se nessuno ce l'ha si tocca sulla TV
  end: R => {
    R.s = 2;
    buzz();
    const w = conTel(here()).filter(p => !R.ps.includes(p.id) && !Tel.perso(p));
    if (w.length)
      apriVoto(R, {
        t: 'Chi ha vinto la sfida?',
        s: tx(R).t,
        who: w,
        barre: 1,
        o: [...R.ps.map(i => [i, name(i)]), ['x', 'Parità']],
      });
  },
  chiuso: (R, b) => {
    const c = conta(b),
      [x, y] = R.ps.map(i => c[i] || 0);
    if (!Object.keys(b.v).length) return; // nessun voto: si tocca sulla TV
    if ((c.x || 0) >= Math.max(x, y)) return ACT.sfide('x');
    if (x !== y) return ACT.sfide(R.ps[x > y ? 0 : 1]);
    pariApri(R, { fra: R.ps, poi: 'sfidePari', chi: 'Chi ha vinto?', esito: { uno: 'Vince', piu: '' } });
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  sfideF: () => {
    const R = S.R;
    if (R.s !== 1) return;
    basta(R);
    G.sfide.end(R);
  },
  sfidePari: ([v]) => {
    S.R.s = 2;
    ACT.sfide(v);
  },
  sfide: v => {
    ripensabile(S.R);
    if (v === 'x') give(S.R.ps, 1);
    else {
      give([v], 2);
      S.R.top = v;
    }
    S.R.s = 3;
  },
});
