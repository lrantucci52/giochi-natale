// Lupus: regole del voto, sorte, segreti mai sulla TV, carta che si gira, voto a turno, narratore dal telefono: node lupus.js
// (le partite intere le gioca gioca.js: G=lupus TEL=30 node gioca.js)
const L = require('./lib');
const { note, att, NOMI } = L,
  OUT = __dirname + '/out/';
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
const u = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* 1. le regole, senza telefoni (con S.prova, come con le persone d'esempio) */
const regole = async b => {
  const p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a);
  await J(
    N => {
      window.u2 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      N.forEach(n => entra(n, false));
      S.view = 'home';
      start('lupus');
      render();
    },
    NOMI.slice(0, 13),
  );
  T('prima si sceglie chi racconta', await J(() => app.innerText.includes('Chi racconta la storia?')));
  T('il sito chiede 5 telefoni', await J(() => document.querySelector('[data-a=lupM][data-v=tel]').disabled));
  await p.click('[data-a=lupM][data-v=narr]');
  T(
    'senza telefoni non si gioca: si chiede di collegarne uno',
    await J(() => /Collegate almeno un telefono/.test(app.innerText) && !document.querySelector('[data-a=lupN]')),
  );
  await J(() => {
    ACT.lupN(S.people[0].id);
    render();
  });
  T('neanche se il narratore era già scelto', (await p.locator('[data-a=lupVia]').count()) === 0);
  await J(() => {
    ACT.lupVia();
    render();
  });
  T(
    'e neanche a carte già date: mai sulla TV',
    await J(() => /mai sulla TV/.test(app.innerText) && !document.querySelector('#hold')),
  );
  await J(() => {
    start('lupus');
    S.prova = 1;
    ACT.lupM('narr');
    ACT.lupN(S.people[0].id);
    render();
  });
  T('pulsante Avvia partita', (await p.innerText('[data-a=lupVia]')).includes('Avvia partita'));
  T(
    'in vista poche cose: le carte, Avvia partita, Cambia i ruoli, Cambia le regole',
    (await p.locator('#app .btn:not(.sm)').count()) === 1 && (await p.locator('[data-a=lupPag]').count()) === 2,
  );
  T(
    'le regole di partenza: ballottaggio, uno esce sempre, ruoli segreti',
    await J(() => S.lup.ballo === 1 && S.lup.obbligo === 1 && S.lup.svela === 'no'),
  );
  for (const k of await J(() => Object.keys(RUOLI))) {
    await J(k => ACT.lupI(k), k);
    const t = await p.innerText('#regole');
    if (!/Per esempio/.test(t) || !/Che cosa fa/.test(t) || /undefined/.test(t)) note('FALLITO', 'spiegazione di ' + k);
    await p.click('#regole .pri');
  }
  T('la «i» di ogni ruolo spiega con un esempio', true);
  // in 5 con il narratore si gioca in 4: non si parte, ma dalla pagina dei ruoli si deve poter tornare a cambiare chi racconta
  const pochi = await J(() => {
    const era = [S.R.f, S.people.map(q => q.off), S.lup.modo, S.lup.narr];
    S.people.forEach((q, i) => (q.off = i > 4));
    S.lup.modo = 'narr';
    S.lup.narr = S.people[0].id;
    S.R.f = 'ruoli';
    render();
    const e = app.querySelector('.btn[data-a=lupPag]'),
      avviso = /servono almeno 5 persone/.test(app.innerText);
    if (e) ACT.lupPag(e.dataset.v);
    render();
    const r = [avviso, !!e, !!app.querySelector('[data-a=lupChi]'), !app.querySelector('[data-a=lupVia]')];
    [S.R.f, , S.lup.modo, S.lup.narr] = era;
    S.people.forEach((q, i) => (q.off = era[1][i]));
    render();
    return r;
  });
  T('in 5 con il narratore: lo dice, e dai ruoli si torna a cambiare chi racconta', pochi.every(Boolean), pochi.join());
  await p.click('[data-a=lupPag][data-v=regole]');
  for (const [k, v] of [
    ['ballo', 0],
    ['obbligo', 0],
    ['voto', 'segreto'],
    ['svela', 'lupo'],
    ['fuori', 'sa'],
    ['calma', 0],
  ])
    await p.click(`[data-a=lupS][data-v="${k}|${v}"]`);
  T(
    'le regole si cambiano prima di iniziare',
    await J(() =>
      ((l, a) => JSON.stringify(l) === JSON.stringify(a))(
        ['ballo', 'obbligo', 'voto', 'svela', 'fuori', 'calma'].map(k => S.lup[k]),
        [0, 0, 'segreto', 'lupo', 'sa', 0],
      ),
    ),
  );
  await p.click('[data-a=lupPag].pri');
  T('e si leggono in una riga', /si dice se chi esce era un lupo/.test(await p.innerText('#app')));
  await J(() => {
    Object.assign(S.lup, { ballo: 1, obbligo: 1, voto: '', svela: 'no', fuori: 'vota', calma: 1 });
    FACOLT.forEach(k => (S.lup.on[k] = ['guardia', 'strega', 'mitomane', 'cacciatore', 'gufo', 'medium'].includes(k)));
    S.lup.cust = true;
    ACT.lupVia();
    S.R.ps.forEach(i => (S.R.vis[i] = true));
    render();
  });
  // v: quanti voti prende ogni persona, in ordine; -1 in fondo a o.no i voti a «Nessuno»
  const conta = (v, o = {}) =>
    J(
      ([v, o]) => {
        const R = S.R;
        Object.assign(S.lup, { ballo: o.ballo ?? 1, obbligo: o.obbligo ?? 1 });
        R.L.notte = 2;
        R.L.cac = null;
        R.L.r = Object.fromEntries(R.ps.map((i, k) => [i, k === 11 ? 'lupo' : 'contadino']));
        R.L.vivi = [...R.ps];
        R.L.gufo = o.gufo != null ? R.ps[o.gufo] : null;
        R.b = R.cv = R.pari = null;
        R.fase = R.s = o.v2 ? 'v2' : 'v1';
        R.sos = (o.v2 || []).map(i => R.ps[i]);
        const c = Object.fromEntries(v.map((n, i) => [R.ps[i], n]).filter(x => x[1]));
        if (o.no) c.nessuno = o.no;
        lupConta(R, c);
        const n = L => L.map(i => R.ps.indexOf(i)).sort((a, b) => a - b);
        return [
          R.s,
          R.s === 'pari' ? n(R.pari.fra) : R.s === 'rogo' ? n([R.L.ultimo].filter(Boolean)) : n(R.sos),
          R.s === 'pari' ? R.pari.posti : 0,
        ];
      },
      [v, o],
    );
  for (const [n, v, o, a] of [
    ['5 3 1: ballottaggio tra i primi due', [5, 3, 1], {}, ['dif', [0, 1], 0]],
    ['4 4 2: ballottaggio tra i due in testa', [4, 4, 2], {}, ['dif', [0, 1], 0]],
    ['5 3 3: moneta per il secondo posto', [5, 3, 3], {}, ['pari', [1, 2], 1]],
    ['3 3 3: se ne estraggono due', [3, 3, 3], {}, ['pari', [0, 1, 2], 2]],
    ['4 1 1 1: sorteggio per un posto', [4, 1, 1, 1], {}, ['pari', [1, 2, 3], 1]],
    ['un solo nome: va al rogo', [0, 6], {}, ['rogo', [1], 0]],
    ['un solo nome, ma si può non mandare fuori nessuno: rogo o grazia', [0, 6], { obbligo: 0 }, ['unico', [1], 0]],
    ['nessun voto, ma qualcuno deve uscire: due a sorte', [], {}, ['pari', [...Array(12).keys()], 2]],
    ['nessun voto e si può: nessuno esce', [], { obbligo: 0 }, ['rogo', [], 0]],
    ['«Nessuno» in testa: nessuno esce', [3, 2], { obbligo: 0, no: 4 }, ['rogo', [], 0]],
    ['«Nessuno» alla pari con il primo: nessuno esce', [4, 2], { obbligo: 0, no: 4 }, ['rogo', [], 0]],
    ['«Nessuno» dietro: ballottaggio', [4, 2], { obbligo: 0, no: 3 }, ['dif', [0, 1], 0]],
    ['gufo più il più votato', [4, 2, 1], { gufo: 5 }, ['dif', [0, 5], 0]],
    ['gufo e pari merito: moneta', [3, 3, 1], { gufo: 5 }, ['pari', [0, 1], 1]],
    ['gufo già votato', [3, 1], { gufo: 0 }, ['dif', [0, 1], 0]],
    [
      '«Nessuno» in testa, ma c’è il gufo: solo quel nome, rogo o grazia',
      [3, 2],
      { obbligo: 0, no: 4, gufo: 5 },
      ['unico', [5], 0],
    ],
    ['senza ballottaggio esce il più votato', [5, 3, 1], { ballo: 0 }, ['rogo', [0], 0]],
    ['senza ballottaggio, pari in due: ballottaggio', [3, 3, 1], { ballo: 0 }, ['dif', [0, 1], 0]],
    ['senza ballottaggio, pari in tre: se ne estraggono due', [2, 2, 2, 1], { ballo: 0 }, ['pari', [0, 1, 2], 2]],
    ['ballottaggio: esce chi ha più voti', [2, 4], { v2: [0, 1] }, ['rogo', [1], 0]],
    ['ballottaggio pari: moneta', [3, 3], { v2: [0, 1] }, ['pari', [0, 1], 1]],
    ['ballottaggio pari, ma si può: nessuno esce', [3, 3], { v2: [0, 1], obbligo: 0 }, ['rogo', [], 0]],
  ]) {
    const r = await conta(v, o);
    T(n, u(r, a), JSON.stringify(r));
  }
  const q = await J(() => {
    // la sorte è giusta: 3000 monete e 3000 sorteggi di due su tre
    const R = S.R,
      [a, b, c] = R.ps;
    let testa = 0;
    const n = [0, 0, 0];
    for (let k = 0; k < 3000; k++) {
      lupPari(R, [a, b], 1, 'rogo');
      ACT.pariM();
      testa += R.pari.presi[0] === a;
      lupPari(R, [a, b, c], 2, 'dif');
      ACT.pariM();
      R.pari.presi.forEach(i => n[R.ps.indexOf(i)]++);
    }
    return [testa / 3000, ...n.map(x => x / 3000)];
  });
  T(
    'la moneta è al 50% e il sorteggio è uguale per tutti',
    Math.abs(q[0] - 0.5) < 0.04 && q.slice(1).every(x => Math.abs(x - 2 / 3) < 0.04),
    q.join(),
  );
  T(
    'la moneta manda avanti da sola',
    await J(async () => {
      Object.assign(S.lup, { obbligo: 1 });
      const R = S.R;
      R.sos = [R.ps[0]];
      R.ct = {};
      R.fase = 'v1';
      lupPari(R, [R.ps[1], R.ps[2]], 1, 'dif');
      ACT.pariM();
      render();
      const chi = R.pari.presi[0];
      await new Promise(r => setTimeout(r, 6500));
      return R.s === 'dif' && R.sos.length === 2 && R.sos[1] === chi;
    }),
  );
  T(
    'alla pari ci si può mettere d’accordo: al rogo va chi si tocca',
    await J(() => {
      const R = S.R;
      basta(R);
      R.fase = 'v2';
      R.L.cac = null;
      R.sos = [R.ps[0], R.ps[1]];
      R.L.vivi = [...R.ps];
      lupPari(R, R.sos, 1, 'rogo');
      ACT.pariS(R.ps[1]);
      const scritto = pariEsito(R.pari, R.pari.sel);
      ACT.pariOk();
      return R.s === 'rogo' && R.L.ultimo === R.ps[1] && scritto === 'Al rogo va ' + name(R.ps[1]);
    }),
  );
  T(
    'se va via chi era già al ballottaggio si rifà il conto, senza perdere gli altri',
    await J(() => {
      const R = S.R,
        [a, b, c] = R.ps;
      basta(R);
      R.L.cac = null;
      R.L.vivi = [...R.ps];
      R.L.gufo = null;
      R.fase = 'v1';
      R.sos = [];
      lupConta(R, { [a]: 5, [b]: 3, [c]: 3 });
      const prima = R.s === 'pari' && R.sos.join() === a;
      R.L.vivi = R.L.vivi.filter(i => i !== a);
      lupUscito(R, [a]);
      return prima && R.s === 'dif' && [...R.sos].sort().join() === [b, c].sort().join();
    }),
  );
  /* la notte passo per passo, dal computer */
  await J(() => {
    const R = S.R,
      k = ['lupo', 'lupo', 'lupo', 'veggente', 'guardia', 'strega', 'mitomane', 'cacciatore', 'gufo', 'medium'];
    basta(R);
    Object.assign(R.L, { cac: null, vivi: [...R.ps], notte: 1, storia: [], rogo: null, gufo: null, heal: true, pois: true });
    R.ps.forEach((i, j) => (R.L.r[i] = k[j] || 'contadino'));
    R.s = 'rogo';
    ACT.lupNotte();
    render();
  });
  // dal PC, davanti a tutti: né nomi né risposte, e la pagina è la stessa con altri ruoli e con i ruoli già fuori
  const visto = async () => {
    const x = [];
    await p.click('[data-a=passoA]');
    for (let k = 0; k < 6; k++) {
      x.push(await p.innerText('#app'));
      await p.click('[data-a=passoF]');
    }
    x.push(await p.innerText('#app'));
    await J(() => {
      S.R.L.fatti = [];
      render();
    });
    return x;
  };
  const giro = await visto();
  T(
    'dal PC si chiama un ruolo dopo l’altro, i lupi prima del veggente',
    ['la guardia', 'i lupi', 'la strega', 'il veggente', 'il gufo', 'il mitomane'].every((x, k) =>
      new RegExp(`Si svegli(a|ano) ${x}`).test(giro[k]),
    ) && /La notte è finita/.test(giro[6]),
    giro.join('|'),
  );
  T(
    'ogni ruolo legge che cosa fare e quando richiudere gli occhi, e il narratore che cosa dire',
    giro.slice(0, 6).every(x => /Poi richiud/.test(x) && /Leggi ad alta voce/.test(x) && /chiud(i|ete) gli occhi/.test(x)),
  );
  await p.click('[data-a=passoA]');
  await p.click('[data-a=passoF]');
  await p.click('[data-a=passoI]');
  T('se si è andati troppo avanti si torna indietro', /Si sveglia la guardia/.test(await p.innerText('#app')));
  await J(() => {
    S.R.L.passo = null;
    S.R.L.fatti = [];
    render();
  });
  const v1 = await visto();
  await J(() => {
    const R = S.R;
    window.__v = [R.L.r, R.L.vivi];
    R.L.r = Object.fromEntries(R.ps.map((i, k) => [i, R.L.r[R.ps[(k + 5) % R.ps.length]]]));
    R.L.vivi = R.ps.slice(3);
    render();
  });
  const v2 = await visto();
  T(
    'la notte dal PC è identica chiunque sia chi, e non fa nomi',
    `${v1}` === `${v2}` && !NOMI.slice(1, 13).some(n => `${v1}`.includes(n)),
  );
  await J(() => {
    [S.R.L.r, S.R.L.vivi] = window.__v;
    render();
  });
  // le stesse chiamate dal telefono del narratore: la guida gli dà le risposte e segna i nomi
  const fai = (k, v) =>
    J(
      ([k, v]) => {
        ACT.passoA(k);
        v.forEach(([a, i]) => ACT[a](i[0] === 'x' ? 'x' + S.R.ps[i.slice(1)] : i === 'salva' ? i : S.R.ps[i]));
        const g = guida(S.R);
        ACT.passoF();
        return [g.fai, g.esito].join(' ');
      },
      [k, v],
    );
  await fai('guardia', [['nPick', 3]]);
  T('il veggente ha la risposta', /È un lupo/.test(await fai('veggente', [['nPick', 0]])));
  await fai('lupo', [['nPick', 7]]);
  T('la strega sa chi è stato colpito', (await fai('strega', [['stPick', 'x10']])).includes(await J(() => name(S.R.ps[7]))));
  await fai('gufo', [['nPick', 1]]);
  T('il mitomane diventa lupo', /Diventa un lupo/.test(await fai('mitomane', [['nPick', 2]])));
  T(
    'prima di svegliare tutti il narratore rilegge la notte, e la TV non dice niente',
    await J(() => {
      S.R.L.passo = null;
      S.R.L.fatti = chiamatiPc(S.R);
      render();
      const g = riepilogo(S.R),
        t = JSON.stringify(g);
      return (
        g.esito.includes(name(S.R.ps[7])) &&
        g.esito.includes(name(S.R.ps[10])) &&
        /era il cacciatore/.test(t) &&
        /è un lupo/.test(t) &&
        !S.R.ps.some(i => app.innerText.includes(name(i)))
      );
    }),
  );
  await J(() => {
    ACT.nFine();
    render();
  });
  const r = await J(() => {
    const R = S.R,
      L = R.L;
    return [R.s, L.morti.map(i => R.ps.indexOf(i)).sort(), L.cac === R.ps[7], L.r[R.ps[6]], L.gufo === R.ps[1], L.pois, L.heal];
  });
  T('la mattina è giusta', u(r, ['alba', [10, 7], true, 'lupo', true, false, true]), JSON.stringify(r));
  T(
    'della mattina la TV non dice i ruoli (il cacciatore sì, deve agire)',
    await J(() => !/lupo|veggente|contadino/i.test(app.innerText.replace(S.R.L.frase, ''))),
  );
  await J(() => document.querySelector(`[data-a=cac][data-v="${S.R.ps[11]}"]`).click());
  T('il cacciatore porta via una persona', await J(() => S.R.L.vivi.length === S.R.ps.length - 3));
  /* dal PC: chi non si sveglia lo tocca il narratore, e se sbaglia corregge */
  await p.click('[data-a=lupCorr]');
  T(
    'si corregge: tornano tutti in gioco, con i nomi già segnati',
    await J(() => S.R.s === 'segna' && S.R.L.vivi.length === S.R.ps.length && S.R.L.segna.length === 2 && S.R.L.pois),
  );
  await J(() => document.querySelector(`[data-a=segna][data-v="${S.R.ps[7]}"]`).click());
  await p.click('[data-a=segnaF]');
  T(
    'ed esce solo chi è segnato',
    await J(() => S.R.s === 'alba' && u2(S.R.L.morti, [S.R.ps[10]]) && !S.R.L.cac && S.R.L.gufo === S.R.ps[1]),
  );
  T('la correzione non fa dimenticare chi è stato protetto', await J(() => S.R.L.prot === S.R.ps[3]));
  await J(() => {
    S.R.L.man = {};
    S.R.L.gufo = null;
    ACT.lupCorr();
    render();
  });
  await p.click('[data-a=segnaF]');
  await p.click('[data-a=lupG]');
  await p.click('[data-a=lupV1]');
  T('prima del voto non si sa che c’è un nome del gufo', await J(() => S.R.s === 'v1' && !/gufo/i.test(app.innerText)));
  await J(() => {
    const R = S.R;
    R.lv.v = Object.fromEntries(R.lv.ord.map(i => [i, R.ps[i === R.ps[5] ? 6 : 5]]));
    lupChiuso(R);
    ACT.lupEs();
    render();
  });
  T('senza il telefono del narratore il gufo si dichiara a voto chiuso', /Chi ha scelto il gufo/.test(await p.innerText('#app')));
  await J(() => document.querySelector(`[data-a=gufoV][data-v="${S.R.ps[1]}"]`).click());
  T(
    'e quel nome va al ballottaggio con il più votato',
    await J(() => S.R.s === 'dif' && u2(S.R.sos, [S.R.ps[1], S.R.ps[5]]) && /scelto dal gufo/.test(app.innerText)),
  );
  await J(() => {
    basta(S.R);
    S.R.b = S.R.man = S.R.lv = null;
    uccidi(S.R, S.R.ps[10], 'notte');
    uccidi(S.R, S.R.ps[7], 'notte');
    uccidi(S.R, S.R.ps[11], 'cacciatore');
    S.R.L.cac = null;
    S.R.L.r[S.R.ps[6]] = 'lupo';
  });
  /* la guardia del corpo: mai la stessa persona per due notti di fila */
  const guardia = await J(() => {
    const R = S.R,
      L = R.L,
      prima = JSON.stringify([L.vivi, L.storia, L.notte, L.r]),
      g = R.ps[4],
      a = R.ps[3],
      b = R.ps[11],
      notte = (chi, lupi) => {
        nuovaNotte(R);
        const nomi = chiamata(R, 'guardia').o.map(x => x[0]);
        L.man = { guardia: chi, lupo: lupi };
        L.vitt = lupi;
        risolvi(R);
        const morto = L.morti.includes(lupi);
        L.vivi = [...R.ps];
        L.cac = null;
        return [nomi.includes(a), nomi.includes(b), nomi.includes(g), morto];
      };
    L.vivi = [...R.ps];
    L.prot = null;
    const esce = [notte(a, a), notte(a, a), notte(a, a), notte(b, b), notte(null, a), notte(b, b)];
    S.lup.io = 1;
    esce.push(notte(g, g), notte(g, g));
    S.lup.io = 0;
    [L.vivi, L.storia, L.notte, L.r] = JSON.parse(prima);
    L.gufo = R.ps[1];
    R.s = 'alba';
    basta(R);
    render();
    return esce;
  });
  T(
    'la guardia non ripete: seconda notte no, terza sì; se salta una notte può ripetere',
    u(guardia.slice(0, 6), [
      [true, true, false, false],
      [false, true, false, true],
      [true, true, false, false],
      [false, true, false, false],
      [true, false, false, true],
      [true, true, false, false],
    ]),
    JSON.stringify(guardia),
  );
  T(
    'se stessa solo se lo si sceglie prima, e mai due volte di fila',
    guardia[6][2] && !guardia[6][3] && !guardia[7][2] && guardia[7][3],
    JSON.stringify(guardia),
  );
  /* il tempo per discutere: 3 minuti, quelli pronti, uno a scelta, oppure senza limite */
  const tempo = await J(() => {
    const riga = () => {
        const d = document.createElement('div');
        d.innerHTML = tempoRiga('lupus').slice(2).join('');
        return [d.querySelector('[aria-pressed=true]').textContent, d.querySelector('.quanti')?.textContent];
      },
      r = [riga()];
    ACT.tempoG('altro');
    ACT.tempoP('1');
    r.push(riga());
    ACT.tempoP('-1');
    r.push(riga()); // tornati a 3 minuti i tasti meno e più restano lì
    ACT.tempoG('-1');
    r.push(riga(), lupRiassunto().split(',')[0]);
    ACT.lupG();
    r.push(lupTempo(S.R), /Il tempo è finito/.test(G.lupus.view(S.R)));
    S.R.s = 'alba';
    delete S.tempi.lupus;
    return r;
  });
  T(
    'il tempo per discutere si sceglie, anche libero',
    u(tempo, [
      ['3 min', null],
      ['Altro', '3 minuti e mezzo'],
      ['Altro', '3 minuti'],
      ['Senza limite', null],
      'Si discute per quanto volete',
      false,
      false,
    ]),
    JSON.stringify(tempo),
  );
  /* il voto a turno, a voce, toccando i nomi sulla TV */
  await p.click('[data-a=lupG]');
  await p.click('[data-a=lupV1]');
  const turni = await J(() => [
    S.lup.voto || lupModo(),
    S.R.lv.ord.length,
    S.R.lv.ord[0] === S.R.ps[S.R.ps.indexOf(S.R.L.storia.at(-1)[0]) + 1] || S.R.lv.ord[0] === S.R.ps[0],
  ]);
  T('in 12 si vota a turno, anche chi è uscito', u(turni.slice(0, 2), ['turno', 12]), JSON.stringify(turni));
  const vota = i => J(i => document.querySelector(`.urna [data-a=manV][data-v="${S.R.ps[i]}"]`).click(), i);
  const chi = () => J(() => S.R.ps.indexOf(S.R.b?.who[0]));
  let primo = await chi();
  await J(() => (window.__r = S.R));
  T(
    'non si può votare per sé',
    (await p.locator(`.urna [data-a=manV][data-v="${await J(i => S.R.ps[i], primo)}"]`).count()) === 0,
  );
  await vota(primo === 3 ? 4 : 3);
  await att(1200);
  T(
    'il voto si vede subito, con chi ha votato chi',
    await J(
      ([a, b]) => document.querySelector(`[data-voto="${S.R.ps[a]}|${S.R.ps[b]}"]`) && / ha votato /.test(app.innerText),
      [primo, primo === 3 ? 4 : 3],
    ),
  );
  T('e tocca a un altro', (await chi()) !== primo);
  await p.screenshot({ path: OUT + 'lup-turno.png' });
  await J(() => {
    const R = S.R;
    R.lv.v = { [R.ps[0]]: R.ps[3], [R.ps[1]]: R.ps[3], [R.ps[2]]: R.ps[3], [R.ps[3]]: R.ps[4] };
    lupChiuso(R);
    render();
  });
  await p.click('[data-a=lupEs]');
  T('gufo più il più votato', u(await J(() => [S.R.s, S.R.sos.map(i => S.R.ps.indexOf(i)).sort()]), ['dif', [1, 3]]));
  await J(() => {
    ACT.lupV2();
    render();
  });
  T(
    'al ballottaggio votano solo gli altri in gioco',
    await J(() => S.R.lv.ord.length === S.R.L.vivi.length - 2 && !S.R.lv.ord.some(i => S.R.sos.includes(i))),
  );
  /* chi esce */
  const rogo = async (v, i) => {
    await J(
      ([v, i]) => {
        S.lup.svela = v;
        S.R.L.vivi = [...S.R.ps];
        S.R.L.cac = null;
        S.R.L.r[S.R.ps[i]] = i ? 'veggente' : 'lupo';
        ACT.rogo(S.R.ps[i]);
        S.R.L.frase = '';
        render();
      },
      [v, i],
    );
    return (
      (await p.innerText('#app')) +
      ' ' +
      (await J(() => [...document.querySelectorAll('#app svg[aria-label]')].map(x => x.getAttribute('aria-label')).join()))
    );
  };
  const a = await rogo('no', 0),
    c = await rogo('no', 3);
  T(
    'di base la TV non dice che cosa era, e un lupo e un buono si vedono uguali',
    !/lupo|veggente/i.test(a + c) && a.replaceAll(NOMI[1], 'X') === c.replaceAll(NOMI[4], 'X'),
    a + '\n' + c,
  );
  T(
    'se si vuole dice solo se era un lupo',
    /era un lupo/.test(await rogo('lupo', 0)) &&
      /non era un lupo/.test(await rogo('lupo', 3)) &&
      !/Veggente/.test(await rogo('lupo', 3)),
  );
  T('oppure il ruolo', /Veggente/.test(await rogo('ruolo', 3)));
  await J(() => {
    S.prova = 0; // nella prova i punti non contano
    S.R.L.mito = { id: S.R.ps[6], e: 'lupo' };
    S.R.L.vivi = S.R.ps.slice(3, 6);
    ACT.lupNotte();
    render();
  });
  T(
    'fine: vince il villaggio, e ora si vedono tutte le carte',
    await J(() => S.R.win === 'villaggio' && /Mitomane, poi lupo/.test(app.innerText)),
  );
  T('un punto anche al narratore', await J(() => P(S.lup.narr).pts === 1));
  await p.context().close();
};

