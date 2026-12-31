/* La serata senza TV (js/tv/casa.js): si comincia da un telefono, gli altri entrano, si gioca una partita intera, e se il telefono che
   tiene la partita si ricarica, si spegne o si chiude non si perde niente e nessuno resta con due partite. */
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', `${n} ${x}`);
  return c;
};
const parti = (process.env.PARTI || 'partita,correggi,nome,ricarica,chiuso,doppio,dorme,rete,segreti,nascosto,due,profili').split(
  ',',
);
(async () => {
  const b = await L.chromium.launch();
  // un telefono: per il primo cod è vuoto, e la serata la comincia lui
  const telefono = async (cod, nome, o = {}) => {
    const c = await b.newContext({
      viewport: o.vp || { width: 390, height: 760 },
      isMobile: true,
      hasTouch: true,
      colorScheme: o.luce ? 'light' : 'dark',
      reducedMotion: 'reduce',
    });
    const p = await c.newPage();
    p.on('pageerror', e => note('TEL ' + nome, e.stack));
    // quando è la prova a togliere la rete il browser si lamenta: è giusto. Tutto il resto conta
    p.on(
      'console',
      m =>
        m.type() === 'error' &&
        !/ERR_INTERNET_DISCONNECTED|favicon|navigator.vibrate/.test(m.text() + m.location().url) &&
        note('TEL ' + nome + ' console', m.text() + ' ' + m.location().url),
    );
    p.setDefaultTimeout(+process.env.PAZIENZA || 12000);
    p.nome = nome;
    await p.goto(`${L.B}t.html?solo&${L.Q.slice(1)}${cod && '#' + cod}`);
    if (!cod) {
      await p.click('text=Cominciamo');
    }
    await p.waitForSelector('#nome');
    await p.fill('#nome', nome);
    await p.click('form .btn');
    await p.click('.edav .pri');
    return p;
  };
  // la partita, nel telefono che la tiene
  const casa = p => p.frames().find(f => /index\.html\?casa/.test(f.url()));
  const tiene = async F => {
    const L = [];
    for (const f of F) if (!f.isClosed?.() && casa(f)) L.push(f);
    return L;
  };
  const fino = async (f, ms = 30000, ogni = 200) => {
    for (const t = Date.now(); Date.now() - t < ms; await att(ogni)) {
      const x = await Promise.resolve(f()).catch(() => 0);
      if (x) return x;
    }
    return false;
  };
  const S = (p, f, a) => casa(p).evaluate(f, a);
  const cmd = (p, t) => p.locator('.cm .k, .vai .k', { hasText: t }).first().click();
  const testo = p => p.evaluate(() => document.body.innerText);
  const apre = async (n, o = {}) => {
    const A = await telefono('', NOMI[0], o),
      cod = await A.evaluate(() => codice),
      F = [A];
    for (let i = 1; i < n; i++)
      F.push(await telefono(cod, NOMI[i], i === 1 ? { vp: { width: 320, height: 568 }, luce: true } : {}));
    await fino(() => S(A, n => here().length === n, n));
    return F;
  };
  // tutti e due i vice hanno la copia intera
  const coperti = (p, n = 2) =>
    fino(() => S(p, n => !Casa.sporca && Casa.vice.length === n && Casa.vice.every(x => x.fin === Casa.v), n), 20000);
  const trivia = async (A, o = {}) => {
    await S(A, o => Object.assign(self.eval('S').tri, { n: 10, t: 20, ...o }), o).catch(() => {});
    await S(A, () => {
      ACT.play('trivia');
      render();
    });
    await cmd(A, 'Avvia partita');
    await fino(() => S(A, () => S.R?.s === 'dom'));
  };
  const chiudi = async F => {
    for (const f of F) await f.context().close();
  };
  // tutti i telefoni hanno la stessa domanda, e seguono la stessa epoca
  const insieme = F =>
    fino(async () => {
      const L = await Promise.all(
        F.map(f => f.evaluate(() => [schermo?.k, schermo?.v, Vice.e, Date.now() - visto < 7000].join())),
      );
      return new Set(L).size === 1 && L[0].endsWith('true') && L[0];
    }, 40000);

  // senza un computer i punti si possono correggere solo dal telefono dell'admin. Tocchi veri: così si vede anche se qualcosa copre la pagina
  if (parti.includes('correggi')) {
    const A = await telefono('', NOMI[0]),
      cod = await A.evaluate(() => codice),
      F = [A, await telefono(cod, NOMI[1]), await telefono(cod, NOMI[2])],
      tocca = async t => {
        await A.locator('#m button', { hasText: t }).first().click({ timeout: 4000 });
        await att(500);
      };
    await fino(() => S(A, () => here().length === 3));
    await S(A, () => {
      ACT.play('trivia');
      render();
      app.querySelector('.btn.pri').click();
    });
    await fino(() => S(A, () => S.R?.s === 'dom'));
    await att(900);
    T('la pagina invisibile non va mai a schermo intero', await A.evaluate(() => !document.fullscreenElement));
    await A.locator('.apricm').click({ timeout: 4000 });
    await tocca('Impostazioni');
    await tocca('Correggi la partita');
    await tocca(/^\+$/);
    T('un punto in più dal telefono', await fino(() => S(A, () => S.R.pt[S.people[0].id] === 1)));
    await tocca('Annulla l’ultima');
    T('e si annulla', await fino(() => S(A, () => S.R.pt[S.people[0].id] === 0)));
    await S(A, () => {
      side = '';
      S.guide.push(S.people[1].id);
      ACT.side('corr');
      render();
    });
    T(
      'chi non è admin non corregge',
      await S(A, () => !Comando.tasti(S.people[1].id).some(e => Comando.SOLI.si.includes(e.dataset.a))),
    );
    await chiudi(F);
  }
  // il telefono di chi comanda è lento e non risponde per un pezzo: il nome si riprova da solo, e chi entra vede che è partito
  if (parti.includes('nome')) {
    const A = await telefono('', NOMI[0]),
      cod = await A.evaluate(() => codice),
      c = await b.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true }),
      B = await c.newPage();
    B.on('pageerror', e => note('TEL nome', e.stack));
    await B.goto(`${L.B}t.html?solo&${L.Q.slice(1)}#${cod}`);
    await fino(() => B.evaluate(() => !!host && !!schermo));
    await B.evaluate(() => {
      const f = rete.manda;
      rete.manda = (dove, o) => o.b || f(dove, o);
      setTimeout(() => (rete.manda = f), 15000);
    });
    await B.fill('#nome', 'Bea');
    await B.click('form .btn');
    T('chi entra vede subito che il nome è partito', await fino(async () => /Ciao Bea!/.test(await testo(B)), 1500));
    T(
      'e se nessuno risponde per un pezzo si riprova da soli',
      await fino(() => B.evaluate(() => schermo?.me?.n === 'Bea'), 25000),
    );
    T('una volta sola', await S(A, () => S.people.filter(p => p.name === 'Bea').length === 1));
    await B.click('.edav .pri');
    // il collegamento arriva mentre si scrive: la casella e il tasto restano dove sono
    const E = await (await b.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true })).newPage(),
      dove = () => E.evaluate(() => [window.casella?.isConnected, Math.round($('form .btn').getBoundingClientRect().y)]);
    await E.routeWebSocket(/^ws:/, w => {
      const s = w.connectToServer();
      s.onMessage(m => setTimeout(() => w.send(m), 700));
      w.onMessage(m => s.send(m));
    });
    await E.goto(`${L.B}t.html?solo&${L.Q.slice(1)}#${cod}`);
    await E.click('#nome');
    await E.keyboard.type('Ca');
    await E.evaluate(() => (window.casella = $('#nome')));
    const prima = await dove(),
      libero = await E.evaluate(() => !host);
    await fino(() => E.evaluate(() => !!host && seq > 0));
    await att(300);
    T(
      'mentre si scrive il nome la pagina non cambia',
      libero && (await dove()).join() === prima.join(),
      `${prima} ${await dove()}`,
    );
    await E.evaluate(() => $('#nome').blur());
    await att(300);
    T('e dopo il tasto è ancora allo stesso posto', (await dove())[1] === prima[1], `${prima} ${await dove()}`);
    await E.context().close();
    // il sito è cambiato da poco e il telefono aveva ancora la pagina di prima: non si ricarica con il nome appena scritto
    const V = await (await b.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true })).newPage();
    let chiesta = 0;
    await V.route(/t\.html/, async r => {
      if (r.request().resourceType() !== 'fetch') return r.continue();
      const x = await r.fetch();
      await att(500);
      chiesta++;
      await r.fulfill({ response: x, body: (await x.text()).replace(/telefono\.js\?v=\w+/, 'telefono.js?v=nuova') });
    });
    await V.goto(`${L.B}t.html?solo&${L.Q.slice(1)}#${cod}`);
    await V.evaluate(() => (window.segno = 1));
    await V.fill('#nome', 'Vera');
    await V.click('form .btn');
    await fino(() => chiesta);
    await att(800);
    T('con una versione nuova del sito il nome non si perde', await V.evaluate(() => window.segno === 1), `chiesta ${chiesta}`);
    T('ed entra', await fino(() => V.evaluate(() => schermo?.me?.n === 'Vera'), 8000));
    await V.context().close();
    // su un telefono lento il click arriva dopo che il dito si è alzato: intanto il tasto non si ridisegna
    const C = await c.newPage();
    C.on('pageerror', e => note('TEL nome', e.stack));
    await C.goto(`${L.B}t.html?solo&${L.Q.slice(1)}#${cod}`);
    await fino(() => C.evaluate(() => !!host && !!schermo));
    const dopo = (ms, caso) =>
      C.evaluate(
        async ([ms, caso]) => {
          const x = document.querySelector('#m button'),
            qui = document.querySelector('#m').firstChild;
          rimandato = 2;
          const su = (t, clientX) =>
            (x.isConnected ? x : m).dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', clientX }));
          su('pointerdown', 10);
          if (caso === 'spento') x.disabled = true;
          if (caso === 'sparito') x.remove();
          su('pointerup', caso === 'trascinato' ? 90 : 10);
          await new Promise(r => setTimeout(r, ms));
          return qui.isConnected;
        },
        [ms, caso],
      );
    T('tra il dito che si alza e il click il tasto resta quello', await dopo(300));
    T('se il click non arriva la pagina si aggiorna lo stesso', !(await dopo(900)));
    // dove il gioco risponde già al dito che scende il click non arriva: aspettarlo terrebbe ferma la pagina per mezzo secondo
    for (const caso of ['spento', 'sparito', 'trascinato'])
      T(`tasto ${caso}: la pagina si aggiorna subito`, !(await dopo(300, caso)));
    await chiudi([A, B]);
  }
  if (parti.includes('partita')) {
    const A = await telefono('', NOMI[0]);
    await A.waitForSelector('.qrtel svg');
    T('chi comincia vede subito il codice da far inquadrare', true);
    await A.screenshot({ path: OUT + 'st_qr.png', fullPage: true });
    T(
      'il collegamento porta alla serata senza TV',
      /t\.html\?solo.*#[A-Z0-9]{8}$/.test(await A.evaluate(() => Invito.indirizzo())),
    );
    const cod = await A.evaluate(() => codice),
      F = [A, await telefono(cod, NOMI[1], { vp: { width: 320, height: 568 }, luce: true })];
    for (const n of [2, 3]) F.push(await telefono(cod, NOMI[n]));
    await fino(() => S(A, () => here().length === 4));
    T('entrano in quattro, comanda chi ha cominciato', await S(A, () => S.guide.join() === S.people[0].id));
    T('nessuno legge di guardare la TV', !/guarda la tv/i.test((await Promise.all(F.map(testo))).join()));
    await A.screenshot({ path: OUT + 'st_home.png', fullPage: true });
    await F[1].screenshot({ path: OUT + 'st_home2.png', fullPage: true });
    // tutto dal telefono: si sceglie il gioco, si avvia, si risponde, si va avanti
    await A.locator('.giochi .k', { hasText: 'Trivia' })
      .count()
      .then(async n => {
        if (!n) await cmd(A, /quiz/i);
      });
    await A.locator('.giochi .k', { hasText: 'Trivia' }).first().click();
    await cmd(A, 'Avvia partita');
    T('la partita comincia dal telefono', await fino(() => S(A, () => S.R?.s === 'dom')));
    let giri = 0,
      foto = 0;
    for (const t = Date.now(); Date.now() - t < 240000; await att(300)) {
      const s = await S(A, () => S.R?.s);
      if (s === 'fine') break;
      if (s === 'dom') {
        await Promise.all(
          F.map((f, i) =>
            f
              .evaluate(i => {
                const b = [...document.querySelectorAll('.q4 button:not([disabled])')];
                if (b.length) b[(i + Math.floor(Math.random() * 2)) % b.length].click();
              }, i)
              .catch(() => {}),
          ),
        );
        giri++;
        await fino(() => S(A, () => S.R.s !== 'dom'), 4000);
      } else if (s === 'ris' || s === 'gradu') {
        await att(700);
        if (foto < 3 && (s === 'gradu' || !foto)) {
          foto++;
          await A.screenshot({ path: `${OUT}st_${s}.png`, fullPage: true });
          await F[1].screenshot({ path: `${OUT}st_${s}2.png`, fullPage: true });
        }
        await cmd(A, 'Avanti').catch(() => {});
      }
    }
    T('si arriva alla fine, solo coi telefoni', await S(A, () => S.R.s === 'fine'));
    const cl = await fino(() => F[2].evaluate(() => [...document.querySelectorAll('.tb li')].length === 4));
    T('ognuno vede la classifica finale', cl);
    await F[2].screenshot({ path: OUT + 'st_fine.png', fullPage: true });
    await A.screenshot({ path: OUT + 'st_fine_a.png', fullPage: true });
    T('i punti in classifica ci sono', await S(A, () => S.people.some(p => p.pts > 0)));
    T('una partita sola', (await tiene(F)).length === 1);
    await chiudi(F);
  }

  if (parti.includes('ricarica')) {
    const F = await apre(4),
      [A] = F;
    await trivia(A);
    T('due telefoni hanno la copia intera', await coperti(A));
    const q = await S(A, () => [S.R.q, S.R.L.join(), left()]);
    await att(1500);
    await A.reload();
    await fino(() => casa(A) && S(A, () => !!S.R));
    const r = await S(A, () => [S.R.q, S.R.L.join(), left()]);
    T('ricaricata la pagina di chi tiene la partita, si riparte da lì', r[0] === q[0] && r[1] === q[1], `${q} ${r}`);
    T('e il tempo è quello di prima', r[2] <= q[2] && r[2] >= q[2] - 4, `${q[2]} ${r[2]}`);
    T('tutti sulla stessa domanda', await insieme(F));
    T('le copie si rifanno', await coperti(A));
    T('una partita sola', (await tiene(F)).length === 1);
    await chiudi(F);
  }

  if (parti.includes('chiuso')) {
    const F = await apre(4),
      [A, B, C, D] = F;
    await trivia(A);
    await coperti(A);
    await B.locator('.q4 button').first().click();
    await fino(() => S(A, () => S.R.fila.length === 1));
    await coperti(A);
    const q = await S(A, () => [S.R.q, S.R.L.join(), left(), JSON.stringify(S.R.v), S.net.pub]),
      t0 = Date.now(),
      sentita = await Promise.all([B, C, D].map(f => f.evaluate(() => (Date.now() - visto) / 1000))); // da quanto, a ognuno
    await A.context().close();
    const resto = [B, C, D];
    const X = await fino(async () => (await tiene(resto)).length && (await tiene(resto))[0], 45000);
    T('chi tiene la partita chiude tutto: la prende un altro telefono', X, '');
    if (X) {
      await fino(() => S(X, () => !!S.R));
      const r = await S(X, () => [S.R.q, S.R.L.join(), left(), JSON.stringify(S.R.v), S.net.pub]);
      console.log(
        `    dopo ${Math.round((Date.now() - t0) / 1000)} s; il tempo era ${q[2]}, riparte da ${r[2]}; l’ultimo messaggio era di ${sentita[resto.indexOf(X)].toFixed(1)} s prima`,
      );
      T('stessa domanda, stesse risposte', r[0] === q[0] && r[1] === q[1] && r[3] === q[3], `${q} ${r}`);
      // si riparte dall'ultimo messaggio arrivato: se gli ultimi si sono persi, quei secondi tornano a chi gioca
      const dopo = r[2] - q[2];
      T('il tempo non è scaduto intanto', dopo >= -7 && dopo <= 1 + sentita[resto.indexOf(X)], `${q[2]} ${r[2]}`);
      T('gli altri seguono il telefono nuovo', await insieme(resto));
      await att(12000);
      T('una partita sola', (await tiene(resto)).length === 1);
      T('e si rifanno le copie', await coperti(X));
      // anche il secondo se ne va: restano in due, e uno solo non può avere copia e chiave
      const T2 = resto.filter(f => f !== X);
      await X.screenshot({ path: OUT + 'st_passata.png' });
      T('comanda uno di quelli rimasti', await fino(() => S(X, () => accesoT(P(Comando.admin()))), 30000));
      await X.context().close();
      const Y = await fino(async () => (await tiene(T2))[0], 45000);
      T('se ne va anche il secondo: tocca al terzo', Y);
      if (Y) T('sempre la stessa partita', (await fino(() => S(Y, () => S.R.L.join()))) === q[1]);
      await insieme(T2);
      // restano in due: uno solo avrebbe la copia e la chiave insieme
      T('in due non ci sono più copie', await fino(() => S(Y, () => !Casa.vice.length)));
      await chiudi(T2);
    }
  }

  // chi prende la partita si spegne subito, prima di avere dato le copie sue: si riparte da quella di prima
  if (parti.includes('doppio')) {
    const F = await apre(5),
      [A, ...R] = F;
    await trivia(A);
    await coperti(A);
    const q = await S(A, () => S.R.L.join());
    await A.context().close();
    const X = await fino(async () => (await tiene(R))[0], 45000);
    // via appena gli altri lo seguono: le sue copie non le ha ancora nessuno
    const resto = R.filter(f => f !== X);
    await fino(() => Promise.all(resto.map(f => f.evaluate(() => Vice.e > 20))).then(l => l.every(Boolean)), 10000, 30);
    const nude = (await Promise.all(resto.map(f => f.evaluate(() => Vice.r && Vice.intera)))).every(x => !x);
    await X.context().close();
    const Y = await fino(async () => (await tiene(resto))[0], 45000);
    T('si spegne subito anche il secondo: la partita va avanti lo stesso', Y, nude ? '(senza copie nuove)' : '');
    if (!nude) console.log('    le copie nuove c’erano già: il caso non è questo');
    if (Y) {
      T('è la stessa partita', (await fino(() => S(Y, () => S.R?.L.join()))) === q);
      T('la seguono tutti', await insieme(resto));
      T('le copie si rifanno', await coperti(Y));
      T(
        'e quelle di prima si buttano',
        await fino(() => Promise.all(resto.map(f => f.evaluate(() => !Vice.scorta))).then(l => l.every(Boolean)), 30000),
      );
      T('una partita sola', (await tiene(resto)).length === 1);
    }
    await chiudi(resto);
  }

  // lo schermo si spegne: la pagina si ferma di colpo, e dopo riparte
  if (parti.includes('dorme')) {
    const F = await apre(4),
      [A, B, C, D] = F,
      cdp = await A.context().newCDPSession(A),
      ferma = v => cdp.send(v ? 'Debugger.pause' : 'Debugger.resume'); // si ferma tutto, come fa l'iPhone
    await cdp.send('Debugger.enable');
    await trivia(A);
    await coperti(A);
    const l0 = await S(A, () => left());
    await ferma(1);
    await att(5000);
    await ferma(0);
    await fino(() => S(A, () => Date.now() - Casa.batte < 1500));
    const l1 = await S(A, () => left());
    T(
      'cinque secondi a schermo spento: la partita resta lì e il tempo non è passato',
      l1 >= l0 - 3 && (await tiene(F)).length === 1,
      `${l0} ${l1}`,
    );
    await insieme(F);
    await coperti(A);
    await ferma(1);
    const resto = [B, C, D],
      X = await fino(async () => (await tiene(resto))[0], 45000);
    T('se resta spento la prende un altro', X);
    await insieme(resto);
    await ferma(0);
    T('quando si riaccende è un telefono come gli altri', await fino(async () => !casa(A), 20000));
    T('con la stessa partita davanti', await insieme(F));
    T('una partita sola', (await tiene(F)).length === 1);
    T('e il codice non è più segnato qui', await A.evaluate(() => !Casa.tiene() && !localStorage.getItem('giochi-natale-casa')));
    // chiude tutto e riapre il sito: la partita la tiene un altro, ma la serata è sempre la sua
    const io = await A.evaluate(() => D.id);
    await A.goto(`${L.B}index.html${L.Q}`);
    await A.locator('.modo.oro', { hasText: 'Torna alla serata' }).click();
    await A.locator('.btn', { hasText: 'Continua la serata' }).click();
    T('riapre il sito e rientra al suo posto', (await insieme(F)) && (await A.evaluate(() => D.id)) === io);
    T('sempre una partita sola', (await tiene(F)).length === 1);
    await chiudi(F);
  }

  if (parti.includes('rete')) {
    const F = await apre(4),
      [A, B, C, D] = F;
    await trivia(A);
    await coperti(A);
    // un vice perde la rete: non deve credere che sia caduto chi tiene la partita
    const v = await S(A, () => S.phones[Casa.vice[0].t].pid),
      V = F[await S(A, v => S.people.findIndex(p => p.id === v), v)];
    await V.context().setOffline(true);
    await att(22000);
    T('un vice senza rete non si prende la partita', (await tiene(F)).length === 1 && casa(A));
    T('e la sua copia la tiene un altro', await coperti(A));
    await V.context().setOffline(false);
    T('quando torna segue la partita', await insieme(F));
    // cade la rete di chi tiene la partita
    await A.context().setOffline(true);
    const resto = [B, C, D],
      X = await fino(async () => (await tiene(resto))[0], 60000);
    T('senza rete chi tiene la partita viene sostituito', X);
    await A.context().setOffline(false);
    T('e quando gli torna smette', await fino(() => !casa(A), 40000));
    T('tutti insieme', await insieme(F));
    T('una partita sola', (await tiene(F)).length === 1);
    await chiudi(F);
  }

  if (parti.includes('segreti')) {
    const F = await apre(4),
      [A] = F;
    await trivia(A);
    await coperti(A);
    const L4 = await Promise.all(
      F.slice(1).map(f =>
        f.evaluate(() => [
          D.id,
          !!Vice.r && Object.keys(Vice.pezzi).length > 20,
          Object.keys(Vice.ch),
          JSON.stringify(Vice.pezzi).length,
        ]),
      ),
    );
    T(
      'due copie, e nessuno ha la chiave della sua',
      L4.filter(x => x[1]).length === 2 && L4.every(x => !x[2].includes(x[0])),
      JSON.stringify(L4),
    );
    T(
      'la chiave di ogni copia ce l’hanno due telefoni',
      L4.filter(x => x[1]).every(x => L4.filter(y => y[2].includes(x[0])).length === 2),
    );
    // un vice che chiede la chiave mentre chi tiene la partita è vivo non la riceve
    const V = F[1 + L4.findIndex(x => x[1])];
    await V.evaluate(() => {
      Vice.muto = () => 60000;
    });
    await att(12000);
    T('la chiave non si dà finché chi tiene la partita risponde', (await tiene(F)).length === 1 && casa(A));
    await chiudi(F);
  }
  // un telefono che da nascosto continua a girare (Android, computer): dopo un po' tace da solo e la partita passa
  if (parti.includes('nascosto')) {
    const F = await apre(4),
      [A, B, C, D] = F,
      via = async v => {
        for (const f of [A.mainFrame(), casa(A)])
          await f?.evaluate(v => {
            Object.defineProperty(document, 'hidden', { get: () => v, configurable: true });
            document.dispatchEvent(new Event('visibilitychange'));
          }, v);
      };
    await trivia(A);
    await coperti(A);
    await via(true);
    await att(5000);
    T('un attimo in un’altra app: la partita resta lì', (await tiene(F)).length === 1 && casa(A));
    await via(false);
    await att(1000);
    await via(true);
    const X = await fino(async () => (await tiene([B, C, D]))[0], 45000);
    T('se guarda altro a lungo la prende un altro', X);
    await insieme([B, C, D]);
    await via(false);
    T('una partita sola', await fino(async () => (await tiene(F)).length === 1 && !casa(A)));
    T('tutti insieme', await insieme(F));
    await chiudi(F);
  }

  // in due soli nessuno può prendere il posto dell'altro: si aspetta che si riaccenda
  if (parti.includes('due')) {
    const F = await apre(2),
      [A, B] = F,
      cdp = await A.context().newCDPSession(A);
    await trivia(A);
    await cdp.send('Debugger.enable');
    await cdp.send('Debugger.pause');
    await att(50000);
    T('in due: si dice che cosa fare', /riaccendetelo/.test(await testo(B)));
    await B.screenshot({ path: OUT + 'st_due.png' });
    await cdp.send('Debugger.resume');
    T('e quando si riaccende si riparte', await insieme(F));
    await chiudi(F);
  }

  // due persone sul telefono che tiene la partita
  if (parti.includes('profili')) {
    const F = await apre(4),
      [A, B, C, D] = F;
    await trivia(A);
    await A.evaluate(() => Profili.aggiungi());
    await A.waitForSelector('#proftab');
    T('con due persone sullo stesso telefono la partita resta lì', await fino(() => casa(A) && S(A, () => S.R?.g === 'trivia')));
    const nuovo = await fino(() => A.frames().find(f => /[?&]p=1/.test(f.url())));
    await nuovo.waitForSelector('#nome');
    await nuovo.fill('#nome', 'Nonna');
    await nuovo.click('form .btn');
    T('la seconda entra', await fino(() => S(A, () => S.people.length === 5)));
    T(
      'e nessuna copia sta su quel telefono',
      await fino(() =>
        S(
          A,
          () =>
            Casa.miei().length === 2 &&
            Casa.vice.length === 2 &&
            Casa.vice.every(x => !Casa.miei().includes(x.t) && !x.cu.some(t => Casa.miei().includes(t))),
        ),
      ),
    );
    await coperti(A);
    await A.context().setOffline(true);
    T('se cade, la prende un altro', await fino(async () => (await tiene([B, C, D]))[0], 60000));
    await A.context().setOffline(false);
    T('e quando torna smette', await fino(() => !casa(A), 40000));
    await chiudi(F);
  }
  await b.close();
  console.log(ok + ' prove');
  L.err?.length && process.exit(1);
})().catch(e => {
  console.log('!! ERRORE', e);
  process.exit(1);
});
