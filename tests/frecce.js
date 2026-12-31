// Freccette: quanto vale ogni punto, regole rifatte a parte su partite a caso, il tiro con giocatori finti di tre bravure, lancio vero dal telefono, senza telefoni, chi se ne va, misure.
// SOLO=bersaglio,tiro,regole,telefono,senza,misure (si possono lanciare insieme: ogni parte apre la sua TV)
const L = require('./lib'),
  OUT = __dirname + '/out/';
const { note, att } = L,
  fa = x => (process.env.SOLO || 'bersaglio,tiro,regole,telefono,senza,misure').split(',').includes(x);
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

  // il tiro: la barra dice il vero, il tocco vale per quello che si vede, e chi è bravo vince di più senza che sia scontato
  const tiro = async () => {
    const p = await tv();
    const r = await p.evaluate(() => {
      const no = [];
      // i colori della barra, contro l'arbitro
      for (let x = -186; x <= 186; x += 1.7) {
        const B = Tiro.bande(x);
        if (B[0][0] !== -Tiro.ALTO || B.at(-1)[1] !== Tiro.ALTO || B.some((b, i) => i && b[0] !== B[i - 1][1]))
          no.push(['buchi', x]);
        for (const [a, b, c] of B)
          for (let y = a + 0.25; y < b; y += 0.5) {
            const d = Arbitro.vale(x, y),
              pari = Arbitro.GIRO.indexOf(d[0]) % 2 === 0,
              vero = !d[0]
                ? 'fuori'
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
                      : 'crema';
            if (vero !== c && Arbitro.filo(x, y) > 0.01) no.push(['colore', x, y, c, vero]);
          }
      }
      // la stessa velocità su uno schermo lento e su uno veloce, senza salti dopo una pausa, e più svelta per chi aspetta
      const corri = (ms, passo) => {
        const t = Object.assign(Tiro.nuovo(), { p: 0 });
        for (let o = 1000; o <= 1000 + ms; o += passo) Tiro.passo(t, o, 'normale');
        return t.p;
      };
      const [a, b] = [corri(4000, 1000 / 120), corri(4000, 1000 / 24)];
      if (Math.abs(a - b) > 0.12) no.push(['velocità diversa', a, b]);
      const lungo = corri(20000, 10) - corri(19000, 10),
        subito = corri(1000, 10);
      if (lungo / subito < 1.4) no.push(['chi aspetta non ha fretta', subito, lungo]);
      const t = Tiro.nuovo();
      Tiro.passo(t, 1000, 'normale');
      const p0 = t.p;
      Tiro.passo(t, 9000, 'normale');
      if (t.p - p0 > 0.1) no.push(['salto dopo una pausa', t.p - p0]);
      return { quanti: no.length, no: no.slice(0, 5) };
    });
    T('la barra ha i colori giusti su ogni riga, e la velocità non dipende dallo schermo', !r.quanti, r);
    const g = await p.evaluate(() => {
      const caso = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
      // un tiro vero, fotogramma per fotogramma: si tocca quando passa sul bersaglio, con lo sbaglio della mano (in ms)
      const uno = (liv, sd, [mx, my]) => {
        const t = Tiro.nuovo();
        let ora = 1000;
        for (;;) {
          const g = t.f ? my : mx,
            V = [];
          let prima = null,
            quando = null;
          for (let k = 0; quando == null || k < quando; k++) {
            ora += 16.7;
            Tiro.passo(t, ora, liv);
            V.push([ora, t.p]);
            const v = t.f ? Tiro.y(t.p) : Tiro.x(t.p);
            // non si tocca appena parte: serve il tempo di vederla arrivare
            if (quando == null && k > 25 && prima != null && (prima - g) * (v - g) <= 0) {
              quando = k + 12;
              // l’istante esatto in cui ci passa sopra, più lo sbaglio
              var tocco = ora - (16.7 * (v - g)) / (v - prima) + 8 + caso() * sd;
            }
            prima = v;
          }
          t.visti = V;
          const r = Tiro.ferma(t, tocco);
          if (r) return Bersaglio.vale(...Bersaglio.posa(...r));
        }
      };
      const M = { bravo: 16, medio: 28, scarso: 45 },
        T20 = Bersaglio.mira(20, 3),
        esce = {};
      for (const liv of ['facile', 'normale', 'difficile'])
        for (const m in M) {
          const L = Array.from({ length: 1500 }, () => uno(liv, M[m], T20));
          esce[`${liv} ${m}`] = {
            L: L.map(d => d.p),
            t20: L.filter(d => d.p === 60).length / 15,
            turno: Math.round(somma(L.map(d => d.p)) / 500),
          };
        }
      // la partita Veloce: nove freccette a testa
      const sfida = (liv, a, b) => {
        const A = esce[`${liv} ${a}`].L,
          B = esce[`${liv} ${b}`].L,
          nove = L => somma(Array.from({ length: 9 }, () => L[Math.floor(Math.random() * L.length)]));
        let v = 0;
        for (let i = 0; i < 4000; i++) {
          const [x, y] = [nove(A), nove(B)];
          v += x > y ? 1 : x === y ? 0.5 : 0;
        }
        return Math.round(v / 40);
      };
      const o = { bm: sfida('normale', 'bravo', 'medio'), ms: sfida('normale', 'medio', 'scarso') };
      for (const k in esce) o[k] = [Math.round(esce[k].t20), esce[k].turno];
      return o;
    });
    console.log('    triplo 20 su cento e punti a turno:', JSON.stringify(g));
    T('chi è bravo vince di più, ma non sempre', g.bm >= 70 && g.bm <= 95 && g.ms >= 70 && g.ms <= 95, g);
    T(
      'il triplo 20 non è scontato neanche per i bravi, e gli altri lo prendono ogni tanto',
      g['normale bravo'][0] < 55 && g['normale bravo'][0] > 25 && g['normale scarso'][0] > 3 && g['normale scarso'][0] < 18,
      g,
    );
    T(
      'Facile è più facile e Difficile più difficile',
      ['bravo', 'medio', 'scarso'].every(
        m => g[`facile ${m}`][1] > g[`normale ${m}`][1] && g[`normale ${m}`][1] > g[`difficile ${m}`][1],
      ),
      g,
    );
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
  // un tiro vero: si tocca (qui con il mouse) quando la freccetta, o la potenza, passa dove si vuole
  const tocca = async (f, meta) => {
    await f.waitForFunction(() => Lancio.puo?.() && Lancio.lato && Lancio.t.visti.length);
    const q = await f.locator('.fretira').boundingBox();
    await f.mouse.move(q.x + q.width / 2, q.y + q.height / 2);
    await f.evaluate(
      meta =>
        new Promise(ok => {
          let u = null;
          const passo = () => {
            const t = Lancio.t,
              v = t.f ? Tiro.y(t.p) : Tiro.x(t.p);
            if (u != null && (u - meta) * (v - meta) <= 0) return ok();
            u = v;
            requestAnimationFrame(passo);
          };
          passo();
        }),
      meta,
    );
    await f.mouse.down();
    await f.mouse.up();
  };
  const lancia = async (f, x, y) => {
    await tocca(f, x);
    await f.waitForFunction(() => Lancio.t.f === 1);
    await att(200); // un secondo tocco attaccato al primo non conta
    await tocca(f, y);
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
    // la TV mostra la stessa freccetta, nello stesso punto
    const insieme = async () => {
      const [a, z] = await Promise.all([
        F[io].evaluate(() => [Lancio.t.f, Lancio.t.x, Lancio.t.p, performance.timeOrigin + performance.now()]),
        p.evaluate(() => [Pedana.t.f, Pedana.t.x, Pedana.t.p, performance.timeOrigin + performance.now()]),
      ]);
      return { a, z, scarto: Math.abs(a[2] - z[2] - (a[3] - z[3]) / 1300) };
    };
    await att(1500);
    const m1 = await insieme();
    T(
      'sulla TV la freccetta si muove come sul telefono',
      !m1.a[0] && !m1.z[0] && m1.scarto < 0.15 && (await p.evaluate(() => !Pedana.mano.hidden && !Pedana.riga.hidden)),
      m1,
    );
    // quello che si vede nell'istante del tocco è quello che vale
    const istante = () =>
      F[io].evaluate(
        () =>
          new Promise(ok =>
            requestAnimationFrame(() =>
              setTimeout(() => {
                const b = Lancio.bordo.getBoundingClientRect(),
                  r = Lancio.riga.getBoundingClientRect(),
                  f = Lancio.t.f,
                  B = Lancio.barra.getBoundingClientRect(),
                  q = Lancio.barra.lastElementChild.getBoundingClientRect(),
                  vede = f
                    ? ((B.bottom - (q.top + q.height / 2)) / B.height) * 400 - 200
                    : ((r.left + r.width / 2 - b.left - b.width / 2) / b.width) * 456;
                for (const t of ['pointerdown', 'pointerup'])
                  Lancio.zona.dispatchEvent(new PointerEvent(t, { isPrimary: true, bubbles: true }));
                ok([f, vede, f ? schermo.my || Lancio.fatto : Lancio.t.x]);
              }, 9),
            ),
          ),
      );
    // al massimo un fotogramma di differenza: quanto si muove in un sessantesimo di secondo
    const i1 = await istante();
    T('la direzione è quella che si vedeva al tocco', !i1[0] && Math.abs(i1[1] - i1[2]) < 6, i1);
    // un tocco doppio non lancia per sbaglio
    await F[io].evaluate(() => {
      for (const t of ['pointerdown', 'pointerup'])
        Lancio.zona.dispatchEvent(new PointerEvent(t, { isPrimary: true, bubbles: true }));
    });
    await att(700);
    const m2 = await insieme();
    T(
      'due tocchi attaccati contano una volta, e la TV mostra la potenza',
      m2.a[0] === 1 &&
        m2.z[0] === 1 &&
        Math.abs(m2.a[1] - m2.z[1]) < 0.1 &&
        m2.scarto < 0.2 &&
        (await p.evaluate(() => S.R.s === 'tira' && Pedana.barra.classList.contains('su'))),
      m2,
    );
    const i2 = await istante();
    await fino(p, () => S.R.fr.length > 0);
    const d2 = await p.evaluate(() => S.R.fr[0]);
    T(
      'la freccetta si pianta sulla riga scelta, all’altezza della barra',
      Math.abs(d2.x - i1[2]) < 2.7 && Math.abs(d2.y - i2[1]) < 8,
      [i1, i2, d2],
    );
    await fino(p, () => S.R.s !== 'vola');
    // due tiri mirati: prima il triplo 20, poi il doppio 3 in basso
    const dove = [];
    for (const [x, y] of [
      [0, 103.4],
      [0, -166],
    ]) {
      await lancia(F[io], x, y);
      await fino(p, n => S.R.fr.length > n, dove.length + 1);
      dove.push(await p.evaluate(() => S.R.fr.at(-1)));
      if (dove.length < 2) {
        await att(700);
        await F[io].screenshot({ path: OUT + 'frecce_tel.png' });
      }
      await fino(p, () => S.R.s !== 'vola');
    }
    // il mouse finto arriva con qualche centesimo di ritardo
    T(
      'si pianta dove si voleva',
      Math.abs(dove[0].x) < 25 && Math.abs(dove[0].y - 103) < 45 && Math.abs(dove[1].x) < 25 && dove[1].y < -115,
      dove,
    );
    const conto = await p.evaluate(() => [S.R.pt[S.R.sq[S.R.t]], S.R.fr.map(d => d.p)]);
    T('i punti tolti sono quelli delle tre freccette', conto[0] === 301 - conto[1].reduce((a, x) => a + x, 0), conto);
    // da ogni parte del bersaglio, fino al bordo: arriva proprio dove dice il telefono, e i doppi si prendono
    const giro = await F[io].evaluate(() => {
      const no = [];
      for (let n = 1; n < 21; n++)
        for (const m of [1, 2, 3]) {
          const [x, y] = Bersaglio.mira(n, m),
            t = Tiro.nuovo(null);
          t.visti = [[0, (x / Tiro.FINO + 1) / 2]];
          Tiro.ferma(t);
          t.visti = [[0, (y / Tiro.ALTO + 1) / 2]];
          const detto = Tiro.ferma(t).map(v => Math.round(v * 10)),
            d = Bersaglio.vale(...detto.map(v => v / 10));
          if (d.n !== n || d.m !== m) no.push([n, m, detto]);
        }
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
    // anche con la tastiera
    await F[lui].waitForFunction(() => Lancio.puo() && Lancio.t.visti.length > 3);
    await F[lui].focus('.fretira');
    await F[lui].keyboard.press('Enter');
    await F[lui].waitForFunction(() => Lancio.t.f === 1 && Lancio.t.visti.length > 9);
    await F[lui].keyboard.press('Enter');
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
      '«Fai da qui» fa muovere la freccetta sulla TV',
      await fino(p, () => !!document.querySelector('#app [data-a=freF]') && !Pedana.riga.hidden),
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
    await fino(p, () => !Pedana.riga.hidden);
    const no = [];
    // al massimo un fotogramma di differenza. Quello che si vede, letto tra un fotogramma e l'altro, e nello stesso istante il pulsante
    const premi = () =>
      p.evaluate(
        () =>
          new Promise(ok =>
            requestAnimationFrame(() =>
              setTimeout(() => {
                const q = Pedana.e.getBoundingClientRect(),
                  r = Pedana.riga.getBoundingClientRect(),
                  B = Pedana.barra.getBoundingClientRect(),
                  t = Pedana.barra.lastElementChild.getBoundingClientRect(),
                  x = ((r.left + r.width / 2 - q.left - q.width / 2) / q.width) * 456,
                  y = ((B.bottom - t.top - t.height / 2) / B.height) * 400 - 200;
                document.querySelector('#app [data-a=freF]').click();
                const d = S.R.fr.at(-1);
                ok({ x, y, fx: S.R.fx, s: S.R.s, d: d && [d.x, d.y] });
              }, 9),
            ),
          ),
      );
    for (let k = 0; k < 6; k++) {
      await fino(p, () => S.R.s === 'tira' && S.R.fx == null && !Pedana.riga.hidden);
      await att(250 + Math.random() * 900);
      const r1 = await premi();
      if (r1.s !== 'tira' || Math.abs(r1.x - r1.fx) > 5.5) no.push(['di lato', r1]);
      await fino(p, () => Pedana.t.f === 1 && Pedana.t.visti.length > 2);
      await att(250 + Math.random() * 900);
      const r2 = await premi();
      if (
        r2.s !== 'vola' ||
        Math.abs(r2.x - r1.fx) > 0.5 ||
        (Math.hypot(r1.fx, r2.y) < 205 && Math.hypot(r2.d[0] - r1.fx, r2.d[1] - r2.y) > 8)
      )
        no.push(['dove è arrivata', r1, r2]);
      await fino(p, () => S.R.s !== 'vola');
    }
    T('senza telefoni la freccetta va dove dicono riga e barra', !no.length, no);
    await fino(p, () => S.R.s === 'tira');
    // col telecomando a puntatore vale quando si preme, non quando si lascia; e se il dito scivola via non si riprova
    const b1 = await p.locator('#app [data-a=freF]').boundingBox();
    await att(400);
    await p.mouse.move(b1.x + 20, b1.y + 20);
    await p.mouse.down();
    await att(60);
    const giu = await p.evaluate(() => Tiro.x(Pedana.t.p));
    await att(500);
    await p.mouse.up();
    await fino(p, () => S.R.fx != null);
    const fx = await p.evaluate(() => S.R.fx);
    await att(500);
    await p.mouse.down();
    await att(60);
    const giu2 = await p.evaluate(() => Tiro.y(Pedana.t.p));
    await p.mouse.move(5, 5);
    await p.mouse.up();
    await fino(p, () => S.R.s === 'vola');
    const su = await p.evaluate(() => S.R.fr.at(-1));
    T(
      'vale il momento in cui si preme, anche se il dito scivola via',
      Math.abs(giu - fx) < 5.5 && su && Math.abs(su.y - giu2) < 8,
      [giu, fx, giu2, su],
    );
    await fino(p, () => S.R.s === 'tira');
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
  await Promise.all(Object.entries({ bersaglio, tiro, regole, telefono, senza, misure }).map(([k, f]) => fa(k) && f()));
  await b.close();
  console.log(`\n${ok} a posto, ${L.err.length} errori`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => {
  console.log('CRASH', e);
  process.exit(1);
});
