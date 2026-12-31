// Dati della serata: classifica a squadre, impostazioni, ricomincia da zero, serata di prima, copia su file, copia di scorta.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs');
let ok = 0,
  no = 0;
const T = (t, x) => {
  x ? ok++ : no++;
  console.log(x ? '  ok ' : '  NO ', t);
};
(async () => {
  const b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true }),
    p = await c.newPage(),
    J = f => p.evaluate(f);
  p.on('pageerror', e => T('errore ' + e, false));
  const PORTA = +process.env.PORTA || 8123,
    U = `http://localhost:${PORTA}/?server=ws://localhost:${PORTA + 1}`;
  await p.goto(U);
  await p.waitForFunction(() => S.net);
  await J(() => {
    for (const n of ['Ada', 'Bea', 'Ciro', 'Dino', 'Eva']) entra(n, false);
    ACT.aggiungi();
    makeTeams(2);
    S.people.forEach((x, i) => (x.team = S.teams[i < 3 ? 0 : 1].id));
    award(
      [
        ['t0', 2],
        [S.people[3].id, 5],
      ],
      'Prova',
    );
    S.view = 'score';
    render();
  });
  T('punti di squadra a ognuno', await J(() => S.people.map(x => x.pts).join() === '2,2,2,5,0'));
  T('classifica squadre: somma', await J(() => puntiS('t0') === 6 && puntiS('t1') === 5));
  T('a testa se in numero diverso', /3 persone, 2 a testa/.test(await p.innerText('#app')));
  await J(() => (ACT.scelto(S.people[3].id), ACT.move('t0'), render()));
  T('chi cambia squadra porta i suoi punti', await J(() => puntiS('t0') === 11 && puntiS('t1') === 0));
  await p.screenshot({ path: 'tests/out/serata_classifica.png' });
  await p.locator('[data-a=undo]').first().click();
  T('annulla', await J(() => S.people.every(x => !x.pts)));
  await J(() => (award([['t0', 2]], 'Prova'), render()));
  await p.click('[data-a=impo]');
  await p.waitForTimeout(400);
  await p.screenshot({ path: 'tests/out/serata_impo.png' });
  await p.click('#side [data-a=tema][data-v=light]');
  T('aspetto', await J(() => document.documentElement.dataset.theme === 'light'));
  await p.waitForTimeout(200);
  await p.screenshot({ path: 'tests/out/serata_impo_chiaro.png' });
  await p.click('[data-a=impoP][data-v=altro]');
  await p.click('[data-a=impoP][data-v=dati]');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=copiaS]')]);
  await d.saveAs('tests/out/copia.json');
  await p.click('[data-a=reset]');
  await p.screenshot({ path: 'tests/out/serata_reset.png' });
  await p.click('#regole .btn:not(.pri)');
  T('annulla non tocca niente', await J(() => S.people.length === 5 && side === 'impo'));
  await p.click('[data-a=reset]');
  const cod = await J(() => S.net.codice);
  await p.click('[data-a=resetV]');
  await p.waitForTimeout(300);
  T('ricomincia: vuoto', await J(() => !S.people.length && !S.teams.length && !S.log.length && S.view === 'entra' && !side));
  T('ricomincia: stesso codice e aspetto', (await J(() => S.net.codice)) === cod && (await J(() => S.tema)) === 'light');
  await p.reload();
  await p.waitForFunction(() => S.net);
  T('vuoto anche dopo aver ricaricato', await J(() => !S.people.length));
  await p.click('[data-a=impo]').catch(() => {});
  await p.click('[data-a=impoP][data-v=altro]');
  await p.click('[data-a=impoP][data-v=dati]');
  await p.click('#side [data-a=prima]');
  await p.click('#side [data-a=prima]');
  await p.waitForTimeout(300);
  T('serata di prima ripresa', await J(() => S.people.length === 5 && puntiS('t0') === 8));
  await J(() => ACT.resetV());
  await J(() => (ACT.impo(), ACT.impoP('dati'), render()));
  const [f] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=copiaA]')]);
  await f.setFiles('tests/out/copia.json');
  await p.waitForFunction(() => S.people.length === 5);
  T('copia da file', await J(() => S.people.some(x => x.name === 'Ada')));
  fs.writeFileSync('tests/out/no.json', '{"people":3}');
  await J(() => (ACT.impo(), ACT.impoP('dati'), render()));
  const [g] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=copiaA]')]);
  await g.setFiles('tests/out/no.json');
  await p.waitForTimeout(300);
  T('file sbagliato rifiutato', (await J(() => S.people.length === 5)) && /non è una copia/.test(await p.innerText('#msg')));
  await J(() => {
    scorta = 0;
    save();
    fermo = true;
    localStorage.setItem('giochi-natale-tv', '{rotto');
  });
  await p.reload();
  await p.waitForFunction(() => S.net);
  T('salvataggio rovinato: si usa la scorta', await J(() => S.people.length === 5));
  // un telefono collegato, dopo il reset, chiede di nuovo il nome senza inquadrare niente
  const t = await (await b.newContext({ viewport: { width: 390, height: 780 } })).newPage();
  t.on('pageerror', e => T('errore telefono ' + e, false));
  await t.goto(`http://localhost:${PORTA}/t.html?server=ws://localhost:${PORTA + 1}#` + (await J(() => S.net.codice)));
  await t.waitForFunction(() => visto);
  await t.fill('#nome', 'Zoe');
  await t.click('form .pri');
  await p.waitForFunction(() => S.people.some(x => x.name === 'Zoe'));
  await J(() => (ACT.resetV(), render()));
  await t.waitForFunction(() => /Come ti chiami/.test(document.querySelector('#m').innerText));
  T('dopo il reset il telefono chiede il nome', true);
  await t.fill('#nome', 'Zoe');
  await t.click('form .pri');
  await p.waitForFunction(() => S.people.length === 1 && S.people[0].name === 'Zoe');
  T('e rientra', true);
  console.log(`BENE ${ok} MALE ${no}`);
  await b.close();
  process.exit(no ? 1 : 0);
})();
