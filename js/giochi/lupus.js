// Lupus in fabula. Con i telefoni non serve un narratore; senza, il narratore usa il computer e gli altri chiudono gli occhi.
// R.L: r ruolo di ognuno, vivi, notte, sc scelte della notte, heal/pois pozioni, rogo ultimo mandato al rogo, storia.
const FACOLT = Object.keys(RUOLI).filter(k => !RUOLI[k].base);
const lupGente = () => (S.lup.modo === 'tel' ? conTel(here()) : here().filter(p => p.id !== S.lup.narr));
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
const lupRuolo = (R, id) => {
  const L = R.L,
    k = L.r[id],
    x = RUOLI[k],
    tuoi = R.ps.filter(i => i !== id && L.r[i] === k),
    e = [],
    notte = R.s === 'notte';
  if (k === 'lupo') {
    e.push(tuoi.length ? `Gli altri lupi: ${names(tuoi)}.` : 'Sei l’unico lupo.');
    if (notte) {
      e.push(morde(R) ? 'Scegli la vittima.' : 'Stanotte vi riconoscete soltanto: la scelta non ha effetto.');
      if (morde(R)) tuoi.filter(i => vivo(R, i) && L.sc[i]).forEach(i => e.push(`${name(i)} ha scelto ${name(L.sc[i])}.`));
    }
  }
  if (k === 'massoni' && tuoi.length) e.push(`L’altro massone è ${names(tuoi)}.`);
  if (k === 'veggente') (L.visioni[id] || []).forEach(v => e.push(`${name(v)} ${L.vis0[v] ? 'è un lupo' : 'non è un lupo'}.`));
  if (k === 'medium' && L.notte > 1 && L.rogo)
    e.push(`${name(L.rogo)}, l’ultima persona al rogo, ${L.eraLupo ? 'era un lupo' : 'non era un lupo'}.`);
  if (k === 'guardia' && notte && L.notte === 1) e.push('Stanotte la scelta non ha effetto.');
  if (k === 'mitomane' && notte && L.notte !== 2) e.push('La tua scelta conta solo la seconda notte.');
  return { l: `Squadra: ${x.sq}`, w: x.n, d: [x.t, ...e].join('\n') };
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
  R.b = null;
  R.s = 'fine';
  R.win = v;
  const sq = i => ({ lupo: 'lupi', indemoniato: 'lupi', criceto: 'criceto' })[R.L.r[i]] || 'villaggio',
    w = R.ps.filter(i => P(i) && sq(i) === v);
  R.vinc = w;
  give(w, { villaggio: 1, lupi: 2, criceto: 3 }[v]);
  jingle();
  return true;
};
const nuovaNotte = R => {
  const L = R.L;
  L.notte++;
  Object.assign(L, { sc: {}, man: {}, morti: [], st: { v: [], ok: false }, vitt: null, gufo: null, passo: 0 });
  R.s = 'notte';
  R.sel = [];
  if (S.lup.modo === 'tel') clock(60);
  else basta(R);
  beep(220, 0.8, 'sine', 0.3);
};
const scelta = (R, k) =>
  S.lup.modo === 'tel'
    ? diRuolo(R, k)
        .map(i => R.L.sc[i])
        .filter(Boolean)[0]
    : diRuolo(R, k).length
      ? R.L.man[k]
      : null;
