// «Mettilo sulla TV»: si vede solo dove serve, si legge dall’inizio, i tasti funzionano: node sulla-tv.js
const L = require('./lib');
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', `${n} ${x}`);
};
(async () => {
  const b = await L.chromium.launch();
  for (const [w, h] of [
    [390, 760],
    [320, 568],
    [844, 390],
  ]) {
    const p = await L.tv(b, { vp: { width: w, height: h } }),
      m = `${w}×${h}: `;
    await p.evaluate(() => {
      navigator.share = x => ((window.mandato = x.url), Promise.resolve());
    });
    await p.click('.consiglio [data-a=sullaTv]');
    await att(300);
    T(m + 'si apre dall’inizio', await p.evaluate(() => $('#regole').open && $('#regole').scrollTop === 0));
    T(m + 'niente esce di lato', await p.evaluate(() => $('#regole').scrollWidth <= $('#regole').clientWidth));
    await p.click('#regole [data-a=mandaLink]');
    T(m + 'manda l’indirizzo corto', (await p.evaluate(() => window.mandato)) === 'https://giocate.pages.dev');
    await p.click('#regole .pri');
    T(m + '«Ho capito» chiude', await p.evaluate(() => !$('#regole').open));
    await p.click('.consiglio [data-a=consiglio]');
    await att(200);
    T(m + '«Resto qui» non torna più', (await p.locator('.consiglio:visible').count()) === 0);
    T(m + 'si gioca da qui come prima', await p.locator('[data-a=aggiungi]').isVisible());
    await p.context().close();
  }
  const p = await L.tv(b);
  T('sulla TV vera non compare', (await p.locator('[data-a=sullaTv]:visible').count()) === 0);
  console.log(`sulla TV: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
