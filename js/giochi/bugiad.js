// Gioco: Bugiardo con i dadi. Ognuno ha cinque dadi sotto il bicchiere e li vede solo lui. A turno si dice quanti dadi di un certo numero
// ci sono in tutto, sempre di più di chi ha parlato prima, oppure «Bugiardo!»: si alzano i bicchieri e si contano. Chi ha torto perde una vita.
// Quello che ha in comune con le carte è in js/giochi/bugia-tavolo.js; il disegno di dadi e bicchieri in js/comune/bugiardo.js.
// R.dadi i dadi di ognuno, R.pu l'ultima puntata { k chi, n quanti, f di che numero }, R.sv { chi, da, es 1 se era «Esatto!», n quanti ce n'erano, ok }.
// R.re.va 1: gli uno valgono come tutto e c'è «Esatto!». R.re.meno 1: le vite sono i dadi, chi perde ne ha uno in meno.
// R.p: 'tira' tocca a R.t, 'svela' si alzano i bicchieri, 'esito' si contano, 'colpo' chi ha perso.
const bugdTot = R => R.dadi.reduce((a, d) => a + d.length, 0);
const bugdVale = (R, d, f) => d === f || (!!R.re.va && d === 1);
const bugdConta = (R, f) => R.dadi.flat().filter(d => bugdVale(R, d, f)).length;
const bugdMano = (R, k) => {
  R.nr++;
  Object.assign(R, {
    dadi: R.po.map((_, j) =>
      bugVivo(R, j) ? Array.from({ length: R.re.meno ? R.vite[j] : 5 }, () => 1 + rnd(6)).sort((a, b) => a - b) : [],
    ),
    pu: null,
    sv: null,
    bz: null,
    p: 'tira',
    t: k,
    mosse: 0,
    ev: '',
  });
  if (R.nr) R.tifaOk = 0;
  // i dadi che ballano nei bicchieri
  for (let i = 0; i < 14; i++) fruscio(i * 0.06, 0.4 + Math.random() * 0.3, 0.03, 1500 + Math.random() * 2200);
  toccaT(R, 3.4);
  if (R.end && !calm) R.end += 1000;
};
// si sale con i dadi, di qualunque numero, oppure con lo stesso numero di dadi e una faccia più alta. Più dei dadi in gioco non si può
const bugdLecita = (R, n, f) =>
  R.p === 'tira' &&
  Number.isInteger(n) &&
  Number.isInteger(f) &&
  f > 0 &&
  f < 7 &&
  n > 0 &&
  n <= bugdTot(R) &&
  (!R.pu || n > R.pu.n || (n === R.pu.n && f > R.pu.f));
