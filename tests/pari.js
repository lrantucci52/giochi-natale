// La parità (js/tv/pari.js): ci si mette d'accordo o si tira a sorte, con persone e risposte, chi se ne va, pagina ricaricata. Uso: node tests/pari.js
const L = require('./lib');
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else L.note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: true }),
    J = (f, a) => p.evaluate(f, a);
  const pronta = () =>
    J(() => {
      ACT.provaPari = L => (window.esce = L);
      window.esce = null;
      G.sfide.view = R => (R.pari ? pariView(R) : '');
      window.apre = x => {
        window.esce = null;
        start('sfide');
        pariApri(S.R, { poi: 'provaPari', chi: 'Chi va fuori?', esito: { uno: 'Fuori', piu: 'Fuori' }, ...x });
        render();
      };
    });
  await J(() => {
    for (const n of ['Ada', 'Bea', 'Ciro', 'Dino', 'Elio']) entra(n, false);
    S.view = 'home';
    render();
  });
  await pronta();
  const id = await J(() => S.people.map(x => x.id)),
    esce = () => J(() => window.esce && [...window.esce]);

  await J(L => apre({ fra: L }), id.slice(0, 2));
  T(
    'prima ci si mette d’accordo',
    /Pari: Ada e Bea/.test(await p.innerText('#app')) && !(await p.locator('[data-a=pariOk]').count()),
  );
  await p.screenshot({ path: __dirname + '/out/pari.png' });
  await p.click('[data-a=pariS] >> nth=0');
  await p.click('[data-a=pariS] >> nth=1');
  T('si tocca un nome solo: vale l’ultimo', (await p.innerText('[data-a=pariOk]')) === 'Fuori Bea');
  await p.click('[data-a=pariOk]');
  T('d’accordo: esce lui', (await esce())?.join() === id[1]);

  await J(L => apre({ fra: L }), id.slice(0, 2));
  await p.click('[data-a=pariM]');
  await p.clock.runFor(3400);
  await p.screenshot({ path: __dirname + '/out/pari-moneta.png' });
  T('la moneta gira prima di dirlo al gioco', !(await esce()) && (await p.locator('.moneta').count()) === 1);
  await J(() => (stop(), render()));
  await p.clock.runFor(9000);
  T('in pausa non scade niente', !(await esce()));
  await J(() => (play(), render()));
  await p.clock.runFor(5000);
  T('poi esce uno dei due', id.slice(0, 2).includes((await esce())?.[0]) && (await esce()).length === 1);

  await J(L => apre({ fra: L, posti: 2 }), id.slice(0, 4));
  await p.click('[data-a=pariS] >> nth=0');
  T('due posti: servono due nomi', !(await p.locator('[data-a=pariOk]').count()));
  await p.click('[data-a=pariS] >> nth=2');
  T('e poi si conferma', (await p.innerText('[data-a=pariOk]')) === 'Fuori Ada e Ciro');
  await p.click('[data-a=pariM]');
  await p.clock.runFor(3400);
  await p.screenshot({ path: __dirname + '/out/pari-sorteggio.png' });
  await p.clock.runFor(3000);
  T('sorteggio: due nomi diversi tra i quattro', new Set(await esce()).size === 2);

  await J(() => apre({ fra: ['si', 'no'], nomi: { si: 'Vale', no: 'Non vale' }, chi: 'La parola vale?', esito: null }));
  T('anche tra due risposte', /Pari: Vale e Non vale/.test(await p.innerText('#app')));
  await p.click('[data-a=pariS] >> nth=1');
  T('la risposta si conferma con il suo nome', (await p.innerText('[data-a=pariOk]')) === 'Non vale');
  await p.click('[data-a=pariM]');
  await p.clock.runFor(3400);
  await p.screenshot({ path: __dirname + '/out/pari-risposte.png' });
  await p.clock.runFor(3000);
  T('e la moneta sceglie una risposta', ['si', 'no'].includes((await esce())?.[0]));

  // la sorte è uguale per tutti
  const volte = await J(
    L => {
      const c = {};
      for (let i = 0; i < 3000; i++) {
        start('sfide');
        pariApri(S.R, { fra: L, poi: 'provaPari' });
        ACT.pariM();
        c[S.R.pari.presi[0]] = (c[S.R.pari.presi[0]] || 0) + 1;
      }
      return L.map(i => c[i]);
    },
    id.slice(0, 3),
  );
  T(
    'stessa probabilità per tutti',
    volte.every(x => Math.abs(x - 1000) < 130),
    volte,
  );

  // uno dei pari se ne va
  const via = await J(
    L => {
      const r = [];
      apre({ fra: L });
      pariUscito(S.R, i => i === L[0]);
      r.push(S.R.s, S.R.pari.fra.length);
      ACT.pariM();
      pariUscito(S.R, i => i === L[1]);
      r.push(window.esce?.join());
      apre({ fra: L });
      ACT.pariM();
      pariUscito(S.R, i => i === L[0]);
      r.push(S.R.pari.presi, S.R.end);
      return r;
    },
    id.slice(0, 3),
  );
  T(
    'chi se ne va: restano gli altri, e l’ultimo vince da solo',
    JSON.stringify(via) === JSON.stringify(['pari', 2, id[2], null, 0]),
    via,
  );

  // perPosti
  const posti = await J(() => [
    perPosti(['a', 'b', 'c'], { a: 3, b: 1 }, 1),
    perPosti(['a', 'b', 'c'], { a: 2, b: 2 }, 1),
    perPosti(['a', 'b', 'c', 'd'], { a: 3, b: 2, c: 2 }, 2),
    perPosti(['a', 'b', 'c'], { a: 2, b: 2 }, 2),
    perPosti(['a', 'b', 'c'], {}, 1),
    perPosti(['a', 'b', 'c', 'd'], { a: 1 }, 2),
  ]);
  T(
    'chi passa e chi è pari',
    JSON.stringify(posti.map(x => [x.presi.join(''), x.pari.join(''), x.posti])) ===
      '[["a","",0],["","ab",1],["a","bc",1],["ab","",0],["","abc",1],["a","bcd",1]]',
    posti,
  );

  // pagina ricaricata con la moneta in aria
  await J(L => apre({ fra: L }), id.slice(0, 2));
  await p.click('[data-a=pariM]');
  await p.clock.runFor(1000);
  const presi = await J(() => S.R.pari.presi.join());
  await p.reload();
  await p.waitForTimeout(500);
  await J(() => ((ACT.provaPari = L => (window.esce = L)), (G.sfide.view = R => (R.pari ? pariView(R) : '')), render()));
  T('ricaricata: stessa parità, stesso esito', (await J(() => S.R?.pari?.presi.join())) === presi);
  await p.clock.runFor(6000);
  T('e arriva in fondo', (await esce())?.join() === presi);

  await b.close();
  console.log(ok, 'giuste,', L.err.length, 'errori');
  process.exit(L.err.length ? 1 : 0);
})();
