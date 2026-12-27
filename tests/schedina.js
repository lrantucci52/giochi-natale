// Schedina: quote vere, risultati e copione, giocate dal telefono e a voce, punti, chi beve, giornate, pagina ricaricata a metà partita, misure.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/';
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
// SOLO=misure o SOLO=gioco: una metà alla volta, per lanciarle insieme
const SOLO = process.env.SOLO;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice),
    fino = (f, a, t = 8000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 60 }).then(
        () => true,
        () => false,
      );
  /* LE QUOTE: conti rifatti qui, senza le funzioni del sito */
  const conti = await J(() => {
    const no = [],
      fatt = n => (n < 2 ? 1 : n * fatt(n - 1)),
      poi = (l, k) => (Math.exp(-l) * l ** k) / fatt(k),
      giusto = { 1: (a, b) => a > b, X: (a, b) => a === b, 2: (a, b) => b > a, G: (a, b) => a * b > 0, N: (a, b) => a * b === 0, O: (a, b) => a + b >= 3, U: (a, b) => a + b <= 2, '1X': (a, b) => a >= b, 12: (a, b) => a !== b, X2: (a, b) => b >= a }; // prettier-ignore
    let resa = 0,
      n = 0;
    for (let i = 0; i < 300; i++) {
      const m = schPartita({ t: 'a', c: i % 8 }, { t: 'b', c: (i * 3) % 8 }),
        p = Object.fromEntries(Object.keys(giusto).map(e => [e, 0]));
      let tot = 0;
      for (let a = 0; a < 8; a++)
        for (let c = 0; c < 8; c++) {
          const x = poi(m.l[0], a) * poi(m.l[1], c);
          tot += x;
          for (const e in p) if (giusto[e](a, c)) p[e] += x;
        }
      for (const e in p) {
        const q = tot / p[e];
        if (Math.abs(m.q[e] - q) > 0.006 + q * 0.001) no.push(`${e}: ${m.q[e]} invece di ${q}`);
        resa += (m.q[e] * p[e]) / tot;
        n++;
      }
      if (schSimili(...m.cc) || camPortieri(m).length < 2) no.push('maglie ' + m.cc);
    }
    if (Object.keys(giusto).sort().join() !== [...SCH_GIOCATE].sort().join()) no.push('le giocate non sono quelle');
    // le estrazioni seguono le quote
    const m = schPartita({ t: 'a', c: 0 }, { t: 'b', c: 1 }),
      N = 60000,
      c = {};
    for (let i = 0; i < N; i++) {
      const r = schRisultato(m.l);
      for (const e in giusto) if (giusto[e](...r)) c[e] = (c[e] || 0) + 1;
    }
    return { no, resa: resa / n, scarto: Math.max(...Object.keys(giusto).map(e => Math.abs(c[e] / N - 1 / m.q[e]))) };
  });
  T('le quote sono 1 diviso la probabilità vera', !conti.no.length, conti.no.slice(0, 3).join(' | '));
  T('nessun guadagno per il banco', Math.abs(conti.resa - 1) < 0.002, conti.resa);
  T('i risultati escono quante volte dicono le quote', conti.scarto < 0.009, conti.scarto);
  /* IL COPIONE */
  const copioni = await J(() => {
    const no = [];
    let max = 0,
      dura = 0;
    S.people = [];
    for (const n of ['A', 'B', 'C']) entra(n, false);
    for (let i = 0; i < 1500; i++) {
      const R = { m: Array.from({ length: [4, 6, 8, 10][i % 4] }, () => schPartita({ t: 'a', c: 0 }, { t: 'b', c: 1 })) };
      R.m.forEach(m => (m.ris = schRisultato(m.l)));
      R.via = schCopione(R);
      R.m.forEach((m, k) => {
        const g = [0, 1].map(l => R.via.filter(x => x.k === k && x.e === 'gol' && x.l === l).length);
        if (g.join() !== m.ris.join()) no.push(`${g} invece di ${m.ris}`);
      });
      if (R.via.some((x, j) => j && x.t < R.via[j - 1].t)) no.push('fuori ordine');
      if (R.via.some(x => x.t < 1 || x.t > 94 || (x.f && x.e !== 'gol'))) no.push('minuto o azione');
      const mostrate = R.via.filter(x => !x.f);
      // la partita inquadrata è quella della prossima azione: lì nessun gol soltanto raccontato
      R.via.forEach((y, j) => {
        const poi = R.via.slice(j).find(x => !x.f);
        if (y.f && (!poi || poi.k === y.k || poi.t <= y.t)) no.push('un gol non visto nella partita inquadrata');
      });
      max = Math.max(max, mostrate.length);
      dura = Math.max(
        dura,
        94 / (schTante(R) ? MINUTI_TANTE : MINUTI) + mostrate.reduce((a, x) => a + DURA[x.e] + SALE + 1.1 + (x.r ? FALLO : 0), 0),
      );
      for (const x of mostrate.slice(0, 3)) {
        const A = camAzione(x);
        let prima = null;
        for (let u = A.da; u < 6; u += 0.1) {
          const g = camGente(A, x, u, u),
            q = camPalla(A, u);
          // l'azione sale: la palla non salta mai da un punto all'altro (sul rigore sì, dietro allo stacco)
          if (prima && !(x.r && Math.abs(u - STACCO) < 0.12) && Math.hypot(q[0] - prima[0], q[2] - prima[2]) > 2.6)
            no.push(`la palla salta ${x.e} a ${u.toFixed(1)}`);
          prima = q;
          if (g.some(o => !Number.isFinite(o.x + o.z + o.salto + o.tuffo)) || q.some(v => !Number.isFinite(v)))
            no.push('posizioni');
          if (Math.abs(q[2]) > CAMPO_W || q[1] < 0) no.push(`palla fuori dal tavolo ${x.e} ${q.map(v => v.toFixed(1))}`);
        }
        if (camPalla(A, A.da)[0] > 2) no.push('non parte da centrocampo');
        const fine = camPalla(A, TIRO + 0.3);
        if ((x.e === 'gol' || x.e === 'var') !== (fine[0] > CAMPO_L && Math.abs(fine[2]) < PORTA_W && fine[1] < PORTA_H))
          no.push(`${x.e}: la palla finisce in ${fine.map(v => v.toFixed(1))}`);
      }
    }
    S.people = [];
    return { no: [...new Set(no)], max, dura };
  });
  T(
    'i gol del copione fanno il risultato estratto, e si vedono in porta',
    !copioni.no.length,
    copioni.no.slice(0, 5).join(' | '),
  );
  T('una giornata dura al massimo un minuto e mezzo', copioni.dura < 90, copioni.dura);
  console.log(`   al massimo ${copioni.max} azioni, ${Math.round(copioni.dura)} secondi`);

  if (SOLO !== 'misure') {
    /* GIORNATE INTERE: ogni azione si vede, una alla volta, e schede e tabellone dicono sempre lo stesso punteggio */
    const intere = await J(() => {
      const no = [],
        vero = Campo.muovi;
      let dura = 0;
      Campo.muovi = () => {};
      for (const n of ['A', 'B', 'C', 'D']) entra(n, false);
      for (let i = 0; i < 40; i++) {
        S.sch = { n: 1, p: [4, 6, 8, 10][i % 4], b: 'perde' };
        start('schedina');
        for (const p of chiVota(S.R.b)) S.R.b.v[p] = G.schedina.finta(S.R);
        chiudiVoto();
        render({});
        if (new Set(S.R.m.flatMap(m => [m.c, m.o])).size !== S.R.m.length * 2) no.push('una squadra gioca due volte');
        if (Campo.s) Campo.s.disegna = () => {}; // qui si controllano i conti, non i pixel
        const R = S.R,
          viste = new Set();
        let t = 0,
          e = -1,
          quale = null, // la partita sul tabellone e il suo punteggio un attimo fa
          era = '';
        const passo = i % 5 === 4 ? 0.5 : 0.05; // anche una TV lentissima
        for (; R.s === 'gioca' && t < 200; t += passo) {
          const u = Campo.u;
          Campo.avanti(R, passo);
          if (u == null && Campo.u != null) viste.add(Campo.x);
          if (R.s !== 'gioca') break;
          Campo.disegna(R, passo);
          // il tabellone cambia solo mentre si vede il gol
          const adesso = schPunteggio(R, Campo.x.k).join('-');
          if (Campo.x.k === quale && adesso !== era && !(Campo.u >= TIRO && Campo.x.e === 'gol'))
            no.push('gol non visto sul tabellone');
          [quale, era] = [Campo.x.k, adesso];
          if (R.e !== e) {
            if (R.e > e + 1 && e >= 0 && R.via.slice(e, R.e - 1).some(x => !x.f)) no.push(`saltate da ${e} a ${R.e}`);
            e = R.e;
            R.m.forEach((m, k) => {
              const c = app.querySelector(`.schpart[data-k="${k}"] .ris`).textContent;
              if (c !== schPunteggio(R, k).join('-')) no.push(`scheda ${c}, vero ${schPunteggio(R, k)}`);
            });
          }
          const ris = Campo.tab.querySelector('.ris, .cifre').textContent;
          if (Campo.u != null && ris !== schPunteggio(R, Campo.x.k).join('-')) no.push('tabellone indietro');
        }
        if (R.s !== 'esito') no.push('mai finita');
        const tutte = R.via.filter(x => !x.f);
        if (tutte.some(x => !viste.has(x))) no.push(`viste ${viste.size} azioni su ${tutte.length}`);
        if (passo < 0.1) dura = Math.max(dura, t);
      }
      Campo.muovi = vero;
      Campo.box = null;
      S.people = [];
      S.R = null;
      S.view = 'entra';
      render({});
      return { no: [...new Set(no)], dura };
    });
    T('giornate intere: nessuna azione saltata, punteggi uguali ovunque', !intere.no.length, intere.no.slice(0, 5).join(' | '));
    T('e in tempo vero non passano il minuto e mezzo', intere.dura < 90, intere.dura);
    console.log(`   la più lunga: ${Math.round(intere.dura)} secondi`);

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
      S.sch = { n: 3, p: 4, b: 'perde' };
      apri('schedina');
      render({});
    });
    T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
    await p.click('[data-a=avvia]');
    await F[0].waitForSelector('.segnisch');
    await L.att(1700);
    T(
      'una partita è il derby di due di voi',
      await J(() => S.people.filter(x => (S.R.m.at(-1).c + S.R.m.at(-1).o).includes(x.name)).length === 2),
    );
    await F[1].screenshot({ path: OUT + 'schedina_tel_stretto.png', fullPage: true });
    T('nel telefono stretto niente esce dai bordi', await F[1].evaluate(() => document.documentElement.scrollWidth <= 320));
    const gioca = async (f, L2) => {
      for (const [k, i] of L2) await f.locator('.partsch').nth(k).locator('button').nth(i).click();
    };
    T('senza partite non si può giocare', await F[0].locator('.fondosch .btn').isDisabled());
    await gioca(F[0], [
      [0, 0],
      [1, 1],
    ]);
    const quota = await J(() =>
      (S.R.m[0].q[1] * S.R.m[1].q.X).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    );
    T('la quota sul telefono è il prodotto', (await F[0].innerText('.fondosch')).includes(quota), quota);
    await F[0].click('.fondosch .btn');
    T('la schedina arriva alla TV', await fino(() => S.R.b?.v[S.people[0].id]?.join() === '1,X,,'));
    T(
      'sulla TV non si vede che cosa ha giocato',
      await J(
        () =>
          !document.querySelector('.tifosi') &&
          !/Ada/.test(app.querySelector('.schparts').innerText.replace(/(Real|Atletico|Dinamo|Sporting|Virtus|Olimpia) Ada/, '')),
      ),
    );
    await F[0].screenshot({ path: OUT + 'schedina_tel.png' });
    await gioca(F[0], [[1, 1]]);
    await F[0].click('.fondosch .btn');
    T('si può cambiare finché non si comincia', await fino(() => S.R.b?.v[S.people[0].id]?.join() === '1,,,'));
    // giocate inventate da un telefono furbo
    T(
      'le schedine storte non passano',
      await J(() => {
        const i = S.people[1].id;
        return [null, 7, '1', [], ['1'], ['', '', '', ''], ['1', 'Z', '', ''], [['1'], '', '', ''], ['1', '', '', '', '']].every(
          v => !votato(i, v) && !(i in S.R.b.v),
        );
      }),
    );
    T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('.schedina .big')));
    await p.locator('[data-a=schP]').nth(0).click();
    await p
      .locator('[data-a=schP]')
      .nth(10 + 2)
      .click();
    await p.screenshot({ path: OUT + 'schedina_punta.png' });
    await p.click('[data-a=schOk]');
    T('poi da solo a Dora', await fino(() => /Dora/.test(document.querySelector('.schedina .big').innerText)));
    await p.locator('[data-a=schP]').nth(8).click(); // Over 2,5
    await p.click('[data-a=schOk]');
    T('ora si aspetta solo Bea', await fino(() => /Manca Bea/.test(document.querySelector('.schedina .big').innerText)));
    await gioca(F[1], [
      [0, 2],
      [2, 3],
    ]);
    await F[1].click('.fondosch .btn');
    T('hanno giocato tutti: si parte da soli', await fino(() => S.R.s === 'gioca'));
    /* LA PARTITA: risultati scelti qui, per controllare i conti */
    await J(() => {
      const R = S.R,
        gol = (t, k, l) => ({ t, k, l, e: 'gol', r: 0, p: S.people[0].id, z: t * 7 + 1 });
      // la prima finisce 2-1, la seconda 0-0, le altre 1-0 e 0-0
      R.m.forEach((m, k) => (m.ris = [[2, 1], [0, 0], [1, 0], [0, 0]][k])); // prettier-ignore
      R.via = [{ ...gol(5, 0, 0), f: 1 }, gol(20, 0, 1), { ...gol(50, 1, 0), e: 'var' }, gol(60, 2, 0), gol(88, 0, 0)];
      R.e = 0;
      Campo.per = null;
      render({});
    });
    const avanti = s =>
      J(s => {
        for (let i = 0; i < s * 20 && S.R.s === 'gioca'; i++) Campo.avanti(S.R, 0.05);
        return [S.R.e, S.R.s];
      }, s);
    T('si parte dallo 0-0', (await p.innerText('.schdx .ris')).replace(/\s/g, '') === '0-0');
    await J(() => (Campo.muovi = () => {}));
    const punteggio = async k => (await p.locator('.schdx .ris').nth(k).innerText()).replace(/\s/g, '');
    while ((await avanti(0.1))[0] < 1);
    T(
      'gol da un altro campo',
      (await punteggio(0)) === '1-0' && /Gol anche/.test(await p.innerText('#cronaca')),
      await p.innerText('#cronaca'),
    );
    T('Ada per ora vince, e lo legge', await F[0].waitForSelector('text=Per ora vinci', { timeout: 6000 }).then(() => true, () => false)); // prettier-ignore
    T('la TV dice chi vincerebbe adesso', /Ada/.test(await p.innerText('.schcassa')), await p.innerText('.schcassa'));
    while ((await avanti(0.1))[0] < 2);
    T('uno pari', (await punteggio(0)) === '1-1');
    T('Ada non vince più', await F[0].waitForSelector('text=/0 su 1/', { timeout: 6000 }).then(() => true, () => false)); // prettier-ignore
    await p.screenshot({ path: OUT + 'schedina_gol.png' });
    await F[1].screenshot({ path: OUT + 'schedina_tel_gioca.png' });
    // si ricarica la pagina a metà
    await p.reload();
    T(
      'pagina ricaricata: si riprende da lì',
      await fino(
        () => S.R?.s === 'gioca' && S.R.e >= 2 && document.querySelector('.schdx .ris')?.textContent === '1-1',
        0,
        15000,
      ),
    );
    await J(() => (Campo.muovi = () => {}));
    while ((await avanti(0.1))[0] < 3);
    T('il gol annullato dal VAR non conta', (await punteggio(1)) === '0-0');
    // una persona va via a metà: la partita continua
    await J(() => {
      ACT.off(S.people[3].id);
      fixup();
      render({});
    });
    T('chi esce non ferma la partita', await J(() => S.R.g === 'schedina' && S.R.s === 'gioca'));
    await J(() => ACT.off(S.people[3].id));
    while ((await avanti(0.5))[1] === 'gioca');
    await L.att(300);
    const fine = await J(() => ({
      pt: S.people.map(x => S.R.pt[x.id]),
      q: S.R.m.map(m => m.q),
      t: document.querySelector('.schsx').innerText.replace(/\s+/g, ' '),
    }));
    // Ada: 1 sulla prima (2-1) giusta. Bea: 2 sulla prima, sbagliata. Ciro: 1 sulla prima e 2 sulla seconda, sbagliata. Dora: Over sulla prima, giusta
    T(
      'i punti sono 10 per la quota, solo a chi ha azzeccato tutto',
      fine.pt.join() === [Math.round(fine.q[0][1] * 10), 0, 0, Math.round(fine.q[0].O * 10)].join(),
      fine.pt.join(),
    );
    T('bevono gli altri', /(Bea e Ciro|Ciro e Bea) bevono un sorso/.test(fine.t), fine.t);
    T('chi ha vinto lo legge sul telefono', await F[0].waitForSelector('text=Hai vinto!', { timeout: 6000 }).then(() => true, () => false)); // prettier-ignore
    T('chi ha perso anche', await F[1].waitForSelector('text=Schedina persa', { timeout: 6000 }).then(() => true, () => false)); // prettier-ignore
    await F[0].screenshot({ path: OUT + 'schedina_tel_vinta.png' });
    await F[1].screenshot({ path: OUT + 'schedina_tel_persa.png' });
    await p.screenshot({ path: OUT + 'schedina_esito.png' });
    T('la classifica della serata non si muove ancora', await J(() => S.people.every(x => !x.pts)));
    await p.click('[data-a=schA]');
    T(
      'seconda giornata, partite nuove',
      await J(() => S.R.q === 1 && S.R.s === 'punta' && S.R.b && Object.values(S.R.pt).some(Boolean)),
    );
    T('sul telefono la schedina nuova è vuota', await F[0].waitForSelector('text=Giornata 2 di 3', { timeout: 6000 }).then(async () => !(await F[0].locator('.segnisch [aria-pressed=true]').count()))); // prettier-ignore
    /* DIECI PARTITE: sul telefono le altre giocate si aprono con +7, a voce si toccano cinque per volta */
    await J(() => {
      window.__prima = [S.R, S.sch];
      S.sch = { n: 1, p: 10, b: 'no' };
      start('schedina');
      render({});
    });
    await F[1].waitForFunction(() => document.querySelectorAll('.partsch').length === 10);
    await L.att(600);
    T('dieci partite, venti squadre diverse', await J(() => new Set(S.R.m.flatMap(m => [m.c, m.o])).size === 20));
    T('nel telefono stretto ci stanno', await F[1].evaluate(() => document.documentElement.scrollWidth <= 320));
    const nona = F[1].locator('.partsch').nth(8);
    T('all’inizio si vedono 1 X 2 e +7', (await nona.locator('button').count()) === 4);
    await nona.locator('.altresch').click();
    await nona.locator('button').nth(9).click(); // Over 2,5
    await F[1].click('.fondosch .btn');
    T('la giocata sulla nona arriva', await fino(() => S.R.b?.v[S.people[1].id]?.join() === ',,,,,,,,O,'));
    T('sulla TV cinque partite per volta', (await p.locator('.schpart').count()) === 5);
    await p.locator('[data-a=schG]').nth(1).click();
    await p.locator('.schpart').nth(4).locator('[data-a=schP]').nth(0).click();
    await p.click('[data-a=schOk]');
    T('a voce si gioca anche la decima', await J(() => S.R.b.v[S.people[2].id]?.join() === ',,,,,,,,,1' && S.R.pag === 0));
    await J(() => {
      [S.R, S.sch] = window.__prima;
      render({});
    });
    /* NESSUNO GIOCA, poi si finisce prima */
    await J(() => {
      chiudiVoto();
      render({});
    });
    T('nessuno ha giocato: si guarda lo stesso', /Nessuno ha giocato/.test(await p.innerText('.schcassa')));
    await J(() => {
      schFinale(S.R);
      render({});
    });
    T('e non beve nessuno', !(await p.locator('.cavfine').count()));
    await J(() => {
      ACT.schX();
      render({});
    });
    const pt = await J(() => S.people.map(x => x.pts).join());
    T('podio: 3, 2 e 1 punto', (await J(() => S.R.s === 'fine')) && ['3,0,0,2', '2,0,0,3', '3,0,0,3'].includes(pt), pt);
  }
  /* LE MISURE: tutto in una schermata */
  if (SOLO !== 'gioco')
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
    ])
      for (const [n, persone, telefoni] of [
        [4, 4],
        [4, 7],
        [4, 8],
        [4, 10],
        [4, 10, 1],
        [6, 10],
        [6, 30, 1],
        [8, 10],
        [8, 30, 1],
        [10, 10],
        [10, 10, 1],
        [10, 30],
        [10, 30, 1],
      ]) {
        await p.setViewportSize({ width: w, height: h });
        const m = await J(
          ([n, persone, telefoni]) => {
            while (S.people.length < persone)
              entra(['Massimiliano', 'Pier Alessandro', 'Persona'][S.people.length % 3] + ' ' + S.people.length, false);
            S.people.forEach(x => (x.tel = telefoni ? 'finto' : null));
            S.sch = { n: 3, p: n, b: 'perde' };
            start('schedina');
            render({});
            const r = [],
              alta = d => {
                const e = document.scrollingElement;
                if (e.scrollHeight > innerHeight + 1) r.push(`${d} alta ${e.scrollHeight}`);
                for (const x of app.querySelectorAll('.schq > *,.sqd2 > *,.schsx > *'))
                  if (x.scrollWidth > x.clientWidth + 2 && getComputedStyle(x).textOverflow !== 'ellipsis')
                    r.push(`${d}: «${x.innerText.slice(0, 30)}» ${x.scrollWidth}>${x.clientWidth}`);
              };
            alta('punta');
            if (telefoni) {
              // più della metà ha giocato: parte il tempo
              S.R.b.corre = 1;
              clock(20);
              render({});
              alta('punta, con il tempo');
              basta(S.R);
              S.R.b.corre = 0;
            }
            // il caso peggiore: quote a due cifre, e ogni casella giocata da tanti
            S.R.m.forEach(m => (m.q[2] = 48.88));

            for (const i of chiVota(S.R.b)) S.R.b.v[i] = S.R.m.map((_, k) => SCH_GIOCATE[(chiVota(S.R.b).indexOf(i) + k) % 10]);
            chiudiVoto();
            render({});
            alta('gioca');
            // la telecronaca più lunga che può capitare sta intera, e non sposta il campo
            const su = $('#schCampo').getBoundingClientRect().top;
            for (const t of [
              'Segna Pier Alessandro 10! Polisportiva Carboidrati in vantaggio',
              'Gol anche per Polisportiva Carboidrati: 2-1 con Sporting Pier Alessandro 10',
              'Fuori di poco, che occasione per Pier Alessandro 10',
            ]) {
              Campo.dici(t);
              const e = $('#cronaca'),
                q = document.createRange();
              q.selectNodeContents(e);
              const [a, c] = [q.getBoundingClientRect(), e.getBoundingClientRect()];
              if (a.top < c.top - 3 || a.bottom > c.bottom + 3 || a.right > c.right + 1) r.push(`telecronaca tagliata: ${t}`);
              if ($('#schCampo').getBoundingClientRect().top !== su) r.push('il campo si sposta');
            }
            window.__foto = { ...S.R.gio };
            schFinale(S.R);
            for (const v of [1, 2, 3, 0]) {
              // uno, due, tre vincitori o nessuno: i nomi lunghi non devono spingere fuori il pulsante
              Object.keys(S.R.gio).forEach(
                (i, n) => (S.R.gio[i] = S.R.m.map((m, k) => (k ? '' : ['1', 'X', '2'].find(e => schIn(S.R, 0, e) === n < v)))),
              );
              render({});
              alta(`esito con ${v}`);
            }
            return [...new Set(r)];
          },
          [n, persone, telefoni],
        );
        T(
          `${w}×${h}, ${n} partite, ${persone} persone${telefoni ? ' con il telefono' : ''}: tutto in vista`,
          !m.length,
          m.slice(0, 4).join(' | '),
        );
        if (persone > 9) {
          await J(() => {
            S.R.gio = __foto;
            S.R.s = 'gioca';
            render({});
          });
          await L.att(700);
          await p.screenshot({ path: `${OUT}schedina_gioca_${w}_${n}_${persone}.png` });
          await J(() => {
            start('schedina');
            render({});
          });
          await L.att(500);
          await p.screenshot({ path: `${OUT}schedina_punta_${w}_${n}_${persone}.png` });
        }
      }
  console.log(`schedina: ${ok} giuste, errori ${L.err.length}`);
  L.err.forEach(e => console.log('!!', e));
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
