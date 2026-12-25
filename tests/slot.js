// Slot: probabilità e vincite vere, puntate dal telefono e a voce, leva, incassi, punti, chi beve, pagina ricaricata a metà giro, misure.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
// SOLO=misure o SOLO=gioco: una metà alla volta, per lanciarle insieme
const SOLO = process.env.SOLO;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = (f, a, t = 9000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 60 }).then(
        () => true,
        () => false,
      ),
    legge = (f, t) =>
      f.waitForSelector(`text=${t}`, { timeout: 7000 }).then(
        () => true,
        () => false,
      );
  /* I CONTI, rifatti qui su tutti gli 8000 risultati possibili, senza le funzioni del sito che pagano */
  const conti = await J(() => {
    const no = [],
      resa = [];
    Slot.RULLI.forEach((r, n) => {
      if (r.length !== 20) no.push(`rullo ${n}: ${r.length} caselle`);
      Slot.SIMBOLI.forEach((x, s) => r.filter(v => v === s).length === x.c || no.push(`rullo ${n}: ${x.n}`));
      r.forEach((v, i) => v === r[(i + 1) % 20] && no.push(`rullo ${n}: due uguali vicini`));
    });
    Slot.SIMBOLI.forEach((x, s) => {
      let tot = 0;
      const dopo = { 1: [0, 0], 2: [0, 0] };
      for (const a of Slot.RULLI[0])
        for (const c of Slot.RULLI[1])
          for (const d of Slot.RULLI[2]) {
            const due = (a === s) + (c === s),
              n = due + (d === s),
              v = [0, 1, x.due, x.tre][n];
            tot += v;
            if (due) ((dopo[due][0] += v), dopo[due][1]++);
          }
      resa.push(tot / 8000);
      // quello che si può incassare dopo due rulli è la media di quello che si prenderebbe rischiando
      for (const n of [1, 2])
        for (const p of [10, 20, 50, 100, 137]) {
          const giusto = (dopo[n][0] / dopo[n][1]) * p;
          if (Math.abs(Slot.incasso(s, n, p) - giusto) > 0.51) no.push(`incasso ${x.n} ${n} ${p}: invece di ${giusto}`);
        }
    });
    // la mano che ferma i rulli: ogni casella esce una volta su 20
    const N = 60000,
      c = [0, 1, 2].map(() => Array(20).fill(0));
    const leva = Macchina.leva;
    Macchina.leva = () => {};
    for (let i = 0; i < N; i++) {
      const R = { s: 'leva' };
      slotTira(R);
      R.f.forEach((f, r) => c[r][f]++);
    }
    Macchina.leva = leva;
    return { no, resa, scarto: Math.max(...c.flat().map(x => Math.abs(x / N - 0.05))) };
  });
  T('rulli, vincite e incassi tornano', !conti.no.length, conti.no.slice(0, 4).join(' | '));
  T('ogni simbolo rende in media quello che si punta', conti.resa.every(x => Math.abs(x - 1) < 0.001), conti.resa.join()); // prettier-ignore
  T('ogni casella esce una volta su 20', conti.scarto < 0.005, conti.scarto);
  /* LA MACCHINA si ferma proprio sulla casella estratta */
  const ferma = await J(() => {
    const no = [];
    for (let f = 0; f < 20; f++)
      for (const d of [0, 13, 16, 22]) {
        const x = Macchina.meta(f, d);
        if ((SLOT_N - 2 - x) % 20 !== f || x < d || x > SLOT_N - 3) no.push([f, d, x]);
      }
    return no;
  });
  T('i rulli si fermano sulla casella estratta', !ferma.length, JSON.stringify(ferma.slice(0, 3)));

  /* DUE CON IL TELEFONO, DUE A VOCE */
  if (SOLO !== 'misure') {
    const F = [];
    for (const [i, n] of ['Ada', 'Bea'].entries())
      F.push(await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 1 ? { width: 320, height: 568 } : undefined }));
    for (const f of F) {
      await f.fill('#nome', f.nome);
      await f.click('.btn.pri');
      await f.locator('.edav .btn.pri').click();
    }
    await J(() => {
      entra('Ciro', false);
      entra('Dora', false);
      S.slot = { n: 5, b: 'secco' };
      apri('slot');
      render({});
    });
    T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
    await p.click('[data-a=avvia]');
    await F[0].waitForSelector('.simboli');
    await L.att(1700);
    const id = await J(() => S.people.map(x => x.id)),
      stretto = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    T('nel telefono stretto niente esce dai bordi', await stretto(F[1]));
    await F[1].screenshot({ path: OUT + 'slot_tel_punta.png', fullPage: true });
    T('senza simbolo non si punta', await F[0].locator('.btn.pri').isDisabled());
    await F[0].locator('.simboli button').nth(2).click();
    await F[0].locator('.puntat button').nth(2).click();
    T('il pulsante dice che cosa si punta', (await F[0].innerText('.btn.pri')) === 'Punta 50 sull’uva');
    await F[0].screenshot({ path: OUT + 'slot_tel_scelto.png' });
    await F[0].click('.btn.pri');
    T('la puntata arriva alla TV', await fino(i => S.R.b?.v[i]?.join() === '2,50', id[0]));
    T('la TV non dice su che cosa', await J(() => !app.querySelector('.messi,.rigasl .av')));
    await F[0].locator('.puntat button').nth(3).click();
    await F[0].click('.btn.pri');
    T('si può cambiare: tutto', await fino(i => S.R.b?.v[i]?.join() === '2,100', id[0]));
    T(
      'le puntate storte non passano',
      await J(
        i =>
          [
            null,
            1,
            '2',
            [],
            [2],
            [2, 30],
            [2, -10],
            [2, 1000],
            [5, 10],
            ['2', 10],
            [0.5, 10],
            [2, 10, 1],
            [2, '10'],
            { 0: 2, 1: 10 },
          ].every(v => !votato(i, v) && !(i in S.R.b.v)),
        id[1],
      ),
    );
    T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('.slotg .big')));
    await p.screenshot({ path: OUT + 'slot_punta.png' });
    await p.locator('[data-a=slotQ]').nth(0).click();
    await p.locator('[data-a=slotP]').nth(0).click();
    T('poi a Dora, con la puntata solita', await fino(() => /Dora/.test(app.querySelector('.slotg .big').innerText) && app.querySelector('[data-a=slotQ][aria-pressed=true]').innerText === '20')); // prettier-ignore
    await p.locator('[data-a=slotP]').nth(4).click();
    T('ora manca solo Bea', await fino(() => /Manca Bea/.test(app.querySelector('.slotg .big').innerText)));
    await F[1].locator('.simboli button').nth(2).click();
    await F[1].locator('.btn.pri').click();
    T('hanno puntato tutti: tocca alla leva', await fino(() => S.R.s === 'leva'));
    T('le puntate sono quelle', (await J(() => Object.values(S.R.gio).sort().join(' '))) === '0,10 2,100 2,20 4,20');
    T('adesso si vedono sul tabellone', (await p.locator('.messi .av').count()) === 4);
    /* LA LEVA: la tira chi è di turno, trascinando il pomello */
    await J(i => {
      S.R.ps = [i];
      render({});
    }, id[0]);
    await F[0].waitForSelector('.pomot');
    await L.att(1500); // il lampo «Tocca a te!»
    await F[0].screenshot({ path: OUT + 'slot_tel_leva.png' });
    T('chi non è di turno non la può tirare', (await F[1].locator('.pomot').count()) === 0);
    const q = await F[0].locator('.pomot').boundingBox();
    await F[0].mouse.move(q.x + 50, q.y + 50);
    await F[0].mouse.down();
    await F[0].mouse.move(q.x + 50, q.y + 80);
    await F[0].mouse.up();
    await L.att(400);
    T('poco non basta: torna su', await J(() => S.R.s === 'leva'));
    await F[0].mouse.move(q.x + 50, q.y + 50);
    await F[0].mouse.down();
    await F[0].mouse.move(q.x + 50, q.y + 420, { steps: 6 });
    await F[0].mouse.up();
    T('trascinata giù: si gira', await fino(() => S.R.s !== 'leva' && S.R.f?.length === 3));
    /* I RISULTATI: scelti qui, per controllare i conti. Uva, limone, poi uva */
    const metti = L2 =>
      J(L2 => {
        S.R.f = L2.map((s, r) => Slot.RULLI[r].indexOf(s));
        S.R.s = 'gira';
        S.R.b = null;
        Macchina.k = null;
        render({});
      }, L2);
    await metti([2, 1, 2]);
    T('dopo due rulli si sceglie', await fino(() => S.R.s === 'terzo'));
    T('scelgono solo Ada e Bea, che hanno l’uva', (await J(() => chiVota(S.R.b).length)) === 2);
    await F[0].waitForSelector('.sceltat');
    await F[1].waitForSelector('.sceltat');
    T('l’offerta è giusta: 1,6 volte la puntata', /Incassa 160/.test(await F[0].innerText('#m')) && /Incassa 32/.test(await F[1].innerText('#m'))); // prettier-ignore
    T('e il rischio anche', /Rischia per 400/.test(await F[0].innerText('#m')) && /prendi 100/.test(await F[0].innerText('#m')));
    T('il telefono non sa dove si ferma il terzo rullo', !/\"f\":/.test(await F[0].evaluate(() => JSON.stringify(schermo))));
    T('nel telefono stretto ci sta', await stretto(F[1]));
    await F[1].screenshot({ path: OUT + 'slot_tel_offerta.png' });
    await p.screenshot({ path: OUT + 'slot_terzo.png' });
    await F[1].locator('.sceltat').nth(0).click();
    T('Bea incassa', await fino(i => S.R.b?.v[i] === 1, id[1]));
    // pagina ricaricata con il terzo rullo ancora in giro
    await p.reload();
    T(
      'pagina ricaricata: si riprende da lì',
      await fino(() => S.R?.g === 'slot' && ['terzo', 'ferma', 'esito'].includes(S.R.s), 0, 15000),
    );
    await F[0].locator('.sceltat').nth(1).click({ timeout: 9000 }).catch(() => {}); // prettier-ignore
    T('Ada rischia: si ferma il terzo', await fino(() => S.R.s === 'esito', 0, 15000));
    const pt = () => J(() => S.people.map(x => S.R.pt[x.id]).join());
    T('i punti: 400, 112, 90 e 80', (await pt()) === '400,112,90,80', await pt());
    T('Ada legge quanto ha vinto', await legge(F[0], 'Hai vinto 300!'));
    T('Bea quello che ha incassato', await legge(F[1], 'Hai vinto 12!'));
    await F[0].screenshot({ path: OUT + 'slot_tel_vinto.png' });
    await p.screenshot({ path: OUT + 'slot_esito.png' });
    T('la classifica della serata non si muove ancora', await J(() => S.people.every(x => !x.pts)));
    const giro = async (g, f, incassa = []) => {
      await fino(() => S.R.s === 'esito');
      await J(() => (slotAvanti(S.R), render({})));
      await J(g => {
        S.people.forEach((x, k) => g[k] && (S.R.b.v[x.id] = g[k]));
        chiudiVoto();
        S.R.ps = [];
        render({});
      }, g);
      await metti(f);
      await fino(() => ['terzo', 'esito'].includes(S.R.s));
      await J(I => {
        if (S.R.s !== 'terzo') return;
        for (const i of chiVota(S.R.b)) S.R.b.v[i] = +I.includes(S.people.findIndex(x => x.id === i));
        chiudiVoto();
        render({});
      }, incassa);
      await fino(() => S.R.s === 'esito');
    };
    /* A SECCO */
    await giro([null, [0, 112], [0, 50], [4, 20]], [1, 1, 3]);
    T('chi perde tutto riparte da 20, chi non punta resta com’è', (await pt()) === '400,20,40,60', await pt());
    T('e beve un sorso', /Bea a secco: un sorso/.test((await p.innerText('.slotsotto')).replace(/\s+/g, ' ')));
    T('lo legge sul telefono', await legge(F[1], 'Un sorso, oppure fai il rumore della slot.'));
    T('chi ha guardato sa a che posto è', await legge(F[0], 'Slot'));
    /* TRIS */
    await J(() => (S.slot.b = 'tris'));
    await giro([[4, 10], [4, 20], [0, 10], null], [4, 4, 4], [1]);
    // Ada: 3520 - 10. Bea incassa dopo due: 0,1×352 + 0,9×15 = 48,7 volte, 974. Ciro perde 10
    T('il tris di diamanti paga 352 volte', (await pt()) === '3910,974,30,60', await pt());
    T('la TV lo festeggia', /Tris di diamanti/.test(await p.innerText('.slotg .big')) && (await J(() => Macchina.box.className.includes('festasl')))); // prettier-ignore
    T('beve chi aveva puntato altro', /Ciro un sorso/.test((await p.innerText('.slotsotto')).replace(/\s+/g, ' ')));
    /* NESSUNO PUNTA, chi esce, e il finale */
    await giro([], [0, 1, 2]);
    T('nessuno punta: si va avanti lo stesso', /Nessuno ha puntato/.test(await p.innerText('.slotg .big')) && (await pt()) === '3910,974,30,60'); // prettier-ignore
    await J(() => {
      slotAvanti(S.R);
      render({});
      ACT.off(S.people[3].id);
      fixup();
      render({});
    });
    T('chi esce non ferma la partita', await J(() => S.R.s === 'punta' && chiVota(S.R.b).length === 3));
    await J(() => (ACT.off(S.people[3].id), render({})));
    T(
      'se va via chi tira la leva, tocca a un altro',
      await J(() => {
        const R = S.R,
          b = R.b;
        R.gio = Object.fromEntries(S.people.map(x => [x.id, [0, 10]]));
        slotLeva(R);
        const [chi] = R.ps;
        ACT.off(chi);
        fixup();
        const altro = R.ps[0] !== chi && !P(R.ps[0]).off;
        ACT.off(chi);
        Object.assign(R, { s: 'punta', gio: null, ps: [], b });
        render({});
        return altro;
      }),
    );
    await J(() => {
      chiudiVoto();
      render({});
    });
    await fino(() => S.R.s === 'leva');
    T('senza nessuno alla leva parte da sola', await fino(() => S.R.s !== 'leva', 0, 15000));
    await fino(() => S.R.s === 'esito', 0, 15000);
    await J(() => {
      slotAvanti(S.R);
      render({});
    });
    T('podio: 3, 2 e 1 punto', await J(() => S.R.s === 'fine' && S.people.map(x => x.pts).join() === '3,2,0,1'), await J(() => S.R.s + S.people.map(x => x.pts))); // prettier-ignore
    /* CENTO PARTITE FINTE: i punti non diventano mai negativi, con la virgola o fuori dalle regole */
    const lunghe = await J(() => {
      const no = [],
        f = Macchina.monta,
        suoni = S.mute;
      Macchina.monta = () => {};
      S.mute = true;
      for (let i = 0; i < 100; i++) {
        S.slot = { n: 10, b: 'secco' };
        start('slot');
        const R = S.R;
        while (R.s !== 'fine') {
          for (const w of chiVota(R.b)) votato(w, [rnd(5), slotPuntate(slotHa(R, w))[rnd(slotPuntate(slotHa(R, w)).length)]]);
          if (R.s === 'punta') chiudiVoto();
          slotTira(R);
          slotDue(R);
          if (R.s === 'terzo') {
            for (const w of chiVota(R.b)) if (R.s === 'terzo') votato(w, rnd(2));
            if (R.s === 'terzo') chiudiVoto();
          }
          slotConti(R);
          for (const w in R.pt) if (!Number.isInteger(R.pt[w]) || R.pt[w] < 20) no.push(R.pt[w]);
          slotAvanti(R);
        }
      }
      Macchina.monta = f;
      S.mute = suoni;
      return no;
    }).catch(e => ['errore ' + e.message.slice(0, 200)]);
    T('cento partite: punti sempre interi, mai sotto 20', !lunghe.length, lunghe.slice(0, 5).join());
  }
  /* LE MISURE: tutto in una schermata */
  if (SOLO !== 'gioco')
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
    ])
      for (const [persone, voce, guarda] of [
        [2, 2],
        [6, 6, 1],
        [6, 3],
        [10, 10],
        [10, 0],
        [30, 30],
        [30, 0],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        const m = await J(
          ([persone, voce, guarda]) => {
            S.people = [];
            for (let k = 0; k < persone; k++) entra(['Massimiliano', 'Pier Alessandro', 'Persona'][k % 3] + ' ' + k, false);
            S.people.slice(voce).forEach(x => (x.tel = 'finto'));
            if (guarda) S.people.forEach(x => (x.f = 1)); // la fascia «State solo guardando» toglie posto
            S.slot = { n: 5, b: 'secco' };
            start('slot');
            render({});
            const r = [],
              R = S.R;
            let su;
            const alta = d => {
              const e = document.scrollingElement;
              if (e.scrollHeight > innerHeight + 1) r.push(`${d} alta ${e.scrollHeight}`);
              for (const x of app.querySelectorAll('.slotsotto,.slotsx > .big,.rigasl,.nome'))
                if (x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 4)
                  r.push(
                    `${d}: «${x.innerText.slice(0, 30)}» ${x.scrollWidth}×${x.scrollHeight} in ${x.clientWidth}×${x.clientHeight}`,
                  );
              // dove sta la macchina, senza contare le animazioni d’ingresso
              const m = { top: 0, width: Macchina.box.offsetWidth };
              for (let e = Macchina.box; e; e = e.offsetParent) m.top += e.offsetTop;
              su ??= [m.top, m.width];
              if (Math.abs(m.top - su[0]) > 2 || Math.abs(m.width - su[1]) > 2)
                r.push(`${d}: la macchina si sposta di ${m.top - su[0]}`);
            };
            if (guarda && !$('#occhio').innerText) r.push('la fascia non c’è');
            alta('punta');
            R.pri = Object.fromEntries(chiVota(R.b).map(i => [i, [0, 20]]));
            render({});
            alta('punta, secondo giro');
            const w = chiVota(R.b);
            w.forEach((i, k) => ((R.pt[i] = 1234567), (R.b.v[i] = [k % 2 ? 1 : 0, k % 3 ? 1234567 : 50])));
            chiudiVoto();
            render({});
            alta('leva');
            slotTira(R);
            R.f = [0, 0, 1].map((s, r) => Slot.RULLI[r].indexOf(s));
            render({});
            alta('gira');
            slotDue(R);
            render({});
            alta('terzo');
            R.b.v = Object.fromEntries(chiVota(R.b).map((i, k) => [i, k % 2]));
            chiudiVoto();
            render({});
            alta('ferma');
            slotConti(R);
            R.secchi = w.slice(0, 3);
            render({});
            alta('esito');
            return [...new Set(r)];
          },
          [persone, voce],
        ).catch(e => ['errore ' + e.message.slice(0, 200)]);
        T(`${w}×${h}, ${persone} persone, ${voce} a voce${guarda ? ', solo per guardare' : ''}: tutto in vista, la macchina non si muove`, !m.length, m.slice(0, 6).join(' | ')); // prettier-ignore
      }
  console.log(`slot: ${ok} giuste, errori ${L.err.length}`);
  L.err.forEach(e => console.log('!!', e));
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
