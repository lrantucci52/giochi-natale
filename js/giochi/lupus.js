// Lupus in fabula: scelta del narratore, ruoli, notte ed eliminazioni.
// Racconta una persona che non gioca (modo 'narr', guidata passo per passo dal suo telefono o dal computer)
// oppure il sito (modo 'tel': tutti giocano e scelgono dal telefono).
// R.s: chi racconta, set ruoli, ruoli in segreto, notte, strega, alba, giorno, v1 sospettati, lampo, dif, v2, unico, sorte, rogo, fine.
// R.L: r ruolo di ognuno, vivi, notte, sc scelte dai telefoni, man scelte segnate dal narratore, passo e fatti chiamate della notte,
//      heal/pois pozioni, rogo ultimo mandato al rogo, storia, frase da leggere adesso. Il resto è in lupus-voto, lupus-guida, lupus-telefono.
const FACOLT = Object.keys(RUOLI).filter(k => !RUOLI[k].base);
const lupTel = () => S.lup.modo === 'tel';
const lupGente = () => (lupTel() ? conTel(here()) : here().filter(p => p.id !== S.lup.narr));
const lupAuto = () => {
  const c = S.lup,
    n = lupGente().length,
    r = CONSIGLIATI[Math.min(30, Math.max(5, n))];
  c.lupi = Math.min(r.lupi, Math.max(1, Math.floor(n / 3)));
  c.on = Object.fromEntries(FACOLT.map(k => [k, !!r[k]]));
  c.cust = false;
};
const lupConti = () => {
  const c = S.lup,
    n = lupGente().length,
    f = FACOLT.filter(k => c.on[k]).reduce((a, k) => a + RUOLI[k].q, 0);
  return { n, max: Math.max(1, Math.floor(n / 3)), cont: n - c.lupi - 2 - f };
};
const vivo = (R, i) => R.L.vivi.includes(i),
  diRuolo = (R, k) => R.L.vivi.filter(i => R.L.r[i] === k),
  eLupo = (R, i) => R.L.r[i] === 'lupo';
const morde = R => R.L.notte > 1 || !S.lup.calma; // la prima notte può essere senza vittima

/* la storia: una frase diversa per ogni momento; se racconta il sito, la legge anche a voce */
const racconta = (k, d = {}) => {
  const L = STORIA[k],
    usate = (S.used['lup-' + k] ||= []),
    buone = L.map((_, i) => i).filter(i => adatta(L[i])); // nella serata Soft niente battute sul sesso
  if (buone.every(i => usate.includes(i))) usate.splice(0, usate.length - 1);
  const libere = buone.filter(i => !usate.includes(i)),
    i = libere[rnd(libere.length)];
  usate.push(i);
  return (L[i].t || L[i]).replace(/\{(\w+)\}/g, (_, x) => d[x] ?? '');
};
const dico = (R, t) => {
  R.L.frase = t;
  if (lupTel() && S.lup.voce) parla(t);
};

const uccidi = (R, id, come) => {
  const L = R.L;
  if (!id || !vivo(R, id)) return;
  L.vivi = L.vivi.filter(i => i !== id);
  L.storia.push([id, come, L.notte]);
  if (L.r[id] === 'cacciatore') L.cac = id;
};
const lupVince = R => {
  const L = R.L,
    l = diRuolo(R, 'lupo').length,
    a = L.vivi.length - l,
    v = !l ? 'villaggio' : l >= a ? 'lupi' : null;
  return v && diRuolo(R, 'criceto').length ? 'criceto' : v;
};
const lupCheck = R => {
  if (R.L.cac) return false;
  const v = lupVince(R);
  if (!v) return false;
  basta(R);
  R.b = R.cv = null;
  R.s = 'fine';
  R.win = v;
  dico(R, racconta({ villaggio: 'vince_villaggio', lupi: 'vincono_lupi', criceto: 'vince_criceto' }[v]));
  const sq = i => ({ lupo: 'lupi', indemoniato: 'lupi', criceto: 'criceto' })[R.L.r[i]] || 'villaggio',
    w = R.ps.filter(i => P(i) && sq(i) === v),
    n = { villaggio: 1, lupi: 2, criceto: 3 }[v],
    narr = !lupTel() && P(S.lup.narr) ? [[S.lup.narr, 1]] : []; // chi racconta rinuncia a giocare: un punto lo merita
  R.vinc = w;
  award([...w.map(i => [i, n]), ...narr]);
  vittoria();
  return true;
};

