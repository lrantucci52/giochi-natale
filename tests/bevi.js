// Rispondi o bevi: domanda scritta, suggerita o a voce, tasti solo a chi tocca, sorsi e penitenze, chi dà l'ok, domande tenute.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, a, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    },
    tv = () => J(() => app.innerText),
    foto = async n => {
      await att(500);
      await p.screenshot({ path: OUT + `bevi_${n}.png` });
    };

  /* senza telefoni: tutto dalla TV */
  await J(() => {
    for (const n of ['Ada', 'Bea', 'Ciro', 'Dino']) P(entra(n, false)).beve = n !== 'Dino';
    apri('bevi');
    render();
  });
  await foto('prima');
  await J(() => {
    ACT.altreS();
    render();
  });
  await foto('prima2');
  await J(() => {
    start('bevi');
    render();
  });
  T(
    'senza telefoni si parte dalla voce, con «Suggerisci»',
    /Suggerisci una domanda/.test(await tv()) && /a voce/.test(await tv()),
  );
  await L.premi(p, 'hint');
  T('la domanda suggerita si vede sulla TV', await J(() => app.innerText.includes(tx(S.R).t)));
  await foto('tv_scegli');
  await L.premi(p, 'beviV');
  T(
    'poi si sceglie: rispondo o bevo',
    await J(() => S.R.s === 1 && !!document.querySelector('[data-a=beviR]') && !!document.querySelector('[data-a=beviB]')),
  );
  await foto('tv_decide');
  const sorsi = await J(() => {
    const r = {},
      [a, b] = S.people.map(x => x.id),
      d = S.people[3].id,
      gira = (q, v) => {
        S.bev.q = q;
        S.bev.n = {};
        return Array.from({ length: 4 }, () => {
          start('bevi');
          S.R.ps = [a, v];
          S.R.s = 1;
          render();
          const prima = beviPosta(S.R);
          ACT.beviB();
          render();
          return [prima, app.innerText.includes('Beve ' + prima), S.R.m != null, app.innerText.includes('penitenza')];
        });
      };
    r.uno = gira(1, b);
    r.due = gira(2, b);
    r.su = gira('su', b);
    r.no = gira('su', d);
    S.bev.q = 1;
    return r;
  });
  T(
    'un sorso e due sorsi restano fissi',
    sorsi.uno.every(x => x[0] === 'un sorso' && x[1]) && sorsi.due.every(x => x[0] === 'due sorsi' && x[1]),
    sorsi,
  );
  T(
    '«Sempre di più»: uno, due, tre e poi sempre tre',
    sorsi.su.map(x => x[0]).join() === 'un sorso,due sorsi,tre sorsi,tre sorsi' && sorsi.su.every(x => x[1]),
    sorsi.su,
  );
  T(
    'chi non beve ha sempre la penitenza',
    sorsi.no.every(x => x[0] === 'una penitenza' && x[2] && x[3]),
    sorsi.no,
  );
  T(
    'punti: uno a chi risponde, niente a chi beve o se non vale',
    (await J(() => {
      S.svago.bevi = false;
      const pt = f => {
        start('bevi');
        const b = S.R.ps[1],
          x = P(b).pts;
        S.R.s = 1;
        f();
        const d = P(b).pts - x;
        return d;
      };
      const r = [
        pt(() => (ACT.beviR(), ACT.beviG(1))),
        pt(() => (ACT.beviR(), ACT.beviG(0))),
        pt(() => ACT.beviB()),
        pt(() => (ACT.beviG(1), ACT.beviB(), ACT.beviR(), ACT.beviG(1))), // tocchi fuori posto
      ].join();
      S.svago.bevi = true;
      return r === '1,0,0,0' || r;
    })) === true,
  );
  T(
    'categorie e serata soft',
    await J(() => {
      S.kat.bevi = [0];
      const sesso = Array.from({ length: 12 }, () => TESTI.bevi[deal('bevi')].k).every(k => k === 0);
      S.sera = 's';
      const soft =
        !katOk('bevi').some(x => x[0] === 0 || /drog/i.test(x[1])) &&
        Array.from({ length: 40 }, () => TESTI.bevi[deal('bevi')].l).every(l => l === 's');
      S.sera = 'n';
      S.kat = {};
      S.used = {};
      return sesso && soft;
    }),
  );
  await J(() => {
    ACT.go('home');
    S.people = [];
    S.turns = {};
    render();
  });

  /* cinque telefoni: Bea su uno schermo piccolo */
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dino', 'Elsa'].entries()) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: i === 0,
      vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 },
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  const id = await J(() => S.people.map(x => ((x.beve = true), x.id))),
    [ada, bea, ciro, dino] = F,
    legge = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').textContent.includes(t), t, { timeout: 8000 })
        .then(
          () => true,
          () => false,
        ),
    tocca = (f, t) => f.locator('#m button', { hasText: t }).first().click({ timeout: 5000 }),
    tasti = f => f.locator('#m .btn').count(),
    scatto = async (f, n) => {
      await att(1700); // passa «Tocca a te!»
      await f.screenshot({ path: OUT + `bevi_${n}.png` });
    },
    parte = (a = 0, c = 1) =>
      J(
        ps => {
          start('bevi');
          S.R.ps = ps;
          render();
        },
        [id[a], id[c]],
      );
  // scritta: Ada chiede a Bea
  await parte();
  T('chi chiede scrive dal suo telefono', await legge(ada, 'Una domanda a Bea'));
  T('chi risponde lo sa già', await legge(bea, 'Tra poco tocca a te'));
  await scatto(ada, 'tel_chiede');
  await foto('tv_attesa');
  await tocca(ada, 'Suggeriscimi');
  T('la domanda suggerita arriva sul telefono', await legge(ada, 'Usa questa'));
  await scatto(ada, 'tel_suggerita');
  T('ma sulla TV non si vede finché non la fa', await J(() => S.R.i != null && !app.innerText.includes(tx(S.R).t)));
  T(
    'dal computer si può sempre: «Fai da qui»',
    await J(() => {
      document.querySelector('#app [data-a=qui]').click();
      return app.innerText.includes(tx(S.R).t) && !!document.querySelector('#app [data-a=beviV]');
    }),
  );
  await J(() => {
    S.R.qui = '';
    render();
  });
  await ada.fill('#fra', 'quanto hai sul <b>conto</b>');
  await ada.locator('#m form button').click();
  T(
    'scritta: maiuscola e punto di domanda',
    await fino(() => S.R.s === 1 && S.R.frase === 'Quanto hai sul <b>conto</b>?'),
    await J(() => S.R),
  );
  T('appare sulla TV come testo', await fino(() => app.innerText.includes('Quanto hai sul <b>conto</b>?')));
  T('chi risponde ha i due tasti', await legge(bea, 'Bevo'));
  T('gli altri no', !(await tasti(ciro)) && !(await tasti(ada)), [await tasti(ciro), await tasti(ada)]);
  T(
    'sulla TV i tasti spariscono',
    await J(() => !document.querySelector('#app [data-a=beviR]') && !!document.querySelector('#app [data-a=qui]')),
  );
  await scatto(bea, 'tel_decide');
  await J(() => {
    S.R.frase = 'Qual è la richiesta più assurda che ti hanno fatto a letto, e che cosa hai risposto?';
    render();
  });
  await legge(bea, 'più assurda');
  T(
    'domanda lunga su un telefono piccolo: i due tasti si vedono senza scorrere',
    await bea.evaluate(() =>
      [...document.querySelectorAll('#m .btn')].every(x => x.getBoundingClientRect().bottom <= innerHeight),
    ),
  );
  await scatto(bea, 'tel_lunga');
  await foto('tv_lunga');
  await J(() => {
    S.R.frase = 'Quanto hai sul <b>conto</b>?';
    render();
  });
  await foto('tv_scelta');
  await tocca(bea, 'Rispondo');
  T('chi ha chiesto dice se vale', await legge(ada, 'La risposta vale?'));
  await scatto(ada, 'tel_vale');
  await foto('tv_risponde');
  await tocca(ada, 'Non vale');
  T('chi ha risposto può far votare', await legge(bea, 'si vota'));
  await scatto(bea, 'tel_nonvale');
  await foto('tv_beve');
  T('chi l’ha scritta la può tenere', await legge(ada, 'Tienila'));
  await scatto(ada, 'tel_tieni');
  await tocca(ada, 'Tienila');
  T('tenuta, nella categoria «Le vostre»', await fino(() => S.bevMie.length === 1 && TESTI.bevi.at(-1).k === 8));
  await tocca(bea, 'si vota');
  T(
    'votano gli altri, non chi ha chiesto né chi ha risposto',
    await fino(([a, c]) => S.R.b?.who.length === 3 && !S.R.b.who.includes(a) && !S.R.b.who.includes(c), id),
  );
  T('mentre si vota, chi ha risposto legge che votano gli altri', await legge(bea, 'Gli altri votano'));
  await legge(ciro, 'Vale');
  await scatto(ciro, 'tel_vota');
  await foto('tv_vota');
  for (const f of F.slice(2)) await f.locator('#m button', { hasText: /^Vale$/ }).click();
  T(
    'il voto corregge e il sorso si toglie',
    await fino(b => S.R.s === 4 && S.R.si === 1 && !S.bev.n[b], id[1]),
    await J(() => S.R),
  );
  T('il voto si chiede una volta sola', await J(() => !beviRifa(S.R)));
  await foto('tv_risposto');
  // «Un'altra domanda» dopo una scritta: si riparte da capo, senza quella vecchia
  await parte();
  await legge(ada, 'Una domanda a Bea');
  await ada.fill('#fra', 'Domanda sbagliata');
  await ada.locator('#m form button').click();
  await fino(() => S.R.s === 1);
  await p.click('#app [data-a=altroA]');
  await p.click('#app [data-a=beviU]');
  T(
    '«Un’altra domanda»: chi chiede ricomincia e la vecchia sparisce',
    (await legge(ada, 'Suggeriscimi')) && (await J(() => S.view === 'game' && S.R.s === 0 && !/sbagliata/i.test(app.innerText))),
  );
  await tocca(ada, 'Suggeriscimi');
  T('e la suggerita è una pronta', await fino(() => S.R.i != null && beviDi(S.R) === tx(S.R).t));
  // a voce, e beve
  await parte(2, 3);
  await legge(ciro, 'Una domanda a Dino');
  await tocca(ciro, 'La dico a voce');
  T('a voce: la TV dice di ascoltare', await fino(() => /Ascoltate/.test(app.innerText)));
  await legge(dino, 'Bevo');
  await tocca(dino, 'Bevo');
  T('beve, e lo legge', await legge(dino, 'Bevi un sorso'));
  T('chi ha scelto di bere non può chiedere il voto', !(await tasti(dino)));
  // votano tutti
  await J(() => (S.ok.bevi = 'tutti'));
  await parte();
  await J(() => ((S.R.i = 3), (S.R.s = 1), render()));
  await legge(bea, 'Rispondo');
  await tocca(bea, 'Rispondo');
  T('«Tutti»: votano tutti tranne chi risponde', await fino(b => S.R.b?.who.length === 4 && !S.R.b.who.includes(b), id[1]));
  await J(i => {
    votato(i[0], 'si');
    votato(i[2], 'si');
    votato(i[3], 'no');
    votato(i[4], 'no');
    render();
  }, id);
  T(
    'alla pari ci si mette d’accordo',
    await fino(() => S.R.s === 'pari' && !!app.querySelector('[data-a=pariM]')),
    await J(() => S.R),
  );
  T('e i telefoni lo dicono', await legge(bea, 'Pari: Vale e Non vale'));
  await J(() => (ACT.pariS('no'), ACT.pariS('si'), ACT.pariOk(), render()));
  T('vale quello che si è deciso', await fino(() => S.R.s === 4 && S.R.si === 1), await J(() => S.R));
  // sceglie chi chiede
  const scelte = await J(() => {
    S.ok = {};
    S.bev.a = 'sceglie';
    start('bevi');
    render();
    return [
      S.R.s,
      S.R.ps.length,
      beviScelgono(S.R).some(p => p.id === S.bev.u || p.id === S.R.ps[0]),
      S.people.findIndex(p => p.id === S.R.ps[0]),
    ];
  });
  T(
    '«Sceglie chi chiede»: né se stesso né l’ultimo che ha risposto',
    scelte[0] === 'chi' && scelte[1] === 1 && !scelte[2],
    scelte,
  );
  const k = F[scelte[3]];
  T('sceglie dal suo telefono', await legge(k, 'A chi fai la domanda?'));
  await scatto(k, 'tel_achi');
  await foto('tv_achi');
  await k.locator('#m .o button').first().click();
  T('e poi fa la domanda', await legge(k, 'Una domanda a'));
  // ricarica a metà, chi va via, chi si toglie
  await J(() => {
    S.R.i = TESTI.bevi.length - 1; // una tenuta
    S.R.s = 1;
    render();
    save();
  });
  await p.reload();
  await att(800);
  T('ricaricando resta la domanda tenuta', (await tv()).includes('Quanto hai sul <b>conto</b>?'));
  await J(() => {
    ACT.off(S.R.ps[1]);
    fixup();
    render();
  });
  T('chi risponde va in pausa: si riparte con altri', await J(() => S.R.ps.every(i => !P(i).off) && ['chi', 0].includes(S.R.s)));
  T(
    'le tenute si guardano e si tolgono, e le altre non si spostano',
    (await J(() => {
      apri('bevi');
      S.bevMie.push({ t: 'Seconda?', k: 8, l: 'h' });
      const n = TESTI.bevi.length;
      S.used.bevi = [1, n - 2, n - 1];
      ACT.beviL();
      render();
      if (!/Seconda\?/.test(app.innerText)) return 'non si vedono';
      return 1;
    })) === 1,
  );
  await J(() => document.querySelector('.bevimie').scrollIntoView({ block: 'center' }));
  await foto('tenute');
  await J(() => (ACT.beviX('0'), render()));
  T(
    'tolta la prima, resta la seconda',
    await J(() => S.bevMie.length === 1 && S.bevMie[0].t === 'Seconda?' && S.used.bevi.join() === `1,${TESTI.bevi.length - 1}`),
  );
  T('restano anche ricominciando da zero', await J(() => (ACT.resetV(), S.bevMie.length === 1)));
  await b.close();
  console.log(L.err.length ? `ERRORI ${L.err.length}` : `Tutto a posto: ${ok}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
