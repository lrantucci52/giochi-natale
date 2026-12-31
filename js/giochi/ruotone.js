// Gioco: Ruotone. Una ruota grande sulla TV con quattro numeri e quattro bonus; ognuno mette le sue fiches dal telefono, dove vuole.
// Come è fatto un gioco: vedi js/tv/partita.js. Spicchi, bonus e vincite: js/comune/ruotone.js. Quello che si vede muoversi: js/giochi/ruotone-palco.js.
// R.s: punta, via (la gira uno a turno), gira, esce, poi se è un bonus
//   pacchi (ognuno sceglie il suo), apre; oppure lascia (uno fa cadere la pallina), cade; oppure tori (ognuno sceglie il suo), corsa;
//   oppure volo (si scende o si resta), vola;
// infine esito, fine. Un bonus si gioca sempre: R.den dice chi è dentro e con quanti punti (i suoi più quelli della casa). R.gio le puntate { chi: [punti su ogni posto] }, R.f lo spicchio uscito, R.o dove si ferma dentro lo spicchio,
// R.m il bonus in cui si è entrati, che prende tutto lo schermo (pacchi, pallina, tori, razzo), R.ang l'angolo a cui è ferma, R.mul quanto vale la puntata di ognuno, R.vin quanto gli torna, R.secchi chi era rimasto a zero.
const rnHa = (R, i) => R.pt[i] ?? Ruotone.PARTENZA;
const rnGioca = R => Object.keys(R.gio || {}).filter(i => P(i));
const rnPosto = R => Ruotone.SPICCHI[R.f];
// chi ha puntato su un posto
const rnSu = (R, s) => rnGioca(R).filter(i => R.gio[i][s]);
// un bonus: chi lo gioca, e con quanti punti
const rnBonus = R => rnPosto(R) > 3;
const rnDentro = R => Object.keys(R.den || {}).filter(i => P(i));
const rnTutti = R => [...new Set([...rnGioca(R), ...rnDentro(R)])];
const rnVuota = () => Ruotone.POSTI.map(() => 0);
// la puntata dell'ultima volta, se ci si può ancora permettere
const rnSolita = (R, i) => (R.pri[i]?.length === Ruotone.POSTI.length && Ruotone.somma(R.pri[i]) <= rnHa(R, i) ? R.pri[i] : null);
const rnVoce = R => R.man || chiVota(R.b).find(i => !tel(i) && !(i in R.b.v));
const rnMia = (R, i) => R.boz[i] || R.b.v[i] || rnVuota();
const rnGiro = R => {
  here().forEach(p => (R.pt[p.id] ??= Ruotone.PARTENZA));
  Object.assign(R, { s: 'punta', m: '', gio: null, den: null, arr: null, f: null, mul: {}, vin: {}, secchi: [], boz: {}, ps: [], sc: null, pac: null, val: null, per: null, dop: 0, k: 0, su: null, giu: 0, cash: {} }); // prettier-ignore
  apriVoto(R, { t: `Giro ${R.q + 1} di ${R.di}`, who: here(), type: 'rn' });
};
// a chi tocca fare una cosa per tutti (girare la ruota, lasciare la pallina): chi l'ha fatto meno volte
const rnTurno = (R, L) => {
  const w = L.filter(i => P(i) && !P(i).off),
    M = w.length ? w : here().map(p => p.id),
    min = Math.min(...M.map(i => R.tiri[i] || 0)),
    chi = mix(M.filter(i => (R.tiri[i] || 0) === min))[0];
  R.tiri[chi] = (R.tiri[chi] || 0) + 1;
  R.ps = [chi];
};
const rnVia = R => {
  R.s = 'via';
  rnTurno(R, rnGioca(R));
};
const rnGira = R => {
  if (R.s !== 'via') return;
  // ogni spicchio ha la stessa probabilità; o è solo dove si ferma dentro lo spicchio
  Object.assign(R, {
    s: 'gira',
    ps: [],
    f: rnd(48),
    o: Math.random() * 0.8 - 0.4,
  });
  // in una partita di prova, un giro sì e uno no esce un bonus non ancora visto: così si vedono tutti
  if (S.prova && R.q % 2 === 0) {
    const visti = (R.visti ||= []),
      L = [4, 5, 6, 7].filter(x => !visti.includes(x));
    if (L.length) R.f = mix(Ruotone.SPICCHI.map((x, i) => [x, i]).filter(x => x[0] === L[rnd(L.length)]))[0]?.[1] ?? R.f;
    visti.push(rnPosto(R));
  }
};
// chi entra nel bonus: tutti, con 10 punti della casa in più dei propri; oppure, se lo si è scelto prima, solo chi ci aveva puntato
const rnEntrano = R => {
  const p = rnPosto(R),
    suoi = rnSu(R, p),
    tutti = S.rn.t !== 'chi' || !suoi.some(i => !P(i).off);
  R.den = Object.fromEntries(suoi.map(i => [i, R.gio[i][p]]));
  if (tutti)
    here().forEach(({ id }) => {
      R.pt[id] ??= Ruotone.PARTENZA;
      R.den[id] = (R.den[id] || 0) + Ruotone.CASA;
    });
};
const rnEsce = R => {
  if (R.s !== 'gira') return;
  R.ang = Palco.fermo(R);
  R.s = 'esce';
  if (rnBonus(R)) rnEntrano(R);
  rnBonus(R) ? scoppio(0.7) : rnSu(R, rnPosto(R)).length ? good() : beep(300, 0.25, 'sine', 0.2);
};
// dopo lo spicchio: un bonus si gioca, un numero si paga
const rnDopo = R => {
  if (R.s !== 'esce') return;
  const p = rnPosto(R),
    L = rnDentro(R).filter(i => !P(i).off);
  if (p < 4) rnGioca(R).forEach(i => (R.mul[i] = Ruotone.POSTI[p].x));
  if (p < 4 || !L.length) return rnConti(R);
  R.m = Ruotone.POSTI[p].m;
  if (p === 4) {
    R.s = 'pacchi';
    apriVoto(R, { t: 'Scegli un pacco', who: L.map(P), type: 'rnP' });
    return rnTempo(R, L, 15);
  }
  if (p === 5) {
    R.val = mix(Ruotone.CASELLE);
    return rnLascia(R);
  }
  if (p === 6) {
    R.s = 'tori';
    apriVoto(R, { t: 'Scegli un toro', who: L.map(P), type: 'rnR' });
    return rnTempo(R, L, 12);
  }
  rnVolo(R);
};
const rnArriva = R => {
  if (R.s !== 'corsa') return;
  rnDentro(R).forEach(i => (R.mul[i] = Ruotone.ARRIVO[R.arr.indexOf(R.sc[i])]));
  rnConti(R);
};
// quanto si aspetta chi deve scegliere: di più se qualcuno lo dice a voce
const rnTempo = (R, L, n) => {
  R.b.corre = 1;
  clock(Math.min(50, n + 6 * L.filter(i => !tel(i)).length));
};
const rnLascia = R => {
  R.s = 'lascia';
  rnTurno(R, rnDentro(R));
};
// la pallina parte sopra una casella a caso e a ogni chiodo va di qua o di là; contro la parete può solo rientrare.
// Così arriva in ognuna delle dodici caselle con la stessa probabilità. R.per: la strada, in mezze caselle
const rnStrada = () => {
  const L = [1 + 2 * rnd(12)];
  for (let i = 0; i < Ruotone.FILE; i++) {
    const x = L.at(-1);
    L.push(x === 0 ? 1 : x === 24 ? 23 : x + (rnd(2) ? 1 : -1));
  }
  return L;
};
const rnCade = R => {
  if (R.s !== 'lascia') return;
  Object.assign(R, { s: 'cade', ps: [], per: rnStrada() });
};
const rnCaduta = R => {
  if (R.s !== 'cade') return;
  const v = R.val[(R.per.at(-1) - 1) / 2];
  if (v) {
    rnDentro(R).forEach(i => (R.mul[i] = v));
    return rnConti(R);
  }
  // raddoppia: tutte le caselle valgono il doppio, e si rilancia
  R.val = R.val.map(x => x * 2);
  R.dop++;
  jingle();
  rnLascia(R);
};
// il razzo: chi è ancora su sceglie se scendere con il premio di questa tappa
const rnBordo = R => rnDentro(R).filter(i => !(i in R.cash));
const rnVolo = R => {
  const via = rnBordo(R).filter(i => P(i).off);
  via.forEach(i => (R.cash[i] = Ruotone.TAPPE[R.k])); // chi è andato via scende qui
  const L = rnBordo(R);
  if (!L.length) return rnConti(R);
  R.s = 'volo';
  apriVoto(R, { t: 'Scendi o resti?', who: L.map(P), type: 'rnS' });
  rnTempo(R, L, 12);
};
const rnTappa = R => {
  if (R.s !== 'vola') return;
  if (!R.su) {
    R.giu = 1;
    return rnConti(R);
  }
  R.k++;
  if (R.k < Ruotone.TAPPE.length - 1) return rnVolo(R);
  rnBordo(R).forEach(i => (R.cash[i] = Ruotone.TAPPE[R.k]));
  rnConti(R);
};
const rnNetto = (R, i) => R.vin[i] - Ruotone.somma(R.gio?.[i] || []);
const rnConti = R => {
  const p = rnPosto(R);
  if (R.m === 'razzo') rnDentro(R).forEach(i => (R.mul[i] = R.cash[i] ?? Ruotone.CADE));
  for (const i of rnTutti(R)) {
    R.vin[i] = (rnBonus(R) ? R.den?.[i] || 0 : R.gio[i][p]) * (R.mul[i] || 0);
    R.pt[i] += rnNetto(R, i);
    if (!R.pt[i]) {
      R.pt[i] = Ruotone.MINIMO;
      R.secchi.push(i);
    }
  }
  R.s = 'esito';
  R.ps = [];
  const max = Math.max(0, ...(rnBonus(R) ? rnDentro(R) : rnSu(R, p)).map(i => R.mul[i]));
  if (max >= 12 && !rnBonus(R)) festa(); // nei bonus la festa arriva con il finale (Palco.finale)
  R.giu ? buzz() : max >= 12 ? jingle() : max ? good() : beep(220, 0.3, 'sine', 0.2);
};
const rnAvanti = R => {
  if (R.s !== 'esito') return;
  if (R.q + 1 >= R.di) return premia(R);
  R.q++;
  rnGiro(R);
};
const rnBeve = R => {
  if (S.rn.b === 'zero')
    return {
      chi: R.secchi.filter(P),
      t: `a zero: un sorso, e si riparte da ${Ruotone.MINIMO}`,
    };
  if (S.rn.b === 'bonus' && rnBonus(R))
    return {
      chi: rnGioca(R).filter(i => !R.gio[i][rnPosto(R)]),
      t: 'un sorso: non ci aveva puntato',
    };
  return { chi: [], t: '' };
};

