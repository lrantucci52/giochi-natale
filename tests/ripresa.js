// La serata ripresa, da «Serata di prima» o da una copia su file: ognuno ritrova il suo posto e risponde col suo nome, il tempo va avanti.
const L = require('./lib');
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, t = 9000) =>
      p.waitForFunction(f, a, { timeout: t }).then(
        () => true,
        () => false,
      ),
    cod = await J(() => S.net.codice),
    F = [];
  for (const n of ['Ada', 'Bea']) {
    const f = await L.phone(b, cod, n, { bot: false });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    await fino(n => S.people.some(x => x.name === n), n);
    F.push(f);
  }
  await J(() => {
    S.sound = false;
    ['Ciro', 'Dora', 'Eva', 'Furio'].forEach(n => entra(n, false));
    S.people[0].pts = 7;
    start('trivia');
    if (S.R.s === 'prima') ACT.avvia();
    for (let i = 0; i < 5 && S.R.s !== 'dom'; i++) {
      render();
      document.querySelector('#app .btn.pri')?.click();
    }
    render();
  });
  T('una domanda aperta con il tempo', await fino(() => S.R.s === 'dom' && S.R.end > 0), await J(() => S.R.s));
  const risponde = async (n, come) => {
    await F[n].waitForFunction(() => m.querySelector('.quiz button, .o button'), null, { timeout: 12000 }).catch(() => {});
    await F[n].locator('.quiz button, .o button').first().click();
    T(`${come}: ${n ? 'Bea' : 'Ada'} risponde col suo nome`, await fino(i => S.people[i].id in S.R.v, n));
  };
  const cammina = async come => {
    const a = await J(() => left());
    await att(2300);
    const z = await J(() => [left(), S.R.end > 0]);
    T(`${come}: il tempo va avanti`, z[1] && z[0] < a, `${a} → ${z}`);
  };
  await risponde(0, 'prima di tutto');

  // «Ricomincia da zero» e poi «Serata di prima»: i telefoni sono ancora i loro
  await J(() => (ACT.side('impo'), (impoP = 'dati'), render()));
  await J(() => (ACT.resetV(), render()));
  T('ricomincia da zero: non c’è più nessuno', await J(() => !S.people.length && Object.values(S.phones).every(x => !x.pid)));
  T(
    'i telefoni chiedono il nome',
    await F[1].waitForSelector('#nome', { timeout: 9000 }).then(
      () => true,
      () => false,
    ),
  );
  await J(() => (ACT.prima(), ACT.prima()));
  T(
    'serata di prima: tornano tutti, con i telefoni e i punti',
    await J(
      () =>
        S.people.length === 6 && S.people[0].pts === 7 && [0, 1].every(i => S.phones[S.people[i].tel]?.pid === S.people[i].id),
    ),
  );
  await cammina('serata di prima');
  await risponde(1, 'serata di prima');

  // una copia su file: si salva con il pannello aperto, quindi con il tempo fermo
  const apri = async man => {
    await J(man => {
      start('trivia');
      if (S.R.s === 'prima') ACT.avvia();
      for (let i = 0; i < 5 && S.R.s !== 'dom'; i++) {
        render();
        document.querySelector('#app .btn.pri')?.click();
      }
      if (man) ACT.pausa();
      ACT.side('impo');
      const f = JSON.stringify(S);
      S.people[0].pts = 99;
      riprendiSerata(JSON.parse(f));
    }, man);
    await att(300);
  };
  await apri(0);
  T('copia su file: i punti sono quelli di allora', await J(() => S.people[0].pts === 7));
  await cammina('copia su file');
  await risponde(0, 'copia su file');
  await apri(1);
  const a = await J(() => left());
  await att(2300);
  T('salvata in pausa: resta in pausa', await J(a => inPausa() && left() === a, a));
  console.log(`ripresa: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('ROTTO', e);
  process.exit(1);
});