/* la notte */
const nuovaNotte = R => {
  const L = R.L;
  L.notte++;
  Object.assign(L, { sc: {}, man: {}, morti: [], st: { v: [], ok: false }, vitt: null, gufo: null, passo: null, fatti: [] });
  R.s = 'notte';
  R.sel = [];
  dico(R, L.notte === 1 ? racconta('inizio') + ' ' + racconta('notte') : racconta('notte'));
  if (lupTel()) clock(R.ps.length > 14 ? 90 : 70);
  else basta(R);
  beep(220, 0.8, 'sine', 0.3);
};
// chi ha indicato un ruolo stanotte (i veggenti possono essere due, se il mitomane lo è diventato)
const scelte = (R, k) =>
  !diRuolo(R, k).length ? [] : (lupTel() ? diRuolo(R, k).map(i => R.L.sc[i]) : [R.L.man[k]]).filter(v => v && vivo(R, v));
const vittima = R => {
  if (!morde(R)) return null;
  const c = scelte(R, 'lupo'),
    // la più indicata; a pari voti decide la sorte
    n = i => c.filter(x => x === i).length,
    m = Math.max(0, ...c.map(n)),
    t = [...new Set(c)].filter(i => n(i) === m);
  return t.length ? t[rnd(t.length)] : null;
};
const risolvi = R => {
  const L = R.L,
    v = L.vitt,
    prima = [...L.vivi],
    g = L.notte > 1 && scelte(R, 'guardia')[0],
    st = diRuolo(R, 'strega').length ? L.st.v : [],
    cura = L.heal && v && st.includes('salva'),
    vel = L.pois && st.find(x => x[0] === 'x')?.slice(1),
    mit = L.notte === 2 && diRuolo(R, 'mitomane')[0],
    mt = mit && scelte(R, 'mitomane')[0],
    visti = scelte(R, 'veggente');
  L.gufo = scelte(R, 'gufo')[0] || null;
  if (cura) L.heal = false;
  if (vel) L.pois = false;
  if (v && v !== g && !cura && L.r[v] !== 'criceto') uccidi(R, v, 'notte');
  visti.filter(i => L.r[i] === 'criceto').forEach(i => uccidi(R, i, 'notte'));
  if (vel) uccidi(R, vel, 'notte');
  if (mit && vivo(R, mit)) {
    const e = mt && ['lupo', 'veggente'].includes(L.r[mt]) ? L.r[mt] : 'contadino';
    L.mito = { id: mit, e };
    if (e !== 'contadino') L.r[mit] = e;
  }
  L.morti = prima.filter(i => !L.vivi.includes(i));
  L.alba = `${racconta('alba')} ${
    L.morti.length > 1
      ? racconta('morte_piu', { nomi: names(L.morti) })
      : L.morti.length
        ? racconta('morte_una', { nome: name(L.morti[0]) })
        : racconta('nessun_morto')
  }`;
  R.s = 'alba';
  R.sel = [];
  basta(R);
  dico(R, L.alba + (L.cac ? ' ' + racconta('cacciatore', { nome: name(L.cac) }) : ''));
  [523, 659, 784].forEach((f, i) => beep(f, 0.4, 'sine', 0.25, i * 0.15));
};
const stregaO = (R, vitt = R.L.vitt) => [
  ...(R.L.heal && vitt && vivo(R, vitt) ? [['salva', lupTel() ? 'Salva la vittima' : `Salva ${name(vitt)}`]] : []),
  ...(R.L.pois ? R.L.vivi.filter(i => i !== diRuolo(R, 'strega')[0]).map(i => ['x' + i, `Elimina ${name(i)}`]) : []),
];
const vede = (R, id, v) => {
  const L = R.L;
  (L.visioni[id] ||= []).push(v);
  L.vis0[v] = eLupo(R, v);
};

/* pezzi di pagina */
const vivi = R =>
  `<div class="vota">${R.ps
    .filter(i => P(i))
    .map(i => (vivo(R, i) ? `<div class="vivo">${av(i)}${N(i)}</div>` : `<div class="fuori">${av(i)}${N(i)}</div>`))
    .join('')}</div>`;
