// Riconosci la fake news: dopo la risposta la cosa principale è andare avanti. «Avanti» sta sempre nello schermo della TV, in tutti e due i modi,
// con i telefoni, senza e misto, anche dove il browser non conosce :has(); l'articolo è un di più, sulla TV e sul telefono.
const L = require('./lib'),
  fs = require('fs');
const { note, NOMI, att } = L,
  OUT = __dirname + '/out/fake';
fs.mkdirSync(OUT, { recursive: true });
let fatte = 0;
const T = (che, ok, x = '') => (ok ? fatte++ : note('FAKE', `${che} ${typeof x === 'string' ? x : JSON.stringify(x)}`));
// la partita con i testi più lunghi, già svelata
const svela = ([modo, chi, n, NOMI]) => {
  S.sound = false;
  Tel.pazienza = 1e12;
  if (n) {
    NOMI.slice(0, n).forEach(x => entra(x, false));
    if (chi !== 'senza')
      here().forEach((q, i) => {
        if (chi === 'misto' && i % 2) return;
        q.tel = 'FINTO' + i;
        S.phones[q.tel] = { pid: q.id, q: 0 };
      });
  }
  S.fak.m = modo;
  start('fake');
  const R = S.R,
    lungo = i => TESTI.fake[i].t.length + (TESTI.fake[i].x || '').length,
    di = v =>
      numeri(TESTI.fake)
        .filter(i => TESTI.fake[i].v === v && TESTI.fake[i].u)
        .sort((a, b) => lungo(b) - lungo(a));
  R.L[0] = modo === 3 ? [di(0)[0], di(1)[0], di(1)[1]] : [di(1)[0]];
  fakAvanti(R);
  here().forEach((q, i) => q.tel && i % 5 && (R.v[q.id] = 0));
  fakSvela(R);
  render();
};
(async () => {
  const b = await L.chromium.launch(),
    casi = [];
  for (const vp of [
    [1920, 1080],
    [1366, 768],
    [1280, 620],
  ])
    for (const modo of [1, 3])
      for (const chi of ['tel', 'senza', 'misto']) for (const n of [6, 30]) casi.push([vp, modo, chi, n]);
  const uno = async ([[width, height], modo, chi, n]) => {
    const p = await L.tv(b, { calm: 1, clock: false, vp: { width, height } }),
      nome = `${width}x${height} ${modo === 3 ? 'trova la falsa' : 'vera o fake'} ${chi} ${n}`;
    await p.evaluate(svela, [modo, chi, n, NOMI]);
    const vedi = () =>
      p.evaluate(() => {
        const r = document.querySelector('[data-a=fakA]').getBoundingClientRect();
        // in vista, e senza coprire i nomi da segnare
        return [
          r.top > 0 && r.bottom <= innerHeight,
          document.querySelectorAll('.qr').length,
          app.querySelectorAll('.btn.pri').length,
          [...app.querySelectorAll('.chip')].every(c => c.getBoundingClientRect().bottom <= r.top + 2),
        ];
      });
    const x = await vedi();
    T(`${nome}: «Avanti» in vista, nessun QR code`, x.join() === 'true,0,1,true', x);
    // come su una TV vecchia: le regole con :has() non ci sono
    await p.evaluate(() => {
      for (const s of document.styleSheets)
        for (let i = s.cssRules.length; i--;) if (/:has\(/.test(s.cssRules[i].selectorText || '')) s.deleteRule(i);
    });
    const v = await vedi();
    T(`${nome}: in vista anche senza :has()`, v[0], v);
    await p.screenshot({ path: `${OUT}/${nome.replace(/ /g, '_')}.png` });
    await p.evaluate(() => (ACT.altroA(''), render(), document.querySelector('[data-a=fakQ]').click()));
    await att(120);
    const q = await vedi();
    T(`${nome}: il QR code si apre da «⋯»`, q[0] && q[1] === modo, q);
    await p.context().close();
  };
  while (casi.length) await Promise.all(casi.splice(0, 4).map(uno));
  // sul telefono il link è una riga piccola, non un pulsante
  for (const vp of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    const p = await L.tv(b, { clock: false }),
      f = await L.phone(b, await p.evaluate(() => S.net.codice), NOMI[0], { bot: false, vp });
    await f.waitForSelector('#nome');
    await f.fill('#nome', NOMI[0]);
    await f.click('form .btn.pri');
    await f.click('text=Va bene così');
    await p.waitForFunction(() => S.people.some(x => x.tel));
    for (const modo of [1, 3]) {
      await p.evaluate(n => n.forEach(x => S.people.some(q => q.name === x) || entra(x, false)), NOMI.slice(1, 4));
      await p.evaluate(svela, [modo, 'gia', 0, NOMI]);
      await f.waitForFunction(m => schermo?.v === 'quiz' && schermo.giu != null && schermo.o.length === (m === 3 ? 3 : 2), modo);
      await att(300);
      const x = await f.evaluate(() => [
        document.querySelectorAll('main a.fonte[href^="https://"]').length,
        document.querySelectorAll('main a.btn').length,
      ]);
      T(`telefono ${vp.width}: link piccoli`, x.join() === `${modo},0`, x);
      await f.screenshot({ path: `${OUT}/tel_${vp.width}_${modo}.png`, fullPage: true });
    }
    await p.context().close();
    await f.context().close();
  }
  await b.close();
  console.log(L.err.length ? `!! ${L.err.length} errori` : `Fake news: tutto a posto, ${fatte} controlli`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  process.exit(1);
});
