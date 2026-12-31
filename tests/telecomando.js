// La TV senza telefono e senza mouse: solo frecce, OK e «Indietro», dalla prima pagina alla partita e all'uscita. Poi con il puntatore:
// il tasto a un passo si preme lo stesso, i fogli lunghi si scorrono, «tieni premuto» vale anche con un tocco: node telecomando.js
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', `${n} ${JSON.stringify(x)}`);
};
const LG =
  'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36 WebAppManager';
const DIR = { su: 'ArrowUp', giu: 'ArrowDown', dx: 'ArrowRight', sx: 'ArrowLeft', ok: 'Enter' };
const sceltoFn = () => {
  const e = document.activeElement,
    q = e.getBoundingClientRect(),
    s = getComputedStyle(e);
  return {
    a: e.dataset?.a || e.id || e.tagName,
    v: e.dataset?.v || '',
    t: e.textContent.trim().slice(0, 40),
    dentro: q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= innerWidth,
    si: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 3,
  };
};
// ci si sposta fino a un tasto come farebbe una persona: sempre verso dove sta, e si contano i passi
const vai = async (p, sel) => {
  for (let n = 0; n < 40; n++) {
    const d = await p.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].find(Frecce.vede),
        a = document.activeElement;
      if (!e) return 'manca';
      if (e === a) return '';
      const L = Frecce.tutti(Frecce.box());
      if (!L.includes(a)) return 'giu';
      // la strada più corta tra i tasti
      const da = new Map([[a, '']]),
        coda = [a];
      while (coda.length && !da.has(e)) {
        const x = coda.shift();
        for (const [k, v] of Object.entries({ su: [0, -1], giu: [0, 1], dx: [1, 0], sx: [-1, 0] })) {
          const y = Frecce.verso(x, v, L);
          if (y && !da.has(y)) (da.set(y, da.get(x) || k), coda.push(y));
        }
      }
      return da.get(e) || 'nessuna strada';
    }, sel);
    if (!d) return n;
    if (!DIR[d]) return d;
    await p.keyboard.press(DIR[d]);
    await att(40);
  }
  return 'troppi passi';
};
(async () => {
  const b = await L.chromium.launch();
  const frecce = async (vp, tema) => {
    const p = await L.tv(b, { ua: LG, vp }),
      J = (f, a) => p.evaluate(f, a),
      m = `${vp.width}×${vp.height} `;
    const passi = async (n, sel, max) => {
      const k = await vai(p, sel),
        x = await J(sceltoFn);
      T(`${m}${n}: ${k} passi`, typeof k === 'number' && k <= max && x.dentro && x.si, [k, x]);
    };
    await J(t => ((S.tema = t), render()), tema);
    await p.keyboard.press('ArrowDown');
    T(m + 'la prima freccia sceglie un tasto', (await J(sceltoFn)).si, await J(sceltoFn));
    await J(() => {
      for (const n of ['Anna', 'Bruno', 'Carla', 'Dario']) entra(n, false);
      S.visto = 1;
      S.view = 'home';
      render();
    });
    await att(300);
    T(m + 'cambia la pagina e un tasto è già scelto', (await J(sceltoFn)).si, await J(sceltoFn));
    await passi('un gioco', '#elenco .tile', 12);
    await p.screenshot({ path: `${OUT}telecomando_giochi_${vp.height}.png` });
    await passi('Classifica', '#nav [data-v=score]', 14);
    await p.keyboard.press('Enter');
    await att(300);
    T(m + 'OK apre la classifica', (await J(() => S.view)) === 'score');
    await passi('di nuovo Giochi', '#nav [data-v=home]', 8);
    await p.keyboard.press('Enter');
    await att(300);
    // persone: su una TV non deve aprirsi la tastiera da sola
    await passi('Persone', '#top [data-a=side]', 14);
    await p.keyboard.press('Enter');
    await att(450);
    T(
      m + 'Persone si apre senza la tastiera',
      (await J(() => side === true && document.activeElement.tagName !== 'INPUT')) === true,
    );
    await passi('il campo del nome', '#nome', 6);
    await p.keyboard.type('Ezio');
    await p.keyboard.press('ArrowLeft');
    T(
      m + 'dentro un nome le frecce spostano il cursore',
      (await J(() => document.activeElement.id + document.activeElement.selectionStart)) === 'nome3',
    );
    await p.keyboard.press('ArrowDown');
    T(m + 'e in giù si esce dal campo', (await J(() => document.activeElement.id)) !== 'nome');
    T(m + 'non si esce mai dal pannello', await J(() => $('#side').contains(document.activeElement)));
    await p.goBack().catch(() => {});
    await att(300);
    T(m + '«Indietro» chiude il pannello', await J(() => !side && S.view === 'home'));
    // il gioco
    await passi('Corsa dei cavalli', '#elenco .tile[data-v=cavalli]', 14); // un gioco che parte anche senza telefoni
    await p.keyboard.press('Enter');
    await att(400);
    await passi('via', '#app .stage .pri', 4);
    await vai(p, '#app .stage .pri');
    await p.keyboard.press('Enter');
    await att(600);
    T(m + 'OK fa partire il gioco', (await J(() => S.R.s)) !== 'prima', await J(() => S.R.s));
    await passi('Regole', '#top [data-a=regole]', 12);
    await p.keyboard.press('Enter');
    await att(550); // un OK troppo svelto, partito prima che il tasto fosse scelto, non conta
    const y0 = await J(() => document.querySelector('.foglio').scrollTop);
    if (await J(() => document.querySelector('.foglio').scrollHeight > document.querySelector('.foglio').clientHeight + 40)) {
      await p.keyboard.press('ArrowDown');
      await att(700);
      T(m + 'il regolamento scorre', (await J(() => document.querySelector('.foglio').scrollTop)) > y0);
    }
    await p.keyboard.press('Enter');
    await att(300);
    T(
      m + 'OK lo chiude',
      await J(() => !$('#regole').open),
      await J(() => [
        document.activeElement.outerHTML.slice(0, 60),
        Date.now() - Frecce.auto,
        Frecce.cursore,
        S.R?.g,
        S.R?.s,
        side,
      ]),
    );
    await p.goBack().catch(() => {});
    await att(200);
    T(
      m + '«Indietro» nella partita dice come si esce e non la chiude',
      await J(() => S.view === 'game' && /Esci/.test($('#msg').textContent)),
    );
    await passi('Esci', '#top [data-v=home]', 14);
    await p.screenshot({ path: `${OUT}telecomando_partita_${vp.height}.png` });
    await p.keyboard.press('Enter');
    await att(400);
    T(m + 'OK esce', (await J(() => S.view)) === 'home');
    // la missione dello shottino copre tutto: le frecce restano lì
    await J(() => ((shotOn = { t: 'Bevi', ids: [S.people[0].id] }), render()));
    await att(300);
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('ArrowUp');
    T(m + 'con lo shottino davanti non si finisce sotto', await J(() => $('#shot').contains(document.activeElement)));
    await p.context().close();
  };
  // una TV che muove il puntatore e manda anche i tasti: non deve valere due volte
  const puntatore = async () => {
    const p = await L.tv(b, { ua: LG }),
      J = (f, a) => p.evaluate(f, a);
    await J(() => {
      for (const n of ['Anna', 'Bruno', 'Carla', 'Dario']) entra(n, false);
      S.visto = 1;
      S.view = 'home';
      render();
    });
    await p.mouse.move(300, 300);
    await p.mouse.move(320, 310);
    for (let i = 0; i < 3; i++) {
      await p.keyboard.press('ArrowRight');
      await p.mouse.move(340 + i * 20, 310);
    }
    T('puntatore: le frecce lo muovono e basta', await J(() => Frecce.cursore && !Frecce.su));
    // vicino, ma non sopra
    const q = await J(() => {
      const r = $('#nav [data-v=score]').getBoundingClientRect(),
        n = $('#nav').getBoundingClientRect();
      return [r.left + r.width / 2, n.bottom + 8];
    });
    await p.mouse.click(...q);
    await att(200);
    T('puntatore: a un passo dal tasto vale lo stesso', (await J(() => S.view)) === 'score', q);
    const g = await J(() => {
      const r = $('#nav [data-v=home]').getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    await p.mouse.move(...g);
    await att(100);
    T('puntatore: il tasto sotto si vede', await J(() => getComputedStyle($('#nav [data-v=home]')).outlineStyle === 'solid'));
    await p.mouse.click(...g);
    await J(() => (start('uno'), (S.view = 'game'), render()));
    await att(300);
    const e = await J(() => {
      const r = $('#top [data-v=home]').getBoundingClientRect();
      return [r.left + r.width / 2, r.bottom + 9];
    });
    await p.mouse.click(...e);
    await att(200);
    T('puntatore: vicino a «Esci» non si esce per sbaglio', (await J(() => S.view)) === 'game');
    await p.click('#top [data-a=regole]');
    await p.mouse.move(700, 500);
    await p.mouse.move(705, 505);
    await att(300);
    const f = () => J(() => Math.round(document.querySelector('.foglio').scrollTop));
    T('puntatore: nel regolamento ci sono le frecce per scorrere', await p.locator('#regole #scorri').isVisible());
    await p.screenshot({ path: OUT + 'telecomando_regole.png' });
    await p.click('#scorri [data-su="1"]');
    await att(600);
    T('puntatore: e scorrono', (await f()) > 100, await f());
    await p.mouse.wheel(0, 100);
    await att(300);
    T('con la rotella le frecce spariscono', !(await p.locator('#scorri').count()));
    await p.click('#regole .pri');
    await p.context().close();
  };
  // da soli, il segreto sulla TV: un tocco solo lo mostra, il secondo lo copre
  const tieni = async () => {
    const p = await L.tv(b),
      J = (f, a) => p.evaluate(f, a);
    await J(() => {
      S.view = 'game';
      S.visto = 1;
      start('impostore');
      G.impostore.via ? 0 : 0;
      render();
    });
    for (let i = 0; i < 4 && !(await p.locator('#hold').count()); i++) {
      await p.locator('#app .stage .pri').first().click();
      await att(400);
    }
    if (!(await p.locator('#hold').count())) return T('tieni premuto: si arriva alla parola', 0, await p.innerText('#app'));
    const coperto = () => J(() => /Nascosto/.test($('#role')?.textContent || ''));
    await p.click('#hold');
    await att(500);
    T('un tocco solo mostra la parola', !(await coperto()));
    await p.click('#hold');
    await att(300);
    T('il secondo la copre', await coperto());
    const q = await p.locator('#hold').boundingBox();
    await p.mouse.move(q.x + 20, q.y + 20);
    await p.mouse.down();
    await att(700);
    T('tenendo premuto si vede', !(await coperto()));
    await p.mouse.up();
    await att(300);
    T('e lasciando si copre, come prima', await coperto());
    await p.context().close();
  };
  await Promise.all(
    [
      () => frecce({ width: 1920, height: 1080 }, 'dark'),
      () => frecce({ width: 1280, height: 620 }, 'light'),
      puntatore,
      tieni,
    ].map(f => f().catch(e => note('FALLITO', e.stack || e))),
  );
  await b.close();
  console.log(`telecomando: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})();
