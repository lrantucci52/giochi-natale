// Binario morto (js/giochi/binari.js) e le proposte dei compagni (js/tv/proposte.js). I risultati attesi vengono dal regolamento scritto.
// node tests/binari.js [parte,parte]   parti: carte regole telefoni prestito via misure capitani
const L = require('./lib'),
  fs = require('fs'),
  OUT = (process.env.OUT || __dirname + '/out') + '/',
  SOLO = process.argv[2]?.split(','),
  parte = x => !SOLO || SOLO.includes(x);
fs.mkdirSync(OUT, { recursive: true });
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : '!! NO', n, v ? '' : JSON.stringify(x)));
const telefono = async (b, cod, nome, { vp, light } = {}) => {
  const c = await b.newContext({
      viewport: vp || { width: 390, height: 760 },
      hasTouch: true,
      isMobile: true,
      colorScheme: light ? 'light' : 'dark',
    }),
    p = await c.newPage();
  L.spia(p, 'TEL ' + nome);
  await p.goto(L.B + 't.html' + L.Q + '#' + cod);
  await p.waitForSelector('#nome');
  await p.fill('#nome', nome);
  await p.evaluate(() => document.querySelector('#nome').form.requestSubmit());
  await p.waitForFunction(() => schermo?.me);
  await p.evaluate(() => ((modifica = nuovo = false), disegna()));
  return p;
};
const fino = (pagina, f, a, ms = 6000) =>
  pagina.waitForFunction(f, a, { timeout: ms, polling: 40 }).then(
    () => true,
    () => false,
  );
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    via = (f = () => {}) =>
      J(f => ((S.bin = { ...fresh().bin }), (S.tempi = {}), apri('binari'), eval(f)(), partenza('binari'), render()), `(${f})`);

  if (parte('carte')) {
    const r = await J(() => {
      const L = TESTI.passeggeri,
        n = (m, l) => L.filter(x => x.m === m && (!l || x.l === l)).length;
      return {
        tot: 'icx'.split('').map(m => n(m)),
        soft: 'icx'.split('').map(m => n(m, 's')),
        ignote: L.filter(x => x.d).flatMap(x => Passeggeri.ignote(x.d)),
        senza: L.filter(x => (x.m !== 'x') !== !!x.d).map(x => x.t),
        doppi: L.map(x => x.t.toLowerCase()).filter((t, i, A) => A.indexOf(t) !== i),
        lunghi: L.filter(x => x.t.length > 80).map(x => x.t),
        segni: L.filter(x => /['"]|\.$| {2}/.test(x.t) || /\{(?!m\})/.test(x.t)).map(x => x.t),
        minori: L.filter(x => /bambin|ragazzin|minorenn|neonat|figli[oa]\b|scolar|liceal/i.test(x.t)).map(x => x.t),
        verbo: L.filter(x => x.m === 'x' && !/^(\p{Lu}[\p{L}’]*) /u.test(x.t)).map(x => x.t),
      };
    });
    T(
      'abbastanza carte per mazzo',
      r.tot.every(n => n >= 90),
      r.tot,
    );
    T(
      'la serata soft basta anche in 30',
      r.soft.every(n => n >= 75),
      r.soft,
    );
    for (const k of ['ignote', 'senza', 'doppi', 'lunghi', 'segni', 'minori', 'verbo']) T('carte: ' + k, !r[k].length, r[k]);
  }

  if (parte('regole')) {
    // l'arbitro: ricalcola tutto a modo suo, seguendo il regolamento, e lo confronta con quello che dice il gioco
    const r = await J(() => {
      const no = [];
      for (const n of [3, 4, 5, 7, 8, 13, 30])
        for (const sera of ['n', 's'])
          for (const caso of ['caso', 'tel']) {
            S.people = [];
            S.sera = sera;
            for (let i = 0; i < n; i++) entra('P' + i, false);
            S.bin = { ...fresh().bin, p: caso };
            S.svago = {};
            const prima = Object.fromEntries(S.people.map(p => [p.id, p.pts]));
            apri('binari');
            partenza('binari');
            const R = S.R,
              morti = Object.fromEntries(S.people.map(p => [p.id, 0])),
              guida = [],
              dire = (x, y) => no.push([n, sera, caso, R.n, x, y]);
            for (let giri = 0; R.s !== 'fine' && giri < 40; giri++) {
              if (R.s !== 'squadre') dire('non comincia dalle squadre', R.s);
              guida.push(R.mac);
              const tutti = [...R.sq[0], ...R.sq[1]];
              if (new Set([...tutti, R.mac]).size !== n) dire('manca qualcuno');
              if (Math.abs(R.sq[0].length - R.sq[1].length) > 1) dire('squadre non pari');
              if (!R.sq.every((L, t) => L.includes(R.cp[t]))) dire('capitano di un’altra squadra');
              ACT.binV();
              for (let k = 0; !['arringa'].includes(R.s) && k < 9; k++) {
                const che = R.tr.map(L => L.map(x => TESTI.passeggeri[x.i].m).join('')).join();
                if (R.s === 'posa' && che !== { col: 'ii,ii', mod: 'iic,iic' }[R.poiF]) dire('carte sbagliate sui binari', che);
                if (R.s === 'posa') ACT.binP2();
                else dire('senza telefoni si è fermato', R.s);
              }
              const M = R.tr.flat();
              if (M.length !== 6 || M.flatMap(x => x.m).length !== 2) dire('sui binari', M.length);
              if (M.some(x => x.m.some(i => TESTI.passeggeri[i].m !== 'x'))) dire('modifica di un altro mazzo');
              const tutte = M.flatMap(x => [x.i, ...x.m]);
              if (new Set(tutte).size !== 8) dire('carta doppia');
              if (sera === 's' && tutte.some(i => TESTI.passeggeri[i].l === 'h')) dire('carta sconcia nella serata soft');
              const v = giri % 2;
              R.sq[v].forEach(i => morti[i]++);
              ACT.binL(String(v));
              ACT.binL(String(1 - v)); // la leva si tira una volta sola
              if (R.s !== 'treno' || R.via !== v) dire('leva', R.via);
              G.binari.end(R);
              if (JSON.stringify(Object.entries(R.morti).sort()) !== JSON.stringify(Object.entries(morti).sort()))
                dire('investimenti', R.morti);
              ACT.binN();
            }
            const c = Object.values(guida.reduce((a, i) => ((a[i] = (a[i] || 0) + 1), a), {})),
              attesi = n < 5 ? 2 * n : n < 8 ? n : 6;
            if (guida.length !== attesi) dire('turni', guida.length);
            if (n < 8 && (c.length !== n || new Set(c).size !== 1)) dire('non guidano tutti uguale', c);
            if (guida.some((x, i) => i && x === guida[i - 1])) dire('guida due volte di fila');
            const lv = [...new Set(Object.values(morti))].sort((a, b) => a - b).slice(0, 3);
            for (const p of S.people) {
              const k = lv.indexOf(morti[p.id]),
                att = k < 0 ? 0 : 3 - k;
              if (p.pts - prima[p.id] !== att) dire('punti', [morti[p.id], p.pts - prima[p.id], att]);
            }
          }
      return no;
    });
    T('partite intere, da 3 a 30 persone', !r.length, r.slice(0, 6));
    // le carte non si ripetono finché ce ne sono di mai viste
    const x = await J(() => {
      S.people = [];
      S.sera = 'n';
      for (let i = 0; i < 9; i++) entra('P' + i, false);
      S.bin = { ...fresh().bin, p: 'caso', t: 0 };
      apri('binari');
      partenza('binari');
      const viste = [];
      for (let i = 0; i < 20; i++) {
        ACT.binV();
        ACT.binP2();
        ACT.binP2();
        viste.push(...S.R.tr.flat().map(x => x.i));
        ACT.binL('0');
        G.binari.end(S.R);
        ACT.binN();
      }
      return [viste.length, new Set(viste).size, S.R.s];
    });
    T('venti turni senza personaggi ripetuti', x[0] === x[1] && x[2] === 'squadre', x);
    await J(() => ((S.people = []), (S.view = 'home'), (S.R = null), render()));
  }

  if (['telefoni', 'prestito', 'via', 'misure', 'capitani'].some(parte)) {
    const cod = await J(() => S.net.codice),
      nomi = ['Ada', 'Bea', 'Ciro', 'Dino', 'Elio'],
      tt = {};
    await Promise.all(nomi.map(async (n, i) => (tt[n] = await telefono(b, cod, n, { light: i % 2 > 0 }))));
    const id = await J(() => Object.fromEntries(S.people.map(q => [q.name, q.id]))),
      // una partita con le squadre decise da noi: guida Ada; Bea e Ciro contro Dino ed Elio, capitani Bea e Dino
      squadre = async (piu = () => {}) => {
        await via(piu);
        await J(id => {
          Object.assign(S.R, {
            mac: id.Ada,
            sq: [
              [id.Bea, id.Ciro],
              [id.Dino, id.Elio],
            ],
            cp: [id.Bea, id.Dino],
          });
          render();
        }, id);
      },
      stato = () => J(() => ({ s: S.R.s, tr: S.R.tr, gio: S.R.gio, pro: S.R.pro, morti: S.R.morti })),
      scade = () => J(() => ((S.R.end = Date.now() - 1), render()));

    if (parte('telefoni')) {
      await squadre();
      T('chi guida ha «Si parte»', await fino(tt.Ada, () => /Guidi tu/.test(m.innerText) && /Si parte/.test(m.innerText)));
      T('gli altri no', await tt.Bea.evaluate(() => !/Si parte/.test(m.innerText) && /capitano sei tu/i.test(m.innerText)));
      await tt.Ada.click('text=Si parte');
      T('il capitano ha tre carte', await fino(tt.Bea, () => schermo.capo === 1 && m.querySelectorAll('.bincarta').length === 3));
      T('il compagno ha carte sue', await fino(tt.Ciro, () => !schermo.capo && m.querySelectorAll('.bincarta').length === 3));
      const [c1, c2] = [
        await tt.Bea.evaluate(() => schermo.c.map(x => x[0])),
        await tt.Ciro.evaluate(() => schermo.c.map(x => x[0])),
      ];
      T('diverse da quelle del capitano', !c1.some(x => c2.includes(x)));
      // la proposta con la nota
      await tt.Ciro.locator('.bincarta').nth(1).click();
      await tt.Ciro.waitForSelector('.prfoglio');
      if (process.env.FOTO1) await tt.Ciro.screenshot({ path: OUT + 'bin-propone.png' });
      await tt.Ciro.fill('#binN', '  Fidati   <b>di me</b> ');
      await tt.Ciro.click('text=Proponi a Bea');
      T(
        'il capitano vede chi propone e la nota',
        await fino(
          tt.Bea,
          () => /Ciro/.test(m.querySelector('.prriga')?.innerText || '') && /Fidati <b>di me<\/b>/.test(m.innerText),
        ),
      );
      T('chi ha proposto lo rivede', await fino(tt.Ciro, () => /Hai proposto a Bea/.test(m.innerText)));
      T(
        'gli avversari e chi guida no',
        !(await Promise.all(['Ada', 'Dino', 'Elio'].map(n => tt[n].evaluate(() => /Fidati/.test(JSON.stringify(schermo)))))).some(
          Boolean,
        ),
      );
      T('e nemmeno la TV', await J(() => !/Fidati/.test(document.body.innerHTML)));
      const testo = await tt.Ciro.evaluate(() => schermo.c.find(x => x[0] === schermo.my.g)[1]);
      if (process.env.FOTO1) await tt.Bea.screenshot({ path: OUT + 'bin-capo.png', fullPage: true });
      await tt.Bea.click('.prriga');
      T(
        'la mini scheda mostra la carta e chi la propone',
        await fino(tt.Bea, t => /Ciro propone/.test($('.prfoglio').innerText) && $('.prfoglio').innerText.includes(t), testo),
      );
      if (process.env.FOTO1) await tt.Bea.screenshot({ path: OUT + 'bin-scheda.png' });
      // una proposta che cambia mentre la si legge: resta aperta, con la carta nuova
      await tt.Bea.click('text=Gioca questa');
      T('giocata: si aspetta l’altra squadra', await fino(tt.Bea, () => /Carta giocata/.test(m.innerText)));
      T('la TV non la dice prima', await J(([t]) => !app.innerText.includes(t), [testo]));
      const g = (await stato()).gio;
      T('è quella proposta', g[0].c === (await tt.Ciro.evaluate(() => schermo.my?.g ?? null)) || c2.includes(g[0].c), g);
      // il tempo finisce: per i Blu decide la proposta di Elio
      await tt.Elio.locator('.bincarta').nth(0).click();
      await tt.Elio.click('text=Proponi a Dino');
      await fino(p, () => Object.values(S.R.pro).some(x => Object.keys(x).length && S.R.cp[1]));
      const pe = await tt.Elio.evaluate(() => schermo.my.g);
      await scade();
      T('finito il tempo si gioca la carta proposta', await fino(p, x => S.R.s === 'col' && S.R.tr[1][1].i === x, pe));
      T('l’innocente va sul proprio binario', (await stato()).tr[0][1].i === g[0].c);
      // il colpevole va sul binario degli altri
      await tt.Bea.waitForFunction(() => schermo.fa === 'col' && schermo.capo);
      const cb = await tt.Bea.evaluate(() => schermo.c[0][0]);
      await tt.Bea.locator('.bincarta').nth(0).click();
      await tt.Bea.click('text=Gioca questa');
      const cd = await tt.Dino.evaluate(() => schermo.c[2][0]);
      await tt.Dino.locator('.bincarta').nth(2).click();
      await tt.Dino.click('text=Gioca questa');
      T(
        'i colpevoli si scambiano di binario',
        await fino(p, ([a, b]) => S.R.s === 'mod' && S.R.tr[1][2].i === a && S.R.tr[0][2].i === b, [cb, cd]),
      );
      // la modifica: serve anche a chi darla
      await tt.Bea.waitForFunction(() => schermo.fa === 'mod');
      await tt.Bea.locator('.bincarta').nth(0).click();
      T('senza bersaglio non si gioca', await tt.Bea.evaluate(() => !!$('.prfoglio .btn.pri').disabled));
      if (process.env.FOTO1) await tt.Bea.screenshot({ path: OUT + 'bin-modifica.png' });
      const mb = await tt.Bea.evaluate(() => schermo.c[0][0]);
      await tt.Bea.locator('.prfoglio .l1 .binpz').nth(2).click();
      await tt.Bea.click('text=Gioca questa');
      await fino(p, () => !!S.R.gio[0]);
      // il compagno propone anche il bersaglio, e il capitano gioca la sua
      await tt.Elio.waitForFunction(() => schermo.fa === 'mod');
      const me = await tt.Elio.evaluate(() => schermo.c[0][0]);
      await tt.Elio.locator('.bincarta').nth(0).click();
      await tt.Elio.locator('.prfoglio .l0 .binpz').nth(1).click();
      await tt.Elio.click('text=Proponi a Dino');
      await tt.Dino.click('.prriga');
      await tt.Dino.click('text=Gioca questa');
      T(
        'le modifiche vanno dove si è detto',
        await fino(p, ([a, b]) => S.R.s === 'arringa' && S.R.tr[1][2].m[0] === a && S.R.tr[0][1].m[0] === b, [mb, me]),
        await stato(),
      );
      T('parte il tempo per parlare', await J(() => left() > 80 && left() <= 90));
      T(
        'sulla TV i tasti della leva li ha chi guida',
        await fino(p, () => !app.querySelector('[data-a=binL]') && /Ada.*tira la leva.*telefono/s.test(app.innerText)),
      );
      // un messaggio inventato non fa niente
      await J(id => G.binari.voto(S.R, id.Bea, `bi${S.R.id}.${S.R.n}.mod.0`, { g: 1, su: [0, 0], n: '' }), id);
      T('la leva è solo di chi guida', !(await tt.Bea.evaluate(() => !!m.querySelector('.binleva'))));
      if (process.env.FOTO1) await tt.Ada.screenshot({ path: OUT + 'bin-leva.png', fullPage: true });
      await tt.Ada.click('text=Binario blu');
      T(
        'la leva chiede conferma',
        await tt.Ada.evaluate(() => /Tira la leva/.test(m.innerText) && /Ci ripenso/.test(m.innerText)),
      );
      if (process.env.FOTO1) await tt.Ada.screenshot({ path: OUT + 'bin-leva2.png' });
      await tt.Ada.click('text=Ci ripenso');
      await tt.Ada.click('text=Binario rosso');
      await tt.Ada.click('.binleva >> text=Tira la leva');
      T(
        'sotto ci finiscono i Rossi, uno a testa',
        await fino(
          p,
          id =>
            S.R.s === 'ris' && S.R.morti[id.Bea] === 1 && S.R.morti[id.Ciro] === 1 && !S.R.morti[id.Dino] && !S.R.morti[id.Ada],
          id,
        ),
        await stato(),
      );
      T(
        'il telefono lo dice',
        (await fino(tt.Ciro, () => /passato su di voi/.test(m.innerText))) &&
          (await fino(tt.Elio, () => /Salvi/.test(m.innerText))),
      );
      // una alla volta, e il tempo che finisce
      await squadre(() => Object.assign(S.bin, { a: 'turni', p: 'caso' }));
      await J(() => (ACT.binV(), ACT.binP2(), ACT.binP2(), render()));
      const t1 = await J(() => [S.R.tu, left()]);
      await scade();
      const t2 = await (await fino(p, a => S.R.tu === 1 - a, t1[0]), J(() => [S.R.tu, S.R.s, left()]));
      T('una squadra alla volta, metà tempo per uno', t1[1] <= 45 && t1[1] > 40 && t2[1] === 'arringa' && t2[2] > 40, [t1, t2]);
      await scade();
      T('poi chi guida deve decidere, senza tempo', await fino(p, () => S.R.s === 'decidi' && !S.R.end));
      // il capitano lo scelgono loro
      await squadre(() => Object.assign(S.bin, { c: 'voi' }));
      await tt.Ciro.click('text=Faccio io il capitano');
      T('«Faccio io il capitano»', await fino(p, id => S.R.cp[0] === id.Ciro, id));
      // tre per squadra
      await squadre(() => Object.assign(S.bin, { m: 'tre' }));
      await J(() => (ACT.binV(), render()));
      await fino(tt.Ciro, () => schermo.v === 'binari' && schermo.c);
      T(
        'tre per squadra: tutti vedono le stesse',
        JSON.stringify(await tt.Ciro.evaluate(() => schermo.c)) === JSON.stringify(await tt.Bea.evaluate(() => schermo.c)),
      );
    }

    if (parte('prestito')) {
      // un telefono si spegne davvero, poi si dice alla TV di non aspettarlo
      const spegni = (...L) => Promise.all(L.map(n => tt[n].goto('about:blank')));
      await squadre();
      await spegni('Dino', 'Elio');
      await J(id => {
        P(id.Dino).senza = P(id.Elio).senza = true;
        ACT.binV();
        render();
      }, id);
      T(
        'i Blu senza telefono: passa quello di chi guida',
        await fino(tt.Ada, () => /Passa il telefono a/.test(m.innerText) && /Dino/.test(m.innerText)),
      );
      T('la TV dice quale', await fino(p, () => /Passate il telefono di Ada a Dino/.test(app.innerText)));
      T('nessuna fretta mentre passa di mano', await J(() => !S.R.end));
      T('prima di «Sono Dino» niente carte', await tt.Ada.evaluate(() => !schermo.c));
      await tt.Ada.click('text=Sono Dino');
      T('poi le carte', await fino(tt.Ada, () => schermo.c?.length === 3));
      T('in prestito, niente Comandi', await J(id => inPrestito(id.Ada), id));
      await tt.Ada.locator('.bincarta').nth(0).click();
      await tt.Ada.click('text=Gioca questa');
      T('giocata per i Blu', await fino(p, () => S.R.gio[1] && !S.R.gio[0]));
      T('e il telefono torna di Ada', await fino(tt.Ada, () => !schermo.c && /Le squadre scelgono/.test(m.innerText)));
      // si spegne il telefono del capitano rosso: gioca il compagno
      await spegni('Bea');
      await J(id => ((P(id.Bea).senza = true), render()), id);
      T('capitano senza telefono: gioca il compagno', await fino(tt.Ciro, () => schermo.capo === 1));
      // resta un telefono solo, quello di chi guida
      await spegni('Ciro');
      await J(id => {
        P(id.Ciro).senza = true;
        render();
      }, id);
      T(
        'un telefono solo basta per tutti',
        await fino(tt.Ada, () => /Bea/.test(m.innerText) && /Passa il telefono/.test(m.innerText)),
      );
      await Promise.all(['Bea', 'Ciro', 'Dino', 'Elio'].map(n => tt[n].goto(L.B + 't.html' + L.Q + '#' + cod)));
      T('chi riaccende il telefono torna a giocare', await fino(p, () => S.people.every(attivo)));
      T('e il prestito finisce', await fino(tt.Ada, () => /Le squadre scelgono/.test(m.innerText)));
    }

    if (parte('via')) {
      await squadre();
      await J(() => (ACT.binV(), render()));
      await J(id => (ACT.off(id.Bea), fixup(), render()), id);
      T(
        'il capitano va via: ne prende il posto il compagno',
        await J(id => S.R.s === 'inn' && S.R.cp[0] === id.Ciro && S.R.sq[0].length === 1, id),
      );
      T('e gioca lui', await fino(tt.Ciro, () => schermo.capo === 1));
      await J(id => (ACT.off(id.Ada), fixup(), render()), id);
      T('va via chi guida: si rifanno le squadre', await J(() => S.R.s === 'squadre' && S.R.n === 1 && here().length === 3));
      await J(id => (ACT.off(id.Ciro), fixup(), render()), id);
      T('in due non si gioca', await J(() => S.view === 'home'));
      await J(id => (ACT.off(id.Ada), ACT.off(id.Ciro), ACT.off(id.Bea), render()), id);
      // chi arriva a partita iniziata
      await squadre(() => Object.assign(S.bin, { t: 0, p: 'caso' }));
      await J(() => {
        for (let i = 0; i < 4; i++) {
          (ACT.binV(), ACT.binP2(), ACT.binP2(), ACT.binL('0'), G.binari.end(S.R));
          if (i < 3) ACT.binN();
        }
        entra('Fede', false);
        render();
      });
      const m0 = await J(() => {
        const v = Object.values(S.R.morti);
        ACT.binN();
        render();
        return [
          Math.round(v.reduce((a, b) => a + b, 0) / v.length),
          S.R.morti[S.people.at(-1).id],
          S.R.sq.flat().concat(S.R.mac).length,
        ];
      });
      T('chi arriva parte dalla media, e gioca', m0[0] === m0[1] && m0[2] === 6, m0);
      await J(() => ((S.people = S.people.filter(q => q.name !== 'Fede')), fixup(), render()));
    }

    // «Solo i capitani» negli altri giochi: i compagni propongono, il capitano legge e decide
    if (parte('capitani')) {
      await J(() => {
        makeTeams(2);
        S.capi = 1;
        S.tri.m = 'tutti';
        apri('trivia');
        partenza('trivia');
        render();
      });
      await J(() => ((S.R.sqv = null), render()));
      const chi = await J(() => S.teams.map(t => [risponde(t).name, team(t.id).filter(x => x.id !== risponde(t).id)[0].name]));
      const [[capo, comp], [altro]] = chi;
      T(
        'Trivia: il compagno ha le stesse risposte del capitano',
        await fino(tt[comp], () => schermo.v === 'quiz' && schermo.a && m.querySelectorAll('.q4 button').length > 1, null, 25000),
        chi,
      );
      await tt[comp].locator('.q4 button').nth(1).click();
      T('e vede che cosa ha proposto', await fino(tt[comp], () => /Proposta a .*Puoi cambiarla/.test(m.innerText)));
      T(
        'il capitano legge nome e risposta',
        await fino(tt[capo], n => m.querySelectorAll('.q4 button')[1].querySelector('.prfacce')?.innerText.includes(n), comp),
      );
      if (process.env.FOTO1) await tt[capo].screenshot({ path: OUT + 'bin-trivia-capo.png', fullPage: true });
      if (process.env.FOTO1) await tt[comp].screenshot({ path: OUT + 'bin-trivia-comp.png', fullPage: true });
      T(
        'una proposta non sposta le risposte',
        await tt[capo].evaluate(() => {
          const q = () => JSON.stringify([...m.querySelectorAll('.q4 button')].map(e => e.getBoundingClientRect())),
            ora = q();
          document.querySelectorAll('.prfacce').forEach(e => e.remove());
          const senza = q();
          disegna();
          return ora === senza;
        }),
      );
      T('l’altro capitano non sa niente', await tt[altro].evaluate(() => !schermo.pr?.length && !m.querySelector('.prfacce')));
      T('la proposta non è una risposta', await J(() => !Object.keys(S.R.v).length));
      await tt[comp].locator('.q4 button').nth(0).click();
      T(
        'la può cambiare',
        await fino(
          tt[capo],
          () => !!m.querySelector('.q4 button:first-child .prfacce') && m.querySelectorAll('.prfacce').length === 1,
        ),
      );
      await tt[capo].locator('.q4 button').nth(1).click();
      T('vale solo quella del capitano', await fino(p, () => Object.values(S.R.v).join() === '1'));
      T('e il compagno lo sa', await fino(tt[comp], c => m.innerText.includes(c + ' ha risposto'), capo));
      await J(() => (apri('numero'), partenza('numero'), render()));
      await J(() => ((S.R.sqv = null), ACT.numeroV(), render()));
      T(
        'Numero: propone anche lì',
        await fino(tt[comp], () => schermo.v === 'numero' && schermo.a && !!$('#num'), null, 15000),
        await tt[comp].evaluate(() => JSON.stringify(schermo).slice(0, 400)),
      );
      await tt[comp].fill('#num', '1234');
      await tt[comp].click('text=Proponi a');
      await fino(tt[capo], () => !!m.querySelector('button.prriga'));
      await tt[capo].click('button.prriga');
      T('il capitano la tocca e il numero è già scritto', (await tt[capo].inputValue('#num')) === '1234');
      if (process.env.FOTO1) await tt[capo].screenshot({ path: OUT + 'bin-numero-capo.png' });
      await tt[capo].click('text=Invia');
      T('e lo manda lui', await fino(p, () => Object.values(S.R.b?.v || {}).join() === '1234'));
      await J(
        () => ((S.capi = 0), (S.teams = []), S.people.forEach(q => (q.team = null)), (S.view = 'home'), (S.R = null), render()),
      );
    }

    if (parte('misure')) {
      const largo = q => q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await squadre();
      await J(() => (ACT.binV(), render()));
      for (const [w, h] of [
        [390, 760],
        [320, 568],
      ]) {
        for (const n of ['Bea', 'Ciro', 'Ada']) await tt[n].setViewportSize({ width: w, height: h });
        await tt.Bea.waitForFunction(() => schermo.c);
        T(`carte a ${w}`, (await largo(tt.Bea)) <= 0);
        await tt.Bea.locator('.bincarta').nth(0).click();
        await tt.Bea.waitForSelector('.prfoglio');
        T(
          `la scheda ha il tasto in vista a ${w}`,
          await tt.Bea.evaluate(() => $('.prfoglio .btn.pri').getBoundingClientRect().bottom <= innerHeight),
        );
        await tt.Bea.screenshot({ path: `${OUT}bin-scheda${w}.png` });
        await tt.Bea.click('.prx');
      }
      await J(() => {
        const L = (m, n) =>
            numeri(TESTI.passeggeri)
              .filter(i => TESTI.passeggeri[i].m === m)
              .sort((a, b) => TESTI.passeggeri[b].t.length - TESTI.passeggeri[a].t.length)
              .slice(0, n),
          i = L('i', 4),
          c = L('c', 2),
          x = L('x', 4);
        Object.assign(S.R, {
          s: 'arringa',
          gio: [null, null],
          ma: {},
          nuovi: [],
          tr: [
            [
              { i: i[0], m: [x[0], x[1]] },
              { i: i[1], m: [x[2]] },
              { i: c[0], m: [] },
            ],
            [
              { i: i[2], m: [] },
              { i: i[3], m: [] },
              { i: c[1], m: [x[3], x[1]] },
            ],
          ],
        });
        clock(90);
        render();
      });
      await tt.Ada.waitForSelector('.binleva');
      for (const w of [390, 320]) {
        await tt.Ada.setViewportSize({ width: w, height: w > 350 ? 760 : 568 });
        T(`la leva a ${w}`, (await largo(tt.Ada)) <= 0);
        await tt.Ada.screenshot({ path: `${OUT}bin-leva${w}.png`, fullPage: true });
      }
      for (const [w, h] of [
        [1920, 1080],
        [1366, 768],
        [1280, 720],
        [820, 1180],
      ])
        for (const tema of ['dark', 'light']) {
          await p.setViewportSize({ width: w, height: h });
          const r = await J(tema => {
            S.tema = tema;
            S.R.qui = S.R.quiK; // con i tasti della leva, che occupano di più
            render();
            const alta = document.scrollingElement.scrollHeight - innerHeight,
              fuori = [...document.querySelectorAll('.bincart')].filter(e => {
                const a = e.getBoundingClientRect(),
                  c = e.closest('.binposti').getBoundingClientRect();
                return a.top < c.top - 2 || a.bottom > c.bottom + 2;
              }).length;
            return { alta, fuori };
          }, tema);
          T(`TV ${w}×${h} ${tema}: sta tutto con i testi più lunghi`, (w < 1000 || r.alta <= 1) && !r.fuori, r);
          await p.screenshot({ path: `${OUT}bin-tv${w}${tema}.png` });
        }
    }
  }
  console.log(
    L.err.length
      ? `!! ${L.err.length} problemi, ${ok} giusti\n${L.err.join('\n').slice(0, 3000)}`
      : `binari: ${ok} prove, nessun problema`,
  );
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
