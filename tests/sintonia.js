// Sintonia: ogni regola contro conti rifatti a parte, partite intere in 2, 3 e 5 squadre e tutti insieme, telefoni veri con la lancetta in diretta,
// chi vede il bersaglio, i punti dati uguali a quelli che si vedono, la lancetta sotto il dito anche con la rete che perde messaggi
// e una TV lenta, misure su TV e telefoni. SOLO=regole,coperto,visto,dito,telefoni,misure
const L = require('./lib'),
  fs = require('fs');
const { note, NOMI, att } = L,
  OUT = __dirname + '/out/sintonia',
  SOLO = (process.env.SOLO || 'regole,coperto,visto,dito,telefoni,misure').split(',');
fs.mkdirSync(OUT, { recursive: true });
let fatte = 0;
const T = (che, ok, x = '') => (ok ? fatte++ : note('SINTONIA', `${che} ${typeof x === 'string' ? x : JSON.stringify(x)}`));
const serata = async (b, n, sq, o = {}) => {
  const p = await L.tv(b, { calm: 1, clock: false, ...o });
  await p.evaluate(
    ([n, sq]) => {
      S.sound = false;
      Tel.pazienza = 1e12;
      n.forEach(x => entra(x, false));
      if (sq) makeTeams(sq);
      render();
    },
    [NOMI.slice(0, n), sq],
  );
  return p;
};
// i telefoni finti: bastano per far partire il gioco
const FINTI = `here().forEach((q, i) => { q.tel = 'FINTO' + i; S.phones[q.tel] = { pid: q.id, q: 0 }; });`;