const vittima = R => {
  if (!morde(R)) return null;
  if (S.lup.modo !== 'tel') return R.L.man.lupo || null;
  const c = diRuolo(R, 'lupo')
    .map(i => R.L.sc[i])
    .filter(Boolean);
  return c.length ? c[rnd(c.length)] : null;
};
const risolvi = R => {
  const L = R.L,
    v = L.vitt,
    prima = [...L.vivi],
    g = L.notte > 1 && scelta(R, 'guardia'),
    vg = scelta(R, 'veggente'),
    st = diRuolo(R, 'strega').length ? L.st.v : [],
    cura = L.heal && st.includes('salva'),
    vel = L.pois && st.find(x => x[0] === 'x')?.slice(1);
  L.gufo = scelta(R, 'gufo') || null;
  const mit = L.notte === 2 && diRuolo(R, 'mitomane')[0],
    mt = mit && scelta(R, 'mitomane');
  if (cura && v) L.heal = false;
  if (vel) L.pois = false;
  if (v && v !== g && !cura && L.r[v] !== 'criceto') uccidi(R, v, 'notte');
  if (vg && L.r[vg] === 'criceto') uccidi(R, vg, 'notte');
  if (vel) uccidi(R, vel, 'notte');
  if (mit && vivo(R, mit) && mt && ['lupo', 'veggente'].includes(L.r[mt])) {
    L.r[mit] = L.r[mt];
    if (L.r[mt] === 'lupo') L.nuovoLupo = mit;
  }
  L.morti = prima.filter(i => !L.vivi.includes(i));
  R.s = 'alba';
  R.sel = [];
  basta(R);
  [523, 659, 784].forEach((f, i) => beep(f, 0.4, 'sine', 0.25, i * 0.15));
  lupCheck(R);
};
const passi = R => {
  const L = R.L,
    n = L.notte,
    c = k => L.orig.includes(k);
  return [
    ['', 'È notte. Chiudete tutti gli occhi.'],
    n === 1 && c('massoni') && ['massoni', 'Massoni, aprite gli occhi e riconoscetevi. Poi chiudeteli.'],
    n > 1 &&
      c('medium') &&
      L.rogo && [
        'medium',
        'Medium, apri gli occhi e guarda la TV.',
        'info',
        `${N(L.rogo)} ${L.eraLupo ? 'era un lupo' : 'non era un lupo'}`,
      ],
    n > 1 && ['guardia', 'Guardia del corpo, apri gli occhi e indica chi proteggi.', 'pick'],
    ['veggente', 'Veggente, apri gli occhi e indica una persona.', 'pick'],
    [
      'lupo',
      morde(R) ? 'Lupi, aprite gli occhi e indicate la vittima.' : 'Lupi, aprite gli occhi e riconoscetevi. Poi chiudeteli.',
      morde(R) ? 'pick' : '',
    ],
    c('strega') && morde(R) && ['strega', 'Strega, apri gli occhi.', 'strega'],
    c('gufo') && ['gufo', 'Gufo, apri gli occhi e indica una persona.', 'pick'],
    n === 2 && c('mitomane') && ['mitomane', 'Mitomane, apri gli occhi e indica una persona.', 'pick'],
    ['', 'È giorno. Aprite gli occhi.', 'fine'],
  ].filter(Boolean);
};
const stregaO = R => [
  ...(R.L.heal && R.L.vitt ? [['salva', `Salva ${name(R.L.vitt)}`]] : []),
  ...(R.L.pois ? R.L.vivi.filter(i => i !== diRuolo(R, 'strega')[0]).map(i => ['x' + i, `Elimina ${name(i)}`]) : []),
];
const vivi = R =>
  `<div class="vota">${R.ps
    .filter(i => P(i))
    .map(i => (vivo(R, i) ? `<div class="vivo">${av(i)}${N(i)}</div>` : `<div class="fuori">${av(i)}${N(i)}</div>`))
    .join('')}</div>`;
const cacciatore = R =>
  R.L.cac
    ? `<div class="card">${mid(`${N(R.L.cac)} era il <b>cacciatore</b> e porta con sé una persona`)}${tel(R.L.cac) && S.lup.modo === 'tel' ? '<p class="mu">Sceglie dal telefono, oppure toccate qui il nome.</p>' : ''}${pick(R.L.vivi.map(P), 'cac')}</div>`
    : '';
