// Che meme!: foto a caso e scelta da uno, battute anonime, voto mai alla propria, podio in tanti, solo la prima in pochi, foto vostre, foto rotte.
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
    p = await L.tv(b, { calm: 1 }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, ms = 8000, a) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    },
    testo = () => p.locator('#app').innerText();
  const F = [];
  for (const [i, n] of NOMI.slice(0, 7).entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i === 1 ? { width: 320, height: 568 } : undefined });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.coppia .pri');
    F.push(f);
  }
  await fino(() => S.people.length === 7);
  await J(() => {
    entra('Zoe', false);
    apri('meme');
    render();
  });
  await p.screenshot({ path: OUT + 'mem_prima.png' });
  // una foto vostra, caricata dal computer
  const [scelta] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a=fotoA]')]);
  await scelta.setFiles([
    { name: 'a.png', mimeType: 'image/png', buffer: await p.screenshot() },
    { name: 'rotta.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('non sono una foto') },
  ]);
  T('foto vostra aggiunta, quella rotta no', await fino(() => Object.keys(Foto.mie).length === 1));
  await p.reload();
  T('la foto vostra resta dopo aver riaperto la pagina', await fino(() => Object.keys(Foto.mie).length === 1));
  const batt = i => `Battuta numero ${i} di prova <i>${i}</i>`;
  const scrivono = async (quanti = 7) => {
    for (const [i, f] of F.slice(0, quanti).entries()) {
      await f.waitForSelector('#txt');
      await f.fill('#txt', batt(i));
      await f.click('form .btn');
    }
  };
  /* foto a caso */
  await J(() => {
    S.mem.f = 2;
    // esce spesso, non sempre: si riprova finché tocca a lei
    for (let i = 0; i < 40 && typeof S.R?.foto !== 'string'; i++) {
      S.used.meme = [];
      start('meme');
    }
    render();
  });
  T('esce spesso la foto vostra', await J(() => typeof S.R.foto === 'string'));
  await F[0].waitForSelector('.fotina img');
  T('anche sul telefono, piccola', (await F[0].getAttribute('.fotina img', 'src')).startsWith('data:image/jpeg'));
  await p.click('[data-a=memN]');
  T('si cambia foto finché nessuno ha scritto', await J(() => typeof S.R.foto === 'number'));
  await F[0].waitForFunction(() => document.querySelector('.fotina img')?.src.includes('imgflip'));
  await att(300);
  await p.screenshot({ path: OUT + 'mem_scrive.png' });
  await F[0].screenshot({ path: OUT + 'mem_tel1.png' });
  await F[1].screenshot({ path: OUT + 'mem_tel1p.png' });
  await scrivono();
  T('i testi non sono ancora sulla TV', !(await testo()).includes('Battuta numero'));
  // chi non ha il telefono scrive sulla TV
  await p.click('.voce');
  await p.fill('#manI', 'La battuta di chi non c’è, un po’ più lunga delle altre per vedere come sta');
  await p.click('#manF .btn');
  T('tutte lette dopo l’ultima', await fino(() => S.R.s === 'leggi'));
  T('se ne leggono 8', await J(() => S.R.let.length === 8));
  await att(400);
  T(
    'senza il nome di chi l’ha scritta',
    await J(() => !document.querySelector('#app .meme').innerText.includes(name(S.R.let[0]))),
  );
  T('niente codice dentro', await J(() => !document.querySelector('.meme figcaption i')));
  await p.screenshot({ path: OUT + 'mem_leggi.png' });
  for (let i = 0; i < 8; i++) await p.click('[data-a=memP]');
  T('si vota', await J(() => S.R.s === 'voto'));
  await F[0].waitForSelector('.o button');
  T(
    'la propria non c’è',
    (await F[0].locator('.o button').count()) === 7 && !(await F[0].locator('.o').innerText()).includes(batt(0)),
  );
  await F[0].screenshot({ path: OUT + 'mem_tel2.png' });
  await p.screenshot({ path: OUT + 'mem_voto.png' });
  // 4 voti a Zoe, 2 alla battuta 0, 1 alla 1, 1 alla 2
  const vota = async (i, t) => F[i].locator('.o button', { hasText: t }).click();
  for (const i of [1, 2, 3]) await vota(i, 'La battuta di chi non c’è');
  await vota(0, 'La battuta di chi non c’è');
  await vota(4, batt(0));
  await vota(5, batt(0));
  await vota(6, batt(1));
  await J(b => {
    votato(
      S.people[7].id,
      S.R.let.findIndex(i => S.R.gio[i] === b),
    );
    render({});
  }, batt(2));
  T('risultati', await fino(() => S.R.s === 'ris'));
  T(
    'podio 3, 2, 1 e pari merito uguale',
    await J(() => S.people.map(p => S.R.pod[p.id] || 0).join() === '2,1,1,0,0,0,0,3'),
    await J(() => JSON.stringify([S.R.pod, S.R.ct])),
  );
  await att(300);
  await p.screenshot({ path: OUT + 'mem_ris.png' });
  T('adesso i nomi ci sono', /Zoe/.test(await testo()));
  /* in pochi conta solo la prima */
  await p.click('[data-a=memA]');
  await scrivono(3);
  await J(() => {
    chiudiVoto();
    render();
  });
  T('in pochi', await J(() => S.R.s === 'leggi' && S.R.let.length === 3));
  await J(() => {
    S.R.s = 'voto';
    S.R.ct = Object.fromEntries(S.R.let.map((i, k) => [i, 3 - k]));
    memFine(S.R);
    render();
  });
  T('solo la prima prende punti', await J(() => Object.values(S.R.pod).join() === '3'));
  await p.click('[data-a=memA]');
  T('fine partita', await J(() => S.R.s === 'fine' && S.R.storia.length === 2));
  await p.click('[data-a=memR]');
  await att(300);
  await p.screenshot({ path: OUT + 'mem_riep.png' });
  /* la sceglie una persona */
  await J(() => {
    S.mem.s = 'uno';
    start('meme');
    render();
  });
  const chi = await J(() => S.people.findIndex(p => p.id === S.R.chi));
  T('sceglie chi ha il telefono', chi < 7);
  await F[chi].waitForSelector('.provini');
  T('sei foto', (await F[chi].locator('.provini button').count()) === 6);
  await att(300);
  await p.screenshot({ path: OUT + 'mem_sceglie.png' });
  await F[chi].screenshot({ path: OUT + 'mem_tel3.png' });
  const prima = await J(() => S.R.scelte.join());
  await F[chi].locator('.btn', { hasText: 'Altre sei' }).click();
  T('altre sei, una volta', await fino(x => S.R.scelte.join() !== x && S.R.cambiate, 5000, prima));
  await F[chi].waitForFunction(() => ![...document.querySelectorAll('.btn')].some(b => b.textContent === 'Altre sei'));
  await F[chi].locator('.provini button').nth(3).click();
  await F[chi].click('.btn.sotto');
  T('la foto scelta va sulla TV', await fino(() => S.R.s === 'scrive' && S.R.foto === S.R.scelte[3]));
  /* una foto che non si carica */
  await p.waitForSelector('.meme img');
  const rotta = await J(() => {
    const k = S.R.foto;
    document.querySelector('.meme img').dispatchEvent(new Event('error'));
    return [k, S.R.foto, S.R.s];
  });
  T('foto rotta: se ne prende un’altra da sola', rotta[0] !== rotta[1] && rotta[2] === 'scrive', rotta.join());
  /* svago: togliere le foto vostre */
  await J(() => {
    apri('meme');
    render();
  });
  await p.click('[data-a=fotoX]');
  await p.click('[data-a=fotoX]');
  T('foto vostre tolte', await fino(async () => !Object.keys(Foto.mie).length && !(await Foto.fai('readonly', a => a.count()))));
  for (const [i, f] of F.slice(0, 2).entries())
    T('telefono ' + i + ' niente esce di lato', (await f.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await b.close();
  console.log(`meme: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