const storia = R => (R.L.frase ? `<p class="storia">${esc(R.L.frase)}</p>` : '');
const cacciatore = R =>
  R.L.cac
    ? `<div class="card">${mid(`<b>${N(R.L.cac)}</b> era il cacciatore: chi porta con sé?`)}${tel(R.L.cac) && lupTel() ? '<p class="mu">Sceglie dal telefono, oppure toccate qui il nome.</p>' : ''}${pick(R.L.vivi.map(P), 'cac')}</div>`
    : '';
// la «i» di un ruolo: tutto quello che serve per capirlo, con un esempio
const ruoloEs = k => {
  const x = RUOLI[k];
  return `<h2>${x.n}</h2><p class="mu">Squadra: ${esc(x.sq)}</p><div class="carta">${[
    ['Chi è', x.chi],
    ['Che cosa fa', x.fa],
    ['Quando non fa niente', x.niente],
    ['Come lo viene a sapere', lupTel() ? x.tel : x.narr],
    ['Quando vince', x.vinci],
    ['Per esempio', x.es.join(' ')],
  ]
    .map(([t, y]) => `<p><b>${t}</b>${esc(y)}</p>`)
    .join('')}</div><form method="dialog"><button class="btn pri">Ho capito</button></form>`;
};
const lupChi = R => {
  const t = conTel(here()).length;
  if (R.f === 'nome')
    return `${big('Chi fa il narratore?', 'l')}${mid('Non gioca, ma guida tutti. Meglio qualcuno con il telefono collegato: così i segreti restano sul suo schermo.', 'mu')}${`<div class="row ${here().length > 14 ? 'many' : ''}" style="max-width:76rem">${[
      ...here(),
    ]
      .sort((a, b) => !!tel(b.id) - !!tel(a.id))
      .map(p => chip(p.id, 'lupN', p.id === S.lup.narr, tel(p.id) ? ico('smartphone') : ''))
      .join('')}</div>`}${btn('lupChi', 'Indietro', 'sm')}`;
  return `${big('Chi racconta la storia?', 'l')}<div class="opts scelte"><button class="opt" data-a="lupM" data-v="narr"><span class="icona" style="--g:#4b55d6">${ico('book-open')}</span><b>Uno di voi</b>Fa il narratore e non gioca. Lo schermo gli dice chi chiamare, che cosa leggere e che cosa toccare.</button><button class="opt" data-a="lupM" data-v="tel" ${t < 5 ? 'disabled' : ''}><span class="icona" style="--g:#2f9e4f">${ico('smartphone')}</span><b>Il sito</b>Giocate tutti. La storia va avanti da sola sulla TV e ognuno sceglie dal suo telefono.${t < 5 ? ` <span class="serve">Servono almeno 5 telefoni collegati: ${t ? `ora ${t > 1 ? 'sono' : 'è'} ${t}` : 'ora non ce ne sono'}.</span>` : ''}</button></div>`;
};
const lupSet = R => {
  const c = S.lup;
  if (!c.cust) lupAuto();
  const { n, max, cont } = lupConti(),
    senza = here().filter(p => !tel(p.id)),
    err =
      n < 5
        ? `Così giocate in ${n}: servono almeno 5 persone${lupTel() ? '' : ', oltre al narratore'}.`
        : c.lupi > max
          ? `In ${n} si può arrivare a ${max} ${max === 1 ? 'lupo' : 'lupi'}.`
          : cont < 1
            ? 'Troppi ruoli: deve restare almeno un contadino. Spegnine uno.'
            : '';
  const riga = (k, x) =>
      `<div><span class="g"><b>${RUOLI[k].n}</b><small>${esc(RUOLI[k].t)}${!RUOLI[k].base && c.on[k] && n < RUOLI[k].da ? ` <span style="color:var(--yw)">Consigliato da ${RUOLI[k].da} giocatori in su.</span>` : ''}</small></span><button class="inf" data-a="lupI" data-v="${k}" aria-label="${RUOLI[k].n}: spiegazione ed esempio">i</button>${x}</div>`,
    lock = `<span class="mu fisso">${ico('lock')}</span>`,
    sw = (a, on, t) =>
      `<label class="row sw-r">${t} <button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="" aria-label="${t}"></button></label>`;
  // i ruoli consigliati vanno già bene: si vedono, si toccano per sapere che cosa fanno e si cambiano solo se si vuole
  const via = err
      ? `<p class="mid" role="alert" style="color:var(--ac)">${err}</p>`
      : btn('lupVia', ico('play') + 'Avvia partita', 'pri grande'),
    ruoli = [
      ['lupo', c.lupi],
      ['veggente', 1],
      ['guardia', 1],
      ...FACOLT.filter(k => c.on[k]).map(k => [k, RUOLI[k].q]),
      ['contadino', Math.max(0, cont)],
    ];
  if (!R.altre && (n < 5 || !err))
    return `<div class="row"><span class="mu">Racconta</span>${lupTel() ? `<span class="chip">${ico('smartphone')} il sito</span>` : tag(c.narr)}${btn('lupChi', 'Cambia', 'sm')}</div>
  ${lupTel() && senza.length ? `<p class="rule">Senza telefono restano fuori: ${NN(senza.map(p => p.id))}.</p>` : ''}
  <div class="blocco lupr"><h3>I ruoli per ${n}</h3><div class="row">${ruoli.map(([k, q]) => `<button class="chip nudo" data-a="lupI" data-v="${k}">${RUOLI[k].n}${q > 1 ? ` <b>× ${q}</b>` : ''}</button>`).join('')}</div><p class="mu">Toccate un ruolo per sapere che cosa fa.</p><div class="row">${apriScelte('Cambia i ruoli')}</div></div>
  ${via}`;
  return `<div class="row"><span class="mu">Racconta</span>${lupTel() ? `<span class="chip">${ico('smartphone')} il sito</span>` : tag(c.narr)}${btn('lupChi', 'Cambia', 'sm')}</div>
  ${lupTel() && senza.length ? `<p class="rule">Senza telefono restano fuori: ${NN(senza.map(p => p.id))}.</p>` : ''}
  <div class="due inv"><div class="lista">${riga('lupo', `<button class="tondo" data-a="lupi" data-v="-1" aria-label="Un lupo in meno">${ico('minus')}</button><b class="quanti">${c.lupi}</b><button class="tondo" data-a="lupi" data-v="1" aria-label="Un lupo in più">${ico('plus')}</button>`)}${riga('veggente', lock)}${riga('guardia', lock)}${riga('contadino', `<b class="quanti">${Math.max(0, cont)}</b>`)}</div>
  <div class="lista r2">${FACOLT.map(k => riga(k, `<button class="sw" role="switch" aria-checked="${!!c.on[k]}" data-a="lupR" data-v="${k}" aria-label="${RUOLI[k].n}"></button>`)).join('')}</div></div>
  <div class="row">${sw('lupC', c.calma, 'Prima notte senza vittima')}${sw('lupF', c.fantasmi, 'Chi è fuori vota i sospettati')}${lupTel() && voce() ? sw('lupVo', c.voce, 'Voce che racconta') : ''}${c.cust ? btn('lupA', 'Torna ai ruoli consigliati', 'sm') : `<span class="mu">Ruoli consigliati per ${n}</span>`}</div>
  ${via}`;
};
const lupFine = R => {
  const L = R.L,
    come = i => {
      const x = L.storia.find(s => s[0] === i);
      return !x
        ? 'in gioco fino alla fine'
        : {
            notte: 'fuori la notte ',
            rogo: 'al rogo il giorno ',
            cacciatore: 'con il cacciatore, giorno ',
            via: 'ha lasciato, notte ',
          }[x[1]] + x[2];
    },
    ruolo = i =>
      L.mito?.id === i
        ? `Mitomane${L.mito.e === 'contadino' ? '' : ', poi ' + RUOLI[L.mito.e].n.toLowerCase()}`
        : RUOLI[L.r[i]].n;
  return `${mid('Hanno vinto', 'mu')}${big({ villaggio: 'Il villaggio', lupi: 'I lupi', criceto: 'Il criceto mannaro' }[R.win])}${storia(R)}<div class="row many" style="max-width:80rem">${R.ps
    .filter(i => P(i))
    .map(
      i =>
        `<span class="chip sorteDi ${R.vinc.includes(i) ? 'vince' : ''}">${av(i)}<span>${N(i)}<b>${ruolo(i)}</b><small>${come(i)}</small></span></span>`,
    )
    .join('')}</div>${again('Altra partita')}`;
};

