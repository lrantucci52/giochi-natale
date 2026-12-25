// Schermo intero: quando parte da solo, che cosa succede quando si esce, come ci si torna: node intero.js
const L = require('./lib');
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { vp: { width: 1366, height: 768 }, intero: 1 }),
    J = (f, a) => p.evaluate(f, a),
    pieno = () => J(() => !!document.fullscreenElement),
    tasto = p.locator('#top [data-a=full]'),
    // comincia un gioco dalla pagina prima, con un clic vero
    avvia = async g => {
      await J(g => {
        ACT.go('home');
        ACT.play(g);
        render();
      }, g);
      await p.click('[data-a=avvia]');
      await att(500);
    };
  await J(() => {
    for (const n of ['Uno', 'Due', 'Tre', 'Quattro']) entra(n, false);
    S.view = 'home';
    render();
  });
  T('finché non è a schermo intero c’è il tasto in alto', (await tasto.count()) === 1);
  await avvia('bomba');
  T('avviando un gioco ci va da solo', await pieno());
  T('e il tasto sparisce', (await tasto.count()) === 0);
  await J(() => document.exitFullscreen());
  await att(400);
  T('se si esce il tasto torna, e il gioco è ancora lì', (await tasto.count()) === 1 && (await J(() => S.R?.g === 'bomba')));
  await avvia('cinque');
  T('chi è uscito non ci viene riportato', !(await pieno()));
  await tasto.click();
  await att(400);
  T('con un tocco ci si torna', await pieno());
  await avvia('bomba');
  T('e ci si resta tra un gioco e l’altro', await pieno());
  await J(() => {
    ACT.impo('');
    render();
  });
  await p.click('#side [data-a=full]');
  await att(400);
  T('si esce anche dalle impostazioni', !(await pieno()));
  await p.reload();
  await att(600);
  T(
    'dopo aver ricaricato il gioco è ancora lì, con il tasto',
    (await tasto.count()) === 1 && (await J(() => S.R?.g === 'bomba')),
  );
  await J(() => {
    ACT.go('home');
    S.people = [];
    ACT.go('home');
    render();
  });
  T('un telefono non lo fa partire: serve un tocco sul computer', await J(() => (Schermo.daSolo(), !document.fullscreenElement)));
  const t = await L.tv(b, { vp: { width: 390, height: 800 }, intero: 1 });
  T('su uno schermo piccolo il tasto non c’è', (await t.locator('#top [data-a=full]').count()) === 0);
  console.log(`schermo intero: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
