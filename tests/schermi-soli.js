/* La serata senza TV, gioco per gioco: G=trivia,oca N=4 SEC=25 node tests/schermi-soli.js
   Si gioca davvero da N telefoni, e a ogni passo: nessun errore; niente di segreto arriva a chi non lo deve sapere (segreti-regole.js, che
   guarda anche le cose lette dalla pagina di tutti); nessuna frase manda a guardare la TV; niente esce di lato dallo schermo.
   FALLA=1: fa scappare apposta tutta la partita verso i telefoni, per vedere che la prova se ne accorga (deve fallire).
   FOTO=cartella: una foto per ogni momento, dal telefono di chi comanda (a) e da un altro (b). PARTI=disegno: solo il disegno dal vivo. */
const L = require('./lib'),
  { att, NOMI, note } = L,
  N = +process.env.N || 4,
  SEC = +process.env.SEC || 25,
  FOTO = process.env.FOTO,
  LARGO = +process.env.LARGO || 390;
(async () => {
  const b = await L.chromium.launch(),
    F = [];
  let cod = '';
  for (const n of NOMI.slice(0, N)) {
    const c = await b.newContext({
      viewport: { width: LARGO, height: 760 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      colorScheme: process.env.LUCE ? 'light' : 'dark',
    });
    const p = await c.newPage();
    L.spia(p, n);
    p.nome = n;
    await p.addInitScript(n => {
      window.__nome = n;
      window.__stop = 1;
    }, n);
    await p.addInitScript(L.BOT);
    await p.goto(`${L.B}t.html?solo&${L.Q.slice(1)}${cod && '#' + cod}`);
    if (!cod) await p.click('text=Cominciamo');
    await p.waitForSelector('#nome');
    await p.fill('#nome', n);
    await p.click('form .btn');
    await p.click('.edav .pri');
    cod = await p.evaluate(() => codice);
    F.push(p);
  }
  const casa = F[0].frames().find(f => /index\.html\?casa/.test(f.url()));
  await att(2000);

  const disegno = async () => {
    await casa.evaluate(() => {
      ACT.play('disegna');
      render();
      ACT.prV?.();
      render();
    });
    const fino = async (f, ms = 12000) => {
      for (const t = Date.now(); Date.now() - t < ms; await att(150)) if (await f().catch(() => 0)) return true;
      return false;
    };
    let chi;
    await fino(async () => {
      await casa.evaluate(() => {
        const e = Comando.tasti(S.guide[0]).find(e => e.matches('.pri'));
        if (S.R.s === 'prima' && e) e.click();
      });
      for (const f of F) if (await f.evaluate(() => schermo?.v === 'scegli')) chi = f;
      return chi;
    });
    if (!chi) return note('FALLITO', 'nessuno sceglie che cosa disegnare');
    await chi.locator('#m .btn, #m .scelta, #m button').first().tap();
    if (!(await fino(() => chi.evaluate(() => schermo?.v === 'tela' && !!F?.tela.foglio))))
      return note('FALLITO', 'il foglio non arriva');
    const altri = F.filter(f => f !== chi),
      firma = f =>
        f.evaluate(() =>
          JSON.stringify((self.Viva?.f || Viva.f).tela.linee.map(l => l.x || [l.c, l.s, l.p.length, l.p.slice(-2)])),
        ),
      vera = () => chi.evaluate(() => JSON.stringify(F.tela.linee.map(l => l.x || [l.c, l.s, l.p.length, l.p.slice(-2)]))),
      tratto = async (x, y, n) => {
        const r = await chi.locator('canvas.foglio').boundingBox();
        await chi.mouse.move(r.x + x, r.y + y);
        await chi.mouse.down();
        for (let i = 0; i < n; i++) await chi.mouse.move(r.x + x + i * 6, r.y + y + Math.sin(i / 3) * 40);
        await chi.mouse.up();
      },
      uguali = async t => {
        const t0 = Date.now(),
          si = await fino(async () => {
            const v = await vera();
            for (const f of altri) if ((await firma(f)) !== v) return false;
            return v.length > 5;
          });
        console.log(si ? ' ok' : '!!', t, `${Date.now() - t0} ms`);
        if (!si) note('FALLITO', t);
      };
    await tratto(40, 60, 30);
    await tratto(60, 180, 20);
    await uguali('due tratti si vedono uguali su tutti gli altri telefoni');
    // un pezzo si perde per strada: chi non l'ha avuto lo richiede
    await altri[0].evaluate(() => {
      const v = Viva.arriva;
      let n = 2;
      Viva.arriva = (k, x) => (k === 'tela' && x.o.length && n-- > 0 ? 0 : v(k, x));
    });
    await tratto(30, 120, 35);
    await uguali('due messaggi persi: il disegno torna uguale');
    await altri[1].reload();
    await fino(() => altri[1].evaluate(() => !!Viva.f));
    await uguali('chi ricarica la pagina rivede il disegno intero');
    await chi.locator('[aria-label="Annulla"]').tap();
    await tratto(90, 200, 12);
    await uguali('annullare un tratto vale per tutti');
    if (FOTO)
      for (const [f, n] of [
        [chi, 'chi'],
        [altri[0], 'altro'],
      ])
        await f.screenshot({ path: `${FOTO}/disegno-${n}.png` });
  };
  if (process.env.PARTI === 'disegno') await disegno();

  await casa.evaluate(() => S.people.forEach(p => (p.beve = true)));
  await casa.evaluate(`(${require('./segreti-regole')})()`);
  for (const p of F) await p.evaluate(() => (window.__stop = 0));
  if (process.env.FALLA)
    await casa.evaluate(() => Object.values(G).forEach(g => (g.tavola = R => [['voci', [JSON.stringify(R), '']]])));
  const gia = new Set(),
    dillo = (tipo, x) => {
      const k = x.split(' (momento')[0].replace(/telefono di .*/, 'telefono');
      if (!gia.has(k)) note(tipo, x);
      gia.add(k);
    };
  for (const g of (process.env.G || '').split(',').filter(Boolean)) {
    const e0 = L.err.length,
      viste = {};
    await casa.evaluate(g => {
      shotOn = null;
      ACT.go('home');
      S.R = null;
      S.prossimo = Date.now() + 9e9;
      ACT.play(g);
      render();
    }, g);
    let ult = '',
      fermo = 0,
      k = 0,
      passi = 0;
    for (const t0 = Date.now(); Date.now() - t0 < SEC * 1000; await att(400)) {
      const x = await casa
        .evaluate(
          () =>
            S.R && {
              s: String(S.R.s) + (S.R.f ? '.' + S.R.f : '') + (S.R.b ? '+voto' : '') + (shotOn ? '+sh' : ''),
              f: Comando.firma(),
            },
        )
        .catch(() => null);
      if (!x) break;
      passi++;
      for (const y of await casa.evaluate(() => window.__segreti()).catch(e => [String(e)])) dillo('SEGRETO', y);
      for (const f of F) {
        const y = await f
          .evaluate(() => {
            const e = document.querySelector('#m'),
              t = e.innerText.match(/[^\n]*\bTV\b[^\n]*/);
            return [
              t && !/serie TV/i.test(t[0]) ? t[0] : '',
              document.documentElement.scrollWidth > innerWidth + 1 ? `${schermo.g?.[2]} ${schermo.v}` : '',
            ];
          })
          .catch(() => ['', '']);
        if (y[0]) dillo('TV', `${g} ${x.s}: ${y[0]}`);
        if (y[1]) dillo('LARGO', `${y[1]} ${x.s}`);
      }
      if (x.s !== 'prima' && !viste[x.s]) {
        viste[x.s] = 1;
        k++;
        if (FOTO)
          for (const [f, n] of [
            [F[0], 'a'],
            [F[1 + (k % 2)], 'b'],
          ])
            await f.screenshot({ path: `${FOTO}/${g}_${k}${n}.png` });
      }
      if (x.f === ult) fermo++;
      else {
        fermo = 0;
        ult = x.f;
      }
      // chi comanda va avanti con il tasto principale; se non basta, con uno qualunque
      await casa
        .evaluate(f => {
          const L = Comando.tasti(S.guide[0]).filter(e => !e.closest('#nav,#top')),
            p = L.filter(e => e.matches('.pri')),
            e = f > 5 && L.length ? L[rnd(L.length)] : p[0];
          if (e && (S.R.s === 'prima' || f > 1)) e.click();
          const c = Comando.campo();
          if (c && f > 3) c.i.value = 'prova';
        }, fermo)
        .catch(() => {});
    }
    console.log(L.err.length > e0 ? '!!' : ' ok', g, `${passi} passi:`, Object.keys(viste).join(' '));
  }
  const V = await casa.evaluate(() => Object.entries(window.__segretiVisti || {})).catch(() => []);
  if (V.length) console.log('segreti provati:', V.map(x => x.join(' ')).join(', '));
  console.log('ERRORI', L.err.length);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