const entrano = async (b, p, n, gia = 0) => {
  const cod = await p.evaluate(() => S.net.codice),
    F = await Promise.all(NOMI.slice(0, n).map(x => L.phone(b, cod, x, { bot: false })));
  for (const [i, f] of F.entries()) {
    await f.fill('#nome', f.nome);
    await f.click('form .btn');
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
    await p.waitForFunction(n => S.people.length > n, i + gia);
  }
  return F;
};
const strumenti = p => {
  const J = (f, a) => p.evaluate(f, a);
  return {
    J,
    fino: async (f, a) => {
      for (let i = 0; i < 80; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    },
    // gira la carta, legge, la ricopre
    legge: async f => {
      await f.click('.copre');
      const t =
        (await f.innerText('#cartona')) +
        ' ' +
        ((await f.locator('#cartona .davanti svg').count()) ? await f.getAttribute('#cartona .davanti svg', 'aria-label') : '');
      await f.click('#cartona .rigira');
      return t;
    },
  };
};

/* 2. uno di loro racconta, dal telefono */
const narratore = async b => {
  const p = await L.tv(b, { calm: 1, clock: false }),
    { J, fino, legge } = strumenti(p),
    F = await entrano(b, p, 7);
  await J(() => {
    start('lupus');
    ACT.lupM('narr');
    ACT.lupN(S.people[0].id);
    render();
  });
  await F[1].click('text=Che cosa fanno i ruoli?');
  await F[1].click('.ruoli .voceR');
  T('sul telefono ogni ruolo si tocca e si spiega', /Per esempio/.test(await F[1].innerText('.ruoli')));
  await F[1].click('text=Chiudi l’elenco dei ruoli');
  await J(() => {
    ACT.lupVia();
    S.R.ps.forEach((i, k) => (S.R.L.r[i] = ['lupo', 'veggente', 'guardia'][k] || 'contadino'));
    render();
  });
  await F[1].waitForSelector('.copre.grande');
  const coperte = await Promise.all(F.slice(1).map(f => f.innerText('#m')));
  T('da coperte le carte sono tutte uguali', new Set(coperte).size === 1);
  T('e nella pagina non c’è scritto il ruolo', !/lupo|veggente|contadino/i.test(coperte.join()));
  const carta = await legge(F[1]);
  T(
    'un tocco la gira: ruolo, che cosa fare, esempio, come si vince',
    /Lupo/.test(carta) && /Che cosa fai/.test(carta) && /Vinci/.test(carta) && /Per esempio/.test(carta),
    carta,
  );
  T(
    'niente «i» da cercare, e niente scritto due volte',
    !(await F[1].locator('.inf').count()) && carta.split('Che cosa fai').length === 2,
  );
  T(
    'ricoprirla dice alla TV che è stata vista',
    await fino(() => S.R.vis[S.R.ps[0]] && document.querySelectorAll('.distribuite .vista').length === 1),
  );
  await F[2].click('.copre');
  await F[2].waitForSelector('#cartona');
  await F[0].click('text=Comincia lo stesso');
  await F[2].waitForFunction(() => !document.querySelector('#cartona'));
  T('se cambia il momento la carta si ricopre da sola', true);
  await F[0].waitForSelector('text=Chiama il veggente');
  // la TV dice quale ruolo è sveglio, mai chi è
  const muta = () => J(() => !S.R.ps.some(i => app.innerText.includes(name(i))));
  T('sulla TV tutti chiudono gli occhi', /Chiudete tutti gli occhi/.test(await p.innerText('#app')) && (await muta()));
  await F[0].click('text=Chiama il veggente');
  await F[0].click(`.o.g button:has-text("${F[1].nome}")`);
  await F[0].waitForSelector('.esito');
  const tvV = await p.innerText('#app');
  T(
    'in TV chi si sveglia legge che cosa deve fare',
    /Si sveglia il veggente/.test(tvV) && /Indica una persona/.test(tvV) && /Poi richiudi gli occhi/.test(tvV),
  );
  T(
    'la risposta sta solo sul telefono del narratore',
    /È un lupo/.test(await F[0].innerText('.esito')) && !/È un lupo/.test(tvV) && (await muta()),
  );
  T('il narratore ha la carta con i ruoli di tutti', new RegExp('Lupo\\s+' + F[1].nome).test(await legge(F[0])));
  T(
    'l’admin che gioca vede solo la sua carta: niente chiamate e niente comandi',
    await J(() => {
      S.guide = [S.people[1].id];
      const f = Tel.foto(S.people[1].tel)[0],
        n = Tel.foto(S.people[2].tel)[0];
      S.guide = [S.people[0].id];
      return !f.cm && f.v === n.v && f.t === n.t && !!f.ruolo;
    }),
  );
  await F[0].click('text=Fatto, chiama i lupi');
  await F[0].waitForSelector('text=I lupi si svegliano');
  T('TV e telefono vanno di pari passo', await fino(() => /Si svegliano i lupi/.test(app.innerText)));
  await F[0].click('.fondo .btn');
  await F[0].waitForSelector('text=Com’è andata');
  await F[0].click('.notteL button:has-text("Veggente")');
  T('dal riepilogo si torna a una scelta', await F[0].waitForSelector('text=Si sveglia il veggente').then(() => true));
  await F[0].click('.fondo .btn');
  await F[0].click('text=Sveglia il villaggio');
  T('il narratore porta alla mattina', await fino(() => S.R.s === 'alba'));
  await F[0].click('text=Avvia la discussione');
  await F[0].click('.btn:has-text("Si vota")');
  T('si vota a turno dal telefono', await fino(() => S.R.s === 'v1' && S.R.b?.turno && S.R.lv.ord.length === 6));
  const nome = f => J(n => S.people.find(x => x.name === n).id, f.nome);
  const id = await Promise.all(F.map(nome));
  const ord = await J(() => S.R.lv.ord);
  let primo = F[id.indexOf(ord[0])];
  await primo.waitForSelector('text=Chi sospetti?');
  const altro = F[id.indexOf(ord[1])];
  T(
    'gli altri aspettano, il prossimo lo sa',
    /Poi tocca a te/.test(await altro.innerText('#m')) && (await altro.locator('.o.g button').count()) === 0,
  );
  for (const i of ord) {
    const f = F[id.indexOf(i)],
      v = i === id[1] ? id[2] : id[1];
    await f.waitForSelector('text=Chi sospetti?');
    await f.click(`.o.g button:has-text("${F[id.indexOf(v)].nome}")`);
    if (i === ord[0]) {
      T(
        'il voto arriva in TV con chi l’ha dato',
        await fino(([a, b]) => !!document.querySelector(`[data-voto="${a}|${b}"]`), [i, v]),
      );
      await fino(i => S.R.b?.who[0] !== i, i);
      T('chi ha votato lo rilegge', await f.waitForSelector('text=Hai votato').then(() => true));
    }
  }
  T('votano tutti e si vedono i voti', await fino(() => S.R.s === 'esito' && Object.keys(S.R.lv.v).length === 6));
  T('poi il ballottaggio parte da solo', await fino(() => S.R.s === 'dif' && S.R.sos.length === 2));
  T('chi è al ballottaggio lo legge', await F[1].waitForSelector('text=/Sei al ballottaggio/').then(() => true));
  /* la notte, dal telefono del narratore: fino all'alba da fuori non cambia niente, qualunque cosa segni */
  await J(() => {
    const R = S.R,
      k = ['lupo', 'veggente', 'guardia', 'strega', 'contadino', 'contadino'];
    basta(R);
    R.b = R.lv = R.sos = null;
    Object.assign(R.L, { cac: null, rogo: null, storia: [], vivi: [...R.ps], notte: 1, heal: true, pois: true });
    R.L.orig = ['lupo', 'veggente', 'guardia', 'strega', 'contadino'];
    R.ps.forEach((i, j) => (R.L.r[i] = k[j]));
    uccidi(R, R.ps[2], 'rogo'); // la guardia è fuori: si chiama lo stesso
    window.suoni = [];
    const o = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      suoni.push('nota');
      return o.call(this);
    };
    if (window.speechSynthesis) speechSynthesis.speak = x => suoni.push(x.text);
    ACT.lupNotte();
    render();
    suoni.length = 0;
  });
  await F[0].waitForSelector('text=Chiama la guardia');
  // quello che si vede e si sente: la TV e i telefoni di tutti tranne il narratore. La TV cambia solo con il ruolo chiamato:
  // quale persona è, se è già fuori e che cosa sceglie non si deve capire
  const fuori = () =>
    J(() =>
      JSON.stringify([
        app.innerText,
        document.body.className,
        S.people.slice(1).map(x => ({ ...Tel.schermo(x.tel), cm: 0 })),
        window.suoni,
      ]),
    );
  const diversi = [],
    nomeB = i => `.o.g button:has-text("${F[i].nome}")`;
  await F[0].click('text=Chiama la guardia');
  await F[0].waitForSelector('text=Si sveglia la guardia');
  T('un ruolo già fuori si chiama lo stesso', /leggi lo stesso/.test(await F[0].innerText('#m')));
  T(
    'e sulla TV non si capisce che è fuori',
    await J(() => {
      const prima = nottata(S.R),
        v = S.R.L.vivi;
      S.R.L.vivi = [...S.R.ps];
      const dopo = nottata(S.R);
      S.R.L.vivi = v;
      return prima === dopo;
    }),
  );
  for (const [ruolo, tocca] of [
    ['il veggente', nomeB(1)],
    ['i lupi', nomeB(2)], // i lupi scelgono il veggente
    ['la strega', nomeB(5)],
  ]) {
    await F[0].click('.fondo .btn');
    await F[0].waitForSelector(`h1:has-text("${ruolo}")`);
    await att(300);
    const prima = await fuori();
    await F[0].click(tocca);
    await att(500);
    if ((await fuori()) !== prima) diversi.push(ruolo);
  }
  T('le scelte non cambiano niente sulla TV e sugli altri telefoni', !diversi.length, diversi.join());
  await F[0].click('.fondo .btn');
  await F[0].waitForSelector('text=Com’è andata');
  T(
    'il riepilogo dice chi non arriva al mattino, solo al narratore',
    (await F[0].innerText('.esito').then(t => [2, 5].every(i => t.includes(F[i].nome)))) && (await muta()),
  );
  await F[0].click('text=Sveglia il villaggio');
  T(
    'all’alba escono tutti insieme, compreso chi hanno scelto i lupi',
    await fino(() => S.R.s === 'alba' && S.R.L.morti.length === 2 && S.R.L.morti.every(i => app.innerText.includes(name(i)))),
  );
  /* il telefono del narratore cade di notte: si continua dal PC, senza segreti, o da un altro telefono */
  await J(() => {
    ACT.rogo('');
    S.R.L.vivi = [...S.R.ps];
    ACT.lupNotte();
    const perso = Tel.perso; // resta scollegato anche se il telefono prova a rientrare
    Tel.perso = x => x.id === S.lup.narr0 || perso(x);
    S.lup.narr0 = S.people[0].id;
    render();
  });
  T(
    'senza il telefono del narratore la TV non mostra segreti e chiede chi continua',
    await J(
      () =>
        S.R.s === 'notte' &&
        !document.querySelector('.sveglia,[data-a=passoA],#app svg[role=img]') &&
        !!document.querySelector('[data-a=lupPc]') &&
        /non è collegato/.test(app.innerText) &&
        /smette di giocare/.test(app.innerText),
    ),
  );
  await p.screenshot({ path: OUT + 'lup-sostituto.png' });
  await J(() => {
    S.R.L.vivi = S.R.L.vivi.filter(i => i !== S.R.ps[4]);
    render();
  });
  await p.click('[data-a=lupPc]');
  T(
    'oppure continua dal PC: le chiamate, nessun nome di chi gioca',
    await J(() => !!document.querySelector('[data-a=passoA]') && !S.R.ps.some(i => app.innerText.includes(name(i)))),
  );
  await p.screenshot({ path: OUT + 'lup-pc.png' });
  await J(() => {
    S.R.L.pc = 0;
    render();
  });
  T('se c’è chi è già uscito propone solo lui', (await p.locator('[data-a=lupNarr]').count()) === 1);
  await p.click('[data-a=lupNarr]');
  T('e continua dal suo telefono', await F[5].waitForSelector('text=Leggi ad alta voce').then(() => true));
  await p.context().close();
};

