/* I GIOCATORI FINTI di «Dai un’occhiata» (js/tv/occhio.js). Ognuno guarda la schermata che avrebbe sul telefono (Tel.schermo) e, dopo un
   attimo, fa una mossa valida mandandola come farebbe un telefono (Tel.fai): così passa dagli stessi controlli di tutti.
   Finti.MOSSE[tipo di schermata] = (s, p, R) => i messaggi da mandare, o niente se non c’è niente da fare.
   Ai tavoli di carte gioca il computer di sempre (robot in js/tv/tavolo.js). */
const Finti = {
  OGNI: 300,
  stato: {}, // di ognuno: { k: che cosa ha davanti, js, quando: tocca a lui, n: quante volte ci ha provato }
  caso: L => L[rnd(L.length)],
  // quanto ci pensa, in millesimi: scrivere è più lungo che toccare
  pensa: s => (['testo', 'frase', 'meme', 'numero', 'carte'].includes(s.v) ? 2200 : 1100) + rnd(2400),
  via() {
    setInterval(() => prova(Finti.giro), Finti.OGNI);
    provaTutto();
  },
  // con una finestra aperta davanti aspettano, come aspetterebbero gli amici
  fermi: () => fermo || inPausa() || !!side || !!shotOn || $('#regole').open || !['game', 'santa', 'parole'].includes(S.view),
  giro() {
    if (Finti.fermi()) return;
    const ora = Date.now();
    for (const p of S.people) {
      if (!p.finto || p.off || !S.phones[p.tel]) continue;
      const s = Tel.schermo(p.tel),
        k = [s.v, s.k, s.f, JSON.stringify(s.my)].join('|'),
        js = JSON.stringify({ ...s, me: 0 });
      let x = Finti.stato[p.id];
      // davanti a una schermata nuova ci pensa; se cambia qualcosa dopo la sua mossa, ci ripensa
      if (x?.k !== k || (x.n && x.js !== js)) x = Finti.stato[p.id] = { k, js, n: 0, quando: ora + Finti.pensa(s) };
      if (ora < x.quando || x.n > 6) continue;
      x.js = js;
      x.n++;
      x.quando = ora + 900 * x.n;
      if (Finti.muovi(p, s)) {
        save();
        aggiorna();
        return; // uno alla volta: si vede chi ha risposto
      }
    }
  },
  muovi(p, s) {
    const R = S.view === 'game' ? S.R : null,
      f = (R && Finti.GIOCO[R.g]?.(s, p, R)) ?? Finti.MOSSE[s.v]?.(s, p, R);
    if (!f) return false;
    for (const m of [].concat(f)) {
      if (OCCHIO && self.__finti) self.__finti.push([R?.g, R?.s, s.v, m.t, m.a || '', typeof m.v === 'object' ? 'x' : m.v]);
      Tel.fai(p.tel, S.phones[p.tel], { k: s.k, ...m });
    }
    return true;
  },
  // i tasti che può premere lui, e tra quelli uno a caso
  tasti: s => tastiDi(s).filter(([a]) => fintoFa(a)),
  preme: (s, a, v) => {
    const L = Finti.tasti(s).filter(b => (a == null || b[0] === a) && (v == null || String(b[1]) === String(v))),
      b = Finti.caso(L);
    return b && { t: 'act', a: b[0], v: b[1] };
  },
  vota: v => ({ t: 'voto', v }),
  // la risposta giusta, dove c’è: la prende poco più di una volta su due
  sceglie(s, R) {
    const L = s.o.filter(([v]) => !s.no?.includes(v)),
      si = R && Finti.giusta(R),
      g = si != null && L.find(([v, t]) => t === si || v === si);
    return g && Math.random() < 0.55 ? g[0] : Finti.caso(L)?.[0];
  },
  giusta: () => null,
  GIOCO: {},
};
// tutte insieme le schermate comuni a più giochi
Object.assign(Finti, {
  MOSSE: {
    scegli: (s, p, R) => {
      if (s.o?.length && (s.my == null || (s.m && s.my.length < s.m))) {
        if (!s.m) return Finti.vota(Finti.sceglie(s, R));
        return Finti.vota(
          mix(s.o)
            .slice(0, s.m)
            .map(x => x[0]),
        );
      }
      return Finti.preme(s);
    },
    testo: (s, p, R) => s.my == null && Finti.vota(Finti.scrive(s, p, R)),
    numero: (s, p, R) => s.my == null && Finti.vota(Finti.conta(s, R)),
    meme: (s, p, R) => {
      if (s.my != null) return null;
      const b = fotoDi(R.foto).b;
      return Finti.vota(
        Scritte.riempi(
          b,
          mix(FINTI_BATTUTE).slice(0, 4),
        ),
      );
    },
    voto: s => s.my == null && Finti.vota(40 + rnd(60)),
    segreto: s => !s.my && [{ t: 'visto' }, Finti.vota(true)],
    // una frase già pronta, se c’è; se no se la fa suggerire
    frase: (s, p, R) => Finti.preme(s, s.b?.find(b => b[3] === 'pri')?.[0] || s.b?.[0]?.[0]),
    guida: s => {
      if (s.na && s.o?.length && !s.sel?.length) return Finti.preme(s, s.na);
      return Finti.preme(s, s.b?.find(b => b[3] === 'pri')?.[0]) || Finti.preme(s);
    },
    parola: s => Finti.preme(s),
    attesa: s => Finti.preme(s),
    quiz: (s, p, R) => {
      if (s.my != null || s.giu != null) return Finti.preme(s);
      const L = s.o.map((t, i) => [i, t]).filter(([i]) => !s.no?.includes(i)),
        g = L.find(([, t]) => t === Finti.giusta(R));
      return L.length && Finti.vota((g && Math.random() < 0.55 ? g : Finti.caso(L))[0]);
    },
    tifo: s => Finti.preme(s, 'tavT'),
    segna: s => Finti.preme(s),
  },
  scrive: (s, p, R) => {
    const es = TESTI[R.g]?.[R.i]?.es || [],
      L = [...es, ...FINTI_FRASI].filter(x => !Object.values(R.b?.v || {}).includes(x));
    return Finti.caso(L).slice(0, s.max || 90);
  },
  conta: () => 1 + rnd(100),
});
const provaTutto = () => {};
Finti.via();
