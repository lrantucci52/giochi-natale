// Indovina la parola: colori con le lettere doppie, tastiera, telefoni, telecomando, chi se ne va, misure. SOLO=regole,gioco,misure
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L,
  fa = x => (process.env.SOLO || 'regole,gioco,misure').split(',').includes(x);
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false }),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a);
  const fino = async (f, a, ms = 8000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  if (fa('regole')) {
    const r = await J(async () => {
      const no = [];
      // i colori rifatti in un altro modo: verdi, poi per ogni lettera tante gialle quante ne restano, da sinistra
      const conto = (w, p) => {
        const c = Array(w.length).fill('n');
        for (const x of new Set(w)) {
          const qui = [...w].flatMap((y, i) => (y === x ? [i] : [])),
            verdi = qui.filter(i => p[i] === x);
          let resta = [...p].filter(y => y === x).length - verdi.length;
          for (const i of qui) c[i] = verdi.includes(i) ? 'v' : resta-- > 0 ? 'g' : 'n';
        }
        return c.join('');
      };
      let n = 0;
      for (const k in VOCABOLI) {
        await Vocabolario.prendi(k);
        const t = Vocabolario.t[k];
        if (!t || t.length % k) no.push('elenco ' + k);
        for (const w of VOCABOLI[k]) {
          if (w.length !== +k || Lettere.pulita(w, 99) !== w) no.push('scritta male ' + w);
          if (!Vocabolario.ha(w)) no.push('non accettata ' + w);
        }
        if (new Set(VOCABOLI[k]).size !== VOCABOLI[k].length) no.push('doppioni ' + k);
        for (const falsa of ['qqqqqqqq', 'aaaaaaaa', 'zzzzzzzz']) if (Vocabolario.ha(falsa.slice(0, k))) no.push(falsa);
        for (let i = 0; i < 40000; i++) {
          const parola = VOCABOLI[k][rnd(VOCABOLI[k].length)],
            j = rnd(t.length / k) * k,
            w = t.slice(j, j + +k);
          if (Lettere.colora(w, parola) !== conto(w, parola)) no.push(`${w} ${parola}`);
          n++;
        }
      }
      return { no: no.slice(0, 9), n };
    });
    T(`parole a posto e colori giusti in ${r.n} casi`, !r.no.length, r.no);
    const s = await J(() => [
      Lettere.colora('carta', 'scala'),
      Lettere.colora('scusa', 'scala'),
      Lettere.colora('palla', 'scala'),
      Lettere.tasti([
        ['carta', 'ggnnv'],
        ['scusa', 'vvnnv'],
      ]),
      Lettere.manca('mondo', [['carta', 'ggnnv']]),
      Lettere.manca('lenta', [['carta', 'ggnnv']]),
      Lettere.manca('cinta', [['carta', 'ggnnv']]),
      Lettere.manca('scala', [['carta', 'ggnnv']]),
    ]);
    T('l’esempio del regolamento', s[0] === 'ggnnv' && s[1] === 'vvnnv', s);
    T('doppie', s[2] === 'ngngv' || s[2] === 'ngnvv', s[2]);
    T('sulla tastiera il verde vince sul giallo', s[3].c === 'v' && s[3].a === 'v' && s[3].r === 'n', s[3]);
    T('indizi obbligatori', /5 è A/.test(s[4]) && /C/.test(s[5]) && /2 A/.test(s[6]) && s[7] === '', s.slice(4));
  }
  const F = [];
  const entra = async (n, o) => {
    const f = await L.phone(b, cod, n, { bot: false, ...o });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length >= n, F.length);
    return f;
  };
  const alta = async (dove, x) => {
    const r = await J(() => {
      const e = document.scrollingElement,
        v = [...document.querySelectorAll('#app .let,#app .lettast button,#app .letmini,#app .btn')].filter(e => {
          const q = e.getBoundingClientRect();
          return q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1;
        }).length;
      return [e.scrollHeight - innerHeight, e.scrollWidth - innerWidth, v];
    });
    T(`${dove}: ci sta tutto`, r[0] <= 1 && r[1] <= 0 && !r[2], r);
    if (x) await p.screenshot({ path: `${OUT}lettere_${x}.png` });
  };
  const altaT = async (f, dove, x) => {
    const r = await f.evaluate(() => [document.scrollingElement.scrollHeight - innerHeight, document.scrollingElement.scrollWidth - innerWidth]);
    T(`telefono ${dove}: ci sta tutto`, r[0] <= 1 && r[1] <= 0, r);
    if (x) await f.screenshot({ path: `${OUT}lettere_${x}.png` });
  };
  const avvia = (o, parola) =>
    J(
      async ([o, parola]) => {
        Object.assign(S.lett, { m: 'insieme', n: 5, t: 6, o: 0 }, o);
        await Vocabolario.prendi(S.lett.n);
        apri('lettere');
        ACT.avvia();
        if (parola) S.R.w = parola;
        render({});
      },
      [o, parola],
    );
  const scrivi = async (f, w) => {
    for (const x of w) await f.locator(`.lettast button[aria-label^="${x}"]`).first().click();
    await f.locator('.manda1').click();
  };
  if (fa('gioco')) {
    /* senza telefoni, con la tastiera e con il telecomando */
    await J(() => {
      entra('Solo');
      render();
    });
    T('si gioca anche da soli', await J(() => minimo('lettere') === 1));
    await avvia({}, 'scala');
    T('non è una partita di prova', await J(() => !S.prova));
    await p.keyboard.type('carta');
    await p.keyboard.press('Backspace');
    await p.keyboard.type('a');
    await p.keyboard.press('Enter');
    T('dalla tastiera del computer', await fino(() => S.R.r[0] === 'carta'));
    await fino(() => S.R.s === 'gioco');
    T('i tasti si colorano', await J(() => $('#app .lettast [data-v=c]').className === 'g' && $('#app .lettast [data-v=t]').className === 'n'));
    await J(() => document.activeElement.blur());
    await p.keyboard.press('ArrowDown');
    T('la freccia entra nella tastiera', await J(() => !!document.activeElement.closest('.lettast')));
    // con le frecce fino alla lettera, poi OK
    const vai = async v => {
      const [r, k] = await J(v => {
        const file = [...$('#app .lettast').children].map(r => [...r.children]),
          y = file.findIndex(r => r.some(x => x.dataset.v === v));
        return [y, file[y].findIndex(x => x.dataset.v === v)];
      }, v);
      for (let i = 0; i < 14; i++) {
        const [y, x] = await J(() => {
          const file = [...$('#app .lettast').children].map(r => [...r.children]),
            y = file.findIndex(r => r.includes(document.activeElement));
          return [y, file[y]?.indexOf(document.activeElement)];
        });
        if (y === r && x === k) return p.keyboard.press('Enter');
        await p.keyboard.press(y < r ? 'ArrowDown' : y > r ? 'ArrowUp' : x < k ? 'ArrowRight' : 'ArrowLeft');
      }
    };
    for (const x of 'scusa') await vai(x);
    T('con il telecomando si scrive', await J(() => S.R.scr === 'scusa'), await J(() => S.R.scr));
    await vai('invio');
    T('e si invia', await fino(() => S.R.r[1] === 'scusa'));
    await fino(() => S.R.s === 'gioco');
    await p.keyboard.type('qqzzq');
    await p.keyboard.press('Enter');
    T('una parola che non esiste non passa', await fino(() => /Non la conosco/.test($('#app').textContent) && S.R.r.length === 2));
    await p.screenshot({ path: OUT + 'lettere_no.png' });
    await p.keyboard.press('Enter');
    T('mandata di nuovo passa', await fino(() => S.R.r.length === 3));
    await fino(() => S.R.s === 'gioco');
    await p.keyboard.type('scala');
    await p.keyboard.press('Enter');
    T('trovata', await fino(() => S.R.s === 'fine' && S.R.trovate === 1));
    await att(900);
    await alta('trovata', 'trovata');
    T('niente punti', await J(() => S.people.every(p => !p.pts) && !S.log.length));
    await p.click('[data-a=letA]');
    T('un’altra parola', await J(() => S.R.s === 'gioco' && S.R.q === 1 && !S.R.r.length));
    await J(() => {
      S.R.w = 'scala';
      for (const w of ['carta', 'mondo', 'fuoco', 'libro', 'verde']) S.R.r.push(w), S.R.chi.push(1);
      render({});
    });
    await p.keyboard.type('notte');
    await p.keyboard.press('Enter');
    T('finiti i tentativi si vede la parola', await fino(() => S.R.s === 'fine' && $('#app .sola')?.textContent === 'SCALA'));
    await att(300);
    await alta('non trovata', 'persa');

    /* con i telefoni */
    await J(() => {
      S.people = [];
      ACT.go('home');
      render();
    });
    await entra('Ada');
    await entra('Bea', { light: true, vp: { width: 320, height: 568 } });
    await entra('Ciro');
    await avvia({}, 'scala');
    const chi = () => J(() => S.people.findIndex(p => p.id === S.R.ps[0]));
    let i = await chi();
    await F[i].waitForSelector('.lettast:not(.letferma)');
    T('scrive solo chi è di turno', (await Promise.all(F.map(f => f.locator('.lettast:not(.letferma)').count()))).reduce((a, x) => a + x) === 1);
    T('sulla TV la tastiera si guarda e basta', await J(() => $('#app .lettast') && !$('#app .lettast [data-a]') && !!$('#app [data-a=qui]')));
    for (const x of 'car') await F[i].locator(`.lettast button[aria-label^="${x}"]`).first().click();
    T('sulla TV si vede mentre scrive', await fino(() => $('#app .letriga.ora').textContent.startsWith('CAR')));
    await F[i].screenshot({ path: OUT + 'lettere_tel.png' });
    await p.screenshot({ path: OUT + 'lettere_tv.png' });
    await scrivi(F[i], 'ta');
    T('il tentativo arriva', await fino(() => S.R.r[0] === 'carta'));
    await att(700);
    await p.screenshot({ path: OUT + 'lettere_gira.png' });
    await fino(() => S.R.s === 'gioco');
    i = await chi();
    await F[i].waitForSelector('.lettast:not(.letferma)');
    await att(300);
    await scrivi(F[i], 'zzqqz');
    T('la parola rifiutata si dice sul telefono', await F[i].waitForFunction(() => /Non la conosco/.test(m.textContent)).then(() => 1, () => 0));
    T('e resta scritta', (await F[i].locator('.letriga.ora').textContent()) === 'ZZQQZ');
    for (let k = 0; k < 5; k++) await F[i].locator('[aria-label=Cancella]').click();
    await scrivi(F[i], 'scusa');
    T('poi quella buona passa', await fino(() => S.R.r[1] === 'scusa'));
    await fino(() => S.R.s === 'gioco');
    // chi è di turno va in pausa: tocca a un altro
    const prima = await J(() => S.R.ps[0]);
    await J(i => {
      ACT.off(i);
      fixup();
      render({});
    }, prima);
    T('se va via chi scrive tocca a un altro', await J(i => S.R.ps[0] && S.R.ps[0] !== i && S.R.r.length === 2, prima));
    await J(i => {
      ACT.off(i);
      fixup();
      render({});
    }, prima);
    // la TV si ricarica: la partita resta
    await p.reload();
    await fino(() => typeof S !== 'undefined' && S.R?.g === 'lettere');
    T('TV ricaricata: la griglia resta', await J(() => S.R.r.length === 2 && S.R.w === 'scala'));
    i = await chi();
    await F[i].waitForSelector('.lettast:not(.letferma)', { timeout: 15000 });
    await scrivi(F[i], 'scala');
    T('trovata dal telefono', await fino(() => S.R.s === 'fine'));
    T('ha il tasto per un’altra', await F[i].waitForSelector('.btn.pri').then(() => 1, () => 0));
    for (const [k, f] of F.entries()) await altaT(f, 'fine ' + k, k < 2 ? 'telfine' + k : '');
    await F[i].click('.btn.pri');
    T('e parte', await fino(() => S.R.s === 'gioco' && S.R.q === 1));

    /* la tastiera del telefono: verde, gialla e spenta come le caselle, in ogni modo, su chi scrive e su chi guarda */
    for (const modo of ['insieme', 'liberi', 'ognuno']) {
      await avvia({ m: modo }, 'scala');
      await J(() => {
        const R = S.R;
        if (R.ins) ((R.r = ['colpo', 'salti']), (R.chi = [1, 2]));
        else S.people.forEach(p => (R.tab[p.id] = ['colpo', 'salti']));
        R.mosse++;
        render({});
      });
      for (const [k, f] of F.entries()) {
        await f.waitForFunction(() => schermo.r?.length === 2 && !Tentativo.resta(schermo) && !!m.querySelector('.lettast .g'));
        await att(150);
        const c = await f.evaluate(() => {
          const di = x => [...m.querySelectorAll('.lettast button')].filter(b => b.className === x).map(b => b.textContent).sort().join('');
          const sf = x => getComputedStyle(m.querySelector('.lettast .' + x)).backgroundColor;
          return [di('v'), di('g'), di('n'), new Set([sf('v'), sf('g'), sf('n')]).size];
        });
        T(`tastiera del telefono ${k}, ${modo}: colori giusti`, c.join() === 'S,ACL,IOPT,3', c);
        await f.screenshot({ path: `${OUT}lettere_tasti_${modo}${k}.png` });
      }
    }
    /* tutti insieme, senza turni */
    const era = await J(() => JSON.stringify(S.people.map(p => p.id)));
    await avvia({ m: 'liberi' }, 'scala');
    for (const f of F) await f.waitForSelector('.lettast:not(.letferma)');
    T('senza turni scrivono tutti, e anche sulla TV', await J(() => !!$('#app .lettast [data-a=letK]') && !S.R.ps.length));
    await att(300);
    for (const x of 'scu') await F[1].locator(`.lettast button[aria-label^="${x}"]`).first().click();
    await p.keyboard.type('mo');
    await scrivi(F[0], 'carta');
    T('la parola di uno va nella griglia di tutti', await fino(() => S.R.r[0] === 'carta' && S.R.chi[0] === +S.people[0].id.slice(1)));
    await F[1].waitForFunction(() => schermo.r.length === 1);
    T('chi stava scrivendo non perde niente', (await F[1].locator('.letriga.ora').textContent()) === 'SCU');
    for (const x of 'sa') await F[1].locator(`.lettast button[aria-label^="${x}"]`).first().click();
    T('si scrive anche mentre si scoprono le lettere', (await F[1].locator('.letriga.ora').textContent()) === 'SCUSA');
    await F[1].screenshot({ path: OUT + 'lettere_liberi_tel.png' });
    T('neanche chi scriveva sulla TV', (await fino(() => S.R.s === 'gioco')) && (await J(() => S.R.scr === 'mo')));
    await p.screenshot({ path: OUT + 'lettere_liberi.png' });
    await F[2].waitForFunction(() => Tentativo.puo());
    await scrivi(F[2], 'zzqqz');
    T('il rifiuto lo vede solo chi ha scritto', (await F[2].waitForFunction(() => /Non la conosco/.test(m.textContent)).then(() => 1, () => 0)) && !/Non la conosco/.test(await F[1].locator('#m').innerText()));
    // due nello stesso momento: ne entra una, l'altra resta scritta
    for (let k = 0; k < 5; k++) await F[2].locator('[aria-label=Cancella]').click();
    for (const x of 'mondo') await F[2].locator(`.lettast button[aria-label^="${x}"]`).first().click();
    await Promise.all([F[1], F[2]].map(f => f.evaluate(() => Tentativo.invia())));
    await fino(() => S.R.r.length === 2);
    await att(2600);
    const righe = await J(() => S.R.r),
      resta = await F[righe[1] === 'mondo' ? 1 : 2].locator('.letriga.ora').textContent();
    T('due insieme: una entra, l’altra resta scritta', righe.length === 2 && resta === (righe[1] === 'mondo' ? 'SCUSA' : 'MONDO'), [righe, resta]);
    await J(() => (S.R.scr = ''));
    await p.keyboard.type('scala');
    await p.keyboard.press('Enter');
    T('trovata scrivendo sulla TV', await fino(() => S.R.s === 'fine' && S.R.trovate === 1 && !/chiusa/.test($('#app').textContent)));
    T('e un telefono ha il tasto per un’altra', await F[0].waitForSelector('.btn.pri').then(() => 1, () => 0));
    T('le persone sono le stesse', era === (await J(() => JSON.stringify(S.people.map(p => p.id)))));

    /* turno di chi non ha il telefono: può scrivere anche chi comanda */
    await avvia({}, 'scala');
    await J(() => {
      entra('Dino');
      S.R.ps = [S.people.at(-1).id];
      S.R.mosse++;
      render({});
    });
    const capo = await J(() => S.people.findIndex(p => p.id === Comando.admin()));
    await F[capo].waitForFunction(() => /Scrivi per Dino/.test(m.textContent));
    T('per chi non ha il telefono: TV e admin', await J(() => !!$('#app .lettast [data-a=letK]')));

    /* ognuno per sé */
    await avvia({ m: 'ognuno' }, 'scala');
    for (const f of F) await f.waitForSelector('.lettast:not(.letferma)');
    T('sulla TV non ci sono lettere', await J(() => !$('#app .let') && $('#app .letmini')));
    await scrivi(F[0], 'carta');
    await fino(() => S.R.tab[S.people[0].id]?.length === 1);
    await att(1900);
    await scrivi(F[0], 'scala');
    await scrivi(F[1], 'scala');
    T('più di metà ha finito: parte il tempo', await fino(() => !!S.R.end && left() > 100));
    T('chi non ha il telefono lo sa', await J(() => /Dino.*in coppia/.test($('#app').textContent)));
    await att(1900);
    T('chi ha finito non sa ancora la parola da qui', await F[2].evaluate(() => !schermo.w));
    await alta('ognuno', 'ognuno');
    await altaT(F[1], 'ognuno 320', 'tel320');
    await scrivi(F[2], 'mondo');
    await fino(() => S.R.tab[S.people[2].id]?.length === 1);
    await att(1900);
    await scrivi(F[2], 'scala');
    T('finiti tutti si scopre', await fino(() => S.R.s === 'fine'));
    T('il primo ha il tasto', await F[1].waitForSelector('.btn.pri').then(() => 1, () => 0));
    await att(400);
    await alta('ognuno fine', 'ognunofine');
  }
  const quali = (process.env.VISTE || '1920x1080,1366x768,1280x620,820x1180,390x844').split(',').map(x => x.split('x').map(Number));
  if (fa('misure')) {
    await J(() => {
      while (S.people.length < 30) entra(['Massimiliano', 'Al', 'Francesca B.', 'Giada'][S.people.length % 4] + S.people.length);
      render();
    });
    for (const [w, h] of quali) {
      await p.setViewportSize({ width: w, height: h });
      for (const luce of w === 1920 || w === 1366 ? ['dark', 'light'] : ['dark'])
        for (const [n, t] of [
          [4, 5],
          [5, 6],
          [8, 8],
        ])
          for (const fine of [0, 1]) {
            await avvia({ n, t }, null);
            await J(
              ([fine, luce]) => {
                const R = S.R;
                S.tema = luce;
                const T = Vocabolario.t[R.n];
                while (R.r.length < R.t - 2) R.r.push(T.substr(rnd(T.length / R.n) * R.n, R.n)), R.chi.push(1 + R.r.length);
                R.scr = R.w.slice(0, 3);
                R.giocate = 3;
                R.ps = [S.people[4].id];
                if (fine) letFine(R);
                render({});
                document.querySelectorAll('canvas.festa').forEach(e => e.remove());
              },
              [fine, luce],
            );
            await J(() => $('.sipario')?.remove());
            await att(250);
            if (w > 1000) await alta(`${w}×${h} ${luce} ${n}/${t}${fine ? ' fine' : ''}`, `${w}_${luce}_${n}${fine ? 'f' : ''}`);
            else {
              T(`${w}×${h} ${n}/${t}: non esce di lato`, await J(() => document.scrollingElement.scrollWidth <= innerWidth));
              await p.screenshot({ path: `${OUT}lettere_${w}_${n}${fine ? 'f' : ''}.png` });
            }
          }
      for (const quanti of w > 1000 ? [3, 6, 14, 30] : [30])
        for (const [n, t] of [
          [5, 6],
          [8, 8],
        ])
          for (const fine of [0, 1]) {
            const r = await J(
              ([quanti, n, t, fine]) => {
                Object.assign(S.lett, { m: 'ognuno', n, t });
                apri('lettere');
                partenza('lettere');
                const R = S.R,
                  T = Vocabolario.t[n];
                R.ins = 0;
                R.tab = {};
                S.people.slice(0, quanti).forEach((p, k) => {
                  R.tab[p.id] = Array.from({ length: 1 + (k % (t - 1)) }, () => T.substr(rnd(T.length / n) * n, n));
                  if (k % 3 === 0) R.tab[p.id].push(R.w);
                });
                if (fine) letFine(R);
                render({});
                return [document.scrollingElement.scrollHeight - innerHeight, document.scrollingElement.scrollWidth - innerWidth];
              },
              [quanti, n, t, fine],
            );
            T(`${w}×${h} ognuno in ${quanti}, ${n}/${t}${fine ? ' fine' : ''}`, r[1] <= 0 && (w < 1000 || r[0] <= 1), r);
            await J(() => $('.sipario')?.remove());
            await att(200);
            await p.screenshot({ path: `${OUT}lettere_ogn_${w}_${quanti}_${n}${fine ? 'f' : ''}.png` });
          }
    }
  }
  console.log(L.err.length ? `!! ${L.err.length} problemi` : `lettere: ${ok} prove passate, nessun problema`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
