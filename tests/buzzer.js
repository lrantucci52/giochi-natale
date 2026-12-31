// Il buzzer (js/tv/buzzer.js, js/telefono/buzzer.js): chi preme per primo vince anche con la rete lenta e l'orologio sbagliato; coda,
// tocchi doppi e in ritardo, chi non ha il telefono, chi va via, capitani. Poi i giochi che lo usano: Buzzer, Trivia, Quanto mi conosci?,
// Jeopardy, La più ovvia, Emoji, L'intesa vincente. I risultati attesi vengono dalle regole scritte, non dal codice.
// node tests/buzzer.js [parte,parte]   parti: ordine ferma sveglia buzzer pausa trivia dito conosci altri intesa due solo misure
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/',
  SOLO = process.argv[2]?.split(','),
  parte = x => !SOLO || SOLO.includes(x);
require('fs').mkdirSync(OUT, { recursive: true });
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : '!! NO', n, v ? '' : JSON.stringify(x)));
// un telefono con la sua rete (millesimi in ogni direzione) e l'orologio spostato
const telefono = async (b, cod, nome, { rete = 0, ora = 0, vp, light } = {}) => {
  const c = await b.newContext({
    viewport: vp || { width: 390, height: 760 },
    hasTouch: true,
    isMobile: true,
    colorScheme: light ? 'light' : 'dark',
  });
  if (rete)
    await c.routeWebSocket(/.*/, ws => {
      const s = ws.connectToServer(),
        poi = (f, m) => setTimeout(() => f(m), rete);
      ws.onMessage(m => poi(x => s.send(x), m));
      s.onMessage(m => poi(x => ws.send(x), m));
    });
  const p = await c.newPage();
  L.spia(p, 'TEL ' + nome);
  if (ora)
    await p.addInitScript(ora => {
      const vera = Date.now.bind(Date);
      Date.now = () => vera() + ora;
    }, ora);
  await p.goto(L.B + 't.html' + L.Q + '#' + cod);
  await p.waitForSelector('#nome');
  await p.fill('#nome', nome);
  await p.evaluate(() => document.querySelector('#nome').form.requestSubmit());
  await p.waitForFunction(() => schermo?.me);
  return p;
};
// preme davvero all'ora stabilita (quella del computer, uguale per tutti) e dice a che ora è successo
const premeAlle = (p, quando) =>
  p.evaluate(
    q =>
      new Promise(r => {
        const ora = () => performance.timeOrigin + performance.now(),
          giro = () => {
            if (q - ora() > 20) return setTimeout(giro, q - ora() - 15);
            while (ora() < q); // gli ultimi millesimi si aspettano fermi, per premere all'istante giusto
            const e = document.querySelector('.bztasto');
            e?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1 }));
            e?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
            r(e ? ora() : null);
          };
        giro();
      }),
    quando,
  );