/* 3. racconta il sito */
const sito = async b => {
  const p = await L.tv(b, { calm: 1, clock: false }),
    { J, fino, legge } = strumenti(p),
    F = await entrano(b, p, 7);
  await J(() => {
    start('lupus');
    ACT.lupM('tel');
    S.lup.on = { strega: true, mitomane: true };
    S.lup.cust = true;
    S.lup.calma = 0;
    S.lup.fuori = 'sa';
    ACT.lupVia();
    const k = ['lupo', 'lupo', 'veggente', 'strega', 'mitomane', 'guardia', 'contadino'];
    S.R.ps.forEach((i, j) => (S.R.L.r[i] = k[j]));
    S.R.ps.forEach(i => (S.R.vis[i] = true));
    S.R.L.notte = 1;
    ACT.lupNotte();
    render();
  });
  await F[6].waitForSelector('text=Notte 2');
  const dice = async (n, i, re) => {
    const t = await legge(F[i]);
    T(n, re.test(t), t);
  };
  await dice('il lupo sa che cosa fare', 0, /chi volete eliminare/);
  /* la guardia ha già protetto F[6] la notte prima; i lupi non possono scegliere un altro lupo */
  await J(() => {
    S.R.L.prot = S.R.ps[6];
    render();
  });
  await att(400);
  T(
    'da fuori nessun nome è diverso dagli altri',
    (await F[5].evaluate(
      () => new Set([...document.querySelectorAll('.o.g button')].map(b => b.className + b.disabled)).size,
    )) === 1,
  );
  await F[5].click(`.o.g button:has-text("${F[6].nome}")`);
  T(
    'la guardia non può ripetere, e la carta le dice perché',
    /Stanotte non vale[\s\S]*due notti di fila/.test(await F[5].innerText('#cartona')),
  );
  await F[5].click('#cartona .rigira');
  await F[0].click(`.o.g button:has-text("${F[1].nome}")`);
  T('un lupo non può scegliere un altro lupo', /I lupi sono/.test(await F[0].innerText('#cartona')));
  await F[0].click('#cartona .rigira');
  T('e quelle scelte non valgono', await J(() => !Object.keys(S.R.L.sc).length));
  await J(() => {
    S.lup.io = 1;
    render();
  });
  await att(400);
  await F[5].click('.copre');
  await F[5].click('text=Proteggi te');
  T('con la regola giusta la guardia protegge se stessa, dalla carta', await fino(() => S.R.L.sc[S.R.ps[5]] === S.R.ps[5]));
  await F[5].click('#cartona .atti .btn');
  await J(() => {
    S.lup.io = 0;
    S.R.L.prot = null;
    S.R.L.sc = {};
    render();
  });
  await att(400);
  await dice('chi non ha poteri sa che deve solo toccare un nome', 6, /non ha effetto/);
  const fuori = await Promise.all(F.map(f => f.innerText('#m > h1, #m > p')));
  T('con la carta coperta tutti vedono la stessa cosa', new Set(fuori).size === 1, fuori.join());
  const tocca = (i, j) => F[i].click(`.o.g button:has-text("${F[j].nome}")`);
  await tocca(0, 5);
  await tocca(1, 5);
  await tocca(2, 0);
  await F[2].waitForSelector('text=Scelta fatta');
  await dice('il veggente legge la risposta', 2, new RegExp(F[0].nome + ' è un lupo'));
  await tocca(2, 1);
  await att(400);
  T('e non può chiederne un’altra', await J(() => S.R.L.sc[S.R.ps[2]] === S.R.ps[0]));
  await tocca(3, 0);
  await tocca(4, 0);
  await tocca(5, 6);
  await tocca(6, 0);
  T('la notte finisce da sola', await fino(() => S.R.s === 'strega'));
  await F[3].waitForSelector('text=Quasi mattina');
  const quasi = await Promise.all(F.slice(1).map(f => f.waitForSelector('text=Quasi mattina').then(() => f.innerText('#m'))));
  T('nessuno capisce chi è la strega', new Set(quasi).size === 1);
  await F[3].click('.copre');
  T('la strega sa chi salvare', new RegExp('I lupi hanno scelto ' + F[5].nome).test(await F[3].innerText('#cartona')));
  await F[3].click(`#cartona .atti >> text=Salva ${F[5].nome}`);
  await F[3].click('#cartona .atti .btn');
  T('la pozione arriva', await fino(() => S.R.L.st.v.join() === 'salva' && S.R.L.st.ok));
  await J(() => {
    basta(S.R);
    G.lupus.end(S.R);
    render();
  });
  await F[4].waitForSelector('text=Sei ancora in gioco');
  await dice('il mitomane scopre il nuovo ruolo', 4, /Adesso sei un lupo/);
  await dice('gli altri lupi lo sanno', 0, new RegExp('un lupo in più: ' + F[4].nome));
  T('salvato dalla strega', await J(() => S.R.L.morti.length === 0 && S.R.L.heal === false));
  await J(() => {
    ACT.rogo(S.R.ps[6]);
    render();
  });
  await F[6].waitForSelector('text=Sei fuori');
  await dice('se lo si è scelto, chi è fuori sa tutto', 6, new RegExp(F[0].nome + ': lupo'));
  await J(() => {
    S.lup.fuori = 'vota';
    render();
  });
  await att(400);
  const t = await legge(F[6]);
  T('di base chi è fuori non sa i ruoli', !new RegExp(F[0].nome + ': lupo').test(t), t);
  /* il voto lo fa partire una persona: non il tempo, e non chiunque */
  const ad = await J(() => S.people.findIndex(x => x.id === Comando.admin()));
  await J(() => {
    const R = S.R;
    R.L.cac = null;
    R.L.vivi = [...R.ps];
    R.s = 'alba';
    ACT.lupG();
    clock(1);
    render();
  });
  await fino(() => /Il tempo è finito/.test(app.innerText));
  await att(700);
  T('a tempo finito il voto non parte da solo', await J(() => S.R.s === 'giorno' && !S.R.b));
  await F[ad].waitForSelector('#m .btn:has-text("Si vota")');
  const conTasto = (await Promise.all(F.map(f => f.locator('#m .btn:has-text("Si vota")').count()))).filter(Boolean).length;
  T('il tasto per votare ce l’ha solo l’admin', conTasto === 1, conTasto);
  T('e il computer può farlo lo stesso', (await p.locator('[data-a=qui]').count()) === 1, await p.innerText('#app'));
  await F[ad].click('#m .btn:has-text("Si vota")');
  T('con il suo tocco parte il voto', await fino(() => S.R.s === 'v1' && /La discussione è chiusa/.test(app.innerText)));
  T(
    'e non si torna a discutere',
    await J(() => {
      ACT.lupG();
      ACT.lupSp();
      return S.R.s === 'v1' && !/Chi non ha ancora parlato/.test(S.R.L.frase);
    }),
  );
  await p.context().close();
};

