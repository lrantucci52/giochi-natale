/* I GIOCATORI FINTI di «Dai un’occhiata» (js/tv/occhio.js). Ognuno guarda la schermata che avrebbe sul telefono (Tel.schermo) e, dopo un
   attimo, fa una mossa valida mandandola come farebbe un telefono (Tel.fai): così passa dagli stessi controlli di tutti.
   Finti.GIOCO[gioco] e Finti.MOSSE[tipo di schermata] = (s, p, R) => i messaggi da mandare, null se non c’è niente da fare, ATTESA se
   deve ancora aspettare qualcosa. Che cosa dicono a voce, e quando, è in js/tv/finti-voci.js. Ai tavoli di carte gioca il computer di
   sempre (robot in js/tv/tavolo.js). */
const ATTESA = 'attesa';
const Finti = {
  OGNI: 300,
  stato: {}, // di ognuno: { k: che cosa ha davanti, js, quando: tocca a lui, n: quante volte ci ha provato }
  sorte: {}, // com’è andata una risposta a voce: decisa una volta sola
  caso: L => L[rnd(L.length)],
  // vero con probabilità q, sempre lo stesso per la stessa cosa
  esito: (k, q = 0.7) => (Finti.sorte[k] ??= Math.random()) < q,
  // quanto ci pensa, in millesimi: scrivere è più lungo che toccare
  pensa: s =>
    s.v === 'buzzer' ? 4500 + rnd(6500) : (['testo', 'frase', 'meme', 'numero', 'carte', 'lettere'].includes(s.v) ? 2200 : 1100) + rnd(2400),
  via: () => setInterval(() => prova(Finti.giro), Finti.OGNI),
  // con una finestra aperta davanti aspettano, come aspetterebbero gli amici
  fermi: () => fermo || inPausa() || !!side || !!shotOn || $('#regole').open || !['game', 'santa', 'parole'].includes(S.view),
  giro() {
    if (Finti.fermi()) return;
    Voci.giro();
    const ora = Date.now();
    for (const p of S.people) {
      if (!p.finto || p.off || !S.phones[p.tel]) continue;
      const s = Tel.schermo(p.tel),
        k = [s.v, s.k, s.f, s.st, JSON.stringify(s.my)].join('|'),
        js = JSON.stringify({ ...s, me: 0 });
      let x = Finti.stato[p.id];
      // davanti a una schermata nuova ci pensa; se cambia qualcosa dopo la sua mossa, ci ripensa
      if (x?.k !== k || (x.n && x.js !== js)) x = Finti.stato[p.id] = { k, js, n: 0, quando: ora + Finti.pensa(s) };
      if (ora < x.quando || x.n > 6) continue;
      const fatto = Finti.muovi(p, s);
      if (fatto === ATTESA) continue;
      x.js = js;
      x.n++;
      x.quando = ora + 900 * x.n;
      if (fatto) {
        save();
        aggiorna();
        return; // uno alla volta: si vede chi ha risposto
      }
    }
  },
  muovi(p, s) {
    const R = S.view === 'game' ? S.R : null;
    let f = R && Finti.GIOCO[R.g]?.(s, p, R);
    if (f === undefined || !R) f = Finti.MOSSE[s.v]?.(s, p, R);
    // una schermata fatta apposta per un voto: si sceglie lo stesso
    if (f === undefined && R?.b && R.b.k === s.k && R.b.type === 'scegli' && !(latoId(p) in R.b.v))
      f = Finti.vota(Finti.caso(opzioni(R.b, latoId(p)))[0]);
    if (!f || f === ATTESA || f === true) return f;
    for (const m of [].concat(f)) {
      if (!m) continue;
      if (self.__finti) self.__finti.push([R?.g, R?.s, s.v, m.t, m.a || '', typeof m.v === 'object' ? 'x' : m.v]);
      Tel.fai(p.tel, S.phones[p.tel], { k: s.k, ...m });
    }
    return true;
  },
  // i tasti che può premere lui, e tra quelli uno a caso
  tasti: s => tastiDi(s).filter(([a]) => fintoFa(a)),
  preme: (s, a, v) => {
    const L = Finti.tasti(s).filter(b => (a == null || b[0] === a) && (v == null || String(b[1]) === String(v))),
      b = Finti.caso(L);
    return b ? { t: 'act', a: b[0], v: b[1] } : null;
  },
  vota: v => ({ t: 'voto', v }),
  // la risposta giusta, dove c’è: la prende poco più di una volta su due
  sceglie(s, R) {
    const L = s.o.filter(([v]) => !s.no?.includes?.(v)),
      si = R && Finti.giusta(R),
      g = si != null && L.find(([v, t]) => t === si || v === si);
    return g && Math.random() < 0.55 ? g[0] : Finti.caso(L)?.[0];
  },
  giusta: R => {
    const x = R.L?.[R.q] != null && TESTI[R.g]?.[R.L[R.q]];
    return x ? (x.c ?? null) : null;
  },
};
/* DOVE UNA SCHERMATA È UGUALE IN PIÙ GIOCHI */
Finti.MOSSE = {
  scegli: (s, p, R) => {
    if (!s.o?.length || !(s.my == null || (s.m && s.my.length < s.m))) return Finti.preme(s);
    if (!s.m) return Finti.vota(Finti.sceglie(s, R));
    return Finti.vota(
      mix(s.o)
        .slice(0, s.m)
        .map(x => x[0]),
    );
  },
  testo: (s, p, R) => (s.my == null ? Finti.vota(Finti.scrive(s, p, R)) : null),
  numero: (s, p, R) => (s.my == null ? Finti.vota(Finti.conta(s, R)) : null),
  meme: (s, p, R) => (s.my == null ? Finti.vota(Scritte.riempi(fotoDi(R.foto).b, mix(FINTI_BATTUTE).slice(0, 4))) : null),
  provini: s => Finti.vota(Finti.caso(s.o)[0]),
  voto: s => (s.my == null ? Finti.vota(40 + rnd(60)) : null),
  segreto: s => (!s.my ? [{ t: 'visto' }, Finti.vota(true)] : null),
  // una frase già pronta, se c’è; se no se la fa suggerire
  frase: s => Finti.preme(s, s.b?.find(b => b[3] === 'pri')?.[0]) || (s.b?.some(b => b[0] === 'hint') ? { t: 'act', a: 'hint', v: '' } : null),
  guida: s => {
    if (s.na && s.o?.length && !s.sel?.length) return Finti.preme(s, s.na);
    const pri = s.b?.find(b => b[3] === 'pri');
    return pri ? Finti.preme(s, pri[0]) : null;
  },
  parola: s => Finti.preme(s),
  attesa: s => Finti.preme(s),
  // chi preme per primo: non sempre, e mai subito
  buzzer: (s, p, R) =>
    s.st === 'su' && R.bz && s.k === R.bz.k && Finti.esito(`${s.k}.${p.id}`, Buzzer.puo(R).length < 4 ? 0.95 : 0.5)
      ? (Buzzer.tocca(R, Buzzer.lato(R, latoId(p) || p.id)), true) : null,
  quiz: (s, p, R) => {
    if (s.my != null || s.giu != null) return Finti.preme(s);
    const L = s.o.map((t, i) => [i, t]).filter(([i]) => !s.no?.includes(i)),
      g = L.find(([, t]) => t === Finti.giusta(R));
    return L.length ? Finti.vota((g && Math.random() < 0.55 ? g : Finti.caso(L))[0]) : null;
  },
  // il tifo per una squadra: una volta basta
  tifo: (s, p, R) => (R.tifo?.[p.id] == null ? Finti.preme(s, 'tavT') : null),
  segna: s => Finti.preme(s),
};
Object.assign(Finti, {
  scrive: (s, p, R) => {
    const es = (TESTI[R.g]?.[R.i]?.es || []).map(x => x.replace(/^…\s*/, '').replace(/\.$/, '')),
      gia = Object.values(R.b?.v || {}),
      inizio = (TESTI[R.g]?.[R.i]?.t || '').replace(/…$/, '').trim(),
      senza = x => (inizio && x.startsWith(inizio) ? x.slice(inizio.length).trim() : x),
      L = es.map(senza).filter(x => !gia.includes(x)),
      M = FINTI_FRASI.filter(x => !gia.includes(x));
    return Finti.caso(L.length && Math.random() < 0.5 ? L : M).slice(0, s.max || 90);
  },
  // vicino alla risposta vera, ma non troppo. Un anno si sbaglia di decenni, non della metà
  conta: (s, R) => {
    const c = TESTI[R.g]?.[R.i]?.c;
    if (typeof c !== 'number') return 1 + rnd(100);
    if (c > 1000 && c < 2100) return Math.min(2026, Math.round(c + (Math.random() - 0.5) * 60));
    const n = c * (0.6 + Math.random() * 0.9);
    return c < 10 ? Math.max(0, Math.round(n)) : +n.toPrecision(2);
  },
});
/* GIOCO PER GIOCO, dove serve qualcosa di suo. undefined: vale la mossa comune */
Finti.GIOCO = {};
// una puntata: la fa il gioco stesso, come per le persone d’esempio
for (const g of ['roulette', 'ruotone', 'schedina', 'sicbo', 'slot'])
  Finti.GIOCO[g] = (s, p, R) =>
    R.b && R.b.k === s.k && !(p.id in R.b.v) ? Finti.vota(G[g].finta(R, p.id)) : undefined;
