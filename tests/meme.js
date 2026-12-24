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
    await f.click('.edav .pri');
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
  await p.click('[data-a=altreS]');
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
  await F[0].waitForSelector('.quadro img');
  T('anche sul telefono, piccola', (await F[0].getAttribute('.quadro img', 'src')).startsWith('data:image/jpeg'));
  await p.click('[data-a=memN]');
  T('si cambia foto finché nessuno ha scritto', await J(() => typeof S.R.foto === 'number'));
  await F[0].waitForFunction(() => document.querySelector('.quadro img')?.src.includes('imgflip'));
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
  // le legge uno dal telefono; il computer può farlo lo stesso, con «Fai da qui»
  for (let i = 0; i < 8; i++) {
    if (await p.locator('[data-a=qui]').count()) await p.click('[data-a=qui]');
    await p.click('[data-a=memP]');
  }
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
      S.R.let.findIndex(i => Scritte.riga(S.R.gio[i]) === b),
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
  /* le scritte dentro la foto: Drake nasce con due caselle, le altre si aggiungono e si spostano */
  await J(() => {
    start('meme');
    memScrivi(S.R, 0);
    render();
  });
  await F[0].waitForFunction(() => document.querySelectorAll('.quadro .scritta').length === 2);
  T('la prima casella è già pronta', (await F[0].getAttribute('#txt', 'placeholder')) === 'Scritta 1');
  T('vuota non si manda', await F[0].locator('form .pri').isDisabled());
  await F[0].fill('#txt', 'Fare la dieta a dicembre');
  await F[0].press('#txt', 'Enter');
  T('Invio passa alla seconda', (await F[0].getAttribute('#txt', 'placeholder')) === 'Scritta 2');
  T('e si scrive subito', await F[0].evaluate(() => document.activeElement.id === 'txt'));
  await F[0].fill('#txt', 'Dire che comincio a gennaio');
  await F[0].screenshot({ path: OUT + 'mem_caselle.png' });
  await F[0].press('#txt', 'Enter');
  const g0 = await fino(() => S.R.b?.v[S.people[0].id]);
  T('arriva sulla TV', g0, await J(() => JSON.stringify(S.R.b?.v)));
  // a 320 px: si aggiunge una scritta, si trascina, si ingrandisce, si cambia colore
  await F[1].waitForSelector('.quadro .scritta');
  await F[1].click('.schede .piu');
  T('tre caselle', (await F[1].locator('.quadro .scritta').count()) === 3);
  await F[1].fill('#txt', 'Io che guardo');
  const S3 = F[1].locator('.quadro .scritta').nth(2),
    Q = await F[1].locator('.quadro .istantanea').boundingBox(),
    r = await S3.boundingBox();
  await F[1].locator('[aria-label="Più piccola"]').click();
  await F[1].locator('[aria-label="Più piccola"]').click();
  await F[1].locator('[aria-label="Scritta nera"]').click();
  const r2 = await S3.boundingBox();
  T('più piccola', r2.width < r.width);
  await F[1].mouse.move(r2.x + r2.width / 2, r2.y + r2.height / 2);
  await F[1].mouse.down();
  await F[1].mouse.move(r2.x + r2.width / 2 + 20, r2.y - 30, { steps: 5 });
  await F[1].mouse.move(r2.x + 900, r2.y - 900, { steps: 5 });
  await F[1].mouse.up();
  const r3 = await S3.boundingBox();
  T('resta dentro la foto', Math.abs(r3.x + r3.width - Q.x - Q.width) < 4 && Math.abs(r3.y - Q.y) < 4, JSON.stringify([Q, r3]));
  await F[1].screenshot({ path: OUT + 'mem_caselle320.png' });
  T('a 320 px niente esce di lato', (await F[1].evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await F[1].locator('form .pri').click();
  T('le vuote non arrivano', await fino(() => S.R.b?.v[S.people[1].id]?.b.length === 1));
  T(
    'nera, in alto a destra',
    await J(() => ((q = S.R.b.v[S.people[1].id].b[0]) => q[4] === 'n' && q[1] === 0 && q[0] + q[2] === 100)()),
  );
  T(
    'il telefono sa che è arrivata',
    await F[1]
      .waitForFunction(() => !attesa && /Cambia battuta/.test(document.querySelector('form .pri')?.textContent), null, {
        timeout: 6000,
      })
      .then(
        () => true,
        () => false,
      ),
  );
  // un telefono truccato non rompe la TV
  const male = await J(() => {
    const P2 = S.people[2].id;
    return [
      votato(P2, { b: 'x' }),
      votato(P2, { t: { a: 1 }, b: [null, 3, [1, 2, 3]] }),
      votato(P2, {
        t: '<img src=x onerror=alert(1)>',
        b: Array(50).fill([1e9, 'a', -5, NaN, '"><b>', 1e9, '<script>' + 'x'.repeat(500)]),
      }),
      S.R.b.v[P2],
    ];
  });
  T('testi non validi rifiutati', !male[0] && !male[1] && male[2]);
  T(
    'e quelli strani ripuliti',
    male[3].b.length === 5 &&
      male[3].b.every(q => q[0] <= 92 && q[2] === 8 && q[3] === 5 && q[4] === 'b' && q[5] === 45 && q[6].length <= 60),
    JSON.stringify(male[3]),
  );
  // senza telefono: una casella per scritta anche sulla TV
  await p.click('.voce');
  T('sulla TV due campi', (await p.locator('#manF input').count()) === 2 && (await p.locator('.scritta.vuota').count()) === 2);
  await p.fill('#manI', 'Panettone');
  await p.fill('#manI1', 'Pandoro');
  await p.screenshot({ path: OUT + 'mem_caselletv.png' });
  await p.click('#manF .btn');
  T('scritte tutte e due', await J(() => Scritte.riga(S.R.b.v[S.people[7].id]) === 'Panettone / Pandoro'));
  await J(() => {
    chiudiVoto();
    S.R.let = [0, 1, 2, 7].map(i => S.people[i].id);
    S.R.n = 0;
    render();
  });
  for (const i of [0, 1, 2]) {
    await att(400);
    await p.screenshot({ path: OUT + `mem_dentro${i}.png` });
    if (!i) {
      T('due scritte dentro la foto', (await p.locator('.meme .scritta').count()) === 2);
      T(
        'ogni scritta sta nella sua casella',
        await J(() =>
          [...document.querySelectorAll('.meme .scritta')].every(
            e =>
              e.scrollHeight <= e.clientHeight + 0.1 * parseFloat(getComputedStyle(e).fontSize) &&
              e.scrollWidth <= e.clientWidth + 2,
          ),
        ),
      );
    }
    if (i === 2) T('niente codice nelle scritte', await J(() => !document.querySelector('.meme .scritta *, .meme figcaption *')));
    if (await p.locator('[data-a=qui]').count()) await p.click('[data-a=qui]');
    await p.click('[data-a=memP]');
  }
  /* la foto non fa ridere: si cambia anche quando qualcuno ha già scritto */
  await J(() => {
    start('meme');
    render();
  });
  const foto = () => J(() => S.R.foto),
    chiede = i => F[i].locator('.salta').click(),
    segnato = i => J(i => !!S.R.salta[S.people[i].id], i);
  let f0 = await foto();
  await scrivono(2);
  await fino(() => Object.keys(S.R.b.v).length === 2);
  await p.click('[data-a=memN]');
  T('dalla TV chiede conferma', (await foto()) === f0 && /perdono 2 battute/.test(await testo()));
  await p.screenshot({ path: OUT + 'mem_conferma.png' });
  await p.click('[data-a=memN]');
  T('e poi cambia', (await foto()) !== f0 && (await J(() => !Object.keys(S.R.b.v).length && S.R.s === 'scrive')));
  await F[0].waitForFunction(() => /Foto nuova/.test(document.querySelector('h1')?.textContent));
  T('il telefono riparte vuoto', (await F[0].inputValue('#txt')) === '');
  f0 = await foto();
  await F[2].fill('#txt', 'Sto scrivendo');
  for (const i of [0, 1, 2]) await chiede(i);
  T('tre su sette non bastano', (await fino(() => Object.keys(S.R.salta).length === 3)) && (await foto()) === f0);
  T('la TV dice quanti ne servono', await fino(() => /chiedono in 3, ne servono 4/.test(app.innerText)));
  T('chi scriveva non perde il testo', (await F[2].inputValue('#txt')) === 'Sto scrivendo');
  await p.screenshot({ path: OUT + 'mem_salta.png' });
  await F[0].screenshot({ path: OUT + 'mem_salta_tel.png' });
  await F[1].screenshot({ path: OUT + 'mem_salta_tel320.png' });
  await chiede(0);
  T('ci si può ripensare', await fino(() => !S.R.salta[S.people[0].id]));
  await scrivono(1);
  await chiede(3);
  T('chiedere non toglie le battute', (await fino(() => Object.keys(S.R.salta).length === 3)) && (await foto()) === f0);
  await chiede(4);
  T('con metà dei telefoni la foto cambia', await fino(x => S.R.foto !== x && !Object.keys(S.R.salta).length, 5000, f0));
  T('e nessuno resta segnato', !(await segnato(4)));
  await F[4].waitForFunction(() => document.querySelector('.salta')?.getAttribute('aria-pressed') === 'false');
  T('resta la prima foto della partita: nessun giro perso', await J(() => S.R.q === 0 && !S.R.storia.length));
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
  await p.click('[data-a=altreS]');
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
