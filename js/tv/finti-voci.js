/* QUELLO CHE I GIOCATORI FINTI DICONO A VOCE: appare in un fumetto sotto la TV (js/occhiata/pagina.js), così si capisce che cosa succede
   anche nei giochi dove si parla. Voci.GIOCO[gioco] = R => [[chiave, chi, che cosa, dopo quanti millesimi]]: ogni riga si dice una volta sola,
   contando da quando quelle righe sono apparse. Chi dà l’ok aspetta che la risposta sia stata detta (Voci.detta). */
const Voci = {
  viste: {}, // { chiave: da quando si aspetta di dirla }
  dette: {},
  chi: null, // chi ha indovinato il disegno, per ultimo
  detta: k => !!Voci.dette[k],
  passati: (k, ms) => Date.now() - (Voci.viste[k] ||= Date.now()) > ms,
  giro() {
    const R = S.view === 'game' && S.R;
    for (const [k, id, t, dopo = 1500] of (R && Voci.GIOCO[R.g]?.(R)) || []) {
      if (Voci.dette[k] || !Voci.passati(k, dopo)) continue;
      Voci.dette[k] = 1;
      if (t && finto(id)) {
        if (R.g === 'disegna') Voci.chi = P(id);
        top.Fumetto?.(name(id), t);
        if (self.__finti) self.__finti.push([R.g, R.s, 'voce', name(id), t, '']);
      }
      return;
    }
  },
  // uno legge e l’altro risponde. Se risponde chi prova, chi legge dopo un po’ dice com’era: l’ok se lo dà lui sulla TV
  legge: (k, chi, domanda, a, risposta, giusta) => [
    ...(finto(chi) ? [[`${k}.q`, chi, `«${domanda}»`, 400]] : []),
    ...(finto(a) ? [[k, a, risposta, finto(chi) ? 3000 : 2200]] : finto(chi) ? [[`${k}.g`, chi, `Era: ${giusta}`, 6500]] : []),
  ],
  // le risposte sbagliate: quella giusta di un’altra domanda
  altra: (k, L, c) => {
    const num = x => /^\d/.test(x),
      M = L.filter(x => x.c !== c && num(x.c) === num(c) && Math.abs(String(x.c).length - String(c).length) < 6);
    return M[Math.floor((Finti.sorte[`${k}.x`] ??= Math.random()) * M.length)]?.c || 'Boh';
  },
  // le parole collegate a quella da indovinare, senza le vietate; sempre nello stesso ordine
  indizi: (t, no = []) =>
    (FINTI_ASSO[t] || '').split(',').filter(w => w && !no.some(v => v.toLowerCase() === w.toLowerCase())),
  // un finto della squadra, che non sia lui
  amico: (sq, non) => team(sq).find(p => p.finto && !p.off && !non.includes(p.id))?.id,
  tentativo: (k, g) => Finti.caso([...self.Finti_solo[g]].filter(t => t !== k)),
};
Voci.GIOCO = {
  stress: R => {
    if (R.s !== 1) return [];
    const x = TESTI.stress[R.qs[R.k]],
      k = `strs${R.id}.${R.k}`,
      si = Finti.esito(k);
    return Voci.legge(k, strGiu(R), x.t, R.ps[0], si ? x.c : Voci.altra(k, TESTI.stress, x.c), x.c);
  },
  raffica: R => {
    if (R.s !== 2 || !R.coda.length) return [];
    const x = TESTI.raffica[R.L[R.coda[0]]],
      k = `rafra${R.id}.${R.q}.${R.mosse}`,
      a = R.aSq ? Voci.amico(R.chi, []) || rafPersone(R)[0] : R.chi;
    return occhioParla(R)
      ? Voci.legge(k, R.ps[0], x.t, occhioIo().id, '', x.c)
      : Voci.legge(
          k,
          R.ps[0],
          x.t,
          a,
          Finti.esito(k)
            ? x.c
            : Voci.altra(
                k,
                TESTI.raffica.filter(y => y.k === x.k),
                x.c,
              ),
          x.c,
        );
  },
  rovescio: R => {
    if (R.s !== 2) return [];
    const x = TESTI.rovescio[R.L[R.k]],
      k = `rovrv${R.id}.${R.q}.${R.mosse}`,
      due = R.or[R.k] ? `${x.x} o ${x.c}` : `${x.c} o ${x.x}`;
    return occhioParla(R)
      ? [[`${k}.q`, R.ps[0], `«${x.t} ${due}?»`, 300]]
      : [
          [`${k}.q`, R.ps[0], `«${x.t} ${due}?»`, 200],
          [k, R.chi, Finti.esito(k, 0.9) ? x.x : x.c, finto(R.ps[0]) ? 1500 : 1300],
        ];
  },
  cinque: R => {
    if (R.s !== 2) return [];
    const k = `cin${R.id}.${R.ps[0]}`,
      L = (FINTI_CINQUE[tx(R).t] || 'Boh|Ehm|Non lo so').split('|');
    return L.slice(0, Finti.esito(k, 0.65) ? 3 : 2).map((t, i) => [`${k}.${i}`, R.ps[0], t, 900 + i * 1300]);
  },
  tabu: R => {
    if (R.s !== 2) return [];
    const x = tx(R),
      a = R.ps[0],
      k = `tab${tabuK(R)}`,
      chi = Voci.amico(R.team, [a]),
      L = Voci.indizi(x.t, x.v).slice(0, 4);
    return finto(a)
      ? [
          [`${k}.a`, a, L.slice(0, 2).join(', '), 1200],
          [`${k}.b`, a, L.slice(2).join(', '), 4200],
          [k, chi, `${x.t}!`, 8500],
        ]
      : [
          [`${k}.a`, chi, `${Voci.tentativo(x.t, 'tabu')}?`, 6500],
          [k, chi, `${x.t}!`, 12500],
        ];
  },
  mimi: R => {
    if (R.s !== 2) return [];
    const x = tx(R),
      a = R.ps[0],
      k = `mimmm${R.id}.${R.q}.${R.usc.length}`,
      chi = Voci.amico(R.team, [a]);
    return [
      ...(finto(a) ? [[`${k}.a`, a, `(${FINTI_GESTI[x.t] || 'si sbraccia'})`, 1000]] : []),
      [`${k}.b`, chi, `${Voci.tentativo(x.t, 'mimi')}?`, 5500],
      [k, chi, `${x.t}!`, finto(a) ? 9500 : 12500],
    ];
  },
  intesa: R => {
    if (R.s !== 2) return [];
    const [a, b, c] = R.ps,
      x = tx(R),
      k = `int${R.id}.${R.i}`,
      si = Finti.esito(k, 0.75);
    if (R.hold)
      return finto(c)
        ? [[`${k}.dice`, c, `${si ? x.t : Voci.tentativo(x.t, 'intesa')}!`, 900]]
        : [[`${k}.era`, finto(a) ? a : b, `Era: ${x.t}`, 4000]];
    return [
      ...Voci.indizi(x.t)
        .slice(0, 6)
        .map((t, i) => [`${k}.${i}`, i % 2 ? b : a, t, 900 + i * 2300]),
      ...(finto(c) ? [[`${k}.basta`, c, '', finto(a) && finto(b) ? 9000 : 12000]] : []),
    ];
  },
  bomba: R => {
    if (R.s !== 1 || R.modo === 'mano') return [];
    const L = (FINTI_BOMBA[bomTesto(R).t] || FINTI_FRASI.join(',')).split(','),
      k = `bombo${R.id}.${R.mosse}`;
    return [[k, R.ha, L[(R.mosse + (+R.id || 0) * 5) % L.length], 900 + (Finti.sorte[k] ??= Math.random()) * 1900]];
  },
  // presenta sempre chi prova: legge, ascolta i fumetti e tocca la risposta che sente
  ovvia: R => {
    const d = R.d,
      F = R.fin,
      sfida = R.s === 'sfida' && d.tur,
      a = R.s === 'finG' ? F.chi[F.g] : sfida ? d.sf[d.tur] : R.s === 'gioca' ? d.chi : R.s === 'furto' ? Voci.amico(d.ladri[0], []) : null;
    if (!a) return [];
    const k = `ovv${R.id}.${R.mosse}.${R.s}`,
      q = R.s === 'finG' ? TESTI.ovvia[F.L[F.coda[0]]] : ovvQ(R),
      gia = R.s === 'finG' ? (F.g ? [F.r[0][F.coda[0]]] : []) : d.tro,
      L = q.r.filter((_, i) => !gia.includes(i)),
      // le risposte in alto le danno in tanti: si pesca due volte e si tiene la più ovvia
      n = Math.min(...['a', 'b'].map(x => Math.floor((Finti.sorte[k + x] ??= Math.random()) * L.length)));
    return [[k, a, L.length && Finti.esito(k, 0.72) ? L[n][0] : Finti.caso(['Boh', 'Mia suocera', 'Il lunedì', 'La pizza', 'Niente']), 2800]];
  },
  emoji: R => {
    const x = !R.s && emoChi(R),
      k = `emo${R.id}.${R.i}.${x}`;
    return x ? [[k, x, `${Finti.esito(k) ? tx(R).t : Voci.altra(k, TESTI.emoji.map(y => ({ c: y.t })), tx(R).t)}!`, 1400]] : [];
  },
  buzzer: R => {
    const x = Buzzer.ora(R);
    return x ? [[`${R.bz.k}.${x.id}`, x.id, 'La so! Decidi tu se è giusta', 500]] : [];
  },
  impostore: R => {
    if (R.s !== 3) return [];
    const k = `imp${R.id}.${R.top}`;
    return [[k, R.top, `È «${Finti.esito(k, 0.3) ? tx(R).t : Voci.tentativo(tx(R).t, 'impostore')}»?`, 1800]];
  },
  vero: R => {
    if (R.s > 0 || !finto(R.ps[0])) return [];
    const k = `ver${R.id}.${R.i}`,
      L = TESTI.vero.filter(x => x.es && adatta(x)),
      x = (R.i != null && tx(R).es && tx(R)) || L[Math.floor((Finti.sorte[k] ??= Math.random()) * L.length)];
    return [[k, R.ps[0], x.es[0], 2500]];
  },
  bevi: R =>
    R.s === 1
      ? [[`bevd${R.id}`, R.ps[0], beviDi(R) ? `«${beviDi(R)}»` : '', 300]]
      : R.s === 2
        ? [[`bev${R.id}`, R.ps[1], Finti.caso(FINTI_DETTE.bevi), 1500]]
        : [],
  sapientoni: R => {
    if (R.s !== 'dom' || R.pres) return [];
    const a = R.sq[R.t],
      chi = T(a) ? capo(a) : a,
      q = TESTI.sapientoni[R.d.i],
      k = `sap${R.id}.${R.d.n}`;
    return [
      [
        k,
        chi,
        Finti.esito(k, 0.6)
          ? q.c
          : Voci.altra(
              k,
              TESTI.sapientoni.filter(y => y.k === q.k),
              q.c,
            ),
        3500,
      ],
    ];
  },
  chi: R => {
    if (R.s !== 'gioco' || R.f !== 'chiede') return [];
    const t = chiTurno(R),
      a = capo(t),
      b = capo(dopo(R, t)),
      k = `chi${R.id}.${R.n}.${R.q}`;
    if (finto(a)) return R.chiesta === R.n ? [[k, a, `«${CHI_DOMANDE[R.q].t}»`, 300]] : [];
    // chi prova chiede a voce, e il computer non sente: risponde alla domanda che c’è scritta sul telefono
    return R.q == null ? [[`${k}.s`, b, 'Non ti sento: scegli una domanda con «Suggerisci»', 6000]] : [[k, b, '', 5000]];
  },
  binari: R =>
    R.s === 'arringa'
      ? here()
          .filter(p => p.finto && binDi(R, p.id) >= 0)
          .slice(0, 4)
          .map((p, i) => [`bin${R.id}.${R.n}.${i}`, p.id, FINTI_DETTE.treno[(i + R.n) % 4], 2500 + i * 3500])
      : [],
  disegna: R => {
    if (R.s !== 'disegna' || R.carta) return [];
    const a = R.ps[0],
      k = `dis${disK(R)}`,
      n = Quadro.k === disK(R) ? Quadro.n : 0,
      L = mix(others(a).filter(p => p.finto)),
      D = finto(a) && FINTI_DISEGNI[R.w];
    if (!L.length || n < 3) return [];
    // indovinano solo a disegno finito, così chi prova ha il tempo di dirla prima
    const finito = D ? n >= D.flatMap(([c, z, ...xy]) => Finti.tratto(c, z, xy)).length : n > 8;
    return [
      [`${k}.a`, L[0].id, `${Voci.tentativo(R.w, 'disegna')}?`, 4000],
      ...(finito ? [[k, L[1 % L.length].id, `${R.w}!`, D ? 5000 : 9000]] : []),
    ];
  },
  lupus: R => {
    // chi prova fa il narratore: di notte ognuno, chiamato, indica in silenzio
    if (R.s === 'notte' && !lupTel() && R.L.passo && S.lup.narr === occhioIo()?.id) {
      const r = R.L.passo,
        chi = R.L.vivi.find(i => R.L.r[i] === r && finto(i)),
        k = `lun${R.id}.${R.L.notte}.${r}`,
        L = R.L.vivi.filter(i => i !== chi && (r !== 'lupo' || R.L.r[i] !== 'lupo'));
      return chi && L.length && !['massoni', 'medium'].includes(r)
        ? [[k, chi, `(indica ${name(L[Math.floor((Finti.sorte[k] ??= Math.random()) * L.length)])})`, 2500]]
        : [];
    }
    if (R.s !== 'giorno') return [];
    const V = R.L.vivi.filter(finto),
      k = `lup${R.id}.${R.L.notte}`;
    return mix(V)
      .slice(0, 3)
      .map((i, j) => [`${k}.${j}`, i, FINTI_DETTE.accusa[(j + R.L.notte) % 5].replace('{n}', name(Finti.caso(R.L.vivi.filter(x => x !== i)))), 2500 + j * 5000]);
  },
  fronte: R => {
    if (R.s !== 'gioco') return [];
    const io = occhioIo()?.id,
      L = [],
      amici = R.ps.filter(finto),
      x = R.ps.includes(io) && !R.ok.includes(io) && typeof R.ch[io] === 'number' ? froChi(R, io) : null;
    // a chi prova danno un indizio alla volta; intanto ognuno prova a scoprire chi è lui
    if (x && amici.length)
      [
        `Tu sei ${x.r ? 'una persona vera' : 'un personaggio inventato'}`,
        `Tu sei ${x.d ? 'una donna' : 'un uomo'}`,
        `Per te penserei a «${CAMPI[x.c]}»`,
        x.r ? (x.i ? 'Sei italiano, o italiana' : 'Non sei nato in Italia') : `Il tuo nome ha ${x.t.length} lettere, spazi compresi`,
        `Il tuo nome comincia per ${x.t[0].toUpperCase()}`,
      ].forEach((t, i) => L.push([`fro${R.id}.${R.ver[io]}.${i}`, amici[i % amici.length], t, 6000 + i * 11000]));
    froCerca(R)
      .filter(finto)
      .forEach((i, j) => L.push([`fro${R.id}.${i}.${R.ver[i]}`, i, `Io sono ${froChi(R, i).t}?`, 21000 + j * 16000]));
    return L;
  },
};
Finti.via();
