// Due tocchi veloci sul telefono (js/comune/doppio-tocco.js): su iPhone la pagina non si ingrandisce, e nessun tocco va perso o vale doppio.
// Qui Chromium si finge Safari solo per accendere quel pezzo; che la pagina non si ingrandisca davvero si vede solo su un iPhone.
const L = require('./lib');
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    apri = async iphone => {
      const c = await b.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }),
        p = await c.newPage();
      L.spia(p, 'TEL');
      if (iphone) await p.addInitScript(() => (window.ongesturestart = null));
      await p.goto(L.B + 't.html' + L.Q + '#PROVA');
      await p.evaluate(() => {
        const s = document.createElement('div');
        s.id = 'prova';
        s.style.cssText = 'position:fixed;inset:0;z-index:99;background:#333';
        s.innerHTML =
          '<button id="a" style="position:absolute;left:20px;top:20px;width:150px;height:100px">A</button><button id="b" style="position:absolute;left:220px;top:20px;width:150px;height:100px">B</button><input id="c" style="position:absolute;left:20px;top:200px;width:150px;height:60px">';
        document.body.append(s);
        window.ev = [];
        s.addEventListener('click', e => ev.push('click ' + e.target.id + ' ' + e.detail));
        s.addEventListener('touchend', e => ev.push(e.defaultPrevented ? 'fermato' : 'libero'));
      });
      const cdp = await c.newCDPSession(p),
        t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }),
        tocca = async (x, y, { dura = 0, fino = x } = {}) => {
          await t('touchStart', x, y);
          if (dura) await att(dura);
          if (fino !== x) await t('touchMove', fino, y);
          await t('touchEnd');
        },
        dopo = async () => {
          await att(450);
          return p.evaluate(() => ev.splice(0).join());
        };
      return { p, tocca, dopo, spegni: si => p.evaluate(si => void (document.querySelector('#a').disabled = si), si) };
    };
  const { tocca, dopo, spegni } = await apri(true);
  await tocca(90, 70);
  let x = await dopo();
  T('un tocco solo resta com’è', x === 'libero,click a 1', x);
  for (let i = 0; i < 3; i++) await tocca(90, 70);
  x = await dopo();
  T(
    'tre tocchi veloci: dal secondo Safari non li vede, e i click sono tre',
    x === 'libero,click a 1,click a 1,fermato,click a 1,fermato',
    x,
  );
  await tocca(90, 70);
  await tocca(290, 70);
  x = await dopo();
  T('due tasti diversi: niente da fermare, due click', x === 'libero,click a 1,libero,click b 1', x);
  await spegni(true);
  await tocca(90, 70);
  x = await dopo();
  T('un tasto spento: Safari non lo vede già dal primo tocco, e non preme niente', x === 'fermato', x);
  await spegni(false);
  await tocca(90, 230);
  await tocca(90, 230);
  x = await dopo();
  T('dentro un campo da scrivere il doppio tocco sceglie la parola', !x.includes('fermato'), x);
  await tocca(90, 70);
  await tocca(90, 70, { fino: 180 });
  x = await dopo();
  T('trascinare non è un tocco', x.startsWith('libero,click a 1') && !x.includes('fermato') && x.split('click').length === 2, x);
  const altro = await apri(false);
  await altro.tocca(90, 70);
  await altro.tocca(90, 70);
  x = await altro.dopo();
  T('su Android non cambia niente', !x.includes('fermato') && x.split('click').length === 3, x);
  /* dopo un tocco la pagina aspetta il click, che su un telefono lento arriva tardi. Se i click non arrivano proprio, chi continua a
     toccare in fretta non deve tenerla ferma per sempre: la domanda nuova non apparirebbe più */
  x = await altro.p.evaluate(async () => {
    const e = document.querySelector('#a'),
      L = [];
    for (let i = 0; i < 6; i++) {
      for (const t of ['pointerdown', 'pointerup'])
        e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 90, clientY: 70 }));
      await new Promise(s => setTimeout(s, 200));
      L.push(dito);
    }
    return L;
  });
  T('il primo tocco aspetta il suo click', x[0], x);
  T('se i click non arrivano, dal secondo la pagina non resta ferma', !x.slice(1).includes(true), x);
  await b.close();
  console.log(`doppio-tocco: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e.stack);
  process.exit(1);
});
