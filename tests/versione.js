// Versione nuova del sito: si ricarica da sola appena aperta, una volta; dopo lo chiede. Senza rete non succede niente.
const L = require('./lib');
const { att } = L;
let ko = 0,
  ok = 0;
const T = (t, v) => (v ? ok++ : (ko++, console.log('!! FALLITO', t)));
(async () => {
  const b = await L.chromium.launch(),
    c = await b.newContext({ viewport: { width: 1366, height: 768 } }),
    p = await c.newPage();
  let modo = '',
    aperte = 0;
  p.on('pageerror', e => (ko++, console.log('errore', e.message)));
  await c.route(/localhost:\d+\/(index\.html)?(\?.*)?$/, async r => {
    const chiesta = r.request().resourceType() === 'fetch';
    if (!chiesta) aperte++;
    if (chiesta && modo === 'giu') return r.abort();
    const x = await r.fetch(),
      t = await x.text();
    return r.fulfill({ response: x, body: chiesta && modo === 'nuova' ? t.replace(/tv\.js\?v=\w+/, 'tv.js?v=nuova123') : t });
  });
  const apri = async m => {
    modo = m;
    aperte = 0;
    await p.goto(`${L.B}index.html?prova=${Math.random()}`);
    await att(900);
  };
  await apri('');
  T('versione uguale: niente', aperte === 1 && (await p.evaluate(() => nuovaV === false)));
  await apri('giu');
  T('senza rete: niente', aperte === 1 && (await p.evaluate(() => nuovaV === false)));
  await apri('nuova');
  T('versione nuova: si ricarica una volta sola', aperte === 2);
  await p.evaluate(() => {
    S.visto = true;
    S.view = 'home';
    render();
  });
  T('poi lo dice', await p.locator('.fascia:not(.consiglio)').isVisible());
  await p.screenshot({ path: `${__dirname}/out/versione.png` });
  modo = '';
  await p.click('.fascia:not(.consiglio) .btn');
  await att(700);
  T('Aggiorna ricarica', aperte === 3 && !(await p.locator('.fascia:not(.consiglio)').count()));
  T('la serata resta', await p.evaluate(() => S.view === 'home'));
  await b.close();
  console.log(`versione: ${ok} giuste, errori ${ko}`);
  process.exit(ko ? 1 : 0);
})();
