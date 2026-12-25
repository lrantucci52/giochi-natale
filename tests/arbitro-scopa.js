// Arbitro indipendente di scopa e scopone: tiene la partita per conto suo, con regole scritte da capo, e confronta ogni passo con il sito.
// Mani a caso e mani truccate (denari tutti da una parte, tavole piene), mosse vietate, tutte le varianti. node arbitro-scopa.js 200
const L = require('./lib');
(async () => {
  const b = await L.chromium.launch();
  const p = await L.tv(b, { clock: false });
  p.on('pageerror', e => console.log('PE', e.message));
  const r = await p.evaluate(
    async ([N]) => {
      const err = [],
        stat = {
          partite: 0,
          mani: 0,
          giocate: 0,
          scope: 0,
          scelte: 0,
          scopaTolta: 0,
          asso: 0,
          napole: 0,
          tuttiDenari: 0,
          pariCarte: 0,
          pariDenari: 0,
          pariPrim: 0,
          semeManca: 0,
          altraMano: 0,
          ridate: 0,
          vietate: 0,
          maxTav: 0,
          maxModi: 0,
        };
      const pick = a => a[Math.floor(Math.random() * a.length)],
        val = c => (c % 10) + 1,
        seme = c => (c / 10) | 0;
      // tutti i sottoinsiemi della tavola, uno per uno
      const modi = (tav, c, as) => {
        const v = val(c),
          pari = tav.filter(x => val(x) === v);
        if (pari.length) return pari.map(x => [x]);
        if (as && v === 1) return tav.length ? [tav.slice()] : [];
        const out = [];
        for (let m = 1; m < 1 << tav.length; m++) {
          let s = 0,
            l = [];
          for (let i = 0; i < tav.length; i++)
            if ((m >> i) & 1) {
              s += val(tav[i]);
              l.push(tav[i]);
            }
          if (s === v) out.push(l);
        }
        return out;
      };
      const key = l => [...l].sort((a, b) => a - b).join('-');
      const PR = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 8: 10, 9: 10, 10: 10 };
      const conto = (pre, sco, re) => {
        const q = pre.length,
          pt = Array(q).fill(0),
          uno = (v, s) => {
            const m = Math.max(...v),
              w = v.flatMap((x, i) => (x === m ? [i] : []));
            if (m > 0 && w.length === 1) pt[w[0]]++;
            else if (s) stat[s]++;
          };
        uno(
          pre.map(l => l.length),
          'pariCarte',
        );
        uno(
          pre.map(l => l.filter(c => seme(c) === 0).length),
          'pariDenari',
        );
        pre.forEach((l, i) => {
          if (l.includes(6)) pt[i]++;
          if (re.rb && l.includes(9)) pt[i]++;
          pt[i] += sco[i];
        });
        uno(
          pre.map(l => {
            let t = 0;
            for (let s = 0; s < 4; s++) {
              const d = l.filter(c => seme(c) === s).map(c => PR[val(c)]);
              if (!d.length) {
                stat.semeManca++;
                return 0;
              }
              t += Math.max(...d);
            }
            return t;
          }),
          'pariPrim',
        );
        let tutti = -1;
        if (re.nap)
          pre.forEach((l, i) => {
            if (l.includes(0) && l.includes(1) && l.includes(2)) {
              let n = 3;
              for (const d of [3, 4, 5, 6, 7, 8, 9]) {
                if (!l.includes(d)) break;
                n++;
              }
              pt[i] += n;
              stat.napole++;
              if (n === 10) {
                tutti = i;
                stat.tuttiDenari++;
              }
            }
          });
        return { pt, tutti };
      };
      const mix0 = window.mix;
      for (let g = 0; g < N; g++) {
        const gi = g % 6 === 5 || g % 6 === 4 ? 'scopone' : 'scopa',
          n = gi === 'scopone' ? 4 : [2, 3, 4, 6][g % 6];
        S.people = [];
        S.teams = [];
        S.phones = {};
        for (let i = 0; i < n; i++) S.people.push({ id: 'q' + i, name: 'P' + i, pts: 0, f: 1, av: [1, 1] });
        const opt = {
          n,
          m: pick([1, 11, 16, 21]),
          as: pick([0, 0, 1, 2]),
          nap: pick([0, 1]),
          rb: pick([0, 1]),
          ...(gi === 'scopone' ? { d: pick([9, 10]), ul: pick([0, 1]) } : {}),
        };
        S.tav = { ...(S.tav || {}), [gi]: { ...opt } };
        S.view = 'game';
        const R = (S.R = { g: gi, id: ++S.bn, s: 'gioco', po: S.people.map(x => x.id), cop: n > 3, tifo: {}, primo: null });
        const no = m => {
          if (err.length < 40) err.push(`g${g} ${gi} n${n} ${JSON.stringify(opt)} m${R.nr}: ${m}`);
        };
        G[gi].via(R);
        R.s = 'gioco';
        const lato = k => (n > 3 ? k % 2 : k),
          nl = n > 3 ? 2 : n,
          x10 = gi === 'scopone' && opt.d === 10,
          ultOk = x10 && opt.ul,
          q = gi === 'scopa' ? 3 : x10 ? 10 : 9;
        let tot = Array(nl).fill(0),
          maz = null,
          passi = 0,
          fatto = false;
        while (!fatto && passi++ < 60) {
          // si apre una mano
          stat.mani++;
          if (R.s !== 'gioco' || R.p !== 'tira') {
            no('la mano non comincia ' + R.s + R.p);
            break;
          }
          if (maz != null && R.maz !== (maz + 1) % n) no('mazziere');
          maz = R.maz;
          if (R.t !== (maz + 1) % n) no('comincia chi non deve');
          if (R.tav.length !== (x10 ? 0 : 4)) no('tavola iniziale ' + R.tav.length);
          if (R.tav.filter(c => val(c) === 10).length > 2) no('tre re in tavola');
          if (R.mani.some(h => h.length !== q)) no('carte date');
          const giri = gi === 'scopa' ? 36 / (3 * n) : 1;
          if (R.mz.length !== 40 - R.tav.length - q * n) no('mazzo ' + R.mz.length);
          // mani truccate: così escono napole, tavole piene e pareggi che a caso non capitano
          const tr = Math.random();
          if (tr < 0.25) {
            const tutte = [...R.tav, ...R.mani.flat(), ...R.mz];
            const ord = tutte
              .slice()
              .sort(
                (a, b) =>
                  (tr < 0.12 ? (a < 10 ? 0 : 1) - (b < 10 ? 0 : 1) : val(a) - val(b)) +
                  (Math.random() - 0.5) * (tr < 0.12 ? 1.1 : 6),
              );
            let z = 0;
            if (tr < 0.12) {
              // i denari alla stessa parte
              const ms = R.mani.map((_, k) => k);
              const A = ord.filter(c => c < 10),
                B = mix(ord.filter(c => c > 9));
              const tv = R.tav.length;
              R.tav = B.splice(0, tv);
              R.mani = ms.map(k =>
                Array.from({ length: q }, () => (lato(k) === 0 && A.length ? A.shift() : (B.shift() ?? A.shift()))),
              );
              R.mz = mix([...A, ...B]);
            } else {
              const tv = R.tav.length;
              let T = ord.splice(0, tv);
              R.mz = mix(ord.splice(0, R.mz.length));
              R.tav = T;
              const o = mix(ord);
              R.mani = R.mani.map(() => o.splice(0, q));
            }
            R.sl = Object.fromEntries(R.tav.map((c, i) => [c, i]));
            if (new Set([...R.tav, ...R.mani.flat(), ...R.mz]).size !== 40) no('trucco sbagliato');
          }
          let tav = R.tav.slice(),
            H = R.mani.map(h => h.slice()),
            mz = R.mz.slice(),
            pre = Array.from({ length: nl }, () => []),
            sco = Array(nl).fill(0),
            t = R.t,
            ult = null,
            fatte = 0;
          const inGioco = 40 - tav.length;
          let giro = 1;
          for (;;) {
            if (R.p !== 'tira') {
              no('fase ' + R.p);
              break;
            }
            if (R.t !== t) {
              no(`tocca a ${R.t} per me ${t}`);
              break;
            }
            if (key(R.tav) !== key(tav)) {
              no('tavola diversa');
              break;
            }
            if (R.mani.some((h, k) => key(h) !== key(H[k]))) {
              no('mani diverse');
              break;
            }
            if (new Set(tav.map(c => R.sl[c])).size !== tav.length || tav.some(c => !(R.sl[c] >= 0)))
              no('due carte nello stesso posto');
            stat.maxTav = Math.max(stat.maxTav, tav.length);
            // tutte le carte in mano: i modi del sito e i miei
            for (const c of H[t]) {
              const a = scoModi(R, c).map(key).sort(),
                m = modi(tav, c, opt.as).map(key).sort();
              if (a.join('|') !== m.join('|')) no(`modi ${c} su ${tav}: ${a} per me ${m}`);
              stat.maxModi = Math.max(stat.maxModi, m.length);
            }
            // mosse vietate
            if (Math.random() < 0.08) {
              stat.vietate++;
              const f = JSON.stringify([R.t, R.tav, R.mani, R.prese]);
              const fuori = [...mz, ...H.flatMap((h, k) => (k === t ? [] : h)), ...tav];
              if (fuori.length) scoGioca(R, pick(fuori), 0);
              const dop = H[t].find(c => scoModi(R, c).length > 1);
              if (dop != null) {
                scoGioca(R, dop, 99);
                scoGioca(R, dop);
                R.sce = null;
              }
              if (JSON.stringify([R.t, R.tav, R.mani, R.prese]) !== f || R.p !== 'tira') no('accettata una mossa vietata');
            }
            // la scelta: a caso, con più voglia di prendere, oppure il computer del sito
            let c, i;
            const x = Math.random();
            if (x < 0.3) {
              const o = scoPensa(R);
              c = o.c;
              i = o.i;
            } else {
              const pr = H[t].filter(y => modi(tav, y, opt.as).length);
              c = x < 0.8 && pr.length ? pick(pr) : pick(H[t]);
              const M = scoModi(R, c);
              i = M.length > 1 ? Math.floor(Math.random() * M.length) : undefined;
            }
            const M = scoModi(R, c),
              mia = M.length ? M[M.length > 1 ? i : 0] : [];
            if (M.length > 1) stat.scelte++;
            if (M.length > 1 && i == null) {
              no('il computer non sceglie');
              break;
            }
            const miei = modi(tav, c, opt.as);
            if (M.length && !miei.some(m => key(m) === key(mia))) no('presa non mia');
            fatte++;
            const ultima = fatte === inGioco,
              tutta = mia.length && mia.length === tav.length,
              k = t;
            const sc = !!tutta && !(ultima && !ultOk) && !(opt.as === 1 && val(c) === 1);
            if (tutta && ultima && !ultOk) stat.scopaTolta++;
            if (opt.as && val(c) === 1 && mia.length > 1) stat.asso++;
            const pe = scoPerche(R, c);
            if (M.length === 1 && (pe === 'Prende tutto: è scopa!') !== sc) no('spiegazione ' + pe);
            scoGioca(R, c, i);
            stat.giocate++;
            H[t] = H[t].filter(y => y !== c);
            if (mia.length) {
              if (R.p !== 'presa') {
                no('non prende');
                break;
              }
              if (!!R.gi.sc !== sc) no(`scopa ${R.gi.sc} per me ${sc}`);
              G[gi].end(R);
              pre[lato(k)].push(...mia, c);
              tav = tav.filter(y => !mia.includes(y));
              ult = k;
              if (sc) {
                sco[lato(k)]++;
                stat.scope++;
              }
            } else tav.push(c);
            t = (t + 1) % n;
            if (R.prese.some((l, j) => key(l) !== key(pre[j]) || R.sco[j].length !== sco[j])) {
              no('prese diverse');
              break;
            }
            if (H.every(h => !h.length)) {
              if (mz.length) {
                giro++;
                if (R.mani.some(h => h.length !== 3) || R.mz.length !== mz.length - 3 * n || key(R.tav) !== key(tav))
                  no('secondo giro');
                const s = [...R.mani.flat(), ...R.mz];
                if (key(s) !== key(mz)) no('carte del mazzo');
                H = R.mani.map(h => h.slice());
                mz = R.mz.slice();
              } else break;
            }
          }
          if (err.length > 30) return { err, stat };
          if (giro !== giri) no(`giri ${giro} per me ${giri}`);
          if (tav.length) {
            if (R.p !== 'resto') no('resto ' + R.p);
            G[gi].end(R);
            if (ult != null) pre[lato(ult)].push(...tav);
          }
          if (R.p !== 'conta') {
            no('conta ' + R.p);
            break;
          }
          if (R.prese.some((l, j) => key(l) !== key(pre[j]))) no('ultime carte');
          if ((ult != null && new Set(pre.flat()).size !== 40) || (ult != null && pre.flat().length !== 40)) no('non sono 40');
          const re = { nap: opt.nap, rb: opt.rb },
            { pt, tutti } = conto(pre, sco, re);
          if (R.punti.join() !== pt.join()) no(`punti ${R.punti} per me ${pt} prese ${JSON.stringify(pre)} scope ${sco}`);
          if (R.voci.some(v => v.pari != null && v.pari !== v.p.every(x => !x))) no('scritta pari');
          tot = tot.map((x, j) => x + pt[j]);
          G[gi].end(R);
          if (R.tot.join() !== tot.join()) no('totali');
          const m = Math.max(...tot),
            pr = tot.flatMap((x, j) => (x === m ? [j] : []));
          const fine = tutti >= 0 ? tutti : m >= opt.m && pr.length === 1 ? pr[0] : null;
          if (fine != null) {
            fatto = true;
            if (R.s !== 'fine' || R.vince !== fine) no(`vince ${R.vince} per me ${fine}`);
          } else {
            if (R.s !== 'gioco' || R.p !== 'dopo') no('doveva continuare');
            if (m >= opt.m) stat.altraMano++;
            G[gi].end(R);
          }
        }
        if (!fatto) no('non finisce');
        stat.partite++;
      }
      return { err, stat };
    },
    [+process.argv[2] || 60],
  );
  console.log(JSON.stringify(r.stat));
  console.log(r.err.slice(0, 15).join('\n'));
  console.log('ERRORI', r.err.length);
  await b.close();
})();
