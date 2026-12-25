// Arbitro indipendente del burraco: giochi validi, che cosa si può calare o scartare, pozzetti, chiusura e punti, riscritti da capo dal codice
// di gara e confrontati con il sito a ogni passo. Mosse buone, mosse a caso e mosse vietate. node arbitro-burraco.js 40
const L = require('./lib');
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false });
  p.on('pageerror', e => console.log('PE', e.message));
  const r = await p.evaluate(
    async ([N]) => {
      S.sound = false;
      const err = [],
        stat = {
          partite: 0,
          mani: 0,
          turni: 0,
          cala: 0,
          lega: 0,
          rifiutate: 0,
          volo: 0,
          scarto: 0,
          chiuse: 0,
          tallone: 0,
          stallo: 0,
          indietro: 0,
        },
        tipi = {},
        pick = a => a[Math.floor(Math.random() * a.length)],
        key = l => [...l].sort((a, b) => a - b).join('-'),
        // la carta: valore 0 jolly, 1 asso … 13 re; seme
        val = c => (c % 54 > 51 ? 0 : ((c % 54) % 13) + 1),
        sem = c => (c % 54 > 51 ? -1 : Math.floor((c % 54) / 13)),
        w = c => val(c) === 0 || val(c) === 2,
        pt = c => (val(c) === 0 ? 30 : val(c) === 2 ? 20 : val(c) === 1 ? 15 : val(c) > 7 ? 10 : 5);
      // IL GIOCO: si prova ogni posto possibile. Scala: posti da 1 (asso basso) a 14 (asso alto), al massimo una carta fuori posto, matta
      const gioco = C => {
        const n = C.length;
        if (n < 3) return null;
        let m = null;
        for (let v = 1; v < 14; v++) {
          if (v === 2) continue;
          const pari = C.filter(c => val(c) === v).length,
            altre = C.filter(c => val(c) !== v);
          if (pari > 1 && altre.length < 2 && altre.every(w)) m = { k: 'c', v, sp: altre.length, fila: pari };
        }
        if (n < 15)
          for (let s = 0; s < 4; s++)
            for (let da = 1; da + n - 1 < 15; da++) {
              // ogni posto vuole la sua carta; quello che manca lo prende una matta
              const resta = [...C],
                buchi = [];
              for (let q = da; q < da + n; q++) {
                const i = resta.findIndex(c => sem(c) === s && val(c) === (q === 14 ? 1 : q));
                if (i < 0) buchi.push(q);
                else resta.splice(i, 1);
              }
              if (buchi.length > 1 || resta.length !== buchi.length || !resta.every(w)) continue;
              if (n === buchi.length) continue;
              // pagat: l'asso sta sotto il due o sopra il re, due assi nella stessa scala no
              if (C.filter(c => val(c) === 1).length > 1) continue;
              // con le sole matte (due e jolly) non è un gioco
              if (C.every(w)) continue;
              const sp = buchi.length;
              // le più lunga fila senza la matta
              const fila = sp ? Math.max(buchi[0] - da, da + n - 1 - buchi[0]) : n;
              if (!m || sp < m.sp) m = { k: 's', s, sp, fila, n };
              else if (sp === m.sp && m.k === 's' && fila > m.fila) m.fila = fila;
            }
        return m && { ...m, n };
      };
      const premio = (g, gara) => {
        if (!g || g.n < 7) return 0;
        if (!g.sp) return !gara ? 200 : g.k === 'c' ? (g.n > 7 ? 250 : 200) : g.n > 12 ? 300 : 200;
        return gara && g.fila > 6 ? 150 : 100;
      };
      for (let g = 0; g < N; g++) {
        const n = 2 + (g % 3);
        S.people = [];
        S.teams = [];
        S.phones = {};
        for (let i = 0; i < n; i++) S.people.push({ id: 'q' + i, name: 'P' + i, pts: 0, f: 1, av: [1, 1] });
        const opt = { n, m: pick([1, 2, 1005, 2005]), ga: pick([0, 1]) };
        S.tav = { ...(S.tav || {}), burraco: { ...opt } };
        S.view = 'game';
        const R = (S.R = {
          g: 'burraco',
          id: ++S.bn,
          s: 'gioco',
          po: S.people.map(x => x.id),
          cop: n > 3,
          tifo: {},
          primo: null,
        });
        G.burraco.via(R);
        const no = m => err.length < 40 && err.push(`g${g} n${n} ${JSON.stringify(opt)} m${R.nr}: ${m}`);
        const nl = n > 3 ? 2 : n;
        let tot = Array(nl).fill(0),
          maz = null,
          fatto = false,
          giro = 0;
        while (!fatto && giro++ < 40) {
          stat.mani++;
          if (maz != null && R.maz !== (maz + 1) % n) no('mazziere');
          maz = R.maz;
          if (R.t !== (maz + 1) % n) no('comincia chi non deve');
          if (
            R.mani.some(h => h.length !== 11) ||
            key(R.poz.map(x => x.length)) !== (n === 3 ? '11-18' : '11-11') ||
            R.poz[0].length !== (n === 3 ? 18 : 11)
          )
            no('carte date');
          if (R.monte.length !== 1 || R.mz.length !== 108 - n * 11 - 1 - (n === 3 ? 29 : 22)) no('tallone');
          const tutte = [...R.mani.flat(), ...R.poz.flat(), ...R.monte, ...R.mz];
          if (tutte.length !== 108 || new Set(tutte).size !== 108) no('mazzo');
          // ogni tanto carte truccate: chi comincia ha già tutto per il burraco e il pozzetto, ma al primo giro non si chiude
          const trucco = Math.random() < 0.08;
          if (trucco) {
            const vuole = [...[2, 3, 4, 5, 6, 7, 8].map(x => 0 * 13 + x), 13 + 7, 26 + 7, 39 + 7, 54 + 13 + 7],
              dopo = [
                ...[9, 10, 11, 12, 13 + 2, 13 + 3, 13 + 4, 13 + 5, 13 + 6, 0, 26 + 10],
                ...[54, 55 + 13, 56 + 13, 57 + 13, 58 + 13, 59 + 13, 60 + 13],
              ],
              cima = 54 + 26 + 7;
            const lungo = R.poz[0].length,
              usate = [...vuole, ...dopo.slice(0, lungo), cima],
              altre = mix(tutte.filter(c => !usate.includes(c)));
            R.mani = R.mani.map((_, k) => (k === R.t ? [...vuole] : altre.splice(0, 11)));
            R.poz = [dopo.slice(0, lungo), altre.splice(0, 11)];
            R.monte = [altre.pop()];
            R.mz = [...altre, cima];
            if (
              new Set([...R.mani.flat(), ...R.poz.flat(), ...R.monte, ...R.mz]).size !== 108 ||
              R.mz.length !== 108 - n * 11 - 1 - (n === 3 ? 29 : 22)
            )
              no('trucco sbagliato');
            stat.trucchi = (stat.trucchi || 0) + 1;
          }
          // il mio tavolo
          let H = R.mani.map(h => [...h]),
            poz = R.poz.map(h => [...h]),
            monte = [...R.monte],
            mz = [...R.mz],
            lato = n > 3 ? [0, 1, 0, 1] : H.map((_, k) => k),
            giu = Array.from({ length: nl }, () => []),
            preso = Array(nl).fill(false),
            t = R.t,
            turni = 0,
            scambi = 0,
            fine = null,
            chi = null,
            solo = null;
          const cieco = new Set(),
            // una mano corta: così si arriva spesso al pozzetto e alla chiusura
            corta = Math.random() < 0.3,
            // una smazzata lunga, quasi senza calare: si arriva in fondo al tallone
            lunga = !corta && !trucco && Math.random() < 0.35;
          const pari = dove => {
            if (R.mani.some((h, k) => key(h) !== key(H[k]))) return (no('mani diverse ' + dove), false);
            if (key(R.monte) !== key(monte) || R.mz.length !== mz.length) return (no('monte o tallone ' + dove), false);
            for (let l = 0; l < nl; l++)
              if (R.giu[l].map(x => key(x.L)).join('|') !== giu[l].map(key).join('|')) return (no('giochi ' + dove), false);
            if (R.li.join() !== lato.join()) return (no('lati ' + dove), false);
            if (R.pz.some((x, l) => (x != null) !== preso[l])) return (no('pozzetti ' + dove), false);
            if (Object.keys(R.cieco).map(Number).sort().join() !== [...cieco].sort().join())
              return (no(`chi non guarda ${dove}: ${Object.keys(R.cieco)} per me ${[...cieco]}`), false);
            return true;
          };
          const prendi = k => {
            H[k] = poz.shift();
            if (n === 3 && solo == null) {
              solo = k;
              const [a, b] = [0, 1, 2].filter(x => x !== k);
              giu[a] = [...giu[a], ...giu[b]];
              giu[b] = [];
              lato[b] = a;
            }
            preso[lato[k]] = true;
          };
          let passi = 0;
          while (!fine && passi++ < 4000) {
            if (R.p !== 'tira' || R.t !== t) {
              no(`tocca a ${R.t} (${R.p}) per me ${t}`);
              break;
            }
            stat.turni++;
            cieco.delete(t);
            if (!pari('inizio turno')) break;
            const l = () => lato[t],
              bur = () => giu[l()].some(x => x.length > 6);
            // vietato fare qualcosa prima di pescare
            if (Math.random() < 0.05) {
              burScarta(R, H[t][0]);
              burGiu(R, H[t].slice(0, 3));
              if (!pari('prima di pescare')) break;
            }
            // pesca
            let sola = null,
              ultimo = false,
              calato = false;
            const dalMonte =
              !!monte.length && !(trucco && !turni) && (Math.random() < (lunga ? 0.03 : 0.3) || (!lunga && burPrendeMonte(R)));
            if (dalMonte) {
              sola = monte.length === 1 ? monte[0] : null;
              H[t].push(...monte);
              monte = [];
              burPesca(R, 'm');
            } else {
              H[t].push(mz.pop());
              if (mz.length === 2) ultimo = true;
              burPesca(R, 't');
            }
            burPesca(R, 't'); // due volte non si può
            if (!pari('dopo la pesca')) break;
            // si può ancora scartare c con questa mano?
            const scartabile = (c, h, b = bur()) => {
              if (c === sola && !h.some(x => x !== c && (x % 54 === c % 54 || (val(x) === 0 && val(c) === 0)))) return false;
              if (h.length > 1 || !preso[l()]) return true;
              return b && !w(c) && turni >= n - 1;
            };
            // la mano dopo avere calato va bene?
            const vaBene = (h, b) => {
              if (h.length > 1) return true;
              if (!h.length) return !preso[l()];
              if (preso[l()] && !b) return false;
              return scartabile(h[0], h, b);
            };
            const foto = { H: [...H[t]], giu: giu[l()].map(x => [...x]) };
            let volato = false;
            const prova = (carte, i) => {
              const G = giu[l()],
                nuovo = i == null ? carte : [...G[i], ...carte],
                x = gioco(nuovo),
                prima = i == null ? null : gioco(G[i]),
                resto = H[t].filter(c => !carte.includes(c));
              let si = !!x && (i == null || x.k === prima.k) && carte.length > 0;
              if (si && i == null && x.k === 'c' && G.some(q => gioco(q).k === 'c' && gioco(q).v === x.v)) si = false;
              if (si && !vaBene(resto, bur() || nuovo.length > 6)) si = false;
              const mosse = R.mosse;
              burGiu(R, carte, i ?? null);
              if (R.mosse > mosse !== si)
                return (
                  no(
                    `${si ? 'rifiutata' : 'accettata'} ${carte.map(c => val(c) + '/' + sem(c))} su ${i == null ? 'niente' : G[i].map(c => val(c) + '/' + sem(c))} mano ${resto.length} poz ${preso[l()]}`,
                  ),
                  false
                );
              if (!si) {
                stat.rifiutate++;
                return true;
              }
              calato = true;
              i == null ? stat.cala++ : stat.lega++;
              if (i == null) G.push(nuovo);
              else G[i] = nuovo;
              H[t] = resto;
              if (!resto.length) {
                stat.volo++;
                prendi(t);
                volato = true;
                sola = null;
              }
              return pari('dopo avere calato');
            };
            let ok = true,
              mia = 0;
            while (ok && mia++ < (lunga ? 1 : 30)) {
              const x = Math.random();
              if (x < 0.62) {
                const q = burProssima(R, t);
                if (!q) {
                  if (Math.random() < (trucco && !turni ? 0.05 : 0.5)) break;
                  continue;
                }
                ok = prova(q.carte, q.i);
              } else if (x < 0.8 && giu[l()].length)
                ok = prova(mix([...H[t]]).slice(0, Math.random() < 0.85 ? 1 : 2), Math.floor(Math.random() * giu[l()].length));
              else {
                // tre o più carte: a caso, oppure dello stesso numero o seme con in mezzo le matte
                const c0 = pick(H[t]),
                  amici = H[t].filter(c => w(c) || val(c) === val(c0)),
                  semi = H[t].filter(c => w(c) || (sem(c) === sem(c0) && Math.abs(val(c) - val(c0)) < 5)),
                  da = pick([amici, semi, semi, H[t]]);
                ok = prova(mix([...da]).slice(0, 3 + (Math.random() < 0.3 ? 1 + Math.floor(Math.random() * 4) : 0)), null);
              }
              if (corta && H[t].length < 3) break;
              // indietro
              if (ok && !volato && calato && Math.random() < 0.04) {
                stat.indietro++;
                burIndietro(R);
                H[t] = [...foto.H];
                giu[l()] = foto.giu.map(x => [...x]);
                calato = false;
                ok = pari('indietro');
              }
              if (Math.random() < (trucco && !turni ? 0 : corta ? 0.05 : 0.22)) break;
            }
            if (!ok) break;
            // scarto: prima una mossa vietata, se c'è
            const vietate = H[t].filter(c => !scartabile(c, H[t]));
            if (!turni && preso[l()] && bur()) stat.primo = (stat.primo || 0) + 1;
            for (const c of vietate.slice(0, 2)) {
              const m = R.mosse;
              burScarta(R, c);
              if (R.mosse > m) {
                no(`accettato uno scarto vietato ${val(c)}`);
                ok = false;
              }
            }
            if (!ok) break;
            const buone = H[t].filter(c => scartabile(c, H[t]));
            if (!buone.length) {
              no(`niente da scartare: ${H[t].map(val)} sola ${sola}`);
              break;
            }
            let c = Math.random() < 0.6 ? burButta(R, t) : pick(buone);
            if (!buone.includes(c)) {
              no('il computer scarta una carta vietata');
              break;
            }
            burScarta(R, c);
            // con due carte uguali va via l'altra
            if (c === sola) c = R.monte.at(-1);
            if (val(c) !== val(R.monte.at(-1)) || c !== R.monte.at(-1)) no('scartata un’altra carta');
            H[t] = H[t].filter(x => x !== c);
            monte.push(c);
            scambi = sola != null && !calato ? scambi + 1 : 0;
            turni++;
            // il compagno adesso può guardare il suo pozzetto
            H.forEach((_, k) => k !== t && lato[k] === lato[t] && cieco.delete(k));
            if (!H[t].length) {
              if (preso[l()]) {
                fine = 'chiude';
                chi = t;
              } else {
                stat.scarto++;
                prendi(t);
                if (lato.some((x, k) => k !== t && x === lato[t])) cieco.add(t);
              }
            }
            if (!fine && ultimo) fine = 'tallone';
            if (!fine && scambi > 3) fine = 'stallo';
            t = (t + 1) % n;
          }
          if (err.length > 20) return { err, stat, tipi };
          if (!fine) {
            no('smazzata non finita');
            break;
          }
          stat[fine === 'chiude' ? 'chiuse' : fine]++;
          if (R.p !== 'conta' || R.perche !== fine || R.chiude !== chi) no(`fine ${R.perche} ${R.chiude} per me ${fine} ${chi}`);
          // i punti
          const latiVeri = [...new Set(lato)],
            punti = {};
          for (const l of latiVeri) {
            let s = 0;
            for (const x of giu[l]) {
              const q = premio(gioco(x), opt.ga);
              if (q) tipi[q] = (tipi[q] || 0) + 1;
              s += q + x.reduce((a, c) => a + pt(c), 0);
            }
            if (chi != null && lato[chi] === l) s += 100;
            H.forEach((h, k) => lato[k] === l && h.forEach(c => (s -= pt(c))));
            if (!preso[l]) s -= 100;
            punti[l] = s;
          }
          const miei = Array.from({ length: nl }, (_, x) => {
            const l = n > 3 ? x : lato[x],
              due = n < 4 && lato.filter(y => y === l).length > 1;
            if (!due) return punti[l];
            const meta = punti[l] / 2;
            return meta % 5 ? Math.ceil(meta / 5) * 5 : meta;
          });
          if (R.punti.join() !== miei.join()) no(`punti ${R.punti} per me ${miei}`);
          if (R.voci.reduce((a, v) => a + v.v.reduce((x, y) => x + y, 0), 0) !== latiVeri.reduce((a, l) => a + punti[l], 0))
            no('le righe non fanno il totale');
          tot = tot.map((x, i) => x + miei[i]);
          G.burraco.end(R);
          if (R.tot.join() !== tot.join()) no('totale');
          const m = Math.max(...tot),
            primi = tot.flatMap((x, i) => (x === m ? [i] : [])),
            basta = opt.m < 10 ? giro >= opt.m : m >= opt.m,
            insieme = n === 3 && solo != null && primi.length === 2 && !primi.includes(solo);
          if (basta && (primi.length === 1 || insieme)) {
            fatto = true;
            if (R.s !== 'fine' || [R.vince].flat().join() !== primi.join()) no(`vince ${R.vince} per me ${primi}`);
          } else {
            if (R.s !== 'gioco' || R.p !== 'dopo') no('doveva continuare');
            G.burraco.end(R);
          }
        }
        if (!fatto) no('la partita non finisce');
        stat.partite++;
      }
      return { err, stat, tipi };
    },
    [+process.argv[2] || 40],
  );
  console.log(JSON.stringify(r.stat), JSON.stringify(r.tipi));
  console.log(r.err.slice(0, 15).join('\n'));
  console.log('ERRORI', r.err.length);
  await b.close();
})();
