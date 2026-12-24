// Lupus: regole del ballottaggio, narratore dal telefono e dal computer, istruzioni sul telefono di ognuno: node lupus.js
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
(async () => {
  const b = await L.chromium.launch();
  /* 1. le regole, senza telefoni */
  {
    const p = await L.tv(b, { calm: 1, clock: false }),
      J = (f, a) => p.evaluate(f, a);
    await J(
      N => {
        N.forEach(n => entra(n, false));
        S.view = 'home';
        start('lupus');
        render();
      },
      NOMI.slice(0, 13),
    );
    T('prima si sceglie chi racconta', await J(() => app.innerText.includes('Chi racconta la storia?')));
    T('il sito chiede 5 telefoni', await J(() => document.querySelector('[data-a=lupM][data-v=tel]').disabled));
    await p.screenshot({ path: OUT + 'lup-chi.png' });
    await p.click('[data-a=lupM][data-v=narr]');
    await p.click('[data-a=lupN]');
    T('pulsante Avvia partita', (await p.innerText('[data-a=lupVia]')).includes('Avvia partita'));
    T(
      'i ruoli consigliati si leggono, gli interruttori stanno dietro un tasto',
      (await p.locator('[data-a=lupR]').count()) === 0,
    );
    await p.click('[data-a=altreS]');
    await p.click('[data-a=lupI][data-v=mitomane]');
    T('la «i» spiega il ruolo con un esempio', /Per esempio/.test(await p.innerText('#regole')));
    await p.screenshot({ path: OUT + 'lup-i.png' });
    await p.click('#regole .pri');
    await p.screenshot({ path: OUT + 'lup-ruoli.png' });
    await J(() => {
      FACOLT.forEach(k => (S.lup.on[k] = ['strega', 'mitomane', 'cacciatore', 'gufo', 'medium'].includes(k)));
      S.lup.cust = true;
      ACT.lupVia();
      S.R.ps.forEach(i => (S.R.vis[i] = true));
      render();
    });
    // voti → chi va al ballottaggio (il numero è quanti voti prende ogni persona, in ordine)
    const prova = (v, gufo) =>
      J(
        ([v, gufo]) => {
          const R = S.R;
          R.L.notte = 2;
          R.L.vivi = [...R.ps];
          R.L.gufo = gufo != null ? R.ps[gufo] : null;
          R.s = 'v1';
          R.b = R.cv = null;
          lupConta(R, Object.fromEntries(v.map((n, i) => [R.ps[i], n]).filter(x => x[1])));
          return [R.s, R.sos.map(i => R.ps.indexOf(i)).sort((a, b) => a - b), (R.dentro || []).length];
        },
        [v, gufo],
      );
    const u = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const casi = [
      ['5 3 1: i primi due', [5, 3, 1], null, 'dif', [0, 1]],
      ['4 4 2: i due in testa', [4, 4, 2], null, 'dif', [0, 1]],
      ['5 3 3: in tre', [5, 3, 3], null, 'dif', [0, 1, 2]],
      ['3 3 3: in tre', [3, 3, 3], null, 'dif', [0, 1, 2]],
      ['un solo nome: rogo o grazia', [0, 6], null, 'unico', [1]],
      ['nessun voto: nessun rogo', [], null, 'rogo', []],
      ['2 2 2 2: voto lampo', [2, 2, 2, 2], null, 'lampo', [0, 1, 2, 3]],
      ['4 1 1 1: il primo è dentro, lampo tra gli altri', [4, 1, 1, 1], null, 'lampo', [1, 2, 3]],
      ['gufo più il più votato', [4, 2, 1], 5, 'dif', [0, 5]],
      ['gufo più pari merito', [3, 3, 1], 5, 'dif', [0, 1, 5]],
      ['gufo già votato', [3, 1], 0, 'dif', [0, 1]],
      ['solo il gufo', [], 4, 'unico', [4]],
    ];
    for (const [n, v, g, s, q] of casi) {
      const r = await prova(v, g);
      T('voti ' + n, r[0] === s && (s === 'rogo' || u(r[1], q)), JSON.stringify(r));
    }
    await prova([4, 1, 1, 1], null);
    let r = await J(() => {
      const R = S.R;
      lupConta(R, {});
      return [R.s, R.sos.length, R.sos.includes(R.ps[0])];
    });
    T('ancora pari dopo il lampo: la sorte, fino a tre', u(r, ['dif', 3, true]), JSON.stringify(r));
    r = await J(() => {
      const R = S.R,
        [a, b] = R.sos,
        c = { [a]: 2, [b]: 2 },
        s = [];
      ACT.lupV2();
      lupConta(R, c);
      s.push(R.s, R.ri, R.sos.length);
      ACT.lupV2();
      lupConta(R, c);
      s.push(R.s);
      ACT.rogo(R.scelto);
      s.push(R.s, [a, b].includes(R.L.ultimo));
      return s;
    });
    T('parità al ballottaggio: si rivota, poi la sorte', u(r, ['dif', 1, 2, 'sorte', 'rogo', true]), JSON.stringify(r));
    /* la notte dal computer, passo per passo */
    await J(() => {
      const R = S.R;
      R.L.cac = null;
      R.L.vivi = [...R.ps];
      R.L.notte = 1;
      R.L.storia = [];
      R.L.rogo = null;
      const k = ['lupo', 'lupo', 'lupo', 'veggente', 'guardia', 'strega', 'mitomane', 'cacciatore', 'gufo', 'medium'];
      R.ps.forEach((i, j) => (R.L.r[i] = k[j] || 'contadino'));
      R.s = 'rogo';
      ACT.lupNotte();
      render();
    });
    const ordine = await J(() => [...document.querySelectorAll('.passi [data-a=passoA]')].map(e => e.innerText.trim()));
    T(
      'un pulsante per ogni ruolo, in ordine',
      u(ordine, [
        'Chiama la guardia',
        'Chiama il veggente',
        'Chiama i lupi',
        'Chiama la strega',
        'Chiama il gufo',
        'Chiama il mitomane',
      ]),
      ordine.join(),
    );
    await p.screenshot({ path: OUT + 'lup-notte1.png' });
    const fai = async (k, v) => {
      await p.click(`[data-a=passoA][data-v=${k}]`);
      for (const x of v)
        await J(
          ([a, i]) =>
            document
              .querySelector(
                `.cosa [data-a=${a}][data-v="${i[0] === 'x' ? 'x' + S.R.ps[i.slice(1)] : i === 'salva' ? i : S.R.ps[i]}"]`,
              )
              .click(),
          x,
        );
      const t = await p.innerText('.cosa');
      if (k === 'lupo') await p.screenshot({ path: OUT + 'lup-notte2.png' });
      if (k === 'strega') await p.screenshot({ path: OUT + 'lup-notte3.png' });
      await p.click('[data-a=passoF]');
      return t;
    };
    await fai('guardia', [['nPick', 3]]);
    T('il veggente ha la risposta', /È un lupo/.test(await fai('veggente', [['nPick', 0]])));
    await fai('lupo', [['nPick', 7]]);
    T('la strega sa chi è stato colpito', (await fai('strega', [['stPick', 'x10']])).includes(await J(() => name(S.R.ps[7]))));
    await fai('gufo', [['nPick', 1]]);
    T('il mitomane diventa lupo', /Diventa un lupo/.test(await fai('mitomane', [['nPick', 2]])));
    await p.screenshot({ path: OUT + 'lup-notte4.png' });
    await p.click('[data-a=nFine]');
    r = await J(() => {
      const R = S.R,
        L = R.L;
      return [R.s, L.morti.map(i => R.ps.indexOf(i)).sort(), L.cac === R.ps[7], L.r[R.ps[6]], L.gufo === R.ps[1], L.pois, L.heal];
    });
    T('la mattina è giusta', u(r, ['alba', [10, 7], true, 'lupo', true, false, true]), JSON.stringify(r));
    await p.screenshot({ path: OUT + 'lup-alba.png' });
    await J(() => document.querySelector(`[data-a=cac][data-v="${S.R.ps[11]}"]`).click());
    T('il cacciatore porta via una persona', await J(() => S.R.L.vivi.length === S.R.ps.length - 3));
    await p.click('[data-a=lupG]');
    await p.screenshot({ path: OUT + 'lup-giorno.png' });
    await p.click('[data-a=lupV1]');
    for (const [i, n] of [
      [0, 3],
      [3, 2],
      [4, 2],
    ])
      for (let k = 0; k < n; k++) await J(i => document.querySelector(`[data-a=contaV][data-v="${S.R.ps[i]}"]`).click(), i);
    await p.screenshot({ path: OUT + 'lup-voto.png' });
    await p.click('[data-a=contaF]');
    r = await J(() => [S.R.s, S.R.sos.map(i => S.R.ps.indexOf(i)).sort()]);
    T('a voce: il gufo più il più votato', u(r, ['dif', [0, 1]]), JSON.stringify(r));
    await p.click('[data-a=difVia]');
    await p.screenshot({ path: OUT + 'lup-difesa.png' });
    await J(() => ACT.lupV2());
    await J(() => render());
    await J(() => document.querySelector(`[data-a=contaV][data-v="${S.R.ps[1]}"]`).click());
    await p.click('[data-a=contaF]');
    await p.screenshot({ path: OUT + 'lup-rogo.png' });
    T('al rogo il più votato', await J(() => S.R.L.ultimo === S.R.ps[1] && S.R.s === 'rogo'));
    await J(() => {
      // restano solo lupi in minoranza di uno: la partita finisce e si vede chi ha vinto
      S.R.L.vivi = S.R.ps.slice(3, 6);
      ACT.lupNotte();
      render();
    });
    T('fine: vince il villaggio', await J(() => S.R.win === 'villaggio' && /Mitomane, poi lupo/.test(app.innerText)));
    T('un punto anche al narratore', await J(() => P(S.lup.narr).pts === 1));
    await p.screenshot({ path: OUT + 'lup-fine.png' });
    await p.context().close();
  }
  /* 2. con i telefoni: narratore dal suo, poi racconta il sito */
  {
    const p = await L.tv(b, { calm: 1, clock: false }),
      J = (f, a) => p.evaluate(f, a),
      cod = await J(() => S.net.codice),
      fino = async (f, a) => {
        for (let i = 0; i < 80; i++) {
          if (await J(f, a)) return true;
          await att(100);
        }
        return false;
      };
    const F = await Promise.all(NOMI.slice(0, 7).map(n => L.phone(b, cod, n, { bot: false })));
    for (const [i, f] of F.entries()) {
      await f.fill('#nome', f.nome);
      await f.click('form .btn');
      await f.waitForSelector('.edav .pri');
      await f.click('.edav .pri');
      await fino(n => S.people.length > n, i);
    }
    const tieni = async f => {
      await f.dispatchEvent('.hold:not(.spiega)', 'pointerdown', { pointerId: 1 });
      return f.innerText('.seg2');
    };
    const lascia = f => f.dispatchEvent('.hold:not(.spiega)', 'pointerup', { pointerId: 1 });
    const id = n => J(n => S.people.find(x => x.name === n).id, n);
    const [n0, n1, n2, n3] = await Promise.all(NOMI.slice(0, 4).map(id));
    await J(n0 => {
      start('lupus');
      ACT.lupM('narr');
      ACT.lupN(n0);
      render();
    }, n0);
    await F[1].click('text=Che cosa fanno i ruoli?');
    await F[1].click('.ruoli .inf');
    T('sul telefono la «i» di ogni ruolo', /Per esempio/.test(await F[1].innerText('.ruoli')));
    await F[1].screenshot({ path: OUT + 'lupt-ruoli.png' });
    await F[1].click('text=Chiudi l’elenco dei ruoli');
    await J(
      ([a, b, c]) => {
        ACT.lupVia();
        const r = S.R.L.r;
        Object.keys(r).forEach(i => (r[i] = 'contadino'));
        r[a] = 'lupo';
        r[b] = 'veggente';
        r[c] = 'guardia';
        render();
      },
      [n1, n2, n3],
    );
    await F[1].waitForSelector('text=Ho visto');
    const carta = await tieni(F[1]);
    T(
      'la carta spiega tutto',
      /Lupo/.test(carta) && /Che cosa fai/.test(carta) && /Come vinci/.test(carta) && /Per esempio/.test(carta),
    );
    await F[1].screenshot({ path: OUT + 'lupt-carta.png' });
    await lascia(F[1]);
    await F[0].waitForSelector('text=Comincia lo stesso');
    await F[0].screenshot({ path: OUT + 'lupt-narr0.png' });
    await F[0].click('text=Comincia lo stesso');
    await F[0].waitForSelector('text=Chiama il veggente');
    await F[0].screenshot({ path: OUT + 'lupt-narr1.png' });
    T('sulla TV niente nomi né ruoli', await J(() => !/lupi|veggente|È un/i.test(app.innerText.replace(S.R.L.frase, ''))));
    await p.screenshot({ path: OUT + 'lup-notte-tv.png' });
    await F[0].click('text=Chiama il veggente');
    await F[0].click(`.o.g button:has-text("${F[1].nome}")`);
    await F[0].waitForSelector('.esito');
    T('la risposta sta solo sul telefono del narratore', /È un lupo/.test(await F[0].innerText('.esito')));
    await F[0].screenshot({ path: OUT + 'lupt-narr2.png' });
    await F[0].click('.btn.pri');
    await F[0].click('text=Chiama i lupi');
    await F[0].waitForSelector('text=Chiama i lupi');
    await F[0].click('text=Fatto');
    await F[0].waitForSelector('text=Sveglia il villaggio');
    await F[0].click('text=Sveglia il villaggio');
    T('il narratore porta alla mattina', await fino(() => S.R.s === 'alba'));
    await F[0].waitForSelector('text=Avvia la discussione');
    await F[0].screenshot({ path: OUT + 'lupt-narr3.png' });
    await F[0].click('text=Avvia la discussione');
    await F[0].click('text=Si vota');
    T('se tutti hanno il telefono si vota lì', await fino(() => S.R.s === 'v1' && !!S.R.b && S.R.b.who.length === 6));
    await F[2].waitForSelector('text=Chi sospetti?');
    for (const f of F.slice(1)) await f.locator('.o.g button').first().click();
    T('si va al ballottaggio', await fino(() => ['dif', 'unico'].includes(S.R.s)));
    // il telefono del narratore si ferma: si continua dal computer
    await J(() => {
      S.R.s = 'rogo';
      S.R.b = null;
      S.R.L.cac = null;
      ACT.lupNotte();
      ACT.lupPc();
      render();
    });
    T('il narratore può passare al computer', await J(() => !!document.querySelector('.guida .passi')));
    /* racconta il sito */
    await J(() => {
      start('lupus');
      ACT.lupM('tel');
      S.lup.on = { strega: true, mitomane: true };
      S.lup.cust = true;
      S.lup.calma = false;
      ACT.lupVia();
      const k = ['lupo', 'lupo', 'veggente', 'strega', 'mitomane', 'guardia', 'contadino'];
      S.R.ps.forEach((i, j) => (S.R.L.r[i] = k[j]));
      S.R.ps.forEach(i => (S.R.vis[i] = true));
      S.R.L.notte = 1;
      ACT.lupNotte();
      S.R.L.notte = 2;
      render();
    });
    await F[6].waitForSelector('text=Notte 2');
    const dice = async (i, re) => {
      const t = await tieni(F[i]);
      await lascia(F[i]);
      return re.test(t) || t;
    };
    let r = await dice(0, /chi volete eliminare/);
    T('il lupo sa che cosa fare', r === true, r);
    r = await dice(6, /non ha effetto/);
    T('chi non ha poteri sa che deve solo toccare un nome', r === true, r);
    const primo = await Promise.all(F.map(f => f.innerText('#m h1')));
    T('senza premere tutti vedono la stessa cosa', new Set(primo).size === 1, primo.join());
    await tieni(F[4]);
    await F[4].screenshot({ path: OUT + 'lupt-notte.png' });
    await lascia(F[4]);
    const tocca = (i, j) => F[i].click(`.o.g button:has-text("${F[j].nome}")`);
    await tocca(0, 5);
    await tocca(1, 5);
    await tocca(2, 0);
    await F[2].waitForSelector('text=Scelta fatta');
    r = await dice(2, /Marco è un lupo/);
    T('il veggente legge la risposta', r === true, r);
    await tocca(3, 0);
    await tocca(4, 0);
    await tocca(5, 6);
    await tocca(6, 0);
    T('la notte finisce da sola', await fino(() => S.R.s === 'strega'));
    await F[3].waitForSelector('text=Elimina');
    r = await dice(3, /I lupi hanno scelto Chiara/);
    T('la strega sa chi salvare', r === true, r);
    await F[3].screenshot({ path: OUT + 'lupt-strega.png' });
    await F[3].click('text=Salva la vittima');
    await fino(() => S.R.L.st.v.length === 1);
    await J(() => {
      ACT.pausa();
      G.lupus.end(S.R);
      render();
    });
    await F[4].waitForSelector('text=Sei ancora in gioco');
    r = await dice(4, /Adesso sei un lupo/);
    T('il mitomane scopre il nuovo ruolo', r === true, r);
    r = await dice(0, /un lupo in più: Alessandro/);
    T('gli altri lupi lo sanno', r === true, r);
    T('salvato dalla strega', await J(() => S.R.L.morti.length === 0 && S.R.L.heal === false));
    await tieni(F[4]);
    await F[4].screenshot({ path: OUT + 'lupt-mitomane.png' });
    await lascia(F[4]);
    await J(() => {
      ACT.rogo(S.R.ps[6]);
      render();
    });
    await F[6].waitForSelector('text=Sei fuori');
    r = await dice(6, /Marco: lupo/);
    T('chi è fuori può sapere tutto', r === true, r);
    await F[6].screenshot({ path: OUT + 'lupt-fuori.png' });
  }
  console.log(L.err.length ? `lupus: errori ${L.err.length}` : `lupus: OK ${ok}, errori 0`);
  await b.close();
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