/* la colonna a destra */
const rnNomi = (L, max = 24) => L.length === 1 || (L.length < 4 && NN(L).replace(/<[^>]*>/g, '').length <= max);
const rnMeglio = R => {
  const L = rnTutti(R),
    meglio = Math.max(0, ...L.map(i => rnNetto(R, i)));
  return { meglio, chi: L.filter(i => rnNetto(R, i) === meglio) };
};
const rnTitolo = R => {
  const p = R.f == null ? null : Ruotone.POSTI[rnPosto(R)],
    voce = R.b && rnVoce(R);
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      manca = w.filter(i => !(i in R.b.v)),
      n = w.length - manca.length;
    if (voce) return `Punta <b>${N(voce)}</b>`;
    if (!n) return R.q + 1 === R.di ? 'Ultimo giro: puntate' : 'Puntate dal telefono';
    if (manca.length && rnNomi(manca)) return `${manca.length > 1 ? 'Mancano' : 'Manca'} <b>${NN(manca)}</b>`;
    return n === 1 ? `Ha puntato uno su ${w.length}` : `Hanno puntato in ${n} su ${w.length}`;
  }
  if (R.s === 'via') return `<b>${N(R.ps[0])}</b>, gira!`;
  if (R.s === 'gira') return 'Gira…';
  if (R.s === 'esce') return p.x ? `Esce <b>${p.n}</b>` : `Bonus <b>${p.n}</b>!`;
  if (R.s === 'pacchi') return voce ? `<b>${N(voce)}</b>, che pacco?` : 'Scegliete un pacco';
  if (R.s === 'apre') return 'Si aprono i pacchi';
  if (R.s === 'tori') return voce ? `<b>${N(voce)}</b>, che toro?` : 'Scegliete un toro';
  if (R.s === 'corsa') return Palco.voce || 'Pronti, via!';
  if (R.s === 'lascia') return R.dop ? `Raddoppia! Ancora, <b>${N(R.ps[0])}</b>` : `<b>${N(R.ps[0])}</b>, lascia la pallina!`;
  if (R.s === 'cade') return 'Dove cade?';
  if (R.s === 'volo') return `Scendete con <b>×${Ruotone.TAPPE[R.k]}</b>?`;
  if (R.s === 'vola') return 'Tenetevi forte…';
  // esito: chi ci ha guadagnato di più
  const { meglio, chi } = rnMeglio(R);
  if (R.giu && !rnDentro(R).some(i => i in R.cash)) return `Il razzo cade: <b>×${Ruotone.CADE}</b>`;
  if (!meglio) return rnTutti(R).length ? 'Nessuno ci guadagna' : 'Nessuno ha puntato';
  return !rnNomi(chi, 16)
    ? `In ${chi.length} vincono <b>${Ruotone.numero(meglio)}</b>`
    : `<b>${NN(chi)}</b> ${chi.length > 1 ? 'vincono' : 'vince'} <b>${Ruotone.numero(meglio)}</b>`;
};
// i posti: i quattro numeri in una riga, sotto i quattro bonus, più grandi. A voce si toccano per puntare
const rnRiga = (R, s) => {
  const p = Ruotone.POSTI[s],
    voce = R.s === 'punta' && rnVoce(R),
    mio = voce && rnMia(R, voce)[s],
    L = R.s === 'punta' ? [] : rnSu(R, s).sort((a, b) => R.gio[b][s] - R.gio[a][s]),
    posti = p.x ? 2 : 3, // quante facce ci stanno
    max = L.length > posti ? posti - 1 : posti,
    uscito = R.f != null && R.s !== 'gira',
    dentro = `<span class="rnint">${p.x ? '' : Ruotone.figura(p.f)}<span class="rnnome"><b>${p.n}</b>${
      L.length
        ? `<span class="rnmessi">${L.slice(0, max).map(av).join('')}${L.length > max ? `<small>+${L.length - max}</small>` : ''}<small>${Ruotone.numero(Ruotone.somma(L.map(i => R.gio[i][s])))}</small></span>`
        : `<small>${p.x ? `${p.c} su 48` : `fino a ×${p.a}`}</small>`
    }</span></span>${mio ? `<b class="rnmio">${Ruotone.numero(mio)}</b>` : ''}`,
    c = `rnriga ${p.x ? '' : 'rnspeciale'}`;
  return voce
    ? `<button class="${c} ${mio ? 'piena' : ''}" style="--t:${p.t}" data-a="rnP" data-v="${s}" aria-label="${N(voce)}: ${R.fic} punti ${p.su}">${dentro}</button>`
    : `<div class="${c} ${uscito ? (rnPosto(R) === s ? 'uscita' : 'spenta') : ''}" style="--t:${p.t}">${dentro}</div>`;
};
// nei bonus: chi gioca, quanto ha puntato e a che punto è
const rnChi = R => {
  const L = rnDentro(R).sort((a, b) => R.den[b] - R.den[a]),
    max = 10,
    tanti = L.length > 5, // su due colonne le scritte sono corte
    stato = i => {
      // in tanti il volto sta già sotto il pacco scelto: qui serve spazio per il nome
      if (R.s === 'pacchi') return i in R.b.v ? (tanti ? '✓' : `pacco ${R.b.v[i] + 1}`) : tanti ? '' : 'sceglie…';
      if (R.s === 'apre') return tanti ? '' : `pacco ${R.sc[i] + 1}`;
      if (R.s === 'tori') return i in R.b.v ? (tanti ? '✓' : Ruotone.TORI[R.b.v[i]].n) : tanti ? '' : 'sceglie…';
      if (R.s === 'corsa') return tanti ? '' : Ruotone.TORI[R.sc[i]].n;
      if (i in R.cash) return tanti ? `×${R.cash[i]}` : `sceso con ${Ruotone.numero(R.cash[i] * R.den[i])}`;
      if (R.s === 'volo') return i in R.b.v ? (tanti ? '✓' : 'ha deciso') : tanti ? '' : 'decide…';
      return R.s === 'vola' && !tanti ? 'a bordo' : '';
    };
  return `<div class="rnchi ${tanti ? 'due' : ''}">${L.slice(0, max)
    .map(
      i =>
        `<div class="${i in R.cash ? 'giu' : ''}">${av(i)}<span class="g">${N(i)}</span><small>${stato(i)}</small><b>${Ruotone.numero(R.den[i])}</b></div>`,
    )
    .join('')}</div>${L.length > max ? mid(`e altri ${L.length - max}`, 'mu') : ''}`;
};
const RN_SPIEGA = {
  pacchi: 'Dentro c’è per quanto si moltiplicano i tuoi punti, da 1 a 25.',
  lascia: 'Moltiplica i punti di tutti. Su «Doppio» raddoppiano le caselle e si rilancia.',
  tori: 'Chi arriva primo moltiplica per 20, secondo per 8, terzo per 3, quarto per 1.',
  volo: `Chi scende prende il premio. Chi resta: metà delle volte sale, metà cade e prende ×${Ruotone.CADE}.`,
};
const rnSotto = R => {
  if (R.s === 'punta') {
    const w = chiVota(R.b),
      n = w.filter(i => i in R.b.v).length,
      voce = rnVoce(R),
      voci = w.filter(i => !tel(i)),
      mia = voce && rnMia(R, voce),
      messi = voce && Ruotone.somma(mia),
      ha = voce && rnHa(R, voce);
    return `${
      voce && voci.length > 1 && voci.length < 13
        ? `<div class="row soloav">${voci.map(i => `<button class="chip ${i in R.b.v ? 'fatta' : ''}" data-a="man" data-v="${i}" aria-pressed="${i === voce}" aria-label="${N(i)}">${av(i)}</button>`).join('')}</div>`
        : ''
    }${
      voce
        ? `<div class="row"><span class="mu">Ha ${punti(ha)}. Ogni tocco</span>${seg(
            'rnF',
            Ruotone.FICHES.map(x => [x, x]),
            R.fic,
          )}${messi ? btn('rnN', 'Togli', 'sm') : rnSolita(R, voce) ? btn('rnR', 'Come prima', 'sm') : ''}</div>`
        : ''
    }<div class="row">${voce && messi ? btn('rnO', `Punta ${Ruotone.numero(messi)}`, 'pri') : ''}${btn('chiudiV', n ? `Si gira: ${n} di ${w.length}` : 'Si gira', !voce && n === w.length ? 'pri' : '')}</div>`;
  }
  if (R.s === 'via') return btn('rnG', 'Gira la ruota', 'pri');
  if (R.s === 'pacchi' || R.s === 'tori') return `<p class="mid mu">${RN_SPIEGA[R.s]}</p>`;
  if (R.s === 'lascia') return `<p class="mid mu">${RN_SPIEGA.lascia}</p>${btn('rnL', 'Lascia la pallina', 'pri')}`;
  if (R.s === 'volo') {
    const voci = chiVota(R.b)
        .filter(i => !tel(i) && !(i in R.b.v))
        .slice(0, 2),
      premio = i => Ruotone.numero(R.den[i] * Ruotone.TAPPE[R.k]);
    return `${
      voci.length
        ? voci
            .map(
              i =>
                `<span class="offerta rnvoce">${av(i)}<span>${N(i)}</span><button class="btn sm" data-a="rnS" data-v="${i}|1">Scende con ${premio(i)}</button><button class="btn sm" data-a="rnS" data-v="${i}|0">Resta</button></span>`,
            )
            .join('')
        : `<p class="mid mu">${RN_SPIEGA.volo}</p>`
    }`;
  }
  if (R.s !== 'esito') return '';
  const b = rnBeve(R),
    ultimo = R.q + 1 >= R.di;
  return `${b.chi.length ? `<p class="mid"><span>${ico('martini')} <b>${rnNomi(b.chi) ? NN(b.chi) : `In ${b.chi.length}`}</b> ${b.t}</span></p>` : ''}${row(btn('rnA', ultimo ? 'La classifica' : 'Prossimo giro', 'pri'), ultimo ? '' : altro(btn('rnX', 'Finiamo qui', 'sm')))}`;
};
G.ruotone = {
  n: 'Ruotone',
  sub: 'Numeri, bonus e fiches',
  min: 2,
  ic: 'loader-pinwheel',
  c: '#b3246b',
  cerca: 'ruota fortuna bonus moltiplicatore scommesse casinò betting fiches puntare pacchi pallina tori razzo game show',
  tv: 'Puntate sui numeri o sui bonus, poi si gira la ruota.',
  how: [
    `Partite tutti con ${Ruotone.PARTENZA} punti. A ogni giro mettete le fiches dal telefono: su un posto solo o su più di uno.`,
    'Se esce un numero, chi ci ha puntato moltiplica la puntata per quel numero.',
    `Metà della ruota sono bonus: quando ne esce uno si gioca tutti, con ${Ruotone.CASA} punti a testa della casa in più di quelli puntati lì.`,
    'Pacchi: ognuno sceglie il suo. Pallina: cade tra i chiodi, e può raddoppiare. Tori: scegliete chi vince la corsa. Razzo: il premio sale, scendete prima che cada.',
    `Chi resta a zero riparte da ${Ruotone.MINIMO} e beve un sorso, o gira su sé stesso se non beve.`,
    'Niente soldi: ogni posto rende in media quello che si punta. Alla fine 3 punti in classifica a chi ne ha di più, 2 al secondo, 1 al terzo.',
  ],
  telefoni: 1,
  squadre: 2,
  opz: () => [
    [
      'Quanti giri',
      'Circa un minuto a giro',
      seg(
        'rnQ',
        [6, 10, 15].map(n => [n, n]),
        S.rn.n,
      ),
    ],
    [
      'Chi beve un sorso',
      {
        zero: 'Chi finisce i punti',
        bonus: 'Quando esce un bonus, chi non ci aveva puntato',
        no: 'Si gioca solo per i punti',
      }[S.rn.b],
      seg(
        'rnB',
        [
          ['zero', 'Chi resta a zero'],
          ['bonus', 'Al bonus'],
          ['no', 'Nessuno'],
        ],
        S.rn.b,
      ),
    ],
    inFondo([
      'Chi gioca i bonus',
      S.rn.t === 'chi'
        ? 'Chi non ci aveva puntato guarda. Se non ci aveva puntato nessuno, entrano tutti'
        : `La casa mette ${Ruotone.CASA} punti a testa, in più di quelli puntati lì`,
      seg(
        'rnT',
        [
          ['tutti', 'Tutti'],
          ['chi', 'Chi ci ha puntato'],
        ],
        S.rn.t,
      ),
    ]),
  ],
  // nella pagina prima, al posto della figura: i quattro bonus
  testata: () =>
    `<div class="rnvetrina">${Ruotone.POSTI.slice(4)
      .map(p => `<div style="--t:${p.t}">${Ruotone.figura(p.f)}<b>${p.n}</b><small>fino a ×${p.a}</small></div>`)
      .join('')}</div>`,
  init: R => {
    Object.assign(R, {
      q: 0,
      di: S.rn.n,
      pt: {},
      pri: {},
      tiri: {},
      ang: rnd(48) * 7.5 + 3.75,
      fic: 10,
    });
    rnGiro(R);
  },
  fa: R => (R.s === 'lascia' ? 'lascia la pallina' : 'gira la ruota'),
  // dal telefono: le puntate posto per posto; il numero del pacco o del toro; 1 se si scende dal razzo, 0 se si resta
  vale: (R, v, i) => {
    if (R.b.type === 'rnP') return Number.isInteger(v) && v >= 0 && v < 15 ? v : undefined;
    if (R.b.type === 'rnS') return v === 1 || v === 0 ? v : undefined;
    if (R.b.type === 'rnR') return Number.isInteger(v) && v >= 0 && v < 4 ? v : undefined;
    if (!Array.isArray(v) || v.length !== Ruotone.POSTI.length || !v.every(x => Number.isInteger(x) && x >= 0 && x % 10 === 0))
      return;
    const n = Ruotone.somma(v);
    return n && n <= rnHa(R, i) ? [...v] : undefined;
  },
  finta: (R, i) => {
    if (R.b.type === 'rnP') return rnd(15);
    if (R.b.type === 'rnS') return rnd(2);
    if (R.b.type === 'rnR') return rnd(4);
    const v = rnVuota();
    for (let n = 1 + rnd(3); n--;) v[rnd(v.length)] += 10;
    return Ruotone.somma(v) <= rnHa(R, i) ? v : rnVuota().map((_, k) => (k ? 0 : 10));
  },
  // un bonus è un posto a parte: la sua scena sta dietro a tutta la pagina
  ambiente: R => (R.m && R.s !== 'fine' ? 'rnbonus' : ''),
  view: R => {
    if (R.s === 'fine') return garaFine(R, 'Altra partita');
    const netti = Object.fromEntries(
      rnTutti(R)
        .map(i => [i, rnNetto(R, i)])
        .filter(x => x[1] > 0),
    );
    return `<div class="rng ${R.m ? 'mondo' : ''} ${here().every(p => tel(p.id)) ? '' : 'avocern'} ${conFascia() ? 'strettarn' : ''}"><div id="rnPosto"></div><div class="rndx">${R.b?.corre ? time('breve') : `<p class="mid mu">Giro ${R.q + 1} di ${R.di}</p>`}<p class="big l" role="status">${rnTitolo(R)}</p>${
      R.s === 'esito'
        ? `<div class="rnvetro">${graduatoria(R, (R.m ? 5 : 7) - !!rnBeve(R).chi.length, netti)}</div>`
        : R.m
          ? rnChi(R)
          : `<div class="rntab">${Ruotone.POSTI.map((_, s) => rnRiga(R, s)).join('')}</div>${S.prova && R.s === 'punta' ? mid('In prova i bonus escono più spesso, per farveli vedere', 'mu') : ''}`
    }<div class="rnsotto">${rnSotto(R)}</div></div></div>`;
  },
  chiuso: (R, b) => {
    if (b.type === 'rn') {
      R.gio = b.v;
      Object.assign(R.pri, b.v);
      return rnVia(R);
    }
    if (b.type === 'rnP') {
      // i premi si mettono nei pacchi solo adesso; chi non ha scelto prende un pacco a caso
      R.sc = Object.fromEntries(rnDentro(R).map(i => [i, b.v[i] ?? rnd(15)]));
      R.pac = mix(Ruotone.PACCHI);
      rnDentro(R).forEach(i => (R.mul[i] = R.pac[R.sc[i]]));
      R.s = 'apre';
      return;
    }
    if (b.type === 'rnR') {
      // chi arriva prima si estrae solo adesso; chi non ha scelto ha un toro a caso
      R.sc = Object.fromEntries(rnDentro(R).map(i => [i, b.v[i] ?? rnd(4)]));
      R.arr = mix([0, 1, 2, 3]);
      R.s = 'corsa';
      return;
    }
    // chi non sceglie scende
    for (const i of rnBordo(R)) if (b.v[i] !== 0) R.cash[i] = Ruotone.TAPPE[R.k];
    if (!rnBordo(R).length) return rnConti(R);
    Object.assign(R, { s: 'vola', su: rnd(2) });
  },
  dopo: R => R.s !== 'fine' && Palco.monta(R),
  telVoto: (R, i) => {
    if (R.b.type === 'rn') return { ha: rnHa(R, i), pr: rnSolita(R, i) };
    if (R.b.type === 'rnS') return { p: R.den[i], ta: R.k };
    return { p: R.den[i] };
  },
  tel: (R, i) => {
    if (R.s === 'fine') return { v: 'attesa', t: miaPosizione(R, i), s: 'Partita finita.' };
    if (R.ps[0] === i && R.s === 'via')
      return {
        v: 'rnG',
        k: `v${R.id}.${R.q}`,
        t: 'Gira la ruota!',
        a: Math.round(R.ang),
        b: [['rnG', '', 'Gira la ruota', 'pri']],
      };
    if (R.ps[0] === i && R.s === 'lascia')
      return {
        v: 'rnL',
        k: `c${R.id}.${R.q}.${R.dop}`,
        t: R.dop ? 'Raddoppia! Ancora' : 'Lascia la pallina!',
        b: [['rnL', '', 'Lascia la pallina', 'pri']],
      };
    const den = R.den?.[i],
      mia = R.gio?.[i] || (den && rnVuota());
    if (!mia)
      return {
        v: 'attesa',
        t: 'Ruotone',
        s: R.s === 'esito' ? miaPosizione(R, i) : 'Questo giro lo guardi.',
      };
    // finché gira niente messaggi in più: la stessa schermata dalla spinta allo spicchio uscito
    const p = R.s === 'gira' || R.s === 'via' ? null : rnPosto(R);
    return {
      v: 'rnV',
      lib: 1, // si guarda e basta: se il telefono si scollega non lo si aspetta
      gio: mia,
      ...(p != null && { p }),
      ...(den && { den }),
      ...(R.s === 'esce' && den && { entra: 1 }),
      ...(R.s === 'apre' && den && { pac: R.sc[i] + 1 }),
      ...(R.s === 'corsa' && den && { re: R.sc[i] }),
      ...(R.m === 'razzo' && den && R.s !== 'esito' && { sceso: R.cash[i] || 0 }),
      ...(R.s === 'esito' && {
        fine: 1,
        mul: den || mia[p] ? R.mul[i] : 0,
        vin: R.vin[i],
        ha: R.pt[i],
        pos: posto(R, i),
        zero: R.secchi.includes(i) ? 1 : 0,
        beve: rnBeve(R).chi.includes(i) ? 1 : 0,
      }),
    };
  },
  // se va via chi doveva girare o lasciare la pallina, tocca a un altro
  uscito: (R, via) => {
    if (!via(R.ps[0])) return;
    if (R.s === 'via') rnVia(R);
    if (R.s === 'lascia') rnLascia(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  rnQ: v => {
    S.rn.n = +v;
  },
  rnB: v => (S.rn.b = v),
  rnT: v => (S.rn.t = v),
  rnF: v => {
    S.R.fic = +v;
  },
  // a voce: un tocco su un posto ci mette una fiche; se non bastano i punti, quelli che restano
  rnP: v => {
    const R = S.R,
      i = R.b?.type === 'rn' && rnVoce(R);
    if (!i) return;
    const mia = (R.boz[i] = [...rnMia(R, i)]),
      n = Math.min(R.fic, rnHa(R, i) - Ruotone.somma(mia));
    if (n < 10) return say('Ha già puntato tutto');
    mia[+v] += n;
  },
  rnN: () => {
    const i = S.R.b?.type === 'rn' && rnVoce(S.R);
    if (i) S.R.boz[i] = rnVuota();
  },
  rnR: () => {
    const R = S.R,
      i = R.b?.type === 'rn' && rnVoce(R);
    if (i && rnSolita(R, i)) R.boz[i] = [...rnSolita(R, i)];
  },
  rnO: () => {
    const R = S.R,
      i = R.b?.type === 'rn' && rnVoce(R);
    if (!i || !votato(i, rnMia(R, i))) return;
    delete R.boz[i];
    R.man = null;
  },
  rnG: () => rnGira(S.R),
  rnK: v => {
    const R = S.R,
      i = (R.b?.type === 'rnP' || R.b?.type === 'rnR') && rnVoce(R);
    if (i) votato(i, +v);
  },
  rnL: () => rnCade(S.R),
  rnS: v => {
    const [i, si] = v.split('|');
    if (S.R.b?.type === 'rnS') votato(i, +si);
  },
  rnA: () => rnAvanti(S.R),
  rnX: () => S.R.s === 'esito' && premia(S.R),
});
