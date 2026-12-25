// Quanto è veloce il sito, in numeri. Un computer lento è questo rallentato 4 volte, un telefono vecchio 6 volte.
// node velocita.js [apre|schermate|telefono|muove|memoria]   senza niente: tutto. Da lanciare con il computer libero, se no i tempi non valgono.
const L = require('./lib'),
  { att, NOMI } = L,
  solo = process.argv[2],
  LENTO = 4,
  VECCHIO = 6;
const med = L => [...L].sort((a, b) => a - b)[Math.floor(L.length / 2)],
  max = L => Math.max(...L),
  ms = n => `${Math.round(n)} ms`;
const cdp = async (p, cpu, rete) => {
  const c = await p.context().newCDPSession(p);
  if (cpu) await c.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  if (rete)
    await c.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: rete[1],
      downloadThroughput: (rete[0] * 1e6) / 8,
      uploadThroughput: (rete[0] * 1e6) / 16,
    });
  return c;
};
// 1. dall'indirizzo alla prima schermata che si può toccare, senza niente in memoria e poi la seconda volta
const apre = async b => {
  const tv0 = await L.tv(b, { clock: false }),
    cod = await tv0.evaluate(() => S.net.codice);
  for (const [chi, url, vp, cpu, pronto] of [
    ['TV', 'index.html' + L.Q, { width: 1920, height: 1080 }, LENTO, '[data-a=aggiungi]'],
    ['telefono', `t.html${L.Q}#${cod}`, { width: 390, height: 760 }, VECCHIO, '#nome'],
  ])
    for (const [nome, ...rete] of [
      ['Wi-Fi', 20, 30],
      ['4G debole', 3, 120],
    ]) {
      const c = await b.newContext({ viewport: vp }),
        T = [];
      for (let i = 0; i < 2; i++) {
        const p = await c.newPage();
        await cdp(p, cpu, rete);
        const t = Date.now();
        await p.goto(L.B + url, { waitUntil: 'commit' });
        await p.waitForSelector(pronto, { timeout: 60000 });
        T.push(Date.now() - t);
        await p.close();
      }
      console.log(`apre: ${chi}, ${nome}, processore ${cpu} volte più lento: ${ms(T[0])}, poi ${ms(T[1])}`);
      await c.close();
    }
  await tv0.context().close();
};
// la serata piena: 30 persone, 4 squadre
const piena = async (b, o = {}) => {
  const p = await L.tv(b, { clock: false, ...o });
  await p.evaluate(N => {
    N.forEach(n => entra(n, false));
    makeTeams(4);
    render();
  }, NOMI);
  return p;
};
// 2. quanto ci mette la TV a disegnare ogni schermata, dal comando a quando la pagina è di nuovo libera
const schermate = async b => {
  const p = await piena(b);
  await cdp(p, LENTO);
  const R = await p.evaluate(async () => {
    const fine = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
    const T = {};
    const misura = async (n, f) => {
      const t = performance.now();
      f();
      document.body.offsetHeight;
      const js = performance.now() - t;
      await fine();
      T[n] = [js, performance.now() - t];
      await new Promise(r => setTimeout(r, 250));
    };
    for (const v of ['home', 'classifica', 'persone', 'santa', 'ruota'])
      if (VIEW[v]) await misura(v, () => (ACT.go(v), render()));
    for (const g of TILES.filter(k => G[k])) {
      ACT.go('home');
      render();
      await fine();
      await misura(g + ' prima', () => (apri(g), render()));
      await misura(g, () => {
        try {
          start(g);
          render();
        } catch {}
      });
    }
    return T;
  });
  const K = Object.entries(R).sort((a, b) => b[1][1] - a[1][1]);
  console.log(
    `schermate: ${K.length}, processore ${LENTO} volte più lento: di solito ${ms(med(K.map(x => x[1][1])))}; le più lente: ${K.slice(
      0,
      6,
    )
      .map(([n, x]) => `${n} ${ms(x[1])} (codice ${ms(x[0])})`)
      .join(', ')}`,
  );
  await p.context().close();
};
// 3. la stessa cosa sul telefono: da quando arriva la schermata a quando la pagina è di nuovo libera
const telefono = async b => {
  const p = await piena(b),
    f = await L.phone(b, await p.evaluate(() => S.net.codice), 'Zoe', { bot: false });
  await f.fill('#nome', 'Zoe');
  await f.click('form .btn');
  await f.click('.edav .pri');
  await cdp(f, VECCHIO);
  const T = {};
  for (const g of await p.evaluate(() => TILES.filter(k => G[k]))) {
    await p.evaluate(g => {
      try {
        start(g);
        render();
      } catch {}
    }, g);
    await att(500);
    T[g] = await f.evaluate(async () => {
      const L = [];
      for (let i = 0; i < 5; i++) {
        const t = performance.now();
        disegna();
        document.body.offsetHeight;
        await new Promise(r => requestAnimationFrame(() => setTimeout(r)));
        L.push(performance.now() - t);
      }
      return L.sort((a, b) => a - b)[2];
    });
  }
  const K = Object.entries(T).sort((a, b) => b[1] - a[1]);
  console.log(
    `telefono: ${K.length} giochi, processore ${VECCHIO} volte più lento: di solito ${ms(med(K.map(x => x[1])))}; i più lenti: ${K.slice(
      0,
      5,
    )
      .map(([n, x]) => `${n} ${ms(x)}`)
      .join(', ')}`,
  );
  await f.context().close();
  await p.context().close();
};
// 4. quanto lavoro fa il codice in ogni fotogramma delle scene che si muovono (16 ms sono 60 al secondo)
const muove = async b => {
  const p = await piena(b, { vp: { width: 1366, height: 768 } });
  await p.evaluate(() => {
    window.__f = [];
    const v = requestAnimationFrame;
    window.requestAnimationFrame = f =>
      v(t => {
        const a = performance.now();
        f(t);
        __f.push(performance.now() - a);
      });
  });
  await cdp(p, LENTO);
  for (const [g, via] of [
    ['oca', () => document.querySelector('#app .btn.pri').click()],
    [
      'cavalli',
      () => {
        G.cavalli.chiuso(S.R, { v: {} });
        S.R.b = null;
        render();
      },
    ],
    [
      'schedina',
      () => {
        for (const i of chiVota(S.R.b)) S.R.b.v[i] = G.schedina.finta(S.R);
        chiudiVoto();
        render();
      },
    ],
  ]) {
    await p.evaluate(g => {
      ACT.go('home');
      start(g);
      render();
      __f.length = 0;
    }, g);
    await att(1500);
    await p.evaluate(via);
    await p.evaluate(() => (__f.length = 0));
    await att(6000);
    const F = await p.evaluate(() => __f);
    console.log(
      F.length
        ? `muove: ${g}, processore ${LENTO} volte più lento: codice ${med(F).toFixed(1)} ms a fotogramma, il più lento ${max(F).toFixed(0)} ms (${F.length} fotogrammi in 6 s, qui senza scheda grafica)`
        : `muove: ${g}: niente si muove`,
    );
  }
  await p.context().close();
};
// 5. la memoria dopo una serata lunga: tutti i giochi uno dopo l'altro, tre volte
const memoria = async b => {
  const p = await piena(b),
    c = await cdp(p);
  const quanto = async () => {
    for (let i = 0; i < 3; i++) await c.send('HeapProfiler.collectGarbage');
    const { metrics: M } = await c.send('Performance.getMetrics'),
      v = n => M.find(x => x.name === n).value;
    return [v('JSHeapUsedSize') / 1e6, v('Nodes'), v('JSEventListeners')];
  };
  await c.send('Performance.enable');
  const G = [];
  for (let i = 0; i < 4; i++) {
    await p.evaluate(async () => {
      for (const g of TILES.filter(k => G[k])) {
        for (let k = 0; k < 3; k++) {
          try {
            start(g);
            render();
          } catch {}
          await new Promise(r => setTimeout(r, 30));
        }
      }
      ACT.go('home');
      render();
    });
    await att(1000);
    G.push(await quanto());
  }
  console.log(
    `memoria: dopo ogni giro di tutti i giochi (tre partite l'uno): ${G.map(x => `${x[0].toFixed(1)} MB, ${x[1]} pezzi di pagina, ${x[2]} ascolti`).join(' → ')}`,
  );
  // il primo giro carica le figure; dopo non deve più crescere
  if (G[3][0] > G[1][0] * 1.25 + 2) L.note('memoria', 'cresce a ogni giro');
  await p.context().close();
};
(async () => {
  const b = await L.chromium.launch();
  for (const [n, f] of Object.entries({ apre, schermate, telefono, muove, memoria })) if (!solo || solo === n) await f(b);
  await b.close();
  console.log('ERRORI', L.err.length);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
