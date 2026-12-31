// Sic Bo: tutti i 216 lanci contro ogni posto con conti rifatti a parte, puntate dal telefono e a voce, chi va via, pagina ricaricata, misure.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
// SOLO=misure o SOLO=gioco: una metà alla volta, per lanciarle insieme
const SOLO = process.env.SOLO;
// il regolamento, riscritto qui senza guardare il sito: { nome del posto: quanto vince ogni punto, null se perde }
const TOTALI = { 4: 62, 5: 31, 6: 18, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 18, 16: 31, 17: 62 };
const attese = d => {
  const x = [...d].sort().join(''),
    t = d[0] + d[1] + d[2],
    tre = /^(.)\1\1$/.test(x),
    r = {
      Piccolo: !tre && t <= 10 ? 1 : 0,
      Grande: !tre && t >= 11 ? 1 : 0,
      Pari: !tre && !(t & 1) ? 1 : 0,
      Dispari: !tre && t & 1 ? 1 : 0,
      'Un tris qualsiasi': tre ? 31 : 0,
    };
  for (let k = 1; k < 7; k++) {
    r[`Il ${k}`] = { 1: 1, 2: 2, 3: 12 }[x.split(k).length - 1] || 0;
    r[`Doppio ${k}`] = x.includes(`${k}${k}`) ? 11 : 0;
    r[`Tris di ${k}`] = x === `${k}${k}${k}` ? 180 : 0;
    for (let j = k + 1; j < 7; j++) r[`${k} e ${j}`] = x.includes(k) && x.includes(j) ? 6 : 0;
  }
  for (const n in TOTALI) r[`Somma ${n}`] = t === +n ? TOTALI[n] : 0;
  return r;
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = (f, a, t = 9000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 60 }).then(
        () => true,
        () => false,
      ),
    legge = (f, t) =>
      f.waitForSelector(`text=${t}`, { timeout: 7000 }).then(
        () => true,
        () => false,
      );
  if (SOLO !== 'misure') {
    /* I CONTI */
    const sito = await J(() => {
        const r = [];
        for (let a = 1; a < 7; a++)
          for (let b = 1; b < 7; b++)
            for (let c = 1; c < 7; c++) r.push([[a, b, c], Object.fromEntries(SicBo.POSTI.map(x => [x.n, x.v([a, b, c])]))]);
        return r;
      }),
      no = [],
      vince = {};
    for (const [d, r] of sito) {
      const g = attese(d);
      if (Object.keys(g).length !== 52 || Object.keys(r).length !== 52) no.push('posti ' + Object.keys(r).length);
      for (const n in g) {
        if (g[n] !== r[n]) no.push(`${d} ${n}: ${r[n]} invece di ${g[n]}`);
        if (g[n]) vince[n] = (vince[n] || 0) + 1;
      }
    }
    T('216 lanci per 52 posti: 11.232 vincite giuste', sito.length === 216 && !no.length, no.slice(0, 4).join(' | '));
    // su quanti lanci vince ogni posto: i numeri noti del Sic Bo
    T(
      'ogni posto vince quante volte deve',
      vince.Piccolo === 105 && vince.Grande === 105 && vince.Pari === 105 && vince.Dispari === 105 && vince['Il 3'] === 91 && vince['Doppio 2'] === 16 && vince['1 e 6'] === 30 && vince['Un tris qualsiasi'] === 6 && vince['Tris di 5'] === 1 && vince['Somma 4'] === 3 && vince['Somma 10'] === 27, // prettier-ignore
      JSON.stringify(vince),
    );
    T(
      'la cifra scritta è quella che si paga',
      await J(() => {
        const r = SicBo.POSTI.map(() => 0);
        for (let a = 1; a < 7; a++)
          for (let b = 1; b < 7; b++)
            for (let c = 1; c < 7; c++) SicBo.POSTI.forEach((x, k) => x.v([a, b, c]) && (r[k] = x.v([a, b, c])));
        return SicBo.POSTI.every((x, k) => x.p === (x.g === 'numero' ? '1:1' : `${r[k]}:1`));
      }),
    );
    T(
      'ogni gruppo ha i suoi posti, una volta sola',
      await J(() => {
        const L = SicBo.PAGINE.flatMap(x => x[1]).flatMap(g => SicBo.di(g).filter(k => SicBo.POSTI[k]?.g === g));
        return L.length === 52 && new Set(L).size === 52;
      }),
    );
    const caso = await J(() => {
      const f = Array(216).fill(0),
        N = 216000;
      for (let i = 0; i < N; i++) {
        const R = { s: 'via' };
        sbLancia(R);
        f[(R.d[0] - 1) * 36 + (R.d[1] - 1) * 6 + R.d[2] - 1]++;
      }
      return f.reduce((a, x) => a + (x - 1000) ** 2 / 1000, 0);
    });
    T('i 216 lanci escono tutti uguale (chi quadro)', caso < 310, caso); // 215 in media, oltre 310 meno di una volta su 100 mila
    // il dado in 3D si ferma con la faccia giusta in alto
    T(
      'in 3D in alto c’è il numero estratto',
      await J(() => {
        const FACCE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
        for (let v = 1; v < 7; v++) {
          Vassoio.prepara([v, v, v]);
          for (const x of Vassoio.L) {
            const m = Dado.dove(x, 1e6, 1),
              [a, b, c] = FACCE[v],
              su = m[1] * a + m[5] * b + m[9] * c;
            if (su < 0.99) return false;
          }
        }
        Vassoio.L = null;
        return true;
      }),
    );
    T(
      'i dadi non si toccano e restano nel vassoio',
      await J(() => {
        for (let n = 0; n < 200; n++) {
          Vassoio.prepara(dadiTira(3));
          for (let ms = 1300; ms < 3300; ms += 100) {
            const P = Vassoio.L.map(x => Dado.dove(x, ms, Vassoio.LATO)).map(m => [m[12], m[13], m[14]]);
            for (let i = 0; i < 3; i++)
              for (let j = 0; j < i; j++) {
                const alto = Math.abs(P[i][1] - P[j][1]) > Vassoio.LATO * 1.5;
                if (!alto && Math.hypot(P[i][0] - P[j][0], P[i][2] - P[j][2]) < Vassoio.LATO * 1.02) return false;
              }
            if (ms > 3200 && P.some(q => Math.hypot(q[0], q[2]) > 2.3)) return false;
          }
        }
        Vassoio.L = null;
        return true;
      }),
    );

    /* DUE CON IL TELEFONO, DUE A VOCE */
    const F = [];
    for (const [i, n] of ['Ada', 'Bea'].entries())
      F.push(await L.phone(b, cod, n, { bot: false, light: i === 1, vp: i === 1 ? { width: 320, height: 568 } : undefined }));
    for (const f of F) {
      await f.fill('#nome', f.nome);
      await f.click('.btn.pri');
      await f.locator('.edav .btn.pri').click();
    }
    await J(() => {
      entra('Ciro', false);
      entra('Dora', false);
      S.sb = { n: 6, b: 'zero' };
      apri('sicbo');
      render({});
    });
    T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
    await p.click('[data-a=avvia]');
    await F[0].waitForSelector('.sbposti');
    await L.att(1700);
    const id = await J(() => S.people.map(x => x.id)),
      stretto = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      pagina = (f, k) => f.locator('.sbpagine button').nth(k).click(),
      posto = (f, k) => f.locator('.sbposti button').nth(k),
      punti = () => J(() => S.people.map(x => S.R.pt[x.id]).join()),
      foto = (f, n) => f.screenshot({ path: `${OUT}sicbo_${n}.png` });
    T('senza fiches non si punta', await F[0].locator('.btn.pri').isDisabled());
    const alte = [];
    for (let k = 0; k < 4; k++) {
      await pagina(F[1], k);
      T(`telefono stretto, pagina ${k + 1}: niente esce dai bordi e il pulsante si vede`, (await stretto(F[1])) && (await F[1].evaluate(() => document.querySelector('#m .btn.pri').getBoundingClientRect().bottom <= innerHeight && [...document.querySelectorAll('.sbposti button')].every(x => x.scrollWidth <= x.clientWidth + 1 && x.offsetHeight >= 40))), await F[1].evaluate(() => [document.querySelector('#m .btn.pri').getBoundingClientRect().bottom, ...[...document.querySelectorAll('.sbposti button')].map(x => [x.scrollWidth, x.clientWidth, x.offsetHeight])].join(' '))); // prettier-ignore
      await pagina(F[0], k);
      alte.push(await F[0].evaluate(() => document.querySelector('.sbposti').offsetHeight));
    }
    T('cambiando pagina i tasti sotto restano fermi', new Set(alte).size === 1, alte.join());
    await pagina(F[0], 0);
    await posto(F[0], 1).click(); // Grande
    await posto(F[0], 1).click();
    await pagina(F[0], 2);
    await F[0].locator('.rnriga2 .seg button').nth(1).click();
    await posto(F[0], 4).click(); // doppio 5
    T('il pulsante dice quanto si punta', (await F[0].innerText('.btn.pri')) === 'Punta 70');
    T('i puntini dicono in quali pagine si è puntato', (await F[0].locator('.sbpagine i').count()) === 2);
    await F[0].reload();
    T('le fiches restano se il telefono ricarica', (await F[0].waitForSelector('.sbposti'), (await F[0].innerText('.btn.pri')) === 'Punta 70')); // prettier-ignore
    await F[0].click('.btn.pri');
    T('la puntata arriva alla TV', await fino(i => JSON.stringify(S.R.b?.v[i]) === '{"1":20,"28":50}', id[0]));
    T('la TV non dice dove', await J(() => !app.querySelector('.sbchi,.sbmio')));
    await F[0].locator('.rnriga2 .seg button').nth(2).click();
    await posto(F[0], 0).click();
    await posto(F[0], 0).click();
    T(
      'più di quello che si ha non si punta',
      (await posto(F[0], 0).isDisabled()) && /200/.test(await F[0].innerText('.btn.pri')),
    );
    await F[0].locator('.rnriga2 .btn').click();
    await pagina(F[0], 0);
    await F[0].locator('.rnriga2 .seg button').nth(0).click();
    await posto(F[0], 1).click();
    await posto(F[0], 8).click(); // il 5
    await F[0].click('.btn.pri');
    T('si può cambiare idea', await fino(i => JSON.stringify(S.R.b?.v[i]) === '{"1":10,"8":10}', id[0]));
    T(
      'le puntate storte non passano',
      await J(
        i =>
          [
            null,
            1,
            '10',
            [],
            [10],
            {},
            { 0: 5 },
            { 0: -10 },
            { 0: 210 },
            { 0: 110, 1: 100 },
            { 0: '10' },
            { 52: 10 },
            { '01': 10 },
            { x: 10 },
            { 0: 0 },
            { 0: 10.5 },
            { 0: 1e999 },
            { '-1': 10 },
          ].every(
            // prettier-ignore
            v => !votato(i, v) && !(i in S.R.b.v),
          ),
        id[1],
      ),
    );
    T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('.sbdx .big')));
    await p.click('[data-a=sbP][data-v="0"]');
    await p.click('[data-a=sbP][data-v="0"]');
    T('sulla TV si vede la sua puntata', (await p.innerText('.sbmio')) === '20');
    await foto(p, 'punta');
    await p.click('[data-a=sbO]');
    T('poi a Dora', await fino(() => /Dora/.test(app.querySelector('.sbdx .big').innerText)));
    await p.locator('[data-a=sbF]').nth(2).click();
    for (let k = 0; k < 3; k++) await p.click('[data-a=sbP][data-v="51"]');
    T('Dora si ferma a 200', (await p.innerText('.sbmio')) === '200');
    await p.click('[data-a=sbO]');
    T('ora manca solo Bea', await fino(() => /Manca Bea/.test(app.querySelector('.sbdx .big').innerText)));
    await pagina(F[1], 1);
    await posto(F[1], 9).click(); // somma 13
    await F[1].click('.btn.pri');
    T('hanno puntato tutti: tocca ai dadi', await fino(() => S.R.s === 'via'));
    T('adesso le puntate si vedono', await J(() => app.querySelectorAll('.sbchi').length === 5));
    /* IL LANCIO */
    const turno = i =>
        J(i => {
          S.R.ps = [i];
          render({});
        }, i),
      // da qui i risultati si scelgono, per controllare i conti
      metti = d =>
        J(d => {
          Object.assign(S.R, { d, s: 'lancia', b: null, ps: [] });
          Vassoio.k = null;
          render({});
        }, d);
    await turno(id[0]);
    await F[0].waitForSelector('.sbbicch');
    await L.att(1300);
    await foto(F[0], 'tel_lancia');
    T('chi non è di turno non può lanciare', (await F[1].locator('.sbbicch').count()) === 0);
    const q = await F[0].locator('.sbbicch').boundingBox(),
      cx = q.x + q.width / 2,
      cy = q.y + q.height / 2;
    await F[0].mouse.move(cx, cy);
    await F[0].mouse.down();
    for (let k = 0; k < 6; k++) await F[0].mouse.move(cx + (k % 2 ? 50 : -50), cy, { steps: 5 });
    await F[0].mouse.up();
    T('scuotendo il bicchiere partono i dadi', await fino(() => S.R.s === 'lancia' && S.R.d.every(x => x > 0 && x < 7)));
    await metti([5, 3, 5]);
    await L.att(600);
    T('il telefono non sa che cosa esce', !/"d":/.test(await F[0].evaluate(() => JSON.stringify(schermo))));
    T('e la TV non lo scrive prima', await J(() => S.R.s !== 'lancia' || (!app.querySelector('.vince') && $('.sbletti').innerText.trim() === '?'))); // prettier-ignore
    T('i dadi si fermano', await fino(() => S.R.s === 'conta', 0, 15000));
    T(
      'si accendono 13, Grande, Dispari, 3 e 5, doppio 5, coppia 3 e 5',
      (await J(() => app.querySelectorAll('.vince').length)) === 7,
    );
    // Ada: Grande 10 e il 5 due volte 20 = +30. Bea: somma 13, 8:1 = +80. Ciro -20. Dora perde tutto e riparte da 50
    T('i punti: 230, 280, 180 e 50', (await punti()) === '230,280,180,50', await punti());
    T('Ada legge la vincita', await legge(F[0], 'Hai vinto 30!'));
    await foto(F[0], 'tel_esito');
    await foto(p, 'conta');
    await p.reload();
    T('pagina ricaricata: si riprende da lì', await fino(() => S.R?.g === 'sicbo' && S.R.s === 'esito', 0, 15000));
    T('e i punti sono gli stessi', (await punti()) === '230,280,180,50', await punti());
    T('Dora a zero beve un sorso', /Dora a zero: un sorso/.test((await p.innerText('.sbsotto')).replace(/\s+/g, ' ')));
    await foto(p, 'esito');
    T('la classifica della serata non si muove ancora', await J(() => S.people.every(x => !x.pts)));
    const giro = async (g, d) => {
      await fino(() => S.R.s === 'esito', 0, 15000);
      await J(g => {
        sbAvanti(S.R);
        S.people.forEach((x, k) => g[k] && votato(x.id, g[k]));
        if (S.R.s === 'punta') chiudiVoto();
        render({});
      }, g);
      await metti(d);
      await fino(() => S.R.s === 'conta', 0, 15000);
    };
    /* UN TRIS */
    await giro([{ 1: 10, 2: 10 }, { 45: 10, 7: 10 }, { 49: 10, 27: 10, 16: 0 + 10 }, null], [4, 4, 4]);
    // Ada: Grande e Pari perdono, -20. Bea: tris qualsiasi 310 + il 4 tre volte 120. Ciro: tris di 4 1800 + doppio 110, somma 10 -10. Dora non punta
    T('tris: Grande e Pari perdono, il resto paga', (await punti()) === '210,710,2080,50', await punti());
    await J(() => (S.sb.b = 'peggio'));
    await giro([{ 0: 50 }, { 0: 10 }, { 1: 10 }, { 2: 10, 3: 10 }], [1, 1, 2]);
    T('il doppio 1 con 4 di somma: Piccolo vince', (await punti()) === '260,720,2070,50', await punti());
    T('Pari e Dispari insieme: si va in pari', await J(i => S.R.vin[i] === 20, id[3]));
    await fino(() => S.R.s === 'esito', 0, 15000);
    T('beve chi ha perso di più', /Ciro un sorso: 10 punti persi/.test((await p.innerText('.sbsotto')).replace(/\s+/g, ' ')), await p.innerText('.sbsotto')); // prettier-ignore
    /* CHI VA VIA */
    T(
      'se va via chi deve lanciare, tocca a un altro',
      await J(() => {
        const R = S.R;
        sbAvanti(R);
        S.people.forEach(x => votato(x.id, { 0: 10 }));
        chiudiVoto();
        const [chi] = R.ps;
        ACT.off(chi);
        fixup();
        const altro = R.s === 'via' && R.ps[0] !== chi && !P(R.ps[0]).off;
        ACT.off(chi);
        render({});
        return altro;
      }),
    );
    T('senza nessuno i dadi partono da soli', await fino(() => S.R.s !== 'via', 0, 15000));
    await fino(() => S.R.s === 'esito', 0, 25000);
    await J(() => {
      S.people.forEach((x, k) => (S.R.pt[x.id] = [300, 200, 100, 50][k]));
      premia(S.R);
      render({});
    });
    T('podio: 3, 2 e 1 punto', await J(() => S.R.s === 'fine' && S.people.map(x => x.pts).join() === '3,2,1,0'), await J(() => S.people.map(x => x.pts).join())); // prettier-ignore
    /* TANTE PARTITE FINTE, con i conti rifatti dal regolamento scritto qui sopra */
    const lunghe = await J(
      regole => {
        const no = [],
          f = Vassoio.monta,
          suoni = S.mute;
        Vassoio.monta = () => {};
        S.mute = true;
        for (let i = 0; i < 100; i++) {
          S.sb = { n: 10, b: 'zero' };
          start('sicbo');
          const R = S.R;
          for (let n = 0; R.s !== 'fine'; n++) {
            if (n > 200) return [`si ferma in ${R.s}`];
            for (const w of [...chiVota(R.b)]) if (R.b && rnd(9)) votato(w, G.sicbo.finta(R, w));
            if (R.b) chiudiVoto();
            const prima = { ...R.pt };
            sbLancia(R);
            sbConta(R);
            const g = regole[R.d.join('')];
            for (const w in R.gio) {
              let x = prima[w];
              for (const [k, n] of Object.entries(R.gio[w])) x += g[SicBo.POSTI[k].n] ? n * g[SicBo.POSTI[k].n] : -n;
              if (R.pt[w] !== (x || 50)) no.push(`${R.d}: ${R.pt[w]} invece di ${x}`);
            }
            sbEsito(R);
            sbAvanti(R);
            for (const w in R.pt) if (!Number.isInteger(R.pt[w]) || R.pt[w] < 10 || R.pt[w] % 10) no.push(`${R.s} ${R.pt[w]}`);
          }
        }
        Vassoio.monta = f;
        S.mute = suoni;
        return no;
      },
      Object.fromEntries(sito.map(([d]) => [d.join(''), attese(d)])),
    ).catch(e => ['errore ' + e.message.slice(0, 300)]);
    T('cento partite: ogni conto torna, punti mai sotto 10', !lunghe.length, lunghe.slice(0, 5).join());
  }
  /* LE MISURE: tutto in una schermata, e il vassoio non si sposta */
  if (SOLO !== 'gioco')
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
    ])
      for (const [persone, voce, guarda] of [
        [2, 2],
        [6, 6, 1],
        [6, 3],
        [10, 10],
        [10, 0],
        [30, 30],
        [30, 0],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        const m = await J(
          ([persone, voce, guarda]) => {
            S.people = [];
            for (let k = 0; k < persone; k++) entra(['Massimiliano', 'Pier Alessandro', 'Persona'][k % 3] + ' ' + k, false);
            S.people.slice(voce).forEach(x => (x.tel = 'finto'));
            if (guarda) S.people.forEach(x => (x.f = 1)); // la fascia «State solo guardando» toglie posto
            S.sb = { n: 10, b: 'peggio' };
            const { poi } = Vassoio;
            Vassoio.poi = () => {};
            start('sicbo');
            const r = [],
              R = S.R;
            let su;
            const alta = d => {
              render({});
              document.getAnimations().forEach(a => a.effect?.target?.closest?.('.stage') && a.effect.getComputedTiming().iterations !== Infinity && a.finish()); // prettier-ignore
              const e = document.scrollingElement;
              if (e.scrollHeight > innerHeight + 1) r.push(`${d} alta ${e.scrollHeight}`);
              if (e.scrollWidth > innerWidth) r.push(`${d} larga ${e.scrollWidth}`);
              for (const x of app.querySelectorAll(
                '.sbsotto,.sbdx > .big,.sbcasella,.sbcasella > :not(.sbchi,.sbmio),.sbriga > p *',
              ))
                if (
                  (x.scrollWidth > x.clientWidth + 2 && x.clientWidth && !x.querySelector('.sbchi,.sbmio')) ||
                  (x.className.includes?.('sbcasella') && [...x.children].some(y => !/sbchi|sbmio/.test(y.className) && (y.offsetHeight > x.clientHeight || y.offsetWidth > x.clientWidth))) // prettier-ignore
                )
                  r.push(`${d}: «${x.innerText.slice(0, 30)}» larga ${x.scrollWidth} in ${x.clientWidth}`);
              const t = app.querySelector('.sbdx > .big');
              if (t.offsetHeight > parseFloat(getComputedStyle(t).lineHeight) * 1.5) r.push(`${d}: titolo su due righe «${t.innerText}»`); // prettier-ignore
              let top = 0;
              for (let e = Vassoio.box; e; e = e.offsetParent) top += e.offsetTop;
              su ??= [top, Vassoio.box.offsetWidth];
              if (Math.abs(top - su[0]) > 2 || Math.abs(Vassoio.box.offsetWidth - su[1]) > 2) r.push(`${d}: il vassoio si sposta di ${top - su[0]}`); // prettier-ignore
            };
            const v = Object.fromEntries(SicBo.POSTI.map((_, k) => [k, 12340]));
            alta('punta');
            if (guarda && !$('#occhio').innerText) r.push('la fascia non c’è');
            chiVota(R.b).forEach(i => ((R.pt[i] = 1234560), (R.boz[i] = v)));
            alta('punta, con le fiches');
            if (!voce) {
              R.b.corre = 1;
              clock(40);
              alta('punta, con il tempo');
              basta(R);
            }
            chiVota(R.b).forEach(i => (R.b.v[i] = v));
            chiudiVoto();
            alta('via');
            sbLancia(R);
            R.d = [4, 4, 4];
            alta('lancia');
            sbConta(R);
            alta('conta tris');
            R.d = [6, 5, 6];
            alta('conta');
            sbEsito(R);
            alta('esito');
            Vassoio.poi = poi;
            return r;
          },
          [persone, voce, guarda],
        );
        T(`${w}×${h}, ${persone} persone, ${voce} a voce`, !m.length, [...new Set(m)].slice(0, 6).join(' | '));
        if (process.env.FOTO_SB && h === 768) {
          await J(() => ((S.R.s = 'conta'), render({})));
          await L.att(700);
          await p.screenshot({ path: `${OUT}sicbo_m${persone}_${voce}.png` });
        }
      }
  console.log(`${ok} giuste, ${L.err.length} errori`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  process.exit(1);
});
