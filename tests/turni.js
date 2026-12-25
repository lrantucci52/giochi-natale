// Ogni telefono mostra solo quello che serve a quella persona, e durante un turno i pulsanti li ha solo chi gioca:
// non chi comanda e non la TV. Se quel telefono si scollega, i pulsanti tornano sulla TV.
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
    fino = async (f, a, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    };
  const F = [];
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  const [A, B, C] = F,
    id = await J(() => S.people.map(x => x.id)),
    // aspetta una scritta su un telefono
    legge = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').textContent.includes(t), t, { timeout: 8000 })
        .then(
          () => true,
          () => false,
        ),
    testo = f => f.evaluate(() => document.querySelector('#m').innerText),
    tocca = (f, t) => f.locator('#m button', { hasText: t }).first().click({ timeout: 5000 }),
    tv = a => J(a => !!document.querySelector(`#app [data-a=${a}]`), a),
    // quello che può premere chi comanda (Ada)
    comandi = () => J(() => Comando.schermata().v.flatMap(g => g.L.map(x => x[1])));
  T('comanda la prima che entra', await J(i => S.guide.join() === i, id[0]));

  /* Disegna: decide solo chi disegna */
  await J(([, b]) => {
    start('disegna');
    S.R.ps = [b];
    render();
  }, id);
  T('le parole le sceglie chi disegna', await legge(B, 'Che cosa disegni?'));
  T('chi comanda non può saltare il turno', !(await comandi()).some(a => /^dis/.test(a)), (await comandi()).join());
  await B.locator('.o button').first().click();
  await B.waitForSelector('.foglio');
  await fino(() => S.R.s === 'disegna');
  await att(200);
  T('«Hanno indovinato» non è sulla TV', !(await tv('disOk')) && !(await tv('disN')));
  T('né sul telefono di chi comanda', !(await comandi()).some(a => /^dis/.test(a)));
  await J(i => Comando.fa(i, { k: Comando.firma(), a: 'disOk', v: '' }), id[0]);
  T('nemmeno se lo manda lo stesso', await J(() => S.R.s === 'disegna'));
  await p.screenshot({ path: OUT + 'tur_disegna.png' });
  T(
    'se il suo telefono non va usa quello di un altro, e se non va nessuno i pulsanti tornano sulla TV',
    await J(() => {
      const c = () => !!document.querySelector('#app [data-a=disOk]');
      S.people[1].senza = true;
      render();
      const prestato = !c() && turno().mio.get('disOk|')?.has(S.people[0].id);
      S.people.forEach(p => (p.senza = true));
      render();
      return prestato && c();
    }),
  );
  await J(() => {
    S.people.forEach(p => (p.senza = false));
    render();
  });
  // il computer può sempre fare da sé, ma con un tocco in più
  await J(() => (ACT.qui(), render()));
  T(
    '«Fai da qui»: i pulsanti tornano sul computer, non a chi comanda',
    (await tv('disOk')) && !(await comandi()).some(a => /^(dis|qui)/.test(a)),
  );
  await J(() => ((S.R.qui = null), render()));
  await tocca(B, 'Hanno indovinato');
  T('chi ha indovinato lo dice chi disegna', await legge(B, 'Chi l’ha detta per primo?'));
  T('sulla TV i nomi non si toccano', !(await tv('disChi')));
  await tocca(B, 'Ciro');
  T('e il punto arriva', await fino(i => S.R.s === 'ris' && S.R.win === i, id[2]));

  /* Jeopardy a turno */
  await J(id => {
    start('sapientoni');
    Object.assign(S.R, { modo: 'pers', sel: [...id], cat: [4, 7, 9] });
    ACT.sapV();
    S.R.sq = [...id];
    S.R.dop = '';
    render();
  }, id);
  T('Jeopardy: di base si gioca a turno, senza presentatore', await J(() => S.sapM === 'turni' && !S.R.pres));
  T('sceglie la casella chi è di turno', (await legge(A, 'Tocca a te, scegli')) && !(await comandi()).includes('sapQ'));
  T('il computer può sempre aprirla', await tv('sapQ'));
  T('gli altri no', !(await B.locator('.tabq button').count()));
  await p.screenshot({ path: OUT + 'tur_jeo_tab.png' });
  await A.locator('.tabq button').first().click();
  T('la domanda è sul suo telefono e sulla TV', await fino(() => S.R.s === 'dom'));
  const q = await J(() => TESTI.sapientoni[S.R.d.i]);
  T('la leggono tutti', (await legge(A, q.t)) && (await legge(B, q.t)) && (await J(q => app.textContent.includes(q), q.t)));
  T(
    'la risposta la apre chi è di turno, o il computer',
    (await tv('sapM')) && !(await comandi()).includes('sapM') && !(await testo(B)).includes(q.c),
  );
  await A.screenshot({ path: OUT + 'tur_jeo_dom.png' });
  await p.screenshot({ path: OUT + 'tur_jeo_tv.png' });
  await tocca(A, 'Mostra la risposta');
  T(
    'vede la risposta, e segna un avversario',
    (await fino(() => S.R.s === 'risp')) &&
      (await legge(A, q.c)) &&
      (await legge(B, 'l’ha detta giusta?')) &&
      (await fino(() => !!document.querySelector('#app [data-a=sapS]'))) &&
      !(await A.locator('#m .btn').count()) &&
      !(await C.locator('#m .btn').count()),
  );
  await tocca(B, 'Sì');
  T('punti e avanti', await fino(i => S.R.s === 'ris' && S.R.pt[i] === S.R.d.val, id[0]));
  await tocca(A, 'Avanti');
  T('tocca al prossimo', (await legge(B, 'Tocca a te, scegli')) && (await J(() => S.R.sq[S.R.t])) === id[1]);
  await B.screenshot({ path: OUT + 'tur_jeo_320.png' });
  await B.locator('.tabq button').nth(6).click();
  await tocca(B, 'Mostra la risposta');
  await tocca(C, 'No');
  T('se sbaglia perde i punti e basta, nessuno ruba', await fino(i => S.R.s === 'ris' && S.R.pt[i] === -S.R.d.val, id[1]));
  T('lo dice la TV', await fino(() => /perde [1-5]00/.test(app.textContent)), await J(() => app.textContent.slice(0, 300)));
  T('gli altri non hanno pulsanti', !(await C.locator('#m .btn').count()));
  await J(() => {
    ACT.sapA();
    render();
  });
  T('dopo tocca comunque al terzo', await J(i => S.R.sq[S.R.t] === i, id[2]));
  await J(() => {
    S.sapM = 'uno';
    render();
  });
  T('«Solo chi comanda»: le caselle sono sulla TV e sul suo telefono', (await tv('sapQ')) && (await comandi()).includes('sapQ'));
  T('e gli altri guardano', (await legge(C, 'Sceglie Ciro')) && !(await C.locator('.tabq button').count()));
  await J(() => (S.sapM = 'turni'));
  // il tempo: allo scadere si guarda la risposta, e se era giusta vale
  await J(() => {
    ACT.sapQ('0.4');
    render();
  });
  T('il tempo parte da solo, 30 secondi', await J(() => S.R.s === 'dom' && left() > 25 && !!document.querySelector('#clock')));
  // si salta mezzo minuto: i telefoni non devono sembrare scollegati
  await J(() => ((window.paz = Tel.pazienza), (Tel.pazienza = 1e12)));
  await p.clock.runFor(31000);
  await J(() => (Tel.pazienza = window.paz));
  T(
    'scaduto: si guarda la risposta, niente punti persi da soli',
    await fino(i => S.R.s === 'risp' && S.R.pt[i] === 0, id[2]),
    await J(() => JSON.stringify([S.R.s, S.R.pt, S.R.t, S.R.end])),
  );
  T('e lo segna un avversario', await legge(A, 'Tempo! Ciro l’ha detta giusta?'));
  await tocca(A, 'Sì');
  T('vale lo stesso', await fino(i => S.R.s === 'ris' && S.R.pt[i] === S.R.d.val, id[2]));
  // stesso numero di domande a testa, e «Non perdi niente»
  const giri = await J(id => {
    const esiti = [];
    for (const [n, cat, mal] of [
      [2, 5, 'perde'],
      [3, 5, 'niente'],
      [3, 3, 'niente'],
    ]) {
      S.sapE = mal;
      start('sapientoni');
      Object.assign(S.R, { modo: 'pers', sel: id.slice(0, n), cat: [4, 7, 9, 12, 15].slice(0, cat) });
      ACT.sapV();
      const R = S.R,
        volte = {};
      let doppie = 0;
      while (R.s === 'tab') {
        volte[R.t] = (volte[R.t] || 0) + 1;
        const j = R.tab.findIndex(c => c.f.length < 5);
        ACT.sapQ(`${j}.${[0, 1, 2, 3, 4].find(i => !R.tab[j].f.includes(i))}`);
        if (R.s === 'doppio') sapDoppio(R, 100);
        if (R.d.solo && mal === 'niente') doppie += R.d.val;
        ACT.sapM();
        ACT.sapS('0');
        ACT.sapA();
      }
      esiti.push([R.s, Object.values(volte).join(), doppie > 0, Math.min(...Object.values(R.pt))]);
    }
    S.sapE = 'perde';
    return esiti;
  }, id);
  T(
    'tutti hanno lo stesso numero di domande, poi la finale',
    giri[0][1] === '12,12' && giri[1][1] === '8,8,8' && giri[2][1] === '5,5,5' && giri.every(x => x[0] === 'finP'),
    JSON.stringify(giri),
  );
  T('«Non perdi niente»: chi sbaglia resta a zero, e il doppio vale il doppio', giri[1][3] === 0 && giri[2][2] && giri[0][3] < 0);

  /* L'intesa vincente */
  await J(id => {
    S.passi.intesa = 2;
    start('intesa');
    S.R.ps = [id[1], id[2], id[0]];
    render();
  }, id);
  T('Intesa: chi suggerisce dà il via', (await legge(B, 'Pronto, via!')) && !(await tv('turno')));
  await tocca(B, 'Pronto');
  await p.clock.runFor(3500);
  await fino(() => S.R.s === 2);
  const w = await J(() => tx(S.R).t);
  T('la parola è su chi suggerisce', (await legge(B, w)) && (await legge(C, w)));
  T('chi indovina non la vede e ha Stop e Passo', (await legge(A, 'La sai?')) && !(await testo(A)).includes(w));
  const tasti = f =>
    f.evaluate(() => [...document.querySelectorAll('#m > .btn, #m > .coppia .btn, #m .btn')].map(b => b.textContent).join('|'));
  T('chi indovina: solo Stop e Passo', /^Stop\|Passo/.test(await tasti(A)), await tasti(A));
  T('chi suggerisce: solo Passo', /^Passo/.test(await tasti(B)) && !/Stop/.test(await tasti(B)), await tasti(B));
  await A.screenshot({ path: OUT + 'tur_int_indovina.png' });
  await tocca(B, 'Passo');
  T('il passo cambia parola senza fermare il tempo', await fino(w => tx(S.R).t !== w && S.R.end > 0 && S.R.skip === 1, w));
  await tocca(A, 'Stop');
  T('allo Stop il tempo si ferma', await fino(() => S.R.hold > 0 && !S.R.end));
  T('chi suggerisce segna', await legge(C, 'L’ha detta giusta?'));
  T('non la TV e non chi indovina', !(await tv('hit')) && !/Giusta/.test(await tasti(A)), await tasti(A));
  await C.screenshot({ path: OUT + 'tur_int_segna.png' });
  await tocca(C, 'Giusta');
  T('punto e si riparte', await fino(() => S.R.n === 1 && !S.R.hold && S.R.end > 0));
  await att(1000);
  await tocca(A, 'Passo');
  T(
    'finiti i passo il tasto sparisce a tutti',
    (await fino(() => S.R.skip === 0)) && (await att(500), !/Passo/.test((await tasti(A)) + (await tasti(B)))),
  );

  /* L'impostore con più di uno: si rivota, chi è fuori non vota, i punti si danno alla fine */
  await J(() => {
    S.prova = false;
    for (let i = 0; i < 6; i++) entra('Finto' + i, false);
  });
  const multi = await J(() => {
    const giro = (voti, imp, mosse) => {
      S.imp = { ...fresh().imp, n: imp, voti };
      S.people.forEach(p => (p.pts = 0));
      start('impostore');
      const R = S.R;
      R.vis = {};
      const inn = R.ps.filter(i => !R.imp.includes(i)),
        storia = [];
      R.s = 1;
      for (const m of mosse) {
        const chi = m[0] === 'i' ? R.imp[+m[1]] : m[0] === 'n' ? inn[+m[1]] : null;
        // votano tutti lo stesso, tranne lui; con la parità non esce nessuno
        R.vt = Object.fromEntries(
          impVivi(R)
            .filter(i => i !== chi)
            .map(i => [i, chi || (i === R.imp[0] ? inn[0] : R.imp[0])]),
        );
        R.top = chi;
        ACT.impE();
        if (R.s === 3) ACT.impW(m[2] === 'w' ? 1 : 0);
        storia.push([R.s, impVivi(R).length, R.fuori.length]);
      }
      return { storia, pt: R.imp.map(i => P(i).pts), pn: P(inn[1]).pts, n: R.ps.length };
    };
    return [
      giro('uno', 1, ['i0']),
      giro('uno', 2, ['n0', 'i0']),
      giro('fine', 2, ['n0', 'i0', 'i1']),
      giro('fine', 2, ['i0w']),
      giro('fine', 2, ['n0', 'n2', 'n3', 'n4', 'n5']),
      giro('fine', 2, ['-', 'i0', 'i1']),
    ];
  });
  T('un impostore: un voto solo', multi[0].storia.length === 1 && multi[0].storia[0][0] === 5 && multi[0].pn === 1);
  T(
    'due impostori, una votazione per impostore: dopo il primo voto si va avanti, dopo il secondo si finisce',
    multi[1].storia[0][0] === 1 &&
      multi[1].storia[0][1] === multi[1].n - 1 &&
      multi[1].storia[1][0] === 5 &&
      multi[1].pt[1] === 3,
    JSON.stringify(multi[1]),
  );
  T(
    'finché serve: tutti fuori, un punto per ogni voto giusto',
    multi[2].storia[2][0] === 5 && multi[2].pt.join() === '0,1' && multi[2].pn === 2,
    JSON.stringify(multi[2]),
  );
  T(
    'se quello scoperto indovina la parola finisce lì',
    multi[3].storia[0][0] === 5 && multi[3].pt.join() === '1,3',
    JSON.stringify(multi[3]),
  );
  T(
    'quando restano tanti quanti gli altri vincono loro',
    multi[4].storia.at(-1)[0] === 5 && multi[4].pt.join() === '2,2',
    JSON.stringify(multi[4]),
  );
  T(
    'in parità non esce nessuno e si continua',
    multi[5].storia[0][0] === 1 && multi[5].storia[0][2] === 0 && multi[5].storia[2][0] === 5,
    JSON.stringify(multi[5]),
  );
  await J(() => {
    S.people.filter(p => /^Finto/.test(p.name)).forEach(p => ACT.del && (S.people = S.people.filter(x => x !== p)));
    S.imp = fresh().imp;
    S.R = null;
    S.view = 'home';
    render();
  });

  /* L'impostore in tre, con le persone d'esempio */
  await J(() => {
    ACT.go('home');
    ACT.play('impostore');
    ACT.avvia();
    render();
  });
  T(
    'impostore: in prova lo fa uno di quelli veri',
    await J(id => S.R.ps.length > 3 && S.R.imp.length === 1 && id.includes(S.R.imp[0]), id),
  );
  const imp = await J(() => S.R.imp[0]),
    par = await J(() => tx(S.R).t);
  for (const [i, f] of F.entries()) {
    await f.waitForSelector('.hold');
    const r = await f.locator('.hold').first().boundingBox();
    await f.mouse.move(r.x + 20, r.y + 20);
    await f.mouse.down();
    const s = await f.locator('.seg2').innerText();
    await f.mouse.up();
    T(
      `il telefono di ${['Ada', 'Bea', 'Ciro'][i]} dice se è l’impostore`,
      id[i] === imp ? /Sei l’impostore/.test(s) && !s.includes(par) : /Non sei l’impostore/.test(s) && s.includes(par),
      s.replace(/\n/g, ' '),
    );
    await tocca(f, 'Ho visto');
  }
  T('sulla TV nessun segreto', await J(w => !app.textContent.includes(w) && !document.querySelector('#hold'), par));
  await J(i => {
    ACT.impS();
    ACT.impA();
    S.R.b = null;
    ACT.impV(i);
    render();
  }, imp);
  await p.clock.runFor(2500);
  T('si vede bene che era lui', await fino(i => S.R.s === 3 && app.textContent.includes(`Era davvero ${name(i)}`), imp));
  await p.screenshot({ path: OUT + 'tur_imp_era.png' });
  const reo = F[id.indexOf(imp)],
    altri = F.filter(f => f !== reo);
  T('sul suo telefono: scoperto', await legge(reo, 'Ti hanno scoperto!'));
  T(
    'se la indovina lo dice un altro, non lui e non chi comanda per forza',
    !(await tv('impW')) && !(await reo.locator('#m .btn').count()),
  );
  await fino(() => S.R.s === 3);
  for (const f of altri) if (await f.locator('#m button', { hasText: 'No' }).count()) await tocca(f, 'No').catch(() => {});
  T(
    'alla fine ognuno legge com’è andata',
    (await legge(altri[0], 'Non eri l’impostore')) && (await legge(reo, 'Eri l’impostore')),
  );
  await p.screenshot({ path: OUT + 'tur_imp_fine.png' });
  await reo.screenshot({ path: OUT + 'tur_imp_tel.png' });

  /* Vero o falso e Non ho mai: comincia chi parla */
  await J(i => {
    start('vero');
    S.R.ps = [i];
    render();
  }, id[1]);
  await legge(B, 'La tua frase è');
  T('Vero o falso: la TV non parte da sola', !(await tv('timer')));
  await tocca(B, 'Falsa');
  await tocca(B, 'Frase detta');
  T('parte chi racconta', await fino(() => S.R.s === 1));
  await J(() => {
    S.R.vt = {};
    S.R.s = 3;
    basta(S.R);
    render();
  });
  await tocca(B, 'Svela');
  T('e svela lui', await fino(() => S.R.s === 'svela' || S.R.s === 4));
  await J(i => {
    start('mai');
    S.R.ps = [i];
    render();
  }, id[2]);
  await tocca(C, 'Usa questa');
  T('Non ho mai: parte chi legge', await fino(() => S.R.s === 2 && !!S.R.b));

  /* Quanto mi conosci: la domanda la cambia il protagonista */
  await J(i => {
    S.conC = 1;
    start('conosci');
    S.R.ps = [i];
    render();
  }, id[1]);
  await legge(B, 'Si parla di te');
  T(
    'Quanto mi conosci: sugli altri telefoni non si decide niente',
    !(await A.locator('#m .btn').count()) && !(await C.locator('#m .btn').count()),
  );
  T(
    'nemmeno se comandano; dal computer sempre',
    !(await comandi()).some(a => /^(voti|hint|con)/.test(a)) && (await tv('voti')) && (await tv('hint')),
  );
  const dom = await J(() => S.R.i);
  await B.screenshot({ path: OUT + 'tur_conosci.png' });
  await p.screenshot({ path: OUT + 'tur_conosci_tv.png' });
  await tocca(B, 'Cambiala');
  T('la domanda la cambia chi è estratto', await fino(d => S.R.i !== d, dom));
  T(
    'una volta sola, se si è deciso così',
    (await fino(() => S.R.cambi === 0)) &&
      (await B.waitForFunction(() => !/Cambiala/.test(document.querySelector('#m').textContent)).then(() => true)),
  );
  const dom2 = await J(() => (ACT.conCa(), S.R.i));
  T('e il comando ripetuto non vale', dom2 === (await J(() => S.R.i)) && dom2 !== dom);
  await J(() => (ACT.hint(), render()));
  T('dal computer si cambia lo stesso', await J(d => S.R.i !== d, dom2));
  await tocca(B, 'Usa questa');
  T('e fa partire le risposte', await fino(() => S.R.s === 2 && !!S.R.b));
  // la sua domanda: si risponde scrivendo, anche se si giocava con le risposte pronte
  await J(i => {
    start('conosci');
    S.R.ps = [i];
    render();
  }, id[1]);
  await B.waitForSelector('#fra');
  await B.fill('#fra', 'Che cosa rubo in albergo?');
  await B.locator('#fra').press('Enter');
  T(
    'ne scrive una sua e si parte',
    await fino(() => S.R.s === 2 && S.R.b?.type === 'testo' && app.innerText.includes('Che cosa rubo in albergo?')),
  );
  T('rispondono gli altri, non lei', await J(i => !S.R.b.who.includes(i), id[1]));

  /* Sfide lampo: gli sfidanti partono, gli altri votano */
  await J(([a, b]) => {
    start('sfide');
    S.R.ps = [a, b];
    render();
  }, id);
  T('Sfide: la prova è sul telefono dei due', (await legge(A, 'Contro Bea')) && (await legge(B, 'Contro Ada')));
  await A.screenshot({ path: OUT + 'tur_sfida.png' });
  await tocca(A, 'Siamo pronti');
  await fino(() => S.R.s === 1);
  await tocca(B, 'Finita');
  T('chi guarda vota chi ha vinto', await legge(C, 'Chi ha vinto la sfida?'));
  await tocca(C, 'Bea');
  await p.clock.runFor(1500);
  T('e il punto va a chi hanno scelto', await fino(i => S.R.s === 3 && S.R.top === i, id[1]));

  /* Emoji: chi la sa la prenota; se sbaglia gli altri vanno avanti */
  await J(() => {
    start('emoji');
    render();
  });
  await tocca(A, 'La so!');
  T('Emoji: risponde il primo che tocca', (await legge(B, 'Ci prova Ada')) && !(await C.locator('#m .btn').count()));
  const film = await J(() => tx(S.R).t);
  T('il titolo non si vede ancora', !(await testo(A)).includes(film));
  await tocca(A, 'controlla');
  T(
    'poi lo vede solo lui',
    (await legge(A, film)) && !(await testo(B)).includes(film) && (await J(f => !app.textContent.includes(f), film)),
  );
  await A.screenshot({ path: OUT + 'tur_emoji.png' });
  await tocca(A, 'Sbagliato');
  T('sbagliato: riprovano gli altri, non lui', (await legge(A, 'Stavolta no')) && (await legge(C, 'La so!')));
  await tocca(C, 'La so!');
  await tocca(C, 'controlla');
  await tocca(C, 'Giusto');
  T(
    'giusto: punto e titolo sulla TV',
    await fino(i => S.R.s === 3 && S.R.vince === i && app.textContent.includes(tx(S.R).t), id[2]),
  );

  /* Prova a non ridere, Stress quiz, Cinque secondi */
  await J(([a, b]) => {
    start('ridere');
    S.R.ps = [a, b];
    render();
  }, id);
  T('Non ridere: chi resiste non ha tasti', (await legge(A, 'Tu non devi ridere')) && !(await A.locator('#m > .btn').count()));
  await J(c => (S.R.giu = c), id[2]);
  await tocca(B, 'Pronto');
  await tocca(C, 'Ha riso!');
  T('segna il giudice', await fino(() => S.R.s === 2 && S.R.riso === true));
  await J(([a, b, c]) => {
    start('stress');
    S.R.ps = [a, b, c];
    render();
  }, id);
  T(
    'Stress: ognuno sa che cosa fa',
    (await legge(A, 'Rispondi tu')) && (await legge(B, 'Disturba Ada')) && (await legge(C, 'Fai le domande tu')),
  );
  await tocca(C, 'Pronto');
  for (let k = 0; k < 5; k++) {
    await legge(C, `Domanda ${k + 1} di 5`);
    await tocca(C, k ? 'Giusta' : 'Sbagliata');
    await fino(k => S.R.k > k, k);
  }
  T('alla fine corregge chi ha letto', await legge(C, '4 giuste su 5'));
  await C.screenshot({ path: OUT + 'tur_stress.png', fullPage: true });
  await p.screenshot({ path: OUT + 'tur_stress_tv.png' });
  await C.locator('.o button').first().click();
  await legge(C, '5 giuste su 5');
  await tocca(C, 'Conferma');
  T('e conferma', await fino(() => S.R.s === 3));
  await J(([a, b]) => {
    start('cinque');
    S.R.ps = [a, b];
    render();
  }, id);
  T('Cinque secondi: chi risponde lo sa', await legge(A, 'Rispondi tu'));
  await tocca(B, 'Mostra la frase');
  await tocca(B, 'OK, via!');
  T('e ha la frase davanti', await legge(A, 'Tre cose, adesso!'));
  await p.clock.runFor(5500);
  T('poi votano gli altri', (await legge(C, 'valgono?')) && (await legge(A, 'Gli altri votano')));

  /* Battaglia navale: le navi si trascinano e si girano */
  for (const [f, i, altro, nome] of [
    [A, 0, 2, '390'],
    [B, 1, 2, '320'],
  ]) {
    await J(
      ([a, b]) => {
        start('navale');
        Object.assign(S.R, { modo: 'pers', sel: [a, b], fmt: 1 });
        ACT.navM();
        render();
      },
      [id[i], id[altro]],
    );
    await f.waitForSelector('.porto .nave');
    T(`cinque navi, ${nome} px`, (await f.locator('.porto .nave').count()) === 5);
    // un piano semplice: tutte in fila, in orizzontale
    await f.evaluate(() => {
      bozza.navi = [5, 4, 3, 3, 2].map((n, k) => [0, k * 2, n, 0]);
      disegna();
    });
    const navi = () => f.evaluate(() => JSON.stringify(bozza.navi)),
      casella = await f.evaluate(() => {
        const [a, b] = document.querySelectorAll('.porto .o-');
        return b.getBoundingClientRect().left - a.getBoundingClientRect().left;
      }),
      trascina = async (k, dx, dy, foto) => {
        const r = await f.locator('.porto .nave').nth(k).boundingBox();
        await f.mouse.move(r.x + casella / 2, r.y + casella / 2);
        await f.mouse.down();
        for (let s = 1; s <= 6; s++)
          await f.mouse.move(r.x + casella / 2 + (dx * casella * s) / 6, r.y + casella / 2 + (dy * casella * s) / 6);
        if (foto) await f.screenshot({ path: OUT + foto });
        await f.mouse.up();
      };
    await f.screenshot({ path: OUT + `tur_nav_${nome}.png` });
    await trascina(4, 5, 1, `tur_nav_su_${nome}.png`);
    T('si trascina', JSON.parse(await navi())[4].join() === '5,9,2,0', await navi());
    await trascina(4, 9, 9);
    T('oltre il bordo si accosta', JSON.parse(await navi())[4].join() === '8,9,2,0', await navi());
    await trascina(3, 0, -2);
    T('sopra un’altra va nel posto libero accanto', await f.evaluate(() => Flotta.ok(bozza.navi, 10, Flotta.tipi)), await navi());
    await f
      .locator('.porto .nave')
      .nth(0)
      .click({ position: { x: casella / 2, y: casella / 2 } });
    T(
      'un tocco la gira',
      JSON.parse(await navi())[0][3] === 1 && (await f.evaluate(() => Flotta.ok(bozza.navi, 10, Flotta.tipi))),
      await navi(),
    );
    const prima = await navi();
    await tocca(f, 'Mischia');
    T('Mischia le mette a caso', prima !== (await navi()) && (await f.evaluate(() => Flotta.ok(bozza.navi, 10, Flotta.tipi))));
    T(
      'sta in una schermata',
      await f.evaluate(
        () => document.scrollingElement.scrollHeight <= innerHeight + 1 && document.scrollingElement.scrollWidth <= innerWidth,
      ),
    );
    await tocca(f, 'Va bene così');
    T('la TV le ha', await fino(([i, n]) => S.R.vis[i] && JSON.stringify(S.R.navi[i]) === n, [id[i], await navi()]));
    await f.screenshot({ path: OUT + `tur_nav_mischia_${nome}.png` });
  }
  await J(([, a, b]) => {
    S.R.sq = [a, b];
    S.R.t = -1;
    ACT.navV();
    // una nave affondata, una colpita e un po' d'acqua
    const k = n => Flotta.celle(n).map(([x, y]) => y * 10 + x);
    S.R.tiri[b] = [...k(S.R.navi[b][2]), k(S.R.navi[b][0])[1]];
    for (let i = 0; i < 100; i += 13) if (!S.R.navi[b].flatMap(k).includes(i)) S.R.tiri[b].push(i);
    S.R.tiri[a] = k(S.R.navi[a][4]);
    render();
  }, id);
  T('spara solo chi è di turno', (await legge(B, 'Spara a Ciro')) && !(await tv('navT')));
  await B.screenshot({ path: OUT + 'tur_nav_mira.png' });
  await p.screenshot({ path: OUT + 'tur_nav_tv.png' });
  await B.locator('.mare button.o-').first().click();
  await tocca(B, 'Spara in');
  T('il colpo arriva', await fino(() => S.R.f === 'esito'));
  await p.screenshot({ path: OUT + 'tur_nav_esito.png' });
  console.log(`turni: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