const bugdCima = R => !!R.pu && R.pu.n === bugdTot(R) && R.pu.f === 6;
// la puntata da cui si parte: all'inizio quello che ci si aspetta, poi un dado in più
const bugdMinima = R => {
  if (!R.pu) return [Math.max(1, Math.round(bugdTot(R) / 6)), 2];
  const { n, f } = R.pu;
  return n < bugdTot(R) ? [n + 1, f] : [n, Math.min(6, f + 1)];
};
const bugdPunta = (R, n, f) => {
  if (R.g !== 'bugiad' || R.s !== 'gioco' || !bugdLecita(R, n, f)) return;
  R.pu = { k: R.t, n, f };
  R.ult[latoT(R, R.t)] = R.t;
  R.bz = null;
  R.mosse++;
  beep(330 + Math.min(n, 12) * 25, 0.08, 'sine', 0.2);
  beep(500 + Math.min(n, 12) * 25, 0.1, 'sine', 0.16, 0.08);
  R.t = bugDopo(R, R.t);
  toccaT(R, 1.8 + Math.random() * 1.6);
};
const bugdPuo = (R, k) => R.p === 'tira' && !!R.pu && k === R.t && bugVivo(R, k) && bugContro(R, k, R.pu.k);
const bugdChiama = (R, k, es = 0) => {
  if (R.g !== 'bugiad' || R.s !== 'gioco' || !bugdPuo(R, k) || (es && !R.re.va)) return;
  const n = bugdConta(R, R.pu.f);
  // ok: chi ha chiamato aveva ragione
  R.sv = { chi: k, da: R.pu.k, es, n, ok: es ? n === R.pu.n : n < R.pu.n };
  R.t = k;
  R.p = 'svela';
  R.mosse++;
  R.tifaOk = 0;
  beep(420, 0.1, 'square', 0.2);
  beep(es ? 560 : 300, 0.22, 'square', 0.2, 0.1);
  clock(calm ? 0.4 : 1.9);
};
const bugdEsito = R => {
  R.p = 'esito';
  R.mosse++;
  // un colpetto per ogni dado che vale
  if (!calm) for (let i = 0; i < R.sv.n; i++) beep(420 + i * 30, 0.05, 'sine', 0.2, 0.15 + i * BUGD_PASSO);
  clock(calm ? 1.6 : 3 + R.sv.n * BUGD_PASSO);
};
const BUGD_PASSO = 0.16;
const bugdChiPerde = R => {
  const { chi, da, es, ok } = R.sv;
  if (es && ok) return bugVivi(R).filter(k => bugContro(R, k, chi));
  return [ok ? da : chi];
};
// ricomincia chi ha perso; se «Esatto!» era giusto, chi l'ha detto
const bugdRiparte = R => (R.sv.ok && !R.sv.es ? R.sv.da : R.sv.chi);
/* il computer: quanto è probabile che ce ne siano almeno n, con i dadi che vede */
const bugdProb = (R, k, n, f, esatti) => {
  const mie = R.dadi[k].filter(d => bugdVale(R, d, f)).length,
    u = bugdTot(R) - R.dadi[k].length,
    p = R.re.va && f !== 1 ? 1 / 3 : 1 / 6,
    m = n - mie;
  if (m > u) return 0;
  let c = (1 - p) ** u,
    s = 0;
  for (let i = 0; i <= u; i++) {
    if (esatti ? i === m : i >= m) s += c;
    c *= ((u - i) / (i + 1)) * (p / (1 - p));
  }
  return Math.min(1, s);
};
const bugdPensa = R => {
  const k = R.t,
    tot = bugdTot(R);
  if (R.pu) {
    // chi punta di solito qualcosa in mano ce l'ha
    const p = Math.min(1, bugdProb(R, k, R.pu.n, R.pu.f) * 1.25);
    if (bugdCima(R) || Math.random() < (0.42 - p) * 3) return bugdChiama(R, k);
    if (R.re.va && bugdProb(R, k, R.pu.n, R.pu.f, 1) > 0.3 && p < 0.75 && Math.random() < 0.3) return bugdChiama(R, k, 1);
  }
  const da = R.pu?.n || Math.max(1, Math.round(tot / 6)),
    L = [];
  for (let n = da; n <= Math.min(tot, da + 2); n++)
    for (let f = 1; f < 7; f++)
      if (bugdLecita(R, n, f))
        L.push([bugdProb(R, k, n, f) - (n - da) * 0.06 + Math.random() * 0.22 - (f === 1 && R.re.va ? 0.1 : 0), n, f]);
  if (!L.length) return bugdChiama(R, k);
  L.sort((a, b) => b[0] - a[0]);
  if (R.pu && L[0][0] < 0.3 && Math.random() < 0.75) return bugdChiama(R, k);
  bugdPunta(R, L[0][1], L[0][2]);
};
/* il tavolo */
const bugdScena = (R, t) => {
  const n = R.po.length,
    poco = t.w < 420 && n > 5,
    d = Math.min(t.h * (n > 6 ? 0.058 : 0.07), t.w * (t.w < 420 ? 0.055 : n > 6 ? 0.04 : 0.05)),
    ch = Math.min(t.h * 0.23, t.w * 0.17),
    cx = t.w / 2,
    cy = t.h / 2,
    fine = R.s === 'fine',
    colpo = R.p === 'colpo' && !fine,
    folla = colpo && R.pen.length > 2,
    aperti = R.p !== 'tira',
    esito = R.p === 'esito',
    pezzi = [];
  let conta = 0;
  R.po.forEach((_, i) => {
    const q = sedia(t, n, i, { alta: d * 2.5, larga: d * 3.4, orario: 1, piedi: piediT(t, n) }),
      tocca = R.p === 'tira' ? R.t === i : colpo ? R.pen.some(x => x.b === i) : R.sv?.chi === i,
      m = q.mano(0),
      // in tanti, chi è di lato ha i dadi più verso il centro: così non toccano quelli dell'angolo e si vede di chi sono
      stacco = q.lat && n > 7 && t.w >= 420 ? Math.max(-d, Math.min(d, cy - m.y)) : 0;
    pezzi.push({ ...bugNome(R, i, q, tocca && !fine, poco), o: folla && t.w < 420 ? 0 : 1 });
    if (fine || !R.dadi[i].length) return;
    pezzi.push({
      id: 'd' + i,
      // di lato i dadi in fila sono più larghi che alti; su un telefono in verticale stanno sotto il nome
      ...(t.w < 420 && q.lat && !poco
        ? { x: q.px, y: q.py + 50 + d * 1.4 }
        : { x: m.x + q.nx * d * 1.1, y: m.y + q.ny * d * 0.2 + stacco }),
      o: folla ? 0 : 1,
      k: `bugmano ${esito ? 'conta' : ''}`,
      // coperti: sulla TV non c'è scritto niente di quello che c'è sotto
      h: `<div style="--d:${d.toFixed(1)}px">${
        aperti
          ? `${R.dadi[i]
              .map(x => {
                const si = (esito || colpo) && bugdVale(R, x, R.pu.f);
                return `<span class="${si ? 'si' : ''}" ${si ? `style="--q:${(0.15 + conta++ * BUGD_PASSO).toFixed(2)}s"` : ''}>${Bugia.dado(x, R.re.va)}</span>`;
              })
              .join('')}${R.p === 'svela' ? Bugia.bicchiere('alza') : ''}`
          : Bugia.bicchiere(R.mosse ? '' : 'scuote')
      }</div>`,
      z: 8,
    });
  });
  const c = ch * Mazzo.FORMA.n;
  if (fine) return { c, carte: [], pezzi: [...pezzi, bugVincePezzo(R, t, cx, cy)], apre: false };
  if (colpo) pezzi.push(bugPenaPezzo(R, t, cx, cy));
  else
    pezzi.push({
      id: 'neon',
      x: cx,
      y: cy,
      k: `bugneon bugdici ${R.mosse ? '' : 'accende'} ${esito ? (R.sv.n >= R.pu.n ? 'si' : 'no') : ''}`,
      h: esito
        ? `<span style="--q:${(0.3 + R.sv.n * BUGD_PASSO).toFixed(2)}s"><small>Ce ${R.sv.n === 1 ? 'n’è' : 'ne sono'}</small><b><u>${R.sv.n}</u><i>×</i>${Bugia.dado(R.pu.f, R.re.va)}</b><small>${N(R.po[R.pu.k])} aveva detto ${R.pu.n}</small></span>`
        : R.pu
          ? `<span><small>${N(R.po[R.pu.k])} dice</small><b><u>${R.pu.n}</u><i>×</i>${Bugia.dado(R.pu.f, R.re.va)}</b></span>`
          : `<span><small>In gioco</small><b>${bugdTot(R)} dadi</b></span>`,
      z: 50,
    });
  return { c, carte: [], pezzi, apre: R.mosse === 0 };
};
// da soli davanti alla TV: i dadi si vedono, la puntata si sceglie con i pulsanti
const bugdTasti = R => {
  const k = R.t;
  if (!sullaTv(R.po[k])) return '';
  if (manoSegreta(R)) return manoTv(R, '', []);
  const [n, f] = R.bz || bugdMinima(R),
    ok = bugdLecita(R, n, f);
  return `<div class="tvmano bugtv"><div class="bugmiei">${R.dadi[k].map(x => Bugia.dado(x, R.re.va)).join('')}</div>${
    bugdCima(R)
      ? ''
      : `<div class="bugquanti"><button class="tondo" data-a="bugN" data-v="-1" ${n < 2 ? 'disabled' : ''} aria-label="Un dado in meno">${ico('minus')}</button><b class="cifre">${n}</b><button class="tondo" data-a="bugN" data-v="1" ${n >= bugdTot(R) ? 'disabled' : ''} aria-label="Un dado in più">${ico('plus')}</button></div><div class="bugfacce">${[
          1, 2, 3, 4, 5, 6,
        ]
          .map(
            x =>
              `<button data-a="bugF" data-v="${x}" aria-pressed="${x === f}" aria-label="${Bugia.FACCE[x][0]}">${Bugia.dado(x, R.re.va)}</button>`,
          )
          .join(
            '',
          )}</div>${row(`<button class="btn pri" data-a="bugP" data-v="${k}|${n * 10 + f}" ${ok ? '' : 'disabled'}>${ok ? `Di’ ${Bugia.quanti(n, f)}` : 'Devi dire di più'}</button>`)}`
  }${bugdPuo(R, k) ? row(btn('bugD', 'Bugiardo!', bugdCima(R) ? 'pri' : '', k), R.re.va ? btn('bugE', 'Esatto!', '', k) : '') : ''}</div>`;
};
const bugdLato = R => {
  if (R.s === 'fine') return bugFineLato(R);
  if (R.p === 'colpo') return bugPenaLato(R);
  if (R.p === 'svela')
    return `${big(`${N(R.po[R.sv.chi])}: ${R.sv.es ? '«Esatto!»' : '«Bugiardo!»'}`, 'l')}${mid(R.sv.es ? `Per vincere devono essere proprio ${R.pu.n}` : `Se ce ne sono almeno ${R.pu.n}, perde ${N(R.po[R.sv.chi])}`, 'mu')}`;
  if (R.p === 'esito') {
    const a = N(R.po[R.sv.da]),
      b = N(R.po[R.sv.chi]);
    return `${big(R.sv.es ? (R.sv.ok ? `${b} ha ragione` : `${b} ha torto`) : R.sv.ok ? `${a} mentiva` : `${a} aveva ragione`, 'l')}${mid(`${Bugia.dadi(R.sv.n)} su ${bugdTot(R)}${R.re.va && R.pu.f !== 1 ? ', con gli uno' : ''}`, 'mu')}`;
  }
  return `${turnoT(R)}<p class="mid evento">${bugdTot(R)} dadi in gioco${R.re.va ? '. Gli uno valgono sempre' : ''}</p>${bugdCima(R) ? mid('Più di così non si può dire: deve dubitare', 'mu') : ''}${bugdTasti(R)}`;
};
/* il telefono (js/telefono/bugiad.js) */
const bugdTel = (R, id) => {
  if (R.s === 'set')
    return R.po.includes(id)
      ? attendi('Giochi anche tu', 'Tra poco arrivano i dadi. Guarda la TV.')
      : attendi('Per ora fai il tifo', 'Poi entri tu al posto di chi perde.');
  const k = seduto(R, id);
  if (R.s === 'fine') {
    const l = k < 0 ? R.tifo[id] : latoT(R, k);
    return attendi(l === R.vince ? 'Hai vinto!' : `Vince ${chiLato(R, R.vince)}`, 'Bella partita.');
  }
  const chi = R.p === 'tira' ? `Tocca a ${name(R.po[R.t])}` : 'Guarda la TV',
    detto = R.pu ? `${name(R.po[R.pu.k])}: ${Bugia.quanti(R.pu.n, R.pu.f)}` : 'Nessuno ha ancora parlato',
    comune = { m: 'b', g: [G.bugiad.ic, G.bugiad.c, 'bugiad'], tav: [], tx: detto, aiuto: 'bugiad', ar: { va: R.re.va } };
  if (k < 0) return pubblicoTel(R, id, { ...comune, t: chi, s: `${bugdTot(R)} dadi in gioco.` });
  const pena = bugPenaTel(R, k);
  if (pena) return pena;
  if (!bugVivo(R, k)) return attendi('Sei fuori', `${chi}. Guarda la TV.`);
  const mio = R.p === 'tira' && R.t === k,
    cima = mio && bugdCima(R),
    f = {
      ...comune,
      v: 'bugdadi',
      h: R.dadi[k],
      va: R.re.va,
      tot: bugdTot(R),
      pu: R.pu && [R.pu.n, R.pu.f, name(R.po[R.pu.k])],
      vt: [R.vite[k], R.re.pe, R.re.meno],
      b: bugdPuo(R, k) ? [['bugD', k, 'Bugiardo!', cima ? 'pri' : ''], ...(R.re.va ? [['bugE', k, 'Esatto!', '']] : [])] : [],
    };
  if (!mio)
    return {
      ...f,
      k: `en${R.id}.${R.nr}.${R.mosse}`,
      t:
        R.p === 'tira'
          ? chi
          : R.sv.da === k
            ? `${name(R.po[R.sv.chi])} non ti crede`
            : R.sv.chi === k
              ? 'Vediamo'
              : 'Si alzano i bicchieri',
      s: R.p === 'tira' ? '' : 'Guarda la TV.',
      lib: 1,
    };
  return {
    ...f,
    k: `em${R.id}.${R.nr}.${R.mosse}`,
    t: 'Tocca a te',
    s: cima ? 'Più di così non si può dire: devi dubitare.' : R.pu ? 'Di’ di più, o non crederci.' : 'Cominci tu.',
    ...(cima ? {} : { n: ['bugP', 11, bugdTot(R) * 10 + 6, 1], da: bugdMinima(R) }),
    tu: 1,
  };
};

