// Arbitro indipendente del poker: valore delle mani, bui, rilanci, piatti laterali e pareggi ricalcolati da capo e confrontati con il sito.
// Al massimo 40 partite per volta, se no la memoria non basta. node arbitro-poker.js 40
const L = require('./lib');
(async () => {
  const b = await L.chromium.launch();
  const p = await L.tv(b, { clock: false });
  p.on('pageerror', e => console.log('PE', e.message));
  const r = await p.evaluate(
    async ([N]) => {
      const err = [],
        stat = { mani: 0, az: 0, ri: 0, no: 0, lato: 0, divisi: 0, partite: 0, fuori: 0 };

      const cmb = [];
      for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) cmb.push([0, 1, 2, 3, 4, 5, 6].filter(x => x !== a && x !== b));
      // punteggio mio: cinque carte, da zero
      const num = c => {
          const n = c % 13;
          return n === 0 ? 14 : n + 1;
        },
        sem = c => Math.floor(c / 13);
      const five = C => {
        const n = C.map(num).sort((a, b) => b - a),
          cnt = {};
        n.forEach(x => (cnt[x] = (cnt[x] || 0) + 1));
        const g = Object.entries(cnt)
          .map(([x, q]) => [q, +x])
          .sort((a, b) => b[0] - a[0] || b[1] - a[1]);
        const fl = C.every(c => sem(c) === sem(C[0]));
        let st = 0;
        if (g.length === 5) {
          if (n[0] - n[4] === 4) st = n[0];
          else if (n.join() === '14,5,4,3,2') st = 5;
        }
        const pat = g.map(x => x[0]).join('');
        const k =
          fl && st
            ? 8
            : pat === '41'
              ? 7
              : pat === '32'
                ? 6
                : fl
                  ? 5
                  : st
                    ? 4
                    : pat === '311'
                      ? 3
                      : pat === '221'
                        ? 2
                        : pat === '2111'
                          ? 1
                          : 0;
        return [k, ...(st ? [st] : g.map(x => x[1]))];
      };
      const cmp = (a, b) => {
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
          const d = (a[i] || 0) - (b[i] || 0);
          if (d) return d;
        }
        return 0;
      };
      const best = C => cmb.map(q => five(q.map(i => C[i]))).sort((a, b) => cmp(b, a))[0];
      const pick = a => a[Math.floor(Math.random() * a.length)];
      for (let g = 0; g < N; g++) {
        const n = 2 + (g % 9);
        S.people = [];
        S.teams = [];
        S.phones = {};
        for (let i = 0; i < n; i++) S.people.push({ id: 'q' + i, name: 'P' + i, pts: 0, f: 1, av: [1, 1] });
        const opt = {
          n,
          m: pick([10, 20, 0]),
          fi: pick([500, 1000, 2000]),
          bu: pick([4, 8, 0]),
          li: pick([0, 0, 1, 2]),
          an: pick([0, 1]),
          pr: pick([0, 1]),
          mo: pick([0, 1]),
        };
        S.tav = { ...(S.tav || {}), poker: { ...opt } };
        S.view = 'game';
        const R = (S.R = { g: 'poker', id: ++S.bn, s: 'gioco', sel: [], ps: [], po: S.people.map(x => x.id), tifo: {} });
        R.tifo = {};
        G.poker.via(R);
        R.s = 'gioco';
        for (const k in opt) if (k !== 'n' && sceltaT('poker', k) !== opt[k]) err.push('scelta ' + k);
        const no = m => {
          if (err.length < 40) err.push(`g${g} n${n} ${JSON.stringify(opt)} m${R.giro}: ${m}`);
        };
        let M = null,
          prevBB = null,
          prevSB = null,
          prevBtn = null,
          passi = 0,
          rientri = Array(n).fill(0),
          mano = -1,
          totale = n * opt.fi;
        while (R.s === 'gioco' && passi++ < 2500) {
          if (R.p === 'tira') {
            if (!M.via) {
              M.via = 1;
            }
            // chi tocca, secondo me
            const vivi = [...Array(n).keys()].filter(i => M.in[i] && !M.f[i]);
            if (R.t !== M.next()) no(`tocca a ${R.t}, per me ${M.next()} strada ${M.str}`);
            const k = R.t,
              pu = pokPuo(R),
              mio = M.puo(k);
            if (pu.c !== mio.c) no(`costo ${pu.c} per me ${mio.c}`);
            if (JSON.stringify(pu.r) !== JSON.stringify(mio.r))
              no(
                `rilancio ${JSON.stringify(pu.r)} per me ${JSON.stringify(mio.r)} strada ${M.str} st ${M.st} b ${M.b} v ${M.seen} lr ${M.lr}`,
              );
            if (err.length > 30) return { err, stat };
            // mossa a caso, anche proibita
            if (Math.random() < 0.05 && pu.r) {
              const f = JSON.stringify([R.fi, R.t]);
              pokFai(R, 'r', pu.r[1] + 5);
              if (pu.r[0] > 5) pokFai(R, 'r', pu.r[0] - 5);
              if (JSON.stringify([R.fi, R.t]) !== f) no('accettata una puntata vietata');
            }
            if (!pu.r) {
              const f = JSON.stringify([R.fi, R.t]);
              pokFai(R, 'r', R.bt[k] + R.fi[k]);
              if (JSON.stringify([R.fi, R.t]) !== f) no('accettato un rilancio vietato');
            }
            const x = Math.random();
            stat.az++;
            if (pu.r && x < 0.33) {
              let v = pu.r[0] + Math.floor((Math.random() ** 3 * (pu.r[1] - pu.r[0])) / 5) * 5;
              if (Math.random() < 0.12) v = pu.r[1];
              M.fa(k, 'r', v);
              pokFai(R, 'r', v);
              stat.ri++;
            } else if (x < 0.82 || !pu.c) {
              M.fa(k, 'c');
              pokFai(R, 'c');
            } else {
              M.fa(k, 'l');
              pokFai(R, 'l');
            }
            if (M.st.some((v, i) => v !== R.fi[i])) no(`fiches dopo la mossa ${R.fi} per me ${M.st}`);
            continue;
          }
          const prima = R.p,
            fp = [...R.fi];
          if (prima === 'vince' || prima === 'inizio') {
            // si apre la mano dopo
            G.poker.end(R);
            if (R.s !== 'gioco') {
              // fine
              const vivi = fp
                .map((x, i) => (x > 0 || (opt.pr && !rientri[i] && (opt.m || mano + 1 < 8)) ? i : -1))
                .filter(i => i >= 0);
              const net = fp.map((x, i) => x - (opt.m ? rientri[i] : 0));
              const v = [R.vince].flat();
              if (opt.m && mano + 1 < opt.m && vivi.length > 1) no('finita prima');
              if (vivi.length > 1) {
                const cand = net.map((x, i) => (fp[i] ? x : -1e9)),
                  m = Math.max(...cand);
                const w = cand.flatMap((x, i) => (x === m ? [i] : []));
                if (w.join() !== [...v].sort((a, b) => a - b).join()) no(`vince ${v} per me ${w} netti ${net}`);
              } else if (v.join() !== vivi.join()) no(`vince ${v} resta ${vivi}`);
              break;
            }
            mano++;
            stat.mani++;
            const st = [...fp];
            for (let i = 0; i < n; i++)
              if (!st[i] && mano > 0) {
                const puo = opt.pr && !rientri[i] && (opt.m || (mano <= 8 - 0 && mano - 1 < 8 - 0 && mano < 8 + 0) || false);
                if (R.presta.includes(i)) {
                  if (!opt.pr || rientri[i]) no('rientro di troppo');
                  rientri[i] = opt.fi;
                  st[i] = opt.fi;
                  totale += opt.fi;
                } else if (opt.pr && !rientri[i] && opt.m) no('non rientrato');
              }
            const vivi = [...Array(n).keys()].filter(i => st[i] > 0),
              q = vivi.length;
            if (R.mani.some((h, i) => !!h !== st[i] > 0 || (h && h.length !== 2))) no('carte date male');
            const tutte = [...R.mani.flat().filter(x => x != null)];
            if (new Set(tutte).size !== tutte.length) no('carte doppie');
            // bui: il grande va sempre al primo vivo dopo quello di prima
            const nx = i => {
              for (let j = 1; j <= n; j++) if (st[(i + j) % n] > 0) return (i + j) % n;
            };
            if (prevBB != null && R.bb !== nx(prevBB)) no(`grande buio a ${R.bb} per me ${nx(prevBB)}`);
            if (q === 2) {
              if (R.btn !== R.sb || R.sb === R.bb) no('in due i bui');
            } else {
              if (prevBB != null && R.sb !== prevBB && stat.q !== 2) no(`piccolo buio ${R.sb}, era grande ${prevBB}`);
              if (new Set([R.btn, R.sb, R.bb]).size !== 3) no(`posti ${R.btn} ${R.sb} ${R.bb}`);
            }
            const LV = [10, 20, 30, 50, 100, 150, 200, 300, 500, 1000, 2000],
              sb = opt.bu ? LV[Math.min(10, Math.floor(mano / opt.bu))] : 10,
              bb = sb * 2,
              an = opt.an ? bb / 4 : 0;
            stat.q = q;
            prevBB = R.bb;
            prevSB = R.sb;
            if (Math.random() < 0.35) {
              const Z = R.mz,
                B = [];
              for (const v of [9, 10, 11, 12, 0]) {
                const i = Z.findIndex(c => c % 13 === v && (B.length < 2 || new Set([...B, c].map(sem)).size > 1));
                if (i >= 0) B.push(Z.splice(i, 1)[0]);
              }
              while (B.length < 5) B.push(Z.shift());
              const br = [Z.pop(), Z.pop(), Z.pop()];
              Z.push(B[4], br[2], B[3], br[1], B[2], B[1], B[0], br[0]);
              if (Z.length + tutte.length !== 52) no('prova');
            }
            M = {
              st,
              b: Array(n).fill(0),
              tot: Array(n).fill(0),
              in: st.map(x => x > 0),
              f: Array(n).fill(false),
              seen: Array(n).fill(null),
              str: 0,
              cur: bb,
              lr: bb,
              lvl: bb,
              bets: 1,
              q,
              pay(i, x) {
                x = Math.min(x, this.st[i]);
                this.st[i] -= x;
                this.tot[i] += x;
                return x;
              },
              next() {
                const da = this.last;
                for (let j = 1; j <= n; j++) {
                  const i = (da + j) % n;
                  if (this.need(i)) return i;
                }
                return -1;
              },
              need(i) {
                if (!this.in[i] || this.f[i] || !this.st[i]) return false;
                const o = [...Array(n).keys()].filter(j => j !== i && this.in[j] && !this.f[j]);
                if (!o.length) return false;
                const c = this.costo(i);
                if (c > 0) return true;
                return this.seen[i] == null && o.some(j => this.st[j] > 0);
              },
              costo(i) {
                const o = [...Array(n).keys()].filter(j => j !== i && this.in[j] && !this.f[j]);
                const liv = o.some(j => this.st[j] > 0) ? this.cur : Math.max(...o.map(j => this.b[j]));
                return Math.max(0, liv - this.b[i]);
              },
              puo(i) {
                const c = Math.min(this.st[i], this.costo(i)),
                  o = [...Array(n).keys()].filter(j => j !== i && this.in[j] && !this.f[j] && this.st[j] > 0),
                  max = this.b[i] + this.st[i];
                if (!o.length || max <= this.cur) return { c, r: null };
                if (opt.li === 2) {
                  const u = bb * (this.str > 1 ? 2 : 1);
                  if (this.q > 2 && this.bets >= 4) return { c, r: null };
                  if (this.seen[i] != null && this.cur - this.seen[i] < u / 2) return { c, r: null };
                  const v = Math.min(max, this.lvl + u);
                  return { c, r: [v, v] };
                }
                if (this.seen[i] != null && this.cur - this.seen[i] < this.lr) return { c, r: null };
                let hi = max;
                if (opt.li === 1) {
                  const pot = this.tot.reduce((a, x) => a + x, 0),
                    call = this.cur - this.b[i];
                  hi = Math.min(max, this.cur + Math.floor((pot + call) / 5) * 5);
                }
                return { c, r: [Math.min(this.cur + this.lr, hi), hi] };
              },
              fa(i, q, v) {
                if (q === 'l') this.f[i] = true;
                else if (q === 'c') {
                  const x = this.pay(i, Math.min(this.st[i], this.costo(i)));
                  this.b[i] += x;
                } else {
                  const x = this.pay(i, v - this.b[i]);
                  this.b[i] += x;
                  const up = v - this.cur;
                  if (opt.li === 2) {
                    const u = bb * (this.str > 1 ? 2 : 1);
                    if (v - this.lvl >= u / 2) {
                      this.lvl = v;
                      this.bets++;
                    }
                  } else if (up >= this.lr) this.lr = up;
                  this.cur = v;
                }
                this.seen[i] = this.cur;
                this.last = i;
              },
            };
            M.in.forEach((x, i) => x && an && M.pay(i, an));
            if (M.in[R.sb] && q > 1) {
              M.b[R.sb] += M.pay(R.sb, sb);
            }
            M.b[R.bb] += M.pay(R.bb, bb);
            M.last = R.bb;
            if (M.st.some((v, i) => v !== R.fi[i])) no(`bui: ${R.fi} per me ${M.st}`);
            continue;
          }
          const bo = R.bo.length;
          if (prima === 'gira' && M.next() >= 0 && !R.tutti) no(`giro chiuso ma tocca a ${M.next()}`);
          if (prima === 'gira' && !M.chiuso) {
            // torna indietro la parte non vista
            const s = [...M.b].sort((a, b) => b - a),
              d = s[0] - (s[1] || 0);
            if (d > 0) {
              const i = M.b.indexOf(s[0]);
              M.st[i] += d;
              M.tot[i] -= d;
            }
            M.b.fill(0);
            M.seen.fill(null);
            M.cur = 0;
            M.lvl = 0;
            M.lr =
              2 * [10, 20, 30, 50, 100, 150, 200, 300, 500, 1000, 2000][opt.bu ? Math.min(10, Math.floor(mano / opt.bu)) : 0];
            M.bets = 0;
            M.last = R.btn;
          }
          G.poker.end(R);
          if (R.bo.length !== bo) {
            M.str = R.bo.length - 2;
            if (![3, 4, 5].includes(R.bo.length) || (bo && R.bo.length !== bo + 1)) no('carte comuni');
          }
          if (R.p === 'vince' && prima !== 'vince') {
            const vivi = [...Array(n).keys()].filter(i => M.in[i] && !M.f[i]),
              w = Array(n).fill(0);
            if (vivi.length === 1) w[vivi[0]] = M.tot.reduce((a, x) => a + x, 0);
            else {
              if (R.bo.length !== 5) no('mostra senza cinque carte');
              const val = {};
              vivi.forEach(i => (val[i] = best([...R.mani[i], ...R.bo])));
              vivi.forEach(i => {
                const m = val[i],
                  y = R.val[i];
                if (m[0] !== (y.k === 9 ? 8 : y.k)) no('punto ' + m + ' / ' + y.k);
              });
              // piatti: si sfoglia una fetta alla volta, unendo quelle con le stesse persone
              let left = [...M.tot],
                P = [];
              while (left.some(x => x > 0)) {
                const c = vivi.filter(i => left[i] > 0);
                if (!c.length) {
                  P.at(-1).n += left.reduce((a, x) => a + x, 0);
                  break;
                }
                const l = Math.min(...c.map(i => left[i]));
                let s = 0;
                left = left.map(x => {
                  const t = Math.min(x, l);
                  s += t;
                  return x - t;
                });
                if (P.length && P.at(-1).c.join() === c.join()) P.at(-1).n += s;
                else P.push({ n: s, c });
              }
              if (P.length > 1) stat.lato++;
              for (const { n: q, c } of P) {
                const t = c.slice().sort((a, b) => cmp(val[b], val[a]))[0],
                  L = c.filter(i => !cmp(val[i], val[t]));
                if (L.length > 1) stat.divisi++;
                L.sort((a, b) => ((a - R.btn - 1 + 2 * n) % n) - ((b - R.btn - 1 + 2 * n) % n));
                let u = q / 5;
                if (u % 1) no('fiche spezzata');
                for (let z = 0; z < u; z++) w[L[z % L.length]] += 5;
              }
              // chi mostra: chi è coperto non deve avere diritto a niente
              vivi.forEach(i => {
                if (w[i] && !R.scop[i]) no('ha vinto a carte coperte');
                if ((opt.mo || vivi.some(j => !M.st[j])) && !R.scop[i]) no('doveva mostrare');
              });
            }
            w.forEach((x, i) => (M.st[i] += x));
            if (M.st.some((v, i) => v !== R.fi[i])) no(`paga ${R.fi} per me ${M.st} tot ${M.tot}`);
            if (R.fi.reduce((a, x) => a + x, 0) !== totale) no('fiches perse: ' + R.fi.reduce((a, x) => a + x, 0) + ' ' + totale);
          }
        }
        if (passi >= 2500) stat.no++;
        stat.partite++;
      }
      return { err, stat };
    },
    [+process.argv[2] || 60],
  );
  console.log(r.stat);
  console.log(r.err.slice(0, 20).join('\n'));
  console.log('ERRORI', r.err.length);
  await b.close();
})();
