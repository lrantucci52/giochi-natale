// Confronta i regolamenti con il sito vero: ogni gioco ha il suo, ogni scelta del sito c'è con le stesse parole, e niente di più.
// uso: node prova-regole.js <copia del repo> [regole.js, se non è ancora nella copia] [regole-carte.js]
// Accende da solo il server delle prove del repo. Serve Playwright (PLAYWRIGHT_BROWSERS_PATH come per le altre prove).
const path = require('path'),
  fs = require('fs'),
  { spawn } = require('child_process');
const repo = path.resolve(process.argv[2] || '.'),
  dati = process.argv.slice(3).length
    ? process.argv.slice(3)
    : ['regole', 'regole-carte'].map(x => `${repo}/js/testi/${x}.js`).filter(fs.existsSync),
  REGOLE = {};
for (const f of dati) new Function('REGOLE', fs.readFileSync(f, 'utf8').replace(/^\s*const REGOLE\s*=.*$/m, ''))(REGOLE);
const male = [],
  no = (g, x) => male.push(`${g}: ${x}`);
/* i testi */
const FUORI = ['comuni', 'santa', 'missione', 'shottino'];
const frasi = (g, x, f) => {
  if (typeof x === 'string') return f(x);
  if (x && typeof x === 'object') for (const k in x) if (k !== 'fonte') frasi(g, x[k], f);
};
for (const g in REGOLE) {
  const x = REGOLE[g];
  if (g !== 'comuni' && (!x.scopo || !x.chi || !x.parti?.length || !Array.isArray(x.scelte)))
    no(g, 'mancano scopo, chi, parti o scelte');
  if (x.fonte && !/^https:\/\//.test(x.fonte[1])) no(g, 'fonte senza indirizzo');
  frasi(g, x, t => {
    if (/['"<>]|--|\.\.\.| {2}|^\s|\s$/.test(t)) no(g, `segni da sistemare: ${t}`);
    if ((t.match(/\*\*/g) || []).length % 2) no(g, `grassetto non chiuso: ${t}`);
    if (/\{(?!tempo\})/.test(t)) no(g, `segnaposto sconosciuto: ${t}`);
    if (t.length > 230) no(g, `frase lunga (${t.length}): ${t}`);
  });
}
const srv = spawn('node', [repo + '/tests/server.js'], { cwd: repo, stdio: 'ignore' });
(async () => {
  await new Promise(r => setTimeout(r, 900));
  const L = require(repo + '/tests/lib'),
    b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false });
  const sito = await p.evaluate(
    n => {
      n.forEach(x => entra(x, false));
      // prima nessun telefono, poi tutti tranne uno: certe scelte ci sono solo in uno dei due casi
      const telefoni = si =>
        here().forEach((q, i) => {
          q.tel = si && i ? 'prova' + i : null;
          if (q.tel) S.phones[q.tel] = { p: q.id };
        });
      Tel.pazienza = 1e12;
      const R = {},
        testo = e => e.textContent.trim() || e.getAttribute('aria-label') || '',
        legge = h => {
          const d = document.createElement('div');
          d.innerHTML = h;
          return d;
        },
        bottoni = d => [...d.querySelectorAll('.seg button, [role=radiogroup] button')].map(testo);
      for (const g of Object.keys(G)) {
        const o = (R[g] = {
          n: G[g].n,
          tempo: !!G[g].tempi,
          usaTempo: G[g].how.join().includes('{tempo}'),
          righe: {},
          pagina: [],
        });
        const leggi = () => {
          for (const [t, , c, sotto] of primaOpz(g)) {
            const d = legge(c),
              r = (o.righe[t] ||= []);
            for (const x of [...bottoni(d)]) if (!r.includes(x)) r.push(x);
          }
        };
        try {
          telefoni(0);
          apri(g);
          leggi();
          telefoni(1);
          apri(g);
          leggi();
          // una scelta può farne apparire altre: si provano tutte, una alla volta
          for (const [t, , c] of primaOpz(g)) {
            const L = [...legge(c).querySelectorAll('button[data-a]')],
              era = L.find(x => (x.getAttribute('aria-pressed') ?? x.getAttribute('aria-checked')) === 'true');
            for (const x of L) {
              if (x.dataset.a === 'gara' || /^(fotoA|suono|vol)/.test(x.dataset.a)) continue;
              try {
                ACT[x.dataset.a](x.dataset.v ?? '');
                leggi();
              } catch {}
            }
            if (era)
              try {
                ACT[era.dataset.a](era.dataset.v ?? '');
              } catch {}
          }
          // le scelte nella pagina di preparazione
          if (G[g].prep) {
            S.R = { g, id: ++S.bn, s: 0, sel: [], ps: [] };
            G[g].init(S.R);
            const viste = [];
            const pagina = () => {
              for (const x of bottoni(legge(G[g].view(S.R)))) if (!viste.includes(x)) viste.push(x);
            };
            if (g === 'lupus') {
              for (const x of legge(lupChi(S.R)).querySelectorAll('.opt b')) viste.push(testo(x));
              for (const m of ['narr', 'tel']) {
                S.lup.modo = m;
                S.lup.on.guardia = true;
                for (const r of legge(lupRegole()).querySelectorAll('.lista > div'))
                  o.righe[testo(r.querySelector('b'))] = bottoni(r);
              }
            } else
              for (const a of [0, 1])
                for (const q of [0, 1]) {
                  S.R.altre = a;
                  S.quizT = q;
                  pagina();
                }
            o.pagina = viste;
          }
        } catch (e) {
          o.err = String(e);
        }
      }
      S.R = null;
      S.santa = null;
      const d = legge(santaView());
      R.santa = { n: 'Secret Santa', righe: {}, pagina: [...bottoni(d), ...[...d.querySelectorAll('.opt b')].map(testo)] };
      return R;
    },
    L.NOMI.slice(0, 10),
  );
  await b.close();
  const dentro = (r, t) => r.scelte?.find(x => x.t === t),
    com = REGOLE.comuni || { scelte: [] };
  for (const g in sito) {
    const s = sito[g],
      r = REGOLE[g];
    if (s.err) no(g, `non si riesce a leggere dal sito: ${s.err}`);
    if (!r) {
      no(g, `manca il regolamento di «${s.n}»`);
      continue;
    }
    for (const t in s.righe) {
      const x = dentro(r, t) || dentro(com, t);
      if (!x) no(g, `il sito ha la scelta «${t}» [${s.righe[t].join(' / ')}], il regolamento no`);
      else if (x.o) {
        for (const v of s.righe[t]) if (!x.o.some(o => o[0] === v)) no(g, `«${t}»: manca «${v}»`);
        for (const [v] of x.o) if (!s.righe[t].includes(v)) no(g, `«${t}»: «${v}» nel sito non c’è`);
      }
    }
    // pagina di preparazione: qui i titoli non stanno sempre vicino ai pulsanti, si guardano i pulsanti
    const miei = (r.scelte || []).filter(x => !(x.t in s.righe));
    for (const x of miei) for (const [v] of x.o || []) if (!s.pagina.includes(v)) no(g, `«${x.t}»: «${v}» nel sito non c’è`);
    for (const v of s.pagina)
      if (
        !/^\d+$/.test(v) &&
        !/^(Squadre|Singole persone|Le vostre)$|\(\d+\)$/.test(v) &&
        !miei.some(x => x.o?.some(o => o[0] === v))
      )
        no(g, `pulsante «${v}» senza spiegazione`);
    for (const x of miei) if (!x.o && !s.pagina.length) no(g, `la scelta «${x.t}» nel sito non c’è`);
    let usa = 0;
    frasi(g, r.parti, t => (usa ||= t.includes('{tempo}')));
    if (usa && !s.tempo) no(g, 'usa {tempo} ma il gioco non ha un tempo da scegliere');
    if (s.tempo && !usa) no(g, 'il gioco ha un tempo da scegliere e il regolamento non lo dice');
  }
  for (const g in REGOLE) if (!sito[g] && !FUORI.includes(g)) no(g, 'nel sito non c’è (ancora) questo gioco');
  srv.kill();
  male.forEach(x => console.log('!!', x));
  console.log(
    male.length ? `\n${male.length} cose da guardare` : `Tutto a posto: ${Object.keys(sito).length} regolamenti uguali al sito`,
  );
  process.exit(male.length ? 1 : 0);
})().catch(e => {
  console.log('!!', e);
  srv.kill();
  process.exit(1);
});
