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
      S.view = 'home';
      render();
    },
    [NOMI.slice(0, N), TEMA],
  );
  const f = async (n, fn) => {
    await p.evaluate(fn);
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
  await f('31lupusnarr2', () => {
    ACT.lupW();
    render();
  });
  await f('32regole', () => {
    start('lupus');
    render();
    ACT.regole();
  });
  await p.evaluate(() => document.querySelector('#regole').close());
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
  await f('37entra', () => {
    S.R = null;
    S.view = 'entra';
    render();
  });
  console.log(W, TEMA, 'errori', L.err.length);
  await b.close();
})();