const regole = async b => {
  const p = await serata(b, 12, 2);
  const J = (f, x) => p.evaluate(f, x);
  // i cinque spicchi, un decimo di grado alla volta, contro una tabella scritta a parte
  const zone = await J(() => {
    const r = [];
    for (const w of [60, 80, 110])
      for (const t of [0, 5, 333, 900, 1777, 1800])
        for (let n = 0; n <= 1800; n++) {
          // la punta è larga mezzo grado per parte: se tocca lo spicchio vale quello
          const d = Math.max(0, Math.abs(n - t) - 5),
            atteso = d <= w / 2 ? 4 : d <= w * 1.5 ? 3 : d <= w * 2.5 ? 2 : 0;
          if (Quadrante.punti(n, t, w) !== atteso) r.push([w, t, n]);
        }
    return r;
  });
  T('gli spicchi valgono 4, 3, 2 e sul confine il più alto', !zone.length, zone.slice(0, 3));
  await J(FINTI);
  // una partita guidata: x = quanto deve valere il turno, lati = che cosa dicono le altre squadre ('ok', 'no', '')
  await J(() => {
    window.provaTurno = (v, lati = []) => {
      const R = S.R;
      ACT.sinVia();
      G.sintonia.voto(R, sinSu(R), `${sinK(R)}c${R.cambi}`, R.due[1]);
      ACT.sinDetta();
      R.t = 900;
      R.lan = 900 - { 4: 0, 3: R.w, 2: R.w * 2, 0: R.w * 4 }[v]; // il centro è a destra della lancetta
      ACT.sinConf();
      G.sintonia.end(R);
      sinAltri(R).forEach((t, i) => lati[i] && ACT.sinLato(`${t.id}|${lati[i] === 'ok' ? 'd' : 's'}`));
      ACT.sinScopri('ora');
      return [R.team, { ...R.pt }, R.s];
    };
    window.provaParti = o => {
      Object.assign(S.sin, { m: 'squadre', p: 10, carte: 7, lato: 1, rec: 1, w: 'normale' }, o);
      S.tempi = {};
      start('sintonia');
      return S.R;
    };
  });
  const due = await J(() => {
    const r = {},
      R = provaParti({}),
      [a, b] = R.ord;
    r.inizio = [R.pt[a], R.pt[b], R.team === a];
    provaTurno(4, ['ok']);
    r.centro = [R.pt[a], R.pt[b]];
    ACT.sinN();
    r.poi = R.team === b;
    provaTurno(3, ['ok']);
    r.tre = [R.pt[a], R.pt[b]];
    ACT.sinN();
    provaTurno(0, ['no']);
    r.zero = [R.pt[a], R.pt[b]];
    // rimonta: b fa centro ma resta dietro
    R.pt[a] = 9;
    R.pt[b] = 1;
    ACT.sinN();
    const chi = R.ps[0];
    provaTurno(4, ['no']);
    r.dietro = [R.pt[b]];
    ACT.sinN();
    r.rimonta = [R.team === b, R.ps[0] !== chi, R.ancora];
    provaTurno(4, ['no']);
    r.ancoraPari = R.pt[b] === 9;
    ACT.sinN();
    r.pariNienteRimonta = R.team === a;
    // arrivano pari a 10 o più: spareggio
    R.pt[a] = 7;
    R.pt[b] = 9;
    provaTurno(3, ['ok']);
    r.pari = [R.pt[a], R.pt[b]];
    ACT.sinN();
    r.spa = [R.spa?.length, R.s];
    const primo = R.team;
    provaTurno(2, ['ok']);
    ACT.sinN();
    r.secondo = R.team !== primo && R.s === 0;
    provaTurno(2, ['ok']);
    ACT.sinN();
    r.ancoraSpa = [R.s, R.spa?.length, R.spaF?.length];
    provaTurno(4);
    ACT.sinN();
    provaTurno(3, ['ok']);
    ACT.sinN();
    r.fine = [R.s, R.w9?.length];
    return r;
  });
  T('chi comincia parte da 0, gli altri da 1', due.inizio.join() === '0,1,true', due.inizio);
  T('con il centro 4 punti e niente agli altri', due.centro.join() === '4,1', due.centro);
  T('poi tocca all’altra squadra', due.poi);
  T('accanto 3 punti, lato giusto 1', due.tre.join() === '5,4', due.tre);
  T('fuori 0 punti, lato sbagliato 0', due.zero.join() === '5,4', due.zero);
  T('rimonta con un’altra persona', due.rimonta.join() === 'true,true,1', due.rimonta);
  T('se la rimonta porta in parità tocca agli altri', due.ancoraPari && due.pariNienteRimonta, due);
  T('10 pari: spareggio', due.pari.join() === '10,10' && due.spa.join() === '2,0', due);
  T('spareggio un turno a testa, e se è pari si ripete', due.secondo && due.ancoraSpa.join() === '0,2,0', due);
  T('poi vince una sola', due.fine.join() === '9,1', due.fine);
  const altre = await J(() => {
    const r = {};
    makeTeams(4);
    let R = provaParti({});
    r.inizio = Object.values(R.pt).sort().join('');
    const giro = [];
    for (let i = 0; i < 4; i++) {
      giro.push(R.team);
      provaTurno(2, ['ok', 'no', 'ok']);
      ACT.sinN();
    }
    r.giro = [new Set(giro).size, giro.join() === R.ord.join(), R.team === R.ord[0]];
    r.somma = Object.values(R.pt).reduce((a, b) => a + b, 0); // 3 di partenza + 4 turni da 2 + 2 lati giusti
    // spareggio in due su quattro: gli altri non scelgono e non giocano
    R.ord.forEach((t, i) => (R.pt[t] = i < 2 ? 9 : 3));
    R.team = R.ord[0];
    R.s = 6;
    R.pt[R.ord[0]] = R.pt[R.ord[1]] = 10;
    R.esito = { v: 2, d: {} };
    ACT.sinN();
    r.spa = [R.spa.length, sinAltri(R).length, R.spa.includes(R.team)];
    // le scelte
    R = provaParti({ lato: 0, rec: 0, p: 5, w: 'stretto' });
    r.senza = [sinAltri(R).length, R.w, R.max];
    R.pt[R.ord[1]] = 4.5;
    provaTurno(4);
    ACT.sinN();
    r.noRec = R.team === R.ord[1];
    // una squadra resta con una persona sola a metà turno
    R = provaParti({});
    const t = R.team,
      via = team(t).slice(1);
    via.forEach(p => (p.off = true));
    fixup();
    r.monca = R.team !== t && R.s === 0;
    via.forEach(p => (p.off = false));
    // chi dà l'indizio se ne va prima di darlo, e dopo
    R = provaParti({});
    let chi = P(R.ps[0]);
    chi.off = true;
    fixup();
    r.via1 = R.ps[0] !== chi.id && R.s === 0;
    chi.off = false;
    ACT.sinVia();
    G.sintonia.voto(R, sinSu(R), `${sinK(R)}c${R.cambi}`, R.due[0]);
    ACT.sinDetta();
    chi = P(R.ps[0]);
    chi.off = true;
    fixup();
    r.via2 = R.s === 3 && R.ps[0] === chi.id;
    chi.off = false;
    // indizio che non vale: stessa persona, tutto il resto nuovo
    const q = [R.ps[0], R.i];
    ACT.sinNulla();
    r.nulla = [R.ps[0] === q[0], R.i !== q[1], R.s, R.su == null];
    // il tempo
    S.tempi.sintonia = 60;
    ACT.sinVia();
    G.sintonia.voto(R, sinSu(R), `${sinK(R)}c${R.cambi}`, R.due[0]);
    ACT.sinDetta();
    r.tempo = [left() > 58, R.s];
    ACT.sinConf();
    r.conto = [left() <= 3, R.s];
    ACT.sinAsp();
    r.ripensa = [left() > 55, R.s];
    G.sintonia.end(R);
    r.scaduto = R.s;
    return r;
  });
  T(
    'quattro squadre: partenza, giro in ordine, somma',
    altre.inizio === '0111' && altre.giro.join() === '4,true,true' && altre.somma === 3 + 8 + 8,
    altre,
  );
  T('spareggio solo tra le pari', altre.spa.join() === '2,1,true', altre.spa);
  T('senza lato, stretto, a 5', altre.senza.join() === '0,60,5', altre.senza);
  T('senza rimonta tocca agli altri', altre.noRec);
  T('squadra rimasta con uno: si passa', altre.monca);
  T('chi dà l’indizio se ne va', altre.via1 && altre.via2, altre);
  T('indizio che non vale', altre.nulla.join() === 'true,true,0,true', altre.nulla);
  T(
    'tempo, tre secondi, ripensarci, scaduto',
    altre.tempo.join() + altre.conto + altre.ripensa + altre.scaduto === 'true,3true,4true,35',
    altre,
  );
  const ins = await J(() => {
    const prima = S.people.map(p => p.pts).join(),
      R = provaParti({ m: 'insieme' }),
      r = { ins: R.ins, sq: sinAltri(R).length };
    provaTurno(4);
    r.centro = [R.tot, R.carte, R.fatte];
    ACT.sinN();
    let n = 1;
    while (R.s !== 9 && n < 50) {
      provaTurno(3);
      ACT.sinN();
      n++;
    }
    r.fine = [n, R.tot];
    r.punti = S.people.map(p => p.pts).join() === prima;
    ACT.go('home');
    // in tre, anche scegliendo «A squadre»
    S.sin.m = 'squadre';
    S.people.slice(3).forEach(p => (p.off = true));
    r.min = minimo('sintonia');
    apri('sintonia');
    r.tre = [!!S.prova, !!G.sintonia.teams, inGara('sintonia')];
    start('sintonia');
    r.tre.push(S.R.ins, sinGira(S.R).length);
    return r;
  });
  T('insieme: il centro vale 3 e aggiunge una coppia', ins.centro.join() === '3,8,1' && ins.fine.join() === '8,24', ins);
  T('insieme: la classifica non cambia', ins.punti);
  T('in tre si gioca insieme e davvero', ins.min === 2 && ins.tre.join() === 'false,false,false,1,2', ins);
  await p.context().close();
};

