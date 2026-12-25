// foto di schermate chiave a varie misure, chiaro e scuro, con testi lunghi
const L = require('./lib'),
  fs = require('fs');
const { NOMI, att } = L;
const [W, H, TEMA, N] = [+process.argv[2], +process.argv[3], process.argv[4], +process.argv[5]];
const O = `${__dirname}/out/v_${W}_${TEMA}`;
fs.mkdirSync(O, { recursive: true });
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { vp: { width: W, height: H }, calm: 1 });
  await p.evaluate(
    ([n, t]) => {
      S.tema = t;
      n.forEach((x, i) => {
        const id = entra(x, i % 3 == 0);
        P(id).pts = (i * 7) % 23;
        if (i % 5) P(id).tel = 'X' + i;
        if (i % 4) P(id).av = Avatar.caso();
      });
      Tel.pazienza = 1e9;
      S.view = 'home';
      render();
    },
    [NOMI.slice(0, N), TEMA],
  );
  const f = async (n, fn) => {
    // una scena che non si apre più si segna, e si va avanti con le altre
    const no = await p.evaluate(fn).then(
      () => '',
      e => e.message.split('\n')[0],
    );
    if (no) return void L.note('SCENA', `${n}: ${no}`);
    if (process.argv[6] && !new RegExp(process.argv[6]).test(n)) return;
    await att(120);
    const o = await p.evaluate(() => {
      const r = [],
        d = document.scrollingElement;
      if (d.scrollHeight > innerHeight + 1) r.push('alto ' + d.scrollHeight);
      if (d.scrollWidth > innerWidth) r.push('largo');
      document.querySelectorAll('#app *,#top *,#side *,#shot *,#regole *').forEach(e => {
        if (e.children.length || !e.textContent.trim() || e.classList.contains('av')) return;
        const q = e.getBoundingClientRect();
        if (!q.width) return;
        if (q.left < -1 || q.right > innerWidth + 1) r.push('fuori:' + e.textContent.slice(0, 30));
        if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline')
          r.push('taglio:' + e.textContent.slice(0, 30));
      });
      const pr = document.querySelector('#app .pri');
      if (pr && pr.getBoundingClientRect().bottom > innerHeight) r.push('PULSANTE sotto');
      return r.slice(0, 5);
    });
    await p.screenshot({ path: `${O}/${n}.png` });
    if (o.length) console.log(W, n, o.join(' | '));
  };
  await f('01home', () => {
    render();
  });
  for (const k of ['ridere', 'quiz', 'natale', 'tutti']) await f('01home' + k, `S.cat='${k}';render()`);
  await p.evaluate(() => (S.cat = ''));
  await f('02score', () => {
    makeTeams(3);
    S.view = 'score';
    S.log = [
      { t: 'Vero o falso', d: {}, x: 'Marco, Giulia e Luca +1' },
      { t: 'Briscola', d: {}, x: 'Sara +2' },
    ];
    render();
  });
  await f('03teams', () => {
    S.view = 'teams';
    render();
  });
  await f('03teamsn', () => {
    makeTeams(Math.min(8, (here().length / 2) | 0));
    ACT.scelto('p3');
    render();
  });
  await f('03teamsv', () => {
    makeTeams(4, true);
    render();
  });
  await f('03teams0', () => {
    S.teams = [];
    render();
  });
  await f('04fine', () => {
    ACT.fine();
    S.spinF = 0;
    render();
  });
  await f('05libero', () => {
    S.view = 'libero';
    S.libero.sel = ['p1', 'p3'];
    S.libero.t = 'Saltacavallo';
    render();
  });
  await f('06santa', () => {
    S.view = 'santa';
    S.santa = null;
    render();
  });
  await f('07santa1', () => {
    ACT.santa('pacco');
    santaNext();
    render();
  });
  await f('08santa2', () => {
    S.santa.st = 1;
    render();
  });
  await f('09santafine', () => {
    const s = S.santa;
    s.o.forEach((i, k) => (s.v[i] = { v: 40 + k * 2, g: s.from[i] }));
    s.k = s.o.length;
    render();
  });
  await f('10santaread', () => {
    ACT.santa('segreto');
    render();
  });
  await f('11side', () => {
    S.santa = null;
    S.view = 'home';
    side = true;
    render();
  });
  await f('11impo', () => {
    side = 'impo';
    render();
  });
  await f('11av', () => {
    avTab = 1;
    ACT.avE('p2');
    render();
  });
  await f('12shot', () => {
    side = false;
    avEd = '';
    shotOn = { t: 'Shottino in compagnia per', ids: ['p1', 'p5', 'p7', 'p9', 'p25'].filter(P) };
    render();
  });
  await f('13shotpen', () => {
    shotOn = {
      t: 'Salvo! Niente shottino per',
      ids: ['p2'],
      pen: TESTI.penitenze.reduce((a, x) => (x.t.length > a.length ? x.t : a), ''),
    };
    render();
  });
  const lungo = k =>
    `(()=>{shotOn=null;const l=TESTI.${k}.map((x,i)=>[(x.t||'').length+(x.a||'').length+(x.b||'').length+(x.p||'').length+(x.o||[]).join('').length,i]).sort((a,b)=>b[0]-a[0])[0][1];start('${k}');S.R.i=l;S.R.spin=0;render()})()`;
  for (const [i, k] of [
    'vero',
    'probabile',
    'lati',
    'soldi',
    'conosci',
    'completa',
    'sfide',
    'emoji',
    'numero',
    'bomba',
  ].entries())
    await f(`2${i}${k}`, lungo(k));
  await f('30lupus', () => {
    start('lupus');
    render();
  });
  await f('31lupusnarr', () => {
    S.lup.modo = 'narr';
    render();
  });
  await f('32regole', () => {
    start('lupus');
    render();
    ACT.regole();
  });
  await p.evaluate(() => document.querySelector('#regole').close());
  // giochi con le caselle
  await f('40chi', () => {
    makeTeams(3);
    start('chi');
    S.chiMiei = ['Zia Pina', 'Il prof di latino'];
    render();
  });
  await f('42chisegreti', () => {
    ACT.chiG();
    render();
  });
  await f('43chigioco', () => {
    ACT.chiVia();
    const R = S.R;
    R.via[R.sq[0]] = [1, 4, 5, 9, 17];
    R.via[R.sq[1]] = [2, 4];
    ACT.chiH();
    render();
  });
  await f('44chiesito', () => {
    chiProva(S.R, 3);
    render();
  });
  await f('45navale', () => {
    start('navale');
    render();
  });
  await f('46navi', () => {
    S.R.fmt = 1;
    ACT.navM();
    render();
  });
  await f('47mare', () => {
    ACT.navV();
    const R = S.R;
    for (const i of R.sq) for (let k = 0; k < 24; k++) R.tiri[i].push((k * 7) % 64);
    R.f = 'tira';
    render();
  });
  await f('48mare2', () => {
    makeTeams(2);
    start('navale');
    S.R.fmt = 1;
    ACT.navM();
    ACT.navV();
    const R = S.R;
    navSpara(R, Flotta.celle(R.navi[dopo(R, navTurno(R))][0]).map(([x, y]) => y * 10 + x)[0]);
    render();
  });
  await f('50sap', () => {
    makeTeams(4);
    start('sapientoni');
    ACT.sapK();
    render();
  });
  await f('51saptab', () => {
    S.R.cat = CATEGORIE.map((x, i) => [x.length, i])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 6)
      .map(x => x[1]);
    ACT.sapV();
    S.R.tab[0].f = [0, 1, 4];
    S.R.dop = '';
    render();
  });
  await f('52sapdom', () => {
    ACT.sapQ('1.2');
    S.R.d.i = TESTI.sapientoni.map((x, i) => [x.t.length, i]).sort((a, b) => b[0] - a[0])[0][1];
    render();
  });
  await f('53sappren', () => {
    ACT.sapPr(S.R.sq[1]);
    render();
  });
  await f('54sapris', () => {
    ACT.sapG(1);
    render();
  });
  await f('55sapdoppio', () => {
    S.R.s = 'tab';
    S.R.dop = '2.3';
    ACT.sapQ('2.3');
    render();
  });
  await f('56sapfin', () => {
    S.R.tab.forEach(c => (c.f = [0, 1, 2, 3, 4]));
    sapChiude(S.R);
    render();
  });
  await f('57sapfin2', () => {
    ACT.sapD();
    basta(S.R);
    S.R.s = 'finR';
    S.R.ris[S.R.sq[0]] = 'Una risposta scritta';
    render();
  });
  await f('58sapfine', () => {
    ACT.sapT();
    render();
  });
  await f('60tom', () => {
    start('tombola');
    premi('tombola').on = true;
    render();
  });
  await f('61tomgioco', () => {
    ACT.tomVia();
    S.R.q = 0;
    for (let i = 0; i < 31; i++) tomEstrai(S.R);
    S.R.w = { 0: ['p1', 'p2', 'p5'] };
    S.R.liv = 1;
    render();
  });
  await f('62tomvinto', () => {
    ACT.tomC();
    S.R.sel = ['p2', 'p4'];
    render();
  });
  await f('63tomfine', () => {
    S.R.w = { 0: ['p1'], 1: ['p2', 'p4'], 2: ['p3'], 3: ['p1'], 4: ['p6'] };
    S.R.s = 'fine';
    render();
  });
  await f('64premi', () => {
    S.view = 'premi';
    S.R = null;
    render();
  });
  await f('65bomba', () => {
    start('bomba');
    S.R.modo = 'tel';
    ACT.bombaV();
    render();
  });
  await f('66boom', () => {
    ACT.pausa();
    G.bomba.end(S.R);
    basta(S.R);
    render();
  });
  await f('67cerca', () => {
    S.view = 'home';
    S.R = null;
    S.cat = 'squadre';
    render();
  });
  await f('33lativoto', () => {
    start('lati');
    ACT.voti();
    here()
      .slice(0, 9)
      .forEach((x, i) => (S.R.b.v[x.id] = i % 2 ? 'a' : 'b'));
    S.R.man = here().find(x => !x.tel).id;
    render();
  });
  await f('34completa', () => {
    start('completa');
    ACT.voti();
    here().forEach(
      (x, i) =>
        (S.R.b.v[x.id] = 'Risposta abbastanza lunga scritta da qualcuno che voleva fare ridere tutti '.slice(0, 30 + i * 2)),
    );
    chiudiVoto();
    render();
  });
  await f('35probvoto', () => {
    start('probabile');
    ACT.prob();
    S.R.man = here().find(x => !x.tel).id;
    render();
  });
  await f('36numero', () => {
    start('numero');
    ACT.numeroV();
    here().forEach((x, i) => (S.R.b.v[x.id] = i * 13));
    chiudiVoto();
    render();
  });
  await f('70meme', () => {
    start('meme');
    render();
  });
  await f('71memescrive', () => {
    S.mem.s = 'caso';
    start('meme');
    render();
  });
  await f('72memeleggi', () => {
    const lunga = 'Quando dici che esci solo per una birra e alle cinque del mattino sei in un’altra regione '.repeat(2);
    here().forEach((x, i) => (S.R.b.v[x.id] = lunga.slice(0, Math.min(90, 34 + i * 5)).trim()));
    chiudiVoto();
    render();
  });
  await f('73memevoto', () => {
    S.R.n = S.R.let.length - 1;
    ACT.memP();
    render();
  });
  await f('74memesvela', () => {
    S.R.ct = { [S.R.let[0]]: 5, [S.R.let[1]]: 4, [S.R.let[2]]: 1 };
    ACT.memV();
    render();
  });
  await f('75memefine', () => {
    premia(S.R);
    render();
  });
  await f('76memerivedi', () => {
    ACT.memR(0);
    render();
  });
  await f('77memescegli', () => {
    S.mem.s = 'uno';
    start('meme');
    render();
  });
  /* i giochi e le scelte del 24 dicembre */
  await f('80tabuprima', () => {
    S.capi = 0;
    apri('tabu');
    render();
  });
  await f('81tabu', () => {
    ACT.avvia();
    render();
  });
  await f('82tabucarta', () => {
    S.segreti = 'gira';
    S.R.s = 2;
    S.R.i = TESTI.tabu.reduce(
      (a, x, i) => (x.t.length + x.v.join('').length > TESTI.tabu[a].t.length + TESTI.tabu[a].v.join('').length ? i : a),
      0,
    );
    clock(60);
    render();
  });
  await f('83tabufine', () => {
    S.R.usc ||= [];
    for (let k = 0; k < 18; k++) ACT.tabuE(['si', 'si', 'no', 'passo'][k % 4]);
    stop();
    S.R.s = 3;
    render();
  });
  for (const m of ['timer', 'crono']) {
    await f(`mimi_${m}_1prima`, `S.mim.m = '${m}'; S.tempi = {}; apri('mimi'); render()`);
    await f(`mimi_${m}_2scelte`, `document.querySelector('.altre')?.click()`);
    await f(`mimi_${m}_3chi`, `start('mimi'); render()`);
    await f(`mimi_${m}_4gioco`, `S.R.s = 2; clock(S.R.max); ACT.mimE('passo'); render()`);
    await f(
      `mimi_${m}_5turno`,
      `for (let k = 0; k < (mimCrono(S.R) ? 0 : 18); k++) S.R.usc.push({ i: deal('mimi'), e: ['si', 'si', 'no', 'passo'][k % 4] });
       stop(); if (mimCrono(S.R)) { ACT.mimE('si'); S.R.ms = 834 } S.R.s = 3; render()`,
    );
    await f(`mimi_${m}_6fine`, `S.R.s = 9; S.R.w = [S.teams[0].id]; render()`);
  }
  await f('84conosci', () => {
    S.segreti = 'tel';
    S.con = 'scrivi';
    start('conosci');
    S.R.i = TESTI.conosci.findIndex(x => !x.o);
    S.R.gr = others(S.R.ps[0]).map((p, i) => ({
      t:
        ['Una pizza intera da sola, davanti al frigo aperto', 'Niente, dorme', 'Chiama l’ex e poi se ne pente per una settimana'][
          i % 3
        ] +
        ' ' +
        i,
      ids: [p.id],
    }));
    S.R.s = 3;
    S.R.sel = [1, 2];
    render();
  });
  await f('85conoscifine', () => {
    ACT.conosciM();
    render();
  });
  await f('86chigioca', () => {
    S.con = 'scegli';
    apri('intesa');
    S.R.chi = 1;
    ACT.saltaG(S.people[2].id);
    render();
  });
  await f('87intesaprima', () => {
    S.R.chi = 0;
    render();
  });
  await f('88capitani', () => {
    apri('trivia');
    ACT.capiS(1);
    render();
  });
  await f('89ocaprima', () => {
    S.capi = 0;
    apri('oca');
    render();
  });
  await f('90oca', () => {
    ACT.avvia();
    render();
  });
  await f('91ocacarta', () => {
    S.R.reg = TESTI.oca.findIndex(x => x.k === 'regola');
    ocaDi(S.R, S.R.t).pos = 7;
    S.R.tab[6] = TESTI.oca.reduce(
      (a, x, i) => ((x.t + (x.alt || '')).length > (TESTI.oca[a].t + (TESTI.oca[a].alt || '')).length ? i : a),
      0,
    );
    S.R.s = 'casella';
    render();
  });
  await f('92ocaregola', () => {
    S.R.s = 'tira';
    render();
  });
  await f('93ocafine', () => {
    ocaDi(S.R, S.R.t).pos = S.R.n;
    S.R.s = 'fine';
    render();
  });
  await f('94dadi', () => {
    ACT.go('dadi');
    render();
  });
  await f('94parole', `S.par.n = 3; ACT.go('parole'); ACT.parN(); render()`);
  await f('95indice', () => {
    S.cat = 'tutti';
    ACT.go('home');
    render();
  });
  await p.evaluate(() => (S.cat = ''));
  await f('96squadre', () => {
    ACT.go('teams');
    render();
  });
  await f('37entra', () => {
    S.R = null;
    S.view = 'entra';
    render();
  });
  console.log(W, TEMA, 'errori', L.err.length);
  await b.close();
})();
