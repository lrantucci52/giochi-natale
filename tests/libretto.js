// Il libretto delle regole sul telefono: primo tocco, ritorno al gioco, e la frase che si stava scrivendo resta lì: node libretto.js
const L = require('./lib');
const { note } = L;
let ok = 0;
const T = (n, c) => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    F = await Promise.all(['Ada', 'Bea', 'Ciro'].map(n => L.phone(b, cod, n, { bot: false })));
  for (const f of F) {
    await f.waitForSelector('#nome');
    await f.fill('#nome', f.nome);
    await f.click('form .btn');
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
  }
  await p.waitForFunction(() => S.people.filter(x => x.tel).length === 3);
  for (const [g, campo] of [
    ['completa', 'textarea, input[type=text]'],
    ['bomba', null],
    ['uno', null],
  ]) {
    await p.evaluate(g => {
      ACT.go('home');
      ACT.play(g);
      partenza(g);
      render();
    }, g);
    if (g === 'completa') await p.click('#app .pri');
    const t = F[1];
    await t.waitForSelector('header .libro');
    if (campo) {
      await t.waitForSelector(campo);
      await t.fill(campo, 'La mia frase a metà');
    }
    await t.click('header .libro');
    await t.waitForFunction(() => document.querySelector('main').innerText.length > 300, null, { timeout: 6000 }).catch(() => {});
    T(`${g}: il regolamento si legge`, await t.evaluate(() => document.querySelector('main').innerText.length > 300));
    await t.click('header .libro');
    await L.att(300);
    T(`${g}: si torna al gioco`, await t.evaluate(() => !document.querySelector('header .libro[aria-pressed=true]')));
    if (campo) T('la frase a metà è ancora lì', (await t.inputValue(campo)) === 'La mia frase a metà');
  }
  console.log(`libretto: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