// il bersaglio sulla TV: gli altri si girano, si scopre qualche secondo e si copre. Senza telefoni, e con i telefoni se lo si sceglie
const coperto = async b => {
  const p = await serata(b, 6, 2, { vp: { width: 1366, height: 768 } }),
    J = (f, x) => p.evaluate(f, x),
    vedo = () => J(() => !!document.querySelector('.qbers') || app.innerHTML.includes('qv4')),
    foto = k => p.screenshot({ path: `${OUT}/c${k}.png` });
  await J(() => (apri('sintonia'), render()));
  T('il tempo si sceglie prima', await J(() => G.sintonia.opz().some(x => x[0] === 'Quanto resta scoperto')));
  T('senza telefoni si può partire', await J(() => !/Serve un telefono/.test(app.innerText) && /si girano/.test(app.innerText)));
  await J(() => (partenza('sintonia'), render()));
  await foto(0);
  await J(() => (ACT.sinVia(), render()));
  T('le coppie si scelgono dalla TV', (await p.locator('.sincoppie button').count()) === 2);
  await att(300);
  await foto(1);
  await p.locator('.sincoppie button').nth(1).click();
  T('la coppia scelta è quella', await J(() => S.R.i === S.R.due[1] && S.R.s === 2));
  T('prima non si vede', !(await vedo()));
  await att(300);
  await foto(2);
  await J(() => (ACT.sinDetta(), render()));
  T('senza averlo visto non si va avanti', await J(() => S.R.s === 2));
  await L.premi(p, 'sinMostra');
  T('mentre ci si gira non si vede', !(await vedo()));
  await foto(3);
  const t0 = Date.now();
  await p.waitForSelector('.qbers', { timeout: 7000 });
  T('si scopre dopo quattro secondi', Date.now() - t0 > 3000 && Date.now() - t0 < 5500, Date.now() - t0);
  await att(300);
  await foto(4);
  await J(() => (ACT.pausa(), render()));
  T('in pausa si copre', !(await vedo()));
  await J(() => (ACT.pausa(), render()));
  T('poi torna', await vedo());
  await p.waitForFunction(() => S.R.occhi === 3, null, { timeout: 11000 });
  await att(100);
  const dopo = Date.now() - t0;
  T('si copre da solo dopo otto', dopo > 11000 && dopo < 14500, dopo);
  T('e non si vede più', !(await vedo()));
  await foto(5);
  await J(() => {
    ACT.sinMostra();
    G.sintonia.end(S.R);
    render();
  });
  T('si può rivedere', await vedo());
  await L.premi(p, 'sinCopri');
  T('e coprire prima', !(await vedo()));
  await p.reload();
  await p.waitForFunction(() => typeof S === 'object' && S.view === 'game');
  T('dopo una ricarica resta coperto', !(await vedo()) && (await J(() => S.R.occhi === 3)));
  // senza tempo: resta finché non lo copre chi guarda. E vale il tempo scelto
  await J(() => {
    S.sin.vedi = 0;
    start('sintonia');
    ACT.sinVia();
    ACT.sinCop(String(S.R.due[0]));
    ACT.sinMostra();
    G.sintonia.end(S.R);
    render();
  });
  await att(2500);
  T('senza tempo resta scoperto', (await vedo()) && (await J(() => !S.R.end && !document.querySelector('#clock'))));
  await foto(8);
  await L.premi(p, 'sinCopri');
  T('e si copre con «Pronto»', !(await vedo()) && (await J(() => S.R.occhi === 3)));
  await J(() => {
    S.sin.vedi = 15;
    start('sintonia');
    ACT.sinVia();
    ACT.sinCop(String(S.R.due[0]));
    ACT.sinMostra();
    G.sintonia.end(S.R);
  });
  T('quindici secondi', await J(() => left() === 15));
  await J(() => (ACT.sinCopri(), render()));
  await L.premi(p, 'sinDetta');
  T('poi si sposta la lancetta', await J(() => S.R.s === 3 && /Trascinate/.test(app.innerText)));
  await J(() => (ACT.sinNulla(), render()));
  T('indizio che non vale: si ricomincia coperti', await J(() => S.R.s === 0 && !S.R.tv && !S.R.occhi));
  await p.context().close();
  // con i telefoni, scelto prima: dal telefono si fa tutto e si dice agli altri quando girarsi
  const q = await L.tv(b, { clock: false }),
    K = (f, x) => q.evaluate(f, x),
    cod = await K(() => ((S.sound = false), S.net.codice)),
    tel = await Promise.all(
      NOMI.slice(0, 4).map(async (n, i) => {
        const f = await L.phone(b, cod, n, { bot: false, ...(i ? {} : { vp: { width: 320, height: 568 } }) });
        await f.waitForSelector('#nome');
        await f.fill('#nome', n);
        await f.click('form .btn.pri');
        await f.click('text=Va bene così');
        return f;
      }),
    );
  await q.waitForFunction(() => S.people.filter(x => x.tel).length === 4);
  await K(() => (makeTeams(2), (S.sin.dove = 'tel'), partenza('sintonia'), render()));
  // «Lo do io»: il turno se lo prende un compagno, dal suo telefono
  const di = async f => tel[NOMI.indexOf(await K(f))];
  let comp = await di(() => name(sinGira(S.R)[0].id));
  await comp.click('text=Lo do io');
  T(
    'un compagno si prende il turno',
    await comp
      .waitForFunction(() => /Dai tu/.test(m.innerText), null, { timeout: 5000 })
      .then(
        () => 1,
        () => 0,
      ),
  );
  T(
    'e vale una volta sola',
    await K(() => Object.values(S.turns.sintonia).filter(x => x === 1).length === 1),
    await K(() => S.turns.sintonia),
  );
  T('con i telefoni quel tempo non si chiede', await K(() => !G.sintonia.opz().some(x => x[0] === 'Quanto resta scoperto')));
  await K(() => ((S.sin.dove = 'tv'), (S.sin.vedi = 0), start('sintonia'), render()));
  const da = await di(() => name(S.R.ps[0])),
    altri = tel.filter(f => f !== da);
  await da.click('button:has-text("Pronto")');
  await da.locator('.coppie button').first().click();
  await da.waitForFunction(() => /Fai girare tutti/.test(m.innerText));
  await altri[0].waitForFunction(() => /Girati!/.test(m.innerText));
  await att(1500);
  await da.screenshot({ path: `${OUT}/c6_da.png` });
  await altri[0].screenshot({ path: `${OUT}/c6_altro.png` });
  await da.click('text=Mostra il bersaglio');
  await q.waitForSelector('.qbers', { timeout: 7000 });
  T(
    'il bersaglio non va su nessun telefono',
    await K(() => !JSON.stringify(Object.keys(S.phones).map(t => Tel.schermo(t))).includes('"bt"')),
  );
  await da.click('button:has-text("Pronto, copri")');
  await altri[0].waitForFunction(() => /Puoi guardare/.test(m.innerText));
  T('coperto dal telefono', await K(() => !document.querySelector('.qbers')));
  await da.waitForFunction(() => schermo.f === 'indizio');
  await att(700);
  await da.screenshot({ path: `${OUT}/c7_da.png` });
  await da.fill('#ind', 'Il pandoro della zia');
  await da.click('.manda');
  await q.waitForFunction(() => S.R.s === 3 && /pandoro/.test(S.R.ind));
  await q.context().close();
};