G.lupus = {
  n: 'Lupus in fabula',
  prep: 1,
  sub: 'I lupi sono tra voi',
  ic: 'moon',
  c: '#4b55d6',
  tv: 'Di notte i lupi colpiscono. Di giorno scoprite chi sono.',
  cerca: 'lupi mannari villaggio narratore ruoli',
  min: 5,
  tempi: { s: 'Per discutere, di giorno', L: [60, 120, 180, 300], base: () => (here().length > 16 ? 120 : 180) },
  how: [
    'Scegliete chi racconta: uno di voi, che non gioca, oppure il sito. Poi i ruoli, e «Avvia partita». Ognuno riceve il suo ruolo in segreto, con la spiegazione.',
    'Di notte tutti chiudono gli occhi e il narratore chiama i ruoli uno alla volta: lo schermo gli dice chi chiamare e che cosa leggere. Se racconta il sito, ognuno sceglie dal telefono.',
    'Di giorno si scopre chi non si è svegliato e si discute per {tempo}.',
    'Ogni persona viva indica un sospettato. I due più votati vanno al ballottaggio, tre se c’è pari merito, e si difendono per 20 secondi.',
    'Votano gli altri: chi prende più voti va al rogo. In parità si rivota una volta, poi decide la sorte.',
    'Chi è eliminato non parla più e non svela il ruolo (tranne il cacciatore).',
    'Il villaggio vince se non restano lupi: 1 punto a testa. I lupi vincono quando sono almeno quanti gli altri vivi: 2 punti. Il criceto mannaro, se è ancora vivo, vince da solo: 3 punti. Il narratore prende sempre 1 punto.',
  ],
  init: R => {
    S.lup = { lupi: 1, on: {}, calma: true, fantasmi: false, voce: true, narr: null, modo: 'narr', cust: false, ...S.lup };
    if (!P(S.lup.narr) || P(S.lup.narr).off) S.lup.narr = null;
    R.s = 'chi';
    R.vis = {};
  },
  view: R => {
    const L = R.L;
    if (R.s === 'chi') return lupChi(R);
    if (R.s === 'set') return lupSet(R);
    if (R.s === 'ruoli') return guarda(R, 'lupNotte', 'Comincia la prima notte');
    if (R.s === 'fine') return lupFine(R);
    if (R.s === 'notte' && !lupTel()) {
      if (!narrTel()) return guidaTv(R);
      return `<div class="luna"></div>${big(`Notte ${L.notte}`)}${storia(R)}${mid(`Occhi chiusi. ${N(S.lup.narr)} chiama i ruoli uno alla volta.`, 'mu')}${btn('lupPc', 'Continua dal computer', 'sm')}`;
    }
    if (R.s === 'notte' || R.s === 'strega')
      return `<div class="luna"></div>${big(`Notte ${L.notte}`)}${storia(R)}${mid(R.s === 'strega' ? 'La notte sta per finire. Restate in silenzio.' : `In silenzio: scegliete sul telefono. Fatto da <b>${Object.keys(L.sc).filter(i => vivo(R, i)).length} su ${L.vivi.length}</b>`, 'mu')}${time()}${R.s === 'notte' ? btn('nFine', 'Chiudi la notte', 'sm') : ''}`;
    if (R.s === 'alba')
      return `${mid(`Mattina del giorno ${L.notte}`, 'mu')}${big(L.morti.length ? `${NN(L.morti)} non si ${L.morti.length > 1 ? 'svegliano' : 'sveglia'}` : 'Ci siete ancora tutti')}${storia(R)}${cacciatore(R)}${vivi(R)}${L.cac ? '' : btn('lupG', lupVince(R) ? 'Scopri chi ha vinto' : `Si discute: ${aParole(tempoDi('lupus'))}`, 'pri')}`;
    if (R.s === 'giorno')
      return `${big('Chi sono i lupi?', 'l')}${storia(R)}${time()}${vivi(R)}${row(btn('lupV1', 'Si vota', 'pri'), btn('lupSp', 'Dateci una spinta', 'sm'), pausa())}`;
    if (R.s === 'rogo')
      return `${mid('Il villaggio ha deciso', 'mu')}${big(L.ultimo ? `${N(L.ultimo)} va al rogo` : L.graziato ? `${N(L.graziato)} si salva` : 'Oggi nessuno va al rogo')}${storia(R)}${cacciatore(R)}${vivi(R)}${L.cac ? '' : btn('lupNotte', lupVince(R) ? 'Scopri chi ha vinto' : 'Cala la notte', 'pri')}`;
    return lupVotoView(R);
  },
  segreto: (R, id) => lupCarta(R, id),
  chiuso: (R, b) => lupConta(R, conta(b)),
  end: R => {
    if (R.s === 'notte') ACT.nFine();
    else if (R.s === 'strega') risolvi(R);
    else if (R.s === 'giorno') {
      buzz();
      ACT.lupV1();
    } else if (R.s === 'dif') {
      R.d++;
      buzz();
    } else if (R.s === 'lampo') {
      if (R.b) chiudiVoto();
      else ACT.contaF();
    } else if (R.s === 'sorte') ACT.rogo(R.scelto);
  },
  uscito: (R, via) => {
    const L = R.L;
    if (!lupTel() && via(S.lup.narr)) {
      S.lup.narr = null;
      if (!L) return start('lupus');
      if (R.s !== 'fine') {
        L.pc = true;
        say('Il narratore è uscito: si continua dal computer');
      }
    }
    if (!L || R.s === 'fine') return;
    const f = R.ps.filter(i => via(i) && vivo(R, i));
    if (!f.length) return;
    if (R.s === 'ruoli') {
      say('È cambiato chi gioca: scegliete di nuovo i ruoli');
      start('lupus');
      return;
    }
    f.forEach(i => {
      uccidi(R, i, 'via');
      if (L.cac === i) L.cac = null;
    });
    say(`${names(f)}: fuori dalla partita`);
    if (!lupCheck(R)) lupUscito(R, f);
  },
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  lupChi: () => {
    S.R.s = 'chi';
    S.R.f = null;
  },
  lupM: v => {
    S.lup.modo = v;
    if (!S.lup.cust) lupAuto();
    if (v === 'narr') S.R.f = 'nome';
    else S.R.s = 'set';
  },
  lupN: v => {
    S.lup.narr = v;
    S.R.s = 'set';
    if (!S.lup.cust) lupAuto();
  },
  lupI: v => {
    const d = $('#regole');
    d.innerHTML = ruoloEs(v);
    d.showModal();
    return 2;
  },
  lupi: v => {
    const c = S.lup;
    c.lupi = Math.min(lupConti().max, Math.max(1, c.lupi + +v));
    c.cust = true;
  },
  lupR: v => {
    S.lup.on[v] = !S.lup.on[v];
    S.lup.cust = true;
  },
  lupC: () => (S.lup.calma = !S.lup.calma),
  lupF: () => (S.lup.fantasmi = !S.lup.fantasmi),
  lupVo: () => {
    S.lup.voce = !S.lup.voce;
    parla(S.lup.voce ? 'Cala la notte. Chiudete gli occhi.' : '');
  },
  lupA: () => lupAuto(),
  lupVia: () => {
    const R = S.R,
      c = S.lup,
      { cont } = lupConti();
    R.ps = lupGente().map(p => p.id);
    const m = mix([
        ...Array(c.lupi).fill('lupo'),
        'veggente',
        'guardia',
        ...FACOLT.filter(k => c.on[k]).flatMap(k => Array(RUOLI[k].q).fill(k)),
        ...Array(cont).fill('contadino'),
      ]),
      r = {};
    R.ps.forEach((i, j) => (r[i] = m[j]));
    R.L = {
      r,
      orig: Object.keys(RUOLI).filter(k => m.includes(k)),
      vivi: [...R.ps],
      notte: 0,
      heal: true,
      pois: true,
      rogo: null,
      storia: [],
      sc: {},
      man: {},
      fatti: [],
      visioni: {},
      vis0: {},
      st: { v: [] },
      morti: [],
    };
    R.s = 'ruoli';
    R.vis = {};
  },
  lupNotte: () => {
    const R = S.R;
    if (R.s === 'ruoli' || !lupCheck(R)) nuovaNotte(R);
  },
  nFine: () => {
    const R = S.R,
      L = R.L;
    basta(R);
    L.vitt = vittima(R);
    if (lupTel() && L.orig.includes('strega') && morde(R)) {
      R.s = 'strega';
      clock(25);
    } else risolvi(R);
  },
  cac: v => {
    const R = S.R,
      L = R.L;
    if (!L.cac) return;
    L.cac = null;
    uccidi(R, v, 'cacciatore');
    if (R.s === 'alba') L.morti.push(v);
    buzz();
    dico(R, racconta('colpo_cacciatore', { nome: name(v) }));
  },
  lupG: () => {
    const R = S.R;
    if (lupCheck(R)) return;
    R.s = 'giorno';
    dico(R, racconta('discussione'));
    clock(tempoDi('lupus'));
  },
  lupSp: () => dico(S.R, racconta('spinte')),
});
