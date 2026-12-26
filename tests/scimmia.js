// La scimmia: preme a caso, sulla TV e sui telefoni, e intanto la gente entra, esce, cambia squadra, si scollega, ricarica la pagina.
// Cerca errori, scritte rotte e schermate del telefono che non si disegnano. node scimmia.js [giochi] · PASSI=300 GIRI=2 SEME=1 TEL=8 VOCE=4 CATTIVI=1
const L = require('./lib'),
  { att, NOMI } = L,
  TEL = +(process.env.TEL ?? 8),
  VOCE = +(process.env.VOCE ?? 4),
  PASSI = +process.env.PASSI || 300,
  GIRI = +process.env.GIRI || 1;
let seme = +process.env.SEME || 1;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false, vp: { width: 1366, height: 768 } }),
    f = await L.phone(b, 'ZZZZZZZZ', 'x', { bot: false }),
    J = (g, a) => p.evaluate(g, a),
    giochi = (process.argv[2] || process.env.G || '').split(',').filter(Boolean),
    tutti = giochi.length ? giochi : await J(() => TILES.filter(g => G[g]));
  let visti = 0;
  await J(
    ([NOMI, TEL, VOCE, CATTIVI]) => {
      Tel.pazienza = 1e12;
      window.scimmia = {
        log: [],
        sch: {},
        err: [],
        s: 1,
        // numeri a caso che si possono rifare uguali
        rnd(n) {
          scimmia.s = (scimmia.s * 1103515245 + 12345) % 2147483648;
          return Math.floor((scimmia.s / 2147483648) * n);
        },
        nato: 0,
        telefono(nome) {
          const t = ('TEL' + String(++scimmia.nato).padStart(9, '0')).slice(0, 12);
          S.phones[t] = { pub: 'x', pid: null, q: 0 };
          Tel.fai(t, S.phones[t], { t: 'nome', v: nome, b: scimmia.nato % 2 });
          return t;
        },
        gente() {
          S.people = [];
          S.teams = [];
          S.phones = {};
          S.guide = [];
          S.log = [];
          S.tab = {};
          S.R = null;
          S.santa = null;
          S.view = 'home';
          S.prova = null;
          side = false;
          shotOn = null;
          for (let i = 0; i < TEL; i++) scimmia.telefono(NOMI[i]);
          for (let i = 0; i < VOCE; i++) entra(NOMI[TEL + i], i % 2 === 0);
          render();
        },
        dice(...x) {
          scimmia.log.push(x.join(' '));
          if (scimmia.log.length > 14) scimmia.log.shift();
        },
        male(x) {
          scimmia.err.push(`${S.R?.g} ${S.R?.s} · ${x} · ${scimmia.log.slice(-9).join(' > ')}`);
        },
        // un telefono a caso fa una cosa che può fare
        tel() {
          const r = scimmia.rnd,
            T = Object.keys(S.phones).filter(t => P(S.phones[t].pid)),
            t = T[r(T.length)];
          if (!t) return;
          const s = Tel.schermo(t),
            ph = S.phones[t],
            chi = name(ph.pid),
            a = tastiDi(s),
            fa = m => (scimmia.dice(chi, s.v, JSON.stringify(m).slice(0, 90)), Tel.fai(t, ph, m));
          // chi aspetta manda una faccina (una su sei è sbagliata apposta)
          if (typeof Reazioni === 'object' && !r(8) && Reazioni.puo(s)) return Tel.fai(t, ph, { t: 're', v: r(6) });
          if (CATTIVI && !r(12)) {
            const v = [null, {}, [], [null], '__proto__', -1, 1e99, 'x'.repeat(5000), { v: 1 }, [[1]], true, '0', NaN][r(13)];
            return fa({
              t: ['voto', 'act', 'visto', 'mis', 'cmd', 'squadra', 'av', 'capo'][r(8)],
              k: s.k,
              a: a[0]?.[0],
              v,
            });
          }
          if (s.v === 'segreto' && !s.my) return fa({ t: 'voto', k: s.k, v: 1 });
          if (s.ca?.length && r(3)) {
            const H = (s.h || s.c || []).map(x => (Array.isArray(x) ? x[0] : x)).filter(x => Number.isInteger(+x));
            const n = 1 + (r(3) ? 0 : r(3)),
              v = Array.from({ length: n }, () => H[r(H.length)]);
            return fa({ t: 'act', k: s.k, a: s.ca[r(s.ca.length)], v: [...new Set(v)].join(',') });
          }
          if (s.n && Array.isArray(s.n)) return fa({ t: 'act', k: s.k, a: s.n[0], v: s.n[1] });
          if (a.length && (r(4) || !s.o)) {
            const x = a[r(a.length)];
            return fa({ t: 'act', k: s.k, a: x[0], v: x[1] });
          }
          if (s.o?.length && s.my == null) {
            const v = i => (Array.isArray(s.o[i]) ? s.o[i][0] : i);
            return fa({ t: 'voto', k: s.k, v: s.m ? mix(s.o.map((_, i) => v(i))).slice(0, s.m) : v(r(s.o.length)) });
          }
          if (['testo', 'frase'].includes(s.v)) return fa({ t: 'voto', k: s.k, v: ['ciao', 'la suocera di Marco', 'xx'][r(3)] });
          if (['numero', 'voto'].includes(s.v)) return fa({ t: 'voto', k: s.k, v: 1 + r(100) });
        },
        tv() {
          const r = scimmia.rnd,
            no = /^(go|codiceN|reset|azzera|esci|tema|full|salva|carica|importa|esporta|del|teams|play|cat|regole|apriR)$/,
            L = [...document.querySelectorAll('#shot:not([hidden]) [data-a],#app [data-a],#nav [data-a]')].filter(
              e => !e.disabled && !no.test(e.dataset.a),
            ),
            e = L[r(L.length)];
          if (!e) return;
          scimmia.dice('TV', e.dataset.a, e.dataset.v ?? '');
          e.click();
        },
        gira() {
          // chi entra, chi esce, chi cambia
          const r = scimmia.rnd,
            Pp = S.people.filter(x => !x.f),
            x = Pp[r(Pp.length)],
            k = r(10);
          if (!x) return;
          const fatto = () => (render(), fixup(), finito());
          if (k < 2) {
            scimmia.dice('PAUSA', x.name, x.off ? 'rientra' : 'esce');
            ACT.off(x.id);
            fixup();
            finito();
          } else if (k === 2 && Pp.length > 5) {
            scimmia.dice('VIA', x.name);
            ACT.del(x.id);
            ACT.del(x.id);
            fixup();
            finito();
          } else if (k === 3 && Pp.length < 16) {
            scimmia.dice('ENTRA');
            r(2) ? scimmia.telefono('Nuovo ' + scimmia.nato) : entra('Voce ' + ++scimmia.nato, true);
          } else if (k === 4 && S.teams.length) {
            const t = S.teams[r(S.teams.length)].id;
            scimmia.dice('SQUADRA', x.name, t);
            x.team = t;
            fixup();
            finito();
          } else if (k === 5 && x.tel) {
            scimmia.dice('STACCA', x.name);
            S.phones[x.tel].pid = null;
            x.tel = null;
            fixup();
          } else if (k === 6 && S.R) {
            scimmia.dice('DATV');
            ACT.daTv();
          } else if (k === 7) {
            scimmia.dice('SOFT');
            S.soft = !S.soft;
            S.R && G[S.R.g]?.pulisci && S.R.s !== 'prima' && G[S.R.g].pulisci(S.R);
          } else if (k === 8 && S.R) {
            scimmia.dice('SALVA E RIAPRE');
            S.R = JSON.parse(JSON.stringify(S.R));
          } else if (k === 9 && S.R && S.teams.length) {
            const n = [0, 2, 3, 4][r(4)];
            scimmia.dice('SQUADRE', n);
            ACT.teams(n);
            fixup();
            finito();
          }
        },
        tempo() {
          const R = S.R;
          if (!R?.end) return;
          scimmia.dice('TEMPO');
          R.end = Date.now() - 1;
          onTick();
        },
        guarda() {
          const t = app.innerText.replace(/(^|\n)\?\n/g, '\n'); // le barre dei voti segreti hanno un «?»
          for (const x of [/undefined/, /\bNaN\b/, /\[object/, /\bnull\b/, /&[a-z]+;/, /(^|, | e )\?(,| e )/])
            if (x.test(t)) scimmia.male(`TV ${x}: «${(t.match(new RegExp('.{0,50}' + x.source + '.{0,40}')) || [''])[0]}»`);
          for (const k in S.phones) {
            if (!P(S.phones[k].pid)) continue;
            const [s, j] = Tel.foto(k);
            if (/undefined|NaN|\[object/.test(j))
              scimmia.male('telefono ' + j.match(/.{0,80}(undefined|NaN|\[object).{0,40}/)[0]);
            const c = `${s.g?.[2]}|${s.v}|${Object.keys(s)}|${S.R?.s}`;
            if (!(c in scimmia.sch)) scimmia.sch[c] = j;
          }
          if (S.R && S.view === 'game' && S.R.end && S.R.rest != null) scimmia.male('tempo sia fermo sia in corsa');
        },
        passo() {
          const k = scimmia.rnd(100);
          try {
            if (k < 58) scimmia.tel();
            else if (k < 85) scimmia.tv();
            else if (k < 90) scimmia.gira();
            else scimmia.tempo();
            render({});
            scimmia.guarda();
          } catch (e) {
            scimmia.male('ECCEZIONE ' + String(e.stack || e).slice(0, 700));
          }
        },
        apri(g, giro) {
          const r = scimmia.rnd;
          scimmia.gente();
          S.teams = [];
          if (giro % 2) makeTeams(2 + (giro % 3 ? 0 : 1));
          S.soft = giro % 4 === 3;
          ACT.go('home');
          ACT.play(g);
          render();
          // qualche scelta a caso
          for (let i = 0; i < giro * 4; i++) {
            const L = [...document.querySelectorAll('#app .seg [data-a],#app [data-a=altreS]')].filter(e => !e.disabled);
            L[r(L.length)]?.click();
          }
          scimmia.scelte = [...document.querySelectorAll('#app .seg [aria-pressed=true]')].map(e => e.innerText).join(',');
          ACT.avvia();
          render();
          if (S.R?.sqv) ACT.sqVia();
          render();
        },
      };
    },
    [NOMI, TEL, VOCE, !!process.env.CATTIVI],
  );
  const gia = new Set();
  for (const g of tutti)
    for (let giro = 0; giro < GIRI; giro++) {
      const s0 = seme++;
      await J(
        ([g, giro, s]) => {
          scimmia.s = s;
          scimmia.log = [];
          scimmia.apri(g, giro);
        },
        [g, giro, s0 * 7919],
      );
      let rip = 0;
      for (let n = 0; n < PASSI; n += 25) {
        const x = await J(
          ([g, giro]) => {
            let rip = 0;
            for (let i = 0; i < 25; i++) {
              if (S.view !== 'game' || S.R?.g !== g || S.R.s === 'prima' || S.R.sqv) {
                rip++;
                scimmia.apri(g, giro);
              }
              scimmia.passo();
            }
            const r = { err: scimmia.err, sch: scimmia.sch, rip };
            scimmia.err = [];
            scimmia.sch = Object.fromEntries(Object.keys(scimmia.sch).map(k => [k, '']));
            return r;
          },
          [g, giro],
        );
        rip += x.rip;
        for (const e of x.err) {
          const k = e.split(' · ').slice(0, 2).join().slice(0, 150);
          if (!gia.has(k)) L.note(`${g} seme ${s0}`, e);
          gia.add(k);
        }
        // le schermate nuove si disegnano su un telefono vero
        const js = Object.entries(x.sch).filter(([, j]) => j);
        visti += js.length;
        const male = await f.evaluate(L => {
          const r = [];
          for (const [k, j] of L)
            try {
              schermo = JSON.parse(j);
              disegna();
              const t = document.body.innerText;
              if (/undefined|\bNaN\b|\[object/.test(t))
                r.push(k + ' testo ' + t.match(/.{0,40}(undefined|NaN|\[object).{0,40}/)[0]);
              if (document.scrollingElement.scrollWidth > innerWidth + 1) r.push(k + ' largo ' + t.slice(0, 60));
            } catch (e) {
              r.push(k + ' ' + String(e.stack || e).slice(0, 400));
            }
          return r;
        }, js);
        for (const e of male) if (!gia.has(e.slice(0, 90))) (gia.add(e.slice(0, 90)), L.note('telefono', e));
        await att(30);
      }
      console.log(' ok', g, 'giro', giro, rip ? `riaperto ${rip}` : '', await J(() => scimmia.scelte));
    }
  console.log(`scimmia: ${tutti.length} giochi, ${visti} schermate del telefono, errori ${L.err.length}`);
  await b.close();
  process.exit(L.err.length ? 1 : 0);
})();