const telefoni = async b => {
  const p = await L.tv(b, { clock: false });
  await p.evaluate(() => (S.sound = false));
  const cod = await p.evaluate(() => S.net.codice),
    tel = [];
  for (let i = 0; i < 6; i++) {
    tel.push(await L.phone(b, cod, NOMI[i], { bot: false, ...(i === 5 ? { vp: { width: 320, height: 568 } } : {}) }));
    const f = tel[i];
    await f.waitForSelector('#nome');
    await f.fill('#nome', NOMI[i]);
    await f.click('form .btn.pri');
    await p.waitForFunction(n => S.people.some(x => x.name === n && x.tel), NOMI[i], { timeout: 20000 });
    await f.click('text=Va bene così');
  }
  const foto = async (k, chi) => {
    await att(1600);
    await p.screenshot({ path: `${OUT}/${k}_tv.png` });
    for (const [n, f] of Object.entries(chi || {})) await f.screenshot({ path: `${OUT}/${k}_${n}.png` });
  };
  await p.evaluate(() => {
    makeTeams(3);
    S.teams.forEach((t, i) => (t.name = ['Renne', 'Elfi', 'Panettoni'][i]));
    apri('sintonia');
    render();
  });
  await foto('0prima');
  await p.evaluate(() => {
    partenza('sintonia');
    render();
  });
  const di = async f => tel[NOMI.indexOf(await p.evaluate(f))],
    vede = (f, v, t = 8000) => f.waitForFunction(v => schermo?.f === v, v, { timeout: t });
  const da = await di(() => name(S.R.ps[0])),
    mio = await di(() => name(sinGira(S.R)[0].id)),
    alt = await di(() => name(team(sinAltri(S.R)[0].id)[0].id)),
    alt2 = await di(() => name(team(sinAltri(S.R)[1].id)[0].id));
  await da.waitForFunction(() => /Dai tu/.test(m.innerText));
  await foto('1chi', { da, mio, alt });
  await da.click('.btn.pri');
  await vede(da, 'coppia');
  await foto('2coppia', { da });
  await da.locator('.coppie button').first().click();
  await vede(da, 'indizio');
  await foto('3bersaglio', { da, mio });
  // un indizio con dentro una parola della coppia: prima avvisa, la seconda volta passa
  const vietata = await da.evaluate(() => schermo.a.split(' ').sort((a, b) => b.length - a.length)[0]);
  await da.fill('#ind', vietata + ' 7');
  await da.click('.manda');
  await att(300);
  T('avvisa se l’indizio non vale', await da.evaluate(() => /Cambialo/.test(m.innerText)));
  T('e non lo manda', await p.evaluate(() => S.R.s === 2));
  await da.fill('#ind', 'Il pandoro della zia');
  await da.click('.manda');
  await vede(mio, 'muove');
  await vede(da, 'guarda');
  T('l’indizio è sulla TV', await p.evaluate(() => /pandoro della zia/.test(app.innerText)));
  await foto('4muove', { da, mio, alt });
  // la lancetta con il dito, passo per passo: quanto ci mette ad arrivare sulla TV
  const q = await mio.locator('.manop').boundingBox(),
    [x, y] = [q.x + q.width / 2, q.y + q.height * 0.35],
    prima = await p.evaluate(() => S.R.lan);
  const cdp = await mio.context().newCDPSession(mio),
    dito = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await dito('touchStart', x, y);
  await dito('touchMove', x + 14, y);
  // le due pagine hanno lo stesso orologio: si segna quando il telefono la muove e quando la TV la mette lì
  await mio.evaluate(() => {
    window.segni = [];
    Manopola.dove = (g => () => {
      const m = g();
      segni.push([m.p, Date.now()]);
      return m;
    })(Manopola.dove);
  });
  await p.evaluate(() => {
    window.segni = [];
    Lancetta.metti = (g => (R, id, n) => (g(R, id, n), segni.push([n, Date.now()])))(Lancetta.metti);
  });
  for (let i = 1; i <= 25; i++) {
    await dito('touchMove', x + 14 + i * 4, y + i);
    await att(40);
  }
  await att(250);
  const suTv = new Map(await p.evaluate(() => segni)),
    fatti = (await mio.evaluate(() => segni)).slice(1),
    tempi = fatti.filter(([n]) => suTv.has(n)).map(([n, t]) => suTv.get(n) - t);
  T('la TV riceve ogni movimento', tempi.length >= fatti.length * 0.9 && tempi.length > 15, [tempi.length, fatti.length]);
  T('si vede chi la sposta', await p.evaluate(() => /La sposta/.test($('#sinchi').innerText)));
  await foto('5dito', { mio, da });
  T('la lancetta si è mossa a destra', (await p.evaluate(() => S.R.lan)) > prima + 100);
  T('sulla TV e sul telefono sta nello stesso punto', await p.evaluate(() => Math.abs(Lancetta.vista - S.R.lan) < 2));
  T(
    'chi ha dato l’indizio la vede muoversi',
    await da
      .waitForFunction(n => Math.abs(Manopola.n - n) < 3, await p.evaluate(() => S.R.lan), { timeout: 3000 })
      .then(
        () => 1,
        () => 0,
      ),
  );
  await dito('touchEnd');
  await att(400);
  T('lasciata, resta lì e nessuno la tiene', await p.evaluate(() => Lancetta.chi === null));
  tempi.sort((a, b) => a - b);
  console.log(
    `  dal dito alla TV: metà delle volte entro ${tempi[tempi.length >> 1]} ms, sempre entro ${tempi.at(-1)} ms; filo diretto: ${await mio.evaluate(() => !!Manopola.filo?.pronto)}`,
  );
  T('in diretta', tempi[tempi.length >> 1] < 150, tempi);
  // la rete non lascia aprire il filo diretto: passa dai messaggi di sempre, un po' più lenta ma in diretta
  await mio.evaluate(() => {
    Manopola.chiudi();
    Manopola.provo = true;
    segni.length = 0;
  });
  await p.evaluate(() => (segni.length = 0));
  await dito('touchStart', x, y);
  for (let i = 1; i <= 25; i++) {
    await dito('touchMove', x - 10 - i * 4, y);
    await att(40);
  }
  await att(400);
  const lenti = new Map(await mio.evaluate(() => segni)),
    giri = (await p.evaluate(() => segni)).filter(([n]) => lenti.has(n)).map(([n, t]) => t - lenti.get(n));
  await dito('touchEnd');
  console.log(`  senza filo diretto: ${giri.length} movimenti in un secondo, il più lento dopo ${Math.max(...giri)} ms`);
  T('anche senza filo diretto si muove in diretta', giri.length >= 7 && Math.max(...giri) < 400, giri);
  T('e arriva dove l’ho lasciata', await p.evaluate(n => S.R.lan === n, await mio.evaluate(() => Manopola.meta)));
  await att(1300);
  // un tocco secco la porta lì
  await dito('touchStart', q.x + q.width * 0.2, q.y + q.height * 0.5);
  await dito('touchEnd');
  await p.waitForFunction(() => S.R.lan < 700, null, { timeout: 3000 });
  // chi non c'entra non può spostarla
  await alt.evaluate(k => spedisci({ t: 'lan', k, p: 1700, n: Date.now() + 9e6 }), await p.evaluate(() => sinK(S.R)));
  await da.evaluate(k => spedisci({ t: 'lan', k, p: 1700, n: Date.now() + 9e6 }), await p.evaluate(() => sinK(S.R)));
  await att(400);
  T('altri telefoni non la spostano', await p.evaluate(() => S.R.lan < 700));
  // due compagni insieme: vale il primo
  await p.evaluate(() => {
    Lancetta.chi = 'tv';
    Lancetta.da = Date.now();
    Lancetta.dillo(S.R);
  });
  await mio
    .waitForFunction(() => Manopola.altri(), null, { timeout: 2000 })
    .catch(() => note('SINTONIA', 'non sa che la sposta un altro'));
  T('quando la sposta un altro il telefono aspetta', await mio.evaluate(() => /La spostano dalla TV/.test(m.innerText)));
  await att(1500);
  await mio.click('.btn.pri');
  await p.waitForFunction(() => S.R.s === 4);
  await foto('6ferma', { mio });
  await dito('touchStart', x, y);
  await dito('touchMove', x + 30, y);
  await p
    .waitForFunction(() => S.R.s === 3, null, { timeout: 2000 })
    .catch(() => note('SINTONIA', 'spostarla non ferma il conto alla rovescia'));
  await dito('touchEnd');
  await att(300);
  await mio.click('.btn.pri');
  await p.waitForFunction(() => S.R.s === 5, null, { timeout: 6000 });
  await vede(alt, 'lato');
  await foto('7lato', { alt, mio, da });
  await alt.locator('.manlati .btn').nth(1).click();
  await p.waitForFunction(() => Object.values(S.R.lr).length === 1);
  T('con tre squadre la TV non dice che lato', await p.evaluate(() => !app.querySelector('.sindetto, .sinsc .btn.ok')));
  await alt2.locator('.manlati .btn').nth(0).click();
  await da.waitForSelector('.btn.grande');
  await foto('8pronto', { alt, da });
  await p.evaluate(() => {
    S.R.t = Math.max(0, S.R.lan - 85);
  });
  T('il bersaglio non è nella pagina della TV', await p.evaluate(() => !document.querySelector('.qbers')));
  await da.click('.btn.grande');
  await p.waitForFunction(() => S.R.s === 6);
  await att(2200);
  await foto('9scoperto', { da, alt, alt2, mio });
  T(
    '3 punti e 1 a chi ha detto sinistra',
    await p.evaluate(() => S.R.esito.v === 3 && Object.values(S.R.esito.d).sort().join() === '1,3'),
    await p.evaluate(() => S.R.esito),
  );
  // la partita continua anche se il telefono di chi dà l'indizio si spegne: ne presta uno un altro
  await L.premi(p, 'sinN');
  const da2 = await di(() => name(S.R.ps[0]));
  await da2.context().close();
  await att(500);
  await p.evaluate(() => {
    P(S.R.ps[0]).senza = true;
    render();
  });
  const presta = await di(() => name(sinPorta(S.R).su[0]));
  T('il telefono in prestito è di un’altra squadra', await p.evaluate(() => P(sinPorta(S.R).su[0]).team !== S.R.team));
  await presta.waitForFunction(() => /Passa il telefono/.test(m.innerText));
  await foto('10presta', { presta });
  T(
    'prima di «Sono io» il bersaglio non parte',
    await p.evaluate(() => !JSON.stringify(Object.keys(S.phones).map(t => Tel.schermo(t))).includes('"bt"')),
  );
  await presta.click('.btn.pri');
  await vede(presta, 'coppia');
  await p.context().close();
};