const adesso = () => performance.timeOrigin + performance.now();
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, pagina = p, ms = 6000) =>
      pagina.waitForFunction(f, a, { timeout: ms, polling: 30 }).then(
        () => true,
        () => false,
      ),
    cod = await J(() => S.net.codice),
    tt = {};
  // Ada ha la rete migliore, Bea la peggiore e l'orologio indietro, Ciro avanti di cinque minuti
  tt.Ada = await telefono(b, cod, 'Ada', { rete: 5 });
  tt.Bea = await telefono(b, cod, 'Bea', { rete: 260, ora: -93000, light: true });
  tt.Ciro = await telefono(b, cod, 'Ciro', { rete: 70, ora: 300000 });
  tt.Dino = await telefono(b, cod, 'Dino', { rete: 20, ora: 1700, light: true });
  await J(() => {
    entra('Elio', false); // senza telefono
    nuovo = 0;
  }).catch(() => {});
  for (const n in tt) await tt[n].evaluate(() => ((modifica = nuovo = false), disegna()));
  const id = await J(() => Object.fromEntries(S.people.map(q => [q.name, q.id]))),
    nomi = L => L.map(i => Object.keys(id).find(n => id[n] === i)),
    // tutti col pulsante davanti e l'orologio regolato
    pronti = async (quali = Object.keys(tt)) => {
      for (const n of quali)
        if (
          !(await fino(
            () => schermo?.v === 'buzzer' && schermo.st === 'su' && !Buz.mio?.k.endsWith(schermo.k) && Buz.L.length > 2,
            0,
            tt[n],
          ))
        )
          return false;
      return true;
    },
    gara = async tocchi => {
      const t0 = adesso() + 500,
        L = await Promise.all(Object.entries(tocchi).map(async ([n, d]) => [n, await premeAlle(tt[n], t0 + d)]));
      return Object.fromEntries(L);
    },
    // chi ha appena premuto non può scegliere una risposta per 0,6 s (Buz.presto): il tocco dopo si fa passato quel tempo
    calmo = t => fino(() => performance.now() - Buz.tocco > 620, 0, t),
    coda = () => J(() => (S.R.bz ? { st: S.R.bz.st, i: S.R.bz.i, L: S.R.bz.L.map(x => ({ ...x })) } : null));
  const via = (g, f = () => {}) => J(([g, f]) => (apri(g), eval(f)(), partenza(g), render()), [g, `(${f})`]);

  if (parte('ordine')) {
    await via('buzzer');
    let sbagli = 0,
      errore = 0,
      attesa = [];
    const casi = [
      { Bea: 0, Ada: 60, Ciro: 120, Dino: 180 },
      { Ciro: 0, Bea: 40, Dino: 90, Ada: 130 },
      { Dino: 0, Ciro: 35, Ada: 70, Bea: 400 },
      { Bea: 0, Ada: 35 },
      { Ada: 0, Bea: 30 },
      { Bea: 0, Ada: 500 },
    ];
    for (const c of casi) {
      if (!(await pronti())) {
        T('il pulsante arriva a tutti', false, c);
        break;
      }
      const vere = await gara(c),
        da = adesso();
      await fino(n => S.R.bz.st === 'chi' && S.R.bz.L.length === n, Object.keys(c).length);
      attesa.push(adesso() - da);
      const z = await coda(),
        giusto = Object.keys(vere).sort((a, b) => vere[a] - vere[b]),
        visto = nomi(z.L.map(x => x.id));
      if (visto.join() !== giusto.join()) {
        sbagli++;
        console.log('   ordine', visto, 'vero', giusto, vere);
      }
      const primo = vere[giusto[0]];
      for (const x of z.L) errore = Math.max(errore, Math.abs(x.o - z.L[0].o - (vere[nomi([x.id])[0]] - primo)));
      await J(() => (ACT.buzG(1), ACT.buzN(), render()));
    }
    T(`${casi.length} gare: l'ordine è sempre quello dei tocchi, con reti da 5 a 260 ms e orologi sbagliati`, !sbagli, sbagli);
    T(`i tempi scritti sono quelli veri (errore massimo ${Math.round(errore)} ms)`, errore < 30, errore);
    T(`il primo si sa in meno di un secondo e mezzo (${attesa.map(Math.round)})`, Math.max(...attesa) < 1500, attesa);
    // chi ha premuto e poi sparisce la rete per un po': arriva tardi ma non toglie il posto a chi è già stato chiamato
    await pronti();
    await tt.Bea.context().setOffline(true);
    await tt.Bea.evaluate(() => (window.__vera = spedisci));
    await gara({ Ada: 0 });
    T('chi non risponde non blocca gli altri', await fino(() => S.R.bz.st === 'chi'));
    await tt.Bea.context().setOffline(false);
    // un tocco con un'ora impossibile (prima dell'apertura, o nel futuro) si limita
    const lim = await J(ids => {
      const z = S.R.bz;
      Buzzer.metti(S.R, ids.Bea, ids.Bea, 5);
      Buzzer.metti(S.R, ids.Ciro, ids.Ciro, Date.now() + 1e9);
      return [z.L.map(x => x.id), z.L.every(x => x.o >= z.da && x.o <= Date.now()), z.i];
    }, id);
    T('un’ora impossibile non passa davanti a chi risponde già', nomi(lim[0])[0] === 'Ada' && lim[1] && lim[2] === 0, lim);
    // doppi tocchi, giro vecchio
    const doppi = await J(ids => {
      const n = S.R.bz.L.length,
        t = P(ids.Ada).tel;
      Buzzer.arriva(t, { k: S.R.bz.k, o: Date.now() });
      Buzzer.arriva(t, { k: 'bz0.0', o: 1 });
      return [n, S.R.bz.L.length];
    }, id);
    T('due tocchi valgono uno, e un tocco del giro prima non conta', doppi[0] === doppi[1], doppi);
    await J(() => (ACT.buzX(), ACT.go('home'), render()));
  }

  if (parte('ferma')) {
    // la TV si blocca subito dopo il primo tocco: chi aveva premuto prima, ma con la rete lenta, resta primo
    await via('buzzer', () => (S.buz.p = 0));
    for (let k = 0; k < 3; k++) {
      await pronti();
      const t = adesso() + 700,
        A = premeAlle(tt.Bea, t),
        B = premeAlle(tt.Ada, t + 60);
      await B;
      await J(async () => {
        for (const x = Date.now(); !S.R.bz.L.length && Date.now() - x < 2000;) await new Promise(r => setTimeout(r, 5));
        const t = Date.now();
        while (Date.now() - t < 1500);
      });
      await A;
      await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length === 2);
      const z = await J(() => S.R.bz.L.map(x => P(x.id).name));
      T('TV bloccata un secondo e mezzo: vince sempre chi ha premuto prima', z.join() === 'Bea,Ada', z);
      await J(() => (ACT.buzG(1), ACT.buzN(), render()));
    }
  }
  if (parte('sveglia')) {
    // lo schermo si riaccende e per un attimo i messaggi arrivano tardi, ma solo in un verso: l'ora non deve restare sbagliata
    await via('buzzer');
    await pronti(['Ada']);
    const sbaglia = () => tt.Ada.evaluate(() => Buz.off() + performance.now() - Date.now());
    await tt.Ada.evaluate(() => {
      const vera = Buz.orologio,
        fino = performance.now() + 1500;
      Buz.orologio = x => (performance.now() < fino ? setTimeout(vera, 700, x) : vera(x));
      Buz.azzera();
    });
    await L.att(4500);
    const x = await sbaglia();
    T('schermo riacceso con la rete lenta: dopo quattro secondi l’ora è giusta', Math.abs(x) < 30, x);
    await J(() => (ACT.buzX(), ACT.go('home'), render()));
  }

  if (parte('buzzer')) {
    await via('buzzer', () => (S.buz.p = 5));
    await pronti();
    await gara({ Dino: 0, Bea: 80, Ada: 150 });
    await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length === 3);
    let tv = (await L.att(120), await J(() => app.innerText.replace(/\s+/g, ' ')));
    T(
      'la TV mostra chi è primo e di quanto sono dopo gli altri',
      /Dino/.test(tv) && /1 Dino primo 2 Bea \+0,0\d s 3 Ada \+0,1\d s/i.test(tv),
      tv,
    );
    await p.screenshot({ path: OUT + 'bz-tv-primo.png' });
    T(
      'chi è primo lo vede sul telefono',
      await fino(() => schermo.st === 'io' && /Rispondi a voce/.test(m.innerText), 0, tt.Dino),
    );
    T(
      'chi è secondo vede il posto e il ritardo',
      await fino(
        () => /2°/.test(m.innerText) && /\+0,\d\d s/.test(m.innerText) && /Se sbaglia tocca a te/.test(m.innerText),
        0,
        tt.Bea,
      ),
    );
    await tt.Bea.screenshot({ path: OUT + 'bz-tel-secondo.png' });
    await tt.Dino.screenshot({ path: OUT + 'bz-tel-primo.png' });
    await J(() => (ACT.buzG(0), render()));
    let z = await coda();
    T('sbagliata: tocca subito al secondo', nomi([z.L[z.i].id])[0] === 'Bea' && z.st === 'chi', z);
    // chi non aveva premuto si aggiunge in fondo mentre un altro risponde
    await gara({ Ciro: 0 });
    await fino(() => S.R.bz.L.length === 4);
    await J(() => (ACT.buzG(0), ACT.buzG(0), ACT.buzG(0), render()));
    z = await coda();
    T(
      'finita la coda il pulsante resta aperto per chi non ha provato',
      z.st === 'su' && z.L.length === 4 && (await J(() => S.R.q)) === 1,
      z,
    );
    T(
      'chi ha sbagliato non può riprovare',
      await fino(() => schermo.st === 'no' && document.querySelector('.bztasto').disabled, 0, tt.Dino),
    );
    T('chi non ha il telefono si tocca sulla TV', /Elio/.test(await J(() => app.innerText)));
    await L.premi(p, 'bzT', id.Elio);
    T('e tocca a lui', await fino(i => Buzzer.ora(S.R)?.id === i, id.Elio));
    await J(() => (ACT.buzG(1), ACT.buzG(1), render()));
    T('giusta: 1 punto, una volta sola', (await J(i => S.R.pt[i], id.Elio)) === 1);
    await J(() => (ACT.buzN(), ACT.buzN(), render()));
    T('due «Prossima» sono una sola', (await J(() => S.R.q)) === 2);
    // hanno sbagliato tutti: si passa a un'altra domanda da soli
    await J(
      () => (
        here().forEach(q => Buzzer.metti(S.R, q.id, q.id)),
        Buzzer.chiama(S.R),
        [1, 2, 3, 4, 5].forEach(() => ACT.buzG(0)),
        render()
      ),
    );
    T('sbagliano tutti: un’altra domanda', (await J(() => [S.R.q, S.R.bz.st].join())) === '3,su');
    // ho sbagliato a toccare
    await pronti();
    await gara({ Ada: 0, Dino: 60 });
    await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length > 1);
    await J(() => (ACT.buzG(1), ACT.ripensa(), render()));
    T(
      '«Ho sbagliato a toccare» rimette chi rispondeva e toglie il punto',
      await J(i => Buzzer.ora(S.R)?.id === i && !S.R.pt[i], id.Ada),
    );
    // va via chi risponde
    await J(i => (ACT.off(i), fixup(), render()), id.Ada);
    T('chi risponde va via: tocca al prossimo', (await J(() => Buzzer.ora(S.R)?.id)) === id.Dino);
    await J(i => (ACT.off(i), render()), id.Ada);
    // fino a 5 punti
    const pts0 = await J(i => P(i).pts, id.Dino);
    await J(i => ((S.R.pt[i] = 4), ACT.buzG(1), ACT.buzN(), render()), id.Dino);
    T(
      'chi arriva a 5 vince: 3 punti in classifica',
      await J(([i, p]) => S.R.s === 'fine' && P(i).pts === p + 3, [id.Dino, pts0]),
    );
    // chi fa le domande non preme e giudica
    await via('buzzer', () => (S.buz.m = 'fisso'));
    const pres = await J(() => S.R.pres);
    T('chi fa le domande non ha il pulsante e decide', pres && !(await J(i => Buzzer.puo(S.R).includes(i), pres)));
    const lui = nomi([pres])[0];
    if (tt[lui]) {
      await fino(() => /domanda, a voce/.test(m.innerText), 0, tt[lui]);
      const altro = Object.keys(tt).find(n => n !== lui);
      await pronti([altro]);
      await gara({ [altro]: 0 });
      T(
        'e quando uno preme ha «Giusta» e «Sbagliata»',
        await fino(() => /Giusta/.test(m.innerText) && /Sbagliata/.test(m.innerText), 0, tt[lui]),
      );
      await tt[lui].evaluate(() => [...m.querySelectorAll('.btn')].find(x => x.textContent === 'Giusta').click());
      T('il suo tocco vale', await fino(() => S.R.s === 'ok'));
    }
    // la pagina della TV si ricarica mentre si aspettano i telefoni
    await J(
      i => (
        ACT.buzN(),
        (S.R.pres = null),
        S.R.bz.L.push({ id: i, p: i, o: Date.now() }),
        (S.R.bz.st = 'racc'),
        (S.R.bz.fine = Date.now()),
        save()
      ),
      id.Ada,
    );
    await p.reload();
    T('la TV si ricarica a metà: l’attesa finisce lo stesso', await fino(i => S.R && Buzzer.ora(S.R)?.id === i, id.Ada, p, 9000));
    await J(() => ((S.buz.m = 'tutti'), ACT.buzX(), ACT.go('home'), render()));
    await L.att(1500);
  }

  if (parte('pausa')) {
    await via('trivia', () => Object.assign(S.tri, { m: 'buzzer', t: 20 }));
    await J(() => (basta(S.R), triAvanti(S.R), render()));
    await pronti();
    await J(() => (ACT.pausa(), render()));
    await L.att(300);
    await premeAlle(tt.Ada, adesso() + 50);
    await L.att(1300);
    T('in pausa il pulsante non fa niente', await J(() => inPausa() && !S.R.bz.L.length && S.R.s === 'dom'));
    await J(() => (ACT.pausa(), render()));
    T(
      'finita la pausa si preme',
      (await fino(() => !schermo.pa && !document.querySelector('#velo:not([hidden])'), 0, tt.Bea)) &&
        !!(await gara({ Bea: 0 })) &&
        (await fino(i => Buzzer.ora(S.R)?.id === i, id.Bea)),
    );
    const t = await J(() => (ACT.pausa(), render(), S.R.rest));
    await L.att(500);
    T('in pausa il tempo di chi risponde è fermo', (await J(() => S.R.rest)) === t && t > 0, t);
    await J(() => (ACT.pausa(), render()));
    await J(() => (ACT.go('home'), render()));
  }

  if (parte('trivia')) {
    const inizio = () =>
      via('trivia', () => {
        Object.assign(S.tri, { m: 'buzzer', e: 1, n: 10, t: 20, d: 2 });
        S.people.forEach(q => (q.pts = 0));
      });
    const parti = async () => {
      await inizio();
      await J(() => (basta(S.R), triAvanti(S.R), render()));
      return pronti();
    };
    T('Trivia col buzzer: domanda e pulsante sul telefono', await parti());
    await tt.Ada.screenshot({ path: OUT + 'bz-tel-trivia.png' });
    await p.screenshot({ path: OUT + 'bz-tv-trivia.png' });
    await gara({ Bea: 0, Ada: 60, Ciro: 200 });
    await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length > 2);
    T(
      'il primo ha le risposte da toccare',
      await fino(() => schermo.v === 'quiz' && m.querySelectorAll('.q4 button:not(:disabled)').length === 4, 0, tt.Bea),
    );
    T('gli altri no', await tt.Ada.evaluate(() => schermo.v === 'buzzer'));
    await p.screenshot({ path: OUT + 'bz-tv-trivia2.png' });
    const sba = await J(() => S.R.o.findIndex(x => x === 1));
    await calmo(tt.Bea);
    await tt.Bea.evaluate(k => m.querySelectorAll('.q4 button')[k].click(), sba);
    T(
      'sbaglia: tocca al secondo, e quella risposta è spenta',
      await fino(
        k =>
          schermo.v === 'quiz' &&
          m.querySelectorAll('.q4 button')[k].disabled &&
          m.querySelectorAll('.q4 button:disabled').length === 1,
        sba,
        tt.Ada,
      ),
    );
    await tt.Ada.screenshot({ path: OUT + 'bz-tel-trivia2.png' });
    await calmo(tt.Ada);
    await tt.Ada.evaluate(k => m.querySelectorAll('.q4 button')[k].click(), await J(() => S.R.o.indexOf(0)));
    await fino(() => S.R.s === 'ris');
    const v = await J(() => triVale(S.R)),
      pt = await J(() => S.R.pt);
    T(
      'giusta: prende i punti; chi ha sbagliato li perde; gli altri niente',
      pt[id.Ada] === v && pt[id.Bea] === -v && pt[id.Ciro] === 0 && pt[id.Elio] === 0,
      [v, pt],
    );
    T(
      'sul telefono è scritto',
      (await fino(() => /Giusta! \+/.test(m.innerText), 0, tt.Ada)) &&
        (await fino(() => /Sbagliata, −/.test(m.innerText), 0, tt.Bea)) &&
        (await fino(() => /L’ha presa Ada/.test(m.innerText), 0, tt.Ciro)),
    );
    await L.att(1200);
    await p.screenshot({ path: OUT + 'bz-tv-trivia3.png' });
    // tempo di chi risponde: scade, passa al secondo
    await J(() => (basta(S.R), triAvanti(S.R), render()));
    await pronti();
    await gara({ Dino: 0, Ciro: 60 });
    await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length > 1);
    await J(() => (basta(S.R), G.trivia.end(S.R), render()));
    T('chi non risponde in tempo passa la mano', (await J(() => Buzzer.ora(S.R)?.id)) === id.Ciro);
    await J(() => (basta(S.R), G.trivia.end(S.R), render()));
    T(
      'coda finita: si riapre col tempo che restava',
      await J(() => S.R.s === 'dom' && S.R.bz.st === 'su' && left() >= 5 && left() <= 20),
      await J(() => [S.R.s, S.R.bz.st, left()]),
    );
    await L.premi(p, 'bzT', id.Elio);
    await fino(i => Buzzer.ora(S.R)?.id === i, id.Elio);
    T(
      'chi non ha il telefono dice la lettera: si tocca sulla TV',
      await fino(() => app.querySelectorAll('.quattro button').length === 4),
    );
    await J(() => (ACT.triB(S.R.o.indexOf(0)), render()));
    T('e prende i punti', await J(i => S.R.s === 'ris' && S.R.pt[i] === triVale(S.R), id.Elio));
    // non si perde niente
    await J(() => ((S.R.e = 0), basta(S.R), triAvanti(S.R), render()));
    const conti = await J(ids => {
      const R = S.R,
        prima = { ...R.pt };
      Buzzer.metti(R, ids.Ada, ids.Ada);
      Buzzer.chiama(R);
      triDice(R, ids.Ciro, 0); // non tocca a lui
      const intruso = Object.keys(R.v).length;
      triDice(R, ids.Ada, R.o.indexOf(2));
      const perso = R.pt[ids.Ada] - prima[ids.Ada];
      triSvela(R);
      return [intruso, perso, R.pt[ids.Ada] - prima[ids.Ada], R.s];
    }, id);
    T('se avete scelto così chi sbaglia non perde niente, e non risponde chi non tocca', conti.join() === '0,0,0,ris', conti);
    // come prima
    await via('trivia', () => (S.tri.m = 'tutti'));
    await J(() => (basta(S.R), triAvanti(S.R), render()));
    T('senza buzzer il gioco è quello di prima', await J(() => !S.R.bz && Tel.schermo(P(here()[0].id).tel).v === 'quiz'));
    await J(() => (ACT.go('home'), render()));
  }

  if (parte('dito')) {
    // con il dito vero: tenuto giù la pagina cambia lo stesso; chi batte più volte non sceglie per sbaglio
    await via('trivia', () => Object.assign(S.tri, { m: 'buzzer', e: 1 }));
    await J(() => (basta(S.R), triAvanti(S.R), render()));
    await pronti();
    const x = await tt.Ada.locator('.bztasto').boundingBox(),
      cdp = await tt.Ada.context().newCDPSession(tt.Ada),
      P1 = [{ x: x.x + x.width / 2, y: x.y + x.height / 2 }],
      giu = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: P1 }),
      su = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await giu();
    T('col dito ancora giù le risposte appaiono', await fino(() => m.querySelectorAll('.q4 button').length === 4, 0, tt.Ada));
    await su();
    await L.att(300);
    T('alzare il dito non sceglie niente', await J(i => S.R.s === 'dom' && !(i in S.R.v), id.Ada));
    await J(() => (triSvela(S.R), basta(S.R), triAvanti(S.R), render()));
    await pronti();
    T(
      'il dito che si alza dal pulsante non diventa un click (su iPhone ingrandirebbe la pagina)',
      await tt.Ada.evaluate(
        () => !document.querySelector('.bztasto').dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true })),
      ),
    );
    for (let i = 0; i < 14; i++) {
      await giu();
      await su();
      await L.att(110);
    }
    T(
      'battere quattordici volte di fila non sceglie una risposta',
      await J(i => Buzzer.ora(S.R)?.id === i && !(i in S.R.v), id.Ada),
    );
    // il telefono è rimasto bloccato mentre si toccava: conta il tocco, non il momento in cui la pagina se ne accorge
    await J(() => (triSvela(S.R), basta(S.R), triAvanti(S.R), render()));
    await pronti();
    await L.att(700);
    const bloccato = tt.Ada.evaluate(() => {
      const t = performance.now();
      while (performance.now() - t < 1800);
    });
    await L.att(200);
    const vera = Date.now();
    giu();
    await bloccato;
    await su();
    await fino(i => Buzzer.gia(S.R, i), id.Ada);
    const scarto = (await J(i => Buzzer.gia(S.R, i)?.o, id.Ada)) - vera;
    T('telefono bloccato mentre si tocca: vale l’ora del tocco', Math.abs(scarto) < 150, scarto);
    await L.att(700);
    await giu();
    await su();
    T('dopo un attimo si sceglie normalmente', await fino(i => i in S.R.v, id.Ada));
    await J(() => (ACT.go('home'), render()));
  }

  if (parte('conosci')) {
    const con = f => via('conosci', f);
    await con(() => ((S.con = 'buzzer'), (S.vostre = {})));
    const a = await J(i => ((S.R.ps = [i]), ACT.voti(), render(), S.R.ps[0]), id.Dino);
    T('prima risponde in segreto solo chi è estratto', await J(i => S.R.b?.who.join() === i, a));
    T('la TV non dice che cosa ha risposto', await fino(() => m.querySelectorAll('.o button').length === 4, 0, tt.Dino));
    await tt.Dino.evaluate(() => m.querySelectorAll('.o button')[2].click());
    T(
      'poi si apre il pulsante per gli altri',
      (await fino(() => S.R.s === 5)) &&
        (await pronti(['Ada', 'Bea', 'Ciro'])) &&
        !(await J(() => /giusta/.test(app.querySelector('.opts').outerHTML))),
    );
    await p.screenshot({ path: OUT + 'bz-tv-conosci.png' });
    await gara({ Bea: 0, Ciro: 70 });
    await fino(() => S.R.bz.st === 'chi' && S.R.bz.L.length > 1);
    await fino(() => m.querySelectorAll('.q4 button').length === 4, 0, tt.Bea);
    await calmo(tt.Bea);
    await tt.Bea.evaluate(() => m.querySelectorAll('.q4 button')[0].click());
    await fino(() => m.querySelectorAll('.q4 button').length === 4, 0, tt.Ciro);
    const prima = await J(i => P(i).pts, id.Ciro);
    await calmo(tt.Ciro);
    await tt.Ciro.evaluate(() => m.querySelectorAll('.q4 button')[2].click());
    await fino(() => S.R.s === 4);
    T(
      'il secondo la prende: 1 punto a lui solo',
      await J(
        ([i, q]) =>
          S.R.sel.join() === i && P(i).pts === q + 1 && S.log.at(-1).d[i] === 1 && Object.keys(S.log.at(-1).d).length === 1,
        [id.Ciro, prima],
      ),
    );
    await p.screenshot({ path: OUT + 'bz-tv-conosci2.png' });
    // domanda propria: si risponde a voce e decide lui
    await J(i => {
      ACT.conosciN();
      S.R.ps = [i];
      G.conosci.voto(S.R, i, `cq${S.R.id}.${S.R.giro}`, 'Che cosa ho sognato?');
      render();
    }, id.Dino);
    T('domanda sua: subito il pulsante', await J(() => S.R.s === 5 && S.R.giu == null));
    await pronti(['Ada', 'Bea', 'Ciro']);
    await gara({ Ada: 0 });
    T('e decide lui', await fino(() => /Giusto/.test(m.innerText) && /Ada/.test(m.innerText), 0, tt.Dino));
    await tt.Dino.evaluate(() => [...m.querySelectorAll('.btn')].find(x => x.textContent === 'Sbagliato').click());
    T('sbagliato: il pulsante resta agli altri', await fino(() => S.R.bz.st === 'su' && S.R.s === 5));
    await J(() => (ACT.conZ(), render()));
    T('non la sa nessuno', await J(() => S.R.s === 4 && !S.R.sel.length));
    await J(() => ((S.con = 'scegli'), ACT.go('home'), render()));
  }

  if (parte('altri')) {
    // Emoji
    await via('emoji');
    T('Emoji: «La so!» è il pulsante', (await pronti()) && (await tt.Ada.evaluate(() => /La so!/.test(m.innerText))));
    await tt.Ada.screenshot({ path: OUT + 'bz-tel-emoji.png' });
    await gara({ Bea: 0, Ada: 50 });
    await fino(() => S.R.bz.L.length > 1 && S.R.pr);
    T('vale chi ha toccato prima, non chi ha la rete più veloce', (await J(() => S.R.pr)) === id.Bea);
    await J(() => (ACT.emoR(0), render()));
    T('se sbaglia tocca al secondo', (await J(() => S.R.pr)) === id.Ada);
    await J(() => (ACT.emoR(1), render()));
    T('1 punto', await J(i => S.R.s === 3 && S.R.vince === i, id.Ada));
    // Jeopardy, chi si prenota
    await via('sapientoni', () => (S.sapM = 'preno'));
    await J(ids => {
      const R = S.R;
      R.modo = 'pers';
      R.sel = [ids.Ada, ids.Bea, ids.Ciro];
      R.pres = ids.Dino;
      ACT.sapV();
      R.dop = '';
      ACT.sapQ('0.2');
      render();
    }, id);
    T(
      'Jeopardy: pulsante a chi gioca, non a chi presenta',
      (await pronti(['Ada', 'Bea', 'Ciro'])) && (await tt.Dino.evaluate(() => schermo.v === 'parola')),
    );
    await L.att(150);
    await p.screenshot({ path: OUT + 'bz-tv-jeopardy0.png' });
    T(
      'Jeopardy: il nome di chi ha il telefono si tocca solo dal computer',
      await J(() => [...app.querySelectorAll('[data-a=sapPr]')].every(e => e.dataset.pc)),
    );
    await gara({ Bea: 0, Ada: 45, Ciro: 110 });
    await fino(() => S.R.d.prn && S.R.bz.L.length > 2);
    T('risponde chi ha premuto prima', (await J(() => S.R.d.prn)) === id.Bea);
    await p.screenshot({ path: OUT + 'bz-tv-jeopardy.png' });
    await J(() => (ACT.sapG(0), render()));
    T(
      'sbaglia: perde i punti e tocca al secondo, col suo tempo',
      await J(ids => S.R.d.prn === ids.Ada && S.R.pt[ids.Bea] === -300 && !!S.R.end, id),
    );
    await J(() => (ACT.sapG(1), render()));
    T('giusta: +300 e si chiude', await J(ids => S.R.pt[ids.Ada] === 300 && S.R.s === 'ris' && !Buzzer.aperto(S.R), id));
    await J(() => (ACT.go('home'), (S.sapM = 'turni'), render()));
    // La più ovvia: la sfida
    await J(ids => {
      S.teams = [];
      makeTeams(2);
      const [x, y] = S.teams;
      P(ids.Ada).team = P(ids.Ciro).team = x.id;
      P(ids.Bea).team = P(ids.Dino).team = y.id;
      P(ids.Elio).team = x.id;
      apri('ovvia');
      start('ovvia');
      S.R.pres = ids.Dino;
      ACT.ovvVia();
      Object.assign(S.R.d.sf, { [x.id]: ids.Ada, [y.id]: ids.Bea });
      render();
    }, id);
    T(
      'La più ovvia: preme solo chi sfida',
      (await pronti(['Ada', 'Bea'])) && (await tt.Ciro.evaluate(() => schermo.v !== 'buzzer')),
    );
    await gara({ Bea: 0, Ada: 45 });
    T('risponde la squadra di chi ha premuto prima', await fino(i => S.R.d.tur && S.R.d.primo === P(i).team, id.Bea));
    // solo i capitani
    await via('buzzer', () => (S.capi = 1));
    const capi = await J(() => S.teams.map(t => risponde(t).name));
    T(
      'solo i capitani: il pulsante ce l’hanno loro',
      (await pronti(capi)) && (await J(() => Object.keys(S.phones).filter(t => Buzzer.chi(S.R, t)).length === 2)),
      capi,
    );
    await gara({ [capi[0]]: 0 });
    T('e risponde la squadra', await fino(() => T(Buzzer.ora(S.R)?.id)));
    await J(() => ((S.capi = 0), (S.teams = []), S.people.forEach(q => (q.team = null)), ACT.go('home'), render()));
  }

  if (parte('intesa')) {
    await via('intesa', () => (S.sec = 60));
    await J(ids => {
      const R = S.R;
      R.ps = [ids.Ada, ids.Ciro, ids.Bea];
      ACT.turno();
      basta(R);
      G.intesa.end(R);
      R.da = 0;
      render();
    }, id);
    T(
      'Intesa: chi indovina ha solo lo Stop, grande',
      await fino(() => schermo.v === 'buzzer' && /Stop/.test(m.innerText) && !/Passo/.test(m.innerText), 0, tt.Bea),
    );
    T(
      'chi suggerisce ha la parola e Passo, senza Stop',
      await fino(() => /Passo/.test(m.innerText) && !/Stop/.test(m.innerText), 0, tt.Ada),
    );
    await fino(() => Buz.L.length > 2, 0, tt.Bea);
    await L.att(400);
    await tt.Bea.screenshot({ path: OUT + 'bz-tel-intesa.png' });
    const alto = await J(() => S.R.end),
      { Bea } = await gara({ Bea: 0 });
    T('il tempo si ferma', await fino(() => S.R.hold && S.R.rest != null));
    const scarto = await J(([e, t]) => S.R.rest - (e - t), [alto, Bea]);
    T(
      `all’istante del tocco, non quando arriva il messaggio (differenza ${Math.round(scarto)} ms con 260 di rete)`,
      Math.abs(scarto) < 40,
      scarto,
    );
    T(
      'dopo lo Stop niente Passo a chi indovina',
      await fino(() => /Rispondi!/.test(m.innerText) && !/Passo/.test(m.innerText), 0, tt.Bea),
    );
    await J(() => (ACT.hit(1), render()));
    T(
      'segnata: il tempo riparte e il pulsante torna',
      (await J(() => !!S.R.end)) &&
        (await fino(() => schermo.v === 'buzzer' && !document.querySelector('.bztasto').classList.contains('giu'), 0, tt.Bea)),
    );
    await gara({ Bea: 0 });
    T('e si può premere di nuovo', await fino(() => !!S.R.hold));
    await J(() => (ACT.go('home'), render()));
  }

  if (parte('due')) {
    // Fede gioca dal telefono di Ada: può alzare la mano
    // un telefono diviso lo dice a ogni prova dell'orologio: detto una volta sola, la prova dopo lo smentirebbe
    await tt.Dino.evaluate(() => {
      Buz.vera = Buz.prova;
      Buz.prova = () => spedisci({ t: 'oro', a: performance.now(), c: 1 });
      Buz.prova();
    });
    await via('buzzer');
    T(
      'chi divide il telefono si può toccare anche sulla TV',
      await fino(i => app.querySelector(`[data-a=bzT][data-v="${i}"]`), id.Dino),
    );
    await J(() => (ACT.go('home'), render()));
    await tt.Dino.evaluate(() => (Buz.prova = Buz.vera));
  }

  if (parte('solo')) {
    // la serata senza TV: la partita è nel telefono di Ada, gli altri hanno reti e orologi diversi
    const F = {};
    let c2 = '';
    for (const [n, rete, ora] of [
      ['Ada', 0, 0],
      ['Bea', 220, 90000],
      ['Ciro', 40, -4000],
    ]) {
      const c = await b.newContext({
        viewport: { width: 390, height: 760 },
        isMobile: true,
        hasTouch: true,
        colorScheme: 'dark',
      });
      if (rete)
        await c.routeWebSocket(/.*/, ws => {
          const s = ws.connectToServer();
          ws.onMessage(m => setTimeout(() => s.send(m), rete));
          s.onMessage(m => setTimeout(() => ws.send(m), rete));
        });
      const f = (F[n] = await c.newPage());
      L.spia(f, 'SOLO ' + n);
      if (ora)
        await f.addInitScript(o => {
          const v = Date.now.bind(Date);
          Date.now = () => v() + o;
        }, ora);
      await f.goto(`${L.B}t.html?solo&${L.Q.slice(1)}${c2 && '#' + c2}`);
      if (!c2) await f.click('text=Cominciamo');
      await f.waitForSelector('#nome');
      await f.fill('#nome', n);
      await f.click('form .btn');
      await f.click('.edav .pri');
      c2 = await f.evaluate(() => codice);
    }
    const casa = F.Ada.frames().find(f => /index\.html\?casa/.test(f.url())),
      C = (f, a) => casa.evaluate(f, a);
    await casa.waitForFunction(() => S.people.length === 3);
    await C(() => (apri('buzzer'), partenza('buzzer'), render()));
    const Id = await C(() => Object.fromEntries(S.people.map(q => [q.name, q.id])));
    let bene = 0;
    const giri = [
      ['Bea', 'Ada', 'Ciro'],
      ['Ciro', 'Bea', 'Ada'],
      ['Bea', 'Ciro', 'Ada'],
      ['Ada', 'Bea', 'Ciro'],
    ];
    for (const o of giri) {
      for (const n in F) await fino(() => schermo?.v === 'buzzer' && schermo.st === 'su' && Buz.L.length > 2, 0, F[n]);
      const t0 = adesso() + 500;
      await Promise.all(o.map((n, i) => premeAlle(F[n], t0 + i * 45)));
      await casa.waitForFunction(() => S.R.bz.st === 'chi' && S.R.bz.L.length === 3, 0, { timeout: 5000 }).catch(() => {});
      const v = await C(() => S.R.bz.L.map(x => x.id));
      if (v.join() === o.map(n => Id[n]).join()) bene++;
      else console.log('   solo', o, v);
      if (bene === 1) {
        await L.att(900);
        for (const n in F) await F[n].screenshot({ path: OUT + `bz-solo-${n}.png` });
        T(
          'senza TV ogni telefono vede l’ordine con i tempi',
          /Bea/.test(await F.Ciro.evaluate(() => m.innerText)) && /\+0,\d\d s/.test(await F.Ciro.evaluate(() => m.innerText)),
          await F.Ciro.evaluate(() => m.innerText),
        );
      }
      await C(() => (ACT.buzG(1), render()));
      await L.att(700);
      if (bene === 1) for (const n in F) await F[n].screenshot({ path: OUT + `bz-solo-ok-${n}.png` });
      await C(() => (ACT.buzN(), render()));
    }
    T(`senza TV l’ordine è giusto (${bene} gare su ${giri.length})`, bene === giri.length);
    // Trivia senza TV
    await C(
      () => (Object.assign(S.tri, { m: 'buzzer' }), apri('trivia'), partenza('trivia'), basta(S.R), triAvanti(S.R), render()),
    );
    await fino(() => schermo?.v === 'buzzer', 0, F.Bea);
    await L.att(700);
    await F.Bea.screenshot({ path: OUT + 'bz-solo-trivia1.png' });
    await premeAlle(F.Bea, adesso() + 50);
    T('senza TV, Trivia: chi preme ha le risposte', await fino(() => m.querySelectorAll('.q4 button').length === 4, 0, F.Bea));
    await L.att(700);
    await F.Ciro.screenshot({ path: OUT + 'bz-solo-trivia2.png' });
    const senzaTv = await F.Ciro.evaluate(() => !/\bTV\b/.test(document.body.innerText));
    T('nessuno è mandato a guardare la TV', senzaTv);
    for (const n in F) await F[n].context().close();
  }

  if (parte('misure')) {
    const fuori = () => {
        const e = document.scrollingElement;
        return [e.scrollWidth - innerWidth, e.scrollHeight - innerHeight];
      },
      lungo = await J(() => {
        const L = TESTI.trivia;
        return L.map((d, i) => [d.t.length, i]).sort((x, y) => y[0] - x[0])[0][1];
      });
    await via('trivia', () => (S.tri.m = 'buzzer'));
    await J(i => {
      const R = S.R;
      R.L[0] = i;
      basta(R);
      triAvanti(R);
      basta(R);
      render();
    }, lungo);
    for (const [w, h] of [
      [320, 568],
      [390, 664],
    ]) {
      await tt.Ada.setViewportSize({ width: w, height: h });
      await fino(() => schermo.v === 'buzzer', 0, tt.Ada);
      await L.att(150);
      const f = await tt.Ada.evaluate(fuori);
      T(`telefono ${w}×${h}: domanda più lunga e pulsante in una schermata`, f[0] <= 0 && f[1] <= 0, f);
      await tt.Ada.screenshot({ path: OUT + `bz-tel-${w}.png` });
    }
    // in trenta, tutti hanno premuto
    await J(() => {
      L30 =
        'Ada Bea Ciro Dino Elio Fabio Gaia Ugo Irene Leo Mara Nico Olga Piero Rita Sandro Tina Vito Zoe Anna Bruno Carla Dario Elisa Franco'.split(
          ' ',
        );
      L30.forEach(n => S.people.length < 30 && !S.people.some(q => q.name === n) && entra(n, false));
    }).catch(() => {});
    for (const g of ['buzzer', 'trivia', 'conosci'])
      for (const tema of ['dark', 'light'])
        for (const [w, h] of [
          [1920, 1080],
          [1366, 768],
        ]) {
          await p.setViewportSize({ width: w, height: h });
          await J(
            ([g, tema]) => {
              S.tema = tema;
              Object.assign(S.tri, { m: 'buzzer' });
              S.con = 'buzzer';
              S.vostre = {};
              apri(g);
              partenza(g);
              const R = S.R;
              if (g === 'trivia') (basta(R), triAvanti(R));
              if (g === 'conosci') ((R.giu = 1), conGara(R));
              render();
            },
            [g, tema],
          );
          const f1 = await p.evaluate(fuori);
          await p.screenshot({ path: OUT + `bz-${g}-${tema}-${w}-su.png` });
          await J(() => {
            const R = S.R;
            Buzzer.puo(R).forEach(i => Buzzer.metti(R, i, i));
            Buzzer.chiama(R);
            render();
          });
          await L.att(120);
          const f2 = await p.evaluate(fuori);
          await p.screenshot({ path: OUT + `bz-${g}-${tema}-${w}-chi.png` });
          T(
            `TV ${g} ${tema} ${w}: tutto in una schermata con ${await J(() => here().length)} persone`,
            f1[1] <= 0 && f2[1] <= 0 && f1[0] <= 0 && f2[0] <= 0,
            [f1, f2],
          );
        }
  }
  await b.close();
  console.log(
    L.err.length
      ? `!! ${L.err.length} problemi, ${ok} giusti\n${L.err.join('\n').slice(0, 3000)}`
      : `buzzer: ${ok} prove, nessun problema`,
  );
  process.exit(L.err.length ? 1 : 0);
})();
