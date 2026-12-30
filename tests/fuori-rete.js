// La TV resta senza rete: lo dice in ogni pagina, e se i collegamenti non si aprono più mentre il sito c'è, si ricarica allo stesso punto.
const L = require('./lib'),
  { att, NOMI, note } = L,
  OUT = __dirname + '/out/';
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
const fino = (pag, f, a, ms = 9000) =>
  pag.waitForFunction(f, a, { timeout: ms, polling: 50 }).then(
    () => true,
    () => false,
  );
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false, ua: 'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/94.0 Safari/537.36' }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of NOMI.slice(0, 3)) {
    const f = await L.phone(b, cod, n, { bot: false });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  await fino(p, () => S.people.length === 3);
  await J(() => (award([[S.people[1].id, 4]], 'Prova'), start('trivia'), S.R.s === 'prima' && ACT.avvia(), render()));
  T('il video che tiene accesa la TV', await fino(p, () => document.querySelectorAll('video.veglia').length === 1));
  const q = await J(() => [S.R.g, S.R.id, S.R.q, S.R.i]);
  // i collegamenti si chiudono e non si riaprono più, come nei browser che restano bloccati
  await J(() => ((FuoriRete.DOPO = 1500), Tel.r.chiudi()));
  await att(600);
  T('una caduta breve non si racconta', !(await J(() => document.querySelector('.assenti')?.innerText.includes('Wi-Fi'))));
  T('dopo un po’ la TV lo dice', await fino(p, () => /internet/.test(document.querySelector('.assenti')?.innerText)));
  T('e il tempo della domanda si ferma', await fino(p, () => !S.R.end && S.R.att === 1));
  await p.screenshot({ path: OUT + 'fuori_rete.png' });
  await p.click('[data-a=daTv]');
  T('ma si può andare avanti sulla TV', await fino(p, () => S.R.end > Date.now()));
  // con la fascia in cima i giochi alti come lo schermo si stringono; senza telefoni la fascia non serve a nessuno
  for (const g of ['ruotone', 'roulette', 'sicbo', 'slot']) {
    const [alta, si, no] = await J(g => {
      start(g);
      for (const x of S.people) x.senza = true;
      render({ a: 'play' });
      const f = () => /Wi-Fi/.test(document.querySelector('.assenti')?.innerText),
        L = S.people.map(x => x.tel),
        r = [document.scrollingElement.scrollHeight - innerHeight, f()];
      for (const x of S.people) x.tel = null;
      render();
      r.push(f());
      S.people.forEach((x, i) => (x.tel = L[i]));
      render();
      return r;
    }, g);
    T(`${g}: la fascia non allunga la pagina`, si && alta < 3, alta);
    T(`${g}: senza telefoni la fascia non c’è`, !no);
  }
  await J(() => ((side = false), ACT.go('home'), render()));
  T('anche nella pagina dei giochi', await fino(p, () => /Wi-Fi/.test(document.querySelector('.assenti')?.innerText)));
  await p.screenshot({ path: OUT + 'fuori_rete2.png' });
  await J(q => ((S.view = 'score'), render()), q);
  T('e nelle altre', await fino(p, () => /Wi-Fi/.test(document.querySelector('.assenti')?.innerText)));
  const nata = await J(() => performance.timeOrigin);
  // la TV è stata in attesa per minuti, senza rete: al risveglio aspetta, non si ricarica nello stesso istante
  await J(() => (Tel.da = FuoriRete.battito = Date.now() - 300000));
  await att(6500);
  T('al risveglio non si ricarica subito', (await J(() => performance.timeOrigin)) === nata);
  await J(() => (FuoriRete.BLOCCO = 1000));
  T(
    'poi si ricarica da sola',
    await fino(p, t => performance.timeOrigin !== t && typeof S !== 'undefined' && S.net && Tel.su > 0, nata, 15000),
  );
  T('stesso codice, persone e punti', await J(c => S.net.codice === c && S.people.length === 3 && S.people[1].pts === 4, cod));
  for (const [i, f] of F.entries())
    T(`telefono ${i + 1} di nuovo collegato`, await fino(f, () => schermo?.me && Date.now() - visto < 3000));
  T('e si torna a usarli', await J(() => S.people.every(x => !x.senza)));
  T('scritto nel registro', await J(() => Registro.tutto().some(x => /ricaricata da sola/.test(x[1]))));
  // la seconda volta si aspetta di più
  const nata2 = await J(() => performance.timeOrigin);
  await J(() => ((FuoriRete.BLOCCO = 6000), Tel.r.chiudi()));
  await att(9000);
  T('la seconda volta non insiste subito', (await J(() => performance.timeOrigin)) === nata2);
  await b.close();
  console.log(`fuori-rete: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
