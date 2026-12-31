// Chi sono io?: personaggi, cambio, il nome mai davanti a chi non lo deve vedere, sensore finto, chi non ha il telefono, misure. SOLO=regole,telefoni,misure
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L,
  fa = x => (process.env.SOLO || 'regole,telefoni,misure').split(',').includes(x);
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
/* com'è girato il telefono: alfa, beta, gamma del sensore */
const POSE = {
  mano: [0, 45, 0], // in mano, davanti agli occhi
  tavolo: [0, 2, 1],
  fronte: [270, 5, -85], // di traverso, lo schermo dalla parte opposta
  fronte2: [90, 5, 85], // girato dall'altra parte
  testa: [310, 5, -85], // la testa si volta un po'
  mioTraverso: [90, 5, -85], // di traverso ma ancora verso di sé
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a);
  const fino = async (x, f, a, ms = 9000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await x.evaluate(f, a)) return true;
      await att(100);
    }
    return false;
  };
  if (fa('regole')) {
    const r = await J(() => {
      const no = [],
        nomi = new Set(TESTI.chi.map(x => x.t));
      for (const x of FRO_MENO) if (!nomi.has(x)) no.push('non c’è più: ' + x);
      const quanti = f => TESTI.chi.filter((x, i) => froNoto(i) && f(x)).length,
        conti = [quanti(x => x.r), quanti(x => !x.r), quanti(x => x.r && x.d)];
      S.sound = false;
      for (let i = 0; i < 30; i++) entra('Tizio' + i, false);
      for (const [c, d, sera] of [
        ['t', 1],
        ['r', 1],
        ['f', 1],
        ['t', 0],
        ['r', 0],
        ['f', 0],
        ['t', 0, 's'],
      ]) {
        Object.assign(S.fro, { c, d });
        S.sera = sera || S.sera;
        for (let g = 0; g < 12; g++) {
          start('fronte');
          const R = S.R,
            va = i => FRO_CHI[c](TESTI.chi[i]) && (!d || froNoto(i)) && adatta(TESTI.chi[i]);
          const chi = R.ps.map(i => R.ch[i]);
          if (R.ps.length !== 30 || new Set(chi).size !== 30) no.push('doppioni ' + c + d);
          if (!chi.every(va)) no.push('fuori dalla scelta ' + c + d);
          const i = R.ps[g % 30],
            era = R.ch[i];
          for (let k = 0; k < 12; k++) froCambia(R, i);
          if (R.visti.length !== 12 || new Set([...R.visti, ...Object.values(R.ch)]).size !== 42) no.push('ricapita ' + c + d);
          if (!FRO_CHI[c](TESTI.chi[R.ch[i]]) || !froNoto(R.ch[i])) no.push('cambio sbagliato ' + era);
          // indovinano in un ordine a caso: 3, 2, 1
          const prima = Object.fromEntries(S.people.map(p => [p.id, p.pts])),
            giro = mix(R.ps);
          giro.forEach(i => ACT.froO(i));
          if (R.s !== 'fine') no.push('non finisce');
          const presi = giro.map(i => P(i).pts - prima[i]);
          if (presi.join() !== [3, 2, 1, ...Array(27).fill(0)].join()) no.push('punti ' + presi);
          ACT.froF();
          if (P(giro[0]).pts - prima[giro[0]] !== 3) no.push('punti due volte');
        }
      }
      // due partite di fila non danno gli stessi
      Object.assign(S.fro, { c: 't', d: 1 });
      S.used.fronte = [];
      start('fronte');
      const uno = Object.values(S.R.ch);
      start('fronte');
      if (Object.values(S.R.ch).some(x => uno.includes(x))) no.push('stessi personaggi nella partita dopo');
      return { no: [...new Set(no)].slice(0, 12), conti };
    });
    T(
      `regole e personaggi (famosissimi: ${r.conti[0]} veri, di cui ${r.conti[2]} donne, ${r.conti[1]} inventati)`,
      !r.no.length,
      r.no,
    );
    await J(() => {
      S.people = [];
      S.view = 'home';
      S.R = null;
      S.log = [];
      render({});
    });
  }
  const F = [];
  const entra = async (n, o) => {
    const f = await L.phone(b, cod, n, { bot: false, ...o });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    // a partita iniziata la pagina dell’immagine può non esserci
    await f.waitForSelector('.edav .pri, .fropag');
    if (await f.$('.edav .pri')) await f.click('.edav .pri');
    F.push(f);
    await fino(p, n => S.people.some(p => p.name === n && p.tel), n);
    return f;
  };
  // il sensore finto: la posizione si ripete come fa un telefono vero
  const sensore = f =>
    f.evaluate(() => {
      window.__posa = null;
      setInterval(() => {
        const q = window.__posa;
        if (q) dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: q[0], beta: q[1], gamma: q[2] }));
      }, 50);
    });
  const posa = (f, k) => f.evaluate(q => (window.__posa = q), POSE[k]);
  const scritto = (f, w) => f.evaluate(w => document.documentElement.innerHTML.includes(w.replace(/&/g, '&amp;')), w);
  const suo = n => J(n => froChi(S.R, S.people.find(p => p.name === n).id).t, n);
  const alta = async (dove, x) => {
    const r = await J(() => [
      document.scrollingElement.scrollHeight - innerHeight,
      document.scrollingElement.scrollWidth - innerWidth,
      [...document.querySelectorAll('.froch b,.froch small')].filter(e => e.scrollWidth > e.clientWidth + 1).length,
    ]);
    T(`${dove}: ci sta tutto`, r[0] <= 1 && r[1] <= 0 && !r[2], r);
    if (x) await p.screenshot({ path: `${OUT}fronte_${x}.png` });
  };
  if (fa('telefoni')) {
    const ada = await entra('Ada'),
      bea = await entra('Bea');
    await J(() => {
      window.entraVoce = entra('Ciro', false);
      apri('fronte');
      ACT.avvia();
      render({});
    });
    for (const f of [ada, bea]) await f.waitForSelector('.fropag');
    // il segno che cerchiamo: nomi che non si trovano per caso nella pagina
    await J(() => {
      S.people.forEach((p, i) => (S.R.ch[p.id] = ['Ornitorinco Rosa', 'Zebra Quadrata', 'Lampadina Triste'][i]));
      render({});
    });
    await fino(ada, () => schermo.io?.[3] === 'Ornitorinco Rosa');
    // in ogni momento, 20 volte al secondo: il nome di Ada è nella pagina di Ada solo quando è scoperto in fronte
    await ada.evaluate(() => {
      window.__visto = [];
      new MutationObserver(() => {
        if (document.body.innerHTML.includes('Ornitorinco') && Fronte.f !== 'su') __visto.push(Fronte.f || 'in mano');
      }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    });
    T('in mano il proprio nome non c’è', !(await scritto(ada, 'Ornitorinco')));
    await sensore(ada);
    await posa(ada, 'mano');
    await ada.click('text=Mettilo in fronte');
    await att(1500);
    T('finché lo si guarda non succede niente', await ada.evaluate(() => Fronte.f === 'via'));
    await posa(ada, 'mioTraverso');
    await att(1500);
    T(
      'di traverso ma verso di sé: niente',
      await ada.evaluate(() => Fronte.f === 'via'),
      await ada.evaluate(() => [Fronte.f, Fronte.primo, Fronte.sensore]),
    );
    await ada.screenshot({ path: OUT + 'fronte_t_gira.png' });
    await posa(ada, 'fronte');
    T('girato: conta', await fino(ada, () => Fronte.f === 'conta', 0, 2000));
    await posa(ada, 'mano');
    T('riabbassato mentre conta: si ferma', await fino(ada, () => Fronte.f === 'via', 0, 1000));
    await posa(ada, 'fronte');
    T('dopo 3, 2, 1 appare', await fino(ada, () => Fronte.f === 'su', 0, 6000));
    T('il nome giusto', (await ada.innerText('#fronte b')) === 'Ornitorinco Rosa');
    const dritta = g => ada.evaluate(g => document.querySelector('.frogira').style.transform.includes(`rotate(${g}deg)`), g);
    T('dritto per chi guarda', await dritta(90), await ada.evaluate(() => document.querySelector('.frogira').style.transform));
    await ada.screenshot({ path: OUT + 'fronte_t_su.png' });
    await posa(ada, 'testa');
    await att(500);
    T('la testa si volta: resta', await ada.evaluate(() => Fronte.f === 'su'));
    // cambia mentre è in fronte
    await bea.click('.frofac button:has-text("Ada")');
    T('Bea legge chi è Ada', (await bea.innerText('.fropers h1')) === 'Ornitorinco Rosa');
    await bea.screenshot({ path: OUT + 'fronte_t_altro.png' });
    await bea.click('text=Non lo conosce, cambia');
    T('il nuovo appare in fronte', await fino(ada, () => Fronte.f === 'su' && !/Ornitorinco/.test($('#fronte b').textContent)));
    T('e a Bea', await fino(bea, () => !/Ornitorinco/.test($('.fropers h1').textContent)));
    T(
      'la TV lo dice senza nomi',
      await J(() => /Ada ha un personaggio nuovo/.test($('#msg').textContent) && !/Ornitorinco/.test(document.body.innerHTML)),
    );
    await bea.click('text=Scrivilo tu');
    await bea.fill('#froN', 'Ornitorinco <b>Blu</b>');
    await bea.click('text=Dai questo');
    T('scritto da Bea', await fino(ada, () => $('#fronte b').textContent === 'Ornitorinco <b>Blu</b>'));
    for (const [k, che] of [
      ['mano', 'tolto dalla fronte'],
      ['tavolo', 'appoggiato'],
      ['mioTraverso', 'girato verso di sé restando di traverso'],
    ]) {
      if (await ada.evaluate(() => Fronte.f !== 'su')) {
        await posa(ada, 'mano');
        await ada.click('text=Rimettilo in fronte');
        await att(300);
        await posa(ada, 'fronte');
        await fino(ada, () => Fronte.f === 'su', 0, 6000);
        await att(300);
      }
      const t = Date.now();
      await posa(ada, k);
      T(
        `${che}: si copre`,
        await fino(ada, () => Fronte.f === 'giu' && !document.body.innerHTML.includes('Ornitorinco'), 0, 700),
        Date.now() - t,
      );
    }
    await ada.screenshot({ path: OUT + 'fronte_t_giu.png' });
    await posa(ada, 'fronte');
    await att(1500);
    T('coperto resta coperto', await ada.evaluate(() => Fronte.f === 'giu'));
    await posa(ada, 'mano');
    await ada.click('text=Rimettilo in fronte');
    await att(300);
    await posa(ada, 'fronte2');
    await fino(ada, () => Fronte.f === 'su', 0, 6000);
    T(
      'anche girato dall’altra parte',
      await dritta(270),
      await ada.evaluate(() => document.querySelector('.frogira').style.transform),
    );
    await ada.touchscreen.tap(200, 400);
    T('un tocco lo copre', await ada.evaluate(() => Fronte.f === 'giu' && !document.body.innerHTML.includes('Ornitorinco')));
    await posa(ada, 'mano');
    await att(500);
    await ada.click('text=Torna al gioco');
    await ada.screenshot({ path: OUT + 'fronte_t_mano.png' });
    // la partita in pausa, e la pagina ricaricata
    await ada.reload();
    await ada.waitForSelector('.fropag');
    T('ricaricata: coperto', !(await scritto(ada, 'Ornitorinco')));
    // senza sensore: conto più lungo, e il tocco copre
    await bea.click('text=Copri e torna indietro');
    await bea.click('text=Mettilo in fronte');
    await fino(bea, () => Fronte.f === 'conta', 0, 3000);
    T('senza sensore conta da 5', await bea.evaluate(() => +$('.fronum').textContent >= 4));
    await bea.screenshot({ path: OUT + 'fronte_t_conta.png' });
    T('e poi appare', await fino(bea, () => Fronte.f === 'su' && $('#fronte b').textContent === 'Zebra Quadrata'));
    await bea.setViewportSize({ width: 760, height: 390 });
    await att(300);
    await bea.screenshot({ path: OUT + 'fronte_t_su_largo.png' });
    T(
      'pagina girata: il nome ci sta',
      await bea.evaluate(() => {
        const r = $('#fronte b').getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
      }),
    );
    // indovinato da un altro mentre è in fronte: il telefono si chiude
    await ada.click('.frofac button:has-text("Bea")');
    await ada.click('text=L’ha indovinato!');
    T(
      'indovinato: si toglie dalla fronte',
      await fino(bea, () => !$('#fronte') && /Eri Zebra Quadrata/.test($('#m').textContent)),
    );
    await bea.setViewportSize({ width: 390, height: 760 });
    T('e la TV lo scopre', await fino(p, () => /Zebra Quadrata/.test($('#app').textContent)));
    // chi non ha il telefono: presta quello di Ada
    await ada.click('.frofac button:has-text("Ciro")');
    T('Ada legge chi è Ciro', (await ada.innerText('.fropers h1')) === 'Lampadina Triste');
    await sensore(ada);
    await posa(ada, 'mano');
    await ada.click('text=In fronte a Ciro');
    await att(300);
    await posa(ada, 'fronte');
    T('in fronte a Ciro c’è il suo', await fino(ada, () => $('#fronte b')?.textContent === 'Lampadina Triste', 0, 6000));
    await posa(ada, 'mano');
    T('e si copre', await fino(ada, () => /ridai il telefono, Ciro/.test($('#fronte')?.textContent || ''), 0, 1000));
    await att(500);
    await ada.click('text=Fatto');
    T('tornato ad Ada non si legge niente', !(await scritto(ada, 'Lampadina')) && !(await scritto(ada, 'Ornitorinco')));
    // cambio alla cieca
    const prima = await suo('Ada');
    await ada.click('text=Cambiamelo');
    T('Ada se lo fa cambiare senza vederlo', await fino(ada, () => /hai un personaggio nuovo/.test($('#m').textContent)));
    const dopo = await suo('Ada');
    T(
      'è davvero nuovo e non si vede',
      prima !== dopo && !(await scritto(ada, dopo)) === !(await ada.evaluate(w => $('#m').textContent.includes(w), dopo)),
      [prima, dopo],
    );
    // la TV: tocco sbagliato
    await J(() => {
      const c = S.people.find(p => p.name === 'Ciro').id;
      ACT.froT(c);
      ACT.froO(c);
      render({});
    });
    await J(() => {
      const c = S.people.find(p => p.name === 'Ciro').id;
      ACT.froT(c);
      ACT.froN(c);
      render({});
    });
    T(
      'segnato per sbaglio: personaggio nuovo',
      (await suo('Ciro')) !== 'Lampadina Triste' && (await J(() => S.R.ok.length)) === 1,
    );
    T('visto solo in fronte, mai in altri momenti', !(await ada.evaluate(() => window.__visto || [])).length);
    // uno che arriva a metà
    const dino = await entra('Dino');
    await dino.waitForSelector('text=Dammi un personaggio');
    await dino.click('text=Dammi un personaggio');
    T('chi arriva dopo entra', await fino(dino, () => /Chi sei\?/.test($('#m').textContent)));
    // il dito si appoggia mentre è in fronte, la schermata si chiude e il telefono non dice che si è alzato: non deve restare fermo
    await dino.click('text=Mettilo in fronte');
    await dino.evaluate(() => {
      $('#fronte').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 150, clientY: 300 }));
      Fronte.chiudi();
    });
    await ada.click('text=L’ho indovinato');
    await ada.screenshot({ path: OUT + 'fronte_t_sicuro.png' });
    await ada.click('text=Sì, l’ho indovinato');
    T('Ada ha finito', await fino(ada, () => /^Eri /.test($('.fropers h1')?.textContent || '')));
    await J(() => {
      ACT.froF();
      render({});
    });
    T('alla fine ognuno legge chi era', await fino(dino, () => /Eri .*non l’hai scoperto/s.test($('#m').textContent)));
    T(
      'punti: 3 a Bea, 2 ad Ada',
      await J(() => S.people.map(p => p.name[0] + p.pts).join() === 'A2,B3,C0,D0'),
      await J(() => S.people.map(p => p.name + p.pts)),
    );
    await alta('fine in quattro', 'fine4');
  }
  if (fa('misure')) {
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [1280, 620],
      [820, 1180],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      for (const n of [4, 9, 16, 30]) {
        await J(
          ([n, NOMI]) => {
            S.people = S.people.filter(p => p.tel).slice(0, n);
            S.people.forEach(p => (p.off = false));
            for (const x of NOMI) if (S.people.length < n && !S.people.some(p => p.name === x)) entra(x, false);
            start('fronte');
            // i nomi più lunghi che ci sono
            const L = numeri(TESTI.chi).sort((a, b) => TESTI.chi[b].t.length - TESTI.chi[a].t.length);
            S.R.ps.forEach((i, k) => (S.R.ch[i] = L[k]));
            S.R.ps.slice(0, n / 2).forEach(i => S.R.ok.push(i));
            S.R.tc = S.R.ps.at(-1);
            S.sound = false;
            render({});
          },
          [n, L.NOMI],
        );
        await att(700);
        // sul tablet in piedi la pagina può scorrere
        if (w > h) await alta(`${w}×${h} in ${n}`, `${w}_${n}`);
      }
    }
    await p.setViewportSize({ width: 1366, height: 768 });
    await J(() => {
      S.tema = 'light';
      ACT.froF();
      render({});
    });
    await att(700);
    await alta('fine in 30, chiaro', 'fine30');
    const f = await entra('Zoe', { vp: { width: 320, height: 568 }, light: true });
    await J(() => {
      S.people = S.people.filter(p => p.name !== 'Aurora');
      start('fronte');
      render({});
    });
    await f.waitForSelector('.frofac');
    for (const nome of ['Zoe', 'altro']) {
      if (nome === 'altro') await f.click('.frofac button');
      await att(500);
      T(`telefono da 320, ${nome}`, await f.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth));
      await f.screenshot({ path: `${OUT}fronte_t320_${nome}.png` });
    }
    // ogni nome dell'elenco ci sta in fronte, senza parole spezzate
    const r = await f.evaluate(async () => {
      bozza.di = null;
      const no = [];
      await new Promise(r =>
        (function via() {
          chiPronti() ? r() : setTimeout(via, 50);
        })(),
      );
      await Fronte.apri(schermo.io[0]);
      for (const x of TESTI.chi) {
        schermo.io[3] = x.t;
        Fronte.f = 'su';
        Fronte.disegna();
        const e = $('#fronte b'),
          q = e.getBoundingClientRect();
        if (
          e.scrollWidth > e.clientWidth + 1 ||
          q.left < 0 ||
          q.top < 0 ||
          q.right > innerWidth ||
          q.bottom > innerHeight ||
          parseFloat(e.style.fontSize) < 34
        )
          no.push([x.t, e.style.fontSize]);
      }
      return no;
    });
    T('ogni nome sta in fronte anche su un telefono piccolo', !r.length, r.slice(0, 5));
  }
  console.log(`\n${ok} prove giuste, ${L.err.length} errori`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