// quello che si vede è quello che si prende: lo spicchio acceso, il numero sul perno, la scritta e i punti segnati, con la lancetta
// in ogni posizione vicino ai confini, a squadre e tutti insieme
const visto = async b => {
  const p = await serata(b, 6, 2, { vp: { width: 1366, height: 768 } });
  for (const ins of [0, 1]) {
    const no = await p.evaluate(ins => {
      const r = [];
      for (const w of ['stretto', 'normale', 'largo'])
        for (const t of [0, 40, 900, 1333, 1800])
          for (const k of [-3, -2.5, -1.5, -0.5, 0, 0.5, 1.5, 2.5, 3])
            for (const di of [-7, -5, -4, 0, 4, 5, 7]) {
              Object.assign(S.sin, { m: ins ? 'insieme' : 'squadre', w, lato: 0, p: 15 });
              start('sintonia');
              const R = S.R,
                n = Math.round(t + k * R.w + di);
              if (n < 0 || n > 1800) continue;
              Object.assign(R, { s: 5, t, lan: n });
              const prima = ins ? R.tot : R.pt[R.team],
                coppie = R.carte;
              ACT.sinScopri('ora');
              render();
              const presi = (ins ? R.tot : R.pt[R.team]) - prima,
                su = document.querySelectorAll('.qbers .preso'),
                q = su[0]?.querySelector('text')?.textContent, // vicino ai bordi lo spicchio non ha il numero
                perno = document.querySelector('.qvale text').textContent,
                scritta = document.querySelector('.sinris').textContent,
                gradi = +document.querySelector('.qago').style.transform.match(/-?[\d.]+/)[0],
                // la punta, larga com'è disegnata, tocca davvero lo spicchio acceso e nessuno che valga di più
                di4 = Math.max(0, Math.abs(n - t) - 5),
                tocca = di4 <= R.w / 2 ? 4 : di4 <= R.w * 1.5 ? 3 : di4 <= R.w * 2.5 ? 2 : 0,
                vale = ins && tocca === 4 ? 3 : tocca;
              if (
                presi !== vale ||
                +perno !== presi ||
                (q != null && +q !== presi) ||
                su.length !== (presi ? 1 : 0) ||
                !scritta.includes(presi ? `${presi} punti` : 'Fuori') ||
                Math.abs(gradi - (n / 10 - 90)) > 0.02 ||
                (!!ins && tocca === 4) !== R.carte > coppie ||
                (ins && document.querySelectorAll('.qstella').length !== (t > 25 && t < 1775 ? 1 : 0))
              )
                r.push([w, t, n, presi, perno, q, scritta, gradi]);
            }
      return r;
    }, ins);
    T(`si prende quello che si vede (${ins ? 'tutti insieme' : 'squadre'})`, !no.length, no.slice(0, 3));
    await p.evaluate(ins => {
      Object.assign(S.sin, { m: ins ? 'insieme' : 'squadre', w: 'normale' });
      start('sintonia');
      Object.assign(S.R, { s: 5, t: 1100, lan: 1090, ind: 'Il pandoro della zia' });
      ACT.sinScopri('ora');
      render();
    }, ins);
    await att(300);
    await p.screenshot({ path: `${OUT}/v${ins}.png` });
  }
  await p.context().close();
};

