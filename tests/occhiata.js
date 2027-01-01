// «Dai un’occhiata» (occhiata.html): la TV e il telefono accanto, con i giocatori finti. G=gioco,gioco SECONDI=40 FOTO=1 LOG=1
const L = require('./lib'),
  fs = require('fs');
const { err, note, att } = L;
const GIOCHI = (process.env.G || '').split(',').filter(Boolean),
  SEC = +process.env.SECONDI || 45,
  LENTO = +process.env.LENTO || 11, // mezzi secondi tutto fermo prima di premere sulla TV
  OUT = process.env.OUT || __dirname + '/out/occhiata';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await L.chromium.launch(),
    [w, h] = (process.env.VP || '1366x768').split('x').map(Number),
    c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900 });
  await c.route('https://i.imgflip.com/**', r =>
    r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#58a"/></svg>' }),
  );
  // VELOCE=6: gli orologi della TV e del telefono corrono, per arrivare in fondo alle partite
  if (+process.env.VELOCE)
    await c.addInitScript(k => {
      if (self === top) return;
      const t0 = Date.now(),
        p0 = performance.now(),
        ora = Date.now.bind(Date),
        perf = performance.now.bind(performance),
        [st, si] = [setTimeout, setInterval];
      Date.now = () => t0 + (ora() - t0) * k;
      performance.now = () => p0 + (perf() - p0) * k;
      self.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / k, ...a);
      self.setInterval = (f, ms, ...a) => si(f, Math.max(8, (ms || 0) / k), ...a);
    }, +process.env.VELOCE);
  if (process.env.VECCHIA) await L.vecchia(c);
  const p = await c.newPage();
  L.spia(p, 'OCCHIATA');
  if (process.env.BOT !== '0') await p.addInitScript('if(self!==top&&/t\\.html/.test(location.pathname)){window.__nome="Marco";' + L.BOT + '}');
  await p.goto(L.B + 'occhiata.html');
  const fr = n => p.frames().find(f => f.url().includes(n));
  for (let i = 0; i < 50 && !(fr('index.html') && fr('t.html')); i++) await att(100);
  const tv = fr('index.html'),
    tel = fr('t.html');
  await tv.waitForFunction(() => typeof Finti !== 'undefined' && S.people[0]?.tel, null, { timeout: 15000 });
  await tel.waitForFunction(() => schermo?.me, null, { timeout: 15000 });
  await att(600);
  await p.screenshot({ path: `${OUT}/inizio_${w}.png` });
  // quando il tempo finisce si segna che cosa aveva davanti chi prova: se poteva ancora toccare qualcosa, il tempo doveva aspettarlo
  await tv.evaluate(() => {
    window.__finti = [];
    window.__scaduti = new Set();
    setInterval(() => {
      const R = S.view === 'game' && S.R;
      if (!R || !R.end || R.end - Date.now() > 300 || occhioFermo() || OCCHIO_CORRE.includes(R.g)) return;
      const s = Tel.schermo(occhioIo().tel);
      if (s.v !== 'attesa' && !s.lib && !s.my) __scaduti.add([R.s, R.p, s.v, Object.keys(s).join(' ')].join('|'));
    }, 100);
  });
  for (const g of GIOCHI) {
    await tv.evaluate(g => { __finti.length = 0; __scaduti.clear(); ACT.go('home'); apri(g); render(); }, g);
    await att(700);
    await tv.evaluate(() => { const b = document.querySelector('#app [data-a=avvia]'); b.click(); });
    if (process.env.PRIMA) await tv.evaluate(x => { (0, eval)(x); render(); }, process.env.PRIMA);
    const da = Date.now(), mosse = [];
    let prima = '', fermo = 0, passi = 0, foto = 0;
    let id = await tv.evaluate(() => S.R?.id);
    const stati = new Set();
    while (Date.now() - da < SEC * 1000) {
      await att(500);
      const s = await tv.evaluate(() => {
        const R = S.R;
        if (S.view !== 'game') return null;
        const f = [R.id, R.s, R.q, R.t, R.mosse, R.b?.k, R.b && Object.keys(R.b.v).length, R.p, R.k, R.pag, __finti.length, app.innerText.length].join('|');
        return { f, id: R.id, s: R.s, tocca: occhioTocca(), v: Tel.schermo(occhioIo().tel).v, k: Tel.schermo(occhioIo().tel).k, fine: R.end ? Math.round((R.end - Date.now()) / 1000) : 0 };
      });
      if (s && s.id > id && stati.has('prima')) { id = s.id; stati.delete('prima'); } // fatte le squadre la partita prende un altro numero
      if (!s || s.id > id) { mosse.push('FINITA in ' + Math.round((Date.now() - da) / 1000) + ' s'); break; }
      stati.add(s.s);
      if (s.f !== prima) { prima = s.f; fermo = 0; if (process.env.FOTO && foto < +process.env.FOTO) await p.screenshot({ path: `${OUT}/${g}_${++foto}.png` }); continue; }
      if (++fermo < LENTO) continue;
      // tutto fermo: chi prova va avanti con il tasto della TV
      const fatto = await tv.evaluate(() => {
        const no = ['go', 'side', 'impo', 'regole', 'pausa', 'qui', 'guarda', 'corr', 'caso', 'undo', 'ritocca', 'full', 'altroA', 'bombaX', 'altreS', 'info', 'reg'];
        const B = [...document.querySelectorAll('#app [data-a]:not([disabled]),#shot [data-a]')].filter(e => !no.includes(e.dataset.a) && e.offsetParent);
        const pri = B.filter(e => e.matches('.pri')), L = pri.length ? pri : B, e = L[Math.floor(Math.random() * L.length)];
        if (e) e.click();
        return e ? e.dataset.a + '|' + (e.dataset.v || '').slice(0, 12) : '';
      });
      if (fatto) { passi++; mosse.push(`TV ${s.s} ${fatto}`); fermo = 0; }
      else if (fermo === LENTO + 3) {
        // non c’è niente sulla TV: tocca a chi prova, sul suo telefono
        const io = await tv.evaluate(() => {
          const p = occhioIo(), s = Tel.schermo(p.tel), b = tastiDi(s)[0];
          if (!b) return Finti.muovi(p, s) === true ? 'mossa' : '';
          Tel.fai(p.tel, S.phones[p.tel], { t: 'act', k: s.k, a: b[0], v: b[1] });
          aggiorna();
          return b[0];
        });
        if (io) mosse.push(`TEL ${s.s} ${io}`);
      } else if (fermo > LENTO + 20) { mosse.push(`FERMO in ${s.s} ${s.v} ${s.k} tocca ${s.tocca} tempo ${s.fine}`); break; }
    }
    const R = await tv.evaluate(() => ({ sc: [...__scaduti], f: __finti, s: S.R?.s, vista: S.view, L: S.log.length }));
    const conta = {};
    for (const x of R.f) { const k = x.slice(1, 5).join(' '); conta[k] = (conta[k] || 0) + 1; }
    console.log(`== ${g} ${R.vista} ${R.s} log ${R.L}\n   finti: ${Object.entries(conta).map(([k, n]) => `${k} ×${n}`).join(', ')}\n   stati: ${[...stati].join(' ')}\n   io: ${[...new Set(mosse)].join(', ')}`);
    if (R.sc.length) console.log('   tempo finito con: ' + R.sc.join('\n      '));
    await p.screenshot({ path: `${OUT}/${g}_fine.png` });
  }
  await b.close();
  console.log(err.length ? `${err.length} errori` : 'nessun errore');
  process.exit(err.length ? 1 : 0);
})();