G.lupus = {
  n: 'Lupus in fabula',
  sub: 'I lupi si nascondono tra voi',
  ic: 'moon',
  c: ['#4b55d6', '#141a4a'],
  tv: 'Di notte i lupi colpiscono. Di giorno scoprite chi sono.',
  min: 5,
  how: [
    'Scegliete i ruoli. Ognuno riceve il suo in segreto, con la spiegazione.',
    'Di notte tutti scelgono un nome sul telefono: ha effetto secondo il ruolo. Senza telefoni un narratore, che non gioca, legge il copione dal computer.',
    'Di giorno si scopre chi è stato eliminato e si discute per 3 minuti.',
    'Si vota: i due più indicati si difendono, poi gli altri scelgono chi mandare al rogo. Se è parità si rivota una volta.',
    'Chi è eliminato non parla più e non dice il suo ruolo. Solo il cacciatore si rivela.',
    'Il villaggio vince se non restano lupi: 1 punto a testa. I lupi vincono quando sono almeno quanti gli altri vivi: 2 punti. Il criceto mannaro, se è ancora vivo, vince da solo: 3 punti.',
  ],
  init: R => {
    S.lup ||= { lupi: 1, on: {}, calma: true, narr: null, modo: 'tel', cust: false };
    const c = S.lup;
    if (conTel(here()).length < 5) c.modo = 'narr';
    else if (!here().some(p => !p.tel)) c.modo = 'tel';
    if (!P(c.narr) || P(c.narr).off) c.narr = here().find(p => !p.tel)?.id || here()[0].id;
    R.s = 'set';
    R.vis = {};
    if (!c.cust) lupAuto();
  },
  view: R => {
    const c = S.lup,
      L = R.L;
    if (R.s === 'set') {
      if (!c.cust) lupAuto();
      const { n, max, cont } = lupConti(),
        senza = here().filter(p => !p.tel),
        t = conTel(here()).length,
        err =
          n < 5
            ? `Con ${c.modo === 'tel' ? 'il telefono' : 'un narratore'} giocate in ${n}: servono almeno 5 persone.`
            : c.lupi > max
              ? `In ${n} si può arrivare a ${max} ${max === 1 ? 'lupo' : 'lupi'}.`
              : cont < 1
                ? 'Troppi ruoli: deve restare almeno un contadino. Spegnine uno.'
                : '';
      const riga = (k, x) =>
          `<div><span class="g"><b>${RUOLI[k].n}</b><small>${RUOLI[k].t}${!RUOLI[k].base && c.on[k] && n < RUOLI[k].da ? ` <span style="color:var(--yw)">Consigliato da ${RUOLI[k].da} giocatori in su.</span>` : ''}</small></span>${x}</div>`,
        lock = `<span class="mu">${ico('lock')}</span>`;
      return `<div class="due inv"><div><div class="row l" style="margin-bottom:.9rem">${seg(
        'lupM',
        [
          ['tel', 'Con i telefoni'],
          ['narr', 'Con un narratore'],
        ],
        c.modo,
      )}</div>${c.modo === 'narr' ? `<div class="row l" style="margin-bottom:.9rem"><span>Il narratore è</span>${tag(c.narr)}${btn('lupW', c.apri ? 'Va bene' : 'Cambia', 'sm')}</div>` : senza.length ? `<p class="rule" style="text-align:left;margin-bottom:.9rem">${t} con il telefono. Restano fuori: ${NN(senza.map(p => p.id))}. Per farli giocare collegate il telefono o usate un narratore.</p>` : ''}
      ${c.apri && c.modo === 'narr' ? pick(here(), 'lupN', [c.narr]) : `<div class="lista">${riga('lupo', `<button class="tondo" data-a="lupi" data-v="-1" aria-label="Un lupo in meno">${ico('minus')}</button><b style="font-size:1.5rem;min-width:1.4ch;text-align:center">${c.lupi}</b><button class="tondo" data-a="lupi" data-v="1" aria-label="Un lupo in più">${ico('plus')}</button>`)}${riga('veggente', lock)}${riga('guardia', lock)}${riga('contadino', `<b style="font-size:1.5rem">${Math.max(0, cont)}</b>${lock}`)}</div>`}</div>
      <div><div class="lista r2">${FACOLT.map(k => riga(k, `<button class="sw" role="switch" aria-checked="${!!c.on[k]}" data-a="lupR" data-v="${k}" aria-label="${RUOLI[k].n}"></button>`)).join('')}</div></div></div>
      <div class="row"><label class="row" style="gap:.7rem">Prima notte senza vittima <button class="sw" role="switch" aria-checked="${c.calma}" data-a="lupC" data-v="" aria-label="Prima notte senza vittima"></button></label>${c.cust ? btn('lupA', 'Ripristina i consigliati', 'sm') : `<span class="mu">Numeri consigliati per ${n} giocatori</span>`}</div>${err ? `<p class="mid" role="alert" style="color:var(--ac)">${err}</p>` : btn('lupVia', 'Distribuisci i ruoli', 'pri')}`;
    }
    if (R.s === 'ruoli') return guarda(R, 'lupNotte');
    if (R.s === 'notte' && c.modo !== 'tel') {
      const p = passi(R),
        [k, t, tipo, info] = p[Math.min(L.passo, p.length - 1)],
        ho = !k || diRuolo(R, k).length,
        m = L.man[k],
        can = L.vivi.filter(i =>
          k === 'lupo'
            ? !eLupo(R, i)
            : k === 'veggente' || k === 'gufo' || k === 'mitomane' || k === 'guardia'
              ? !diRuolo(R, k).includes(i)
              : true,
        );
      const av2 = btn(tipo === 'fine' ? 'nFine' : 'passoN', tipo === 'fine' ? 'Scopri che cosa è successo' : 'Avanti', 'pri');
      return `${L.passo ? '' : '<div class="luna"></div>'}${big(t, L.passo ? 'l' : '')}${
        !ho
          ? '<p class="mu">Ruolo eliminato: aspetta qualche secondo come se ci fosse, poi vai avanti.</p>' + av2
          : tipo === 'pick'
            ? `${pick(can.map(P), 'nPick', [m])}${m && k === 'veggente' ? big(eLupo(R, m) ? 'È un lupo' : 'Non è un lupo') : ''}${m && k === 'mitomane' ? big(eLupo(R, m) ? 'Diventi un lupo' : L.r[m] === 'veggente' ? 'Diventi veggente' : 'Resti contadino') : ''}${av2}`
            : tipo === 'info'
              ? big(info) + av2
              : tipo === 'strega'
                ? `${mid(L.man.lupo ? `La vittima è <b>${N(L.man.lupo)}</b>. Tocca quello che vuole fare.` : 'Nessuna vittima stanotte.')}<div class="row many" style="max-width:70rem">${stregaO(
                    { ...R, L: { ...L, vitt: L.man.lupo } },
                  )
                    .map(
                      ([v, x]) =>
                        `<button class="chip nudo" data-a="stPick" data-v="${v}" aria-pressed="${L.st.v.includes(v)}">${esc(x)}</button>`,
                    )
                    .join('')}</div>${av2}`
                : av2
      }`;
    }
    if (R.s === 'notte' || R.s === 'strega')
      return `<div class="luna"></div>${big(`Notte ${L.notte}`)}${mid(R.s === 'strega' ? 'La notte sta per finire. Restate in silenzio.' : 'In silenzio: scegliete un nome sul telefono', 'mu')}${R.s === 'notte' ? `${big(`${Object.keys(L.sc).filter(i => vivo(R, i)).length} di ${L.vivi.length}`, 'l')}` : ''}${time()}${R.s === 'notte' ? btn('nFine', 'Chiudi la notte', 'sm') : ''}`;
    if (R.s === 'alba')
      return `${mid(`Alba del giorno ${L.notte}`, 'mu')}${big(L.morti.length ? `${NN(L.morti)} non si ${L.morti.length > 1 ? 'svegliano' : 'sveglia'}` : 'Stanotte non è morto nessuno')}${cacciatore(R)}${vivi(R)}${L.cac ? '' : btn('timer', `Si discute: ${R.ps.length > 16 ? 2 : 3} minuti`, 'pri', R.ps.length > 16 ? 120 : 180)}`;
    if (R.s === 'giorno') return `${mid('Chi sono i lupi?')}${time()}${vivi(R)}${row(btn('lupV1', 'Si vota', 'pri'), pausa())}`;
    if (R.s === 'v1')
      return `${big('Chi sospettate?', 'l')}${R.b ? votoView(R) : `${mid('Al tre indicate tutti. Tocca i due più indicati.')}${pick(L.vivi.map(P))}${L.gufo && vivo(R, L.gufo) ? mid(`Il gufo ha indicato <b>${N(L.gufo)}</b>: è già tra i sospettati.`, 'mu') : ''}${btn('lupSos', R.sel.length ? 'Alla difesa' : 'Nessun sospettato', 'pri')}`}`;
    if (R.s === 'dif')
      return `${mid('Sospettati. 20 secondi a testa per difendersi', 'mu')}${big(NN(R.sos))}${R.ct ? `<div class="row">${R.sos.map(i => tag(i, ` <b>${R.ct[i] || 0}</b>`)).join('')}</div>` : ''}${L.gufo && R.sos.includes(L.gufo) ? mid('Il gufo ha parlato nella notte', 'mu') : ''}${btn('lupV2', 'Si vota il rogo', 'pri')}`;
    if (R.s === 'v2')
      return `${big(R.ri ? 'Parità: si rivota' : 'Chi va al rogo?', 'l')}${R.b ? votoView(R) : `${mid('Chi non è sospettato vota per alzata di mano. Tocca chi va al rogo.')}${pick(R.sos.map(P), 'rogo')}${btn('rogo', 'Ancora parità, nessuno', '', '')}`}`;
    if (R.s === 'rogo')
      return `${mid('Il villaggio ha deciso', 'mu')}${big(L.ultimo ? `${N(L.ultimo)} va al rogo` : 'Oggi nessuno va al rogo')}${cacciatore(R)}${vivi(R)}${L.cac ? '' : btn('lupNotte', 'Cala la notte', 'pri')}`;
    return `${mid('Hanno vinto', 'mu')}${big({ villaggio: 'Il villaggio', lupi: 'I lupi', criceto: 'Il criceto mannaro' }[R.win])}<div class="row many" style="max-width:80rem">${R.ps.map(i => `<span class="chip ${L.vivi.includes(i) ? '' : 'fuori2'}" ${R.vinc.includes(i) ? 'style="box-shadow:inset 0 0 0 .14rem var(--yw)"' : ''}>${av(i)}<span>${N(i)}<small class="mu" style="display:block;font-weight:500">${RUOLI[L.r[i]].n}</small></span></span>`).join('')}</div>${again('Altra partita')}`;
  },
  segreto: (R, id) => lupRuolo(R, id),
  ruolo: (R, id) =>
    R.L && R.s !== 'ruoli' && R.s !== 'fine' && S.lup.modo === 'tel' && R.ps.includes(id) ? lupRuolo(R, id) : null,
  tel: (R, id) => {
    const L = R.L;
    if (!L) return { v: 'attesa', t: 'Lupus in fabula', s: 'Tra poco ricevi il tuo ruolo qui.' };
    if (!R.ps.includes(id))
      return {
        v: 'attesa',
        t: S.lup.modo === 'narr' && id === S.lup.narr ? 'Sei il narratore' : 'Giochi dalla prossima partita',
        s: 'Guarda la TV.',
      };
    if (R.s === 'ruoli') return { v: 'segreto', k: 'lr' + R.id, t: 'Il tuo ruolo', my: R.vis[id] || null, ...lupRuolo(R, id) };
    if (R.s === 'fine')
      return {
        v: 'attesa',
        t: R.vinc.includes(id) ? 'Hai vinto!' : 'Partita finita',
        s: 'Guardate la TV: ci sono tutti i ruoli.',
      };
    if (S.lup.modo !== 'tel') return { v: 'attesa', t: vivo(R, id) ? 'Sei in gioco' : 'Sei fuori', s: 'Segui il narratore.' };
    if (L.cac === id)
      return {
        v: 'scegli',
        k: 'cac' + R.id,
        t: 'Chi porti con te?',
        s: 'Sei il cacciatore: scegli una persona.',
        nomi: 1,
        o: gente(L.vivi.map(P)),
      };
    if (!vivo(R, id)) return { v: 'attesa', t: 'Sei fuori', s: 'Non parlare più e non dire il tuo ruolo.' };
    if (R.s === 'notte') {
      const k = `n${R.id}.${L.notte}`,
        my = L.sc[id] ?? null;
      if (my && L.r[id] === 'veggente')
        return { v: 'attesa', t: 'Scelta fatta', s: 'Tieni premuto il tuo ruolo qui sotto per leggere la risposta.' };
      return {
        v: 'scegli',
        k,
        t: `Notte ${L.notte}: scegli un nome`,
        s: 'La scelta vale secondo il tuo ruolo. Tieni premuto in basso per rileggerlo.',
        nomi: 1,
        my,
        o: gente(L.vivi.filter(i => i !== id && !(L.r[id] === 'lupo' && eLupo(R, i))).map(P)),
      };
    }
    if (R.s === 'strega')
      return L.r[id] === 'strega' && !L.st.ok
        ? {
            v: 'scegli',
            m: 1,
            k: `st${R.id}.${L.notte}`,
            t: L.vitt ? `Vittima: ${name(L.vitt)}` : 'Nessuna vittima',
            s: 'Hai 20 secondi. Ogni pozione si usa una volta sola in tutta la partita.',
            my: L.st.v,
            o: stregaO(R),
            ok: 'Fatto',
          }
        : { v: 'attesa', t: 'Quasi mattina', s: 'Resta in silenzio.' };
    return {
      v: 'attesa',
      t:
        { alba: 'È giorno', giorno: 'Si discute', dif: 'Parlano i sospettati', rogo: 'Il villaggio ha deciso' }[R.s] || 'Si vota',
      s: 'Guarda la TV.',
    };
  },
  voto: (R, id, k, v) => {
    const L = R.L;
    if (!R.ps.includes(id) || !L) return;
    if (k === 'lr' + R.id && R.s === 'ruoli') return visto(R, id);
    if (L.cac === id && k === 'cac' + R.id && vivo(R, v)) return ACT.cac(v);
    if (!vivo(R, id)) return;
    if (
      R.s === 'notte' &&
      k === `n${R.id}.${L.notte}` &&
      vivo(R, v) &&
      v !== id &&
      !(L.r[id] === 'veggente' && L.sc[id]) &&
      !(L.r[id] === 'lupo' && eLupo(R, v))
    ) {
      L.sc[id] = v;
      if (L.r[id] === 'veggente') vede(R, id, v);
      if (L.vivi.every(i => i in L.sc)) {
        const n = L.notte;
        setTimeout(() => {
          if (S.R === R && R.s === 'notte' && L.notte === n) {
            ACT.nFine();
            render({});
          }
        }, 1200);
      }
    }
    if (R.s === 'strega' && L.r[id] === 'strega' && k === `st${R.id}.${L.notte}` && Array.isArray(v)) {
      const o = stregaO(R).map(x => x[0]),
        x = v.filter(y => o.includes(y)),
        el = x.filter(y => y[0] === 'x');
      L.st.v = [...x.filter(y => y === 'salva'), ...el.slice(-1)];
    }
  },
  letto: (R, id, k) => {
    if (R.s === 'strega' && R.L.r[id] === 'strega' && k === `st${R.id}.${R.L.notte}`) R.L.st.ok = true;
  },
  chiuso: (R, b) => {
    const c = conta(b),
      L = R.L;
    if (R.s === 'v1') {
      R.ct = c;
      const o = Object.entries(c).sort((x, y) => y[1] - x[1]),
        g = L.gufo && vivo(R, L.gufo) ? L.gufo : null,
        r = o.filter(x => x[0] !== g),
        q = r[g ? 0 : 1]?.[1] ?? r[0]?.[1];
      ACT.lupSos([...(g ? [g] : []), ...r.filter(x => x[1] >= q).map(x => x[0])]);
    } else {
      const t = primi(c);
      if (t.length > 1 && !R.ri) {
        R.ri = 1;
        R.sos = t;
        ACT.lupV2();
        return;
      }
      ACT.rogo(t.length === 1 ? t[0] : '');
    }
  },
  end: R => {
    if (R.s === 'notte') ACT.nFine();
    else if (R.s === 'strega') risolvi(R);
    else if (R.s === 'giorno') {
      buzz();
      ACT.lupV1();
    }
  },
  uscito: (R, via) => {
    const L = R.L;
    if (!L) return;
    if (R.s === 'fine') return;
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
    if (R.sos) R.sos = R.sos.filter(i => !f.includes(i));
    if (!lupCheck(R) && ['dif', 'v2'].includes(R.s) && !R.sos.length) {
      R.b = null;
      ACT.rogo('');
    }
  },
};
const vede = (R, id, v) => {
  const L = R.L;
  (L.visioni[id] ||= []).push(v);
  L.vis0[v] = eLupo(R, v);
};

