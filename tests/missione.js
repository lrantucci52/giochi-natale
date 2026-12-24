// Sfida segreta: arriva a uno solo, la TV non dice niente, detta, scoperta, beccato, rifiutata, scaduta, ricariche.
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
    fino = async (f, ms = 6000, a) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    };
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro', 'Dino'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    await f.waitForSelector('#h button');
    await f.waitForTimeout(200);
    const fatto = f.locator('.btn.pri', { hasText: /Fatto|Va bene|Sono pronto|Ok/ });
    if (await fatto.count()) await fatto.first().click();
    F.push(f);
  }
  T('quattro telefoni', await fino(() => S.people.length === 4));
  await p.screenshot({ path: OUT + 'mis_ingresso.png' });
  T('di partenza è spenta', await J(() => !S.mis.on));
  await p.click('[data-a=misO]');
  T('si accende dalla prima pagina', await J(() => S.mis.on));
  await p.click('[data-a=go][data-v=home]');
  const parti = async () => {
    await J(() => {
      S.mis.poi = Date.now() - 1;
      misGuarda();
    });
    await fino(() => S.mis.cur);
    const k = await J(() => S.people.findIndex(p => p.id === S.mis.cur.id));
    await F[k].waitForSelector('#mis.su');
    return k;
  };
  const tocca = (f, t) => f.locator('#mis .btn', { hasText: t }).click();
  let k = await parti();
  await att(400);
  T(
    'arriva a un telefono solo',
    (await Promise.all(F.map(f => f.locator('#mis:not([hidden])').count()))).filter(Boolean).length === 1,
  );
  const parola = await J(() => misTesto().t);
  T('la parola non si vede subito', !(await F[k].locator('#mis').innerText()).includes(parola));
  T('la TV non dice niente', !/sfida segreta/i.test(await p.locator('body').innerText()));
  await F[k].screenshot({ path: OUT + 'mis_tel1.png' });
  await tocca(F[k], 'Fammela vedere');
  T('ora si vede', (await F[k].locator('#mis').innerText()).includes(parola), parola);
  await F[k].screenshot({ path: OUT + 'mis_tel2.png' });
  await tocca(F[k], 'Cambia parola');
  T('cambia', await fino(w => misTesto().t !== w, 4000, parola));
  await att(500);
  T('una volta sola', !(await F[k].locator('#mis .btn', { hasText: 'Cambia parola' }).count()));
  await tocca(F[k], 'Accetto');
  T('accettata', await fino(() => S.mis.cur.s === 'corso'));
  await F[k].waitForSelector('#mis.giu');
  await F[k].screenshot({ path: OUT + 'mis_tel3.png' });
  await F[k].reload();
  await F[k].waitForSelector('#mis:not([hidden])');
  await p.reload();
  await fino(() => Tel.su);
  T('dopo la ricarica la missione c’è ancora', await J(() => S.mis.cur?.s === 'corso'));
  await att(1500);
  if (await F[k].locator('#mis.giu button').count()) await F[k].click('#mis.giu button');
  const vedi = F[k].locator('#mis .btn', { hasText: 'Fammela vedere' });
  if (await vedi.count()) await vedi.click();
  await F[k].screenshot({ path: OUT + 'mis_tel4.png' });
  // si gioca: la TV aspetta la fine del turno
  await J(() => {
    apri('vero');
    render();
  });
  await p.click('[data-a=avvia]');
  await tocca(F[k], 'L’ho detta');
  T('la TV sa che è stata detta', await fino(() => S.mis.cur.s === 'detta'));
  await att(3500);
  T('ma non interrompe il turno', await J(() => !shotOn));
  await J(() => {
    ACT.go('home');
    render();
  });
  T('fuori dal gioco lo annuncia', await fino(() => shotOn?.mis));
  await p.locator('#shot', { hasText: 'Nessuna idea' }).waitFor(); // la pagina si ridisegna un attimo dopo
  const testo = await p.locator('#shot').innerText();
  T('senza dire la parola', !testo.includes(await J(() => misTesto().t)) && testo.includes('Nessuna idea'));
  await p.screenshot({ path: OUT + 'mis_tv1.png' });
  await p.click('#shot [data-a=misG][data-v=""]');
  await att(300);
  await p.screenshot({ path: OUT + 'mis_tv2.png' });
  await p.click('#shot [data-a=misS]');
  T('un punto a chi ce l’ha fatta', await J(k => S.people[k].pts === 1 && !S.mis.cur && !shotOn, k));
  // seconda: beccato
  const prima = k;
  k = await parti();
  T('non due volte di fila alla stessa persona', k !== prima);
  await tocca(F[k], 'Fammela vedere');
  await tocca(F[k], 'Accetto');
  await F[k].waitForSelector('#mis.giu button');
  await F[k].click('#mis.giu button');
  await tocca(F[k], 'Mi hanno beccato');
  await F[k].screenshot({ path: OUT + 'mis_tel5.png' });
  T('si sceglie tra gli altri', (await F[k].locator('#mis .o button').count()) === 3);
  const chi = await F[k].locator('#mis .o button').first().innerText();
  await F[k].locator('#mis .o button').first().click();
  T(
    'la TV racconta chi l’ha beccato',
    await fino(n => shotOn?.mis && document.querySelector('#shot').innerText.includes(`${n} ha beccato`), 6000, chi),
  );
  await p.screenshot({ path: OUT + 'mis_tv3.png' });
  const pr = await J(n => S.people.find(p => p.name === n).pts, chi);
  await p.click('#shot [data-a=misB]');
  T('il punto va a chi l’ha beccato', (await J(n => S.people.find(p => p.name === n).pts, chi)) === pr + 1);
  // terza: rifiutata; quarta: scaduta; quinta: scoperta dal gruppo
  k = await parti();
  await tocca(F[k], 'Fammela vedere');
  await tocca(F[k], 'Stavolta no');
  T('rifiutata senza conseguenze', await fino(() => !S.mis.cur));
  k = await parti();
  await tocca(F[k], 'Fammela vedere');
  await tocca(F[k], 'Accetto');
  await fino(() => S.mis.cur?.s === 'corso');
  await J(() => {
    S.mis.cur.fino = Date.now() - 1;
    misGuarda();
  });
  await F[k].locator('#mis', { hasText: 'Tempo scaduto' }).waitFor();
  T('scaduta: lo sa solo lui', !(await J(() => shotOn)));
  await tocca(F[k], 'Va bene');
  T('e si chiude', await fino(() => !S.mis.cur));
  k = await parti();
  T('dopo cinque è toccata a tutti', await J(() => S.people.every(p => S.mis.conta[p.id])));
  await tocca(F[k], 'Fammela vedere');
  await tocca(F[k], 'Accetto');
  await F[k].waitForSelector('#mis.giu button');
  await F[k].click('#mis.giu button');
  await tocca(F[k], 'L’ho detta');
  await fino(() => shotOn?.mis);
  const id = await J(() => S.mis.cur.id),
    pt = await J(() => S.people.map(p => p.pts).join());
  await p.click(`#shot [data-a=misG][data-v="${id}"]`);
  await p.click('#shot [data-a=misX]');
  T('scoperto dal gruppo: niente punto', pt === (await J(() => S.people.map(p => p.pts).join())));
  // lo shottino: solo a chi beve, si segna o si rifiuta, e la TV non lo dice mai
  await J(() => {
    S.mis.cur = null;
    S.people.forEach(p => (p.beve = true));
    window.caso = Math.random;
    Math.random = () => 0.1;
  });
  k = await parti();
  T('può essere lo shottino', await J(() => S.mis.cur.sh === 1));
  T('prima di guardare non si sa quale sia', !/shottino/i.test(await F[k].locator('#mis').innerText()));
  await tocca(F[k], 'Fammela vedere');
  await F[k].screenshot({ path: OUT + 'mis_shot.png' });
  await tocca(F[k], 'Bevuto');
  T('bevuto: si conta, senza punti e senza dirlo', await fino(k => !S.mis.cur && S.people[k].shots === 1 && !shotOn, 6000, k));
  k = await parti();
  await tocca(F[k], 'Stavolta no');
  T('si rifiuta anche senza guardare', await fino(() => !S.mis.cur));
  await J(() => S.people.forEach(p => (p.beve = false)));
  k = await parti();
  T('a chi non beve mai lo shottino', await J(() => !S.mis.cur.sh));
  await tocca(F[k], 'Stavolta no');
  await J(() => (Math.random = window.caso));
  await fino(() => !S.mis.cur);
  // chi non le vuole lo dice dal suo telefono, e non ne riceve più
  await F[0].click('#h button');
  await F[0].locator('.sw[aria-label="Sfida segreta"]').click();
  T('una persona sola può spegnerle', await fino(() => S.people[0].nomis === 1));
  T('e resta fuori', await J(() => !misPronti().some(p => p.id === S.people[0].id) && misPronti().length === 3));
  // un telefono che non ha la missione non può fingere
  T(
    'gli altri non possono rispondere',
    await J(() => {
      S.mis.poi = 1;
      misGuarda();
      const c = S.mis.cur,
        altro = S.people.find(p => p.id !== c.id);
      misVoto(altro.id, `${c.n}.offerta.0`, 'si');
      return c.s === 'offerta';
    }),
  );
  await b.close();
  console.log(`missione: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
