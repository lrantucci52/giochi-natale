// Il giro di chi non ha mai visto il sito: apre la TV, inquadra il QR, entra, e apre ogni gioco per la prima volta toccando solo quello che si vede.
// Le foto (TV e un telefono fianco a fianco) sono in out/ospite. G=tabu,uno solo questi giochi.
const L = require('./lib'),
  fs = require('fs'),
  O = __dirname + '/out/ospite',
  { NOMI, att } = L;
fs.mkdirSync(O, { recursive: true });
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false }),
    F = [],
    foto = async n => {
      await att(700);
      await p.screenshot({ path: `${O}/${n}.png` });
      for (const [i, f] of F.slice(0, 2).entries()) await f.screenshot({ path: `${O}/${n}_t${i}.png` });
    };
  await foto('00apre');
  await p.click('[data-a=aggiungi]');
  const cod = await p.evaluate(() => S.net.codice);
  for (let i = 0; i < 6; i++) F.push(await L.phone(b, cod, NOMI[i], { bot: false }));
  await foto('01inquadra');
  for (const f of F) {
    await f.fill('#nome', f.nome);
    if (f === F[0]) await foto('02nome');
    await f.click('form .btn.pri, form .btn');
  }
  await foto('03entrati');
  for (const f of F) await f.click('.edav .pri').catch(() => {});
  await foto('04faccia');
  const G = process.env.G?.split(',') || (await p.evaluate(() => TILES.filter(k => k in window.eval('G'))));
  await p.evaluate(() => {
    ACT.go('home');
    render();
  });
  await foto('05giochi');
  for (const g of G) {
    await p.evaluate(g => {
      ACT.go('home');
      apri(g);
      render();
    }, g);
    await att(1800);
    await foto(`g_${g}_1prima`);
    // si tocca il tasto grande finché il gioco non è cominciato
    for (let k = 2; k < 5; k++) {
      const c = await p.evaluate(() => {
        const e = document.querySelector('#app .btn.pri');
        e?.click();
        return !!e;
      });
      await att(2500);
      await foto(`g_${g}_${k}`);
      if (!c) break;
    }
  }
  await b.close();
  console.log('ERRORI', L.err.length);
})();
