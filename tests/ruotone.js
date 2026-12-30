// Ruotone: probabilità e vincite vere, puntate dal telefono e a voce, i quattro bonus, pagina ricaricata a metà, chi va via, misure.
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
  /* I CONTI, rifatti qui senza le funzioni del sito che pagano */
  if (SOLO !== 'misure') {
    const conti = await J(() => {
      const no = [],
        S0 = Ruotone.SPICCHI,
        P0 = Ruotone.POSTI,
        su = P0.map((_, k) => S0.filter(x => x === k).length),
        media = L => L.reduce((a, x) => a + x, 0) / L.length;
      if (S0.length !== 48) no.push(`spicchi ${S0.length}`);
      P0.forEach((x, k) => su[k] === x.c || no.push(`${x.n}: ${su[k]} spicchi`));
      S0.forEach((x, i) => x > 3 === S0[(i + 1) % 48] > 3 && no.push(`due numeri o due bonus vicini a ${i}`));
      if (Ruotone.PACCHI.length !== 15 || Ruotone.CASELLE.length !== 12) no.push('pacchi o caselle');
      // pallina: m = media delle caselle piene più, per ogni «Doppio», il doppio di m
      const C = Ruotone.CASELLE,
        zeri = C.filter(x => !x).length,
        pal = C.reduce((a, x) => a + x, 0) / 12 / (1 - (2 * zeri) / 12);
      // slitta: a ogni tappa scendere o restare rendono uguale, quindi qualsiasi strategia vale quanto la prima tappa
      const T0 = Ruotone.TAPPE;
      T0.slice(0, -1).forEach((x, i) => x === (T0[i + 1] + Ruotone.CADE) / 2 || no.push(`tappa ${x}`));
      const vale = [4, 8, 12, 24, media(Ruotone.PACCHI), pal, media(Ruotone.ARRIVO), T0[0]];
      if (Ruotone.ARRIVO.length !== 4 || Ruotone.RENNE.length !== 4) no.push('renne');
      return { no, resa: vale.map((v, k) => (su[k] / 48) * v) };
    });
    T('spicchi, pacchi, caselle e tappe tornano', !conti.no.length, conti.no.join(' | '));
    T(
      'ogni posto rende in media quello che si punta',
      conti.resa.every(x => Math.abs(x - 1) < 1e-9),
      conti.resa.join(),
    );
    const caso = await J(() => {
      const N = 240000,
        f = Array(48).fill(0),
        c = Array(12).fill(0),
        no = new Set();
      let su = 0;
      for (let i = 0; i < N; i++) {
        const R = { s: 'via', q: 1 };
        rnGira(R);
        f[R.f]++;
        const s = rnStrada();
        if (s.length !== Ruotone.FILE + 1 || s.some((x, k) => x < 0 || x > 24 || (k && Math.abs(x - s[k - 1]) !== 1)))
          no.add(s.join());
        c[(s.at(-1) - 1) / 2]++;
        su += rnd(2);
      }
      const peggio = (L, p) => Math.max(...L.map(x => Math.abs(x / N / p - 1)));
      return { no: [...no].slice(0, 2), f: peggio(f, 1 / 48), c: peggio(c, 1 / 12), su: su / N };
    });
    T('i 48 spicchi escono tutti uguale', caso.f < 0.06, caso.f);
    T('la pallina arriva uguale in tutte le caselle, senza uscire dai chiodi', caso.c < 0.04 && !caso.no.length, JSON.stringify(caso)); // prettier-ignore
    T('la slitta cade metà delle volte', Math.abs(caso.su - 0.5) < 0.006, caso.su);
    // la ruota si ferma con lo spicchio estratto sotto la freccia
    const ferma = await J(() => {
      const no = [];
      for (let f = 0; f < 48; f++)
        for (const o of [-0.4, 0, 0.39]) {
          const a = Palco.fermo({ f, o }),
            sotto = Math.floor(((360 - a) % 360) / 7.5);
          if (sotto !== f || a < 0 || a >= 360) no.push([f, o, a]);
        }
      return no;
    });
    T('sotto la freccia c’è lo spicchio estratto', !ferma.length, JSON.stringify(ferma.slice(0, 3)));

    /* DUE CON IL TELEFONO, DUE A VOCE */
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
      S.rn = { n: 6, b: 'zero' };
      apri('ruotone');
      render({});
    });
    T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
    await p.click('[data-a=avvia]');
    await F[0].waitForSelector('.rnposti');
    await L.att(1700);
    const id = await J(() => S.people.map(x => x.id)),
      stretto = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      posto = (f, k) => f.locator('.rnposti button').nth(k),
      punti = () => J(() => S.people.map(x => S.R.pt[x.id]).join()),
      foto = (f, n) => f.screenshot({ path: `${OUT}ruotone_${n}.png` });
    T('nel telefono stretto niente esce dai bordi', await stretto(F[1]));
    T('senza fiches non si punta', await F[0].locator('.btn.pri').isDisabled());
    await posto(F[0], 1).click();
    await posto(F[0], 1).click();
    await F[0].locator('.seg button').nth(1).click();
    await posto(F[0], 4).click();
    await posto(F[0], 7).click();
    T('il pulsante dice quanto si punta', (await F[0].innerText('.btn.pri')) === 'Punta 120');
    await foto(F[0], 'tel_punta');
    await F[0].reload();
    T('le fiches restano se il telefono ricarica', (await F[0].waitForSelector('.rnposti'), (await F[0].innerText('.btn.pri')) === 'Punta 120')); // prettier-ignore
    await F[0].click('.btn.pri');
    T('la puntata arriva alla TV', await fino(i => S.R.b?.v[i]?.join() === '0,20,0,0,50,0,0,50', id[0]));
    T('la TV non dice dove', await J(() => !app.querySelector('.rnmessi,.rnmio')));
    await F[0].locator('.seg button').nth(2).click();
    await posto(F[0], 5).click();
    T('più di quello che si ha non si punta', await posto(F[0], 5).isDisabled());
    T('gli ultimi 80 vanno sulla pallina', (await F[0].innerText('.btn.pri')) === 'Cambia: Punta 200' || /200/.test(await F[0].innerText('.btn.pri'))); // prettier-ignore
    await F[0].locator('.rnriga2 .btn').click();
    for (const k of [0, 4, 5, 7]) {
      await F[0].locator('.seg button').nth(0).click();
      await posto(F[0], k).click();
    }
    await F[0].click('.btn.pri');
    T('si può cambiare idea', await fino(i => S.R.b?.v[i]?.join() === '10,0,0,0,10,10,0,10', id[0]));
    T(
      'le puntate storte non passano',
      await J(
        i =>
          [
            null,
            1,
            '10',
            [],
            [10],
            [0, 0, 0, 0, 0, 0, 0, 0],
            [5, 0, 0, 0, 0, 0, 0, 0],
            [-10, 20, 0, 0, 0, 0, 0, 0],
            [210, 0, 0, 0, 0, 0, 0, 0],
            [110, 100, 0, 0, 0, 0, 0, 0],
            ['10', 0, 0, 0, 0, 0, 0, 0],
            [10, 0, 0, 0, 0, 0, 0],
            [10, 0, 0, 0, 0, 0, 0, 0, 0],
            [10.5, 0, 0, 0, 0, 0, 0, 0],
            [1e999, 0, 0, 0, 0, 0, 0, 0],
          ].every(v => !votato(i, v) && !(i in S.R.b.v)),
        id[1],
      ),
    );
    T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('.rndx .big')));
    await p.locator('[data-a=rnP]').nth(4).click();
    await p.locator('[data-a=rnP]').nth(4).click();
    await foto(p, 'punta');
    T('sulla TV si vede la sua puntata', (await p.innerText('.rnmio')) === '20');
    await p.click('[data-a=rnO]');
    T('poi a Dora', await fino(() => /Dora/.test(app.querySelector('.rndx .big').innerText)));
    await p.locator('[data-a=rnF]').nth(2).click();
    await p.locator('[data-a=rnP]').nth(7).click();
    await p.locator('[data-a=rnP]').nth(7).click();
    await p.locator('[data-a=rnP]').nth(7).click();
    T('Dora si ferma a 200', (await p.innerText('.rnmio')) === '200');
    await p.click('[data-a=rnO]');
    T('ora manca solo Bea', await fino(() => /Manca Bea/.test(app.querySelector('.rndx .big').innerText)));
    await F[1].locator('.seg button').nth(1).click();
    await posto(F[1], 4).click();
    await posto(F[1], 5).click();
    await F[1].click('.btn.pri');
    T('hanno puntato tutti: tocca alla ruota', await fino(() => S.R.s === 'via'));
    // al massimo due facce per numero e tre per bonus
    T('adesso le puntate si vedono', await J(() => app.querySelectorAll('.rnmessi .av').length === Ruotone.POSTI.reduce((n, _, s) => n + (k => ((k > (s < 4 ? 2 : 3)) ? (s < 4 ? 1 : 2) : k))(rnSu(S.R, s).length), 0) && rnGioca(S.R).length === 4)); // prettier-ignore
    await foto(p, 'via');
    /* LA RUOTA: la spinge chi è di turno */
    const turno = i =>
      J(i => {
        S.R.ps = [i];
        render({});
      }, i);
    await turno(id[0]);
    await F[0].waitForSelector('.rngira');
    await L.att(1500);
    await foto(F[0], 'tel_gira');
    T('chi non è di turno non la può girare', (await F[1].locator('.rngira').count()) === 0);
    const q = await F[0].locator('.rngira').boundingBox(),
      cx = q.x + q.width / 2,
      cy = q.y + q.height / 2,
      r = q.width * 0.42,
      dito = async gradi => {
        await F[0].mouse.move(cx, cy - r);
        await F[0].mouse.down();
        for (let g = 0; g <= gradi; g += 4)
          await F[0].mouse.move(cx + r * Math.sin((g * Math.PI) / 180), cy - r * Math.cos((g * Math.PI) / 180));
        await F[0].mouse.up();
      };
    await dito(14);
    await L.att(400);
    T('una spinta piccola non basta', await J(() => S.R.s === 'via'));
    await dito(50);
    T('una spinta vera la fa girare', await fino(() => S.R.s === 'gira' && S.R.f >= 0));
    // da qui i risultati si scelgono, per controllare i conti
    const metti = s =>
      J(s => {
        Object.assign(S.R, { f: Ruotone.SPICCHI.indexOf(s), s: 'gira', b: null, ps: [] });
        Palco.k = null;
        render({});
      }, s);
    await metti(4);
    await L.att(600);
    T('il telefono non sa che cosa esce', !/"p":/.test(await F[0].evaluate(() => JSON.stringify(schermo))));
    /* PACCHI */
    T('esce Pacchi: si sceglie', await fino(() => S.R.s === 'pacchi', 0, 15000));
    T('scelgono tutti: i punti puntati lì più 10 della casa', (await J(() => chiVota(S.R.b).length === 4 && S.people.map(x => S.R.den[x.id]).join())) === '20,60,30,10'); // prettier-ignore
    await F[1].waitForSelector('.rnscelta');
    await L.att(900);
    T('nel telefono stretto i pacchi ci stanno', await stretto(F[1]));
    await foto(F[1], 'tel_pacchi');
    await F[0].locator('.rnscelta button').nth(2).click();
    await F[1].locator('.rnscelta button').nth(2).click();
    T('due possono scegliere lo stesso pacco', await fino(() => Object.values(S.R.b.v).join() === '2,2'));
    T('nei pacchi non c’è ancora niente', await J(() => !S.R.pac && !Palco.qq('.rnpremio').some(e => e.textContent)));
    await foto(p, 'pacchi');
    await p.locator('[data-a=rnK]').nth(14).click();
    T('poi tocca a Dora', await fino(() => /Dora/.test(app.querySelector('.rndx .big').innerText)));
    await p.locator('[data-a=rnK]').nth(0).click();
    T('lo toccano sulla TV e si aprono', await fino(() => S.R.s === 'apre'));
    await J(() => {
      S.R.pac = Ruotone.PACCHI.map(x => x);
      rnDentro(S.R).forEach(i => (S.R.mul[i] = S.R.pac[S.R.sc[i]]));
      Palco.k = null;
      render({});
    });
    await p.reload();
    T('pagina ricaricata: si riprende da lì', await fino(() => S.R?.g === 'ruotone' && S.R.s === 'esito', 0, 15000));
    // Ada 200-40+20×2. Bea 200-100+60×2. Ciro 200-20+30×25. Dora 200-200+10×1
    T('i punti: 200, 220, 930 e 10', (await punti()) === '200,220,930,10', await punti());
    T('Ada va in pari', await legge(F[0], 'Vai in pari'));
    T('Bea legge quanto ha vinto', await legge(F[1], 'Hai vinto 20!'));
    await foto(F[0], 'tel_esito');
    await foto(p, 'esito');
    T('la classifica della serata non si muove ancora', await J(() => S.people.every(x => !x.pts)));
    // un giro con le puntate scelte: g[k] = [posto, quanto, …] della persona k
    const giro = async (g, s) => {
      await fino(() => S.R.s === 'esito');
      await J(g => {
        rnAvanti(S.R);
        S.people.forEach((x, k) => {
          if (!g[k]) return;
          const v = rnVuota();
          for (let i = 0; i < g[k].length; i += 2) v[g[k][i]] = g[k][i + 1];
          votato(x.id, v);
        });
        if (S.R.s === 'punta') chiudiVoto();
        render({});
      }, g);
      await metti(s);
      await fino(() => !['gira', 'esce'].includes(S.R.s), 0, 15000);
    };
    /* UN NUMERO */
    await giro([[3, 20], [0, 10, 3, 10], null, [0, 10]], 3);
    T('il 24 paga 24 volte, e Dora a zero riparte da 50', (await punti()) === '660,440,930,50', await punti());
    T('Dora a zero beve un sorso', /Dora a zero: un sorso/.test((await p.innerText('.rnsotto')).replace(/\s+/g, ' ')));
    T('Ada legge la vincita', await legge(F[0], 'Hai vinto 460!'));
    /* PALLINA, con un raddoppio */
    await giro([[5, 40], [4, 20], [5, 80], null], 5);
    T('Pallina: tocca a uno di loro', await J(() => S.R.s === 'lascia' && S.R.den[S.R.ps[0]] > 0));
    await turno(id[0]);
    await F[0].waitForSelector('.rnlascia');
    await L.att(1500);
    await foto(F[0], 'tel_pallina');
    await foto(p, 'pallina');
    await F[0].click('.rnlascia');
    T('la lascia dal telefono', await fino(() => S.R.s === 'cade'));
    const cade = x =>
      J(x => {
        // la strada finisce nella casella voluta
        const v = S.R.val.indexOf(x),
          L = [2 * v + 1];
        while (L.length <= Ruotone.FILE) L.unshift(L[0] === 2 * v + 1 ? L[0] + 1 : 2 * v + 1);
        S.R.per = L;
        Palco.k = null;
        render({});
      }, x);
    await cade(0);
    T('su «Doppio» tutto raddoppia e si rilancia', await fino(() => S.R.s === 'lascia' && S.R.dop === 1, 0, 12000));
    T('le caselle ora valgono il doppio', (await J(() => S.R.val.toSorted((a, b) => a - b).join())) === '0,0,4,4,6,6,8,10,14,16,20,40'); // prettier-ignore
    T('senza nessuno la pallina cade da sola', await fino(() => S.R.s === 'cade', 0, 15000));
    await cade(40);
    T('paga 40 volte', await fino(() => S.R.s === 'esito', 0, 12000));
    T('i punti dopo la pallina', (await punti()) === '2620,820,4450,450', await punti());
    /* RENNE */
    await J(() => (S.R.di = 7));
    await giro([[6, 20], [0, 10], null, null], 6);
    T(
      'Renne: scelgono tutti',
      await J(
        () =>
          S.R.s === 'renne' &&
          chiVota(S.R.b)
            .map(i => S.R.den[i])
            .join() === '30,10,10,10',
      ),
    );
    await F[1].waitForSelector('.rnquattro');
    await L.att(1200);
    T('nel telefono stretto le renne ci stanno', await stretto(F[1]));
    await foto(F[1], 'tel_renne');
    await foto(p, 'renne');
    await F[0].locator('.rnquattro button').nth(1).click();
    await F[1].locator('.rnquattro button').nth(1).click();
    T('l’ordine d’arrivo non c’è ancora', await J(() => !S.R.arr));
    await fino(() => /Ciro/.test(app.querySelector('.rndx .big').innerText));
    await p.locator('[data-a=rnK]').nth(0).click();
    await fino(() => /Dora/.test(app.querySelector('.rndx .big').innerText));
    await p.locator('[data-a=rnK]').nth(3).click();
    T('hanno scelto tutti: si corre', await fino(() => S.R.s === 'corsa' && S.R.arr.length === 4));
    await J(() => {
      S.R.arr = [1, 0, 2, 3];
      Palco.k = null;
      render({});
    });
    T('Ada legge per chi tifa', await legge(F[0], 'Forza Fulmine!'));
    await L.att(3000);
    await foto(p, 'corsa');
    T('la corsa finisce da sola', await fino(() => S.R.s === 'esito', 0, 15000));
    T(
      'il traguardo dice i posti veri',
      (await J(() =>
        Palco.qq('.rnposa')
          .map(e => e.textContent)
          .join(),
      )) === '×8,×20,×3,×1',
    );
    T('prima ×20, seconda ×8, quarta ×1', (await punti()) === '3200,1010,4530,460', await punti());
    /* SLITTA */
    await J(() => (S.rn.b = 'bonus'));
    await giro(
      [
        [7, 100],
        [7, 100],
        [7, 200],
        [0, 10],
      ],
      7,
    );
    T('Slitta: si parte da ×12', await fino(() => S.R.s === 'volo' && S.R.k === 0));
    await F[1].waitForSelector('.rnbivio');
    await L.att(1200);
    T('i premi scritti sono giusti', /Scendo con 1.320/.test(await F[1].innerText('#m')) && /sali a 1.980, metà cadi e prendi 660/.test(await F[1].innerText('#m')), await F[1].innerText('#m')); // prettier-ignore
    T('nel telefono stretto ci sta', await stretto(F[1]));
    await foto(F[1], 'tel_slitta');
    await foto(p, 'slitta');
    await F[1].locator('.rnbivio').nth(0).click();
    await F[0].locator('.rnbivio').nth(1).click();
    await p.locator(`[data-a=rnS][data-v="${id[2]}|0"]`).click();
    await p.locator(`[data-a=rnS][data-v="${id[3]}|1"]`).click();
    const vola = su =>
      J(su => {
        S.R.su = su;
        render({});
      }, su);
    T('chi resta vola', await fino(() => S.R.s === 'vola'));
    await vola(1);
    T('regge: si sceglie ancora, a ×18', await fino(() => S.R.s === 'volo' && S.R.k === 1));
    T('scelgono solo i due rimasti', (await J(() => chiVota(S.R.b).length)) === 2);
    T('Bea vede con quanto è scesa', await legge(F[1], 'Sceso con 1.320'));
    await F[0].waitForSelector('.rnbivio');
    T('Ada legge ×18', await legge(F[0], 'Sei a ×18'));
    // Ada non sceglie: scende. Ciro resta e cade
    await p.locator(`[data-a=rnS][data-v="${id[2]}|0"]`).click();
    await J(() => (chiudiVoto(), render({})));
    await vola(0);
    T('cade', await fino(() => S.R.s === 'esito' && S.R.giu === 1));
    T('Ada ×18, Bea e Dora ×12, Ciro ×6', (await punti()) === '5080,2230,5590,570', await punti());
    T(
      'beve chi non ci aveva puntato',
      /Dora un sorso: non ci aveva puntato/.test((await p.innerText('.rnsotto')).replace(/\s+/g, ' ')),
    );
    await L.att(1200);
    await foto(p, 'caduta');
    /* UN BONUS SENZA PUNTATE, e chi va via */
    await giro([[0, 10], null, null, null], 7);
    T('un bonus senza puntate si gioca lo stesso, tutti con 10', await J(() => S.R.s === 'volo' && S.R.m === 'slitta' && Object.values(S.R.den).join() === '10,10,10,10')); // prettier-ignore
    await J(() => (chiudiVoto(), render({})));
    T('e paga anche chi non aveva puntato niente', (await punti()) === '5190,2350,5710,690', await punti());
    T(
      'se si è scelto così, gioca solo chi ci aveva puntato, con i suoi; se non c’è nessuno, tutti',
      await J(() => {
        S.rn.t = 'chi';
        const [a, b] = S.people.map(x => x.id),
          R = gio => ({ f: Ruotone.SPICCHI.indexOf(4), gio, pt: {} }),
          prova = gio => {
            const r = R(gio);
            rnEntrano(r);
            return Object.values(r.den).join();
          },
          ok = prova({ [a]: [0, 0, 0, 0, 30, 0, 0, 0], [b]: [10, 0, 0, 0, 0, 0, 0, 0] }) === '30' && prova({ [b]: [10, 0, 0, 0, 0, 0, 0, 0] }) === '10,10,10,10'; // prettier-ignore
        S.rn.t = 'tutti';
        return ok;
      }),
    );
    await J(() => (S.rn.b = 'zero'));
    T(
      'se va via chi deve girare, tocca a un altro',
      await J(() => {
        const R = S.R;
        rnAvanti(R);
        S.people.forEach(x => votato(x.id, [10, 0, 0, 0, 0, 0, 0, 10]));
        chiudiVoto();
        const [chi] = R.ps;
        ACT.off(chi);
        fixup();
        const altro = R.s === 'via' && R.ps[0] !== chi && !P(R.ps[0]).off;
        window.__via = chi;
        render({});
        return altro;
      }),
    );
    T('senza nessuno la ruota parte da sola', await fino(() => S.R.s !== 'via', 0, 15000));
    await metti(7);
    T('sulla slitta chi è andato via scende subito', await fino(() => S.R.s === 'volo', 0, 30000) && (await J(() => S.R.cash[window.__via] === 12 && chiVota(S.R.b).length === 3))); // prettier-ignore
    await J(() => (ACT.off(window.__via), chiudiVoto(), render({})));
    T('nessuno sceglie: scendono tutti', await J(() => S.R.s === 'esito' && Object.keys(S.R.cash).length === 4));
    await J(() => (rnAvanti(S.R), render({})));
    T('podio: 3, 2 e 1 punto', await J(() => S.R.s === 'fine' && S.people.map(x => x.pts).join() === '2,1,3,0'), await J(() => S.R.s + S.people.map(x => x.pts))); // prettier-ignore
    /* TANTE PARTITE FINTE: i punti non diventano mai negativi, con la virgola o fuori dalle regole */
    const lunghe = await J(() => {
      const no = [],
        f = Palco.monta,
        suoni = S.mute,
        c = window.confetti;
      Palco.monta = () => {};
      S.mute = true;
      const fatti = {};
      for (let i = 0; i < 100; i++) {
        S.rn = { n: 10, b: 'zero' };
        start('ruotone');
        const R = S.R;
        for (let n = 0; R.s !== 'fine'; n++) {
          if (n > 3000) return [`si ferma in ${R.s}`];
          fatti[R.s] = 1;
          if (R.b) {
            for (const w of [...chiVota(R.b)]) if (R.b && rnd(9)) votato(w, G.ruotone.finta(R, w));
            if (R.b) chiudiVoto();
          } else if (R.s === 'apre') rnConti(R);
          else if (R.s === 'corsa') rnArriva(R);
          else for (const fa of [rnGira, rnEsce, rnDopo, rnCade, rnCaduta, rnTappa, rnAvanti]) if (!R.b) fa(R);
          for (const w in R.pt) if (!Number.isInteger(R.pt[w]) || R.pt[w] < 10 || R.pt[w] % 10) no.push(`${R.s} ${R.pt[w]}`);
        }
      }
      Palco.monta = f;
      S.mute = suoni;
      if (Object.keys(fatti).length < 10) no.push('momenti visti: ' + Object.keys(fatti));
      return no;
    }).catch(e => ['errore ' + e.message.slice(0, 300)]);
    T('cento partite: punti sempre interi e mai sotto 10', !lunghe.length, lunghe.slice(0, 5).join());
  }
  /* LE MISURE: tutto in una schermata, e la ruota non si sposta */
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
            S.rn = { n: 10, b: 'bonus' };
            const monta = Palco.poi;
            Palco.poi = () => {};
            start('ruotone');
            render({});
            const r = [],
              R = S.R;
            let su;
            const alta = d => {
              render({});
              document
                .getAnimations()
                .forEach(a => a.effect?.target?.closest?.('.stage') && !a.effect.target.closest('.palco') && a.finish()); // niente animazioni d’ingresso
              const e = document.scrollingElement;
              if (e.scrollHeight > innerHeight + 1) r.push(`${d} alta ${e.scrollHeight}`);
              for (const x of app.querySelectorAll(
                '.rnsotto,.rndx > .big,.rnriga,.rnnome,.rnnome *,.rnchie b,.rnarrivi,.rnchi > div,.rnchi small,.nome,.rncaselle b,.rnquanto',
              ))
                // prettier-ignore
                if (x.scrollWidth > x.clientWidth + 2 && x.clientWidth && getComputedStyle(x).textOverflow !== 'ellipsis')
                  r.push(`${d}: «${x.innerText.slice(0, 30)}» larga ${x.scrollWidth} in ${x.clientWidth}`);
              const t = app.querySelector('.rndx > .big');
              if (!R.m && t.offsetHeight > parseFloat(getComputedStyle(t).fontSize) * 1.9) r.push(`${d}: titolo su due righe «${t.innerText}»`); // prettier-ignore
              const m = { top: 0, width: Palco.box.offsetWidth };
              for (let e = Palco.box; e; e = e.offsetParent) m.top += e.offsetTop;
              su ??= [m.top, m.width];
              if (Math.abs(m.top - su[0]) > 2 || (!R.m && Math.abs(m.width - su[1]) > 2)) r.push(`${d}: la ruota si sposta di ${m.top - su[0]}`); // prettier-ignore
            };
            if (guarda && !$('#occhio').innerText) r.push('la fascia non c’è');
            const v = [1230, 100, 100, 50, 10, 1000, 40, 200];
            alta('punta');
            chiVota(R.b).forEach(i => ((R.pt[i] = 1234560), (R.pri[i] = v), (R.boz[i] = v)));
            alta('punta, con le fiches');
            const fino = p => {
              chiVota(R.b).forEach(i => (R.b.v[i] = v));
              chiudiVoto();
              alta('via');
              rnGira(R);
              R.f = Ruotone.SPICCHI.indexOf(p);
              alta('gira');
              rnEsce(R);
              alta('esce ' + p);
              rnDopo(R);
            };
            fino(4);
            alta('pacchi');
            chiVota(R.b).forEach((i, k) => k % 2 && (R.b.v[i] = 14));
            alta('pacchi scelti');
            chiudiVoto();
            alta('apre');
            rnConti(R);
            alta('esito pacchi');
            rnAvanti(R);
            fino(5);
            alta('lascia');
            rnCade(R);
            R.per = R.per.map(x => x + 2 * R.val.indexOf(0) + 1 - R.per.at(-1));
            alta('cade');
            for (let n = 0; n < 4; n++) {
              rnCaduta(R);
              R.s = 'lascia';
              rnCade(R);
              R.per[R.per.length - 1] = 2 * R.val.indexOf(0) + 1;
            }
            R.s = 'lascia';
            alta('raddoppiata');
            rnCade(R);
            R.per[R.per.length - 1] = 2 * R.val.findIndex(x => x) + 1;
            rnCaduta(R);
            alta('esito pallina');
            rnAvanti(R);
            fino(6);
            alta('renne');
            chiVota(R.b).forEach((i, k) => k % 2 && (R.b.v[i] = 1));
            alta('renne scelte');
            chiudiVoto();
            alta('corsa');
            rnArriva(R);
            alta('esito renne');
            rnAvanti(R);
            fino(7);
            for (let k = 0; k < 5; k++) {
              alta('volo ' + k);
              chiVota(R.b).forEach((i, n) => (R.b.v[i] = +(n === 1)));
              chiudiVoto();
              if (R.s !== 'vola') break;
              R.su = 1;
              alta('vola ' + k);
              rnTappa(R);
            }
            alta('esito slitta');
            Palco.poi = monta;
            return r;
          },
          [persone, voce, guarda],
        );
        T(`${w}×${h}, ${persone} persone, ${voce} a voce`, !m.length, [...new Set(m)].slice(0, 6).join(' | '));
      }
  console.log(`${ok} giuste, ${L.err.length} errori`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  process.exit(1);
});
