// Arbitro dei giochi a voto: rifà i conti dal regolamento, scritti a parte, su tante partite con voti a caso, anche con chi non vota.
// I punti dati dal sito devono essere gli stessi, persona per persona. Uso: node tests/arbitro-voti.js [quante partite per gioco]
const L = require('./lib');
const QUANTE = +process.argv[2] || 150;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: true });
  const r = await p.evaluate(quante => {
    const errori = [],
      fatte = {},
      caso = n => Math.floor(Math.random() * n),
      // chi ha più voti, anche in più d'uno
      primi1 = v => {
        const c = {};
        for (const x of Object.values(v)) c[x] = (c[x] || 0) + 1;
        const m = Math.max(0, ...Object.values(c));
        return { c, m, L: Object.keys(c).filter(k => c[k] === m) };
      };
    const NOMI = ['Ada', 'Bea', 'Ciro', 'Dino', 'Elio', 'Fede', 'Gaia', 'Hugo', 'Ivo'];
    Tel.perso = () => false;
    // n persone, tutte con un telefono finto
    const gente1 = n => {
      S.people = [];
      S.teams = [];
      for (let i = 0; i < n; i++) entra(NOMI[i], false);
      S.people.forEach((x, i) => (x.tel = 'finto' + i));
      return S.people.map(x => x.id);
    };
    const via = R => {
      for (let k = 0; k < 9 && R.s === 'svela'; k++) {
        basta(R);
        ACT[R.poi]();
      }
    };
    // votano quasi tutti; torna i voti presi per buoni
    const vota = (R, che) => {
      const v = {};
      for (const i of [...R.b.who]) {
        if (Math.random() < 0.15) continue;
        const O = R.b.o && opzioni(R.b, i),
          x = che ? che(i) : O[caso(O.length)][0];
        if (votato(i, x)) v[i] = x;
      }
      chiudiVoto();
      via(R);
      return v;
    };
    const prova = (g, n, gioca) => {
      const id = gente1(n);
      S.verT = caso(2);
      S.strT = caso(2);
      S.car.g = caso(2);
      S.mem.g = caso(2);
      S.tri.d = 1 + caso(2);
      S.imp.n = caso(3);
      S.view = 'home';
      S.svago[g] = false;
      start(g);
      const R = S.R,
        prima = Object.fromEntries(S.people.map(x => [x.id, x.pts])),
        attesi = {},
        dai = (i, k) => (attesi[i] = (attesi[i] || 0) + k),
        nota = gioca(R, dai, id);
      for (const x of S.people) {
        const ha = x.pts - prima[x.id],
          deve = attesi[x.id] || 0;
        if (ha !== deve) errori.push(`${g}, ${n} persone: ${x.name} ha ${ha}, doveva avere ${deve}. ${JSON.stringify(nota)}`);
      }
      fatte[g] = (fatte[g] || 0) + 1;
    };
    // le partite lunghe: 3, 2 e 1 punto ai primi tre punteggi diversi sopra lo zero
    const finale = (pt, dai, R) => {
      const lv = [...new Set(Object.values(pt))]
        .filter(x => x > 0)
        .sort((a, b) => b - a)
        .slice(0, 3);
      if (R.s !== 'fine') errori.push(R.g + ': non finisce');
      for (const i in pt) {
        if (R.pt[i] !== pt[i]) errori.push(`${R.g}: in partita ${name(i)} ha ${R.pt[i]}, doveva avere ${pt[i]}`);
        if (lv.includes(pt[i])) dai(i, 3 - lv.indexOf(pt[i]));
      }
      return pt;
    };
    const GIOCHI = {
      lati: [
        3,
        (R, dai) => {
          ACT.voti();
          const v = vota(R),
            a = Object.keys(v).filter(i => v[i] === 'a'),
            z = Object.keys(v).filter(i => v[i] === 'b');
          if (a.length === z.length) return v;
          const [su, giu] = a.length > z.length ? [a, z] : [z, a];
          su.forEach(i => dai(i, 1));
          if (giu.length === 1) dai(giu[0], 3);
          return v;
        },
      ],
      soldi: [
        3,
        (R, dai) => {
          S.ril = 0;
          ACT.voti();
          const v = vota(R),
            a = Object.keys(v).filter(i => v[i] === 'a'),
            z = Object.keys(v).filter(i => v[i] === 'b');
          if (a.length && z.length && a.length !== z.length) (a.length > z.length ? a : z).forEach(i => dai(i, 1));
          return v;
        },
      ],
      numero: [
        2,
        (R, dai) => {
          S.numS = caso(2);
          const c = tx(R).c;
          ACT.numeroV();
          const v = vota(R, () => c + caso(9) - 4),
            buoni = Object.entries(v).filter(x => !S.numS || x[1] <= c),
            m = Math.min(...buoni.map(x => Math.abs(x[1] - c)));
          buoni.filter(x => Math.abs(x[1] - c) === m).forEach(x => dai(x[0], 1));
          return [c, S.numS, v];
        },
      ],
      vero: [
        3,
        (R, dai) => {
          const chi = R.ps[0],
            vera = R.tre ? 1 + caso(3) : caso(2);
          R.s = 1;
          ACT.veroV();
          const v = vota(R);
          ACT.veroS(vera);
          via(R);
          if (chi in v) errori.push('vero: vota anche chi racconta');
          const n = Object.keys(v).length,
            ok = Object.keys(v).filter(i => (R.tre ? v[i] === vera : (v[i] === 'v') === !!vera));
          ok.forEach(i => dai(i, 1));
          if (n - ok.length > n / 2) dai(chi, 2);
          return [vera, chi, v];
        },
      ],
      mai: [
        2,
        (R, dai) => {
          ACT.maiV();
          const v = vota(R);
          Object.keys(v)
            .filter(i => v[i] === 's')
            .forEach(i => dai(i, 1));
          return v;
        },
      ],
      probabile: [
        3,
        (R, dai) => {
          ACT.prob();
          const v = vota(R),
            { L } = primi1(v);
          for (let k = 0; k < 20 && R.s === 'podio'; k++) G.probabile.end(R);
          for (const i in v) if (L.includes(v[i])) dai(i, v[i] === i ? 2 : 1);
          return v;
        },
      ],
      completa: [
        3,
        (R, dai, id) => {
          S.compD = 0;
          ACT.voti();
          const scritte = vota(R, i => 'frase di ' + i),
            log = [scritte];
          for (let k = 0; k < 30 && R.k < (R.q?.length || 0) - 1; k++) {
            ACT.compN();
            const autore = R.q[R.k],
              v = vota(R),
              altri = Object.keys(v).filter(i => i !== autore),
              ok = altri.filter(i => v[i] === autore);
            ok.forEach(i => dai(i, 1));
            if (ok.length < altri.length / 2) dai(autore, 1);
            log.push([autore, v]);
          }
          if (R.a.length > 2) {
            ACT.compF();
            const v = vota(R);
            if (Object.keys(v).some(i => v[i] === i)) errori.push('completa: si può votare la propria');
            const { L } = primi1(v);
            if (L.length < 4) L.forEach(i => dai(i, 2));
            else R.w.forEach(i => dai(i, 2)); // con quattro o più pari ne escono tre
            log.push(v);
          }
          return log;
        },
      ],
      conosci: [
        3,
        (R, dai) => {
          const a = R.ps[0];
          R.dom = null;
          R.autore = null;
          R.i ??= deal('conosci');
          R.f = caso(2) ? 's' : 'q';
          ACT.voti();
          if (R.f === 's') {
            const v = vota(R, i => (caso(3) ? 'risposta di ' + i : 'la stessa'));
            if (a in v) errori.push('conosci: il protagonista scrive al posto degli altri');
            const n = Math.min(R.gr.length, caso(4)),
              premiate = mix(R.gr.map((x, k) => k)).slice(0, n),
              testi = premiate.map(k => R.gr[k].t);
            premiate.forEach(k => ACT.conosciT(k));
            ACT.conosciM();
            for (const i in v) if (testi.some(t => t.toLowerCase() === v[i].toLowerCase())) dai(i, 1);
            return [v, testi];
          }
          const v = vota(R);
          if (!(a in v)) {
            // il protagonista non ha risposto: niente da indovinare
            return v;
          }
          const altri = Object.keys(v).filter(i => i !== a),
            ok = altri.filter(i => v[i] === v[a]);
          ok.forEach(i => dai(i, 1));
          if (ok.length && ok.length >= altri.length / 2) dai(a, 1);
          return [a, v];
        },
      ],
      stress: [
        3,
        (R, dai, id) => {
          const n = caso(6),
            contro = id.filter(i => !R.ps.includes(i));
          if (R.tutti && (R.ps.length !== 2 || contro.length < 2))
            errori.push('stress: con «Tutti» serve chi legge e almeno due che disturbano');
          R.s = 2;
          R.ok = [0, 1, 2, 3, 4].slice(0, n);
          ACT.stressP();
          n > 3 ? dai(R.ps[0], 2) : n === 3 ? dai(R.ps[0], 1) : R.tutti ? contro.forEach(i => dai(i, 1)) : dai(R.ps[1], 2);
          return n;
        },
      ],
      bomba: [
        3,
        (R, dai) => {
          // a botti: alla fine un punto in meno a ogni botto. Tutto il resto lo prova tests/bomba.js
          R.gara = 'botti';
          R.tot = 5;
          const chi = [];
          for (let n = 5; n--;) {
            ACT.bombaV();
            for (let k = R.modo === 'tel' ? caso(9) : 0; k--;) {
              const da = R.ha;
              ACT.bombaP(R.mosse);
              if (R.ha === da) errori.push('bomba: resta alla stessa persona');
            }
            G.bomba.end(R);
            if (R.s === 2) ACT.bomba(R.sq[caso(R.sq.length)]);
            chi.push(R.top);
          }
          [...new Set(chi)].forEach(i => dai(i, -chi.filter(x => x === i).length));
          ACT.bombaZ();
          return chi;
        },
      ],
      sfide: [
        4,
        (R, dai) => {
          R.s = 1;
          G.sfide.end(R);
          if (!R.b) return errori.push('sfide: non parte il voto');
          const [a, z] = R.ps,
            v = vota(R),
            x = Object.values(v).filter(i => i === a).length,
            y = Object.values(v).filter(i => i === z).length;
          if (a in v || z in v) errori.push('sfide: vota chi gioca');
          const pari = Object.values(v).filter(i => i === 'x').length;
          if (x === y || pari >= Math.max(x, y)) (dai(a, 1), dai(z, 1));
          else dai(x > y ? a : z, 2);
          return [R.ps, v];
        },
      ],
      cinque: [
        3,
        (R, dai) => {
          S.gara = {};
          S.ok.cinque = 'tutti';
          const a = R.ps[0];
          R.s = 2;
          G.cinque.end(R);
          const v = vota(R),
            si = Object.values(v).filter(x => x === 'si').length,
            no = Object.values(v).length - si;
          if (a in v) errori.push('cinque: si giudica da solo');
          if (si >= no) dai(a, 1);
          return v;
        },
      ],
      bevi: [
        3,
        (R, dai) => {
          S.ok.bevi = 'tutti';
          if (R.s === 'chi') ACT.beviK();
          const z = R.ps[1];
          ACT.beviA();
          if (!caso(3)) return ACT.beviB();
          ACT.beviR();
          const v = vota(R),
            si = Object.values(v).filter(x => x === 'si').length,
            no = Object.values(v).length - si;
          if (z in v) errori.push('bevi: si giudica da solo');
          if (si >= no) dai(z, 1);
          return v;
        },
      ],
      cavalli: [
        2,
        (R, dai) => {
          const pt = R.c.map(x => x.pt),
            v = vota(R);
          cavArrivo(R);
          for (const i in v) if (v[i] === R.ord[0]) dai(i, pt[v[i]]);
          return [v, R.ord, pt];
        },
      ],
      // uno o più impostori, con chi non vota, parità e parola indovinata: si gioca fino alla fine
      impostore: [
        4,
        (R, dai) => {
          R.reg.voti = caso(2) ? 'fine' : 'uno';
          R.reg.vince = caso(2);
          const log = [R.imp, R.reg, []],
            giusti = {},
            fuori = [];
          let salvo = null;
          for (let k = 0; k < 60 && R.s !== 5; k++) {
            if (R.s === 3) {
              if (caso(2)) salvo = R.top;
              ACT.impW(salvo ? 1 : 0);
              continue;
            }
            if (R.s !== 2) {
              R.s = 1;
              ACT.impA();
            }
            const v = {},
              rivota = R.ri;
            for (const i of [...R.b.who]) {
              const O = opzioni(R.b, i);
              if (caso(8)) votato(i, (v[i] = O[caso(O.length)][0]));
              if (v[i] === i || fuori.includes(i) || fuori.includes(v[i]))
                errori.push('impostore: voto a se stessi o a chi è fuori');
            }
            chiudiVoto();
            log[2].push(v);
            const { L } = primi1(v);
            if (L.length > 1 && !rivota) continue; // si rivota: questo non conta
            for (const i in v) if (R.imp.includes(v[i])) giusti[i] = (giusti[i] || 0) + 1;
            if (L.length === 1) fuori.push(L[0]);
            via(R);
          }
          if (R.s !== 5) errori.push('impostore: non finisce');
          if (salvo && R.reg.vince) dai(salvo, 3);
          else {
            for (const i in giusti) dai(i, giusti[i]);
            for (const i of R.imp) if (!fuori.includes(i)) dai(i, 2);
            if (salvo) dai(salvo, 1);
          }
          log.push({ salvo, fuori });
          return log;
        },
      ],
      trivia: [
        2,
        (R, dai, id) => {
          const pt = {},
            n = R.L.length;
          triAvanti(R);
          for (let q = 0; q < n; q++) {
            const d = TESTI.trivia[R.L[q]],
              vale = d.f * (q === n - 1 ? S.tri.d : 1);
            let primo = 1;
            for (const i of mix(id)) {
              if (!caso(6)) continue;
              const k = caso(4);
              triRisponde(R, i, k);
              if (R.o[k] === 0) {
                pt[i] = (pt[i] || 0) + vale + primo;
                primo = 0;
              }
            }
            triSvela(R);
            ACT.triA();
            if (R.s === 'gradu') ACT.triA();
          }
          return finale(pt, dai, R);
        },
      ],
      fake: [
        2,
        (R, dai, id) => {
          const pt = {},
            fila = {};
          fakAvanti(R);
          for (let q = 0; R.s !== 'fine' && q < 30; q++) {
            const scritte = R.L[R.q].map(i => TESTI.fake[i]),
              // la giusta, rifatta dalle notizie e non da R.o
              giusta = scritte.length > 1 ? R.o.findIndex(x => !scritte[x].v) : scritte[0].v ? 0 : 1;
            for (const i of id) {
              const k = caso(scritte.length > 1 ? 3 : 2);
              if (caso(8)) fakRisponde(R, i, k);
              else {
                fila[i] = 0;
                continue;
              }
              fila[i] = k === giusta ? (fila[i] || 0) + 1 : 0;
              if (fila[i]) pt[i] = (pt[i] || 0) + (fila[i] >= 3 ? 2 : 1);
            }
            fakSvela(R);
            ACT.fakA();
          }
          return finale(pt, dai, R);
        },
      ],
      lingua: [
        2,
        (R, dai, id) => {
          const pt = {};
          linAvanti(R);
          for (let q = 0; R.s !== 'fine' && q < 30; q++) {
            const f = linFrase(R).f;
            for (const i of id) {
              const k = caso(5);
              linRisponde(R, i, k);
              if (R.o[k] === 0) pt[i] = (pt[i] || 0) + f;
            }
            linSvela(R);
            ACT.linD();
            const bravo = id[caso(id.length)];
            R.sel = [bravo];
            pt[bravo] = (pt[bravo] || 0) + 1;
            ACT.linA();
          }
          return finale(pt, dai, R);
        },
      ],
      disegna: [
        3,
        (R, dai, id) => {
          const pt = {},
            disegnato = {};
          let turni = 0;
          for (; R.s !== 'fine' && turni < 60; turni++) {
            const a = R.ps[0];
            disegnato[a] = (disegnato[a] || 0) + 1;
            disScelta(R, R.tre[0]);
            const chi = caso(4) ? id.filter(i => i !== a)[caso(id.length - 1)] : null;
            disFine(R, chi);
            if (chi) ((pt[chi] = (pt[chi] || 0) + 2), (pt[a] = (pt[a] || 0) + 1));
            ACT.disA();
          }
          const volte = id.map(i => disegnato[i] || 0);
          if (turni !== R.per * S.dis.r || Math.max(...volte) - Math.min(...volte) > (R.per === id.length ? 0 : 1))
            errori.push(`disegna: turni ${volte} in ${id.length}, ${R.per} per round`);
          return finale(pt, dai, R);
        },
      ],
      carte: [
        3,
        (R, dai, id) => {
          const pt = {},
            giudici = [];
          for (let q = 0; R.s !== 'fine' && q < 20; q++) {
            giudici.push(R.giu);
            for (const i of id) if (i !== R.giu && caso(7)) carMette(R, i, R.mani[i].slice(0, R.parti.length - 1));
            const hanno = Object.keys(R.gio);
            if (R.giu && hanno.includes(R.giu)) errori.push('carte: gioca anche il giudice');
            carLeggi(R);
            for (let k = 0; k < 12 && R.s === 'leggi'; k++) ACT.carP();
            if (R.b) {
              const letto = R.let,
                giu = R.giu,
                v = vota(R);
              for (const i in v) if (letto[v[i]] === i) errori.push('carte: si può votare la propria');
              const { c, m } = primi1(v);
              for (const k in c) pt[letto[k]] = (pt[letto[k]] || 0) + c[k] + (!giu && c[k] === m ? 1 : 0);
            }
            ACT.carA();
          }
          if (S.car.g && id.length > 3 && giudici.some((x, k) => k && x === giudici[k - 1]))
            errori.push('carte: stesso giudice due volte di fila');
          return finale(pt, dai, R);
        },
      ],
      meme: [
        3,
        (R, dai, id) => {
          const pt = {};
          for (let q = 0; R.s !== 'fine' && q < 20; q++) {
            if (R.s === 'sceglie') memScrivi(R, R.scelte[0]);
            vota(R, i => 'battuta di ' + i);
            for (let k = 0; k < 12 && R.s === 'leggi'; k++) ACT.memP();
            if (R.b) {
              const letto = R.let,
                giu = R.giu,
                v = vota(R);
              for (const i in v) if (letto[v[i]] === i) errori.push('meme: si può votare la propria');
              const { c } = primi1(v),
                lv = [...new Set(Object.values(c))].sort((a, b) => b - a).slice(0, letto.length > 5 && !giu ? 3 : 1);
              for (const k in c) if (lv.includes(c[k])) pt[letto[k]] = (pt[letto[k]] || 0) + 3 - lv.indexOf(c[k]);
            }
            ACT.memA();
          }
          return finale(pt, dai, R);
        },
      ],
    };
    for (const [g, [min, f]] of Object.entries(GIOCHI)) {
      for (let k = 0; k < quante; k++) {
        try {
          prova(g, min + caso(9 - min + 1), f);
        } catch (e) {
          errori.push(`${g}: ${e.message} ${(e.stack || '').split('\n')[1]}`);
          break;
        }
      }
    }
    // nessuno esce due volte di fila, e a fine giro sono usciti tutti lo stesso numero di volte
    for (let n = 2; n < 10; n++)
      for (let k = 1; k <= Math.min(2, n - 1); k++) {
        gente1(n);
        S.turns = {};
        let prima = [];
        const volte = {};
        for (let q = 0; q < 60 * n; q++) {
          const ora = draw('prova', k);
          if (n >= 2 * k + 1 || k === 1)
            if (ora.some(i => prima.includes(i)) && n % k === 0) errori.push(`estrazione di ${k} su ${n}: due volte di fila`);
          ora.forEach(i => (volte[i] = (volte[i] || 0) + 1));
          prima = ora;
        }
        const L = Object.values(volte);
        if (Math.max(...L) - Math.min(...L) > 1) errori.push(`estrazione di ${k} su ${n}: non tocca a tutti uguale`);
      }
    // chi beve dopo il voto: la minoranza, o chi è primo, e solo chi ha scelto di bere
    {
      const id = gente1(6);
      S.people.forEach((x, i) => (x.beve = i !== 5));
      S.sorso = { lati: 1, soldi: 1, probabile: 1 };
      const voti = (g, v, apre) => {
        S.view = 'home';
        start(g);
        apre();
        id.forEach((i, k) => votato(i, v[k]));
        chiudiVoto();
        via(S.R);
        for (let k = 0; k < 20 && S.R.s === 'podio'; k++) G.probabile.end(S.R);
        render();
        return [
          document.querySelector('#app').innerText.includes('un sorso'),
          id
            .filter(i => /sorso/.test((G[g].mio(S.R, i) || []).join()))
            .map(i => id.indexOf(i))
            .join(),
        ].join(' ');
      };
      const casi = [
        ['lati', ['a', 'a', 'a', 'a', 'b', 'b'], 'true 4'],
        ['lati', ['a', 'a', 'a', 'b', 'b', 'b'], 'false '],
        ['soldi', ['b', 'a', 'a', 'a', 'a', 'a'], 'true 0'],
        ['soldi', ['a', 'a', 'a', 'a', 'a', 'b'], 'false '],
        ['soldi', ['a', 'a', 'a', 'a', 'a', 'a'], 'false '],
      ];
      for (const [g, v, deve] of casi) {
        const ha = voti(g, v, () => ACT.voti());
        if (ha !== deve) errori.push(`sorso, ${g} ${v}: ${ha}, doveva essere ${deve}`);
      }
      const p = voti('probabile', [id[1], id[1], id[1], id[2], id[5], id[5]], () => ACT.prob());
      if (p !== 'true 1') errori.push('sorso, probabile: ' + p);
      S.sorso = {};
      S.view = 'home';
      start('lati');
      if (voti('lati', ['a', 'a', 'a', 'a', 'b', 'b'], () => ACT.voti()) !== 'false ')
        errori.push('sorso: esce anche se non l’avete scelto');
    }
    return { errori: errori.slice(0, 25), n: errori.length, fatte };
  }, QUANTE);
  // Rispondi o bevi con il tempo: chi non decide beve, chi decide in tempo no
  const tempo = await p.evaluate(() => {
    S.bev.t = 10;
    S.bev.a = 'caso';
    start('bevi');
    ACT.beviA();
    render();
    return [S.R.s, !!S.R.end];
  });
  await p.clock.runFor(10500);
  const poi = await p.evaluate(() => {
    const a = [S.R.s, S.R.si, S.R.scade];
    start('bevi');
    ACT.beviA();
    ACT.beviR();
    return [a, S.R.s, !!S.R.end];
  });
  if (JSON.stringify([tempo, poi]) !== '[[1,true],[[4,0,1],2,false]]') {
    r.errori.push('bevi, tempo per decidere: ' + JSON.stringify([tempo, poi]));
    r.n++;
  }
  console.log(JSON.stringify(r.fatte));
  for (const e of r.errori) L.note('FALLITO', e.slice(0, 500));
  if (r.n) console.log(r.n, 'in tutto');
  else console.log('ok: i punti sono quelli del regolamento');
  await b.close();
  await L.fine?.();
  process.exit(r.n ? 1 : 0);
})();
