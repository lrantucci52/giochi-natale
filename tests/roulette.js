// Roulette: ogni puntata su ogni numero contro conti rifatti a parte, lo zero e la prigione, dove si ferma la pallina, l'alcolica,
// puntate dal telefono e a voce, pagina ricaricata, chi va via, misure. SOLO=conti, telefoni o misure: un pezzo alla volta.
const L = require('./lib'),
  OUT = (process.env.OUT || __dirname + '/out') + '/',
  { SOLO } = process.env;
let ok = 0;
const T = (n, v, x = '') => (v ? ok++ : L.err.push(n), console.log(v ? ' ok' : ' NO', n, v ? '' : x));
const fa = x => !SOLO || SOLO === x;
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false }),
    J = (f, a) => p.evaluate(f, a),
    fino = (f, a, t = 9000) =>
      p.waitForFunction(f, a, { timeout: t, polling: 50 }).then(
        () => true,
        () => false,
      );
  /* I CONTI, rifatti qui senza le funzioni del sito: i numeri coperti si ricavano dal nome della puntata */
  if (fa('conti')) {
    const sito = await J(() => ({ P: Roulette.POSTI, ruota: Roulette.RUOTA, S: Roulette.SETTORI, v0: Roulette.vicini(0), v26: Roulette.vicini(26) })); // prettier-ignore
    const tutti = Array.from({ length: 36 }, (_, i) => i + 1),
      ROSSI = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]),
      tra = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => +a + i),
      copre = d => {
        const n = (d.match(/\d+/g) || []).map(Number);
        if (d === 'Zero') return [0];
        if (/^Numero|^Coppia|^Carré \d|^Terzina 0/.test(d)) return n;
        if (/ da /.test(d) || /^Da/.test(d)) return tra(n[0], n[1]);
        if (/^Colonna/.test(d)) return tutti.filter(x => x % 3 === n[0] % 3);
        return tutti.filter({ Rosso: x => ROSSI.has(x), Nero: x => !ROSSI.has(x), Pari: x => !(x % 2), Dispari: x => x % 2 }[d]);
      },
      PAGA = { 1: 35, 2: 17, 3: 11, 4: 8, 6: 5, 12: 2, 18: 1 };
    const no = sito.P.filter(x => copre(x.d).join() !== [...x.n].sort((a, b) => a - b).join() || PAGA[x.n.length] !== x.p);
    T('157 puntate: numeri coperti e quote giuste', sito.P.length === 157 && !no.length, no.map(x => x.d).join());
    T(
      'nessuna puntata doppia',
      new Set(sito.P.map(x => x.d)).size === 157 && new Set(sito.P.map(x => [x.x, x.y].join())).size === 157,
    );
    // coppie e gruppi sono davvero vicini sul tavolo: la griglia rifatta qui
    const dove = n => [Math.ceil(n / 3), (n - 1) % 3],
      vicini = (a, z) => Math.abs(dove(a)[0] - dove(z)[0]) + Math.abs(dove(a)[1] - dove(z)[1]) === 1;
    let coppie = 3; // lo zero con 1, 2 e 3
    for (const a of tutti) for (const z of tutti) if (a < z && vicini(a, z)) coppie++;
    T('le coppie sono tutte e sole quelle vicine', sito.P.filter(x => x.t === 'coppia').length === coppie && sito.P.every(x => x.t !== 'coppia' || !x.n[0] || vicini(...x.n))); // prettier-ignore
    T('la ruota è quella francese', sito.ruota.join() === '0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26'); // prettier-ignore
    T(
      'sulla ruota rosso e nero si alternano',
      sito.ruota.slice(1).every((n, i, r) => !i || ROSSI.has(n) !== ROSSI.has(r[i - 1])),
    );
    T('i vicini di 0 e di 26', sito.v0.join() === '3,26,0,32,15' && sito.v26.join() === '35,3,26,0,32');
    const pezzo = (da, quanti) => tutti.slice(0, quanti).map((_, i) => sito.ruota[(sito.ruota.indexOf(da) + i) % 37]).sort((a, b) => a - b).join(), // prettier-ignore
      coperti = k => [...new Set(sito.S[k][1].flatMap(x => x[0]))].sort((a, b) => a - b).join(),
      fiches = k => sito.S[k][1].reduce((a, x) => a + x[1], 0);
    T('vicini dello zero: 17 numeri dal 22 al 25, 9 fiches', coperti(0) === pezzo(22, 17) && fiches(0) === 9, coperti(0));
    T('serie 5/8: 12 numeri dal 27 al 33, 6 fiches', coperti(1) === pezzo(27, 12) && fiches(1) === 6);
    T('orfanelli: gli altri 8, 5 fiches', coperti(2) === '1,6,9,14,17,20,31,34' && fiches(2) === 5);
    T('gioco zero: 7 numeri dal 12 al 15, 4 fiches', coperti(3) === pezzo(12, 7) && fiches(3) === 4);
    T('ogni pezzo sta su posti veri', await J(() => Roulette.SETTORI.every(x => x[1].every(y => Roulette.dove(y[0]) >= 0))));
    // tutte le puntate su tutti i numeri, con le tre regole dello zero
    await J(() => ['Ada', 'Bea'].forEach(n => entra(n, true)));
    const attese = ['meta', 'prig', 'perse'].map(z => sito.P.map(x => tra(0, 36).map(f => (copre(x.d).includes(f) ? 30 * PAGA[x.n.length] : !f && x.n.length === 18 && z === 'meta' ? -15 : -30)))); // prettier-ignore
    const conti = await J(attese => {
      const no = [],
        [a] = S.people;
      ['meta', 'prig', 'perse'].forEach((z, q) => {
        S.ro = { m: 'punti', n: 10, z, b: 'no' };
        Roulette.POSTI.forEach((x, k) => {
          for (let f = 0; f < 37; f++) {
            const R = {
              g: 'roulette',
              f,
              pt: { [a.id]: 1000 },
              gio: { [a.id]: [[k, 30]] },
              vin: {},
              lib: {},
              prig: {},
              secchi: [],
            };
            roConti(R);
            if (R.pt[a.id] - 1000 !== attese[q][k][f]) no.push(`${z} ${x.d} su ${f}: ${R.pt[a.id] - 1000}`);
            const dentro = Roulette.somma(R.prig[a.id] || []);
            if (dentro !== (z === 'prig' && !f && x.t === 'semplice' ? 30 : 0))
              no.push(`${z} ${x.d} su ${f}: in prigione ${dentro}`);
          }
        });
      });
      return no;
    }, attese);
    T('17.427 risultati: vincite, zero e prigione giusti', !conti.length, conti.slice(0, 5).join(' | '));
    // la prigione, giro dopo giro: 100 sul rosso
    const prig = await J(() => {
      const r = [],
        [a] = S.people,
        rosso = Roulette.POSTI.findIndex(x => x.d === 'Rosso');
      S.ro = { m: 'punti', n: 10, z: 'prig', b: 'no' };
      for (const F of [
        [0, 3],
        [0, 4],
        [0, 0, 3],
        [0, 0, 2],
      ]) {
        const R = { g: 'roulette', pt: { [a.id]: 200 }, prig: {}, gio: { [a.id]: [[rosso, 100]] } };
        for (const f of F) {
          Object.assign(R, { f, vin: {}, lib: {}, secchi: [] });
          roConti(R);
          R.gio = {};
        }
        r.push(R.pt[a.id]);
      }
      // tutto in prigione: non riparte da 50, e a fine partita ne torna metà
      const R = { g: 'roulette', s: 'esito', f: 0, pt: { [a.id]: 200 }, prig: {}, gio: { [a.id]: [[rosso, 200]] }, vin: {}, lib: {}, secchi: [] }; // prettier-ignore
      roConti(R);
      r.push(R.pt[a.id], R.secchi.length);
      return r.join();
    });
    T('prigione: ripresa, persa, ripresa, persa, e niente fiches regalate', prig === '200,100,200,100,0,0', prig);
    // dove si ferma: il numero uscito è in alto e la pallina è nella sua casella, dritta in mezzo
    const ferma = await J(() => {
      const no = [];
      for (let f = 0; f < 37; f++)
        for (const da of [0, 123.4, 300]) {
          const k = Roulette.RUOTA.indexOf(f),
            a = Cilindro.fermo(f) + 720,
            [g, r] = Cilindro.palla(k, 1800, RO_DUR),
            su = (((Cilindro.ruota(da, a, RO_DUR) + g) % 360) + 360) % 360;
          if (Math.min(su, 360 - su) > 0.001 || r !== Roulette.R.ferma) no.push([f, su]);
          // niente salti: tra un fotogramma e l'altro la pallina si sposta di poco
          let prima = null;
          for (let t = 0; t <= RO_DUR; t += 10) {
            const [x, y] = Cilindro.palla(k, 1800, t);
            if (prima && (Math.abs(x - prima[0]) > 10 || Math.abs(y - prima[1]) > 0.03)) no.push(`salta a ${t}`);
            prima = [x, y];
          }
        }
      return no.slice(0, 4);
    });
    T('la pallina si ferma sul numero uscito, senza salti', !ferma.length, JSON.stringify(ferma));
    T('i 37 numeri escono tutti uguale', await J(() => {
      const c = Array(37).fill(0);
      for (let i = 0; i < 370000; i++) {
        const R = { s: 'via' };
        roLancia(R);
        c[R.f]++;
      }
      return c.every(x => Math.abs(x / 10000 - 1) < 0.06);
    })); // prettier-ignore
    // l'alcolica: i numeri divisi alla pari
    const divisi = await J(() => {
      const no = [];
      for (let n = 2; n <= 36; n++) {
        S.people = [];
        for (let i = 0; i < n; i++) entra('P' + i, i % 2 === 0);
        const R = { pt: {} };
        roNumeri(R);
        const q = S.people.map(x => roSuoi(R, x.id)),
          rossi = q.map(x => x.filter(roRosso).length);
        if (Object.keys(R.num).length !== 36) no.push(`${n}: numeri di nessuno`);
        if (new Set(q.map(x => x.length)).size > 1) no.push(`${n}: non alla pari`);
        if (Math.max(...rossi) - Math.min(...rossi) > 1) no.push(`${n}: rossi ${rossi}`);
        if (Object.values(R.num).some(x => x.length > 2 || new Set(x).size < x.length)) no.push(`${n}: troppi su un numero`);
      }
      return no;
    });
    T('alcolica: da 2 a 36 persone, stessi numeri a testa', !divisi.length, divisi.slice(0, 4).join(' | '));
    // tante partite finte
    const lunghe = await J(() => {
      const no = [],
        f = Cilindro.monta,
        c = window.festa,
        visti = {};
      Cilindro.monta = () => {};
      S.sound = false;
      S.people = [];
      for (let i = 0; i < 7; i++) entra('G' + i, i % 2 === 0);
      for (let i = 0; i < 150; i++) {
        S.ro = { m: i % 3 ? 'punti' : 'alc', n: 10, z: ['meta', 'prig', 'perse'][i % 3 ? i % 2 : 2], b: 'senza' };
        if (i % 5 === 0) S.ro.z = 'prig';
        start('roulette');
        const R = S.R;
        for (let n = 0; R.s !== 'fine'; n++) {
          if (n > 500) return [`si ferma in ${R.s}`];
          visti[(R.alc ? 'alc ' : '') + R.s] = 1;
          if (R.b) {
            for (const w of [...chiVota(R.b)]) if (R.b && rnd(9)) votato(w, G.roulette.finta(R, w));
            if (R.b) chiudiVoto();
          } else {
            const fai = { via: roLancia, gira: roEsce, esce: roDopo, esito: roAvanti }[R.s],
              prima = R.s === 'esce' && R.alc && { ...R.pt };
            if (R.s === 'via' && rnd(5) === 0) (roLancia(R), (R.f = 0));
            else fai(R);
            if (prima && R.s === 'esito') {
              // rosso: beve chi ce l'ha; zero: tutti
              const chi = R.f ? R.num[R.f] : S.people.map(x => x.id);
              for (const x of S.people) if (R.pt[x.id] - prima[x.id] !== (chi.includes(x.id) ? Math.ceil(R.f / 12) || 1 : 0)) no.push(`sorsi con il ${R.f}`); // prettier-ignore
            }
            if (R.alc && R.s === 'dona' && roRosso(R.f)) no.push('il rosso fa scegliere');
          }
          for (const w in R.pt) if (!Number.isInteger(R.pt[w]) || R.pt[w] < 0) no.push(`${R.s} ${R.pt[w]}`);
          G.roulette.view(R);
          S.people.forEach(x => G.roulette.tel(R, x.id));
        }
        S.people.forEach(x => (x.off = false));
      }
      Cilindro.monta = f;
      window.festa = c;
      if (Object.keys(visti).length < 9) no.push('momenti visti: ' + Object.keys(visti));
      return no;
    }).catch(e => ['errore ' + e.message.slice(0, 400)]);
    T(
      'in prigione all’ultimo giro: si dice che torna la metà',
      await J(() => {
        const prima = [S.people, S.R, S.ro];
        S.people = [];
        for (const n of ['Uno', 'Due', 'Tre']) entra('Pr' + n, true);
        S.ro = { m: 'punti', n: 6, z: 'prig', b: 'no' };
        start('roulette');
        const R = S.R,
          i = S.people[0].id,
          dice = q => (
            Object.assign(R, { q, s: 'esito', f: 0 }),
            [G.roulette.view(R).includes('torna la metà'), G.roulette.tel(R, i).ult]
          );
        R.gio = { [i]: [[153, 10]] };
        R.vin = { [i]: 0 };
        R.prig = { [i]: [[153, 10]] };
        const ok = JSON.stringify([dice(0), dice(5)]) === '[[false,0],[true,1]]';
        stop();
        [S.people, S.R, S.ro] = prima;
        return ok;
      }),
    );
    T('150 partite intere, classiche e alcoliche', !lunghe.length, [...new Set(lunghe)].slice(0, 5).join(' | '));
  }
  /* I TELEFONI: due con, due a voce */
  if (fa('telefoni')) {
    await J(() => (S.people = [])); // via le persone finte dei conti
    const cod = await J(() => S.net.codice),
      F = [];
    for (const [i, n] of ['Ada', 'Bea'].entries())
      F.push(await L.phone(b, cod, n, { bot: false, vp: i ? { width: 320, height: 568 } : undefined, light: i === 1 }));
    for (const f of F) {
      await f.fill('#nome', f.nome);
      await f.click('.btn.pri');
      await f.locator('.edav .btn.pri').click();
    }
    await J(() => {
      entra('Ciro', true);
      entra('Dora', false);
      S.ro = { m: 'punti', n: 6, z: 'meta', b: 'senza' };
      apri('roulette');
      render({});
    });
    T('prima: due scelte in vista', (await p.locator('.prima .lista .seg').count()) === 2);
    await p.click('[data-a=avvia]');
    await F[0].waitForSelector('.rotav');
    await F[1].waitForSelector('.rotav');
    const id = await J(() => S.people.map(x => x.id)),
      centro = async (f, k) => {
        const q = await f.locator(`.rotav [data-v="${k}"]`).boundingBox();
        return [q.x + q.width / 2, q.y + q.height / 2];
      },
      tocca = async (f, k) => f.mouse.click(...(await centro(f, k))),
      pri = f => f.innerText('.btn.pri'),
      stretto = f => f.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      foto = (f, n) => f.screenshot({ path: `${OUT}roulette_${n}.png` });
    // ogni posto si prende toccandolo in mezzo, anche sul telefono più piccolo
    for (const f of F)
      T(`tutti i 157 posti si toccano (${f.nome})`, await f.evaluate(() =>
        [...document.querySelectorAll('.rotav [data-v]')].every(e => {
          const q = e.getBoundingClientRect(),
            x = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
          return x?.closest('[data-v]') === e;
        }),
      )); // prettier-ignore
    T('nel telefono piccolo sta tutto in una schermata', (await stretto(F[1])) && (await F[1].evaluate(() => m.querySelector('.btn.pri').getBoundingClientRect().bottom <= innerHeight))); // prettier-ignore
    T('senza fiches non si punta', await F[0].locator('.btn.pri').isDisabled());
    await tocca(F[0], 17);
    T('un tocco sul 17 mette 10', (await pri(F[0])) === 'Punta 10' && /Numero 17 paga 35/.test(await F[0].innerText('.rodove')));
    const c1720 = await J(() => Roulette.dove([17, 20])),
      carre = await J(() => Roulette.dove([25, 26, 28, 29]));
    await tocca(F[0], c1720);
    // si scorre con il dito dal 1 fino al carré
    const [x0, y0] = await centro(F[0], 1),
      [x1, y1] = await centro(F[0], carre);
    await F[0].mouse.move(x0, y0);
    await F[0].mouse.down();
    await F[0].mouse.move(x1, y1, { steps: 12 });
    T('mentre il dito scorre si vede che cosa si copre', (await F[0].locator('.coperto').count()) === 4 && /Carré 25-26-28-29/.test(await F[0].innerText('.rodove'))); // prettier-ignore
    await foto(F[0], 'tel_dito');
    await F[0].mouse.up();
    T('la fiche va dove si lascia', (await pri(F[0])) === 'Punta 30');
    await tocca(F[0], 2);
    await F[0].locator('.rofondo .btn').click();
    T('«Togli» leva l’ultima', (await pri(F[0])) === 'Punta 30');
    await F[0].reload();
    await F[0].waitForSelector('.rotav');
    T('le fiches restano se il telefono ricarica', (await pri(F[0])) === 'Punta 30');
    await F[0].click('.btn.pri');
    T('la puntata arriva alla TV', await fino(([i, k]) => JSON.stringify(S.R.b?.v[i]) === JSON.stringify(k), [id[0], [[17, 10], [c1720, 10], [carre, 10]]])); // prettier-ignore
    T('e si vede sul tavolo', await fino(() => app.querySelectorAll('.romessa').length === 3));
    // le puntate della ruota
    await F[1].locator('.rotesta .seg button').nth(1).click();
    await F[1].locator('.ropezzi button').nth(0).click();
    T('vicini dello zero: 90 punti', (await pri(F[1])) === 'Punta 90');
    await foto(F[1], 'tel_ruota');
    await F[1].locator('.rofondo .btn').click();
    const q = await F[1].locator('.rocerchio').boundingBox();
    await F[1].mouse.click(q.x + q.width / 2, q.y + 14);
    await F[1].click('.btn.pri');
    T('lo zero e i suoi vicini', await fino(i => S.R.b?.v[i]?.map(x => x[0]).join() === '3,26,0,32,15', id[1]));
    T('nel telefono piccolo niente esce dai bordi', await stretto(F[1]));
    T(
      'le puntate storte non passano',
      await J(
        i =>
          [null, 1, 'x', [], [1], [[1]], [[1, 5]], [[1, -10]], [[157, 10]], [[-1, 10]], [[1.5, 10]], [['1', 10]], [[1, '10']], [[1, 10, 1]], [[1, 10], [1, 10]], [[1, 210]], [[1, 110], [2, 100]], [[1, 1e999]], { 0: [1, 10], length: 1 }].every(v => !votato(i, v) && !(i in S.R.b.v)), // prettier-ignore
        id[2],
      ),
    );
    // a voce, sulla TV
    T('a voce tocca a Ciro', /Ciro/.test(await p.innerText('.rodx .big')));
    await p.locator('.rotav [data-v="153"]').click();
    await p.locator('.rotav [data-v="153"]').click();
    await p.locator(`.rotav [data-v="${carre}"]`).click();
    T('Ciro mette 20 sul rosso e 10 sul carré', (await p.innerText('[data-a=roO]')) === 'Punta 30');
    await foto(p, 'punta');
    await p.click('[data-a=roO]');
    await p.locator('[data-a=roF]').nth(2).click();
    for (let i = 0; i < 3; i++) await p.locator('.rotav [data-v="154"]').click();
    T('Dora si ferma a 200', (await p.innerText('[data-a=roO]')) === 'Punta 200');
    await p.click('[data-a=roO]');
    T('hanno puntato tutti: si lancia', await fino(() => S.R.s === 'via'));
    await J(i => ((S.R.ps = [i]), render({})), id[0]);
    await F[0].waitForSelector('.rogira');
    T('chi non è di turno non la può lanciare', (await F[1].locator('.rogira').count()) === 0);
    const r = await F[0].locator('.rogira').boundingBox(),
      cx = r.x + r.width / 2,
      cy = r.y + r.height / 2,
      dito = async gradi => {
        const l = r.width * 0.4;
        await F[0].mouse.move(cx, cy - l);
        await F[0].mouse.down();
        for (let g = 0; g <= gradi; g += 4) await F[0].mouse.move(cx + l * Math.sin((g * Math.PI) / 180), cy - l * Math.cos((g * Math.PI) / 180)); // prettier-ignore
        await F[0].mouse.up();
      };
    await dito(12);
    await L.att(300);
    T('una spinta piccola non basta', await J(() => S.R.s === 'via'));
    await dito(48);
    T('una spinta vera la lancia', await fino(() => S.R.s === 'gira'));
    // il numero si sceglie, per controllare i conti
    const metti = f => J(f => ((S.R.f = f), (Cilindro.k = null), render({})), f);
    await metti(17);
    await L.att(500);
    T('il telefono non sa che numero esce', (await F[0].evaluate(() => schermo.f)) == null);
    T('la TV non lo dice mentre gira', !(await p.locator('.roesce').count()));
    T('si ferma sul 17', await fino(() => S.R.s === 'esce', 0, 13000));
    // Ada 200-30+360+180; Bea 200-50; Ciro 200-30; Dora 200-200+400
    const punti = () => J(() => S.people.map(x => S.R.pt[x.id]).join());
    T('i punti: 710, 150, 170, 400', (await punti()) === '710,150,170,400', await punti());
    await F[0].waitForSelector('text=Hai vinto 510!');
    await F[1].waitForSelector('text=Persi 50');
    T('i telefoni dicono com’è andata', true);
    await J(() => render({}));
    await p.reload();
    T('pagina ricaricata: si riprende da lì', await fino(() => S.R?.g === 'roulette' && ['esce', 'esito'].includes(S.R.s) && !!Cilindro.box, 0, 12000)); // prettier-ignore
    T('la classifica della serata non si muove ancora', await J(() => S.people.every(x => !x.pts)));
    await fino(() => S.R.s === 'esito', 0, 9000);
    T('secondo giro: si può rifare la puntata di prima', await J(() => (roAvanti(S.R), render({}), S.R.s === 'punta')));
    await F[0].waitForSelector('text=Come prima');
    await F[0].locator('.rofondo .btn').click();
    T('«Come prima» rimette 30', (await pri(F[0])) === 'Punta 30');
    // se va via chi deve lanciare
    T(
      'se va via chi deve lanciare, tocca a un altro',
      await J(() => {
        S.people.forEach(x => votato(x.id, [[154, 10]]));
        chiudiVoto();
        const [chi] = S.R.ps;
        ACT.off(chi);
        fixup();
        const altro = S.R.s === 'via' && S.R.ps[0] !== chi;
        ACT.off(chi);
        render({});
        return altro;
      }),
    );
    T('senza nessuno parte da sola', await fino(() => S.R.s === 'gira', 0, 15000));
    // L'ALCOLICA
    await J(() => {
      S.ro.m = 'alc';
      start('roulette');
      S.R.ps = [S.people[0].id];
      render({});
    });
    await F[1].waitForSelector('.romiei');
    T('ognuno vede i suoi 9 numeri', (await F[1].locator('.romiei .ronum').count()) === 9);
    await F[0].waitForSelector('.rogira');
    await F[0].locator('.rogira').click();
    T('un tocco la lancia', await fino(() => S.R.s === 'gira'));
    const nero = await J(
      i =>
        roSuoi(S.R, i)
          .filter(n => !roRosso(n))
          .pop(),
      id[1],
    );
    await metti(nero);
    T('esce un nero di Bea: sceglie lei', await fino(i => S.R.s === 'dona' && chiVota(S.R.b).join() === i, id[1], 15000));
    await F[1].waitForSelector('.o button');
    T('non può scegliere se stessa', (await F[1].locator('.o button').count()) === 3 && !/Bea/.test(await F[1].innerText('.o')));
    await foto(F[1], 'tel_dona');
    await F[1].locator('.o button', { hasText: 'Dora' }).click();
    T('beve Dora', await fino(([i, q]) => S.R.s === 'esito' && S.R.chi.join() === i && S.R.pt[i] === q, [id[3], Math.ceil(nero / 12)])); // prettier-ignore
    T('Dora non beve: fa gli squat', /Dora fa (uno|\d) squat/.test((await p.innerText('.rodx')).replace(/\s+/g, ' ')));
    await foto(p, 'alcolica');
    T('niente punti in classifica', await J(() => ((S.R.q = 99), roAvanti(S.R), render({}), S.R.s === 'fine' && S.people.every(x => !x.pts)))); // prettier-ignore
  }
  /* LE MISURE: tutto in una schermata, e la ruota non si sposta */
  if (fa('misure'))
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
            for (let k = 0; k < persone; k++) entra(['Massimiliano', 'Pier Alessandro', 'Persona'][k % 3] + ' ' + k, k % 2 === 0);
            S.people.slice(voce).forEach(x => (x.tel = 'finto'));
            if (guarda) S.people.forEach(x => (x.f = 1));
            const poi = Cilindro.poi,
              r = [];
            Cilindro.poi = () => {};
            for (const modo of ['punti', 'alc']) {
              S.ro = { m: modo, n: 10, z: 'prig', b: 'zero' };
              start('roulette');
              const R = S.R;
              let su;
              const alta = d => {
                d = `${modo} ${d}`;
                render({});
                document.getAnimations().forEach(a => a.effect?.target?.closest?.('.stage') && !a.effect.target.closest('.rocil') && a.finish()); // prettier-ignore
                const e = document.scrollingElement;
                if (e.scrollHeight > innerHeight + 1) r.push(`${d} alta ${e.scrollHeight}`);
                for (const x of app.querySelectorAll('.rosotto,.rodx > .big,.ron,.rof,.robevono > span'))
                  if (x.scrollWidth > x.clientWidth + 2 && x.clientWidth) r.push(`${d}: «${x.innerText.slice(0, 30)}» larga ${x.scrollWidth} in ${x.clientWidth}`); // prettier-ignore
                const t = app.querySelector('.rodx > .big');
                if (t && t.offsetHeight > parseFloat(getComputedStyle(t).lineHeight) * 1.5) r.push(`${d}: titolo su due righe «${t.innerText}»`); // prettier-ignore
                // il pulsante non sta sopra al resto
                const pu = app.querySelector('.rosotto .btn.pri')?.getBoundingClientRect(),
                  so = app.querySelector('.rodx > :nth-child(3)')?.getBoundingClientRect();
                if (pu && so && pu.top < so.bottom - 1) r.push(`${d}: il pulsante copre`);
                if (R.s === 'fine') return;
                const q = Cilindro.box.getBoundingClientRect();
                su ??= [q.top, q.width];
                if (Math.abs(q.top - su[0]) > 2 || Math.abs(q.width - su[1]) > 2) r.push(`${d}: la ruota si sposta`);
              };
              const uno = f => {
                if (R.b) {
                  alta('punta');
                  chiVota(R.b).forEach(i => (R.pt[i] = 1234560));
                  chiVota(R.b).forEach(
                    (i, k) =>
                      (R.b.v[i] = [
                        [153, 100000],
                        [1 + k, 5000],
                        [40 + k, 100],
                        [0, 20],
                      ]),
                  );
                  alta('punta, con le fiches');
                  chiudiVoto();
                }
                alta('via');
                roLancia(R);
                R.f = f;
                alta('gira');
                roEsce(R);
                alta('esce');
                roDopo(R);
                if (R.b) (alta('dona'), chiudiVoto());
                alta('esito');
                roAvanti(R);
              };
              [17, 0, 36, 8].forEach(uno);
              R.q = 99;
              R.s = 'esito';
              if (R.b) (basta(R), (R.b = null));
              roAvanti(R);
              if (modo === 'alc') alta('fine');
            }
            Cilindro.poi = poi;
            return r;
          },
          [persone, voce, guarda],
        );
        T(`${w}×${h}, ${persone} persone, ${voce} a voce`, !m.length, [...new Set(m)].slice(0, 6).join(' | '));
      }
  console.log(`${ok} giuste, ${L.err.length} errori`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  process.exit(1);
});
