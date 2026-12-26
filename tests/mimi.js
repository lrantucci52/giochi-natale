// SOLO=gioco oppure SOLO=misure fa mezza prova (insieme durano metà tempo).
// Mimi e Parole a caso: timer e cronometro, turni, spareggio, chi vede la parola, correzioni, telefoni, misure delle pagine.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
const SOLO = process.env.SOLO;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, ms = 8000) =>
      p.waitForFunction(f, a, { timeout: ms }).then(
        () => true,
        () => false,
      ),
    // al posto della parola una che non può stare nella pagina per caso, come invece «Telefono»
    inTv = () =>
      J(() => {
        const x = tx(S.R),
          t = x.t;
        x.t = 'zzparolazz';
        render();
        const c = app.innerText.toLowerCase().includes(x.t);
        x.t = t;
        render();
        return c;
      }),
    // niente fuori dallo schermo e niente tagliato
    misure = () =>
      J(() => {
        const r = [];
        document.getAnimations().forEach(a => a.effect.getTiming().iterations !== Infinity && a.finish());
        for (const e of app.querySelectorAll('.mimi,.pescate')) if (!e.innerText.trim()) r.push('pagina vuota');
        if (document.documentElement.scrollWidth > innerWidth + 1) r.push('pagina larga');
        if (document.documentElement.scrollHeight > innerHeight + 1 && innerWidth > 1000) r.push('pagina alta');
        for (const e of app.querySelectorAll('.btn,.mimsq,.mimn,.big,.cartello,.clock')) {
          const q = e.getBoundingClientRect();
          if (q.width && (q.left < -1 || q.right > innerWidth + 1)) r.push(e.className + ' fuori');
          if (e.scrollWidth > e.clientWidth + 2 && e.matches('.mimn,.big,.btn'))
            r.push(e.className + ' tagliato: ' + e.textContent);
        }
        return r;
      }),
    entra = async (n, vp) => {
      const f = await L.phone(b, cod, n, { bot: false, vp }),
        k = await J(() => S.people.length);
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      await fino(k => S.people.length > k, k);
      return f;
    };

  let A, B;
  const leggi = f => f.evaluate(() => document.querySelector('.parola')?.innerText || '');
  const gioco = async () => {
    /* le parole */
    const parole = await J(() => {
      const visti = new Set(TESTI.mimi.map(x => x.t.toLowerCase()));
      return {
        n: TESTI.mimi.length,
        doppie: TESTI.mimi.length - visti.size,
        vuote: MIMI_K.flatMap((k, i) =>
          [1, 2, 3].filter(f => TESTI.mimi.filter(x => x.k === i && x.f === f && x.l === 's').length < 8).map(f => k + f),
        ),
      };
    });
    T('tante parole, nessuna doppia', parole.n > 500 && !parole.doppie, parole);
    T('ogni categoria ha parole di ogni difficoltà anche in serata soft', !parole.vuote.length, parole.vuote);

    /* prima di giocare */
    await J(() => {
      for (const n of ['Uno', 'Due', 'Tre', 'Quattro', 'Cinque']) entra(n, false);
      S.view = 'home';
      ACT.play('mimi');
      render();
    });
    T('senza telefoni non si avvia, e lo dice', /Serve almeno un telefono/.test(await J(() => app.innerText)));
    A = await entra('Ada');
    B = await entra('Bea', { width: 320, height: 568 });
    await J(() => (ACT.teams(0), ACT.play('mimi'), render()));
    await p.screenshot({ path: OUT + 'mim_prima.png' });
    T('in vista due scelte: difficoltà e timer o cronometro', (await p.locator('.prima .lista > div').count()) === 2);
    await p.click('[data-a=mimM][data-v=crono]');
    T(
      'il cronometro ha i suoi tempi e parte da 3 minuti',
      await J(() => tempoDi('mimi') === 180 && /3 minuti/.test(app.innerText)),
    );
    await p.click('.altre');
    await p.screenshot({ path: OUT + 'mim_scelte.png' });
    T('le scelte non escono di lato', !(await misure()).filter(x => x !== 'pagina alta').length, await misure());
    await p.click('[data-a=tempoG][data-v="60"]');
    await p.click('[data-a=mimM][data-v=timer]');
    T('cambiando modo torna il tempo consigliato', await J(() => tempoDi('mimi') === 60 && !S.tempi.mimi));
    await p.click('[data-a=kat][data-v="mimi|1"]');
    T(
      'le parole escono solo dalla categoria scelta',
      await J(() => Array.from({ length: 30 }, () => TESTI.mimi[deal('mimi')].k).every(k => k === 1)),
    );
    await J(() => {
      S.sera = 's';
      S.kat = {};
    });
    T(
      'in serata soft niente parole spinte',
      await J(() => [1, 2, 3].every(d => ((S.diff = d), adatti('mimi').every(i => TESTI.mimi[i].l === 's')))),
    );
    await J(() => ((S.sera = 'n'), (S.diff = 2), render()));

    /* timer, con i telefoni */
    await p.click('[data-a=avvia]');
    T('prima si vedono le squadre', await J(() => S.R.sqv === 1 && S.teams.length === 2));
    await J(() => {
      // Ada e Bea una contro l'altra
      const [a, b] = S.people.slice(-2);
      if (a.team === b.team) {
        const x = here().find(q => q.team !== b.team);
        [x.team, b.team] = [b.team, x.team];
      }
      render();
    });
    await p.click('[data-a=sqVia]');
    const via = () =>
      J(() => {
        const R = S.R;
        R.team = S.people.at(-2).team;
        R.ps = [S.people.at(-2).id];
        render();
      });
    await via();
    await p.screenshot({ path: OUT + 'mim_0.png' });
    T('prima del via la parola non è in TV', !(await inTv()));
    T(
      'una squadra a sinistra e una a destra',
      await J(() => {
        const [x, y] = [...document.querySelectorAll('.mimsq')].map(e => e.getBoundingClientRect()),
          c = document.querySelector('.mimc').getBoundingClientRect();
        return x.right <= c.left && y.left >= c.right;
      }),
    );
    await A.locator('button', { hasText: 'Pronto, via!' }).click();
    await fino(() => S.R.s === 2);
    await A.waitForSelector('.parola');
    await fino(() => app.querySelector('#clock'));
    const w = await J(() => tx(S.R).t);
    await att(300);
    T('la parola è sul telefono di chi mima', (await leggi(A)) === w, [await leggi(A), w]);
    T('e su quello degli avversari, che controllano', (await leggi(B)) === w);
    T('mai in TV', !(await inTv()));
    await p.screenshot({ path: OUT + 'mim_timer.png' });
    await A.screenshot({ path: OUT + 'mim_tel_mima.png' });
    await B.screenshot({ path: OUT + 'mim_tel_controlla.png' });
    T('sul telefono stretto ci sta tutto', await B.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await A.locator('button', { hasText: 'Indovinata' }).click();
    T('indovinata: 1 punto e parola nuova', await fino(w => mimConta(S.R, 'si') === 1 && tx(S.R).t !== w, w));
    await B.locator('.parola').waitFor();
    await att(1700);
    await B.locator('button', { hasText: 'Non vale' }).click();
    T(
      'non vale: nessun punto, parola nuova e il tempo va',
      await fino(() => S.R.usc.length === 2 && mimConta(S.R, 'si') === 1 && S.R.end),
    );
    await att(300);
    await B.locator('button', { hasText: 'Indovinata' }).click({ timeout: 4000 });
    T('la può segnare anche chi controlla', await fino(() => mimConta(S.R, 'si') === 2));
    T('e chi è al computer', (await p.locator('[data-a=mimE]').count()) === 3);
    await J(() => {
      for (let k = 0; k < 9; k++) ACT.mimE('passo');
      render();
    });
    T('i passo finiscono', await J(() => mimConta(S.R, 'passo') === 3 && !document.querySelector('[data-a=mimE][data-v=passo]')));
    await p.click('[data-a=pausa]');
    const fermo = await J(() => S.R.rest);
    await att(500);
    T('la pausa ferma il tempo', fermo > 0 && (await J(() => S.R.rest)) === fermo);
    await J(() => (ACT.pausa(), render()));
    await J(() => {
      S.R.end = Date.now() - 1;
    });
    await fino(() => S.R.s === 3);
    await p.click('[data-a=mimE][data-v=tempo]');
    await p.screenshot({ path: OUT + 'mim_fine_turno.png' });
    T('a tempo scaduto le parole si vedono', await J(() => S.R.usc.every(x => app.innerText.includes(TESTI.mimi[x.i].t))));
    await p.locator('.tabufine button.no').click();
    T('si corregge toccando la parola', await J(() => S.R.usc[1].e !== 'no'));
    await J(() => {
      while (S.R.usc[1].e !== 'si') ACT.mimX(1);
      render();
    });
    T('i punti contano la correzione', await J(() => mimDel(S.R, T(S.R.team)) === 3));
    const era = await J(() => S.R.team);
    await p.click('[data-a=mimN]');
    T('poi tocca agli altri', await J(e => S.R.team !== e && S.R.s === 0 && S.R.pt[e] === 3 && S.R.giri[e] === 1, era));
    T('i punti si correggono dal computer', await J(e => corrRighe(S.R).find(x => x.id === e)?.v === 3, era));

    /* l'ultimo telefono se ne va a metà turno */
    await J(() => {
      ACT.mimVia();
      S.R.s = 2;
      portaTempo(S.R, 60);
      window.giu = true;
      for (const x of S.people.slice(-2))
        Object.defineProperty(x, 'senza', { get: () => window.giu, set() {}, configurable: true, enumerable: true });
      render();
    });
    T(
      'spariti i telefoni la parola non passa alla TV',
      !(await inTv()) && /Serve un telefono/.test(await J(() => app.innerText)),
    );
    T('e il tempo si ferma', await fino(() => !S.R.end && S.R.s === 0 && S.R.resto > 40));
    await J(() => {
      window.giu = false;
      render();
    });

    /* partite intere, giocate dal codice: ordine dei turni, chi vince, spareggio */
    const partita = (modo, punti, n = 2) =>
      J(
        ([modo, punti, n]) => {
          makeTeams(n);
          S.mim = { m: modo, g: 2, r: 0, k: [] };
          S.tempi = {};
          S.people.forEach(p => (p.pts = 0));
          start('mimi');
          const R = S.R,
            ids = S.teams.map(t => t.id),
            ordine = [];
          let k = 0,
            attesi = Object.fromEntries(ids.map(i => [i, 0]));
          while (R.s !== 9 && k < 40) {
            ordine.push(R.team);
            const quanto = punti[ids.indexOf(R.team)][ordine.filter(x => x === R.team).length - 1] ?? 0;
            R.s = 2;
            R.end = Date.now() + 1e6;
            if (modo === 'crono') {
              if (quanto) {
                R.end = Date.now() + (R.max - quanto) * 1000;
                ACT.mimE('si');
                R.ms = quanto * 10;
              } else ((R.end = 0), G.mimi.end(R));
              attesi[R.team] += (quanto || R.max) * 10;
            } else {
              for (let j = 0; j < quanto; j++) ACT.mimE('si');
              ACT.mimE('no');
              G.mimi.end(R);
              attesi[R.team] += quanto;
            }
            render();
            ACT.mimN();
            k++;
          }
          render();
          return {
            turni: ordine.map(i => ids.indexOf(i)),
            vince: R.w.map(i => ids.indexOf(i)),
            spa: !!R.spa,
            giusti: ids.every(i => R.pt[i] === attesi[i]),
            classifica: S.people.every(p => p.pts === (R.w.includes(p.team) ? 3 : 0)),
          };
        },
        [modo, punti, n],
      );
    let g = await partita('timer', [
      [3, 2],
      [1, 1],
    ]);
    T('timer: vince chi ha più punti', g.vince.join() === '0' && g.giusti && g.classifica && !g.spa, g);
    T('timer: turni alternati, due a testa', g.turni.length === 4 && g.turni[0] !== g.turni[1] && g.turni[0] === g.turni[2], g);
    await p.screenshot({ path: OUT + 'mim_vince.png' });
    g = await partita('timer', [
      [2, 1, 4],
      [1, 2, 1],
    ]);
    T('timer: pari, un turno di spareggio a testa', g.spa && g.turni.length === 6 && g.vince.join() === '0' && g.giusti, g);
    g = await partita('timer', [
      [2, 1, 1],
      [1, 2, 1],
    ]);
    T('timer: ancora pari, vincono insieme', g.spa && g.turni.length === 6 && g.vince.length === 2 && g.classifica, g);
    g = await partita(
      'timer',
      [
        [2, 2, 1],
        [1, 0],
        [3, 1, 2],
      ],
      3,
    );
    T(
      'in tre: allo spareggio solo chi è pari',
      g.turni.length === 8 && !g.turni.slice(6).includes(1) && g.vince.join() === '2',
      g,
    );
    g = await partita('crono', [
      [20, 40],
      [30, 31],
    ]);
    T('cronometro: vince chi ci ha messo meno in tutto', g.vince.join() === '0' && g.giusti && g.classifica && !g.spa, g);
    await p.screenshot({ path: OUT + 'mim_vince_crono.png' });
    g = await partita('crono', [
      [0, 10],
      [100, 80],
    ]);
    T('cronometro: chi non indovina prende il tempo massimo', g.vince.join() === '1' && g.giusti, g);
    g = await partita('crono', [
      [0, 0, 50],
      [0, 0, 20],
    ]);
    T('cronometro: pari, spareggio', g.spa && g.vince.join() === '1', g);

    /* cronometro sulla TV */
    await J(() => {
      S.mim.m = 'crono';
      S.tempi = {};
      makeTeams(2);
      start('mimi');
      S.R.s = 2;
      S.R.usc = [];
      clock(180);
      S.R.end -= 41300;
      render();
    });
    await att(400);
    T('il cronometro va in avanti', /^0:4\d$/.test(await p.locator('#mimT').innerText()), await p.locator('#mimT').innerText());
    T('la parola non è in TV nemmeno con il cronometro', !(await inTv()));
    await p.screenshot({ path: OUT + 'mim_crono.png' });
    await p.click('[data-a=mimE][data-v=no]');
    T('non vale: parola nuova e il tempo continua', await J(() => S.R.s === 2 && S.R.usc.length === 1 && S.R.end > 0));
    await p.click('[data-a=mimE][data-v=si]');
    T(
      'indovinata: si ferma e si segna il tempo',
      await J(() => S.R.s === 3 && S.R.ms > 410 && S.R.ms < 480),
      await J(() => S.R.ms),
    );
    T('la parola giusta si legge in TV', await J(() => app.innerText.includes(TESTI.mimi[S.R.usc.at(-1).i].t)));
    await p.screenshot({ path: OUT + 'mim_crono_fine.png' });
    await p.click('[data-a=mimZ]');
    T('se non valeva si segna il massimo', await J(() => mimTurno(S.R) === 1800));
    await p.click('[data-a=mimZ]');
    await J(() => (ACT.mimN(), render()));
    T(
      'i secondi si correggono dal computer',
      await J(() => {
        const x = corrRighe(S.R).find(x => x.v > 0);
        corrFa(x.k, x.id, 30);
        const dopo = S.R.pt[x.id];
        ACT.corrU();
        return x.k === 'sec' && dopo === 300 && Math.round(S.R.pt[x.id] / 10) === x.v;
      }),
    );

    /* una squadra che si scioglie e una persona che va via */
    T(
      'chi mima se ne va: tocca a un compagno',
      await J(() => {
        const R = S.R,
          t = R.team;
        P(R.ps[0]).off = true;
        const chi = R.ps[0];
        fixup();
        const bene = S.R === R && R.team === t && R.ps[0] !== chi && R.s === 0;
        P(chi).off = false;
        return bene;
      }),
    );
  };
  const tanti = async () => {
    A ||= await entra('Ada');
    /* tante persone e tante squadre */
    for (const [vp, nome] of [
      [[1366, 768], 'pc'],
      [[1920, 1080], 'tv'],
      [[820, 1180], 'tablet'],
      [[390, 780], 'telefono'],
    ]) {
      await p.setViewportSize({ width: vp[0], height: vp[1] });
      for (const [n, sq] of [
        [7, 2],
        [16, 2],
        [16, 3],
        [20, 4],
        [30, 6],
        [30, 9],
      ])
        for (const m of ['timer', 'crono']) {
          await J(
            ([n, sq, m]) => {
              while (S.people.length < n)
                entra(
                  ['Massimiliano B.', 'Alessandra', 'Gio', 'Francesca'][S.people.length % 4].slice(0, 13) + S.people.length,
                  false,
                );
              S.people.forEach((p, i) => (p.off = i >= n && !p.tel));
              makeTeams(sq);
              S.teams[0].name = 'I Cotechini Volanti!';
              S.mim.m = m;
              S.mim.g = 0;
              S.tempi = {};
              start('mimi');
              for (const t of S.teams) ((S.R.pt[t.id] = m === 'crono' ? 7234 : 12), (S.R.giri[t.id] = 2));
              render();
            },
            [n, sq, m],
          );
          for (const s of [0, 2, 3, 9]) {
            await J(s => {
              const R = S.R;
              basta(R);
              R.s = s;
              R.usc =
                s > 1
                  ? Array.from({ length: s === 3 && R.m === 'timer' ? 9 : 2 }, (_, k) => ({
                      i: deal('mimi'),
                      e: ['si', 'passo', 'si', 'no'][k % 4],
                    }))
                  : [];
              R.ms = s === 3 && R.m === 'crono' ? 834 : null;
              if (s === 2) clock(R.max);
              if (s === 9) R.w = [S.teams[0].id];
              render();
            }, s);
            const x = await misure();
            T(`misure ${nome} ${n} persone ${sq} squadre ${m} ${s}`, !x.length, x);
            if ((n === 16 && sq === 3) || (n === 30 && sq === 9) || (n === 7 && s !== 9) || (n === 30 && sq === 6 && s & 2))
              await p.screenshot({ path: `${OUT}mim_${nome}_${n}_${sq}_${m}_${s}.png` });
          }
        }
    }
    await p.setViewportSize({ width: 1920, height: 1080 });
  };
  const caso = async () => {
    /* Parole a caso */
    await J(() => {
      S.people.forEach(p => (p.off = false));
      S.R = null;
      ACT.go('parole');
      render();
    });
    await p.screenshot({ path: OUT + 'par_0.png' });
    await p.click('[data-a=parN]');
    T(
      'esce una parola, in grande sulla TV',
      await J(() => S.par.L.length === 1 && document.querySelector('.cartello .big').innerText === S.par.L[0]),
    );
    await p.screenshot({ path: OUT + 'par_1.png' });
    T(
      'ogni tipo e ogni difficoltà ha parole, anche soft',
      ...(await J(() => {
        const no = [];
        for (const sera of ['n', 's'])
          for (const c of ['', ...PAR_TIPI.keys()])
            for (const f of [0, 1, 2, 3]) {
              Object.assign(S, { sera });
              Object.assign(S.par, { c, f });
              const L = parAdatte();
              if (L.length < 5 || (sera === 's' && L.some(x => x.l === 'h'))) no.push([sera, c, f, L.length]);
            }
        S.sera = 'n';
        Object.assign(S.par, { c: '', f: 0 });
        return [!no.length, no];
      })),
    );
    T(
      'non si ripete finché ce ne sono',
      await J(() => {
        Object.assign(S.par, { c: 1, f: 2, n: 1, L: [], via: [] });
        const n = parAdatte().length,
          v = new Set();
        for (let k = 0; k < n; k++) (parPesca(), v.add(S.par.L[0]));
        parPesca();
        return v.size === n && S.par.L.length === 1;
      }),
    );
    for (const n of [2, 3, 5]) {
      await J(n => (ACT.parQ(n), ACT.parC(''), ACT.parF(0), ACT.parN(), render()), n);
      T(
        `${n} parole insieme, tutte diverse`,
        await J(n => new Set(S.par.L).size === n && document.querySelectorAll('.cartello .big').length === n, n),
      );
      T(`${n} parole: misure`, !(await misure()).length, await misure());
      await p.screenshot({ path: OUT + `par_${n}.png` });
    }
    await p.click('[data-a=parQ][data-v="1"]');
    await p.click('[data-a=parV][data-v=uno]');
    await J(() => (ACT.parP(S.people.find(p => p.name === 'Ada').id), render()));
    await p.click('[data-a=parN]');
    await A.waitForSelector('.parola');
    await att(500);
    const seg = await J(() => S.par.L[0]);
    T(
      'segreta: solo sul telefono scelto',
      (await leggi(A)) === seg && (await leggi(B)) === '' && !(await J(() => app.innerText.includes(S.par.L[0]))),
    );
    await p.screenshot({ path: OUT + 'par_segreta.png' });
    await A.screenshot({ path: OUT + 'par_tel.png' });
    await p.click('[data-a=parM]');
    T('poi si può mostrare a tutti', await J(() => app.innerText.includes(S.par.L[0])));
    for (const [vp, nome] of [
      [[1366, 768], 'pc'],
      [[820, 1180], 'tablet'],
      [[390, 780], 'telefono'],
    ]) {
      await p.setViewportSize({ width: vp[0], height: vp[1] });
      await J(() => (ACT.parV('uno'), ACT.parQ(5), ACT.parN(), ACT.parM(), render()));
      T('Parole a caso, misure ' + nome, !(await misure()).length, await misure());
      await p.screenshot({ path: `${OUT}par_${nome}.png` });
    }
  };
  if (SOLO !== 'misure') await gioco();
  if (SOLO !== 'gioco') await tanti();
  if (SOLO !== 'misure') await caso();
  await b.close();
  console.log(`mimi: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
