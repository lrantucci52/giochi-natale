// La scelta della prima pagina: dal telefono «Solo con i telefoni» o «Con la TV», dalla TV «Senza TV». Tutte le strade portano a una serata: node sulla-tv.js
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
    T(
      m + 'il titolo ci sta tutto',
      await p.evaluate(() =>
        [...$('.benvenuto .insegna').children].every(e => e.getBoundingClientRect().right <= innerWidth - 8),
      ),
    );
    T(m + 'due scelte, tutte e due in vista', (await p.locator('.modo:visible').count()) === 2);
    await p.click('.modo[data-a=sullaTv]');
    await att(300);
    T(m + 'si apre dall’inizio', await p.evaluate(() => $('#regole').open && $('#regole').scrollTop === 0));
    T(m + 'niente esce di lato', await p.evaluate(() => $('#regole').scrollWidth <= $('#regole').clientWidth));
    await p.click('#regole [data-a=mandaLink]');
    T(m + 'manda l’indirizzo corto', (await p.evaluate(() => window.mandato)) === 'https://giocate.pages.dev');
    await p.click('#regole .pri:not([data-a])');
    T(m + '«Ho capito» chiude', await p.evaluate(() => !$('#regole').open));
    await p.click('.modo[data-a=sullaTv]');
    await p.click('#regole [data-a=consiglio]');
    await att(200);
    T(m + 'questo schermo fa da TV: appare il codice', await p.locator('[data-a=aggiungi]').isVisible());
    await p.click('[data-a=riscegli]');
    T(m + 'e si torna alla scelta', (await p.locator('.modo:visible').count()) === 2);
    await p.context().close();
  }
  const p = await L.tv(b);
  T(
    'sulla TV vera c’è subito il codice, non la scelta',
    !(await p.locator('.modo').count()) && (await p.locator('.oro .qr').isVisible()),
  );
  await p.click('[data-a=senzaTv]');
  T('«Senza TV» spiega con un codice da inquadrare', await p.locator('#regole .qr svg').isVisible());
  const url = await p.evaluate(() => new URL(soloUrl(true), location.href).href);
  // dal codice: il telefono comincia da solo, e basta il nome
  const nuovo = async (u, vp = { width: 390, height: 760 }) => {
      const c = await b.newContext({ viewport: vp, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }),
        f = await c.newPage();
      L.spia(f, 'TEL');
      await f.goto(u);
      return f;
    },
    entra = async (f, n) => {
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
    };
  const A = await nuovo(url);
  await A.waitForSelector('#nome');
  T('inquadrato il codice si scrive solo il nome', !/via/.test(A.url()) && /solo/.test(A.url()));
  await entra(A, 'Ada');
  T('e appare il codice per gli altri', await A.waitForSelector('.qrtel svg').then(Boolean));
  const cod = await A.evaluate(() => codice);
  // dalla prima pagina del telefono, con un tocco
  const B = await nuovo(L.B + 'index.html' + L.Q);
  await B.click('.modo.oro');
  await B.waitForSelector('#nome');
  T('«Solo con i telefoni»: un tocco e si scrive il nome', (await B.evaluate(() => codice.length === 8 && SOLO)) === true);
  await B.goto(L.B + 'index.html' + L.Q);
  T('chi torna alla prima pagina ritrova la sua serata', /Torna alla serata/.test(await B.locator('.modo.oro').innerText()));
  // chi ha solo il codice scritto non deve sapere se è con la TV o senza
  const C = await nuovo(L.B + 'index.html' + L.Q);
  await C.click('text=Ho un codice');
  await C.fill('#cod', cod);
  await C.click('form .btn');
  await C.waitForURL(/solo/);
  await C.waitForSelector('#nome');
  await entra(C, 'Bo');
  await att(1500);
  T(
    'con il codice scritto a mano si entra',
    await A.frames()
      .find(f => /casa/.test(f.url()))
      .evaluate(() => S.people.map(x => x.name).join() === 'Ada,Bo'),
  );
  console.log(`sulla TV: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