/* azioni dei pulsanti */
Object.assign(ACT, {
  /* lupus */
  lupM: v => {
    S.lup.modo = v;
    if (!S.lup.cust) lupAuto();
  },
  lupN: v => {
    S.lup.narr = v;
    S.lup.apri = false;
  },
  lupW: () => (S.lup.apri = !S.lup.apri),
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
      orig: [...new Set(m)],
      vivi: [...R.ps],
      notte: 0,
      heal: true,
      pois: true,
      rogo: null,
      storia: [],
      sc: {},
      man: {},
      visioni: {},
      vis0: {},
      st: { v: [] },
      morti: [],
    };
    R.s = 'ruoli';
    R.vis = {};
  },
  lupNotte: () => nuovaNotte(S.R),
  passoN: () => {
    S.R.L.passo++;
  },
  nPick: v => {
    const R = S.R,
      k = passi(R)[R.L.passo][0];
    R.L.man[k] = v;
  },
  stPick: v => {
    const s = S.R.L.st;
    if (v === 'salva') toggle(s.v, v);
    else s.v = s.v.includes(v) ? s.v.filter(x => x !== v) : [...s.v.filter(x => x === 'salva'), v];
  },
  nFine: () => {
    const R = S.R,
      L = R.L;
    basta(R);
    L.vitt = vittima(R);
    if (S.lup.modo === 'tel' && L.orig.includes('strega') && morde(R)) {
      R.s = 'strega';
      clock(20);
    } else risolvi(R);
  },
  cac: v => {
    const R = S.R;
    R.L.cac = null;
    uccidi(R, v, 'cacciatore');
    if (R.s === 'alba') R.L.morti.push(v);
    say(`${name(v)} viene eliminato con il cacciatore`.replace('eliminato', 'portato via'));
    lupCheck(R);
  },
  lupV1: () => {
    const R = S.R;
    basta(R);
    R.s = 'v1';
    R.ri = 0;
    R.sel = [];
    R.ct = null;
    if (S.lup.modo === 'tel') {
      const w = R.L.vivi.map(P);
      apriVoto(R, { t: 'Chi sospetti?', s: 'Il voto è segreto.', who: w, nomi: 1, noself: 1, o: gente(w) });
    }
  },
  lupSos: v => {
    const R = S.R,
      g = R.L.gufo && vivo(R, R.L.gufo) ? [R.L.gufo] : [];
    R.sos = Array.isArray(v) ? v : [...new Set([...g, ...R.sel])];
    if (R.sos.length) R.s = 'dif';
    else ACT.rogo('');
  },
  lupV2: () => {
    const R = S.R;
    R.s = 'v2';
    if (S.lup.modo === 'tel') {
      let w = R.L.vivi.filter(i => !R.sos.includes(i));
      if (!w.length) w = R.L.vivi;
      apriVoto(R, { t: R.ri ? 'Parità, si rivota' : 'Chi va al rogo?', who: w, nomi: 1, noself: 1, o: gente(R.sos.map(P)) });
    }
  },
  rogo: v => {
    const R = S.R,
      L = R.L;
    L.ultimo = v || null;
    if (v) {
      L.rogo = v;
      L.eraLupo = eLupo(R, v);
      uccidi(R, v, 'rogo');
      buzz();
    }
    R.s = 'rogo';
    lupCheck(R);
  },
});
