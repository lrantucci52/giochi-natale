// Lupus in fabula: scelta del narratore, ruoli, notte ed eliminazioni.
// Racconta una persona che non gioca (modo 'narr', guidata passo per passo dal suo telefono, oppure dal PC senza segreti)
// oppure il sito (modo 'tel': tutti giocano e scelgono dal telefono).
// R.s: chi racconta, set ruoli, ruoli in segreto, notte, strega, segna (il narratore dice chi non si sveglia), alba, giorno, gufo, v1 sospettati, esito, moneta, dif, v2, unico, rogo, fine.
// S.lup, le regole scelte prima: ballo ballottaggio a due, obbligo ogni giorno esce qualcuno, voto 'turno' | 'insieme' | 'segreto' ('' decide il numero),
//      svela che cosa si dice di chi esce ('no' | 'lupo' | 'ruolo'), fuori che cosa fa chi è uscito ('vota' | 'guarda' | 'sa'), calma, voce.
// R.L: r ruolo di ognuno, vivi, notte, sc scelte dai telefoni, man scelte segnate dal narratore, passo e fatti chiamate della notte,
//      pc il narratore usa il PC, foto la notte prima dei morti (per correggere), heal/pois pozioni, rogo ultimo mandato al rogo, storia, frase da leggere adesso. Il resto è in lupus-voto, lupus-guida, lupus-telefono.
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
  return { n, max: Math.max(1, Math.floor(n / 3)), cont: n - c.lupi - 1 - f };
};
const vivo = (R, i) => R.L.vivi.includes(i),
  diRuolo = (R, k) => R.L.vivi.filter(i => R.L.r[i] === k),
  eLupo = (R, i) => R.L.r[i] === 'lupo';
// la guardia non sceglie due notti di fila la stessa persona. Può scegliere se stessa solo se la regola lo dice (S.lup.io)
const lupVietato = R => {
  const x = R.L.prot;
  return x && vivo(R, x) ? x : null;
};
const protegge = R => R.L.notte > 1; // la guardia comincia dalla seconda notte, come nel gioco in scatola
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
// t la frase della TV; tutto quella da leggere ad alta voce, se è più lunga
const dico = (R, t, tutto = t) => {
  R.L.frase = t;
  R.L.leggi = tutto;
  if (lupTel() && S.lup.voce) parla(tutto);
};

// il tempo per discutere o per difendersi corre, o è in pausa. Quando finisce resta tutto fermo finché qualcuno va avanti
const lupTempo = R => !!R.end || R.rest != null;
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
  if (narrTel() && !L.voluto) L.pc = 0;
  Object.assign(L, {
    sc: {},
    man: {},
    morti: [],
    segna: [],
    foto: null,
    chiedi: 0,
    st: { v: [], ok: false },
    vitt: null,
    gufo: null,
    passo: null,
    fatti: [],
  });
  R.s = 'notte';
  R.sel = [];
  const t = racconta(L.notte === 1 ? 'inizio' : 'notte');
  dico(R, t, `${t} ${lupTel() ? 'In silenzio, girate la carta sul telefono.' : 'È notte: chiudete tutti gli occhi.'}`);
  if (lupTel()) clock(R.ps.length > 14 ? 90 : 70);
  else basta(R);
  beep(220, 0.8, 'sine', 0.3);
};
// chi ha indicato un ruolo stanotte (i veggenti possono essere due, se il mitomane lo è diventato)
const scelte = (R, k) =>
  !diRuolo(R, k).length
    ? []
    : (lupTel() || !R.L.man[k] ? diRuolo(R, k).map(i => R.L.sc[i]) : [R.L.man[k]]).filter(v => v && vivo(R, v));
