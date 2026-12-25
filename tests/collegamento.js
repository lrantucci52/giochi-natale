// Collegamento: rete cambiata senza avviso, TV ricaricata, comandi persi. Misura quanto ci mette a riprendersi: node collegamento.js
const L = require('./lib'),
  { note, att, NOMI } = L;
let ok = 0;
const T = (n, c, x = '') => {
  if (c) {
    ok++;
    console.log(' ok', n, x);
  } else note('FALLITO', n + ' ' + x);
};
// window.gela() fa morire i collegamenti aperti senza dirlo alla pagina, come quando si passa dal Wi-Fi al 4G; perdi = messaggi da buttare
const GELO = `{
  const V = WebSocket, aperti = [];
  window.perdi = 0;
  window.gela = () => aperti.forEach(w => (w.gelo = true));
  window.WebSocket = class extends V {
    constructor(...a) { super(...a); aperti.push(this); }
    send(d) { if (this.gelo) return; if (new Uint8Array(d)[0] >> 4 === 3 && window.perdi > 0) return void window.perdi--; super.send(d); }
    set onmessage(f) { super.onmessage = f && (e => this.gelo || f(e)); }
    get onmessage() { return super.onmessage; }
  };
}`;
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1, clock: false }),
    J = (f, a) => p.evaluate(f, a),
    cod = await J(() => S.net.codice);
  await p.addInitScript(GELO);
  await p.reload();
  const F = await Promise.all(
    [0, 1, 2, 3].map(async i => {
      const f = await L.phone(b, cod, NOMI[i], { bot: false });
      await f.addInitScript(GELO);
      await f.reload();
      await f.waitForSelector('#nome');
      await f.fill('#nome', NOMI[i]);
      await f.click('form .btn');
      await f.click('.edav .pri');
      return f;
    }),
  );
  const fino = async (pag, f, ms, a) => {
    const t = Date.now();
    await pag.waitForFunction(f, a, { timeout: ms, polling: 50 }).catch(() => {});
    return (await pag.evaluate(f, a)) ? Date.now() - t : 0;
  };
  T('quattro telefoni', await fino(p, () => S.people.length === 4, 9000));
  const domanda = () =>
    J(() => {
      start('lati');
      ACT.voti();
      render();
      return S.R.b.k;
    });
  const vede = (f, k, ms) => fino(f, k => schermo?.k === k, ms, k);

  await F[0].evaluate(() => (gela(), dispatchEvent(new Event('online'))));
  let ms = await vede(F[0], await domanda(), 20000);
  T('telefono che cambia rete, avvisato dal sistema', ms && ms < 8000, ms + ' ms');

  // si vota proprio mentre il collegamento è morto: il voto deve arrivare lo stesso
  await vede(F[3], await domanda(), 9000);
  await F[3].evaluate(() => (gela(), document.querySelector('.o button').click()));
  ms = await fino(p, () => Object.keys(S.R.b.v).length > 0, 20000);
  T('voto dato con il collegamento morto', ms && ms < 7000, ms + ' ms');

  await F[1].evaluate(() => gela());
  ms = await vede(F[1], await domanda(), 40000);
  T('telefono con il collegamento morto senza avviso', ms && ms < 22000, ms + ' ms');

  await J(() => gela());
  ms = await vede(F[2], await domanda(), 40000);
  T('TV con il collegamento morto senza avviso', ms && ms < 26000, ms + ' ms');

  // la TV si ricarica: i telefoni non devono aspettare il loro prossimo segno di vita
  const k = await domanda();
  await vede(F[3], k, 9000);
  await J(() => {
    S.R.b.t = 'Domanda dopo la ricarica';
    save();
  });
  await p.reload();
  const t = Date.now();
  await Promise.all(F.map(f => fino(f, () => schermo?.t === 'Domanda dopo la ricarica', 15000)));
  ms = Date.now() - t;
  T('TV ricaricata: tutti aggiornati', ms < 3000, ms + ' ms');

  // comandi persi per strada: ripartono da soli, una volta sola
  await J(() => {
    ACT.go('teams');
    makeTeams(2);
    render();
  });
  await F[0].waitForSelector('.sqd');
  const chi = await F[0].evaluate(() => schermo.me.id),
    altra = await J(id => S.teams.find(t => t.id !== P(id).team).id, chi);
  await F[0].evaluate(a => ((perdi = 2), manda({ t: 'squadra', v: a })), altra);
  T('cambio di squadra perso: riparte da solo', await fino(p, ([i, a]) => P(i).team === a, 9000, [chi, altra]));
  T('e la TV lo conferma', await fino(F[0], () => !sospesi.length, 5000));
  await J(() => {
    const f = Tel.fai;
    window.volte = 0;
    Tel.fai = (...a) => (window.volte++, f(...a));
  });
  await F[1].evaluate(() => {
    manda({ t: 'beve', v: true });
    const o = sospesi.at(-1).o;
    for (let i = 0; i < 5; i++) spedisci(o);
  });
  await att(1200);
  T('lo stesso comando ripetuto vale una volta', (await J(() => window.volte)) === 1);
  await att(300);
  const q = await J(() => Object.values(Tel.live).map(l => l.seq));
  await att(300);
  T('a riposo la TV non manda schermate nuove', String(q) === String(await J(() => Object.values(Tel.live).map(l => l.seq))));
  await b.close();
  console.log(`collegamento: ${ok} giuste, errori ${L.err.length}`);
  process.exit(L.err.length ? 1 : 0);
})().catch(e => (console.log('CRASH', e.stack), process.exit(1)));
