// Disegna e indovina: il tratto arriva sulla TV uguale e in fretta, con il filo diretto e senza; ricariche, annulla, cambi.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f)) return true;
        await att(100);
      }
      return false;
    };
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    if (i === 1) await f.addInitScript(() => delete window.RTCPeerConnection); // questo non ha il filo diretto
    if (i === 1) await f.reload();
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
  }
  T('tre telefoni', await fino(() => S.people.length === 3));
  await J(() => {
    apri('disegna');
    render();
  });
  await p.screenshot({ path: OUT + 'dis_prima.png' });
  await p.click('[data-a=avvia]');
  const tocca = async i => {
    // si fa disegnare proprio questa persona
    await J(i => {
      S.R.ps = [S.people[i].id];
      render();
    }, i);
    const f = F[i];
    await f.waitForSelector('.o button');
    if (!i) await f.screenshot({ path: OUT + 'dis_tel_scegli.png' });
    await f.click('.o button');
    await f.waitForSelector('.foglio');
    await att(1500);
    return f;
  };
  const linea = async (f, y, n = 40) => {
    const q = await f.locator('.foglio').boundingBox();
    await f.mouse.move(q.x + 20, q.y + y);
    await f.mouse.down();
    for (let k = 1; k <= n; k++) {
      await f.mouse.move(q.x + 20 + (k * (q.width - 40)) / n, q.y + y + 20 * Math.sin(k / 3));
      await att(12);
    }
    await f.mouse.up();
  };
  const uguali = async f => {
    const m = () => J(() => JSON.stringify(Quadro.tela.linee.slice(Quadro.tela.linee.findLastIndex(l => l.x) + 1))),
      t = () => f.evaluate(() => JSON.stringify(F.tela.linee.slice(F.tela.linee.findLastIndex(l => l.x) + 1)));
    for (let i = 0; i < 40; i++) {
      if ((await m()) === (await t())) return true;
      await att(100);
    }
    return false;
  };
  // ritardo: dal dito al foglio della TV
  const ritardo = async f => {
    const L = [];
    for (let k = 0; k < 6; k++) {
      const n = await J(() => Quadro.tela.mosse.length);
      const q = await f.locator('.foglio').boundingBox();
      const aspetta = p.waitForFunction(n => Quadro.tela.mosse.length > n, n, { polling: 'raf' });
      const t = Date.now();
      await f.mouse.click(q.x + 30 + k * 9, q.y + q.height - 20);
      await aspetta;
      L.push(Date.now() - t);
    }
    return L.sort((a, b) => a - b)[3];
  };
  for (const i of [0, 1]) {
    const f = await tocca(i),
      come = i ? 'senza filo' : 'con il filo diretto';
    T(`filo ${come}`, (await f.evaluate(() => !!F.filo?.pronto)) === !i);
    for (const c of [0, 1, 5]) {
      await f.locator('.colori button').nth(c).click();
      await linea(f, 40 + c * 25);
    }
    T(`disegno uguale ${come}`, await uguali(f));
    // sotto il dito il tratto si vede nello stesso istante, anche quando i messaggi partono più di rado
    T(
      `il tratto segue subito il dito ${come}`,
      await f.evaluate(() => {
        const e = F.e,
          r = e.getBoundingClientRect(),
          c = e.getContext('2d'),
          ev = (t, x, y) =>
            e.dispatchEvent(
              new PointerEvent(t, { pointerId: 77, clientX: r.left + x * r.width, clientY: r.top + y * r.height, bubbles: true }),
            ),
          bianco = x => c.getImageData(Math.round(x * e.width), Math.round(0.93 * e.height), 1, 1).data[1] > 250;
        e.setPointerCapture = null;
        ev('pointerdown', 0.55, 0.93);
        let ok = true;
        for (const x of [0.6, 0.65, 0.7, 0.75]) {
          const prima = bianco(x - 0.01);
          ev('pointermove', x, 0.93);
          ok &&= prima && !bianco(x - 0.01);
        }
        ev('pointerup', 0.75, 0.93);
        return ok;
      }),
    );
    T(`ritardo ${come}`, true, (await ritardo(f)) + ' ms');
    await f.click('[aria-label=Annulla]');
    T('annulla', await uguali(f));
    await f.click('[aria-label="Pulisci tutto"]');
    T('pulisci', (await uguali(f)) && (await J(() => Quadro.tela.linee.at(-1).x === 1)));
    await f.click('[aria-label=Annulla]');
    T('annulla dopo aver pulito', (await uguali(f)) && (await J(() => Quadro.tela.linee.length > 3)));
    await f.screenshot({ path: OUT + `dis_tel_${i}.png` });
    await p.screenshot({ path: OUT + `dis_tv_${i}.png` });
    // con tutte le parole, anche le più lunghe: i pulsanti non devono finire sotto lo schermo
    const tutte = await J(() => TESTI.disegna.map(x => x.t ?? x)),
      alte = await f.evaluate(tutte => {
        const b = document.querySelector('.dparola b'),
          prima = [b.textContent, b.className];
        const no = tutte.filter(t => {
          b.textContent = t;
          b.className = t.length > 16 ? 'lunga' : '';
          const cd = document.querySelector('#cd');
          return cd.scrollWidth > cd.offsetWidth + 1 || document.scrollingElement.scrollHeight > innerHeight + 1;
        });
        [b.textContent, b.className] = prima;
        return no;
      }, tutte);
    T(
      'sta in una schermata',
      tutte.length > 50 && !alte.length,
      `${alte.length} di ${tutte.length} ${alte.slice(0, 4).join(', ')}`,
    );
    await p.reload();
    await p.waitForFunction(() => S.net && Tel.su);
    T('TV ricaricata: il disegno torna', await uguali(f));
    await f.reload();
    await f.waitForSelector('.foglio');
    await linea(f, 60);
    T('telefono ricaricato: si continua', await uguali(f));
    await f.click('.btn.pri');
    await f.waitForSelector('.o.g button');
    T('tempo fermo mentre si sceglie', await J(() => !S.R.end && S.R.rest > 0));
    if (i) {
      await f.click('.o.g button:last-child');
      T('nessuno: si continua', await fino(() => S.R.s === 'disegna' && S.R.end > 0));
      await f.waitForSelector('.foglio');
      T('il foglio è ancora quello', await uguali(f));
      await f.click('.btn.pri');
      await f.waitForSelector('.o.g button');
    }
    await f.click('.o.g button');
    T(
      'punti a chi ha indovinato e a chi ha disegnato',
      await fino(() => S.R.s === 'ris' && S.R.win !== S.R.ps[0] && S.R.pt[S.R.win] > 1 && S.R.pt[S.R.ps[0]] > 0),
    );
    await p.screenshot({ path: OUT + `dis_ris_${i}.png` });
    await p.click('[data-a=disA]');
  }
  // il telefono di chi disegna sparisce: il tempo si ferma, poi si va avanti sulla TV
  await J(() => (Tel.pazienza = 2500));
  await tocca(2);
  await F[2].context().close();
  T('telefono sparito: tempo fermo', await fino(() => S.R.att === 1 && !S.R.end, 9000));
  await p.click('[data-a=daTv]');
  T('si passa a un altro', await fino(() => S.R.s === 'scegli'));
  await J(() => ACT.disX());
  await J(() => render());
  await p.screenshot({ path: OUT + 'dis_fine.png' });
  T('galleria', await J(() => document.querySelectorAll('.galleria img').length > 0));
  console.log('BENE', ok, 'MALE', L.err.length);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