const vittima = R => {
  if (!morde(R)) return null;
  const c = scelte(R, 'lupo').filter(i => !eLupo(R, i)),
    // la più indicata; a pari voti decide la sorte
    n = i => c.filter(x => x === i).length,
    m = Math.max(0, ...c.map(n)),
    t = [...new Set(c)].filter(i => n(i) === m);
  return t.length ? t[rnd(t.length)] : null;
};
// la notte com'era prima dei morti: se il narratore ha sbagliato si torna qui
const NOTTE = ['vivi', 'storia', 'r', 'heal', 'pois', 'mito', 'cac', 'prot'];
// se racconta il sito nessuno deve toccare niente: dopo l'alba e dopo il rogo si va avanti da soli
const lupAvanti = R => {
  if (lupTel() && !R.L.cac) clock(R.s === 'alba' ? 25 : 18);
};
// detti: chi non si sveglia lo dice il narratore dal PC. Se no si calcola da quello che è stato scelto
const risolvi = (R, detti) => {
  const L = R.L;
  L.foto = JSON.stringify(NOTTE.map(k => L[k] ?? null));
  // le scelte valgono anche se poi il narratore corregge chi è uscito: la guardia non può ripetere e la pozione è usata
  const v = L.vitt,
    prima = [...L.vivi],
    escono = detti || lupMorti(R, v),
    g = protegge(R) && scelte(R, 'guardia').find(i => i !== L.prot),
    st = diRuolo(R, 'strega').length ? L.st.v : [],
    mit = L.notte === 2 && diRuolo(R, 'mitomane')[0],
    mt = mit && scelte(R, 'mitomane')[0];
  L.gufo = scelte(R, 'gufo')[0] || null;
  L.chiedi = detti && !L.gufo && L.orig.includes('gufo') ? 1 : 0; // lo si chiede quando si vota
  L.prot = g || null; // domani notte non si può ripetere
  if (v && st.includes('salva')) L.heal = false;
  if (st.some(x => x[0] === 'x')) L.pois = false;
  escono.forEach(i => uccidi(R, i, 'notte'));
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
  const alba = L.alba + (L.cac ? ' ' + racconta('cacciatore', { nome: name(L.cac) }) : '');
  dico(R, alba, lupTel() || detti ? alba : `È mattina, aprite tutti gli occhi. ${alba}`);
  lupAvanti(R);
  [523, 659, 784].forEach((f, i) => beep(f, 0.4, 'sine', 0.25, i * 0.15));
};
const stregaO = (R, vitt = R.L.vitt) => [
  ...(R.L.heal && vitt && vivo(R, vitt) ? [['salva', `Salva ${name(vitt)}`]] : []),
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
// che cosa si scopre di chi esce: di base niente, e la carta resta coperta. Lo decide solo S.lup.svela
const lupSvela = (R, i) => {
  const s = S.lup.svela,
    k = R.L.r[i],
    dorso = CartaR.dorso();
  if (s === 'ruolo')
    return `<div class="esce"><div class="rovescia on"><div>${dorso}</div><div>${CartaR.ruolo(k)}</div></div><p class="mid">${N(i)} era: <b>${RUOLI[k].n}</b></p></div>`;
  if (s === 'lupo')
    return `<div class="esce">${k === 'lupo' ? `<div class="rovescia on"><div>${dorso}</div><div>${CartaR.ruolo(k)}</div></div>` : `<div class="rovescia"><div>${dorso}</div></div>`}<p class="mid">${N(i)} <b>${k === 'lupo' ? 'era un lupo' : 'non era un lupo'}</b></p></div>`;
  return `<div class="esce"><div class="rovescia"><div>${dorso}</div></div><p class="mid mu">Il ruolo di ${N(i)} resta segreto</p></div>`;
};
// la «i» di un ruolo: la carta, e accanto che cosa fa con parole semplici
const ruoloEs = k => {
  const x = RUOLI[k];
  return `<div class="ruolo-i">${CartaR.ruolo(k)}<div><h2>${x.n}</h2><p class="mu">Squadra: ${esc(x.sq)}</p><div class="carta">${[
    ['Che cosa fa', x.b],
    ['Per esempio', x.e],
    ['Vince', x.v],
    ['Come sa le cose', lupTel() ? x.tel : x.narr],
  ]
    .map(([t, y]) => `<p><b>${t}</b>${esc(y[0].toUpperCase() + y.slice(1))}</p>`)
    .join('')}</div><form method="dialog"><button class="btn pri">Ho capito</button></form></div></div>`;
};
// i segreti stanno solo sui telefoni: se non ce n'è nemmeno uno, se ne chiede uno (nella prova con le persone d'esempio non serve)
const lupSenza = () => !anyTel() && !S.prova;
const lupQr = () =>
  S.net
    ? `<div class="qrpoco">${qr()}<p><b>Collegate almeno un telefono</b><br><span class="mu">Le carte segrete si guardano lì, mai sulla TV: se ce n’è uno solo ve lo passate. ${codice()}</span></p></div>`
    : mid('Per Lupus serve almeno un telefono collegato, e adesso non c’è il collegamento a internet.');
// di notte il telefono del narratore non risponde: si aspetta, si continua dal PC o la guida passa a un altro telefono. Prima chi non è
// in gioco; se ci sono ancora tutti, uno smette di giocare e racconta lui
const lupSostituto = R => {
  const p = P(S.lup.narr),
    c = conTel(here()).filter(x => attivo(x) && x.id !== S.lup.narr),
    fuori = c.filter(x => !vivo(R, x.id)),
    L = fuori.length ? fuori : c;
  return `${big(`Notte ${R.L.notte}`, 'l')}${mid(p ? `Il telefono di <b>${N(p.id)}</b> non è collegato.` : 'Il narratore è andato via.')}${p ? btn('lupPc', 'Continua dal PC', 'pri') : ''}${L.length ? `${mid(fuori.length ? 'Oppure racconta chi non è più in gioco:' : p ? 'Oppure racconta un altro, che però smette di giocare:' : 'Racconta uno di voi, che però smette di giocare:', 'mu')}<div class="row ${L.length > 14 ? 'many' : ''}">${L.map(x => chip(x.id, 'lupNarr', false)).join('')}</div>` : ''}`;
};
const lupChi = R => {
  const t = conTel(here()).length;
  if (R.f === 'nome')
    return `${big('Chi fa il narratore?', 'l')}${
      lupSenza()
        ? lupQr()
        : `${mid('Non gioca e guida tutti, dal suo telefono oppure da questo PC.', 'mu')}<div class="row ${here().length > 14 ? 'many' : ''}" style="max-width:76rem">${here()
            .map(p => chip(p.id, 'lupN', p.id === S.lup.narr))
            .join('')}</div>`
    }${btn('lupChi', 'Indietro', 'sm')}`;
  return `${big('Chi racconta la storia?', 'l')}<div class="opts scelte"><button class="opt" data-a="lupM" data-v="narr"><span class="chilegge">${inPiedi(here()[0]?.id, 'indica')}</span><b>Uno di voi</b>Fa il narratore e non gioca. Il suo telefono, o il PC, gli dice chi chiamare e che cosa leggere.</button><button class="opt" data-a="lupM" data-v="tel" ${t < 5 ? 'disabled' : ''}><span class="chilegge"><img src="figure/lupus.svg" alt="" width="560" height="420"></span><b>Il sito</b>Giocate tutti. La storia va avanti da sola sulla TV e ognuno sceglie dal suo telefono.${t < 5 ? ` <span class="serve">Servono almeno 5 telefoni collegati: ${t ? `ora ${t > 1 ? 'sono' : 'è'} ${t}` : 'ora non ce ne sono'}.</span>` : ''}</button></div>`;
};
// le regole che nei vari regolamenti cambiano: si scelgono qui. Di partenza ci sono quelle del gioco in scatola, tranne la prima notte
// tranquilla: così nessuno esce prima di avere giocato
const lupRegole = () => {
  const c = S.lup,
    n = lupGente().length,
    modo = lupModo(n),
    si = (k, L) =>
      seg(
        'lupS',
        L.map(([v, t]) => [k + '|' + v, t]),
        k + '|' + c[k],
      ),
    R = [
      tempoRiga('lupus'),
      [
        'Dopo il voto',
        c.ballo ? 'I due più votati si difendono, poi si sceglie tra loro' : 'Il più votato esce subito. In parità, ballottaggio',
        si('ballo', [
          [1, 'Ballottaggio a due'],
          [0, 'Esce il più votato'],
        ]),
      ],
      [
        'Ogni giorno',
        c.obbligo
          ? 'Qualcuno esce per forza. In parità vi mettete d’accordo, o moneta'
          : 'Si può votare «Nessuno», e la parità salva tutti',
        si('obbligo', [
          [1, 'Esce qualcuno'],
          [0, 'Anche nessuno'],
        ]),
      ],
      [
        'Il voto',
        {
          turno: 'Uno alla volta, e la TV mostra chi ha votato chi',
          insieme: 'Tutti nello stesso momento, e la TV mostra chi ha votato chi',
          segreto: 'Si vede solo quanti voti ha preso ognuno',
        }[modo],
        seg(
          'lupS',
          [
            ['voto|turno', 'A turno'],
            ['voto|insieme', 'Tutti insieme'],
            ['voto|segreto', 'Segreto'],
          ],
          'voto|' + modo,
        ),
      ],
      [
        'Quando uno esce',
        {
          no: 'Il suo ruolo resta segreto fino alla fine',
          lupo: 'La TV dice solo se era un lupo',
          ruolo: 'La TV gira la sua carta',
        }[c.svela],
        si('svela', [
          ['no', 'Non si dice'],
          ['lupo', 'Se era un lupo'],
          ['ruolo', 'Il ruolo'],
        ]),
      ],
      [
        'Chi è uscito',
        {
          vota: 'Non parla, ma aiuta a scegliere i sospettati',
          guarda: 'Non parla e non vota',
          sa: 'Non vota, e sul telefono vede i ruoli di tutti',
        }[c.fuori],
        si('fuori', [
          ['vota', 'Vota i sospettati'],
          ['guarda', 'Guarda'],
          ['sa', 'Sa tutto'],
        ]),
      ],
      [
        'La prima notte',
        c.calma ? 'I lupi si riconoscono e basta: nessuno esce prima di giocare' : 'I lupi scelgono già una vittima',
        si('calma', [
          [1, 'Tranquilla'],
          [0, 'Si comincia subito'],
        ]),
      ],
      ...(c.on.guardia
        ? [
            [
              'La guardia del corpo',
              c.io
                ? 'Protegge chi vuole, mai lo stesso nome due notti di fila'
                : 'Non può scegliere se stessa, né lo stesso nome due notti di fila',
              si('io', [
                [0, 'Solo gli altri'],
                [1, 'Anche se stessa'],
              ]),
            ],
          ]
        : []),
      ...(lupTel() && voce()
        ? [
            [
              'Voce',
              'Il computer legge la storia ad alta voce',
              seg(
                'lupS',
                [
                  ['voce|1', 'Accesa'],
                  ['voce|0', 'Spenta'],
                ],
                'voce|' + (c.voce ? 1 : 0),
              ),
            ],
          ]
        : []),
    ];
  return `<div class="lista regole-l">${R.map(([t, s, x, sotto]) => `<div><span class="g"><b>${t}</b><small>${s}</small></span>${sotto || ''}${x}</div>`).join('')}</div>${row(btn('lupPag', 'Fatto', 'pri'))}`;
};
// le regole scelte, in una riga
const lupRiassunto = () => {
  const c = S.lup;
  return [
    `Si discute per ${aParole(tempoDi('lupus'))}`,
    c.ballo ? 'ballottaggio tra i due più votati' : 'esce subito il più votato',
    c.obbligo ? 'ogni giorno esce qualcuno' : 'si può non mandare fuori nessuno',
    { no: 'i ruoli restano segreti', lupo: 'si dice se chi esce era un lupo', ruolo: 'si scopre il ruolo di chi esce' }[c.svela],
  ].join(', ');
};
const lupSet = R => {
  const c = S.lup;
  if (!c.cust) lupAuto();
  if (R.f === 'regole') return lupRegole();
  const { n, max, cont } = lupConti(),
    senza = here().filter(p => !tel(p.id)),
    err =
      n < 5
        ? `Così giocate in ${n}: servono almeno 5 persone${lupTel() ? '' : ', oltre al narratore'}.`
        : c.lupi > max
          ? `In ${n} si può arrivare a ${max} ${max === 1 ? 'lupo' : 'lupi'}.`
          : cont < 1
            ? 'Troppi ruoli: deve restare almeno un contadino. Spegnine uno.'
            : '',
    testa = `<div class="row"><span class="mu">Racconta</span>${lupTel() ? `<span class="chip">${ico('smartphone')} il sito</span>` : tag(c.narr)}${btn('lupChi', 'Cambia', 'sm')}</div>${lupTel() && senza.length ? `<p class="rule">Senza telefono restano fuori: ${NN(senza.map(p => p.id))}.</p>` : ''}${!lupTel() && !tel(c.narr) && c.on.mitomane && lupGente().some(p => !tel(p.id)) && !S.prova ? '<p class="rule">Il mitomane sceglie dal suo telefono: qui non ce l’hanno tutti, meglio togliere quel ruolo.</p>' : ''}`,
    avviso1 = err ? `<p class="mid" role="alert" style="color:var(--ac)">${err}</p>` : '';
  // i ruoli consigliati vanno già bene: si vedono le carte, si toccano per sapere che cosa fanno e si cambiano solo se si vuole
  if (R.f !== 'ruoli' && !(err && n >= 5)) {
    const L = [
      ['lupo', c.lupi],
      ['veggente', 1],
      ...FACOLT.filter(k => c.on[k]).map(k => [k, RUOLI[k].q]),
      ['contadino', Math.max(0, cont)],
    ];
    return `${testa}<div class="mazzo ${L.length > 7 ? 'tanti' : ''}" role="group" aria-label="I ruoli per ${n}">${L.map(([k, q]) => `<button data-a="lupI" data-v="${k}" aria-label="${RUOLI[k].n}, ${q}: che cosa fa">${CartaR.ruolo(k)}${q > 1 ? `<b class="copie">× ${q}</b>` : ''}</button>`).join('')}</div>${mid('Toccate una carta per sapere che cosa fa.', 'mu')}
  <p class="rule">${lupRiassunto()}.</p>${avviso1}${err ? '' : lupSenza() ? lupQr() : btn('lupVia', ico('play') + 'Avvia partita', 'pri grande')}<div class="row">${btn('lupPag', 'Cambia i ruoli', 'sm', 'ruoli')}${btn('lupPag', 'Cambia le regole', 'sm', 'regole')}</div>`;
  }
  const riga = (k, x) =>
      `<div><button class="mini" data-a="lupI" data-v="${k}" aria-label="${RUOLI[k].n}: spiegazione ed esempio">${CartaR.ruolo(k)}</button><span class="g"><b>${RUOLI[k].n}</b><small>${esc(RUOLI[k].t)}${!RUOLI[k].base && c.on[k] && n < RUOLI[k].da ? ` <span style="color:var(--yw)">Consigliato da ${RUOLI[k].da} giocatori in su.</span>` : ''}</small></span>${x}</div>`,
    lock = `<span class="mu fisso">${ico('lock')}</span>`;
  return `<div class="due inv"><div class="lista">${riga('lupo', `<button class="tondo" data-a="lupi" data-v="-1" aria-label="Un lupo in meno">${ico('minus')}</button><b class="quanti">${c.lupi}</b><button class="tondo" data-a="lupi" data-v="1" aria-label="Un lupo in più">${ico('plus')}</button>`)}${riga('veggente', lock)}${riga('contadino', `<b class="quanti">${Math.max(0, cont)}</b>`)}</div>
  <div class="lista r2">${FACOLT.map(k => riga(k, `<button class="sw" role="switch" aria-checked="${!!c.on[k]}" data-a="lupR" data-v="${k}" aria-label="${RUOLI[k].n}"></button>`)).join('')}</div></div>
  ${avviso1 || `<p class="mu">Giocate in ${n}${c.cust ? '' : ': questi sono i ruoli consigliati'}.</p>`}
  <div class="row">${err && n >= 5 ? '' : btn('lupPag', err ? 'Indietro' : 'Fatto', err ? '' : 'pri')}${c.cust ? btn('lupA', 'Torna ai ruoli consigliati', 'sm') : ''}</div>`;
};
// ognuno guarda la sua carta: sulla TV sono tutte coperte, e si alzano man mano che vengono viste
const lupMazzo = R => {
  const L = R.ps.filter(i => P(i));
  if (lupSenza()) return big('Le vostre carte', 'l') + lupQr();
  if (!L.every(tel)) return guarda(R, 'lupNotte', 'Comincia la prima notte');
  const n = L.filter(i => R.vis[i]).length,
    tutti = n === L.length;
  return `${big(tutti ? 'Tutti pronti' : 'Guardate il telefono', 'l')}${mid(tutti ? 'Quando c’è silenzio, cala la notte.' : 'La vostra carta è lì, coperta: toccatela per girarla.', 'mu')}<div class="distribuite ${L.length > 20 ? 'tanti folla' : L.length > 9 ? 'tanti' : ''}">${L.map((i, k) => `<div class="${R.vis[i] ? 'vista' : ''}" style="--k:${k}">${CartaR.dorso()}<span>${av(i)}${N(i)}</span></div>`).join('')}</div>${btn('lupNotte', tutti ? 'Comincia la prima notte' : 'Comincia lo stesso', tutti ? 'pri' : 'sm')}`;
};
const lupFine = R => {
  const L = R.L,
    come = i => {
      const x = L.storia.find(s => s[0] === i);
      return !x
        ? 'in gioco'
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
  return `${mid('Hanno vinto', 'mu')}${big({ villaggio: 'Il villaggio', lupi: 'I lupi', criceto: 'Il criceto mannaro' }[R.win])}${storia(R)}<div class="scoperte ${R.ps.length > 24 ? 'tanti folla' : R.ps.length > 9 ? 'tanti' : ''}">${R.ps
    .filter(i => P(i))
    .map(
      (i, k) =>
        `<div class="${R.vinc.includes(i) ? 'vince' : ''}" style="--k:${k}">${CartaR.ruolo(L.mito?.id === i ? 'mitomane' : L.r[i])}<p><b>${N(i)}</b><small>${L.mito?.id === i ? ruolo(i) + ', ' : ''}${come(i)}</small></p></div>`,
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
  tempi: { s: 'Per discutere, ogni giorno. Poi si aspetta «Si vota»', L: [120, 180, 300], base: 180, altro: [30, 1200] },
  how: [
    'Ognuno riceve una carta segreta: lupo, contadino o un ruolo speciale. Di notte i lupi scelgono chi mandare fuori.',
    'Di giorno si discute per {tempo}, poi si vota: i due più votati si difendono e il villaggio sceglie chi va al rogo.',
    'Il villaggio vince se manda fuori tutti i lupi. I lupi vincono quando sono almeno tanti quanti gli altri.',
    'Racconta uno di voi, che non gioca, oppure il sito. Il narratore usa il suo telefono, che gli dice tutto, oppure il PC: lì ci sono solo le frasi da leggere, e al mattino tocca chi non si sveglia.',
    'Se per un posto al ballottaggio ci sono più persone con gli stessi voti vi mettete d’accordo a voce. Se non ci riuscite si tira a sorte: una moneta se sono due. Lo stesso per la parità finale.',
    'Chi esce non parla più e non dice il suo ruolo: non lo dice neanche la TV. L’unico che si scopre è il cacciatore.',
    'La guardia del corpo comincia dalla seconda notte, e non può proteggere la stessa persona per due notti di fila.',
    'Con «Cambia le regole», prima di iniziare, si sceglie come votare, se qualcuno deve uscire per forza e che cosa si scopre di chi esce.',
    'Punti: 1 a testa se vince il villaggio, 2 se vincono i lupi, 3 al criceto mannaro se arriva alla fine. Il narratore prende sempre 1 punto.',
  ],
  crediti:
    'Le figure delle carte partono dalle icone di <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a>, di Lorc, Delapouite, Caro Asercion, Carl Olsen e Cathelineau, licenza <a href="https://creativecommons.org/licenses/by/3.0/deed.it" target="_blank" rel="noopener">CC BY 3.0</a>.',
  init: R => {
    S.lup = {
      ...{ lupi: 1, on: {}, narr: null, modo: 'narr', cust: false },
      ...{ ballo: 1, obbligo: 1, voto: '', svela: 'no', fuori: 'vota', calma: 1, voce: 1, io: 0 },
      ...S.lup,
    };
    S.lup.calma = +S.lup.calma;
    S.lup.on.guardia ??= true; // le partite salvate da prima, quando c'era sempre
    if (!P(S.lup.narr) || P(S.lup.narr).off) S.lup.narr = null;
    R.s = 'chi';
    R.vis = {};
  },
  // in partita chi comanda dal telefono vede solo la sua carta, come tutti: manda avanti il narratore, il PC o il sito
  soloSuo: R => !!R.L && R.s !== 'fine',
  // la notte è blu, il voto è alla luce del fuoco
  ambiente: R =>
    ['ruoli', 'notte', 'strega'].includes(R.s)
      ? 'notte'
      : ['v1', 'gufo', 'esito', 'pari', 'dif', 'v2', 'unico', 'rogo'].includes(R.s)
        ? 'notte fuoco'
        : ['segna', 'alba'].includes(R.s)
          ? 'notte aurora'
          : '',
  fa: R => R.s === 'giorno' && 'fa partire il voto',
  dopo: R => lupDopo(R),
  tavola: R => lupTavola(R), // js/giochi/lupus-voto.js
  view: R => {
    const L = R.L;
    if (R.s === 'chi') return lupChi(R);
    if (R.s === 'set') return lupSet(R);
    if (R.s === 'ruoli') return lupMazzo(R);
    if (R.s === 'fine') return lupFine(R);
    if (R.s === 'notte' && !lupTel()) {
      if (!lupPc() && !narrTel()) return lupSostituto(R);
      return nottata(R);
    }
    if (R.s === 'segna') return segnaTv(R);
    if (R.s === 'gufo') return gufoTv(R);
    if (R.s === 'notte' || R.s === 'strega')
      return `${big(`Notte ${L.notte}`)}${R.s === 'strega' ? '' : storia(R)}<p class="compito">${R.s === 'strega' ? 'La notte sta per finire.' : 'Girate la carta sul telefono: vi dice che cosa fare.'}</p>${mid(R.s === 'strega' ? 'Restate in silenzio.' : `Restate in silenzio. Hanno scelto <b>${Object.keys(L.sc).filter(i => vivo(R, i)).length} su ${L.vivi.length}</b>`, 'mu')}${time()}${R.s === 'notte' ? btn('nFine', 'Chiudi la notte', 'sm') : ''}`;
    if (R.s === 'alba')
      return `${mid(`Mattina del giorno ${L.notte}`, 'mu')}${big(L.morti.length ? `${NN(L.morti)} non si ${L.morti.length > 1 ? 'svegliano' : 'sveglia'}` : 'Ci siete ancora tutti')}${L.morti.length ? `<div class="alrogo mattina">${L.morti.map(i => `<div class="dorme">${Folla.fantasma(i)}${L.r[i] === 'cacciatore' ? '' : lupSvela(R, i)}</div>`).join('')}</div>` : ''}${storia(R)}${cacciatore(R)}${R.ps.length > 14 ? mid(`Restate in <b>${L.vivi.length}</b>`) : vivi(R)}${L.cac ? '' : btn('lupG', lupVince(R) ? 'Scopri chi ha vinto' : `Si discute: ${aParole(tempoDi('lupus'))}`, 'pri')}${lupTel() || !L.foto ? '' : btn('lupCorr', 'Correggi chi è uscito', 'sm')}`;
    if (R.s === 'giorno')
      return `${big('Chi sono i lupi?', 'l')}${storia(R)}${lupTempo(R) ? time() : L.libero ? '' : `<p class="compito">Il tempo è finito.</p>${mid('Tra un attimo si vota.', 'mu')}`}${vivi(R)}${row(btn('lupV1', 'Si vota', 'pri'), btn('lupSp', 'Dateci una spinta', 'sm'))}`;
    if (R.s === 'rogo')
      return `${mid('Il villaggio ha deciso', 'mu')}${big(L.ultimo ? `${N(L.ultimo)} va al rogo` : L.graziato ? `${N(L.graziato)} si salva` : 'Oggi nessuno va al rogo')}${L.pari ? mid('Al ballottaggio è finita in parità.', 'mu') : ''}${L.ultimo ? `<div class="alrogo"><div class="arde">${inPiedi(L.ultimo, 'paura')}<img src="lupus/falo.svg" alt="" width="300" height="360"></div>${L.r[L.ultimo] === 'cacciatore' ? '' : lupSvela(R, L.ultimo)}</div>` : ''}${storia(R)}${cacciatore(R)}${L.ultimo ? '' : vivi(R)}${L.cac ? '' : btn('lupNotte', lupVince(R) ? 'Scopri chi ha vinto' : 'Cala la notte', 'pri')}`;
    return lupVotoView(R);
  },
  segreto: (R, id) => lupCarta(R, id),
  chiuso: (R, b) => {
    if (R.s !== 'unico') return lupVotato(R, b);
    const c = conta(b);
    ACT.lupUn((c.rogo || 0) > (c.grazia || 0) ? 'rogo' : 'grazia');
  },
  end: R => {
    if (R.s === 'notte') ACT.nFine();
    else if (R.s === 'strega') risolvi(R);
    else if (R.s === 'alba') ACT.lupG();
    else if (R.s === 'rogo') ACT.lupNotte();
    else if (R.s === 'giorno')
      buzz(); // il voto lo fa partire una persona, mai il tempo
    else if (R.s === 'dif') {
      R.d++;
      buzz();
    } else if (R.s === 'esito') ACT.lupEs();
  },
  uscito: (R, via) => {
    const L = R.L;
    if (!lupTel() && S.lup.narr && via(S.lup.narr)) {
      // in partita resta il narratore anche se è in pausa: quando torna continua lui
      if (!L || !P(S.lup.narr)) S.lup.narr = null;
      if (!L) return start('lupus');
    }
    if (!L || R.s === 'fine') return;
    const f = R.ps.filter(i => via(i) && vivo(R, i));
    if (!f.length) {
      // è andato via uno già uscito: se toccava a lui votare si passa al prossimo
      if (R.b?.turno && via(R.b.who[0])) lupTocca(R);
      return;
    }
    if (R.s === 'ruoli') {
      say('È cambiato chi gioca: scegliete di nuovo i ruoli');
      start('lupus');
      return;
    }
    L.foto = null;
    L.segna = (L.segna || []).filter(i => !f.includes(i));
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
    S.R.f = v === 'narr' ? 'nome' : null;
    if (v !== 'narr') S.R.s = 'set';
  },
  lupN: v => {
    S.lup.narr = v;
    S.R.s = 'set';
    S.R.f = null;
    if (!S.lup.cust) lupAuto();
  },
  lupNarr: v => {
    const R = S.R,
      gioca = vivo(R, v);
    S.lup.narr = v;
    if (!gioca) return;
    uccidi(R, v, 'via');
    if (R.L.cac === v) R.L.cac = null;
    say(`${name(v)} non gioca più: adesso racconta la storia`);
    lupCheck(R);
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
  // le due pagine da aprire prima di iniziare: 'ruoli' e 'regole'; senza niente si torna indietro
  lupPag: v => {
    S.R.f = v || null;
  },
  lupS: x => {
    const [k, v] = x.split('|');
    S.lup[k] = ['ballo', 'obbligo', 'calma', 'voce', 'io'].includes(k) ? +v : v;
    if (k === 'voce') parla(S.lup.voce ? 'Cala la notte. Chiudete gli occhi.' : '');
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
    R.f = null;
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
      clock(35);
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
    lupAvanti(R);
    dico(R, racconta('colpo_cacciatore', { nome: name(v) }));
  },
  // il narratore passa dal telefono al PC, che di segreto non mostra niente
  lupPc: () => {
    const R = S.R;
    if (R.s === 'notte' && !lupTel()) {
      R.L.pc = 1;
      R.L.voluto = narrTel() ? 1 : 0;
      if (!chiamatiPc(R).includes(R.L.passo)) R.L.passo = null;
    }
    R.L.usatoPc = 1;
  },
  lupSeg: () => {
    S.R.s = 'segna';
  },
  segna: v => {
    const R = S.R;
    if (R.s === 'segna' && vivo(R, v)) toggle((R.L.segna ||= []), v);
  },
  segnaF: () => {
    const R = S.R;
    if (R.s === 'segna') risolvi(R, [...R.L.segna]);
  },
  // il narratore ha sbagliato: la mattina ricomincia da capo, con i nomi già segnati
  lupCorr: () => {
    const R = S.R,
      L = R.L;
    if (R.s !== 'alba' || !L.foto || lupTel()) return;
    const notte = L.storia.filter(x => x[1] === 'notte' && x[2] === L.notte).map(x => x[0]);
    JSON.parse(L.foto).forEach((x, i) => (L[NOTTE[i]] = x));
    L.segna = notte;
    L.frase = '';
    R.s = 'segna';
  },
  gufoV: v => {
    const R = S.R;
    if (R.s !== 'gufo') return;
    R.L.chiedi = 0;
    R.L.gufo = vivo(R, v) ? v : null;
    lupConta(R, R.ct);
  },
  lupG: () => {
    const R = S.R;
    if (R.s !== 'alba' || lupCheck(R)) return; // a voto iniziato non si torna a discutere
    R.s = 'giorno';
    dico(R, racconta('discussione'));
    const t = tempoDi('lupus');
    R.L.libero = t < 0;
    if (t < 0) basta(R);
    else clock(t);
  },
  lupSp: () => {
    if (S.R.s === 'giorno') dico(S.R, racconta('spinte'));
  },
});
