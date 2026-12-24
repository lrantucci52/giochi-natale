// Niente segreti in TV. 1) Gioca tutti i giochi e a ogni passo cambia di nascosto parole, ruoli, carte e voti: se la TV o il telefono di chi non
// deve sapere cambiano, da lì si capisce (le regole, gioco per gioco: segreti-regole.js). Con tutti i telefoni, con uno solo, metà, nessuno,
// e con chi si scollega a metà partita. 2) Conta gli indizi: chi viene scelto per primo, per leggere o per cominciare non deve dire niente.
// G=tabu,intesa solo questi giochi. GIRI=2 partite per gioco. SOLO=tutti,uno,meta,nessuno,cade solo questi casi. OPZ come in gioca.js.
const L = require('./lib'),
  { spawn } = require('child_process');
const CASI = {
  tutti: { TEL: 8 },
  uno: { TEL: 1, VOCE: 7 },
  meta: { TEL: 4, VOCE: 4 },
  nessuno: { VOCE: 8 },
  cade: { TEL: 8, STACCA: 1 },
};
const gioca = (nome, x) =>
  new Promise(r => {
    const f = spawn('node', [__dirname + '/gioca.js'], {
      env: {
        ...process.env,
        SEGRETI: 1,
        PIATTO: 1,
        GIRI: process.env.GIRI || 1,
        OUT: `${__dirname}/out/segreti-${nome}`,
        ...x,
      },
    });
    let t = '';
    f.stdout.on('data', d => (t += d));
    f.stderr.on('data', d => (t += d));
    f.on('close', () => {
      const e = t.split('\n').filter(x => /^!! |^CRASH/.test(x));
      console.log(`\n== ${nome}: ${e.length} errori`);
      e.forEach(x => console.log(x.slice(0, 420)));
      console.log(t.split('\n').find(x => x.startsWith('segreti provati')) || 'non è arrivata in fondo: ' + t.slice(-300));
      r(e.length + (/^ERRORI/m.test(t) ? 0 : 1));
    });
  });
// ogni volta che la TV nomina qualcuno mentre c'è un segreto, quel nome deve uscire a caso anche tra chi ha il segreto
const indizi = async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { rete: false }),
    r = await p.evaluate(
      ([nomi]) => {
        nomi.forEach(n => entra(n, false));
        const N = 1500,
          err = [],
          // quante volte succede, contro quante dovrebbe
          circa = (che, n, tot, atteso) => {
            const q = n / tot,
              margine = 4 * Math.sqrt((atteso * (1 - atteso)) / tot);
            if (Math.abs(q - atteso) > margine)
              err.push(`${che}: ${Math.round(q * 100)}% invece di ${Math.round(atteso * 100)}%`);
          };
        S.imp = { ...S.imp, inf: 0, cat: 0, aiuto: 0, n: 1 };
        for (const inf of [0, 1]) {
          S.imp.inf = inf;
          let primo = 0;
          for (let i = 0; i < N; i++) {
            start('impostore');
            if (S.R.imp.includes(S.R.first)) primo++;
          }
          circa(`impostore${inf ? ' (infiltrato)' : ''}: la TV dice chi comincia, ed è l’impostore`, primo, N, 1 / nomi.length);
        }
        // chi ha risposto per primo non deve finire sempre nello stesso posto dell'elenco
        const ids = here().map(p => p.id);
        const posto = (g, f) => {
          let n = 0;
          for (let i = 0; i < N; i++) if (f()[0] === ids[0]) n++;
          circa(`${g}: la prima frase letta è di chi ha risposto per primo`, n, N, 1 / ids.length);
        };
        posto('meme e carte', () => turnoLettura({ dette: {} }, ids, ids.length));
        posto('completa', () => {
          start('completa');
          const R = S.R;
          R.s = 2;
          G.completa.chiuso(R, {
            v: Object.fromEntries(ids.map(i => [i, 'x' + i])),
          });
          return R.q;
        });
        return err;
      },
      [L.NOMI.slice(0, 6)],
    );
  await b.close();
  console.log(`\n== indizi: ${r.length} errori`);
  r.forEach(x => console.log('!! INDIZIO', x));
  return r.length;
};
(async () => {
  const solo = (process.env.SOLO || Object.keys(CASI) + ',indizi').split(',');
  let n = solo.includes('indizi') ? await indizi() : 0;
  for (const k of solo) if (CASI[k]) n += await gioca(k, CASI[k]);
  console.log('\nERRORI', n);
  process.exit(n ? 1 : 0);
})();
