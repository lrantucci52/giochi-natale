// Forza 4, dama e scacchi sul sito vero: chi muove, tocco e trascinamento, squadre a turno, tempo, patta, resa, promozione, mossa ripresa,
// telecomando, misure. Le regole si provano in tavoliere-regole.js. SOLO=gioco,squadre,misure
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L,
  SOLO = process.env.SOLO?.split(','),
  fa = x => !SOLO || SOLO.includes(x);
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
// una TV con i suoi telefoni; ogni parte ha la sua, così vanno insieme
const serata = async (b, nomi, o = {}) => {
  const p = await L.tv(b, { clock: false, ...o }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    F = {};
  const fino = async (f, a, ms = 6000) => {
    for (let i = 0; i < ms / 50; i++) {
      if (await J(f, a)) return true;
      await att(50);
    }
    return false;
  };
  for (const [i, n] of nomi.entries()) {
    const f = await L.phone(b, cod, n, {
      bot: false,
      light: i === 1,
      vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 760 },
    });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    await fino(n => S.people.length > n, i);
    F[await J(n => S.people.find(p => p.name === n).id, n)] = f;
  }
  await att(1500); // la scritta che entra una persona
  // il telefono che ha la mossa, e la mossa fatta con il dito: un tocco, due tocchi o un trascinamento
  const mano = async () => F[await J(() => tvlMano(S.R))],
    punto = async (f, i) => {
      const [x, y] = await f.evaluate(i => {
        const { R, C, bx, by } = Tavoliere.TIPI[schermo.tg],
          [r, c] = Tavoliere.vista(schermo.tg, i, schermo.gi),
          q = m.querySelector('.tvl').getBoundingClientRect();
        return [
          q.left + (q.width * (bx + ((c + 0.5) * (100 - 2 * bx)) / C)) / 100,
          q.top + (q.height * (by + ((r + 0.5) * (100 - 2 * by)) / R)) / 100,
        ];
      }, i);
      return [x, y];
    },
    dito = async (f, L, trascina) => {
      const n = await J(() => S.R.mosse);
      const P = [];
      for (const i of L) P.push(await punto(f, i));
      if (trascina) {
        await f.mouse.move(...P[0]);
        await f.mouse.down();
        await f.mouse.move((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
        await f.mouse.move(...P[1]);
        await f.mouse.up();
      } else for (const x of P) await f.mouse.click(...x);
      return fino(n => S.R.mosse > n, n, 3000);
    },
    via = (g, o = {}, pos) =>
      J(
        ([g, o, pos]) => {
          Object.assign(S.tvl, { m: 1, chi: 'turno', aiuti: 1, dama: 5, scacchi: 10 }, o);
          apri(g);
          ACT.avvia();
          ACT.tvlV();
          if (pos) S.R.pos = pos;
          render({});
        },
        [g, o, pos],
      );
  const pronto = async () => {
    const k = await J(() => `tv${S.R.id}.${S.R.mosse}.`);
    const f = await mano();
    await f.waitForFunction(k => schermo?.k?.startsWith(k), k);
    return f;
  };
  return { p, J, F, fino, mano, dito, via, pronto, punto };
};
const PARTI = {
  gioco: async b => {
    const { p, J, F, fino, mano, dito, via, pronto, punto } = await serata(b, ['Ada', 'Bea']);
    /* forza 4 */
    await via('forza4', { m: 3 });
    let f = await pronto();
    const altro = Object.values(F).find(x => x !== f);
    T(
      'muove solo il telefono di chi è di turno',
      !(await altro.locator('.tvlb').count()) && (await f.locator('.tvlb').count()) === 7,
    );
    T('sulla TV i tasti sono spenti, con «Fai da qui»', await J(() => !$('#app .tvl [data-a]') && !!$('#app .daltel')));
    T('un tocco e il gettone cade', await dito(f, [3]));
    T('in fondo alla colonna', await J(() => S.R.pos[38] === '0'));
    f = await pronto();
    T('il turno passa all’altro telefono', f === altro);
    // scorrendo con il dito si vede dove cadrebbe, e cade dove si lascia
    const [a, z] = [await punto(f, 0), await punto(f, 4)];
    await f.mouse.move(...a);
    await f.mouse.down();
    await f.mouse.move(...z);
    T('scorrendo si illumina la colonna', await f.evaluate(() => m.querySelectorAll('.tvlb.su').length === 1));
    await f.mouse.up();
    T('e cade dove si alza il dito', await fino(() => S.R.pos[39] === '1'));
    for (const c of ['3', '4', '3', '4']) await J(c => (tvlMossa(S.R, c), render({})), c);
    await J(() => (tvlMossa(S.R, '3'), render({})));
    T(
      'quattro in fila: una partita vinta, si va avanti',
      await J(() => S.R.s === 'esito' && S.R.pt[0] === 1 && S.R.li.length === 4),
    );
    await J(() => (ACT.tvlA(), render({})));
    T('ora comincia l’altro', await J(() => S.R.s === 'gioco' && tvlT(S.R) === 1));
    await J(() => (clearInterval(tick), (S.R.end = Date.now()), G.forza4.end(S.R), render({})));
    T('tempo finito: la mossa esce a caso', await J(() => S.R.storia.length === 1 && tvlT(S.R) === 0));
    await J(() => {
      for (const c of ['0', '1', '0', '1', '0', '1']) tvlMossa(S.R, c === '0' && tvlT(S.R) ? '6' : c);
      render({});
    });
    /* la mossa ripresa e rimessa */
    await via('forza4');
    await J(() => (['3', '3', '2'].forEach(m => tvlMossa(S.R, m)), render({})));
    const r = await J(() => {
      const R = S.R,
        p = R.pos,
        g = R.giri.join();
      G.forza4.corrFa(R, 'mosse', '-', 2);
      const dopo = [R.storia.length, tvlT(R), R.giri.join()],
        c = G.forza4.corr(R)[0];
      G.forza4.corrFa(R, 'mosse', '-', 3);
      return { dopo, max: c.max, uguale: R.pos === p && R.giri.join() === g };
    });
    T('una mossa si riprende e si rimette', r.dopo.join() === '2,0,1,1' && r.max === 3 && r.uguale, r);
    /* dama: si tocca una pedina, si vede dove va; presa doppia obbligatoria */
    await via('dama');
    f = await pronto();
    await f.mouse.click(...(await punto(f, 41)));
    T('dama: toccata una pedina si vedono le mosse', (await f.locator('.tvlc.puoi').count()) >= 1);
    await f.mouse.click(...(await punto(f, 41)));
    T('ritoccata si rimette giù', !(await f.locator('.tvlc.puoi').count()));
    const da = await f.evaluate(() => Mossa.mosse()[0].p);
    T('trascinata', await dito(f, da, 1));
    await f.waitForTimeout(150);
    T('la mossa trascinata non si rivede partire', await f.evaluate(() => Mossa.da === 0));
    const vuota = Array(64).fill('.');
    Object.assign(vuota, { 45: 'b', 36: 'n', 20: 'n', 62: 'b', 0: 'n' });
    await via('dama', {}, vuota.join('') + ' 0 0');
    f = await pronto();
    T('dama: se si può mangiare lo dice', (await f.innerText('h1')) === 'Devi mangiare');
    T('e segna la pedina', (await f.locator('.tvlc.deve').count()) === 1);
    T('due salti con due tocchi', await dito(f, [45, 13]), await J(() => S.R.pos));
    T('mangiate tutte e due', await J(() => (S.R.pos.match(/n/g) || []).length === 1 && S.R.u.via.length === 2));
    /* patta proposta, rifiutata, accettata */
    const primo = await J(() => S.R.sq[0]),
      sec = await J(() => S.R.sq[1]);
    await F[primo].click('text=Proponi patta');
    await F[sec].waitForSelector('text=propone la patta');
    // il telefono può saperlo un attimo prima: la TV raccoglie le novità per 40 ms e poi si ridisegna
    T('la TV dice chi propone la patta', await fino(() => /propone la patta/.test(app.innerText)));
    await F[sec].click('text=No, si continua');
    T('rifiutata', await fino(() => S.R.patta == null && S.R.s === 'gioco'));
    await F[primo].waitForSelector('text=Proponi patta');
    await F[primo].click('text=Proponi patta');
    await F[sec].click('text=Accetta la patta');
    T('accettata: un punto a testa', await fino(() => S.R.s === 'fine' && S.R.vince == null && S.people.every(p => p.pts >= 1)));
    /* scacchi */
    await via('scacchi');
    f = await pronto();
    const nero = await J(() => S.R.sq[1]);
    T('chi ha il Nero vede il tavoliere dalla sua parte', await F[nero].evaluate(() => schermo.gi === 1));
    T('scacchi: due tocchi', await dito(f, [52, 36]));
    f = await pronto();
    T('trascinando', await dito(f, [12, 28], 1));
    await J(() => (['d1h5', 'b8c6', 'f1c4', 'g8f6'].forEach(m => tvlMossa(S.R, m)), render({})));
    f = await pronto();
    T('matto', await dito(f, [31, 13]));
    T('finisce: 3 punti', await J(() => S.R.s === 'fine' && S.R.vince === 0 && S.R.come === 'Scacco matto'));
    await p.screenshot({ path: OUT + 'tavoliere_matto.png' });
    // promozione
    await via(
      'scacchi',
      {},
      `........${'....P...'}....k...${'.'.repeat(32)}....K... 0 - - 0`.replace(/^(.{64}).*$/, (_, a) => a + ' 0 - - 0'),
    );
    f = await pronto();
    await f.mouse.click(...(await punto(f, 12)));
    await f.mouse.click(...(await punto(f, 4)));
    await f.waitForSelector('.tvlprom button');
    await f.screenshot({ path: OUT + 'tavoliere_promo.png' });
    await f.locator('.tvlprom button').nth(3).click();
    T('promozione a cavallo', await fino(() => S.R.pos[4] === 'N' || S.R.s === 'fine'));
    T(
      'e con re e cavallo contro re è patta',
      await J(() => S.R.s === 'fine' && S.R.vince == null),
      await J(() => [S.R.pos, S.R.come]),
    );
    /* tempo finito */
    await via('scacchi');
    await J(() => ((S.R.ore[0] = 0), (S.R.end = Date.now() - 1), G.scacchi.end(S.R), render({})));
    T('chi finisce il tempo perde', await J(() => S.R.s === 'fine' && S.R.vince === 1 && /tempo/.test(S.R.come)));
    await via('scacchi', {}, `${'.'.repeat(4)}k${'.'.repeat(51)}Q...K...`.slice(0, 64) + ' 0 - - 0');
    await J(() => (G.scacchi.end(S.R), render({})));
    T('ma è patta se l’altro ha solo il re', await J(() => S.R.s === 'fine' && S.R.vince == null));
    /* resa in due tocchi */
    await via('scacchi');
    const bianco = await J(() => S.R.sq[0]);
    await F[bianco].click('text=Mi arrendo');
    T('arrendersi chiede conferma', await J(() => S.R.s === 'gioco'));
    await F[bianco].click('text=Tocca ancora');
    T('e poi perde', await fino(() => S.R.s === 'fine' && S.R.vince === 1));
    await J(() => (ACT.tvlV(), render({})));
    T('rivincita: si scambiano i colori', (await J(() => S.R.sq[1])) === bianco);
    /* gli orologi vanno da soli, e si fermano con la pausa */
    const ora = () => J(() => $('[data-tvl="0"]').textContent);
    const o1 = await ora();
    await att(2300);
    T('l’orologio scende', (await ora()) !== o1);
    const t = await F[bianco].evaluate(() => [...m.querySelectorAll('[data-ora]')].map(x => x.textContent));
    T(
      'anche sul telefono',
      t.some(x => /9:5\d/.test(x)),
      t,
    );
    /* telecomando */
    await J(() => ((S.R.qui = S.R.quiK), render({})));
    await p.keyboard.press('ArrowDown');
    T('con le frecce si entra nel tavoliere', await J(() => document.activeElement.matches('.tvlb')));
    await J(() => $('#app .tvlb[data-v="52"]').focus());
    await p.keyboard.press('Enter');
    T('Invio sceglie il pezzo', await J(() => S.R.presa[0] === 52));
    await J(() => $('#app .tvlb[data-v="44"]').focus());
    await p.keyboard.press('ArrowUp');
    T('freccia su: la casella sopra', await J(() => document.activeElement.dataset.v === '36'));
    await p.keyboard.press('Enter');
    T('Invio muove', await J(() => S.R.pos[36] === 'P'));
    /* senza aiuti si può sbagliare */
    await via('scacchi', { aiuti: 0 });
    f = await pronto();
    await f.mouse.click(...(await punto(f, 52)));
    T(
      'senza aiuti le mosse non si vedono',
      !(await f.locator('.tvlc.puoi').count()) && (await f.locator('.tvlc.presa').count()) === 1,
    );
    await f.mouse.click(...(await punto(f, 20)));
    T('la mossa sbagliata non parte', await J(() => !S.R.storia.length));
  },
  squadre: async b => {
    const { p, J, F, fino, dito, via, pronto } = await serata(b, ['Ada', 'Bea', 'Ciro', 'Dora', 'Enzo']);
    await J(() => (makeTeams(2), render({})));
    await via('forza4');
    const chi = [];
    for (let k = 0; k < 6; k++) {
      const f = await pronto();
      chi.push(await J(() => tvlMano(S.R)));
      await dito(f, [k]);
    }
    T(
      'in squadra una mossa a testa, a turno',
      chi[0] !== chi[2] && chi[1] !== chi[3] && (chi[0] === chi[4] || chi[1] === chi[5]),
      chi,
    );
    const compagno = await J(() => tvlChi(S.R, tvlT(S.R), 1));
    T(
      'il compagno sa quando tocca a lui',
      await F[compagno].waitForSelector('text=La prossima mossa', { timeout: 3000 }).then(
        () => 1,
        () => 0,
      ),
    );
    await p.screenshot({ path: OUT + 'tavoliere_squadre.png' });
    await F[compagno].screenshot({ path: OUT + 'tavoliere_compagno.png' });
    await via('scacchi', { chi: 'capo' });
    T('oppure sempre il capitano', await J(() => [0, 1].every(k => tvlChi(S.R, k) === capo(S.R.sq[k]))));
    /* chi vince resta */
    await J(() => {
      S.teams = [];
      S.people.forEach(p => (p.team = null));
      apri('dama');
      ACT.avvia();
      S.R.modo = 'pers';
      S.R.sel = S.people.slice(0, 2).map(p => p.id);
      ACT.tvlV();
      ACT.tvlR('0');
      render({});
    });
    const q = await J(() => [S.R.prox, S.R.sq[1], !S.R.sq.includes(S.R.prox)]);
    T('chi vince resta e lo sfida un altro', q[2]);
    await J(() => (ACT.tvlX(), render({})));
    T(
      'nella nuova partita ci sono loro due',
      await J(q => S.R.s === 'gioco' && S.R.sq.includes(q[0]) && S.R.sq.includes(q[1]), q),
    );
    /* chi muove perde il telefono: decide chi comanda, o la TV */
    await J(() => {
      const c = tvlChi(S.R, tvlT(S.R)),
        a = Comando.admin();
      if (c === a) S.R.sq.reverse();
      P(tvlChi(S.R, tvlT(S.R))).tel = null;
      S.R.mosse++;
      render({});
    });
    const adm = await J(() => tvlMano(S.R));
    T('senza telefono la mossa va a chi comanda', adm === (await J(() => Comando.admin())), adm);
    T('e sulla TV si può toccare', await J(() => !!$('#app .tvl [data-a=tvlT]')));
    if (adm)
      T(
        'il suo telefono dice per chi muove',
        await F[adm].waitForSelector('text=Muovi per').then(
          () => 1,
          () => 0,
        ),
      );
  },
  misure: async b => {
    const MIS = [
      [1920, 1080],
      [1366, 768],
      [1280, 620],
      [960, 540],
      [820, 1180],
      [390, 760],
    ];
    const { p, J, F, via } = await serata(b, ['Annalisa', 'Massimiliano']);
    // 2: quasi tutti i pezzi già mangiati, a tempo: la colonna di chi gioca è la più alta
    for (const g of ['forza4', 'dama', 'scacchi'])
      for (const fine of g === 'forza4' ? [0, 1] : [0, 1, 2]) {
        await via(g);
        await J(
          ([g, fine]) => {
            for (let i = 0; i < 14 && S.R.s === 'gioco'; i++) tvlMossa(S.R, tvlL(S.R)[(i * 5) % tvlL(S.R).length].id);
            if (fine === 2) {
              const vuota = g === 'dama' ? /[a-z]/gi : /[qrbnp]/gi,
                restano = [0, 0];
              S.R.pos =
                S.R.pos.slice(0, 64).replace(vuota, x => (restano[+(x === x.toUpperCase())]++ < 1 ? x : '.')) + S.R.pos.slice(64);
            } else if (fine && S.R.s !== 'fine') tvlFinita(S.R, 0, 'Bloccati tutti i pezzi');
            S.R.da = 0;
            render({});
          },
          [g, fine],
        );
        await att(1700); // il nome del gioco che si apre
        for (const [w, h] of MIS) {
          await p.setViewportSize({ width: w, height: h });
          await att(120);
          const r = await J(() => {
            const e = document.scrollingElement,
              q = $('#app .tvl').getBoundingClientRect(),
              t = [...document.querySelectorAll('#app .tvlscena ~ .row > *')].map(x => x.getBoundingClientRect());
            return [
              e.scrollWidth - innerWidth,
              innerWidth > 900 ? e.scrollHeight - innerHeight : 0,
              Math.round(Math.max(0, ...t.filter(x => x.width).map(x => (innerWidth > 900 ? q.bottom - x.top : 0)))),
              Math.round(q.width),
            ];
          });
          T(`${g} ${['gioco', 'fine', 'mangiati'][fine]} ${w}×${h}: ci sta tutto`, r[0] <= 0 && r[1] <= 1 && r[2] <= 0, r);
          await p.screenshot({ path: `${OUT}tavoliere_${g}_${fine}_${w}.png` });
        }
        for (const f of Object.values(F)) {
          await f.waitForFunction(k => schermo?.k?.startsWith(k), await J(() => `tv${S.R.id}.${S.R.mosse}.${S.R.s}`));
          const r = await f.evaluate(() => [
            document.scrollingElement.scrollHeight - innerHeight,
            document.scrollingElement.scrollWidth - innerWidth,
            Math.round(m.querySelector('.tvl').getBoundingClientRect().width),
          ]);
          T(`${g} telefono ${await f.evaluate(() => innerWidth)}: ci sta tutto`, r[0] <= 1 && r[1] <= 0, r);
        }
      }
  },
};
(async () => {
  const b = await L.chromium.launch();
  await Promise.all(
    Object.keys(PARTI)
      .filter(fa)
      .map(k => PARTI[k](b).catch(e => note('FALLITO ' + k, e.stack))),
  );
  console.log(`tavoliere: ${ok} giuste, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
