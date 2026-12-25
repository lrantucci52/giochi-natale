// L'impostore: un arbitro scritto dal regolamento rifà migliaia di partite con ogni scelta; poi telefoni veri: ordine, posti, parole
// a voce e scritte, correzioni di admin e co-admin, voto a più nomi, parità, chi se ne va. Uso: node tests/impostore.js [quante partite]
const L = require('./lib'),
  OUT = __dirname + '/out/',
  QUANTE = +process.argv[2] || 1500;
const { att } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else L.note('FALLITO', n + ' ' + JSON.stringify(x));
};
const arbitro = async b => {
  const p = await L.tv(b, { calm: 1, clock: true });
  const r = await p.evaluate(quante => {
    const err = new Set(),
      caso = n => Math.floor(Math.random() * n),
      conti = {},
      no = (che, x) => err.add(che + ' ' + JSON.stringify(x)),
      NOMI = [...Array(30)].map((_, i) => 'Persona' + i);
    Tel.perso = () => false;
    window.say = () => {};
    const passa = R => {
      // il tempo che scade da solo
      if (R.s === 'svela') (basta(R), ACT[R.poi]());
      else if (R.s === 'era') (basta(R), G.impostore.end(R));
    };
    for (let q = 0; q < quante; q++) {
      const n = 4 + caso(q % 5 ? 9 : 27),
        telefoni = caso(4) > 0;
      S.people = [];
      S.teams = [];
      for (let i = 0; i < n; i++) entra(NOMI[i], false);
      S.people.forEach((x, i) => (x.tel = telefoni ? 'finto' + i : null));
      S.log = [];
      S.svago.impostore = false;
      const max = Math.max(1, Math.min(4, Math.floor((n - 1) / 3))),
        reg = {
          cat: !!caso(2),
          aiuto: !!caso(2),
          inf: caso(2),
          n: [-1, 0, 1 + caso(4)][caso(3)],
          g: caso(4),
          par: ['voce', 'turno', 'insieme'][caso(3)],
          ord: ['caso', 'posto'][caso(2)],
          voto: ['uno', 'tutti'][caso(2)],
          fine: ['avanti', 'secco'][caso(2)],
          ind: !!caso(2),
          L: [],
        };
      S.imp = { ...reg };
      start('impostore');
      const R = S.R,
        imp = [...R.imp],
        tutti = [...R.ps],
        sorpresa = reg.n < 0 && max > 1,
        fuori = [],
        bravi = new Set();
      let vince = null,
        indovino = null,
        primo = null,
        giri = 0;
      if (reg.n > 0 && imp.length !== Math.min(reg.n, max)) no('quanti impostori', [reg.n, max, imp.length]);
      const vivi = () => tutti.filter(i => !fuori.includes(i)),
        restano = () => imp.filter(i => !fuori.includes(i)).length;
      // il giro di parole: ognuno parla una volta, nell'ordine, chi è fuori mai
      const parla = () => {
        const attese = giri++ ? 1 : reg.g || (n > 8 ? 1 : 2);
        if (primo && vivi().length > 1) {
          // comincia quello dopo chi aveva cominciato l'altra volta
          if (R.ord[0] === primo) no('comincia sempre lo stesso', giri);
        }
        primo = R.ord[0];
        const dette = {};
        for (let k = 0; R.s === 1 && k < 200; k++) {
          if (R.ord.some(i => fuori.includes(i)) || R.ord.length !== vivi().length) no('nell’ordine c’è chi è fuori', R.ord);
          if (R.reg.par === 'insieme') {
            for (const i of R.ord) dette[i] = (dette[i] || 0) + 1;
            ACT.impD(`${R.giro}.${R.c}.${R.t}`);
          } else {
            const i = R.ord[R.t];
            dette[i] = (dette[i] || 0) + 1;
            const t = `${R.giro}.${R.c}.${R.t}`;
            ACT.impD(t);
            ACT.impD(t); // il secondo tocco sullo stesso turno non deve saltare nessuno
          }
        }
        if (vivi().some(i => dette[i] !== attese)) no('parole a testa', [attese, Object.values(dette)]);
        if (R.s !== 1.5) no('dopo le parole si discute', R.s);
      };
      const conteggio = (v, tra, posti) => {
        const c = Object.fromEntries(tra.map(i => [i, 0]));
        Object.values(v)
          .flat()
          .forEach(i => c[i]++);
        const alti = [...tra].sort((a, b) => c[b] - c[a]),
          soglia = c[alti[posti - 1]],
          sicuri = tra.filter(i => c[i] > soglia),
          pari = tra.filter(i => c[i] === soglia);
        return sicuri.length + pari.length === posti && soglia > 0
          ? { sicuri: [...sicuri, ...pari], pari: [], posti: 0 }
          : { sicuri, pari, posti: posti - sicuri.length };
      };
      // un voto intero, con ballottaggio e accordo. Torna chi esce
      const vota = () => {
        const posti = reg.voto === 'tutti' && !sorpresa ? restano() : 1;
        let esce = [],
          tra = vivi(),
          mancano = posti;
        for (let giro = 0; giro < 2 && mancano; giro++) {
          if (R.s !== 2) no('si doveva votare', [R.s, giro]);
          if (telefoni) {
            const v = {};
            if (R.b.who.length !== vivi().length) no('votano tutti quelli in gioco', R.b.who.length);
            for (const i of [...R.b.who]) {
              const O = opzioni(R.b, i).map(x => x[0]);
              if (O.includes(i) || O.some(x => !tra.includes(x)) || O.length < tra.length - 1)
                no('chi si può votare', [O, tra]);
              if (!caso(9)) continue;
              const scelti = mix(O)
                .sort((a, b) => (caso(3) ? imp.includes(b) - imp.includes(a) : 0))
                .slice(0, mancano);
              votato(i, mancano > 1 ? scelti : scelti[0]);
              v[i] = scelti;
            }
            chiudiVoto();
            for (const i in v) if (v[i].some(x => imp.includes(x))) bravi.add(i);
            const c = conteggio(v, tra, mancano);
            esce.push(...c.sicuri);
            tra = c.pari;
            mancano = c.posti;
          } else {
            // a dito: si toccano i più votati, a volte in parità
            if (R.b) no('senza telefoni niente voto segreto', 0);
            while (mancano && R.s === 2) {
              const L = mix(tra.filter(i => !esce.includes(i))),
                k = Math.min(L.length, 1 + caso(caso(3) ? 1 : 3));
              R.sel = L.slice(0, k);
              const sel = [...R.sel],
                era = R.ri;
              ACT.impV();
              if (k > mancano) {
                tra = sel;
                if (era !== R.ri || R.s === 'pari') break;
              } else {
                esce.push(...sel);
                mancano -= k;
              }
            }
          }
        }
        if (mancano) {
          if (R.s !== 'pari' || R.pari.posti !== mancano || [...R.pari.fra].sort().join() !== [...tra].sort().join())
            no('dopo il ballottaggio in parità ci si mette d’accordo', [R.s, R.pari, tra, mancano]);
          if (caso(2)) {
            const L = mix(R.pari.fra).slice(0, mancano);
            L.forEach(i => ACT.pariS(i));
            ACT.pariOk();
            esce.push(...L);
          } else {
            ACT.pariM();
            esce.push(...R.pari.presi);
            basta(R);
            pariFine(R);
          }
        }
        return esce;
      };
      if (R.s === 0) ACT.impS('');
      if (R.s === 'ordine') {
        if (R.reg.ord !== 'posto') no('posti non chiesti', 0);
        ACT.impZ(R.ord[0]);
        ACT.impZ(R.ord[2]);
        ACT.impS('via');
      } else if (R.reg.ord === 'posto' && R.reg.par !== 'insieme') no('posti non mostrati', 0);
      parla();
      ACT.impA();
      for (let k = 0; k < 40 && !vince; k++) {
        const esce = vota();
        while (esce.length && !vince) {
          if (R.s !== 'svela') no('si scopre chi era', R.s);
          const x = R.top;
          if (!esce.includes(x)) no('esce chi non doveva', [x, esce]);
          esce.splice(esce.indexOf(x), 1);
          passa(R);
          fuori.push(x);
          if (imp.includes(x)) {
            if (reg.ind) {
              if (R.s !== 3) no('l’impostore scoperto prova a indovinare', R.s);
              const si = !caso(4);
              ACT.impW(si ? 1 : 0);
              if (si) {
                indovino = x;
                vince = 'loro';
              }
            } else if (R.s === 3) no('non doveva indovinare', 0);
          } else if (reg.fine === 'secco') vince = 'loro';
          if (R.s === 'era') passa(R);
        }
        vince ||= !restano() ? 'voi' : restano() >= vivi().length - restano() ? 'loro' : null;
        if (vince) break;
        if (R.s !== 'fuori') no('non è finita: si sceglie', [R.s, R.v, R.per]);
        if (caso(2)) {
          ACT.impG2();
          parla();
          ACT.impA();
        } else ACT.impA();
      }
      if (R.s !== 5 || R.v !== vince) no('chi ha vinto', [R.s, R.v, vince, R.per]);
      // i punti, dal regolamento
      for (const i of tutti) {
        const e = imp.includes(i),
          giusti = vince === 'voi' ? (e ? 0 : 1 + bravi.has(i)) : e && (i === indovino || !fuori.includes(i)) ? 3 : 0;
        if (P(i).pts !== giusti) no('punti', [vince, e, fuori.includes(i), P(i).pts, giusti]);
      }
      const testo = G.impostore.view(R);
      if (/undefined|null|NaN/.test(testo)) no('testo', testo.slice(0, 300));
      conti[vince + ' ' + R.per] = (conti[vince + ' ' + R.per] || 0) + 1;
      S.R = null;
      S.view = 'home';
      if (err.size > 8) break;
    }
    return { err: [...err], conti };
  }, QUANTE);
  T(`${QUANTE} partite uguali al regolamento`, !r.err.length, r.err.slice(0, 6));
  T(
    'succede ogni finale',
    ['voi tutti', 'loro parola', 'loro sbaglio', 'loro pochi'].every(k => r.conti[k] > 5),
    r.conti,
  );
  console.log('   ', JSON.stringify(r.conti));
  await p.context().close();
};
const telefoni = async b => {
  const p = await L.tv(b),
    cod = await p.evaluate(() => S.net.codice),
    J = (f, a) => p.evaluate(f, a),
    fino = async (f, a, ms = 6000) => {
      for (let i = 0; i < ms / 100; i++) {
        if (await J(f, a)) return true;
        await att(100);
      }
      return false;
    },
    foto = async n => {
      await p.clock.runFor(700);
      await att(900); // le schermate entrano sfumando
      await p.screenshot({ path: `${OUT}imp-${n}.png` });
    };
  const F = [];
  const nomi = ['Ada', 'Bea', 'Ciro', 'Dino', 'Elena', 'Fabio', 'Gaia'];
  for (const [i, n] of nomi.entries()) {
    const f = await L.phone(b, cod, n, { bot: false, vp: i === 1 ? { width: 320, height: 568 } : { width: 390, height: 760 } });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    F.push(f);
    await fino(n => S.people.length > n, i);
  }
  await J(() => {
    entra('Zoe', false); // senza telefono
    S.guide = [S.people[0].id, S.people[1].id]; // Ada admin, Bea co-admin
    render();
  });
  const id = await J(() => S.people.map(x => x.id)),
    legge = (f, t) =>
      f
        .waitForFunction(t => document.querySelector('#m').innerText.includes(t), t, { timeout: 8000 })
        .then(
          () => true,
          () => false,
        ),
    testo = f => f.evaluate(() => document.querySelector('#m').innerText),
    fitta = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    tocca = (f, t) => f.locator('#m button', { hasText: t }).first().click({ timeout: 6000 }),
    scrivi = async (f, t) => {
      const c = f.locator('#fra, #txt').first();
      await c.fill(t, { timeout: 6000 });
      await c.press('Enter');
    };
  const via = o =>
    J(
      ([o, id]) => {
        S.imp = { ...fresh().imp, g: 1, ...o };
        start('impostore');
        Object.assign(S.R, { ord: [...id], first: id[0], imp: o.chi.map(k => id[k]) });
        S.R.ps.forEach(i => (S.R.vis[i] = true));
        ACT.impS('');
        render();
      },
      [o, id],
    );

  /* a voce, con i posti scelti */
  await via({ chi: [2], ord: 'posto' });
  T('prima si scelgono i posti', await legge(F[2], 'Parli per 3º'));
  T('sul telefono piccolo ci sta', await fitta(F[1]));
  await F[2].screenshot({ path: OUT + 'imp-posto-tel.png' });
  await foto('posti');
  await tocca(F[2], '1. Ada');
  T('si scambiano di posto', (await fino(i => S.R.ord[0] === i, id[2])) && (await J(() => S.R.ord[2])) === id[0]);
  T('e lo leggono tutti e due', (await legge(F[2], 'Parli per 1º')) && (await legge(F[0], 'Parli per 3º')));
  await p.click(`[data-a=impZ][data-v=${id[7]}]`);
  await p.click(`[data-a=impZ][data-v=${id[1]}]`);
  T('dalla TV si scambiano due nomi', (await J(() => S.R.ord[1])) === id[7]);
  await p.click('[data-a=impS]');
  T('tocca al primo', (await legge(F[2], 'Tocca a te')) && /Tocca a Ciro/.test(await p.innerText('#app')));
  T(
    'gli altri sanno quando',
    /Prima di te ancora 2/.test((await legge(F[0], 'Parli per 3º')) && (await testo(F[0]))),
    await testo(F[0]),
  );
  await att(2500);
  await F[2].screenshot({ path: OUT + 'imp-tocca-tel.png' });
  await foto('giro');
  await scrivi(F[2], 'caldo');
  T('scritta mentre la dice: resta sulla TV e si va avanti', await fino(() => S.R.t === 1 && /caldo/.test(app.innerText)));
  T('chi non ha il telefono lo manda avanti la TV', /Tocca a Zoe/.test(await p.innerText('#app')));
  T('dopo Zoe tocca ad Ada, e lo sa', await legge(F[0], 'Dopo tocca a te'));
  await p.click('[data-a=impD]');
  await tocca(F[0], 'L’ho detta');
  T('detta a voce: avanti senza scrivere', await fino(() => S.R.t === 3));
  T('dopo, se vuole, la scrive', await legge(F[0], 'Vuoi scriverla?'));
  await F[0].screenshot({ path: OUT + 'imp-dopo-tel.png' });
  await scrivi(F[0], 'Càldo');
  T('una parola già detta non vale', await legge(F[0], 'Questa l’hanno già detta'));
  await scrivi(F[0], 'sabbia');
  T('un’altra sì', await fino(() => /sabbia/.test(app.innerText)));
  T('ma non la cambia più da solo', !(await F[0].locator('#fra').count()) || (await legge(F[0], 'Fatto')));

  /* correzioni: TV, admin, co-admin, e nessun altro */
  await p.click('[data-a=altroA]');
  await p.click('[data-a=impPag][data-v=ord]');
  T('chi ha già parlato non si sposta', await p.locator(`[data-a=impZ][data-v=${id[2]}]`).isDisabled());
  await foto('ordine');
  await p.click('[data-a=impPag]');
  await p.click('[data-a=altroA]');
  await p.click('[data-a=impPag][data-v=par]');
  await foto('correggi');
  await p.click('.posti .piu >> nth=0');
  await p.fill('#manIp', 'mare');
  await foto('scrivi');
  await p.click('#impF .pri');
  T('la TV scrive per chi non ha il telefono', await J(i => S.R.par[i]?.['0.0'] === 'mare', id[7]));
  await p.click('[data-a=impPag] >> text=Fatto');
  const co = await fino(() => Comando.puo(S.people[1].id) && !Comando.puo(S.people[3].id));
  T('il co-admin può correggere, gli altri no', co);
  const suoi = await J(i => Comando.schermata(i).v.flatMap(g => g.L.map(x => x[1])), id[1]);
  T('e ha solo quello', suoi.length > 0 && suoi.every(a => ['altroA', 'impPag', 'impP', 'impX'].includes(a)), suoi);
  await J(i => {
    ACT.impPag(`${i}|0.0`);
    render();
  }, id[2]);
  T(
    'il co-admin riscrive una parola',
    await J(i => {
      Comando.fa(i, { k: Comando.firma(), a: 'campo', v: 'torrido' });
      return S.R.par[S.R.ord[0]]['0.0'] === 'torrido';
    }, id[1]),
  );
  await J(() => {
    ACT.impPag('');
    render();
  });
  for (let k = 0; k < 8 && (await J(() => S.R.s)) === 1; k++) await p.click('[data-a=impD]');
  T('finito il giro si discute, con il tempo', await J(() => S.R.s === 1.5 && S.R.end > 0));
  await foto('discussione');

  /* pari, ballottaggio, accordo */
  await p.click('[data-a=impA]');
  const vota = v =>
    J(
      ([v, id]) => {
        for (const k in v) votato(id[k], Array.isArray(v[k]) ? v[k].map(x => id[x]) : id[v[k]]);
        render();
      },
      [v, id],
    );
  await F[4].waitForSelector('.o button');
  await F[4].screenshot({ path: OUT + 'imp-voto-tel.png' });
  await foto('voto');
  await vota({ 0: 2, 1: 2, 2: 3, 3: 2, 4: 3, 5: 3, 6: 2, 7: 3 });
  await p.clock.runFor(1000);
  T('pari: ballottaggio solo tra i due', await fino(() => S.R.ri === 1 && S.R.b?.o.length === 2));
  T('e votano di nuovo tutti', await legge(F[4], 'Ballottaggio'));
  await foto('ballottaggio');
  await vota({ 0: 2, 1: 2, 2: 3, 3: 2, 4: 3, 5: 3, 6: 2, 7: 3 });
  await p.clock.runFor(1000);
  T('ancora pari: ci si mette d’accordo', (await fino(() => S.R.s === 'pari')) && (await legge(F[4], 'Mettetevi d’accordo')));
  await foto('pari');
  await p.click(`[data-a=pariS][data-v=${id[3]}]`);
  await p.click('[data-a=pariOk]');
  await p.clock.runFor(2500);
  T(
    'chi non c’entrava è fuori, e si continua',
    await fino(() => S.R.s === 'fuori' && /Dino non c’entrava niente/.test(app.innerText)),
  );
  T('e il suo telefono lo dice', await legge(F[3], 'Sei fuori'));
  await foto('fuori');
  await p.click('[data-a=impG2]');
  T(
    'un altro giro: comincia un altro, e chi è fuori non c’è',
    await J(i => S.R.ord[0] !== S.R.fuori[0] && !S.R.ord.includes(i) && S.R.ord.length === 7, id[3]),
  );
  await foto('giro2');
  await J(() => (ACT.impA(), render()));
  await vota({ 0: 2, 1: 2, 2: 1, 4: 2, 5: 2, 6: 2, 7: 2 });
  await p.clock.runFor(3500);
  T('scoperto: prova a dire la parola', (await fino(() => S.R.s === 3)) && (await legge(F[2], 'Ti hanno scoperto!')));
  T('lo dice uno che la sa, non lui', (await J(() => impGiudice(S.R))) !== id[2]);
  await foto('indovina');
  await J(() => (ACT.impW(0), render()));
  T('sbagliata: avete vinto', (await legge(F[0], 'Avete vinto!')) && (await legge(F[2], 'Hai perso')));
  await foto('fine-voi');
  await p.click('[data-a=altroA]');
  await p.click('[data-a=ripensa]');
  T(
    '«Ho sbagliato a toccare»: si torna alla domanda, senza i punti',
    await J(() => S.R.s === 3 && S.people.every(x => !x.pts)),
    await J(() => [S.R.s, S.people.map(x => x.pts)]),
  );
  await J(() => (ACT.impW(0), render()));
  await F[0].screenshot({ path: OUT + 'imp-fine-tel.png' });

  /* due impostori, voto a due nomi, una sola possibilità */
  await via({ chi: [1, 5], n: 2, voto: 'tutti', fine: 'secco', par: 'turno' });
  T('scritte a turno: tocca alla prima', await legge(F[0], 'Scrivi una sola parola'));
  await F[0].screenshot({ path: OUT + 'imp-scrivi-tel.png' });
  await scrivi(F[0], 'onde');
  T('appena scritta è sulla TV', await fino(() => S.R.t === 1 && /onde/.test(app.innerText)));
  await J(() => (ACT.impA(), render()));
  await legge(F[4], 'Tocca 2 nomi');
  await tocca(F[4], 'Bea');
  T(
    'con un nome solo il voto non conta ancora',
    (await fino(i => S.R.b.par?.[i]?.length === 1, id[4])) && !(await J(i => i in S.R.b.v, id[4])),
  );
  await tocca(F[4], 'Fabio');
  T('con due sì', await fino(i => S.R.b.v[i]?.length === 2, id[4]));
  await F[4].screenshot({ path: OUT + 'imp-voto2-tel.png' });
  await p.click(`[data-a=man][data-v=${id[7]}]`);
  await p.click(`[data-a=manV][data-v=${id[1]}]`);
  await foto('voto2');
  await p.click(`[data-a=manV][data-v=${id[5]}]`);
  T('chi è senza telefono dà due nomi dalla TV', await J(i => S.R.b.v[i]?.length === 2 && !S.R.man, id[7]));
  await vota({ 0: [1, 5], 1: [2, 5], 2: [1, 5], 3: [1, 4], 5: [2, 1], 6: [1, 5] });
  await p.clock.runFor(3500);
  T(
    'escono in due, si scopre prima il più votato',
    await fino(i => S.R.s === 3 && S.R.top === i && S.R.coda.length === 1, id[1]),
  );
  T(
    'c’è ancora un impostore: la TV non dice chi conosce la parola',
    (await J(() => !impGiudice(S.R) && impDaSolo(S.R))) &&
      !(await Promise.all(F.map(testo))).join().includes('L’ha indovinata'),
  );
  await tocca(F[1], 'L’ho detta');
  T(
    'la dice, poi la legge solo lui',
    (await legge(F[1], await J(() => tx(S.R).t))) && !(await p.innerText('#app')).includes(await J(() => tx(S.R).t)),
  );
  await att(400);
  await F[1].screenshot({ path: OUT + 'imp-dasolo-tel.png' });
  await tocca(F[1], 'No');
  await foto('era');
  await p.clock.runFor(6000);
  T('poi il secondo, che indovina e vince', await fino(i => S.R.s === 3 && S.R.top === i, id[5]));
  await J(() => (ACT.impW(1), render()));
  T(
    'vince solo lui: chi aveva sbagliato ha perso',
    (await legge(F[5], 'Hai vinto!')) && (await legge(F[1], 'Hai perso')) && (await legge(F[0], 'Avete perso')),
  );
  await foto('fine-loro');

  /* scritte insieme */
  await via({ chi: [0], par: 'insieme' });
  await scrivi(F[0], 'legno');
  T('la prima è coperta', (await legge(F[0], 'Hai scritto')) && !/legno/i.test(await p.innerText('#app')));
  T('e non la vedono i telefoni', !(await Promise.all(F.slice(1).map(testo))).join().includes('legno'));
  await foto('insieme');
  for (const [i, w] of [
    [1, 'vapore'],
    [2, 'sudore'],
    [3, 'legno'],
    [4, 'nord'],
    [5, 'panca'],
    [6, 'caldo'],
  ])
    await scrivi(F[i], w);
  T('due uguali si possono scrivere', await fino(() => Object.values(S.R.par).filter(x => x['0.0'] === 'legno').length === 2));
  T('manca solo chi è senza telefono: si mostrano', await fino(() => /7 di 8/.test(app.innerText)), await p.innerText('#app'));
  await p.click('[data-a=impD]');
  T(
    'appaiono tutte, e Zoe la dice a voce',
    /legno[\s\S]*vapore/.test(await p.innerText('#app')) && /Zoe: dilla a voce/.test(await p.innerText('#app')),
    await p.innerText('#app'),
  );
  await foto('insieme-fine');

  /* chi se ne va a metà */
  await via({ chi: [4] });
  await J(() => (ACT.impD('0.0.0'), render()));
  await J(i => (ACT.off(i), fixup(), render()), id[1]);
  T(
    'va via chi doveva parlare: tocca al prossimo',
    await J(i => S.R.s === 1 && S.R.ord[S.R.t] === i && S.R.ord.length === 7, id[2]),
  );
  await J(i => (ACT.off(i), fixup(), render()), id[1]);
  T('se torna la partita resta quella', await J(() => S.R.s === 1 && S.R.t === 1));
  await J(() => (ACT.impA(), render()));
  await J(i => (ACT.off(i), fixup(), finito(), render()), id[6]);
  T(
    'durante il voto: si rivota senza di lui',
    await J(i => S.R.s === 2 && !S.R.b.o.some(x => x[0] === i) && !S.R.b.who.includes(i), id[6]),
  );
  const pr = await J(() => S.R.id);
  await J(i => (ACT.off(i), fixup(), render()), id[4]);
  T('va via l’unico impostore: si ricomincia', await J(x => S.R.id !== x && S.R.s === 0, pr));
  await J(L => (L.forEach(i => P(i).off && ACT.off(i)), render()), [id[4], id[6]]);

  /* da 4 a 30 persone tutto sta nella TV, anche nel portatile */
  await J(() => S.people.forEach(x => (x.tel = null)));
  const alte = [];
  for (const [w, h] of [
    [1920, 1080],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const n of [4, 8, 12, 20, 30]) {
      const r = await J(n => {
        S.people = [];
        for (let i = 0; i < n; i++) entra(['Massimiliano B.', 'Ada', 'Francesca'][i % 3].slice(0, 14) + (i || ''), false);
        S.imp = { ...fresh().imp, g: n > 20 ? 1 : 2 };
        start('impostore');
        const R = S.R,
          fuori = [],
          guarda = t => {
            render();
            const e = document.scrollingElement;
            if (e.scrollHeight > innerHeight + 1) fuori.push([t, n, e.scrollHeight - innerHeight]);
          };
        impParte(R);
        const metti = () =>
          R.ps.forEach((i, k) => ((R.par[i] ||= {})[impK(R)] = ['asciugamano', 'sale', 'temperatura'][k % 3] + k));
        metti();
        guarda('giro');
        if (n <= 20) (R.c++, metti());
        impCiclo(R);
        guarda('discussione');
        ACT.impA();
        guarda('voto');
        R.fuori.push(R.ps.find(i => !R.imp.includes(i)));
        R.esi = 'Massimiliano B. non c’entrava niente, ed è fuori';
        R.s = 'fuori';
        guarda('fuori');
        ACT.impPag('par');
        guarda('correggi');
        ACT.impPag('');
        R.s = 'ordine';
        guarda('ordine');
        return fuori;
      }, n);
      alte.push(...r.map(x => [w, ...x]));
      if (n >= 12) {
        await J(() => ((S.R.s = 1), (S.R.t = 3), (S.R.c = 0), render()));
        await foto(`tanti-${w}-${n}`);
      }
    }
  }
  T('sta tutto in una schermata', !alte.length, alte);
  await b.close();
};
(async () => {
  const b = await L.chromium.launch();
  if (process.env.SOLO !== 'telefoni') await arbitro(b);
  if (process.env.SOLO !== 'arbitro') await telefoni(b);
  else await b.close();
  console.log(ok, 'giuste,', L.err.length, 'errori');
  process.exit(L.err.length ? 1 : 0);
})();