// la lancetta sotto il dito, la rete che perde messaggi, la TV lenta
const dito = async b => {
  const p = await L.tv(b, { clock: false }),
    cod = await p.evaluate(() => ((S.sound = false), S.net.codice)),
    tel = [];
  for (let i = 0; i < 3; i++) {
    const f = await L.phone(b, cod, NOMI[i], { bot: false, ...(i ? {} : { vp: { width: 390, height: 844 } }) });
    await f.waitForSelector('#nome');
    await f.fill('#nome', NOMI[i]);
    await f.click('form .btn.pri');
    await p.waitForFunction(n => S.people.some(x => x.name === n && x.tel), NOMI[i], { timeout: 20000 });
    await f.click('text=Va bene così');
    tel.push(f);
  }
  // si arriva alla lancetta; muove il primo telefono
  const pronti = () =>
    p.evaluate(() => {
      start('sintonia');
      S.R.ps = [S.people[2].id];
      Object.assign(S.R, { s: 2, ind: 'Il pandoro della zia', t: 900 });
      ACT.sinDetta();
      render();
    });
  await p.evaluate(() => (S.sin.dove = 'tel'));
  await pronti();
  const [io, altro] = tel,
    cdp = await io.context().newCDPSession(io),
    tocca = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
    dove = async f => f.evaluate(() => Manopola.n);
  await io.waitForFunction(() => schermo?.f === 'muove');
  await att(800);
  const q = await io.locator('.manop .quadrante').boundingBox(),
    s = q.width / 1000,
    [cx, cy] = [q.x + 500 * s, q.y + 500 * s],
    punto = (n, r = 380) => [cx - r * s * Math.cos((n / 1800) * Math.PI), cy - r * s * Math.sin((n / 1800) * Math.PI)];
  // presa lontano: raggiunge il dito e poi ci resta sotto, per tutto l'arco
  const lontano = [];
  await tocca('touchStart', ...punto(200));
  for (let n = 200; n <= 1700; n += 25) {
    await tocca('touchMove', ...punto(n));
    await att(16);
    if (n > 700) lontano.push(Math.abs((await dove(io)) - n));
  }
  T('la lancetta sta sotto il dito', Math.max(...lontano) < 40, lontano);
  await att(150);
  T('e ci si ferma esattamente', Math.abs((await dove(io)) - 1700) < 6, await dove(io));
  // si continua sotto il quadrante e si torna su: resta alla fine e riparte subito
  await tocca('touchMove', cx + 380 * s, cy + 60 * s);
  await att(300);
  const giu = await dove(io);
  await tocca('touchMove', ...punto(1500));
  await att(400);
  T('sotto il quadrante resta alla fine, poi riparte', giu === 1800 && Math.abs((await dove(io)) - 1500) < 8, [
    giu,
    await dove(io),
  ]);
  await tocca('touchEnd');
  await att(300);
  T('sulla TV è allo stesso punto', (await p.evaluate(() => S.R.lan)) === (await io.evaluate(() => Manopola.meta)));
  // presa vicino non salta
  await tocca('touchStart', ...punto(1420));
  await tocca('touchMove', ...punto(1460));
  await att(80);
  const vicino = await dove(io);
  await tocca('touchEnd');
  T('presa vicino non salta', Math.abs(vicino - 1540) < 8, vicino);
  // dal perno in giù conta quanto ci si sposta di lato, senza salti da una parte all'altra
  const prima = await dove(io),
    passi = [];
  await tocca('touchStart', cx + 100 * s, cy + 30 * s);
  for (let i = 1; i <= 20; i++) {
    await tocca('touchMove', cx + (100 - i * 20) * s, cy + 30 * s);
    await att(16);
    passi.push(await dove(io));
  }
  await tocca('touchEnd');
  T(
    'sotto il perno scorre senza salti',
    passi.every((x, i) => !i || passi[i - 1] - x < 120) && prima - passi.at(-1) > 500,
    passi.map(Math.round),
  );
  await att(400);
  // l'ultimo movimento si perde e subito dopo si tocca «Fermiamola qui»: vale dove la vede chi la ferma
  await io.evaluate(() => {
    Manopola.chiudi();
    Manopola.provo = true;
    window.persi = 0;
    const passa = rete.manda.bind(rete);
    window.provaRiapri = () => (rete.manda = passa);
    rete.manda = (...x) => {
      persi++; // la rete è giù: non parte niente
    };
  });
  const lanPrima = await p.evaluate(() => S.R.lan);
  await tocca('touchStart', ...punto(500));
  await tocca('touchMove', ...punto(480));
  await att(300);
  await tocca('touchEnd');
  await io.click('.btn.pri');
  await att(200);
  T('la TV non ha ancora saputo niente', (await p.evaluate(() => S.R.lan)) === lanPrima && (await io.evaluate(() => persi > 1)), [
    lanPrima,
    await p.evaluate(() => [S.R.lan, S.R.s]),
    await io.evaluate(() => [persi, Manopola.meta, !!Manopola.filo]),
  ]);
  await io.evaluate(() => provaRiapri());
  await p.waitForFunction(() => S.R.s === 4, null, { timeout: 5000 });
  const mio = await io.evaluate(() => Manopola.meta);
  T(
    'un messaggio perso non la lascia in un altro punto',
    (await p.evaluate(() => S.R.lan)) === mio && Math.abs(mio - 480) < 10,
    mio,
  );
  await p.waitForFunction(() => S.R.s === 5, null, { timeout: 5000 });
  await att(600);
  T(
    'ferma: tutti gli schermi la vedono nello stesso punto',
    (await p.evaluate(() => Lancetta.vista === S.R.lan)) && (await Promise.all(tel.map(dove))).every(x => x === mio),
    [mio, ...(await Promise.all(tel.map(dove)))],
  );
  // si ferma il tempo mentre la sto ancora trascinando: vale quello della TV, anche sul mio telefono
  await pronti();
  await io.waitForFunction(() => schermo?.f === 'muove' && schermo.k === Manopola.k.slice(0, -5));
  await att(500);
  await tocca('touchStart', ...punto(900));
  for (let n = 900; n < 1300; n += 20) {
    await tocca('touchMove', ...punto(n));
    await att(16);
  }
  await p.evaluate(() => (G.sintonia.end(S.R), render()));
  await tocca('touchMove', ...punto(1600));
  await att(100);
  await tocca('touchEnd');
  await io.waitForFunction(() => schermo?.f === 'ferma');
  await att(700);
  T('finito il tempo il telefono mostra dov’è sulla TV', (await dove(io)) === (await p.evaluate(() => S.R.lan)));
  // un compagno la muove con i soli messaggi, a scatti irregolari, e la TV è lenta: deve scorrere, senza tornare indietro né fermarsi
  await pronti();
  await io.waitForFunction(() => schermo?.f === 'muove');
  await att(500);
  const lento = await p.context().newCDPSession(p);
  await lento.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.evaluate(() => {
    window.pos = [];
    const g = Quadrante.muovi;
    Quadrante.muovi = (e, n) => (pos.push([performance.now(), n]), g(e, n));
  });
  await io.evaluate(async () => {
    Manopola.chiudi();
    Manopola.provo = true;
    const passa = rete.manda.bind(rete);
    rete.manda = (...x) => setTimeout(passa, 20 + Math.random() * 70, ...x);
    for (let n = 300; n <= 1500; n += 10) {
      Manopola.muove(n, n === 1500);
      await new Promise(ok => setTimeout(ok, 16));
    }
  });
  await att(700);
  const pos = await p.evaluate(() => pos),
    // da quando ha raggiunto il punto di partenza
    via = pos.slice(pos.findIndex(([, n]) => n <= 420 && n >= 300) + 1).filter(([, n]) => n > 450),
    salti = via.slice(1).map(([t, n], i) => [t - via[i][0], n - via[i][1]]),
    veloce = salti.filter(([t]) => t > 5).map(([t, n]) => n / t); // decimi di grado per millesimo: il dito va a circa 0,6
  console.log(
    `  TV lenta, rete a scatti: ${via.length} posizioni disegnate, fotogramma più lungo ${Math.round(Math.max(...salti.map(x => x[0])))} ms, velocità da ${Math.min(...veloce).toFixed(2)} a ${Math.max(...veloce).toFixed(2)}`,
  );
  T(
    'sulla TV lenta non torna mai indietro',
    salti.every(([, n]) => n >= -1),
    salti,
  );
  T('e non fa scatti', Math.max(...veloce) < 3, veloce);
  T('arriva dove l’ha lasciata', await p.evaluate(() => S.R.lan === 1500 && Lancetta.vista === 1500));
  // sul telefono si ferma dolcemente: gli ultimi centesimi di grado possono cadere dopo il momento della misura, ma ci deve arrivare
  for (let i = 0; i < 20 && (await dove(altro)) !== 1500; i++) await att(50);
  T('anche per il compagno', (await dove(altro)) === 1500, await dove(altro));
  await p.context().close();
};

