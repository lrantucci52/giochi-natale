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
    await f.waitForSelector('.edav .pri');
    await f.click('.edav .pri');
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
      render();
    },
    ['.facce', '.facce'],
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
    ['.facce', '.disegno'],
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
    ['.mare', '.disegno'],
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
    ['.tabq button', '.tabq.guarda'],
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
    ['.disegno', '.ok'],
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
    ['.grande', '.disegno'],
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
  await f(
    '16taboo',
    () => {
      makeTeams(2);
      P('p1').team = 't0';
      P('p2').team = 't1';
      start('tabu');
      Object.assign(S.R, { team: 't0', ps: ['p1'] });
      render();
    },
    ['.parola,h1', 'h1'],
  );
  await f(
    '17taboocarta',
    () => {
      S.R.s = 2;
      clock(60);
      render();
    },
    ['.vietate', '.vietate'],
  );
  await f(
    '17mimi',
    () => {
      stop();
      start('mimi');
      Object.assign(S.R, { team: 't0', ps: ['p1'] });
      render();
    },
    ['.btn.pri', 'h1'],
  );
  await f(
    '17mimiparola',
    () => {
      S.R.i = TESTI.mimi.reduce((a, x, i) => (x.t.length > TESTI.mimi[a].t.length ? i : a), 0);
      S.R.s = 2;
      clock(60);
      render();
    },
    ['.parola', '.parola'],
  );
  await f(
    '18conoscidom',
    () => {
      stop();
      S.vostre.conosci = 1;
      start('conosci');
      S.R.ps = ['p1'];
      S.R.autore = 'p2';
      render();
    },
    ['.parola,h1', '#txt'],
  );
  await f(
    '19conoscipremia',
    () => {
      S.R.gr = ['Una pizza intera, da sola, davanti al frigo', 'Niente, dorme', 'Chiama l’ex e se ne pente'].map((t, i) => ({
        t,
        ids: [here()[i + 1].id],
      }));
      S.R.s = 3;
      S.R.sel = [1];
      render();
    },
    ['.o button', 'h1'],
  );
  await f(
    '20oca',
    () => {
      S.vostre = {};
      S.teams = [];
      S.oca.p = 'uno';
      S.people.slice(6).forEach(p => (p.off = true));
      start('oca');
      ocaTocca(S.R, 'p1');
      render();
    },
    ['.btn.pri', 'h1'],
  );
  await f(
    '21ocacasella',
    () => {
      ocaDi(S.R, 'p1').pos = 7;
      S.R.tab[6] = TESTI.oca.findIndex(x => x.alt && x.t.length > 90);
      S.R.s = 'casella';
      render();
    },
    ['.btn.pri', 'h1'],
  );
  await f(
    '22ocascegli',
    () => {
      ocaDi(S.R, 'p1').pos = 0;
      ocaTocca(S.R, 'p2');
      ocaDi(S.R, 'p2').pos = 7;
      S.R.tab[6] = TESTI.oca.findIndex(x => x.chi === 'altro');
      S.R.s = 'casella';
      render();
    },
    ['h1', '.o button'],
  );
  await f(
    '23capitani',
    () => {
      S.people.forEach(p => (p.off = false));
      makeTeams(2);
      P('p1').team = P('p2').team = 't0';
      T('t0').cap = 'p2';
      S.capi = 1;
      start('nomi');
      S.R.cat = S.nom.c.slice(0, 6);
      nomVia(S.R);
      nomScrive(S.R);
      render();
    },
    ['h1', '#nm0'],
  );
  await f(
    '24salta',
    () => {
      S.capi = 0;
      apri('vero');
      S.R.chi = 1;
      ACT.saltaG('p2');
      render();
    },
    ['h1', 'h1'],
  );
  await p.evaluate(() => ACT.go('home'));
  for (const [i, t] of F.entries()) {
    await t.click('#h button');
    await t.click('text=Cambia immagine');
    await t.waitForSelector('.edav');
    await t.screenshot({ path: `${O}/25avatar${i}.png` });
    await t.locator('.edav .voci button').last().click();
    await t.screenshot({ path: `${O}/26avatar${i}.png` });
  }
  console.log('telefono: errori', L.err.length);
  await b.close();
})();