Object.assign(Finti.GIOCO, {
  carte: s => (s.v !== 'carte' ? undefined : s.my == null ? Finti.vota(mix(s.o.map(x => x[1])).slice(0, s.f.length - 1)) : null),
  lettere: (s, p, R) => {
    if (s.v !== 'lettere' || !s.io) return null;
    // una parola che va d’accordo con tutti gli indizi, come farebbe una persona. Se gioca anche chi prova, gli si lascia il tempo
    const L = VOCABOLI[s.n].filter(w => s.r.every(([v, c]) => v !== w && Lettere.colora(v, w) === c));
    if (s.col && Finti.stato[p.id].n > 1) return null;
    return L.length ? Finti.vota(Finti.caso(L)) : null;
  },
  nomi: (s, p, R) => {
    if (s.v === 'idea') return null;
    if (s.v === 'boccia') return s.my ? null : Finti.vota({ no: [], f: 1 });
    if (s.v !== 'nomi') return undefined;
    const n = LETTERE.indexOf(s.l),
      gia = s.my?.w || [],
      w = s.c.map(([t], i) => gia[i] || ''),
      k = w.findIndex((x, i) => !x && !Finti.sorte[`${s.k}.${p.id}.${i}`]);
    if (s.fin) return s.my?.u ? null : Finti.vota({ w, f: s.my?.f || 0, u: 1 });
    if (s.my?.f) return null;
    if (k < 0) return Finti.vota({ w, f: 1 });
    // una casella alla volta. Qualcuna resta vuota: succede a tutti
    Finti.sorte[`${s.k}.${p.id}.${k}`] = 1;
    const L = NOMI_PROVA[s.c[k][0]]?.split('|')[n]?.split(',');
    w[k] = L && Math.random() < 0.85 ? Finti.caso(L) : '';
    return Finti.vota({ w });
  },
  sapientoni: (s, p, R) => {
    if (s.v === 'tabellone') {
      if (s.no) return null;
      const L = R.tab.flatMap((c, j) => R.val.flatMap((_, i) => (c.f.includes(i) ? [] : [`${j}.${i}`])));
      return Finti.vota(Finti.caso(L));
    }
    if (s.v === 'numero') {
      const max = +(s.s.match(/a ([\d.]+)/)?.[1] || '100').replace(/\./g, '');
      return s.my == null ? Finti.vota(Math.max(1, Math.round((max * (2 + rnd(7))) / 1000) * 100 || max)) : null;
    }
    if (s.v === 'testo') return s.my == null ? Finti.vota(Finti.esito(s.k + p.id, 0.5) ? String(FINALI[R.fin].c).slice(0, 60) : 'Boh') : null;
    if (s.b?.[0]?.[0] === 'sapM') return Voci.detta(`sap${s.k.slice(2, s.k.lastIndexOf('.'))}`) ? Finti.preme(s, 'sapM') : ATTESA;
    if (s.b?.[0]?.[0] === 'sapS') return Finti.preme(s, 'sapS', Finti.esito(`sap${s.k.slice(2, s.k.lastIndexOf('.'))}`, 0.6) ? 1 : 0);
    return undefined;
  },
  emoji: (s, p, R) => {
    if (s.v !== 'parola') return undefined;
    const k = `emo${R.id}.${R.i}.${p.id}`;
    if (!Voci.detta(k)) return ATTESA;
    return Finti.preme(s, R.ve ? 'emoR' : 'emoV', R.ve ? (Finti.esito(k) ? 1 : 0) : null);
  },
  raffica: (s, p, R) => {
    if (s.v === 'catego') return Finti.preme(s, 'rafC');
    if (s.v !== 'leggi') return undefined;
    const k = `raf${s.k}`;
    if (occhioParla(R)) return null;
    if (!Voci.detta(k)) return ATTESA;
    return Finti.preme(s, 'rafE1', Finti.esito(k) ? 'si' : 'no');
  },
  rovescio: (s, p, R) => {
    if (s.v !== 'leggi' || occhioParla(R)) return s.v === 'leggi' ? null : undefined;
    const k = `rov${s.k}`;
    return Voci.detta(k) ? Finti.preme(s, 'rovE', Finti.esito(k, 0.9) ? 'no' : 'si') : ATTESA;
  },
  stress: (s, p, R) => {
    if (!s.b?.some(b => b[0] === 'stress')) return undefined;
    if (occhioParla(R)) return null;
    const k = `str${s.k}`;
    return Voci.detta(k) ? Finti.preme(s, 'stress', Finti.esito(k) ? 1 : 0) : ATTESA;
  },
  cinque: (s, p, R) => {
    if (!s.b?.some(b => b[0] === 'cinque') || occhioParla(R)) return undefined;
    const k = `cin${R.id}.${R.ps[0]}`,
      si = Finti.esito(k, 0.65);
    if (R.s === 2) return si ? (Voci.detta(`${k}.2`) ? Finti.preme(s, 'cinque', 1) : ATTESA) : null;
    return Finti.preme(s, 'cinque', si ? 1 : 0);
  },
  tabu: (s, p, R) => {
    if (!s.b?.some(b => b[0] === 'tabuE' && b[1] === 'si')) return s.v === 'parola' ? null : undefined;
    if (Voci.detta(`tab${s.k}`)) return Finti.preme(s, 'tabuE', 'si');
    return R.ult ? Finti.preme(s, 'tabuE', 'tempo') : ATTESA;
  },
  mimi: (s, p, R) => {
    if (!s.b?.some(b => b[0] === 'mimE') || mimPorta(R)?.su[0] !== p.id) return s.v === 'parola' ? null : undefined;
    if (Voci.detta(`mim${s.k}`)) return Finti.preme(s, 'mimE', 'si');
    return R.ult ? Finti.preme(s, 'mimE', 'tempo') : ATTESA;
  },
  intesa: (s, p, R) => {
    const k = `int${R.id}.${R.i}`;
    if (s.v === 'buzzer') return !R.hold && Voci.detta(`${k}.basta`) ? Finti.preme(s, 'fermaI') : ATTESA;
    if (!s.b?.some(b => b[0] === 'hit')) return null;
    if (occhioParla(R)) return null;
    if (R.ult) return Finti.preme(s, 'hit', 0);
    return Voci.detta(`${k}.dice`) ? Finti.preme(s, 'hit', Finti.esito(k, 0.75) ? 1 : -1) : ATTESA;
  },
  bomba: s => (s.v !== 'bomba' ? null : Voci.detta(`bom${s.k}`) ? Finti.preme(s, 'bombaP') : ATTESA),
  russa: s => Finti.preme(s, s.b?.length > 1 && Math.random() < 0.25 ? 'rulP' : 'rulT'),
  impostore: (s, p, R) => {
    if (!s.kp) return s.v === 'attesa' && s.b?.[0]?.[0] === 'impL' && !Voci.detta(`imp${R.id}.${p.id}`) ? ATTESA : undefined;
    // anche chi ha già parlato potrebbe scrivere la sua parola, ma non serve
    if (s.lib) return null;
    const sa = !R.imp.includes(p.id),
      gia = Object.values(R.par).flatMap(x => Object.values(x)).map(x => x.toLowerCase()),
      L = (FINTI_ASSO[tx(R).t]?.split(',') || FINTI_VAGHE).filter(x => !gia.includes(x.toLowerCase())),
      V = FINTI_VAGHE.filter(x => !gia.includes(x.toLowerCase()));
    return Finti.vota(Finti.caso((sa || R.reg.inf) && L.length ? L : V).slice(0, 24));
  },
  bevi: (s, p, R) =>
    s.b?.[0]?.[0] !== 'beviG' ? undefined : occhioParla(R) ? null : Voci.detta(`bev${R.id}`) ? Finti.preme(s, 'beviG', 1) : ATTESA,
  chi: (s, p, R) => {
    if (R.s === 'set') return null;
    if (s.v === 'personaggio') return s.my == null ? Finti.vota(Finti.caso(R.rosa)) : null;
    if (R.s !== 'gioco') return undefined;
    const a = latoDi(R, p.id),
      restano = R.c.map((_, i) => i).filter(i => !R.via[a]?.includes(i));
    if (s.v === 'facce') {
      if (!s.m) return Finti.vota(Finti.caso(restano));
      const f = CHI_SA[R.q],
        // chi ha risposto in un altro modo si abbassa; mai tutti
        via = f && R.chiesta === R.n ? restano.filter(i => f(chiDi(R.c[i])) !== !!R.risp) : [];
      return [Finti.vota([...R.via[a], ...(via.length < restano.length ? via : [])]), { t: 'visto' }];
    }
    if (s.b?.some(b => b[0] === 'chiP')) {
      if (restano.length < 3 || !Finti.domanda(R, restano)) return Finti.preme(s, 'chiP');
      if (R.chiesta !== R.n) {
        // la domanda che divide meglio chi è rimasto
        Object.assign(R, { q: Finti.domanda(R, restano)[0], chiesta: R.n });
        aggiorna();
      }
      return null;
    }
    if (s.b?.some(b => b[0] === 'chiR')) {
      if (!Voci.detta(`chi${R.id}.${R.n}.${R.q}`)) return ATTESA;
      const f = CHI_SA[R.q];
      return Finti.preme(s, 'chiR', (f ? f(chiDi(R.c[R.seg[a]])) : Finti.esito(`chi${R.id}.${R.q}.${a}`, 0.5)) ? 1 : 0);
    }
    return undefined;
  },
  navale: (s, p, R) => {
    if (s.v === 'flotta') return s.my == null ? Finti.vota(Flotta.caso(s.n, s.tipi, s.largo)) : null;
    if (s.v !== 'mira') return null;
    // accanto a una nave colpita e non ancora affondata; se no una casella sì e una no, come sulla scacchiera
    const g = [...s.g],
      libere = g.flatMap((x, i) => (x === '.' ? [i] : [])),
      n = s.n,
      vicine = i => [i % n && i - 1, i % n < n - 1 && i + 1, i - n, i + n].filter(j => Number.isInteger(j) && g[j] === '.'),
      colpite = g.flatMap((x, i) => (x === 'c' ? vicine(i) : [])),
      pari = libere.filter(i => ((i % n) + Math.floor(i / n)) % 2 === 0);
    return Finti.vota(Finti.caso(colpite.length ? colpite : pari.length ? pari : libere));
  },
  tris: (s, p, R) => {
    if (s.na !== 'trisT') return null;
    const L = s.o.map(x => +x[0]),
      LINEE = ['012', '345', '678', '036', '147', '258', '048', '246'].map(x => [...x].map(Number)),
      due = t => L.find(i => LINEE.some(l => l.includes(i) && l.every(j => j === i || R.c[j] === t))),
      v = due(s.io) ?? (Math.random() < 0.8 ? due(1 - s.io) : null) ?? (L.includes(4) && Math.random() < 0.6 ? 4 : Finti.caso(L));
    return Finti.preme(s, 'trisT', v);
  },
  frecce: (s, p, R) => {
    if (s.v !== 'frecce' || s.f !== 'tira') return undefined;
    const l = R.ps[0] && R.sq.find(x => x === p.id || (T(x) && p.team === x)),
      c = freChiude(R)?.[0],
      n = R.m === 'cricket' ? FRE_CR.find((_, i) => R.cr[l][i] < 3) || 20 : 20,
      m = c ? [c.n, c.m] : freZero(R.m) && !R.den.includes(l) ? [20, 2] : [n, n === 25 ? 1 : 3],
      [x, y] = Bersaglio.mira(...m),
      male = () => (Math.random() + Math.random() + Math.random() - 1.5) * 34;
    return Finti.vota(`${Math.round((x + male()) * 10)},${Math.round((y + male()) * 10)}`);
  },
  binari: (s, p, R) => {
    if (s.leva) return Voci.passati(`bin${R.id}.${R.n}`, 14000) ? Finti.preme(s, 'binL') : ATTESA;
    if (!binAdesso(R)) return undefined;
    const t = binDi(R, p.id);
    if (t < 0 || R.gio[t] || binAttore(R, t) !== p.id) return null;
    return Finti.vota({ g: Finti.caso(R.ma['t' + t]), su: R.s === 'mod' ? Finti.caso(binDove(R)) : null, n: '' });
  },
  sintonia: (s, p, R) => {
    if (s.f === 'coppia') return Finti.vota(s.o[0][0]);
    if (s.f === 'indizio') return Finti.vota(Finti.indizio(R));
    if (s.f === 'muove') {
      // la sposta uno solo dei finti. Se in squadra c’è chi prova, a fermarla ci pensa lui
      const amici = sinGira(R).map(x => x.id);
      if (amici.find(i => finto(i)) !== p.id) return null;
      if (Finti.sorte[`sin${s.k}`] == null) {
        const x = Finti.indizioDi(R),
          meta = Math.round(Math.min(1780, Math.max(20, (x < 0 ? 2 : x) * 360 + 180 + (Math.random() - 0.5) * 420)));
        Finti.sorte[`sin${s.k}`] = 1;
        return { t: 'act', a: 'sinPos', v: meta };
      }
      return amici.includes(occhioIo()?.id) ? null : Finti.preme(s, 'sinConf');
    }
    if (s.f === 'lato') return s.my == null ? Finti.preme(s, 'sinLato', `${p.team}|${R.t < R.lan === Math.random() < 0.7 ? 's' : 'd'}`) : null;
    return s.v === 'parola' ? Finti.preme(s, 'sinVia') : null;
  },
  disegna: (s, p, R) => {
    if (s.v === 'scegli' && R.s === 'chi') return Finti.vota(Voci.chi?.id && s.o.some(x => x[0] === Voci.chi.id) ? Voci.chi.id : s.o.at(-1)[0]);
    if (s.v !== 'tela') return undefined;
    const D = FINTI_DISEGNI[R.w],
      n = Quadro.k === s.k ? Quadro.n : 0;
    if (!D) return null;
    // un tratto alla volta, spezzato in puntini: sulla TV si vede la mano che va
    const L = D.flatMap(([c, z, ...xy]) => Finti.tratto(c, z, xy));
    if (n >= L.length) return ATTESA;
    Quadro.arriva(p.tel, { k: s.k, i: n, o: L.slice(n, n + 1) });
    return ATTESA;
  },
  fronte: () => null,
  tombola: () => null,
  lupus: (s, p, R) => {
    const L = R.L;
    if (R.s === 'strega' && L.r[p.id] === 'strega' && !L.st.ok) {
      const o = stregaO(R).map(x => x[0]);
      return [Finti.vota(o.includes('salva') && Math.random() < 0.5 ? ['salva'] : []), { t: 'visto' }];
    }
    return undefined;
  },
});
Object.assign(Finti, {
  // un tratto, punto per punto
  tratto(c, z, xy) {
    const P = [];
    for (let i = 0; i + 3 < xy.length; i += 2) {
      const [a, b, x, y] = xy.slice(i, i + 4),
        q = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 28));
      for (let j = 0; j < q; j++) P.push([a + ((x - a) * j) / q, b + ((y - b) * j) / q].map(Math.round));
    }
    P.push(xy.slice(-2));
    const o = [[c, z, ...P[0]]];
    for (let i = 1; i < P.length; i += 4) o.push([-1, ...P.slice(i, i + 4).flat()]);
    return o;
  },
  // Sintonia: l’indizio che sta dove sta il bersaglio, e dove sta un indizio
  indizi: R => FINTI_SINTONIA[`${tx(R).a}|${tx(R).b}`]?.split('|') || [],
  indizio: R => Finti.indizi(R)[Math.min(4, Math.floor(R.t / 361))] || 'Una via di mezzo',
  indizioDi: R => Finti.indizi(R).indexOf(R.ind),
  // Indovina chi: [domanda, quanto è lontana dal dividere a metà], o niente se nessuna distingue chi è rimasto
  domanda: (R, L) =>
    Object.keys(CHI_SA)
      .map(q => [+q, L.filter(i => CHI_SA[q](chiDi(R.c[i]))).length])
      .filter(([, n]) => n && n < L.length)
      .map(([q, n]) => [q, Math.abs(n - L.length / 2)])
      .sort((a, b) => a[1] - b[1])[0],
});
// le domande di Indovina chi a cui si sa rispondere: { posto in CHI_DOMANDE: personaggio => vero o falso }
const chiDi = x => (typeof x.k === 'number' && TESTI.chi[x.k]) || { z: x.z, c: x.c },
  CHI_SA = {
    0: x => !!x.r,
    1: x => !!x.d,
    2: x => !!x.i,
    3: x => !!x.r && !!x.v,
    4: x => x.c === 0,
    5: x => x.c === 3 || x.c === 8,
    6: x => x.c === 6,
    8: x => x.c === 5,
    10: x => x.c === 7 || x.c === 9,
    15: x => (x.z || '').split('|')[1] === 'biondo',
  };
self.Finti_solo = Object.fromEntries(
  Object.entries({
    impostore: FINTI_ASSO,
    tabu: FINTI_ASSO,
    intesa: FINTI_ASSO,
    mimi: FINTI_GESTI,
    cinque: FINTI_CINQUE,
    bomba: FINTI_BOMBA,
    sintonia: FINTI_SINTONIA,
    disegna: FINTI_DISEGNI,
  }).map(([k, o]) => [k, new Set(Object.keys(o))]),
);