const misure = async b => {
  const casi = [
    [1920, 1080, 6, 2, 'dark'],
    [1366, 768, 6, 2, 'light'],
    [1366, 768, 30, 3, 'dark'],
    [1920, 1080, 30, 15, 'dark'],
    [1366, 768, 30, 6, 'light'],
    [1280, 720, 12, 2, 'dark'],
    [820, 1180, 12, 2, 'dark'],
    [390, 760, 8, 2, 'dark'],
    [1366, 768, 9, 0, 'dark'],
  ];
  const uno = async ([w, h, n, sq, tema]) => {
    const p = await serata(b, n, sq, { vp: { width: w, height: h } }),
      nome = `${w}x${h}_${n}_${sq}`;
    await p.evaluate(
      ([t, sq]) => {
        S.tema = t;
        S.sin.m = sq ? 'squadre' : 'insieme';
        S.teams.forEach((t, i) => i < 2 && (t.name = ['Quelli del pandoro', 'Zampognari stonati'][i]));
      },
      [tema, sq],
    );
    const guarda = async (k, f) => {
      await p.evaluate(f);
      await att(60);
      const no = await p.evaluate(() => {
        const r = [],
          d = document.scrollingElement;
        if (d.scrollWidth > innerWidth + 1) r.push('largo ' + d.scrollWidth);
        if (innerWidth > 1000 && d.scrollHeight > innerHeight + 1 && document.querySelector('.sinquadro'))
          r.push('alto ' + d.scrollHeight);
        const q = document.querySelector('#sinq')?.getBoundingClientRect();
        if (q && innerWidth > 1000 && q.width < innerHeight * 0.44) r.push('quadrante piccolo ' + Math.round(q.width));
        document.querySelectorAll('#app *').forEach(e => {
          const b = e.getBoundingClientRect();
          if (
            !e.children.length &&
            e.textContent.trim() &&
            b.width &&
            (b.left < -1 ||
              b.right > innerWidth + 1 ||
              (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !e.closest('.av,svg')))
          )
            r.push('fuori: ' + e.textContent.slice(0, 30));
        });
        return r;
      });
      // quindici squadre senza nemmeno un telefono: trenta pulsanti, la pagina può scorrere
      if (sq === 15 && k === '6') no.splice(0);
      T(`${nome} ${k}`, !no.length, no.slice(0, 3));
      await p.screenshot({ path: `${OUT}/m_${nome}_${k}.png` });
    };
    // la coppia più lunga e un indizio lungo
    const LUNGA = `S.R.i = TESTI.sintonia.reduce((a, x, i) => (x.a.length + x.b.length > TESTI.sintonia[a].a.length + TESTI.sintonia[a].b.length ? i : a), 0);`;
    await guarda('0', `apri('sintonia'); render()`);
    // un telefono finto per chi dà l'indizio: gli altri fanno dal computer, il caso con più pulsanti
    await p.evaluate(
      `start('sintonia'); { const q = P(S.R.ps[0]); q.tel = 'FINTO'; S.phones.FINTO = { pid: q.id, q: 0 }; } render()`,
    );
    await guarda('1', `render()`);
    await guarda('2', `ACT.sinVia(); render()`);
    await guarda('3', `S.R.s = 2; ${LUNGA} render()`);
    await guarda(
      '4',
      `S.tempi.sintonia = 90; S.R.ind = 'Il cugino che vende gli aspirapolvere a Natale'; ACT.sinDetta(); S.R.lan = 620; Lancetta.vista = 620; render()`,
    );
    await guarda('5', `ACT.sinConf(); render()`);
    await guarda('6', `G.sintonia.end(S.R); sinAltri(S.R).forEach((t, i) => i % 3 && ACT.sinLato(t.id + '|s')); render()`);
    await guarda('7', `S.R.t = 700; ACT.sinScopri('ora'); render()`);
    await guarda(
      '8',
      `S.R.ord.forEach((t, i) => (S.R.pt[t] = i ? 4 : 11)); S.R.carte = S.R.fatte; ACT.sinN(); $$ = document.querySelector('#festa'); render()`.replace(
        /\$\$ = [^;]+;/,
        '',
      ),
    );
    await p.context().close();
  };
  // tre alla volta
  while (casi.length) await Promise.all(casi.splice(0, 3).map(uno));
};

(async () => {
  const b = await L.chromium.launch();
  if (SOLO.includes('regole')) await regole(b);
  if (SOLO.includes('coperto')) await coperto(b);
  if (SOLO.includes('visto')) await visto(b);
  if (SOLO.includes('dito')) await dito(b);
  if (SOLO.includes('telefoni')) await telefoni(b);
  if (SOLO.includes('misure')) await misure(b);
  await b.close();
  console.log(L.err.length ? `!! ${L.err.length} errori` : `Sintonia: tutto a posto, ${fatte} controlli`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  process.exit(1);
});
