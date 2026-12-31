// Uno: il mazzo, ogni regola del foglio ufficiale, centinaia di mani intere, poi telefoni veri, sfida, «Uno!» dimenticato e misure.
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L;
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
    F = [];
  const fino = async (f, a, ms = 7000) => {
    for (let i = 0; i < ms / 100; i++) {
      if (await J(f, a)) return true;
      await att(100);
    }
    return false;
  };
  // senza il lampo «Tocca a te» e con le carte già ferme
  const foto = async (f, n) => {
    await f.evaluate(
      () => (
        document.querySelector('.lampo')?.remove(),
        document.getAnimations().forEach(a => a.effect?.getTiming().iterations !== Infinity && a.finish())
      ),
    );
    await f.screenshot({ path: `${OUT}${n}.png` });
  };
  const m = await J(() => {
    const L = Array.from({ length: 108 }, (_, c) => c),
      q = t => L.filter(c => Uno.tipo(c) === t).length;
    return [
      q(0),
      q(1),
      q(9),
      q('salta'),
      q('giro'),
      q('+2'),
      q('jolly'),
      q('+4'),
      L.reduce((a, c) => a + Uno.punti(c), 0),
    ].join();
  });
  T('108 carte: 4 zeri, 8 per numero, 8 per simbolo, 4 jolly e 4 +4', m === '4,8,8,8,8,8,4,4,1240', m);
  // una mano preparata: [carte di ognuno], carta sul tavolo, e poi si vede che cosa succede
  await J(() => {
    window.via = (mani, cima, col, extra = {}) => {
      const n = mani.length;
      S.sound = false;
      S.R = { g: 'uno', id: ++S.bn, s: 'gioco', po: mani.map((_, i) => 'x' + i), tifo: {} };
      S.tav = { uno: { n, m: 0, r22: 0, r44: 0, ...extra.re } };
      delete extra.re;
      G.uno.via(S.R);
      const usate = [...mani.flat(), cima];
      Object.assign(S.R, {
        mani: mani.map(h => [...h]),
        sc: [cima],
        mz: Array.from({ length: 108 }, (_, c) => c).filter(c => !usate.includes(c)),
        col: col ?? Uno.colore(cima),
        t: 0,
        dir: 1,
        p: 'tira',
        giocate: 1,
        deb: null,
        un: null,
        ...extra,
      });
      return S.R;
    };
    window.quante = () => S.R.mani.map(h => h.length).join();
  });
  // rosso 0–24, giallo 25–49, verde 50–74, blu 75–99. +0 lo zero, +13 il 7, +19 salta, +21 giro, +23 +2
  const R = (f, a) => J(f, a);
  T(
    'stesso colore, stesso numero, stesso simbolo, jolly',
    (await R(() => {
      const r = via([[1, 38, 63, 51, 100, 104], [2], [3]], 13);
      return unoLecite(r).join();
    })) === '1,38,63,100,104',
  );
  T(
    'salta turno',
    (await R(() => {
      const r = via(
        [
          [19, 1],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 19);
      return r.t;
    })) === 2,
  );
  T(
    'cambia giro',
    (await R(() => {
      const r = via(
        [
          [21, 1],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 21);
      return [r.t, r.dir].join();
    })) === '2,-1',
  );
  T(
    'in due «cambia giro» fa giocare ancora',
    (await R(() => {
      const r = via(
        [
          [21, 1, 2],
          [3, 4],
        ],
        13,
      );
      unoGioca(r, 21);
      return r.t;
    })) === 0,
  );
  T(
    '+2: pesca 2 e salta',
    (await R(() => {
      const r = via(
        [
          [23, 1],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 23);
      return r.t + '|' + quante();
    })) === '2|1,4,2',
  );
  T(
    '+2 sopra +2 se si accumulano',
    (await R(() => {
      const r = via(
        [
          [23, 1],
          [48, 3],
          [4, 5],
        ],
        13,
        0,
        { re: { r22: 1 } },
      );
      unoGioca(r, 23);
      const a = r.p + r.t;
      unoGioca(r, 48);
      return a + '|' + r.t + '|' + quante();
    })) === 'deb1|0|1,1,6',
  );
  T(
    'cambia colore',
    (await R(() => {
      const r = via(
        [
          [100, 1],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 100);
      const a = r.p;
      unoColore(r, 3);
      return [a, r.col, r.t].join();
    })) === 'colore,3,1',
  );
  T(
    '+4 accettato: pesca 4 e salta',
    (await R(() => {
      const r = via(
        [
          [104, 30],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 104, 2);
      const a = r.p;
      unoPrendi(r);
      return [a, r.t, r.col].join() + '|' + quante();
    })) === 'deb,2,2|1,6,2',
  );
  T(
    'sfida vinta: pesca 4 chi l’ha giocato, chi sfida gioca',
    (await R(() => {
      const r = via(
        [
          [104, 1],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 104, 2);
      unoSfida(r);
      G.uno.end(r);
      return [r.p, r.t].join() + '|' + quante();
    })) === 'tira,1|5,2,2',
  );
  T(
    'sfida persa: ne pesca 6 e salta',
    (await R(() => {
      const r = via(
        [
          [104, 30],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 104, 2);
      unoSfida(r);
      G.uno.end(r);
      return [r.p, r.t].join() + '|' + quante();
    })) === 'tira,2|1,8,2',
  );
  T(
    'avere un altro jolly o lo stesso numero non è un bluff',
    !(await R(() => {
      const r = via(
        [
          [104, 100, 38],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 104, 2);
      return r.bluff;
    })),
  );
  T(
    'pescata una carta buona si può giocare solo quella',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
        ],
        13,
      );
      r.mz.push(5);
      unoPrendi(r);
      return r.p + unoLecite(r).join() + r.t;
    })) === 'pescata50',
  );
  T(
    'o tenerla',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
        ],
        13,
      );
      r.mz.push(5);
      unoPrendi(r);
      unoPassa(r);
      return r.p + r.t;
    })) === 'tira1',
  );
  T(
    'pescata una carta no il turno passa',
    (await R(() => {
      const r = via([[60], [2, 3]], 13);
      r.mz.push(61);
      unoPrendi(r);
      return r.p + r.t;
    })) === 'tira1',
  );
  T(
    '«pesca finché va bene»',
    (await R(() => {
      const r = via([[60], [2, 3]], 13, 0, { re: { fi: 1 } });
      r.mz.push(5, 61, 62);
      unoPrendi(r);
      return r.p + quante();
    })) === 'pescata4,2',
  );
  T(
    'e non si ferma prima, nemmeno con 59 carte in mano',
    (await R(() => {
      const tante = Array.from({ length: 75 }, (_, i) => 25 + i).filter(c => Uno.tipo(c) !== Uno.tipo(9) && c !== 25 && c !== 26),
        r = via([tante.slice(0, 59), [2, 3]], 9, 0, { re: { fi: 1 } });
      r.mz.push(5, 25);
      unoPrendi(r);
      return r.p + quante();
    })) === 'pescata61,2',
  );
  // le regole di casa
  const lec = (re, mano, cima, col) =>
    R(
      ([re, mano, cima, col]) => {
        const r = via([[1, 2], mano, [4, 5]], cima, col, { re, t: 1, p: 'deb', deb: { n: 2, da: 0 } });
        return unoLecite(r).join();
      },
      [re, mano, cima, col],
    );
  T(
    'di partenza: +2 su +2 e +4 su +4, e basta',
    (await J(() => ((S.tav = {}), ['r22', 'r44', 'r42', 'r24'].map(k => +sceltaT('uno', k)).join()))) === '1,1,0,0',
  );
  T('risposte: come nel regolamento, nessuna', (await lec({}, [48, 104, 23], 98, 3)) === '');
  T('+2 su +2', (await lec({ r22: 1 }, [48, 104], 98, 3)) === '48');
  T('+4 su +2', (await lec({ r42: 1 }, [48, 104], 98, 3)) === '104');
  T('+4 su +4', (await lec({ r44: 1 }, [48, 105], 104, 1)) === '105');
  T('+2 su +4, solo del colore chiesto', (await lec({ r24: 1 }, [48, 23, 105], 104, 1)) === '48');
  T(
    'i +2 e i +4 si sommano',
    (await R(() => {
      const r = via(
        [
          [23, 1],
          [104, 3],
          [4, 5],
        ],
        13,
        0,
        { re: { r42: 1 } },
      );
      unoGioca(r, 23);
      unoGioca(r, 104, 2);
      unoPrendi(r);
      return quante();
    })) === '1,1,8',
  );
  T(
    '+4 solo senza il colore, senza contestare',
    (await R(() => {
      const r = via(
        [
          [104, 1],
          [2, 3],
          [4, 5],
        ],
        13,
        0,
        { re: { sf: 1 } },
      );
      const a = unoLecite(r).join();
      r.mani[0] = [104, 30];
      unoGioca(r, 104, 2);
      return a + quante() + r.t;
    })) === '11,6,22',
  );
  T(
    '+4 sempre',
    (await R(() => {
      const r = via(
        [
          [104, 1],
          [2, 3],
          [4, 5],
        ],
        13,
        0,
        { re: { sf: 2 } },
      );
      unoGioca(r, 104, 2);
      unoSfida(r);
      return quante() + r.t;
    })) === '1,6,22',
  );
  T(
    'chi può deve giocare',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
        ],
        13,
        0,
        { re: { ob: 1 } },
      );
      unoPrendi(r);
      return quante() + unoBottoni(r).length;
    })) === '2,20',
  );
  T(
    'chi dimentica «Uno» ne pesca 4',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
        ],
        13,
        0,
        { re: { du: 4 } },
      );
      unoGioca(r, 1);
      r.un = 0;
      unoBeccato(r, 1);
      return quante();
    })) === '5,2',
  );
  T(
    'il 7 scambia le mani',
    (await R(() => {
      const r = via([[13, 60, 61], [2, 3], [4]], 1, 0, { re: { sz: 1 } });
      unoGioca(r, 13);
      const a = r.p;
      unoScambia(r, 2);
      return a + r.mani.map(h => h.join('.')).join() + r.t;
    })) === 'scambia4,2.3,60.611',
  );
  T(
    'con lo 0 ognuno passa le carte',
    (await R(() => {
      const r = via([[0, 60, 61], [2, 3], [4]], 1, 0, { re: { sz: 1 } });
      unoGioca(r, 0);
      return r.mani.map(h => h.join('.')).join() + r.t;
    })) === '4,60.61,2.31',
  );
  T(
    'la carta identica fuori turno, poi si va avanti da lì',
    (await R(() => {
      const r = via(
        [
          [2, 60],
          [3, 4],
          [14, 30],
          [31, 32],
        ],
        13,
        0,
        { re: { id: 1 } },
      );
      unoSalta(r, 14);
      return quante() + r.t;
    })) === '2,2,1,23',
  );
  T(
    'fuori turno solo se è identica e se si è scelto',
    (await R(() => {
      const r = via(
        [
          [2, 60],
          [3, 4],
          [14, 30],
        ],
        13,
      );
      unoSalta(r, 14);
      r.re.id = 1;
      unoSalta(r, 3);
      return quante();
    })) === '2,2,2',
  );
  T(
    'ognuno segna i suoi: vince chi ne ha meno',
    (await R(() => {
      const r = via([[1], [100, 24], [4]], 13, 0, { re: { pu: 1, m: 200 } });
      r.tot = [90, 180, 40];
      unoGioca(r, 1);
      unoContati(r);
      return r.s + r.vince + r.tot.join();
    })) === 'fine290,250,42',
  );
  // «Uno!»
  T(
    'non detto e beccato: pesca 2',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 1);
      r.un = 0;
      r.detto = null;
      unoBeccato(r, 2);
      return quante() + r.t + r.un;
    })) === '3,2,21null',
  );
  T(
    'dopo che ha giocato il prossimo è tardi',
    (await R(() => {
      const r = via(
        [
          [1, 60],
          [2, 3],
          [4, 5],
        ],
        13,
      );
      unoGioca(r, 1);
      r.un = 0;
      unoGioca(r, 2);
      unoBeccato(r, 2);
      return r.mani[0].length;
    })) === 1,
  );
  // la fine
  T(
    'ultima carta +2: si pesca e poi si conta',
    (await R(() => {
      const r = via([[23], [2, 3], [4, 5]], 13);
      r.serve = 500;
      unoGioca(r, 23);
      return r.p + quante() + (r.tot[0] === r.mani.flat().reduce((a, c) => a + Uno.punti(c), 0));
    })) === 'conta0,4,2true',
  );
  T(
    'finito il mazzo si rimischiano gli scarti',
    (await R(() => {
      const r = via([[60], [2, 3]], 13);
      r.sc = [...r.mz, 13];
      r.mz = [];
      const n = r.sc.length;
      unoPrendi(r);
      return r.sc.join() + (r.mz.length === n - 2);
    })) === '13true',
  );
  // la prima carta scoperta
  const prime = await R(() => {
    const no = [],
      visti = {};
    for (let g = 0; g < 1500; g++) {
      const n = 2 + (g % 9),
        r = via(Array(n).fill([]), 13);
      G.uno.via(r);
      const t = Uno.tipo(r.sc[0]),
        dopo = (r.maz + 1) % n,
        due = (r.maz + 2) % n;
      visti[t] = 1;
      const giusto =
        t === '+4'
          ? false
          : t === 'salta'
            ? r.t === due
            : t === 'giro'
              ? r.t === r.maz && r.dir === -1
              : t === '+2'
                ? r.t === due && r.mani[dopo].length === 9
                : t === 'jolly'
                  ? r.p === 'colore' && r.t === dopo
                  : r.t === dopo;
      if (!giusto) no.push(t + ' in ' + n);
      if (t === 'jolly') {
        unoColore(r, 1);
        if (r.p !== 'tira' || r.t !== dopo || r.col !== 1) no.push('jolly dopo');
      }
    }
    return [no.slice(0, 4).join(), Object.keys(visti).length];
  });
  T('la prima carta scoperta vale come dice il regolamento', !prime[0] && prime[1] >= 14, prime.join('|'));
  // mani intere
  const giri = await R(() => {
    const no = [];
    let max = 0,
      tot = 0;
    for (let n = 2; n <= 10; n++)
      for (let g = 0; g < 60; g++) {
        const r = via(Array(n).fill([]), 13);
        // metà con le regole ufficiali, metà con quelle di casa a caso
        S.tav.uno = { n, m: g % 3 ? 0 : 200 };
        if (g % 2) for (const k of UNO_RE) S.tav.uno[k] = k === 'du' ? [2, 4][rnd(2)] : rnd(k === 'sf' ? 3 : 2);
        G.uno.via(r);
        let k = 0;
        while (r.s !== 'fine' && k++ < 20000) {
          const tutte = [...r.mz, ...r.mani.flat(), ...r.sc];
          if (new Set(tutte).size !== 108 || tutte.length !== 108) no.push(n + ' carte perse');
          max = Math.max(max, ...r.mani.map(h => h.length));
          G.uno.end(r);
        }
        tot += k;
        if (r.s !== 'fine') no.push(n + ' non finisce ' + r.p);
      }
    S.R = null;
    S.view = 'home';
    S.sound = true;
    return [no.slice(0, 4).join(), `${max} carte in mano al massimo, ${Math.round(tot / 540)} mosse`];
  });
  T('540 partite da 2 a 10: finiscono e non si perde una carta', !giri[0], giri[0]);
  console.log('   ', giri[1]);
  // telefoni veri: Ada, Bea (telefono piccolo e chiaro), Ciro; Dora senza telefono
  for (const [i, n] of ['Ada', 'Bea', 'Ciro'].entries()) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: i === 1,
      vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 844 },
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  await J(() => entra('Dora', false));
  const id = await J(() => ['Ada', 'Bea', 'Ciro', 'Dora'].map(n => S.people.find(x => x.name === n).id));
  await J(() => {
    S.tav = {};
    apri('uno');
    render();
  });
  await p.screenshot({ path: OUT + 'uno_prima.png' });
  await J(id => {
    ACT.avvia();
    S.R.po = [...id];
    Object.assign(S.R, {
      mani: [
        [1, 60, 104, 8, 11, 16, 27, 34, 51, 57, 62, 77, 82],
        [2, 30, 55, 80, 13, 90, 100],
        [4, 5, 31],
        [7, 32, 19],
      ],
      sc: [14],
      col: 0,
      t: 0,
      dir: 1,
      p: 'tira',
      un: null,
      deb: null,
      maz: 3,
    });
    const u = [...S.R.mani.flat(), 14];
    S.R.mz = Array.from({ length: 108 }, (_, c) => c).filter(c => !u.includes(c));
    S.R.mosse = 1;
    toccaT(S.R);
    render();
  }, id);
  await F[0].waitForSelector('.giocam.pri');
  const segreto = () =>
    J(() => {
      const s = document.querySelector('#strato'),
        viste = [...s.querySelectorAll('.davanti svg'), ...document.querySelectorAll('#app svg.unoc')].map(e =>
          e.getAttribute('aria-label'),
        ),
        R = S.R;
      return viste.length === R.sc.slice(-6).length ? '' : viste.join();
    });
  T('sulla TV si vedono solo le carte giocate', !(await segreto()), await segreto());
  T('chi non ha il colore non vede l’avviso, chi lo ha sì', await F[0].evaluate(() => /bluff/.test(schermo.av?.[104] || '')));
  await foto(F[0], 'uno_tel');
  // il +4 da bluffatore
  await F[0].locator('.cartam').last().tap();
  await F[0].waitForSelector('.avvisom');
  await foto(F[0], 'uno_tel_bluff');
  await F[0].locator('.giocam').tap();
  await F[0].waitForSelector('.btn.u2');
  await foto(F[0], 'uno_tel_colore');
  await F[0].locator('.btn.u2').tap();
  T('il colore scelto arriva alla TV', await fino(() => S.R.p === 'deb' && S.R.col === 2 && S.R.t === 1));
  await F[1].waitForFunction(() => /Non ci credo/.test(document.querySelector('#m').textContent));
  await foto(F[1], 'uno_tel_sfida');
  T(
    'nel telefono piccolo ci sta tutto',
    await F[1].evaluate(() => document.documentElement.scrollHeight <= innerHeight + 4),
    await F[1].evaluate(() => document.documentElement.scrollHeight + ' ' + innerHeight),
  );
  T(
    'chi non è di turno non può sfidare',
    !(await F[2].evaluate(() => /Non ci credo/.test(document.querySelector('#m').textContent))),
  );
  await F[1].locator('.btn', { hasText: 'Non ci credo' }).tap();
  T('sfida vinta dal telefono', await fino(() => S.R.p === 'svela' && S.R.mani[0].length === 16));
  await F[1].waitForSelector('.amico');
  T(
    'le carte di chi ha bluffato le vede solo chi ha sfidato',
    (await F[1].locator('.amico .cartina').count()) === 12 && !(await F[2].locator('.amico').count()) && !(await segreto()),
  );
  await foto(F[1], 'uno_tel_svela');
  await p.screenshot({ path: OUT + 'uno_svela.png' });
  await p.clock.runFor(5000);
  await fino(() => S.R.p === 'tira' && S.R.t === 1);
  // «Uno!»: Bea resta con due carte, gioca senza dirlo e Ciro se ne accorge
  await J(() => {
    S.R.mz.push(...S.R.mani[1].splice(0, 7).filter(c => c !== 55 && c !== 30));
    S.R.mani[1] = [30, 55];
    S.R.mosse++;
    render();
  });
  await F[1].waitForFunction(() => [...document.querySelectorAll('.tastim .btn')].some(x => x.textContent === 'Uno!'));
  await F[1].locator('.cartam').last().tap();
  await foto(F[1], 'uno_tel_uno');
  await F[1].locator('.giocam').tap();
  await fino(() => S.R.un === 1);
  await F[2].waitForFunction(() => /non ha detto Uno/.test(document.querySelector('#m').textContent));
  await foto(F[2], 'uno_tel_beccato');
  await F[2].locator('.btn', { hasText: 'non ha detto Uno' }).tap();
  T('beccato dal telefono: pesca 2', await fino(() => S.R.un === null && S.R.mani[1].length === 3));
  // stavolta lo dice prima
  await J(() => {
    Object.assign(S.R, { t: 1, p: 'tira', col: 2 });
    S.R.mz.push(...S.R.mani[1].splice(0));
    S.R.mz = S.R.mz.filter(c => c !== 56 && c !== 30);
    S.R.mani[1] = [30, 56];
    S.R.mosse++;
    toccaT(S.R);
    render();
  });
  await F[1].locator('.tastim .btn', { hasText: 'Uno!' }).tap();
  await fino(() => S.R.detto === 1);
  await F[1].locator('.cartam').last().tap();
  await F[1].locator('.giocam').tap();
  T('detto prima: nessuno può dire niente', await fino(() => S.R.mani[1].length === 1 && S.R.un === null && S.R.t === 2));
  // si pesca dal telefono
  await J(() => {
    S.R.mz.push(
      S.R.mz.splice(
        S.R.mz.findIndex(c => Uno.colore(c) === 2),
        1,
      )[0],
    );
    render();
  });
  await F[2].locator('.btn', { hasText: 'Pesca' }).tap();
  T('pescata una carta buona', await fino(() => S.R.p === 'pescata' && S.R.t === 2));
  await F[2].waitForFunction(() => /Tieni la carta/.test(document.querySelector('#m').textContent));
  await foto(F[2], 'uno_tel_pescata');
  await F[2].locator('.btn', { hasText: 'Tieni la carta' }).tap();
  // Dora non ha il telefono
  T('tocca a chi non ha il telefono, le sue carte restano coperte', (await fino(() => S.R.t === 3)) && !(await segreto()));
  // le guarda sul telefono di chi ha appena giocato
  // chi ha già prestato il telefono una volta lo ripresta: qui si riparte da chi ha appena giocato
  await J(() => ((S.R.pre = null), render()));
  await F[2].waitForFunction(() => /Sono Dora/.test(document.querySelector('#m').textContent));
  T('sulla TV non c’è modo di vederle', !(await p.locator('[data-a=tavG], .tvcarte').count()));
  await p.screenshot({ path: OUT + 'uno_senza.png' });
  await foto(F[2], 'uno_tel_passa');
  await F[2].locator('.btn', { hasText: 'Sono Dora' }).tap();
  await F[2].waitForSelector('.cartam');
  const diDora = await J(() =>
    S.R.mani[3]
      .map(c => Uno.nome(c))
      .sort()
      .join(),
  );
  T(
    'sul telefono prestato ci sono le carte di chi gioca',
    (await F[2].evaluate(() =>
      [...document.querySelectorAll('.cartam')]
        .map(e => e.getAttribute('aria-label'))
        .sort()
        .join(),
    )) === diDora,
  );
  await foto(F[2], 'uno_tel_prestato');
  await J(() => {
    S.R.mz.push(
      S.R.mz.splice(
        S.R.mz.findIndex(c => c < 100 && !unoBuona(S.R, c)),
        1,
      )[0],
    );
    render();
  });
  await F[2].locator('.btn', { hasText: 'Pesca' }).tap();
  T('pesca dal telefono prestato', await fino(() => S.R.mani[3].length === 4));
  await F[2].waitForFunction(() => /Sono Ciro/.test(document.querySelector('#m').textContent));
  T('poi il telefono torna al suo padrone, con le carte ancora nascoste', !(await F[2].locator('.cartam').count()));
  await F[2].locator('.btn', { hasText: 'Sono Ciro' }).tap();
  await F[2].waitForSelector('.cartam');
  // tempo scaduto e pausa
  const prima = await J(() => S.R.mosse);
  await J(() => {
    ACT.pausa();
    render();
  });
  await p.clock.runFor(60000);
  T('in pausa il tempo non scade', (await J(() => S.R.mosse)) === prima);
  await J(() => {
    ACT.pausa();
    render();
  });
  await p.clock.runFor(32000);
  T('tempo scaduto: si pesca e si va avanti', await fino(n => S.R.mosse > n || S.R.t !== 3, prima));
  // tante carte in mano, nel telefono piccolo
  await J(() => {
    S.R.mani[1].push(...S.R.mz.splice(0, 22));
    Object.assign(S.R, { t: 1, p: 'tira' });
    S.R.mosse++;
    toccaT(S.R);
    render();
  });
  await att(900);
  await foto(F[1], 'uno_tel_tante');
  T(
    '23 carte nel telefono da 320',
    await F[1].evaluate(
      () =>
        document.documentElement.scrollHeight <= innerHeight + 4 &&
        [...document.querySelectorAll('.cartam')].every(e => e.getBoundingClientRect().right <= innerWidth + 1),
    ),
  );
  await F[1].locator('.sm2:not(.occhio)').tap();
  await foto(F[1], 'uno_aiuto');
  await F[1].locator('.aiutoc .btn').tap();
  // la fine
  await J(() => {
    let k = 0;
    for (const x of S.people) x.f = 1;
    while (S.R.s !== 'fine' && k++ < 5000) G.uno.end(S.R);
    for (const x of S.people) delete x.f;
    render();
  });
  T(
    '3 punti a chi vince',
    await J(() => S.R.s === 'fine' && S.people.every(x => x.pts === (x.id === S.R.po[S.R.vince] ? 3 : 0))),
  );
  await p.screenshot({ path: OUT + 'uno_fine.png' });
  for (const [w, h, n] of [
    [1366, 768, 10],
    [1920, 1080, 10],
    [820, 1180, 4],
    [390, 844, 4],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    await J(n => {
      while (here().length < n) entra('Persona ' + S.people.length, false);
      S.tav = { uno: { n, m: 500 } };
      apri('uno');
      ACT.avvia();
      if (S.R.s === 'set') ACT.tavV();
      S.tema = 'light';
      for (let i = 0; i < 25 && S.R.p !== 'conta'; i++) G.uno.end(S.R);
      render();
    }, n);
    await att(300);
    T(
      `${w}×${h}: niente fuori`,
      await J(
        w =>
          document.scrollingElement.scrollWidth <= innerWidth + 1 &&
          (w < 900 || document.scrollingElement.scrollHeight <= innerHeight + 2),
        w,
      ),
    );
    await p.screenshot({ path: `${OUT}uno_${w}.png` });
  }
  console.log(`uno: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e.stack);
  process.exit(1);
});
