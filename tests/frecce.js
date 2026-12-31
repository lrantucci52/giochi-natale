// Freccette: quanto vale ogni punto, regole rifatte a parte su partite a caso, lancio vero dal telefono, senza telefoni, chi se ne va, misure.
// SOLO=bersaglio,regole,telefono,senza,misure (si possono lanciare insieme: ogni parte apre la sua TV)
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L,
  fa = x => (process.env.SOLO || 'bersaglio,regole,telefono,senza,misure').split(',').includes(x);
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n);
  } else note('FALLITO', n + ' ' + JSON.stringify(x));
};
// l'arbitro: il bersaglio e le regole scritti in un altro modo, senza guardare quelli del gioco. Gira nella pagina
const ARBITRO = () => {
  // giro orario dei numeri a partire dal 20 in alto; ogni filo è una retta dal centro, a metà tra due numeri
  const GIRO = '20 1 18 4 13 6 10 15 2 17 3 19 7 16 8 11 14 9 12 5'.split(' ').map(Number),
    fili = GIRO.map((_, k) => [Math.sin(((k * 18 - 9) * Math.PI) / 180), Math.cos(((k * 18 - 9) * Math.PI) / 180)]);
  // il numero: il punto sta a destra del suo filo e a sinistra del filo dopo
  const numero = (x, y) =>
    GIRO.find((_, k) => {
      const [a, b] = fili[k],
        [c, d] = fili[(k + 1) % 20];
      return b * x - a * y >= 0 && d * x - c * y < 0 && a * x + b * y > 0;
    });
  const vale = (x, y) => {
    const q = x * x + y * y,
      sotto = r => q <= r * r;
    if (sotto(6.35)) return [25, 2];
    if (sotto(15.9)) return [25, 1];
    if (!sotto(170)) return [0, 0];
    return [numero(x, y), !sotto(162) ? 2 : !sotto(99.4) && sotto(107.4) ? 3 : 1];
  };
  // quanto è lontano dal filo più vicino
  const filo = (x, y) => {
    const r = Math.hypot(x, y),
      cerchi = Math.min(...[6.35, 15.9, 99.4, 107.4, 162, 170].map(k => Math.abs(r - k)));
    if (r < 15.9 || r > 170) return cerchi;
    return Math.min(cerchi, ...fili.filter(([a, b]) => a * x + b * y > 0).map(([a, b]) => Math.abs(b * x - a * y)));
  };
  window.Arbitro = { vale, filo, GIRO };
};
(async () => {
  const b = await L.chromium.launch();
  const tv = async o => {
    const p = await L.tv(b, { clock: false, ...o });
    await p.evaluate(ARBITRO);
    return p;
  };
  const fino = async (p, f, a, ms = 8000) => {
    for (let i = 0; i < ms / 50; i++) {
      if (await p.evaluate(f, a)) return true;
      await att(50);
    }
    return false;
  };
  const avvia = (p, tav, nomi = []) =>
    p.evaluate(
      ([tav, nomi]) => {
        for (const n of nomi) if (!S.people.some(q => q.name === n)) entra(n);
        S.tav = { ...S.tav, frecce: tav };
        apri('frecce');
        ACT.avvia();
        if (S.R.sqv) ACT.sqVia();
        render({});
      },
      [tav, nomi],
    );

  const bersaglio = async () => {
    const p = await tv();
    const r = await p.evaluate(() => {
      const no = [];
      let n = 0;
      const guarda = (x, y) => {
        n++;
        const a = Arbitro.vale(x, y),
          d = Bersaglio.vale(x, y);
        if (d.n !== a[0] || d.m !== a[1] || d.p !== a[0] * a[1]) return no.push(['valore', x, y, a, d]);
        // dove si pianta: stesso valore, e mai sul filo
        const [u, v] = Bersaglio.posa(x, y),
          q = Bersaglio.vale(u, v);
        if (q.n !== d.n || q.m !== d.m) no.push(['posa', x, y, u, v]);
        else if (Arbitro.filo(u, v) < 1.15) no.push(['sul filo', x, y, u, v, Arbitro.filo(u, v)]);
        else if (Math.hypot(u, v) < 200 && d.n && Math.hypot(u - x, v - y) > 2.6) no.push(['spostata troppo', x, y, u, v]);
      };
      for (let x = -230; x <= 230; x += 1.3) for (let y = -230; y <= 230; y += 1.3) guarda(x, y);
      // proprio sui bordi, un pelo di qua e un pelo di là
      for (const r of [6.35, 15.9, 99.4, 107.4, 162, 170])
        for (let a = 0.013; a < 360; a += 0.37)
          for (const e of [-0.01, 0.01]) guarda((r + e) * Math.sin((a * Math.PI) / 180), (r + e) * Math.cos((a * Math.PI) / 180));
      for (let k = 0; k < 20; k++)
        for (let r = 16.2; r < 170; r += 1.7)
          for (const e of [-0.02, 0.02])
            guarda(r * Math.sin(((k * 18 - 9 + e) * Math.PI) / 180), r * Math.cos(((k * 18 - 9 + e) * Math.PI) / 180));
      return { n, no: no.slice(0, 6), quanti: no.length };
    });
    T(`${r.n} punti del bersaglio: valore giusto, e la punta non sta mai sul filo`, !r.quanti, r);
    // l'immagine dipinta: il colore sotto la punta è quello del settore
    const c = await p.evaluate(() => {
      const t = document.createElement('canvas');
      Bersaglio.dipingi(t, 1824, 456);
      const D = t.getContext('2d').getImageData(0, 0, 1824, 1824).data,
        no = [];
      let n = 0;
      for (let k = 0; k < 20000; k++) {
        const a = Math.random() * 6.2832,
          r = Math.random() * 169.9,
          [x, y] = Bersaglio.posa(r * Math.sin(a), r * Math.cos(a)),
          d = Arbitro.vale(x, y),
          i = 4 * (Math.round(912 - y * 4) * 1824 + Math.round(912 + x * 4)),
          [R, V, B] = D.slice(i, i + 3),
          pari = Arbitro.GIRO.indexOf(d[0]) % 2 === 0,
          vede =
            R > V * 1.7 && R > 70
              ? 'rosso'
              : V > R * 1.6
                ? 'verde'
                : R + V + B > 300 || (R + V + B > 235 && R > B * 1.2)
                  ? 'chiaro'
                  : 'nero',
          vero = !d[0]
            ? 'nero'
            : d[0] === 25
              ? d[1] === 2
                ? 'rosso'
                : 'verde'
              : d[1] > 1
                ? pari
                  ? 'rosso'
                  : 'verde'
                : pari
                  ? 'nero'
                  : 'chiaro';
        n++;
        if (vede !== vero) no.push([d, vero, vede, R, V, B, x, y]);
      }
      return { n, quanti: no.length, no: no.slice(0, 5) };
    });
    T(`${c.n} punti: il colore disegnato è quello del settore che conta`, !c.quanti, c);
    const k = await p.evaluate(() => {
      const no = [],
        TIRI = [];
      for (let n = 1; n < 21; n++) for (const m of [1, 2, 3]) TIRI.push([n * m, m]);
      TIRI.push([25, 1], [50, 2]);
      for (const doppia of [1, 0]) {
        // quanto si può chiudere con 1, 2, 3 freccette: tutte le somme possibili
        let somme = new Set(TIRI.filter(t => !doppia || t[1] === 2).map(t => t[0]));
        const con = [null, new Set(somme)];
        for (const f of [2, 3]) {
          con[f] = new Set(con[f - 1]);
          for (const s of con[f - 1]) for (const [p] of TIRI) con[f].add(s + p);
        }
        for (let f = 1; f < 4; f++)
          for (let r = 1; r < 200; r++) {
            const c = Bersaglio.chiudi(r, f, doppia);
            if (!!c !== con[f].has(r)) no.push(['si può?', r, f, doppia, c]);
            else if (
              c &&
              (c.length > f ||
                c.reduce((a, d) => a + d.p, 0) !== r ||
                (doppia && c.at(-1).m !== 2) ||
                (f > 1 && con[f - 1].has(r) && c.length === f))
            )
              no.push(['strada sbagliata', r, f, doppia, c]);
            // mirando nel mezzo del settore si prende proprio quello
            for (const d of c || []) {
              const v = Bersaglio.vale(...Bersaglio.mira(d.n, d.m));
              if (v.n !== d.n || v.m !== d.m) no.push(['mira', d, v]);
            }
          }
      }
      return no.slice(0, 5).concat(Bersaglio.chiudi(170, 3, 1).map(Bersaglio.corto).join() === 'T20,T20,Bull' ? [] : ['170']);
    });
    T('come chiudere: da 1 a 199, con una, due e tre freccette', !k.length, k);
    await p.context().close();
  };

  const regole = async () => {
    // senza coriandoli: centinaia di feste insieme riempiono la memoria
    const p = await tv({ calm: 1 });
    await avvia(p, {}, ['Anna', 'Bruno', 'Carla', 'Dario', 'Elisa', 'Fabio', 'Gaia', 'Hugo']);
    const lotto = quante =>
      p.evaluate(async quante => {
        const no = [],
          conta = { partite: 0, freccette: 0, sballi: 0, spareggi: 0, leg: 0 };
        const caso = L => L[Math.floor(Math.random() * L.length)];
        const NUM = [20, 19, 18, 17, 16, 15, 25];
        S.sound = false;
        for (let g = 0; g < quante && !no.length; g++) {
          const m = ['punti', '301', '501', 'cricket'][g % 4],
            quanti = 1 + Math.floor(Math.random() * 8),
            sq = quanti > 3 && Math.random() < 0.4 ? 1 : 0,
            o = { m, sq, dop: caso([1, 1, 0]), ent: caso([0, 0, 1]), al: caso([1, 3, 5]), giri: caso([3, 5, 8]), liv: 'normale' };
          S.people.forEach((q, i) => ((q.off = i >= quanti), (q.pts = 0), (q.team = null)));
          S.teams = [];
          S.log = [];
          S.tav.frecce = o;
          apri('frecce');
          ACT.avvia();
          if (S.R.sqv) ACT.sqVia();
          const R = S.R,
            zero = m === '301' || m === '501',
            lati = [...R.sq];
          if (sq && !lati.every(l => T(l))) no.push(['non sono squadre', lati]);
          // la partita rifatta dall'arbitro
          // ogni tanto tirano tutti uguale: pari in testa, e quindi lo spareggio
          const pari = m === 'punti' && Math.random() < 0.3;
          let v = {},
            seg = {},
            den = {},
            vinte = {},
            fatti = {},
            serve = m === 'punti' ? 1 : (o.al + 1) / 2,
            inizia = 0,
            t = 0,
            giro = 1,
            soli = null;
          const nuova = () => {
            for (const l of lati)
              [v[l], seg[l], den[l]] = [zero ? +m : 0, Object.fromEntries(NUM.map(n => [n, 0])), !(zero && o.ent)];
            t = inizia;
            giro = 1;
          };
          nuova();
          const chi = {}; // chi ha tirato per ogni squadra, in ordine
          let fine = null;
          for (let turni = 0; !fine && turni < 900; turni++) {
            const l = lati[t],
              prima = v[l];
            if (R.sq[R.t] !== l || R.s !== 'tira' || R.fr.length) {
              no.push(['turno', m, l, R.sq[R.t], R.s]);
              break;
            }
            if (T(l)) (chi[l] ||= []).push(R.ps[0]);
            else if (R.ps[0] !== l) no.push(['tira un altro']);
            let vinto = false,
              sballa = false;
            for (let k = 0; k < 3 && !vinto && !sballa; k++) {
              // si mira a qualcosa di sensato, con la mano che sbaglia
              let mira;
              if (m === 'cricket') {
                const manca = NUM.filter(n => seg[l][n] < 3);
                mira = Bersaglio.mira(caso(manca.length ? manca : NUM), caso([1, 2, 3]));
              } else if (zero && v[l] <= 60 && Math.random() < 0.8)
                mira = Bersaglio.mira(v[l] === 50 ? 25 : v[l] % 2 ? 1 : Math.max(1, Math.min(20, v[l] / 2)), v[l] % 2 ? 1 : 2);
              else mira = Bersaglio.mira(caso([20, 19, 18]), caso([1, 2, 3]));
              if (!mira.every(Number.isFinite)) mira = Bersaglio.mira(25, 2);
              if (pari && (giro <= o.giri || Math.random() < 0.5)) mira = Bersaglio.mira(20, 3);
              const s = pari && giro <= o.giri ? 0 : caso([2, 6, 15]),
                x = mira[0] + (Math.random() + Math.random() - 1) * s,
                y = mira[1] + (Math.random() + Math.random() - 1) * s;
              freTira(R, x, y);
              if (R.s !== 'vola') no.push(['non vola', R.s]);
              const [n, mm] = Arbitro.vale(R.fr.at(-1).x, R.fr.at(-1).y),
                [n0, m0] = Arbitro.vale(x, y);
              if (n !== n0 || mm !== m0) no.push(['si è spostata in un altro settore', x, y]);
              frePiantata(R);
              conta.freccette++;
              const punti = n * mm;
              if (m === 'punti') v[l] += punti;
              else if (zero) {
                if (!den[l] && mm === 2) den[l] = true;
                if (den[l]) {
                  const resta = v[l] - punti;
                  if (resta === 0 && (!o.dop || mm === 2)) [v[l], vinto] = [0, true];
                  else if (resta > (o.dop ? 1 : 0)) v[l] = resta;
                  else [v[l], sballa] = [prima, true];
                }
              } else if (seg[l][n] != null)
                for (let i = 0; i < mm; i++) {
                  if (seg[l][n] < 3) seg[l][n]++;
                  else if (lati.some(a => a !== l && seg[a][n] < 3)) v[l] += n;
                }
              if (m === 'cricket') {
                vinto = NUM.every(n => seg[l][n] === 3) && lati.every(a => v[a] <= v[l]);
                if (lati.some(a => NUM.some((n, i) => R.cr[a][i] !== seg[a][n])))
                  no.push(['segni', JSON.stringify(R.cr), JSON.stringify(seg)]);
              }
              if (sballa) conta.sballi++;
              if (lati.some(a => R.pt[a] !== v[a])) no.push(['punti', m, o, R.fr.map(Bersaglio.corto), { ...R.pt }, { ...v }]);
              if (no.length) break;
            }
            if (no.length) break;
            if (vinto) {
              vinte[l] = (vinte[l] || 0) + 1;
              if (vinte[l] === serve) {
                fine = [l];
                break;
              }
              conta.leg++;
              if (R.s !== 'leg' || (R.leg[l] || 0) !== vinte[l]) no.push(['partita vinta', R.s]);
              ACT.freL(R.mosse);
              inizia = (inizia + 1) % lati.length;
              nuova();
              continue;
            }
            if (R.s !== 'turno' || !!R.sb !== sballa) no.push(['fine del turno', R.s, R.sb, sballa]);
            freProssimo(R);
            fatti[l] = (fatti[l] || 0) + 1;
            // chi tocca dopo
            if (m !== 'punti') t = (t + 1) % lati.length;
            else {
              const gioca = soli || lati,
                i = gioca.indexOf(l);
              if (i < gioca.length - 1) t = lati.indexOf(gioca[i + 1]);
              else {
                giro++;
                if (soli || giro > o.giri) {
                  const top = Math.max(...gioca.map(a => v[a])),
                    primi = gioca.filter(a => v[a] === top);
                  if (primi.length < 2) fine = primi;
                  else {
                    soli = primi;
                    conta.spareggi++;
                  }
                }
                t = lati.indexOf((soli || lati)[0]);
              }
            }
          }
          if (!fine && !no.length) ACT.freC();
          else if (!no.length) {
            if (R.s !== 'fine' || R.vince.join() !== fine.join()) no.push(['vince', m, R.s, R.vince, fine]);
            const premio = S.people
                .slice(0, quanti)
                .filter(q => q.pts)
                .map(q => [q.id, q.pts]),
              atteso =
                lati.length < 2
                  ? []
                  : S.people
                      .slice(0, quanti)
                      .filter(q => (T(fine[0]) ? q.team === fine[0] : q.id === fine[0]))
                      .map(q => [q.id, 3]);
            if (JSON.stringify(premio) !== JSON.stringify(atteso)) no.push(['punti in classifica', premio, atteso]);
          }
          // nelle squadre tirano tutti, uno alla volta e a giro
          for (const l in chi) {
            const n = team(l).length;
            if (
              chi[l].some((x, i) => i >= n && chi[l][i - n] !== x) ||
              new Set(chi[l].slice(0, n)).size !== Math.min(n, chi[l].length)
            )
              no.push(['giro', chi[l]]);
          }
          basta(R);
          conta.partite++;
          if (g % 20 === 19) await new Promise(r => setTimeout(r));
        }
        return { no: no.slice(0, 4), ...conta };
      }, quante);
    const r = await lotto(+process.env.N || 500);
    T(
      `${r.partite} partite rifatte dall’arbitro (${r.freccette} freccette, ${r.sballi} sballi, ${r.leg} partite dentro le sfide, ${r.spareggi} spareggi)`,
      !r.no.length && r.sballi > 50 && r.spareggi > 15 && r.leg > 50,
      r,
    );
    await p.context().close();
    // chi se ne va in ogni momento
    const q = await tv({ calm: 1 });
    await avvia(q, {}, ['Anna', 'Bruno', 'Carla', 'Dario', 'Elisa', 'Fabio']);
    const via = await q.evaluate(async () => {
      const no = [];
      for (let g = 0; g < 160 && !no.length; g++) {
        S.people.forEach(q => ((q.off = false), (q.team = null)));
        S.teams = [];
        S.tav.frecce = { m: ['punti', '301', '501', 'cricket'][g % 4], sq: g % 3 ? 0 : 1, al: 3 };
        apri('frecce');
        ACT.avvia();
        if (S.R.sqv) ACT.sqVia();
        const R = S.R;
        for (let k = 0; k < 40 && S.view === 'game' && R.s !== 'fine'; k++) {
          if (R.s === 'tira') freTira(R, (Math.random() - 0.5) * 300, (Math.random() - 0.5) * 300);
          else if (R.s === 'vola') frePiantata(R);
          else if (R.s === 'turno') freProssimo(R);
          else if (R.s === 'leg') ACT.freL(R.mosse);
          if (Math.random() < 0.15) {
            const x = S.people[rnd(6)];
            ACT.off(x.id);
            fixup();
            render({});
            if (S.view !== 'game') break;
            const l = R.sq[R.t];
            if (R.s === 'tira' && (P(R.ps[0])?.off || !freChi(R, l).includes(R.ps[0])))
              no.push(['tira chi è uscito', R.m, R.s, k]);
          }
          if (R.s === 'tira' && P(R.ps[0])?.off) no.push(['turno a chi è uscito', R.m, k]);
        }
        if (S.view === 'game') ACT.go?.('home');
      }
      return no.slice(0, 3);
    });
    T('160 partite con gente che esce e rientra in ogni momento', !via.length, via);
    await q.context().close();
  };

  const entra = async (p, cod, n, vp) => {
    const f = await L.phone(b, cod, n, { bot: false, vp });
    await f.waitForSelector('#nome');
    await f.fill('#nome', n);
    await f.click('form .btn');
    await f.click('.edav .pri');
    return f;
  };
  // la striscia vera, con il dito (qui il mouse): dx e dy in punti, ms quanto dura
  const striscia = async (f, dx, dy, ms) => {
    await f.waitForFunction(() => Lancio.puo?.());
    const q = await f.locator('.frepista').boundingBox(),
      x = q.x + q.width / 2,
      y = q.y + q.height * 0.8;
    await f.mouse.move(x, y);
    await f.mouse.down();
    const t0 = Date.now();
    for (let i = 1; i <= 8; i++) {
      await f.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8);
      const manca = t0 + (ms * i) / 8 - Date.now();
      if (manca > 0) await att(manca);
    }
    await f.mouse.up();
  };
  const telefono = async () => {
    const p = await tv(),
      cod = await p.evaluate(() => S.net.codice),
      F = {
        Anna: await entra(p, cod, 'Anna', { width: 390, height: 760 }),
        Luca: await entra(p, cod, 'Luca', { width: 320, height: 568 }),
      };
    await fino(p, () => S.people.length === 2);
    await avvia(p, { m: '301', liv: 'facile' });
    const chi = () => p.evaluate(() => name(S.R.ps[0]));
    let io = await chi(),
      lui = io === 'Anna' ? 'Luca' : 'Anna';
    await F[io].waitForFunction(() => Lancio.puo?.());
    T('mentre tira uno, l’altro aspetta', (await F[lui].evaluate(() => schermo.v)) !== 'frecce');
    // il mirino si sposta con il dito e sulla TV va nello stesso posto
    const bb = await F[io].locator('.frebordo').boundingBox();
    await F[io].mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await F[io].mouse.down();
    for (let i = 1; i < 9; i++) {
      await F[io].mouse.move(bb.x + bb.width / 2 - i * 5, bb.y + bb.height / 2 - i * 6);
      await att(15);
    }
    await F[io].mouse.up();
    await att(700);
    const m1 = await F[io].evaluate(() => [Lancio.x, Lancio.y]),
      m2 = await p.evaluate(() => [
        Pedana.ax.x / 10,
        Pedana.ay.x / 10,
        Pedana.mirino.classList.contains('su'),
        Pedana.v.hidden && Pedana.o.hidden,
      ]);
    T(
      'il mirino sulla TV è dove l’ha messo il dito',
      m1[0] < -20 && Math.hypot(m1[0] - m2[0], m1[1] - m2[1]) < 1 && m2[2] && m2[3],
      [m1, m2],
    );
    // un tocco lo porta lì
    await F[io].mouse.click(bb.x + bb.width / 2, bb.y + bb.height * (0.5 - 103.4 / 456));
    const m3 = await F[io].evaluate(() => [Lancio.x, Lancio.y]);
    T('un tocco porta il mirino sul triplo 20', Math.abs(m3[0]) < 1.5 && Math.abs(m3[1] - 103.4) < 1.5, m3);
    // troppo corto o all'ingiù: non parte
    await striscia(F[io], 0, -14, 80);
    await striscia(F[io], 0, 90, 80);
    T('un gesto sbagliato non fa partire niente', await p.evaluate(() => S.R.s === 'tira' && !S.R.fr.length));
    // dritta, a sinistra, a destra: finisce dalla parte giusta
    const dove = [];
    for (const dx of [0, -70, 70]) {
      const n = dove.length;
      await striscia(F[io], dx, -150, 100);
      await fino(p, n => S.R.fr.length > n || S.R.s === 'turno', n);
      dove.push(await p.evaluate(n => S.R.fr[n], n));
      if (!n) await F[io].screenshot({ path: OUT + 'frecce_tel.png' });
      await fino(p, () => S.R.s !== 'vola');
    }
    T('dritta va dove si mira', Math.abs(dove[0]?.x) < 12 && Math.abs(dove[0]?.y - 103) < 16, dove[0]);
    T('storta va dalla parte dove si striscia', dove[1]?.x < dove[0]?.x - 8 && dove[2]?.x > dove[0]?.x + 8, dove);
    const conto = await p.evaluate(() => [S.R.pt[S.R.sq[S.R.t]], S.R.fr.map(d => d.p)]);
    T('i punti tolti sono quelli delle tre freccette', conto[0] === 301 - conto[1].reduce((a, x) => a + x, 0), conto);
    // da ogni parte del bersaglio, fino al bordo: arriva proprio dove dice il telefono, e i doppi si prendono
    const giro = await F[io].evaluate(() => {
      const no = [],
        { x, y } = Lancio;
      for (let n = 1; n < 21; n++)
        for (const m of [1, 2, 3]) {
          [Lancio.x, Lancio.y] = Bersaglio.mira(n, m);
          const detto = Lancio.arrivo({ x: 0, y: 0 }),
            d = Bersaglio.vale(...detto.split(',').map(v => v / 10));
          if (d.n !== n || d.m !== m) no.push([n, m, detto]);
        }
      Object.assign(Lancio, { x, y });
      return no;
    });
    T('dal telefono si arriva in tutti i 60 settori, doppi e tripli compresi', !giro.length, giro.slice(0, 5));
    // tocca all'altro: chi non è di turno non può tirare, e un messaggio ripetuto non vale due volte
    await fino(p, l => S.R.s === 'tira' && name(S.R.ps[0]) === l, lui);
    const falso = await p.evaluate(io => {
      const R = S.R,
        id = S.people.find(q => q.name === io).id,
        k = `fr${R.id}.${R.mosse}`;
      G.frecce.voto(R, id, k, '0,0');
      const a = R.fr.length;
      G.frecce.voto(R, R.ps[0], 'fr0.0', '0,0');
      for (const v of ['9999999,0', 'a,b', '1', { x: 1 }, null, '1,2,3']) G.frecce.voto(R, R.ps[0], k, v);
      const c = R.fr.length;
      G.frecce.voto(R, R.ps[0], k, '10,1034');
      G.frecce.voto(R, R.ps[0], k, '10,1034');
      render({});
      return [a, c, R.fr.length];
    }, io);
    T('fuori turno, storpiato o ripetuto non vale', falso.join() === '0,0,1', falso);
    await fino(p, () => S.R.s === 'tira');
    // il telefono si ricarica a metà turno
    await F[lui].reload();
    T(
      'telefono ricaricato: riprende dalla seconda freccetta',
      await F[lui]
        .waitForFunction(
          () =>
            window.schermo?.v === 'frecce' ||
            (typeof schermo !== 'undefined' && schermo?.v === 'frecce' && schermo.dette.length === 1 && Lancio.puo()),
          null,
          { timeout: 15000 },
        )
        .then(
          () => true,
          () => false,
        ),
    );
    await striscia(F[lui], 0, -150, 95);
    await fino(p, () => S.R.s === 'vola');
    // la TV si ricarica con la freccetta in aria
    await p.reload();
    T(
      'TV ricaricata con la freccetta in aria: si va avanti da soli',
      await fino(p, () => S.R?.g === 'frecce' && S.R.s === 'tira' && S.R.fr.length === 2, null, 15000),
      await p.evaluate(() => [S.view, S.R?.s, S.R?.f?.length]),
    );
    // «Fai da qui»: dalla TV al posto di chi ha il telefono
    await F[lui].waitForFunction(() => Lancio.puo(), null, { timeout: 15000 }).catch(() => {});
    await p.evaluate(() => [...document.querySelectorAll('#app button')].find(x => /Fai da qui/.test(x.textContent))?.click());
    T(
      '«Fai da qui» fa scorrere il mirino sulla TV',
      await fino(p, () => !!document.querySelector('#app [data-a=freF]') && !Pedana.v.hidden),
    );
    for (const [n, f] of Object.entries(F)) {
      const r = await f.evaluate(() => [
        document.scrollingElement.scrollHeight - innerHeight,
        document.scrollingElement.scrollWidth - innerWidth,
      ]);
      T(`telefono di ${n}: ci sta tutto`, r[0] <= 1 && r[1] <= 0, r);
    }
    await p.context().close();
  };

  const senza = async () => {
    const p = await tv();
    await avvia(p, { m: 'punti', giri: 3 }, ['Anna', 'Bruno']);
    await fino(p, () => !Pedana.v.hidden);
    const no = [];
    for (let k = 0; k < 6; k++) {
      await fino(p, () => S.R.s === 'tira' && S.R.fx == null && !Pedana.v.hidden);
      await att(150 + Math.random() * 900);
      // la riga si legge nello stesso istante del tocco
      const r1 = await p.evaluate(() => {
        const q = Pedana.e.getBoundingClientRect(),
          v = Pedana.v.getBoundingClientRect(),
          x = ((v.left + v.width / 2 - q.left - q.width / 2) / q.width) * 456;
        document.querySelector('#app [data-a=freF]').click();
        return [x, S.R.fx, S.R.s];
      });
      if (r1[2] !== 'tira' || Math.abs(r1[0] - r1[1]) > 1) no.push(['di lato', r1]);
      await fino(p, () => !Pedana.o.hidden);
      await att(150 + Math.random() * 900);
      const r2 = await p.evaluate(() => {
        const q = Pedana.e.getBoundingClientRect(),
          v = Pedana.o.getBoundingClientRect(),
          y = -((v.top + v.height / 2 - q.top - q.height / 2) / q.height) * 456;
        document.querySelector('#app [data-a=freF]').click();
        const d = S.R.fr.at(-1);
        return [y, S.R.s, d.x, d.y];
      });
      if (r2[1] !== 'vola' || (Math.hypot(r1[0], r2[0]) < 205 && Math.hypot(r2[2] - r1[0], r2[3] - r2[0]) > 3))
        no.push(['dove si è fermato', r1, r2]);
      await fino(p, () => S.R.s !== 'vola');
    }
    T('senza telefoni la freccetta si pianta dove si è fermato il mirino', !no.length, no);
    await fino(p, () => S.R.s === 'tira');
    // «Ritira l'ultima freccetta»
    const rip = await p.evaluate(() => {
      const R = S.R,
        l = R.sq[R.t],
        a = R.pt[l];
      freTira(R, 0, 0);
      frePiantata(R);
      const b = S.R.pt[l];
      render({});
      ACT.ripensa();
      render({});
      return [a, b, S.R.pt[l], S.R.fr.length, S.R.s];
    });
    T('una freccetta si può ritirare', rip[1] === rip[0] + 50 && rip[2] === rip[0] && !rip[3] && rip[4] === 'tira', rip);
    // salta il turno, e una partita ufficiale chiusa da una persona sola
    const s = await p.evaluate(() => {
      const chi = S.R.ps[0];
      ACT.freS();
      return S.R.ps[0] !== chi;
    });
    T('si salta il turno', s);
    await avvia(p, { m: '301' });
    const uno = await p.evaluate(() => {
      S.people[1].off = true;
      S.tav.frecce = { m: 301 }; // come arriva dal pulsante
      apri('frecce');
      ACT.avvia();
      const R = S.R;
      for (const [n, m] of [
        [20, 3],
        [20, 3],
        [20, 3],
        [19, 3],
        [16, 1],
        [8, 1],
        [20, 2],
      ]) {
        freTira(R, ...Bersaglio.mira(n, m));
        frePiantata(R);
        if (R.s === 'turno') freProssimo(R);
      }
      render({});
      return [
        R.m,
        R.s,
        R.vince.length,
        R.st[R.sq[0]].d,
        S.people[0].pts,
        document.querySelector('#app .big')?.textContent || document.querySelector('#app').innerText.slice(0, 80),
      ];
    });
    T(
      'da soli: 301 chiuso in 7 freccette, senza punti in classifica',
      uno[0] === '301' && uno[1] === 'fine' && uno[2] === 1 && uno[3] === 7 && !uno[4],
      uno,
    );
    await p.context().close();
  };

  const misure = async () => {
    const cricket = R => {
      R.sq.forEach((l, i) => {
        R.cr[l] = [3, 3, 2, 1, 0, (i * 2) % 4, i % 4];
        R.pt[l] = i * 37;
      });
    };
    const una = async (nome, vp, n, tav, come) => {
      const p = await tv({ vp });
      await avvia(p, tav, [...L.NOMI, 'Massimiliano B.'].slice(0, n));
      if (come) await p.evaluate(`(${come})(S.R);render({})`);
      await att(500);
      for (const s of ['tira', 'turno', 'leg', 'fine']) {
        await p.evaluate(s => {
          const R = S.R;
          basta(R);
          if (s === 'turno') R.fr = [0, 1, 2].map(() => ({ x: 0, y: 103.4, n: 20, m: 3, p: 60, z: 60 }));
          if (s === 'leg') R.top = R.sq[0];
          if (s === 'fine') R.vince = [R.sq[0]];
          R.quando = Date.now();
          R.s = s;
          R.mosse++;
          render({});
        }, s);
        await att(120);
        const r = await p.evaluate(() => {
          const e = document.scrollingElement,
            fuori = [...document.querySelectorAll('#app .fredx *,#app .frefine *,#app .btn')].filter(e => {
              const q = e.getBoundingClientRect();
              return q.width && (q.right > innerWidth + 1 || q.left < -1);
            }).length;
          return [e.scrollHeight - innerHeight, e.scrollWidth - innerWidth, fuori];
        });
        // alla fine, in trenta, l'elenco può scorrere
        T(`${nome}, ${s}: ci sta tutto`, (r[0] <= 2 || (s === 'fine' && (n > 12 || vp.height < 700))) && r[1] <= 0 && !r[2], r);
        if (s === 'turno') await p.screenshot({ path: `${OUT}frecce_${nome.replace(/\W/g, '')}.png` });
      }
      await p.context().close();
    };
    await Promise.all([
      una('TV in 3', { width: 1920, height: 1080 }, 3, { m: '501', al: 5 }),
      una('TV in 30', { width: 1920, height: 1080 }, 30, { m: 'punti', sq: 0 }),
      una('portatile, squadre', { width: 1366, height: 768 }, 30, { m: '501', sq: 1, al: 5 }),
      una('TV bassa', { width: 1280, height: 620 }, 6, { m: '301', sq: 0 }),
      una('TV in 7', { width: 1920, height: 1080 }, 7, { m: 'punti', sq: 0 }),
      una('TV in 8, si beve', { width: 1366, height: 768 }, 8, { m: '301', sq: 0 }, () => {
        S.sorso.frecce = 1;
        S.people.forEach(q => (q.beve = true));
      }),
      una('Cricket in 12', { width: 1920, height: 1080 }, 12, { m: 'cricket', sq: 0 }, cricket),
      una('tablet', { width: 820, height: 1180 }, 5, { m: 'cricket', sq: 0 }, cricket),
    ]);
  };
  await Promise.all(Object.entries({ bersaglio, regole, telefono, senza, misure }).map(([k, f]) => fa(k) && f()));
  await b.close();
  console.log(`\n${ok} a posto, ${L.err.length} errori`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