G.bugiad = {
  n: 'Bugiardo con i dadi',
  min: 2,
  prep: 1,
  telefoni: 1,
  sub: 'Dadi coperti e bugie',
  cerca: 'dadi bluff dubito bugia liar bar perudo bicchiere vite puntata esatto',
  ic: 'bicchiere',
  c: '#9a5f1c',
  tv: 'Di’ quanti dadi ci sono sotto tutti i bicchieri, e non farti beccare.',
  tempi: { s: 'Per parlare o dubitare', L: [15, 30, 60], base: 30 },
  parola: 'carte',
  dadi: 1, // in mano non ha carte ma dadi: cambia le frasi di js/tv/tavolo.js e js/tv/segreti.js
  base: { n: bugMax, sq: 0, pe: 2, va: 0 },
  // le squadre si preparano solo se si è scelto di giocare così
  get teams() {
    return bugSq('bugiad');
  },
  how: [
    'Cinque dadi a testa, sotto il bicchiere: i tuoi li vedi solo tu, sul telefono.',
    'Quando tocca a te di’ quanti dadi con lo stesso numero ci sono sotto tutti i bicchieri, per esempio «4 cinque». Devi sempre dire di più di chi ha parlato prima.',
    '«Di più» vuol dire più dadi, di qualunque numero, oppure gli stessi dadi con un numero più alto: dopo «4 cinque» vanno bene «5 due» o «4 sei».',
    'Non ci credi? Tocca «Bugiardo!»: si alzano i bicchieri e si contano. Se ce ne sono almeno quanti ne ha detti, perdi tu una vita. Se sono di meno, la perde chi ha parlato.',
    'Si hanno 2 vite. Chi le perde è fuori, e l’ultimo in piedi vince.',
    'Si gioca in 10 al massimo, anche a squadre. In classifica 3 punti a chi vince.',
  ],
  quanti: () => Math.min(bugMax(), Math.max(2, sceltaT('bugiad', 'n'))),
  opz: () => [
    [
      'Che cosa si perde',
      sceltaT('bugiad', 'pe') === 'd'
        ? 'Chi perde gioca con un dado in meno, senza dadi è fuori'
        : 'Cinque dadi per tutta la partita, senza vite sei fuori',
      segT('bugiad', 'pe', [
        [2, '2 vite'],
        [3, '3 vite'],
        ['d', 'Un dado'],
      ]),
    ],
    ...bugOpzSq('bugiad'),
    [
      'Le regole',
      sceltaT('bugiad', 'va') ? 'Gli uno valgono come ogni numero, e si può dire «Esatto!»' : 'Ogni dado vale per il suo numero',
      segT('bugiad', 'va', [
        [0, 'Base'],
        [1, 'Tradizionali'],
      ]),
    ],
    sorsoOpz('bugiad', 'Chi perde', 'Un sorso a chi perde una vita, se ha scelto di bere'),
  ],
  init: bugSiede,
  via: R => {
    bugInizia(R);
    bugdMano(R, R.primo);
  },
  view: R => (R.s === 'set' ? setView(R) : tavoloView(R, bugdLato(R), 'bugbar')),
  posti: 1, // chi gioca sta in piedi intorno al tavolo
  scena: bugdScena,
  tavola: (R, id) =>
    R.s !== 'gioco' ? null : Tavola.tavolo(R, id, i => [R.dadi[i].length ? Bugia.dadi(R.dadi[i].length) : '', bugRischio(R, i)]),
  dopo: Panno.monta,
  tel: (R, id) => (R.p === 'tira' && R.s === 'gioco' ? prestito(R, id, i => bugdTel(R, i)) : ridai(R, id) || bugdTel(R, id)),
  uscito: tavUscito,
  decide: ['tira'],
  senza: R => R.p === 'tira' && toccaT(R),
  dubita: bugdChiama,
  corr: bugCorr,
  corrFa: bugCorrFa,
  corrNota: 'Il numero sono le vite. Chi rientra prende i dadi dalla prossima mano.',
  end: R => {
    if (R.p === 'svela') return bugdEsito(R);
    if (R.p === 'esito')
      return bugPena(
        R,
        bugdChiPerde(R).map(k => [k, k]),
      );
    if (R.p === 'colpo') return bugAvanti(R, bugdRiparte(R), bugdMano);
    if (!robot(R.po[R.t])) say('Tempo scaduto: ha giocato il computer');
    bugdPensa(R);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  // la puntata è quanti × 10 + faccia. Prima della | c'è chi ha il telefono, che può averlo prestato: tocca comunque a R.t
  bugP: v => {
    const x = +v.split('|')[1];
    bugdPunta(S.R, Math.floor(x / 10), x % 10);
  },
  bugE: k => bugdChiama(S.R, +k, 1),
  bugN: v => {
    const R = S.R,
      [n, f] = R.bz || bugdMinima(R);
    R.bz = [Math.min(bugdTot(R), Math.max(1, n + +v)), f];
  },
  bugF: f => {
    const R = S.R;
    R.bz = [(R.bz || bugdMinima(R))[0], +f];
  },
});