/* 4. casi rari: pausa, un telefono solo, gli ultimi tre, voto segreto a voce, narratore al PC con il telefono acceso */
const casi = async b => {
  const p = await L.tv(b, { calm: 1 }),
    { J, fino } = strumenti(p);
  await J(
    n => {
      n.forEach(x => entra(x, false));
      render();
    },
    NOMI.slice(7, 13),
  );
  const F = await entrano(b, p, 1, 6),
    f = F[0];
  await J(n => {
    start('lupus');
    ACT.lupM('narr');
    ACT.lupN(S.people.find(x => x.name === n).id);
    S.lup.on = { gufo: true };
    S.lup.cust = true;
    S.lup.lupi = 1;
    ACT.lupVia();
    render();
  }, f.nome);
  T(
    'l’unico telefono è del narratore: prima lo passa a chi deve guardare la carta',
    await f.waitForSelector('text=/Passa il telefono a/').then(() => true),
  );
  T('e la guida del narratore intanto non c’è', !/narratore|Comincia lo stesso/.test(await f.innerText('#m')));
  for (let k = 0; k < 60 && !(await J(() => S.R.ps.every(i => S.R.vis[i]))); k++) {
    const cop = f.locator('.copre'),
      sono = f.locator('button:has-text("Sono ")');
    if (await f.locator('#cartona').count()) await f.click('#cartona .rigira');
    else if (await sono.count()) await sono.first().click();
    else if (await f.locator('.btn.pri:not([disabled]):has-text("Ho visto")').count())
      await f.click('.btn.pri:not([disabled]):has-text("Ho visto")');
    else if (await cop.count()) await cop.first().click();
    await att(250);
  }
  T('tutti hanno visto la loro carta', await J(() => S.R.ps.every(i => S.R.vis[i])));
  await f.click('text=Comincia la prima notte');
  await f.waitForSelector('text=Leggi ad alta voce');
  /* il PC scelto dal narratore, con il telefono acceso */
  await p.click('[data-a=lupPc]');
  await f.waitForSelector('text=Racconti dal PC');
  await p.click('[data-a=passoA]');
  T('dal PC i tasti sono subito lì, senza «Fai da qui»', (await p.locator('[data-a=passoF]').count()) === 1);
  await J(() => {
    ACT.rogo('');
    ACT.lupNotte();
    render();
  });
  T('e resta il PC anche la notte dopo', (await p.locator('[data-a=passoA]').count()) === 1);
  await f.click('text=Racconta dal telefono');
  T('poi si può tornare al telefono', await f.waitForSelector('text=/^Chiama /').then(() => true));
  /* gli ultimi tre: al ballottaggio non votano i sospettati */
  const tre = await J(() => {
    const R = S.R;
    S.lup.voto = '';
    R.L.vivi = R.ps.slice(0, 3);
    R.L.r = Object.fromEntries(R.ps.map((i, k) => [i, k ? 'contadino' : 'lupo']));
    R.fase = 'v1';
    R.sos = R.ps.slice(0, 2);
    R.s = 'dif';
    ACT.lupV2();
    render();
    const chi = R.lv.ord.length === 1 && R.lv.ord[0] === R.ps[2];
    R.lv.v = { [R.ps[2]]: R.ps[0] };
    lupChiuso(R);
    ACT.lupEs();
    return [chi, R.s, R.L.ultimo === R.ps[0]];
  });
  T('gli ultimi tre: decide chi non è al ballottaggio', u(tre, [true, 'rogo', true]), JSON.stringify(tre));
  T(
    'se non può votare nessuno decide la sorte',
    await J(() => {
      const R = S.R;
      R.L.vivi = R.ps.slice(0, 2);
      R.sos = R.ps.slice(0, 2);
      R.s = 'dif';
      ACT.lupV2();
      ACT.lupEs();
      return R.s === 'pari';
    }),
  );
  /* voto segreto senza telefoni: su un biglietto, mai con il dito */
  await J(() => {
    const R = S.R;
    basta(R);
    R.L.vivi = [...R.ps];
    S.lup.voto = 'segreto';
    R.s = 'giorno';
    ACT.lupV1();
    render();
  });
  T(
    'il voto segreto senza telefoni si scrive su un biglietto',
    /biglietto/.test(await p.innerText('#app')) &&
      !/indicate/.test(await p.innerText('#app')) &&
      (await f.waitForSelector('text=/biglietto/').then(() => true)),
  );
  /* la pausa quando hanno già scelto tutti */
  await J(() => {
    const R = S.R;
    R.cv = null;
    S.lup.modo = 'tel';
    S.lup.voto = '';
    R.L.notte = 1;
    nuovaNotte(R);
    R.L.vivi.forEach(i => (R.L.sc[i] = R.ps[0]));
    delete R.L.sc[R.ps[1]];
    G.lupus.voto(R, R.ps[1], `n${R.id}.${R.L.notte}`, R.ps[2]);
    render();
  });
  T('hanno scelto tutti: la notte dura ancora sei secondi', await J(() => left() <= 6 && left() > 3));
  await J(() => (ACT.pausa(''), render()));
  await att(7500);
  T('in pausa resta ferma', await J(() => S.R.s === 'notte' && inPausa()));
  await J(() => (ACT.pausa(''), render()));
  T('poi finisce', await fino(() => S.R.s !== 'notte'));
  await p.context().close();
};

(async () => {
  const b = await L.chromium.launch();
  const chi = (process.env.SOLO || 'regole,narratore,sito,casi').split(',');
  await Promise.all(
    Object.entries({ regole, narratore, sito, casi })
      .filter(([k]) => chi.includes(k))
      .map(([, f]) => f(b)),
  );
  console.log(L.err.length ? `lupus: errori ${L.err.length}` : `lupus: OK ${ok}, errori 0`);
  await b.close();
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
