// La ruota (persone, sì o no, scelte con probabilità) e Prova a non ridere con i telefoni: node ruota.js
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + x);
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, {}),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = async (f, ms = 8000, a) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    },
    gira = async () => {
      await p.click('[data-a=gira][data-v=""]');
      return fino(() => S.gir.e && !giro, 9000);
    },
    // la voce annunciata è proprio quella sotto la freccia
    giusta = () =>
      J(() => {
        const a = ((-S.gir.a % 360) + 360) % 360;
        return giraSpicchi(giraLista()).find(s => a <= s.a).t === S.gir.e.t;
      });
  /* ruota */
  await J(() => {
    S.visto = true;
    S.view = 'ruota';
    render();
  });
  T('senza persone parte da Sì o no', await p.locator('.disco path').count());
  await p.click('[data-a=girM][data-v=p]');
  T('persone: senza giocatori lo dice e non gira', await p.locator('.disco:disabled').count());
  await J(
    N => {
      N.forEach(n => entra(n, false));
      render();
    },
    NOMI.slice(0, 5),
  );
  await p.locator('[data-a=girV]').first().click();
  T('chi è fuori non sta sulla ruota', await J(() => giraLista().length === 4 && !giraLista().some(x => x.id === S.gir.via[0])));
  /* ordine e probabilità delle persone */
  const ordine = () =>
    J(() =>
      giraLista()
        .map(x => x.id)
        .join(),
    );
  const era = await ordine();
  await p.click('[data-a=girO]');
  T(
    '«Mescola» cambia l’ordine e tiene tutti',
    (await ordine()) !== era && (await ordine()).split(',').sort().join() === era.split(',').sort().join(),
  );
  await p.click('[data-a=girP]');
  const due = await J(() => giraLista()[1].id);
  await p.click(`[data-a=girC][data-v="${due}"]`);
  await p.click(`[data-a=girQ][data-v="p|${due}|1"]`);
  T('una persona passa dal 25 al 30%', await J(i => Math.round(giraLista().find(x => x.id === i).q * 100) === 30, due));
  T(
    'le percentuali delle persone fanno 100',
    (await p.locator('.chip b').allInnerTexts()).reduce((a, x) => a + parseFloat(x), 0) === 100,
  );
  await p.click('[data-a=girP]');
  await p.click('[data-a=girO]');
  T('mescolando la probabilità resta sua', await J(i => Math.round(giraLista().find(x => x.id === i).q * 100) === 30, due));
  T(
    'le probabilità sono vere',
    await J(i => {
      const L = giraLista();
      let n = 0;
      for (let k = 0; k < 4000; k++) {
        let x = Math.random();
        n += L[L.findIndex(v => (x -= v.q) < 0)]?.id === i;
      }
      return n > 1040 && n < 1360;
    }, due),
  );
  await p.click('[data-a=girU]');
  T('«Tutte uguali» le rimette pari', await J(() => giraLista().every(x => x.q === 0.25)));
  await p.click('.disco');
  await att(1200);
  // mentre gira arriva una persona dal telefono: la ruota non cambia sotto gli occhi
  const prima = await J(() => $('#disco').innerHTML);
  await J(() => {
    entra('Ultimo', false);
    aggiorna();
  });
  await att(300);
  T('mentre gira non cambia niente', (await J(() => $('#disco').innerHTML)) === prima);
  T('si ferma e annuncia', await fino(() => S.gir.e && !giro, 9000));
  await p.click('[data-a=girF]');
  T('«Senza…» lo toglie e gira di nuovo', await J(() => S.gir.via.length === 2 && !!giro));
  await fino(() => S.gir.e && !giro, 9000);
  T('annuncia chi sta sotto la freccia', await giusta());
  await p.click('.disco');
  await att(500);
  await p.click('#nav [data-v=home]');
  await att(400);
  T('se si esce a metà si ferma tutto', await J(() => !giro && S.view === 'home'));
  await J(() => {
    S.view = 'ruota';
    render();
  });
  await p.click('[data-a=girM][data-v=s]');
  for (let i = 0; i < 5; i++) await p.click('[data-a=girQ][data-v="s|0|1"]');
  T('Sì al 75%', (await p.locator('.pc').allInnerTexts()).join() === '75%,25%');
  for (let i = 0; i < 4; i++) await p.click('[data-a=girQ][data-v="s|0|1"]');
  T('al massimo 95%', await p.locator('[data-v="s|0|1"]:disabled').count());
  T('gira e annuncia', (await gira()) && (await giusta()));
  await p.click('[data-a=girM][data-v=c]');
  T('senza scelte scritte non gira', await p.locator('.disco:disabled').count());
  await p.click('#gir0');
  for (const x of ['Pizza', '<b>Sushi</b>', 'Kebab', 'Quello che avanza da ieri']) {
    await p.keyboard.type(x);
    await p.keyboard.press('Enter');
    await att(120);
  }
  T('invio passa alla scelta dopo e ne aggiunge una', await J(() => S.gir.c.length === 5 && giraPiene('c').length === 4));
  T('quello che si scrive resta testo', !(await p.locator('.girella input ~ b b, .girella text b').count()));
  await p.click('[data-a=girQ][data-v="c|1|1"]');
  const pc = (await p.locator('.pc').allInnerTexts()).map(parseFloat);
  T('le percentuali fanno 100', pc.reduce((a, x) => a + x, 0) === 100 && pc[1] === 30, pc.join());
  await p.click('[data-a=girX][data-v="0"]');
  T('togliere una scelta', await J(() => giraPiene('c').length === 3));
  T('gira anche con le scelte', (await gira()) && (await giusta()));
  await p.screenshot({ path: OUT + 'ruota.png' });
  await p.reload();
  T('scelte e probabilità restano dopo aver riaperto', await fino(() => giraPiene('c').length === 3 && S.gir.e));

  /* Prova a non ridere */
  const F = {};
  for (const n of ['Tizio', 'Caio']) {
    const f = await L.phone(b, cod, n, { bot: false, vp: n === 'Caio' ? { width: 320, height: 568 } : undefined });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F[n] = f;
  }
  await fino(() => S.people.some(x => x.name === 'Caio'));
  await J(() => {
    S.svago.ridere = false;
    apri('ridere');
    render();
  });
  await p.click('[data-a=avvia]');
  await J(() => {
    S.R.ps = ['Tizio', 'Caio'].map(n => S.people.find(x => x.name === n).id);
    render();
  });
  const pti = () => J(() => ['Tizio', 'Caio'].map(n => S.people.find(x => x.name === n).pts).join());
  await L.premi(p, 'timer');
  await F.Caio.waitForSelector('.parola');
  T('l’idea arriva sul telefono di chi fa ridere', (await F.Caio.locator('.parola').innerText()) === (await J(() => tx(S.R).t)));
  await fino(() => 0, 400);
  T('chi resiste legge solo di resistere', /Non ridere/.test(await F.Tizio.locator('body').innerText()));
  const i0 = await J(() => S.R.i);
  await F.Caio.click('[data-a=hint], button:has-text("Un’altra")');
  T('dal telefono si cambia idea', await fino(x => S.R.i !== x, 5000, i0));
  await F.Caio.screenshot({ path: OUT + 'ridere_tel.png' });
  await p.screenshot({ path: OUT + 'ridere_tv.png' });
  await L.premi(p, 'riso');
  T('ha riso: un punto a chi fa ridere, con un tocco solo', (await pti()) === '0,1', await pti());
  await p.screenshot({ path: OUT + 'ridere_fine.png' });
  await p.click('[data-a=rivincita]');
  T(
    'al contrario: gli stessi due a parti scambiate',
    await J(() => S.R.s === 0 && name(S.R.ps[0]) === 'Caio' && name(S.R.ps[1]) === 'Tizio'),
  );
  await L.premi(p, 'timer');
  await J(() => (S.R.end = Date.now() + 700));
  T('tempo finito: un punto a chi ha resistito', (await fino(() => S.R.s === 2, 4000)) && (await pti()) === '0,2', await pti());
  await p.click('[data-a=next]');
  T('avanti: si ricomincia con altri due', await J(() => S.R.s === 0 && S.R.ps.length === 2));
  console.log(`ruota: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.message);
  process.exit(1);
});
