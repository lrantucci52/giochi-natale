// foto delle schermate del telefono, una per tipo, a due misure e con i due temi: node telefono.js
const L = require('./lib'),
  fs = require('fs');
const { NOMI, att } = L,
  O = __dirname + '/out/telefono';
fs.mkdirSync(O, { recursive: true });
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice);
  const F = [
    await L.phone(b, cod, 'Marco', { bot: false }),
    await L.phone(b, cod, 'Giulia', { bot: false, light: true, vp: { width: 320, height: 568 } }),
  ];
  await F[0].waitForSelector('#nome');
  await F[0].screenshot({ path: O + '/00ingresso0.png' });
  for (const f of F) {
    await f.fill('#nome', f.nome);
    await f.click('form .btn');
    await f.waitForSelector('.coppia .pri');
    await f.click('.coppia .pri');
  }
  await p.evaluate(
    n => {
      n.forEach(x => entra(x, false));
      give(['p1'], 3);
      render();
    },
    NOMI.slice(2, 12),
  );
  const f = async (n, fn, sel) => {
    await p.evaluate(fn);
    for (const [i, t] of F.entries()) {
      if (sel?.[i]) await t.waitForSelector(sel[i], { timeout: 5000 }).catch(() => L.note('TEL', `${n}${i}: manca ${sel[i]}`));
      else await att(350);
      const o = await t.evaluate(
        () =>
          (document.scrollingElement.scrollWidth > innerWidth ? 'largo ' : '') +
          (/undefined|NaN|null|\[object/.exec(document.body.innerText) || ''),
      );
      if (o) L.note('TEL', `${n}${i}: ${o}`);
      await t.screenshot({ path: `${O}/${n}${i}.png` });
    }
  };
  await f('01home', () => {
    S.view = 'home';
    S.R = null;
    render();
  });
  await f(
    '02vero',
    () => {
      start('vero');
      S.R.ps = ['p1'];
      S.R.i = 3;
      render();
    },
    ['.o.x'],
  );
  await f(
    '03chiset',
    () => {
      start('chi');
      S.R.modo = 'pers';
      S.R.sel = ['p1', 'p2'];
      render();
    },
    ['#txt', '#txt'],
  );
  await f(
    '04chisegreti',
    () => {
      ACT.chiG();
      S.R.sq = ['p1', 'p2'];
      ACT.chiS();
      render();
    },
    ['.fitte', '.fitte'],
  );
  await f(
    '05chichiede',
    () => {
      ACT.chiVia();
      ACT.chiH();
      render();
    },
    ['.parola', '.parola'],
  );
  await f(
    '06chiabbassa',
    () => {
      S.R.via.p1 = [1, 4, 7];
      ACT.chiR(1);
      render();
    },
    ['.fitte', '.icona'],
  );
  await f(
    '07navi',
    () => {
      start('navale');
      const R = S.R;
      Object.assign(R, { modo: 'pers', sel: ['p1', 'p2'], fmt: 1 });
      ACT.navM();
      R.sq = ['p1', 'p2'];
      render();
    },
    ['.mare', '.mare'],
  );
  await f(
    '08mira',
    () => {
      S.R.tiri.p2 = [3, 9, 20, 21, 30, 44];
      ACT.navV();
      render();
    },
    ['.mare', '.icona'],
  );
  await f(
    '09saptab',
    () => {
      start('sapientoni');
      const R = S.R;
      Object.assign(R, { modo: 'pers', sel: ['p1', 'p2'], cat: [4, 7, 9, 11, 15, 22], pres: null });
      ACT.sapV();
      R.sq = ['p1', 'p2'];
      R.pres = null;
      R.tab[0].f = [0, 2];
      R.dop = '';
      render();
    },
    ['.riga', '.icona'],
  );
  await f(
    '10prenota',
    () => {
      const R = S.R;
      R.sel = R.sq = ['p1', 'p3'];
      R.pt.p3 = 0;
      R.pres = 'p2';
      ACT.sapQ('1.3');
      render();
    },
    ['.grande', '.parola'],
  );
  await f(
    '11giudica',
    () => {
      ACT.sapPr('p1');
      render();
    },
    ['.icona', '.ok'],
  );
  await f(
    '12tombola',
    () => {
      start('tombola');
      S.R.q = 2;
      ACT.tomVia();
      for (let i = 0; i < 40; i++) S.R.u.push(S.R.sacco.pop());
      render();
    },
    ['.cartella', '.cartella'],
  );
  await f(
    '13bomba',
    () => {
      start('bomba');
      S.R.modo = 'tel';
      S.R.s = 1;
      S.R.sq = ['p1', 'p2'];
      S.R.ha = 'p1';
      S.R.mosse = 1;
      render();
    },
    ['.grande', '.icona'],
  );
  await f(
    '14botto',
    () => {
      G.bomba.end(S.R);
      render();
    },
    ['.boom', '.parola'],
  );
  await f(
    '15lupus',
    () => {
      start('completa');
      ACT.voti();
      render();
    },
    ['#txt', '#txt'],
  );
  console.log('telefono: errori', L.err.length);
  await b.close();
})();
